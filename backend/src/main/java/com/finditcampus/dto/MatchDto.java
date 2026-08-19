package com.finditcampus.dto;

import lombok.Data;
import java.util.List;
import java.util.Map;

public class MatchDto {

    @Data
    public static class MatchResponse {
        private String id;
        private ItemDto.ItemResponse lostItem;
        private ItemDto.ItemResponse foundItem;
        private int score;
        private String classification;
        private Map<String, Double> scoreBreakdown;
        private List<String> reasons;
        private String status;
        private String createdAt;
    }
}
