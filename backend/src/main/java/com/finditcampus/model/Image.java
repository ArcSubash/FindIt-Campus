package com.finditcampus.model;

import lombok.Builder;
import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Builder
@Document(collection = "images")
public class Image {
    @Id
    private String id;
    private String filename;
    private String contentType;
    private byte[] data;

    @Builder.Default
    private boolean isTemporary = true;
    
    private java.time.Instant expiresAt;
}
