package com.finditcampus.controller;

import com.finditcampus.dto.ItemDto;
import com.finditcampus.service.ItemService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/items")
@RequiredArgsConstructor
public class ItemController {

    private final ItemService itemService;

    @GetMapping
    public ResponseEntity<Page<ItemDto.ItemResponse>> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String locationId,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(itemService.search(q, type, category, locationId, status, page, size));
    }

    @PostMapping
    public ResponseEntity<ItemDto.ItemResponse> create(
            @Valid @RequestBody ItemDto.CreateRequest request,
            @AuthenticationPrincipal UserDetails userDetails) throws IOException {
        return ResponseEntity.ok(itemService.create(request, userDetails.getUsername()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ItemDto.ItemResponse> getById(@PathVariable String id) {
        return ResponseEntity.ok(itemService.getById(id));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<ItemDto.ItemResponse> update(
            @PathVariable String id,
            @RequestBody ItemDto.UpdateRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(itemService.update(id, request, userDetails.getUsername()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetails userDetails) {
        itemService.delete(id, userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/resolve")
    public ResponseEntity<ItemDto.ItemResponse> resolve(
            @PathVariable String id,
            @RequestBody java.util.Map<String, String> body,
            @AuthenticationPrincipal UserDetails userDetails) {
        String resolvedWithUserId = body.get("resolvedWithUserId");
        return ResponseEntity.ok(itemService.resolve(id, resolvedWithUserId, userDetails.getUsername()));
    }

    @PostMapping("/{id}/accept-return")
    public ResponseEntity<ItemDto.ItemResponse> acceptReturn(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(itemService.acceptReturn(id, userDetails.getUsername()));
    }

    @PostMapping("/{id}/force-resolve")
    public ResponseEntity<ItemDto.ItemResponse> forceResolve(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(itemService.forceResolve(id, userDetails.getUsername()));
    }

    @PostMapping("/upload-image")
    public ResponseEntity<String> uploadImage(@RequestParam("file") MultipartFile file) throws IOException {
        return ResponseEntity.ok(itemService.uploadImage(file));
    }

    @PostMapping("/analyze")
    public ResponseEntity<ItemDto.AnalysisResponse> analyze(@RequestBody java.util.Map<String, String> body) {
        String description = body.get("description");
        return ResponseEntity.ok(itemService.analyzeDescription(description));
    }

    @GetMapping("/my")
    public ResponseEntity<Page<ItemDto.ItemResponse>> getMyItems(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(itemService.getMyItems(userDetails.getUsername(), page, size));
    }
}
