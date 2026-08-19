package com.finditcampus.service;

import com.finditcampus.dto.ItemDto;
import com.finditcampus.exception.ResourceNotFoundException;
import com.finditcampus.matching.AttributeExtractor;
import com.finditcampus.matching.MatchingService;
import com.finditcampus.matching.TextNormalizer;
import com.finditcampus.model.Item;
import com.finditcampus.model.Match;
import com.finditcampus.model.Notification;
import com.finditcampus.model.User;
import com.finditcampus.repository.ItemRepository;
import com.finditcampus.repository.MatchRepository;
import com.finditcampus.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class ItemService {

    private final ItemRepository itemRepository;
    private final UserRepository userRepository;
    private final MatchRepository matchRepository;
    private final ImageStorageService imageStorageService;
    private final TextNormalizer textNormalizer;
    private final AttributeExtractor attributeExtractor;
    private final MatchingService matchingService;
    private final NotificationService notificationService;
    private final MongoTemplate mongoTemplate;

    public ItemDto.AnalysisResponse analyzeDescription(String description) {
        List<String> tokens = textNormalizer.normalize(description);
        AttributeExtractor.ExtractedAttributes attrs = attributeExtractor.extract(tokens, description);

        ItemDto.AnalysisResponse response = new ItemDto.AnalysisResponse();
        response.setCategory(attrs.getCategory());
        response.setObjectType(attrs.getObjectType());
        response.setColor(attrs.getColor());
        response.setBrand(attrs.getBrand());
        response.setKeywords(attrs.getKeywords());

        // Suggest a title
        StringBuilder title = new StringBuilder();
        if (attrs.getColor() != null) title.append(capitalize(attrs.getColor())).append(" ");
        if (attrs.getBrand() != null) title.append(capitalize(attrs.getBrand())).append(" ");
        if (attrs.getObjectType() != null) title.append(capitalize(attrs.getObjectType()));
        else if (attrs.getCategory() != null) title.append(capitalize(attrs.getCategory()));
        response.setTitle(title.toString().trim());

        return response;
    }

    public ItemDto.ItemResponse create(ItemDto.CreateRequest request, String reporterEmail) throws IOException {
        User reporter = userRepository.findByEmail(reporterEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Extract attributes from description
        List<String> tokens = textNormalizer.normalize(request.getDescription());
        AttributeExtractor.ExtractedAttributes attrs = attributeExtractor.extract(tokens, request.getDescription());

        // Merge extracted with user-provided
        String category   = request.getCategory()   != null ? request.getCategory()   : attrs.getCategory();
        String objectType = request.getObjectType()  != null ? request.getObjectType() : attrs.getObjectType();
        String color      = request.getColor()       != null ? request.getColor()      : attrs.getColor();
        String brand      = request.getBrand()       != null ? request.getBrand()      : attrs.getBrand();

        Item item = Item.builder()
                .reporterId(reporter.getId())
                .type(request.getType())
                .title(request.getTitle())
                .description(request.getDescription())
                .category(category)
                .objectType(objectType)
                .color(color)
                .brand(brand)
                .locationId(request.getLocationId())
                .locationName(request.getLocationName())
                .dateTime(request.getDateTime() != null ? request.getDateTime() : Instant.now())
                .images(request.getImages() != null ? request.getImages() : new ArrayList<>())
                .status(Item.ItemStatus.ACTIVE)
                .extractedKeywords(attrs.getKeywords())
                .attributes(request.getAttributes() != null ? request.getAttributes() : Map.of())
                .build();

        Item saved = itemRepository.save(item);

        // Mark associated images as permanent
        if (request.getImages() != null && !request.getImages().isEmpty()) {
            imageStorageService.markAsPermanent(request.getImages());
        }

        // Trigger async matching
        matchingService.findAndPersistMatches(saved);

        return toResponse(saved, reporter);
    }

    public String uploadImage(MultipartFile file) throws IOException {
        return imageStorageService.store(file);
    }

    public Page<ItemDto.ItemResponse> search(String query, String type, String category,
                                              String locationId, String status,
                                              int page, int size) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Query mongoQuery = new Query().with(pageable);

        if (query != null && !query.isBlank()) {
            Criteria criteria = new Criteria().orOperator(
                Criteria.where("title").regex(query, "i"),
                Criteria.where("description").regex(query, "i")
            );
            mongoQuery.addCriteria(criteria);
        }

        if (status != null && !status.isBlank()) {
            try {
                mongoQuery.addCriteria(Criteria.where("status").is(Item.ItemStatus.valueOf(status.toUpperCase())));
            } catch (IllegalArgumentException ignored) {}
        } else {
            // By default, if status is not specified, we probably only want ACTIVE?
            // Actually, keep default behavior
        }

        if (type != null && !type.isBlank()) {
            try {
                mongoQuery.addCriteria(Criteria.where("type").is(Item.ItemType.valueOf(type.toUpperCase())));
            } catch (IllegalArgumentException ignored) {}
        }

        if (category != null && !category.isBlank()) {
            mongoQuery.addCriteria(Criteria.where("category").is(category.toLowerCase()));
        }

        if (locationId != null && !locationId.isBlank()) {
            mongoQuery.addCriteria(Criteria.where("locationId").is(locationId));
        }

        long count = mongoTemplate.count(Query.of(mongoQuery).limit(-1).skip(-1), Item.class);
        List<Item> items = mongoTemplate.find(mongoQuery, Item.class);

        List<ItemDto.ItemResponse> responses = items.stream()
                .map(item -> toResponse(item, getUserById(item.getReporterId())))
                .toList();

        return new PageImpl<>(responses, pageable, count);
    }

    public ItemDto.ItemResponse getById(String id) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item", id));
        return toResponse(item, getUserById(item.getReporterId()));
    }

    public ItemDto.ItemResponse update(String id, ItemDto.UpdateRequest request, String email) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item", id));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!item.getReporterId().equals(user.getId()) && user.getRole() != User.Role.ADMIN) {
            throw new AccessDeniedException("You can only update your own reports");
        }

        if (request.getTitle() != null) item.setTitle(request.getTitle());
        if (request.getDescription() != null) item.setDescription(request.getDescription());
        if (request.getCategory() != null) item.setCategory(request.getCategory());
        if (request.getObjectType() != null) item.setObjectType(request.getObjectType());
        if (request.getColor() != null) item.setColor(request.getColor());
        if (request.getBrand() != null) item.setBrand(request.getBrand());
        if (request.getLocationId() != null) item.setLocationId(request.getLocationId());
        if (request.getLocationName() != null) item.setLocationName(request.getLocationName());
        if (request.getDateTime() != null) item.setDateTime(request.getDateTime());
        if (request.getStatus() != null) item.setStatus(request.getStatus());
        if (request.getAttributes() != null) item.setAttributes(request.getAttributes());

        // Mark newly added images as permanent
        if (request.getImages() != null && !request.getImages().isEmpty()) {
            imageStorageService.markAsPermanent(request.getImages());
            item.setImages(request.getImages());
        }

        Item saved = itemRepository.save(item);
        return toResponse(saved, user);
    }

    public void delete(String id, String email) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item", id));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!item.getReporterId().equals(user.getId()) && user.getRole() != User.Role.ADMIN) {
            throw new AccessDeniedException("You can only delete your own reports");
        }

        // Delete associated images
        if (item.getImages() != null) {
            item.getImages().forEach(imageStorageService::delete);
        }

        itemRepository.delete(item);
    }

    public ItemDto.ItemResponse resolve(String id, String targetUserId, String email) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item", id));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!item.getReporterId().equals(user.getId()) && user.getRole() != User.Role.ADMIN) {
            throw new AccessDeniedException("You can only resolve your own reports");
        }

        if (item.getType() == Item.ItemType.LOST) {
            // Lost item: user is thanking targetUserId for returning it.
            item.setStatus(Item.ItemStatus.RETURNED);
            item.setResolvedWithUserId(targetUserId);
        } else {
            // Found item: user is claiming they returned it to targetUserId.
            item.setStatus(Item.ItemStatus.PENDING_RETURN_APPROVAL);
            item.setReturnRequestedTo(targetUserId);
            item.setReturnRequestedAt(Instant.now());
            
            notificationService.create(
                targetUserId,
                Notification.NotificationType.RETURN_REQUEST,
                "Return Request",
                user.getName() + " says they returned '" + item.getTitle() + "' to you. Please confirm.",
                Map.of("itemId", item.getId(), "requesterId", user.getId())
            );
        }
        
        Item saved = itemRepository.save(item);
        return toResponse(saved, user);
    }

    public ItemDto.ItemResponse acceptReturn(String id, String email) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item", id));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Only the person requested can accept
        if (item.getReturnRequestedTo() == null || !item.getReturnRequestedTo().equals(user.getId())) {
            throw new AccessDeniedException("You are not authorized to accept this return");
        }

        item.setStatus(Item.ItemStatus.RETURNED);
        // The reporter (founder) is the one who gets the credit
        item.setResolvedWithUserId(item.getReporterId());
        item.setReturnRequestedTo(null);
        item.setReturnRequestedAt(null);

        // Also check if the accepting user has a matching LOST item
        List<Match> matches = matchRepository.findByFoundItemId(item.getId());
        for (Match match : matches) {
            Item lostItem = itemRepository.findById(match.getLostItemId()).orElse(null);
            if (lostItem != null && lostItem.getReporterId().equals(user.getId()) && lostItem.getStatus() != Item.ItemStatus.RETURNED) {
                lostItem.setStatus(Item.ItemStatus.RETURNED);
                lostItem.setResolvedWithUserId(item.getReporterId());
                itemRepository.save(lostItem);
                
                match.setStatus(Match.MatchStatus.RETURNED);
                matchRepository.save(match);
            }
        }

        Item saved = itemRepository.save(item);
        return toResponse(saved, getUserById(saved.getReporterId()));
    }

    public ItemDto.ItemResponse forceResolve(String id, String email) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item", id));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!item.getReporterId().equals(user.getId()) && user.getRole() != User.Role.ADMIN) {
            throw new AccessDeniedException("You can only resolve your own reports");
        }

        if (item.getStatus() != Item.ItemStatus.PENDING_RETURN_APPROVAL) {
            throw new IllegalStateException("Item is not pending approval");
        }

        // Check if 1 week has passed since request
        if (item.getReturnRequestedAt() != null && Instant.now().isAfter(item.getReturnRequestedAt().plus(7, java.time.temporal.ChronoUnit.DAYS))) {
            String targetUserId = item.getReturnRequestedTo();
            
            item.setStatus(Item.ItemStatus.RETURNED);
            item.setResolvedWithUserId(item.getReporterId());
            item.setReturnRequestedTo(null);
            item.setReturnRequestedAt(null);
            
            // Auto resolve matching lost item if exists
            if (targetUserId != null) {
                List<Match> matches = matchRepository.findByFoundItemId(item.getId());
                for (Match match : matches) {
                    Item lostItem = itemRepository.findById(match.getLostItemId()).orElse(null);
                    if (lostItem != null && lostItem.getReporterId().equals(targetUserId) && lostItem.getStatus() != Item.ItemStatus.RETURNED) {
                        lostItem.setStatus(Item.ItemStatus.RETURNED);
                        lostItem.setResolvedWithUserId(item.getReporterId());
                        itemRepository.save(lostItem);
                        
                        match.setStatus(Match.MatchStatus.RETURNED);
                        matchRepository.save(match);
                    }
                }
            }
        } else {
            throw new IllegalStateException("Must wait 1 week before force closing.");
        }

        Item saved = itemRepository.save(item);
        return toResponse(saved, user);
    }

    public Page<ItemDto.ItemResponse> getMyItems(String email, int page, int size) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return itemRepository.findByReporterId(user.getId(), pageable)
                .map(item -> toResponse(item, user));
    }

    // ─── Mapping ──────────────────────────────────────────────────────────────

    public ItemDto.ItemResponse toResponse(Item item, User reporter) {
        ItemDto.ItemResponse r = new ItemDto.ItemResponse();
        r.setId(item.getId());
        r.setReporterId(item.getReporterId());
        r.setReporterName(reporter != null ? reporter.getName() : "Unknown");
        r.setReporterImage(reporter != null ? reporter.getProfileImage() : null);
        r.setType(item.getType() != null ? item.getType().name() : null);
        r.setTitle(item.getTitle());
        r.setDescription(item.getDescription());
        r.setCategory(item.getCategory());
        r.setObjectType(item.getObjectType());
        r.setColor(item.getColor());
        r.setBrand(item.getBrand());
        r.setLocationId(item.getLocationId());
        r.setLocationName(item.getLocationName());
        r.setDateTime(item.getDateTime() != null ? item.getDateTime().toString() : null);
        r.setImages(item.getImages());
        r.setStatus(item.getStatus() != null ? item.getStatus().name() : null);
        r.setExtractedKeywords(item.getExtractedKeywords());
        r.setAttributes(item.getAttributes());
        r.setFlagged(item.isFlagged());
        r.setReturnRequestedTo(item.getReturnRequestedTo());
        r.setCreatedAt(item.getCreatedAt() != null ? item.getCreatedAt().toString() : null);
        r.setUpdatedAt(item.getUpdatedAt() != null ? item.getUpdatedAt().toString() : null);
        return r;
    }

    private User getUserById(String userId) {
        return userRepository.findById(userId).orElse(null);
    }

    private String capitalize(String s) {
        if (s == null || s.isEmpty()) return s;
        return Character.toUpperCase(s.charAt(0)) + s.substring(1);
    }
}
