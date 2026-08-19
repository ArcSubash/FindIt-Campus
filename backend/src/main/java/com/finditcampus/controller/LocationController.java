package com.finditcampus.controller;

import com.finditcampus.dto.AdminDto;
import com.finditcampus.model.Location;
import com.finditcampus.repository.LocationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/locations")
@RequiredArgsConstructor
public class LocationController {

    private final LocationRepository locationRepository;

    @GetMapping
    public ResponseEntity<List<AdminDto.LocationResponse>> getAll() {
        return ResponseEntity.ok(locationRepository.findByActiveTrue().stream()
                .map(this::toResponse)
                .collect(Collectors.toList()));
    }

    private AdminDto.LocationResponse toResponse(Location l) {
        AdminDto.LocationResponse r = new AdminDto.LocationResponse();
        r.setId(l.getId());
        r.setName(l.getName());
        r.setDescription(l.getDescription());
        r.setNearbyLocationIds(l.getNearbyLocationIds());
        r.setActive(l.isActive());
        return r;
    }
}
