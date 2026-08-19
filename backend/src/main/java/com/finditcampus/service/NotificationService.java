package com.finditcampus.service;

import com.finditcampus.dto.NotificationDto;
import com.finditcampus.model.Notification;
import com.finditcampus.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public Notification create(String userId, Notification.NotificationType type,
                               String title, String message, Map<String, String> metadata) {
        Notification notification = Notification.builder()
                .userId(userId)
                .type(type)
                .title(title)
                .message(message)
                .metadata(metadata != null ? metadata : Map.of())
                .read(false)
                .build();

        Notification saved = notificationRepository.save(notification);

        // Push via WebSocket to the specific user
        try {
            messagingTemplate.convertAndSendToUser(
                    userId, "/queue/notifications", toResponse(saved));
        } catch (Exception e) {
            // WebSocket delivery failure is non-critical
        }

        return saved;
    }

    public Page<NotificationDto.NotificationResponse> getForUser(String userId, int page, int size) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
                .map(this::toResponse);
    }

    public long getUnreadCount(String userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    public void markRead(String notificationId, String userId) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            if (n.getUserId().equals(userId)) {
                n.setRead(true);
                notificationRepository.save(n);
            }
        });
    }

    public void markAllRead(String userId) {
        List<Notification> unread = notificationRepository.findByUserIdAndReadFalseOrderByCreatedAtDesc(userId);
        unread.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(unread);
    }

    public NotificationDto.NotificationResponse toResponse(Notification n) {
        NotificationDto.NotificationResponse r = new NotificationDto.NotificationResponse();
        r.setId(n.getId());
        r.setType(n.getType() != null ? n.getType().name() : null);
        r.setTitle(n.getTitle());
        r.setMessage(n.getMessage());
        r.setRead(n.isRead());
        r.setMetadata(n.getMetadata());
        r.setCreatedAt(n.getCreatedAt() != null ? n.getCreatedAt().toString() : null);
        return r;
    }
}
