package com.finditcampus.matching;

import com.finditcampus.model.Item;
import lombok.Data;
import org.springframework.stereotype.Component;

import java.util.*;

/**
 * Calculates the final weighted match score and generates explanations.
 *
 * Weights:
 *   Category    20%
 *   ObjectType  15%
 *   Color       10%
 *   Brand       10%
 *   Location    15%
 *   Time        10%
 *   TF-IDF      10%
 *   Jaccard     10%
 */
@Component
public class MatchScoreCalculator {

    // Weights (must sum to 1.0)
    private static final double W_CATEGORY    = 0.20;
    private static final double W_OBJECT_TYPE = 0.15;
    private static final double W_COLOR       = 0.10;
    private static final double W_BRAND       = 0.10;
    private static final double W_LOCATION    = 0.15;
    private static final double W_TIME        = 0.10;
    private static final double W_TFIDF       = 0.10;
    private static final double W_JACCARD     = 0.10;

    @Data
    public static class ScoreResult {
        private int finalScore;
        private String classification;
        private Map<String, Double> breakdown;
        private List<String> reasons;
    }

    public ScoreResult calculate(
            double categoryScore,
            double objectTypeScore,
            double colorScore,
            double brandScore,
            double locationScore,
            double timeScore,
            double tfidfScore,
            double jaccardScore,
            Item lost,
            Item found) {

        double raw =
                categoryScore    * W_CATEGORY    +
                objectTypeScore  * W_OBJECT_TYPE +
                colorScore       * W_COLOR       +
                brandScore       * W_BRAND       +
                locationScore    * W_LOCATION    +
                timeScore        * W_TIME        +
                tfidfScore       * W_TFIDF       +
                jaccardScore     * W_JACCARD;

        // Hard penalty for completely different items
        if (objectTypeScore == 0.0 || categoryScore == 0.0) {
            raw *= 0.3; // Reduce score by 70% if core identity mismatches
        }

        int finalScore = (int) Math.round(raw * 100);
        finalScore = Math.min(100, Math.max(0, finalScore));

        String classification = classify(finalScore);

        Map<String, Double> breakdown = new LinkedHashMap<>();
        breakdown.put("category",   round(categoryScore));
        breakdown.put("objectType", round(objectTypeScore));
        breakdown.put("color",      round(colorScore));
        breakdown.put("brand",      round(brandScore));
        breakdown.put("location",   round(locationScore));
        breakdown.put("time",       round(timeScore));
        breakdown.put("tfidf",      round(tfidfScore));
        breakdown.put("jaccard",    round(jaccardScore));

        List<String> reasons = generateReasons(
                categoryScore, objectTypeScore, colorScore, brandScore,
                locationScore, timeScore, tfidfScore, jaccardScore,
                lost, found);

        ScoreResult result = new ScoreResult();
        result.setFinalScore(finalScore);
        result.setClassification(classification);
        result.setBreakdown(breakdown);
        result.setReasons(reasons);
        return result;
    }

    private String classify(int score) {
        if (score >= 85) return "Strong Match";
        if (score >= 65) return "Possible Match";
        if (score >= 40) return "Weak Match";
        return "No Match";
    }

    private List<String> generateReasons(
            double categoryScore, double objectTypeScore, double colorScore, double brandScore,
            double locationScore, double timeScore, double tfidfScore, double jaccardScore,
            Item lost, Item found) {

        List<String> reasons = new ArrayList<>();

        if (categoryScore >= 0.9)    reasons.add("Same category");
        if (objectTypeScore >= 0.9)  reasons.add("Same item type");
        else if (objectTypeScore >= 0.6) reasons.add("Similar item type");
        if (colorScore >= 0.9)       reasons.add("Same color");
        if (brandScore >= 0.9)       reasons.add("Same brand");
        if (locationScore >= 0.9)    reasons.add("Reported at the same location");
        else if (locationScore >= 0.6) reasons.add("Reported in nearby locations");
        if (timeScore >= 0.8)        reasons.add("Reported close in time");
        else if (timeScore >= 0.4)   reasons.add("Reported within a day of each other");
        if (tfidfScore >= 0.5)       reasons.add("Very similar description");
        else if (tfidfScore >= 0.2)  reasons.add("Similar description");
        if (jaccardScore >= 0.6)     reasons.add("Matching keywords");

        return reasons;
    }

    private double round(double v) {
        return Math.round(v * 100.0) / 100.0;
    }
}
