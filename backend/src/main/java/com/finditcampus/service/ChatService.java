package com.finditcampus.service;

import com.finditcampus.dto.ChatDto;
import com.finditcampus.exception.ResourceNotFoundException;
import com.finditcampus.model.Conversation;
import com.finditcampus.model.Message;
import com.finditcampus.model.Notification;
import com.finditcampus.model.User;
import com.finditcampus.repository.ConversationRepository;
import com.finditcampus.repository.MessageRepository;
import com.finditcampus.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final SimpMessagingTemplate messagingTemplate;
    private final MatchService matchService;
    private final ItemService itemService;

    public ChatDto.ConversationResponse createOrGetConversation(ChatDto.CreateConversationRequest request, String email) {
        User currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Check if conversation already exists for this match or item
        if (request.getMatchId() != null && !request.getMatchId().isEmpty()) {
            List<Conversation> existing = conversationRepository.findByMatchId(request.getMatchId());
            if (!existing.isEmpty()) {
                return toConversationResponse(existing.get(0), currentUser.getId());
            }
        } else if (request.getItemId() != null) {
            List<Conversation> existing = conversationRepository.findByItemId(request.getItemId());
            // Filter by participants
            for (Conversation conv : existing) {
                if (conv.getParticipants().containsAll(request.getParticipants()) && request.getParticipants().containsAll(conv.getParticipants())) {
                    return toConversationResponse(conv, currentUser.getId());
                }
            }
        }

        Conversation conversation = Conversation.builder()
                .participants(new ArrayList<>(request.getParticipants()))
                .matchId(request.getMatchId())
                .itemId(request.getItemId())
                .build();

        Conversation saved = conversationRepository.save(conversation);
        return toConversationResponse(saved, currentUser.getId());
    }

    public List<ChatDto.ConversationResponse> getMyConversations(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return conversationRepository.findByParticipant(user.getId()).stream()
                .sorted((a, b) -> {
                    if (a.getLastMessageAt() == null) return 1;
                    if (b.getLastMessageAt() == null) return -1;
                    return b.getLastMessageAt().compareTo(a.getLastMessageAt());
                })
                .map(c -> toConversationResponse(c, user.getId()))
                .collect(Collectors.toList());
    }

    public List<ChatDto.MessageResponse> getMessages(String conversationId, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation", conversationId));

        if (!conversation.getParticipants().contains(user.getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Not a participant");
        }

        // Mark as read
        List<Message> messages = messageRepository.findByConversationIdOrderByCreatedAtAsc(conversationId);
        messages.stream()
                .filter(m -> !m.getSenderId().equals(user.getId()) && m.getReadAt() == null)
                .forEach(m -> {
                    m.setReadAt(Instant.now());
                    messageRepository.save(m);
                });

        return messages.stream().map(m -> toMessageResponse(m)).collect(Collectors.toList());
    }

    public ChatDto.MessageResponse sendMessage(String conversationId, ChatDto.SendMessageRequest request, String email) {
        User sender = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation", conversationId));

        if (!conversation.getParticipants().contains(sender.getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Not a participant");
        }

        Message message = Message.builder()
                .conversationId(conversationId)
                .senderId(sender.getId())
                .content(request.getContent())
                .type(parseMessageType(request.getType()))
                .build();

        Message saved = messageRepository.save(message);

        // Update conversation last message
        conversation.setLastMessage(request.getContent());
        conversation.setLastMessageAt(Instant.now());
        conversationRepository.save(conversation);

        ChatDto.MessageResponse response = toMessageResponse(saved);
        response.setSenderName(sender.getName());
        response.setSenderImage(sender.getProfileImage());

        // Push to other participants via WebSocket
        conversation.getParticipants().stream()
                .filter(pid -> !pid.equals(sender.getId()))
                .forEach(recipientId -> {
                    userRepository.findById(recipientId).ifPresent(recipient -> {
                        messagingTemplate.convertAndSendToUser(recipient.getEmail(), "/queue/messages", response);
                        // Send notification for new message
                        notificationService.create(
                                recipientId,
                                Notification.NotificationType.NEW_MESSAGE,
                                "New message from " + sender.getName(),
                                request.getContent().length() > 60
                                        ? request.getContent().substring(0, 60) + "..." : request.getContent(),
                                Map.of("conversationId", conversationId, "senderId", sender.getId())
                        );
                    });
                });

        return response;
    }

    public void sendTypingEvent(String conversationId, String email, boolean isTyping) {
        User sender = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation", conversationId));

        if (!conversation.getParticipants().contains(sender.getId())) {
            return; // Ignore if not participant
        }

        ChatDto.TypingEvent event = new ChatDto.TypingEvent();
        event.setTyping(isTyping);
        event.setSenderId(sender.getId());

        conversation.getParticipants().stream()
                .filter(pid -> !pid.equals(sender.getId()))
                .forEach(recipientId -> {
                    userRepository.findById(recipientId).ifPresent(recipient -> {
                        messagingTemplate.convertAndSendToUser(recipient.getEmail(), "/queue/typing/" + conversationId, event);
                    });
                });
    }

    private ChatDto.ConversationResponse toConversationResponse(Conversation c, String currentUserId) {
        ChatDto.ConversationResponse r = new ChatDto.ConversationResponse();
        r.setId(c.getId());
        r.setMatchId(c.getMatchId());
        r.setItemId(c.getItemId());
        r.setLastMessage(c.getLastMessage());
        r.setLastMessageAt(c.getLastMessageAt() != null ? c.getLastMessageAt().toString() : null);
        r.setCreatedAt(c.getCreatedAt() != null ? c.getCreatedAt().toString() : null);
        r.setUnreadCount((int) messageRepository
                .countByConversationIdAndSenderIdNotAndReadAtIsNull(c.getId(), currentUserId));

        List<ChatDto.ParticipantInfo> participants = c.getParticipants().stream()
                .map(pid -> {
                    ChatDto.ParticipantInfo p = new ChatDto.ParticipantInfo();
                    p.setId(pid);
                    userRepository.findById(pid).ifPresent(u -> {
                        p.setName(u.getName());
                        p.setProfileImage(u.getProfileImage());
                    });
                    return p;
                }).collect(Collectors.toList());
        r.setParticipants(participants);

        if (c.getMatchId() != null) {
            try {
                r.setMatch(matchService.getById(c.getMatchId()));
            } catch (Exception ignored) {}
        }
        
        if (c.getItemId() != null) {
            try {
                r.setItem(itemService.getById(c.getItemId()));
            } catch (Exception ignored) {}
        }

        return r;
    }

    private ChatDto.MessageResponse toMessageResponse(Message m) {
        ChatDto.MessageResponse r = new ChatDto.MessageResponse();
        r.setId(m.getId());
        r.setConversationId(m.getConversationId());
        r.setSenderId(m.getSenderId());
        r.setContent(m.getContent());
        r.setType(m.getType() != null ? m.getType().name() : "TEXT");
        r.setReadAt(m.getReadAt() != null ? m.getReadAt().toString() : null);
        r.setCreatedAt(m.getCreatedAt() != null ? m.getCreatedAt().toString() : null);
        userRepository.findById(m.getSenderId()).ifPresent(u -> {
            r.setSenderName(u.getName());
            r.setSenderImage(u.getProfileImage());
        });
        return r;
    }

    private Message.MessageType parseMessageType(String type) {
        try {
            return Message.MessageType.valueOf(type != null ? type.toUpperCase() : "TEXT");
        } catch (Exception e) {
            return Message.MessageType.TEXT;
        }
    }
}
