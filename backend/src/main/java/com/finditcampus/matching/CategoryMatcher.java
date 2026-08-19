package com.finditcampus.matching;

import org.springframework.stereotype.Component;

/**
 * Attribute matchers for category, objectType, color, and brand scoring.
 */
@Component
public class CategoryMatcher {

    /**
     * Category score: exact = 1.0, different = 0.0, unknown = 0.5 neutral.
     */
    public double categoryScore(String catA, String catB) {
        if (catA == null && catB == null) return 0.5;
        if (catA == null || catB == null) return 0.3;
        if (catA.equalsIgnoreCase(catB)) return 1.0;
        return 0.0;
    }

    /**
     * Object type score: exact = 1.0, similar (same root category) = 0.5, different = 0.0.
     */
    public double objectTypeScore(String typeA, String typeB) {
        if (typeA == null && typeB == null) return 0.5;
        if (typeA == null || typeB == null) return 0.35;
        if (typeA.equalsIgnoreCase(typeB)) return 1.0;
        // Partial match (e.g., "laptop bag" contains "bag")
        if (typeA.toLowerCase().contains(typeB.toLowerCase()) ||
            typeB.toLowerCase().contains(typeA.toLowerCase())) {
            return 0.7;
        }
        return 0.0;
    }

    /**
     * Color score: exact = 1.0, unknown = 0.5 neutral, different = 0.0.
     */
    public double colorScore(String colorA, String colorB) {
        if (colorA == null && colorB == null) return 0.5;
        if (colorA == null || colorB == null) return 0.5; // don't penalize unknown
        if (colorA.equalsIgnoreCase(colorB)) return 1.0;
        return 0.0;
    }

    /**
     * Brand score: exact = 1.0, unknown = 0.5 neutral, different = 0.1.
     */
    public double brandScore(String brandA, String brandB) {
        if (brandA == null && brandB == null) return 0.5;
        if (brandA == null || brandB == null) return 0.5; // don't penalize missing brand
        if (brandA.equalsIgnoreCase(brandB)) return 1.0;
        return 0.1; // different brand — significant penalty but not zero
    }
}
