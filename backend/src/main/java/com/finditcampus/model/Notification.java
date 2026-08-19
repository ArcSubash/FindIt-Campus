package com.finditcampus.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.Indexed;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "notifications")
public class Notification {

    @Id
    private String id;

    @Indexed
    private String userId;

    private NotificationType type;

    private String title;

    private String message;

    @Builder.Default
    private boolean read = false;

    @Builder.Default
    private Map<String, String> metadata = new HashMap<>();

    @CreatedDate
    private Instant createdAt;

    public enum NotificationType {
        MATCH_FOUND, NEW_MESSAGE, VERIFICATION_REQUEST,
        VERIFICATION_ACCEPTED, VERIFICATION_REJECTED,
        ITEM_RETURNED, STATUS_CHANGE, RETURN_REQUEST
    }
}
