package com.finditcampus.repository;

import com.finditcampus.model.Image;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ImageRepository extends MongoRepository<Image, String> {
    java.util.List<Image> findByIsTemporaryTrueAndExpiresAtBefore(java.time.Instant time);
    java.util.List<Image> findByIdIn(java.util.Collection<String> ids);
}
