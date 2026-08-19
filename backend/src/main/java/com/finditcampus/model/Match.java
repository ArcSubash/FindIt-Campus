package com.finditcampus.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "matches")
public class Match {

    @Id
    private String id;

    private String lostItemId;

    private String foundItemId;

    private int score; // 0–100

    private String classification; // Strong Match, Possible Match, Weak Match

    @Builder.Default
    private Map<String, Double> scoreBreakdown = new HashMap<>();

    @Builder.Default
    private List<String> reasons = new ArrayList<>();

    @Builder.Default
    private MatchStatus status = MatchStatus.PENDING;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public enum MatchStatus {
        PENDING, ACCEPTED, REJECTED, IN_VERIFICATION, VERIFIED, RETURNED
    }
}
