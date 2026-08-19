package com.finditcampus.controller;

import com.finditcampus.dto.ChatDto;
import com.finditcampus.service.ChatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/conversations")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    @GetMapping
    public ResponseEntity<List<ChatDto.ConversationResponse>> getMyConversations(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(chatService.getMyConversations(userDetails.getUsername()));
    }

    @PostMapping
    public ResponseEntity<ChatDto.ConversationResponse> createConversation(
            @Valid @RequestBody ChatDto.CreateConversationRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(chatService.createOrGetConversation(request, userDetails.getUsername()));
    }

    @GetMapping("/{id}/messages")
    public ResponseEntity<List<ChatDto.MessageResponse>> getMessages(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(chatService.getMessages(id, userDetails.getUsername()));
    }

    @PostMapping("/{id}/messages")
    public ResponseEntity<ChatDto.MessageResponse> sendMessage(
            @PathVariable String id,
            @Valid @RequestBody ChatDto.SendMessageRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(chatService.sendMessage(id, request, userDetails.getUsername()));
    }

    // WebSocket endpoint for real-time messaging
    @MessageMapping("/chat/{conversationId}")
    public void handleWebSocketMessage(
            @DestinationVariable String conversationId,
            @Payload ChatDto.SendMessageRequest request,
            Principal principal) {
        if (principal != null) {
            chatService.sendMessage(conversationId, request, principal.getName());
        }
    }

    // WebSocket endpoint for typing indicators
    @MessageMapping("/chat/{conversationId}/typing")
    public void handleTypingEvent(
            @DestinationVariable String conversationId,
            @Payload ChatDto.TypingEvent request,
            Principal principal) {
        if (principal != null) {
            chatService.sendTypingEvent(conversationId, principal.getName(), request.isTyping());
        }
    }
}
