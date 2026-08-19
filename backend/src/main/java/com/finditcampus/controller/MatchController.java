package com.finditcampus.controller;

import com.finditcampus.dto.MatchDto;
import com.finditcampus.service.MatchService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matches")
@RequiredArgsConstructor
public class MatchController {

    private final MatchService matchService;

    @GetMapping
    public ResponseEntity<List<MatchDto.MatchResponse>> getMyMatches(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(matchService.getMatchesForUser(userDetails.getUsername()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<MatchDto.MatchResponse> getById(@PathVariable String id) {
        return ResponseEntity.ok(matchService.getById(id));
    }

    @GetMapping("/item/{itemId}")
    public ResponseEntity<List<MatchDto.MatchResponse>> getByItem(@PathVariable String itemId) {
        return ResponseEntity.ok(matchService.getMatchesForItem(itemId));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<MatchDto.MatchResponse> updateStatus(
            @PathVariable String id,
            @RequestBody java.util.Map<String, String> body,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(matchService.updateStatus(id, body.get("status"), userDetails.getUsername()));
    }
}
