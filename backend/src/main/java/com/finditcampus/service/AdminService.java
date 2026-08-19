package com.finditcampus.service;

import com.finditcampus.dto.AdminDto;
import com.finditcampus.model.Item;
import com.finditcampus.model.Match;
import com.finditcampus.repository.ItemRepository;
import com.finditcampus.repository.MatchRepository;
import com.finditcampus.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final ItemRepository itemRepository;
    private final MatchRepository matchRepository;

    public AdminDto.StatsResponse getStats() {
        AdminDto.StatsResponse stats = new AdminDto.StatsResponse();
        stats.setTotalUsers(userRepository.count());
        stats.setActiveLostItems(itemRepository.countByTypeAndStatus(Item.ItemType.LOST, Item.ItemStatus.ACTIVE));
        stats.setActiveFoundItems(itemRepository.countByTypeAndStatus(Item.ItemType.FOUND, Item.ItemStatus.ACTIVE));
        stats.setTotalMatches(matchRepository.count());
        stats.setReturnedItems(itemRepository.countByTypeAndStatus(Item.ItemType.FOUND, Item.ItemStatus.RETURNED));
        stats.setPendingVerification(itemRepository.countByStatus(Item.ItemStatus.IN_VERIFICATION));
        stats.setFlaggedItems(itemRepository.countByStatus(Item.ItemStatus.FLAGGED));
        stats.setSuccessfulMatches(matchRepository.countByStatus(Match.MatchStatus.RETURNED));
        return stats;
    }

    public org.springframework.data.domain.Page<AdminDto.UserResponse> searchUsers(String query, int page, int size) {
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size, org.springframework.data.domain.Sort.by("createdAt").descending());
        org.springframework.data.domain.Page<com.finditcampus.model.User> users;
        if (query == null || query.trim().isEmpty()) {
            users = userRepository.findAll(pageable);
        } else {
            users = userRepository.searchUsers(query, pageable);
        }
        return users.map(u -> {
            AdminDto.UserResponse r = new AdminDto.UserResponse();
            r.setId(u.getId());
            r.setName(u.getName());
            r.setEmail(u.getEmail());
            r.setRole(u.getRole().name());
            r.setDepartment(u.getDepartment());
            r.setStudentId(u.getStudentId());
            r.setProfileImage(u.getProfileImage());
            return r;
        });
    }
}
