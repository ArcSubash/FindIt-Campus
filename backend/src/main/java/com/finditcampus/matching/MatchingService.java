package com.finditcampus.matching;

import com.finditcampus.model.Item;
import com.finditcampus.model.Match;
import com.finditcampus.repository.ItemRepository;
import com.finditcampus.repository.MatchRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Orchestrates the entire matching pipeline.
 * This is the entry point for all matching logic.
 * Controllers/services call only this class — not individual matchers directly.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MatchingService {

    private final ItemRepository itemRepository;
    private final MatchRepository matchRepository;
    private final TextNormalizer textNormalizer;
    private final TfidfCalculator tfidfCalculator;
    private final JaccardSimilarity jaccardSimilarity;
    private final CategoryMatcher categoryMatcher;
    private final LocationMatcher locationMatcher;
    private final TimeMatcher timeMatcher;
    private final MatchScoreCalculator scoreCalculator;

    @Value("${app.matching.min-score-threshold}")
    private int minScoreThreshold;

    /**
     * Triggered when a new item is reported.
     * Finds all candidate matches and persists them.
     */
    @Async
    public void findAndPersistMatches(Item newItem) {
        log.debug("Running matching for item: {}", newItem.getId());

        // Determine opposite type for matching (lost ↔ found)
        Item.ItemType oppositeType = newItem.getType() == Item.ItemType.LOST
                ? Item.ItemType.FOUND : Item.ItemType.LOST;

        // Get active items of opposite type — filter candidates by category first
        List<Item> candidates = getCandidates(newItem, oppositeType);

        List<Match> newMatches = new ArrayList<>();

        for (Item candidate : candidates) {
            Item lostItem  = newItem.getType() == Item.ItemType.LOST ? newItem : candidate;
            Item foundItem = newItem.getType() == Item.ItemType.FOUND ? newItem : candidate;

            // Skip if match already exists
            Optional<Match> existing = matchRepository.findByLostItemIdAndFoundItemId(lostItem.getId(), foundItem.getId());
            if (existing.isPresent()) continue;

            MatchScoreCalculator.ScoreResult result = computeScore(lostItem, foundItem);

            if (result.getFinalScore() >= minScoreThreshold) {
                Match match = Match.builder()
                        .lostItemId(lostItem.getId())
                        .foundItemId(foundItem.getId())
                        .score(result.getFinalScore())
                        .classification(result.getClassification())
                        .scoreBreakdown(result.getBreakdown())
                        .reasons(result.getReasons())
                        .status(Match.MatchStatus.PENDING)
                        .build();

                newMatches.add(match);
                log.debug("Match found: {}% between {} and {}", result.getFinalScore(), lostItem.getId(), foundItem.getId());
            }
        }

        if (!newMatches.isEmpty()) {
            matchRepository.saveAll(newMatches);
            log.info("Persisted {} matches for item {}", newMatches.size(), newItem.getId());
        }
    }

    /**
     * Compute match score between a lost and found item.
     */
    public MatchScoreCalculator.ScoreResult computeScore(Item lost, Item found) {
        // Normalize and extract keywords
        List<String> tokensLost  = textNormalizer.normalize(lost.getDescription());
        List<String> tokensFound = textNormalizer.normalize(found.getDescription());

        List<String> keywordsLost  = new ArrayList<>(lost.getExtractedKeywords());
        List<String> keywordsFound = new ArrayList<>(found.getExtractedKeywords());

        // If no pre-extracted keywords, compute on the fly
        if (keywordsLost.isEmpty())  keywordsLost  = tokensLost;
        if (keywordsFound.isEmpty()) keywordsFound = tokensFound;

        // Compute scores
        double categoryScore    = categoryMatcher.categoryScore(lost.getCategory(), found.getCategory());
        double objectTypeScore  = categoryMatcher.objectTypeScore(lost.getObjectType(), found.getObjectType());
        double colorScore       = categoryMatcher.colorScore(lost.getColor(), found.getColor());
        double brandScore       = categoryMatcher.brandScore(lost.getBrand(), found.getBrand());
        double locationScore    = locationMatcher.score(lost.getLocationId(), found.getLocationId());
        double timeScore        = timeMatcher.score(lost.getDateTime(), found.getDateTime());
        double tfidfScore       = tfidfCalculator.computeSimilarity(tokensLost, tokensFound);
        double jaccardScore     = jaccardSimilarity.compute(keywordsLost, keywordsFound);

        return scoreCalculator.calculate(
                categoryScore, objectTypeScore, colorScore, brandScore,
                locationScore, timeScore, tfidfScore, jaccardScore,
                lost, found);
    }

    /**
     * Candidate filtering optimization:
     * 1. Opposite type
     * 2. ACTIVE status
     * 3. Same or similar category (if available)
     */
    private List<Item> getCandidates(Item item, Item.ItemType oppositeType) {
        if (item.getCategory() != null && !item.getCategory().isBlank()) {
            List<Item> byCat = itemRepository.findByCategoryAndTypeAndStatus(
                    item.getCategory(), oppositeType, Item.ItemStatus.ACTIVE);
            if (!byCat.isEmpty()) return byCat;
        }
        // Fall back to all active items of opposite type
        return itemRepository.findByTypeAndStatus(oppositeType, Item.ItemStatus.ACTIVE);
    }
}
