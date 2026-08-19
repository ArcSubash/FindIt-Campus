package com.finditcampus.matching;

import org.springframework.stereotype.Component;

import java.util.*;

/**
 * Configurable stop-word processor.
 * The stop-word list is maintained here and nowhere else.
 */
@Component
public class StopWordProcessor {

    private static final Set<String> STOP_WORDS = new HashSet<>(Arrays.asList(
            "the", "a", "an", "is", "was", "were", "be", "been", "being",
            "my", "i", "me", "we", "us", "you", "he", "she", "it", "they", "them",
            "found", "lost", "near", "at", "on", "in", "and", "or", "with", "this", "that",
            "these", "those", "from", "to", "of", "by", "for", "as", "into", "through",
            "during", "before", "after", "above", "below", "up", "down", "out", "off",
            "over", "under", "again", "then", "once", "here", "there", "when", "where",
            "why", "how", "all", "both", "each", "few", "more", "most", "other", "some",
            "such", "no", "not", "only", "own", "same", "so", "than", "too", "very",
            "just", "but", "if", "while", "also", "have", "has", "had", "do", "does",
            "did", "will", "would", "could", "should", "may", "might", "shall", "must",
            "item", "thing", "object", "stuff", "around", "about", "please", "help",
            "campus", "college", "yesterday", "today", "morning", "evening", "afternoon"
    ));

    /**
     * Remove stop words from a token list.
     */
    public List<String> removeStopWords(List<String> tokens) {
        List<String> result = new ArrayList<>();
        for (String token : tokens) {
            if (!STOP_WORDS.contains(token) && token.length() > 1) {
                result.add(token);
            }
        }
        return result;
    }

    public Set<String> getStopWords() {
        return Collections.unmodifiableSet(STOP_WORDS);
    }
}
