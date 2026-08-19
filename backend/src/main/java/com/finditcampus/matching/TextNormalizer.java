package com.finditcampus.matching;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Pattern;

/**
 * Converts raw text into normalized, cleaned tokens.
 * Pipeline: lowercase → punctuation removal → tokenization → stop-word removal → synonym normalization
 */
@Component
@RequiredArgsConstructor
public class TextNormalizer {

    private static final Pattern NON_ALPHA = Pattern.compile("[^a-z0-9\\s]");
    private static final Pattern WHITESPACE = Pattern.compile("\\s+");

    private final StopWordProcessor stopWordProcessor;
    private final SynonymNormalizer synonymNormalizer;

    /**
     * Full normalization pipeline.
     */
    public List<String> normalize(String text) {
        if (text == null || text.isBlank()) return new ArrayList<>();

        // 1. Lowercase
        String lower = text.toLowerCase();

        // 2. Remove punctuation
        String cleaned = NON_ALPHA.matcher(lower).replaceAll(" ");

        // 3. Tokenize
        String[] rawTokens = WHITESPACE.split(cleaned.trim());
        List<String> tokens = new ArrayList<>(Arrays.asList(rawTokens));

        // 4. Remove stop words
        List<String> filtered = stopWordProcessor.removeStopWords(tokens);

        // 5. Synonym normalization
        return synonymNormalizer.normalizeAll(filtered);
    }

    /**
     * Normalize without synonym normalization (for TF-IDF).
     */
    public List<String> normalizeRaw(String text) {
        if (text == null || text.isBlank()) return new ArrayList<>();

        String lower = text.toLowerCase();
        String cleaned = NON_ALPHA.matcher(lower).replaceAll(" ");
        String[] rawTokens = WHITESPACE.split(cleaned.trim());
        List<String> tokens = new ArrayList<>(Arrays.asList(rawTokens));
        return stopWordProcessor.removeStopWords(tokens);
    }
}
