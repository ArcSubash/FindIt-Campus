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

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "messages")
public class Message {

    @Id
    private String id;

    @Indexed
    private String conversationId;

    private String senderId;

    private String content;

    private MessageType type;

    private Instant readAt;

    @CreatedDate
    private Instant createdAt;

    public enum MessageType {
        TEXT, VERIFICATION_REQUEST, VERIFICATION_RESPONSE, SYSTEM
    }
}
