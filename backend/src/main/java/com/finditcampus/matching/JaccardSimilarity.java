package com.finditcampus.matching;

import org.springframework.stereotype.Component;

import java.util.*;

/**
 * Jaccard similarity: J(A,B) = |A ∩ B| / |A ∪ B|
 * Compares two keyword sets.
 */
@Component
public class JaccardSimilarity {

    public double compute(List<String> keywordsA, List<String> keywordsB) {
        if (keywordsA == null || keywordsB == null) return 0.0;
        if (keywordsA.isEmpty() && keywordsB.isEmpty()) return 1.0;
        if (keywordsA.isEmpty() || keywordsB.isEmpty()) return 0.0;

        Set<String> setA = new HashSet<>(keywordsA);
        Set<String> setB = new HashSet<>(keywordsB);

        Set<String> intersection = new HashSet<>(setA);
        intersection.retainAll(setB);

        Set<String> union = new HashSet<>(setA);
        union.addAll(setB);

        if (union.isEmpty()) return 0.0;
        return (double) intersection.size() / union.size();
    }
}
