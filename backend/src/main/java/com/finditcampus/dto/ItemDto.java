package com.finditcampus.dto;

import com.finditcampus.model.Item;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class ItemDto {

    @Data
    public static class CreateRequest {
        @NotNull(message = "Item type is required")
        private Item.ItemType type;

        @NotBlank(message = "Title is required")
        private String title;

        private String description;
        private String category;
        private String objectType;
        private String color;
        private String brand;
        private String locationId;
        private String locationName;
        private Instant dateTime;
        private List<String> images = new ArrayList<>();
        private Map<String, String> attributes = new HashMap<>();
    }

    @Data
    public static class UpdateRequest {
        private String title;
        private String description;
        private String category;
        private String objectType;
        private String color;
        private String brand;
        private String locationId;
        private String locationName;
        private Instant dateTime;
        private Item.ItemStatus status;
        private Map<String, String> attributes;
        private List<String> images;
    }

    @Data
    public static class ItemResponse {
        private String id;
        private String reporterId;
        private String reporterName;
        private String reporterImage;
        private String type;
        private String title;
        private String description;
        private String category;
        private String objectType;
        private String color;
        private String brand;
        private String locationId;
        private String locationName;
        private String dateTime;
        private List<String> images;
        private String status;
        private List<String> extractedKeywords;
        private java.util.Map<String, String> attributes;
        private boolean flagged;
        private String returnRequestedTo;
        private String createdAt;
        private String updatedAt;
    }

    @Data
    public static class AnalysisResponse {
        private String category;
        private String objectType;
        private String color;
        private String brand;
        private List<String> keywords;
        private String title; // suggested title
    }
}
