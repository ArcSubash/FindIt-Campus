package com.finditcampus.service;

import com.finditcampus.dto.MatchDto;
import com.finditcampus.exception.ResourceNotFoundException;
import com.finditcampus.model.Item;
import com.finditcampus.model.Match;
import com.finditcampus.model.User;
import com.finditcampus.repository.ItemRepository;
import com.finditcampus.repository.MatchRepository;
import com.finditcampus.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MatchService {

    private final MatchRepository matchRepository;
    private final ItemRepository itemRepository;
    private final UserRepository userRepository;
    private final ItemService itemService;

    public List<MatchDto.MatchResponse> getMatchesForUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Get all items this user has reported
        List<Item> userItems = itemRepository.findByReporterId(user.getId(),
                org.springframework.data.domain.PageRequest.of(0, 100)).getContent();

        return userItems.stream()
                .flatMap(item -> matchRepository.findByLostItemIdOrFoundItemId(item.getId(), item.getId()).stream())
                .distinct()
                .filter(m -> m.getScore() >= 40)
                .filter(this::isMatchActive)
                .sorted((a, b) -> Integer.compare(b.getScore(), a.getScore()))
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public org.springframework.data.domain.Page<MatchDto.MatchResponse> getAllMatches(int page, int size) {
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size, org.springframework.data.domain.Sort.by("createdAt").descending());
        return matchRepository.findAll(pageable).map(this::toResponse);
    }

    public MatchDto.MatchResponse getById(String id) {
        Match match = matchRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Match", id));
        return toResponse(match);
    }

    public List<MatchDto.MatchResponse> getMatchesForItem(String itemId) {
        return matchRepository.findByLostItemIdOrFoundItemId(itemId, itemId).stream()
                .filter(m -> m.getScore() >= 40)
                .filter(this::isMatchActive)
                .sorted((a, b) -> Integer.compare(b.getScore(), a.getScore()))
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public MatchDto.MatchResponse updateStatus(String id, String status, String email) {
        Match match = matchRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Match", id));
        match.setStatus(Match.MatchStatus.valueOf(status.toUpperCase()));
        return toResponse(matchRepository.save(match));
    }

    private boolean isMatchActive(Match match) {
        Item lost = itemRepository.findById(match.getLostItemId()).orElse(null);
        Item found = itemRepository.findById(match.getFoundItemId()).orElse(null);
        return lost != null && lost.getStatus() == Item.ItemStatus.ACTIVE &&
               found != null && found.getStatus() == Item.ItemStatus.ACTIVE;
    }

    public MatchDto.MatchResponse toResponse(Match match) {
        MatchDto.MatchResponse r = new MatchDto.MatchResponse();
        r.setId(match.getId());
        r.setScore(match.getScore());
        r.setClassification(match.getClassification());
        r.setScoreBreakdown(match.getScoreBreakdown());
        r.setReasons(match.getReasons());
        r.setStatus(match.getStatus() != null ? match.getStatus().name() : null);
        r.setCreatedAt(match.getCreatedAt() != null ? match.getCreatedAt().toString() : null);

        itemRepository.findById(match.getLostItemId()).ifPresent(item -> {
            User reporter = userRepository.findById(item.getReporterId()).orElse(null);
            r.setLostItem(itemService.toResponse(item, reporter));
        });

        itemRepository.findById(match.getFoundItemId()).ifPresent(item -> {
            User reporter = userRepository.findById(item.getReporterId()).orElse(null);
            r.setFoundItem(itemService.toResponse(item, reporter));
        });

        return r;
    }
}
