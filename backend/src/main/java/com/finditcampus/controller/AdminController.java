package com.finditcampus.controller;

import com.finditcampus.dto.AdminDto;
import com.finditcampus.dto.ItemDto;
import com.finditcampus.dto.MatchDto;
import com.finditcampus.model.Location;
import com.finditcampus.repository.LocationRepository;
import com.finditcampus.service.AdminService;
import com.finditcampus.service.ItemService;
import com.finditcampus.service.MatchService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final ItemService itemService;
    private final MatchService matchService;
    private final LocationRepository locationRepository;

    @GetMapping("/stats")
    public ResponseEntity<AdminDto.StatsResponse> getStats() {
        return ResponseEntity.ok(adminService.getStats());
    }

    @GetMapping("/users")
    public ResponseEntity<Page<AdminDto.UserResponse>> searchUsers(
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(adminService.searchUsers(query, page, size));
    }

    @GetMapping("/items")
    public ResponseEntity<Page<ItemDto.ItemResponse>> getAllItems(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(itemService.search(null, null, null, null, null, page, size));
    }

    @GetMapping("/matches")
    public ResponseEntity<Page<MatchDto.MatchResponse>> getAllMatches(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(matchService.getAllMatches(page, size));
    }

    @GetMapping("/locations")
    public ResponseEntity<List<AdminDto.LocationResponse>> getLocations() {
        return ResponseEntity.ok(locationRepository.findAll().stream()
                .map(this::toLocationResponse)
                .collect(Collectors.toList()));
    }

    @PostMapping("/locations")
    public ResponseEntity<AdminDto.LocationResponse> createLocation(@RequestBody Location location) {
        return ResponseEntity.ok(toLocationResponse(locationRepository.save(location)));
    }

    @PatchMapping("/locations/{id}")
    public ResponseEntity<AdminDto.LocationResponse> updateLocation(
            @PathVariable String id, @RequestBody Location request) {
        Location location = locationRepository.findById(id)
                .orElseThrow(() -> new com.finditcampus.exception.ResourceNotFoundException("Location", id));
        if (request.getName() != null) location.setName(request.getName());
        if (request.getDescription() != null) location.setDescription(request.getDescription());
        if (request.getNearbyLocationIds() != null) location.setNearbyLocationIds(request.getNearbyLocationIds());
        location.setActive(request.isActive());
        return ResponseEntity.ok(toLocationResponse(locationRepository.save(location)));
    }

    private AdminDto.LocationResponse toLocationResponse(Location l) {
        AdminDto.LocationResponse r = new AdminDto.LocationResponse();
        r.setId(l.getId());
        r.setName(l.getName());
        r.setDescription(l.getDescription());
        r.setNearbyLocationIds(l.getNearbyLocationIds());
        r.setActive(l.isActive());
        return r;
    }
}
