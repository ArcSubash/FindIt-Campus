package com.finditcampus.repository;

import com.finditcampus.model.Location;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LocationRepository extends MongoRepository<Location, String> {

    List<Location> findByActiveTrue();

    Optional<Location> findByName(String name);
}
