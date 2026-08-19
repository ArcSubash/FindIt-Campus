package com.finditcampus.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;
import java.util.List;

public class ChatDto {

    @Data
    public static class CreateConversationRequest {
        private String matchId;
        @NotEmpty
        private List<String> participants;
        private String itemId;
    }

    @Data
    public static class SendMessageRequest {
        @NotBlank
        private String content;
        private String type = "TEXT"; // TEXT, VERIFICATION_REQUEST, VERIFICATION_RESPONSE
    }

    @Data
    public static class MessageResponse {
        private String id;
        private String conversationId;
        private String senderId;
        private String senderName;
        private String senderImage;
        private String content;
        private String type;
        private String readAt;
        private String createdAt;
    }

    @Data
    public static class ConversationResponse {
        private String id;
        private List<ParticipantInfo> participants;
        private String itemId;
        private String matchId;
        private String lastMessage;
        private String lastMessageAt;
        private int unreadCount;
        private String createdAt;
        private ItemDto.ItemResponse item;
        private MatchDto.MatchResponse match;
    }

    @Data
    public static class ParticipantInfo {
        private String id;
        private String name;
        private String profileImage;
    }

    @Data
    public static class TypingEvent {
        private boolean typing;
        private String senderId;
    }
}
