package com.finditcampus.matching;

import com.finditcampus.model.Location;
import com.finditcampus.repository.LocationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

/**
 * Location proximity scorer.
 * Identical → 1.0, Nearby → 0.7, Distant → 0.2, Unknown → 0.5 (neutral)
 */
@Component
@RequiredArgsConstructor
public class LocationMatcher {

    private final LocationRepository locationRepository;

    public double score(String locationIdA, String locationIdB) {
        if (locationIdA == null && locationIdB == null) return 0.5;
        if (locationIdA == null || locationIdB == null) return 0.5;

        if (locationIdA.equals(locationIdB)) return 1.0;

        // Check if they are nearby
        Optional<Location> locA = locationRepository.findById(locationIdA);
        if (locA.isPresent()) {
            List<String> nearby = locA.get().getNearbyLocationIds();
            if (nearby != null && nearby.contains(locationIdB)) {
                return 0.7;
            }
        }

        Optional<Location> locB = locationRepository.findById(locationIdB);
        if (locB.isPresent()) {
            List<String> nearby = locB.get().getNearbyLocationIds();
            if (nearby != null && nearby.contains(locationIdA)) {
                return 0.7;
            }
        }

        return 0.2;
    }
}
