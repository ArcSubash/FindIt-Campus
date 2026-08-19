package com.finditcampus.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.Indexed;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "items")
public class Item {

    @Id
    private String id;

    @Indexed
    private String reporterId;

    private ItemType type; // LOST or FOUND

    private String title;

    private String description;

    private String category;

    private String objectType;

    private String color;

    private String brand;

    @Indexed
    private String locationId;

    private String locationName;

    private Instant dateTime; // when item was lost/found

    @Builder.Default
    private List<String> images = new ArrayList<>();

    @Builder.Default
    private ItemStatus status = ItemStatus.ACTIVE;

    @Builder.Default
    private List<String> extractedKeywords = new ArrayList<>();

    @Builder.Default
    private Map<String, String> attributes = new HashMap<>();

    private boolean flagged;

    private String flagReason;

    private String resolvedWithUserId;

    private String returnRequestedTo;

    private Instant returnRequestedAt;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public enum ItemType {
        LOST, FOUND
    }

    public enum ItemStatus {
        ACTIVE, MATCHED, IN_VERIFICATION, PENDING_RETURN_APPROVAL, RETURNED, CLOSED, FLAGGED
    }
}
