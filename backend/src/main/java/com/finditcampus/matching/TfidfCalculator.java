package com.finditcampus.matching;

import org.springframework.stereotype.Component;

import java.util.*;

/**
 * TF-IDF calculator for local text similarity.
 * Computes term frequency–inverse document frequency vectors
 * then uses cosine similarity to compare them.
 */
@Component
public class TfidfCalculator {

    /**
     * Compute cosine similarity between two text documents using TF-IDF.
     *
     * @param tokensA normalized tokens from document A
     * @param tokensB normalized tokens from document B
     * @return cosine similarity score [0.0, 1.0]
     */
    public double computeSimilarity(List<String> tokensA, List<String> tokensB) {
        if (tokensA.isEmpty() || tokensB.isEmpty()) return 0.0;

        // Build vocabulary
        Set<String> vocabulary = new HashSet<>();
        vocabulary.addAll(tokensA);
        vocabulary.addAll(tokensB);

        // Compute TF for each document
        Map<String, Double> tfA = computeTf(tokensA);
        Map<String, Double> tfB = computeTf(tokensB);

        // Compute IDF across the 2-document corpus
        Map<String, Double> idf = computeIdf(vocabulary, Arrays.asList(tokensA, tokensB));

        // Compute TF-IDF vectors
        Map<String, Double> tfidfA = computeTfidf(vocabulary, tfA, idf);
        Map<String, Double> tfidfB = computeTfidf(vocabulary, tfB, idf);

        return cosine(tfidfA, tfidfB, vocabulary);
    }

    private Map<String, Double> computeTf(List<String> tokens) {
        Map<String, Integer> counts = new HashMap<>();
        for (String t : tokens) counts.merge(t, 1, Integer::sum);
        Map<String, Double> tf = new HashMap<>();
        int total = tokens.size();
        for (Map.Entry<String, Integer> e : counts.entrySet()) {
            tf.put(e.getKey(), (double) e.getValue() / total);
        }
        return tf;
    }

    private Map<String, Double> computeIdf(Set<String> vocabulary, List<List<String>> docs) {
        int N = docs.size();
        Map<String, Double> idf = new HashMap<>();
        for (String term : vocabulary) {
            long df = docs.stream().filter(d -> d.contains(term)).count();
            idf.put(term, Math.log((double) (N + 1) / (df + 1)) + 1.0);
        }
        return idf;
    }

    private Map<String, Double> computeTfidf(Set<String> vocabulary, Map<String, Double> tf, Map<String, Double> idf) {
        Map<String, Double> tfidf = new HashMap<>();
        for (String term : vocabulary) {
            tfidf.put(term, tf.getOrDefault(term, 0.0) * idf.getOrDefault(term, 0.0));
        }
        return tfidf;
    }

    private double cosine(Map<String, Double> a, Map<String, Double> b, Set<String> vocab) {
        double dot = 0.0, normA = 0.0, normB = 0.0;
        for (String term : vocab) {
            double va = a.getOrDefault(term, 0.0);
            double vb = b.getOrDefault(term, 0.0);
            dot += va * vb;
            normA += va * va;
            normB += vb * vb;
        }
        if (normA == 0 || normB == 0) return 0.0;
        return dot / (Math.sqrt(normA) * Math.sqrt(normB));
    }
}
