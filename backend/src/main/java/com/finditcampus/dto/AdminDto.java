package com.finditcampus.dto;

import lombok.Data;
import java.util.List;

public class AdminDto {

    @Data
    public static class StatsResponse {
        private long totalUsers;
        private long activeLostItems;
        private long activeFoundItems;
        private long totalMatches;
        private long returnedItems;
        private long pendingVerification;
        private long flaggedItems;
        private long successfulMatches;
    }

    @Data
    public static class LocationResponse {
        private String id;
        private String name;
        private String description;
        private List<String> nearbyLocationIds;
        private boolean active;
    }

    @Data
    public static class UserResponse {
        private String id;
        private String name;
        private String email;
        private String role;
        private String department;
        private String studentId;
        private String profileImage;
    }
}
