package com.finditcampus.dto;

import lombok.Data;
import java.util.Map;

public class NotificationDto {

    @Data
    public static class NotificationResponse {
        private String id;
        private String type;
        private String title;
        private String message;
        private boolean read;
        private Map<String, String> metadata;
        private String createdAt;
    }
}
