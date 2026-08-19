package com.finditcampus.service;

import com.finditcampus.model.Image;
import com.finditcampus.repository.ImageRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.coobird.thumbnailator.Thumbnails;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ImageStorageService {

    private final ImageRepository imageRepository;

    private static final List<String> ALLOWED_TYPES = Arrays.asList(
            "image/jpeg", "image/png", "image/webp", "image/gif"
    );

    @Value("${app.upload.max-size-bytes}")
    private long maxSizeBytes;

    public String store(MultipartFile file) throws IOException {
        validate(file);

        // Compress image using Thumbnailator
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Thumbnails.of(file.getInputStream())
                .scale(1.0) // Keep original dimensions
                .outputQuality(0.7) // Compress to 70% quality
                .outputFormat("jpg") // Convert to JPG to save space reliably
                .toOutputStream(baos);

        byte[] compressedData = baos.toByteArray();

        Image image = Image.builder()
                .filename(file.getOriginalFilename())
                .contentType("image/jpeg") // We compressed it to JPG
                .data(compressedData)
                .isTemporary(true)
                .expiresAt(Instant.now().plus(1, ChronoUnit.HOURS))
                .build();

        Image savedImage = imageRepository.save(image);
        String urlFilename = savedImage.getId() + ".jpg";

        log.debug("Stored temporary image in database: {}", urlFilename);
        return "/uploads/" + urlFilename;
    }

    public void markAsPermanent(List<String> imageUrls) {
        if (imageUrls == null || imageUrls.isEmpty()) return;

        List<String> ids = imageUrls.stream()
                .filter(url -> url != null && url.startsWith("/uploads/"))
                .map(url -> {
                    String filename = url.substring("/uploads/".length());
                    if (filename.contains(".")) {
                        return filename.substring(0, filename.lastIndexOf('.'));
                    }
                    return filename;
                })
                .collect(Collectors.toList());

        if (ids.isEmpty()) return;

        List<Image> images = imageRepository.findByIdIn(ids);
        images.forEach(img -> {
            img.setTemporary(false);
            img.setExpiresAt(null);
        });
        
        imageRepository.saveAll(images);
        log.debug("Marked {} images as permanent", images.size());
    }

    public void delete(String imageUrl) {
        if (imageUrl == null || !imageUrl.startsWith("/uploads/")) return;
        try {
            String filename = imageUrl.substring("/uploads/".length());
            String id = filename;
            if (filename.contains(".")) {
                id = filename.substring(0, filename.lastIndexOf('.'));
            }
            imageRepository.deleteById(id);
            log.debug("Deleted image from database: {}", id);
        } catch (Exception e) {
            log.warn("Failed to delete image: {}", imageUrl);
        }
    }

    @Scheduled(cron = "0 0 * * * *") // Run every hour
    public void cleanupTemporaryImages() {
        log.info("Running cleanup of temporary images...");
        List<Image> expiredImages = imageRepository.findByIsTemporaryTrueAndExpiresAtBefore(Instant.now());
        if (!expiredImages.isEmpty()) {
            imageRepository.deleteAll(expiredImages);
            log.info("Deleted {} expired temporary images.", expiredImages.size());
        }
    }

    private void validate(MultipartFile file) {
        if (file.isEmpty()) throw new IllegalArgumentException("Image file is empty");
        if (!ALLOWED_TYPES.contains(file.getContentType())) {
            throw new IllegalArgumentException("Only JPEG, PNG, WebP, and GIF images are allowed");
        }
        if (file.getSize() > maxSizeBytes) {
            throw new IllegalArgumentException("Image size exceeds limit");
        }
    }
}
