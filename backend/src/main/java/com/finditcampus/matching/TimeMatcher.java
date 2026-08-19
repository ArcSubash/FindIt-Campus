package com.finditcampus.matching;

import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;

/**
 * Time proximity scorer.
 * Configurable thresholds for time difference between lost/found timestamps.
 */
@Component
public class TimeMatcher {

    // Configurable thresholds (hours)
    private static final long THRESHOLD_1H  = 1;
    private static final long THRESHOLD_3H  = 3;
    private static final long THRESHOLD_6H  = 6;
    private static final long THRESHOLD_24H = 24;
    private static final long THRESHOLD_72H = 72;   // 3 days

    public double score(Instant timeA, Instant timeB) {
        if (timeA == null || timeB == null) return 0.5; // neutral

        long hours = Math.abs(Duration.between(timeA, timeB).toHours());

        if (hours <= THRESHOLD_1H)  return 1.0;
        if (hours <= THRESHOLD_3H)  return 0.9;
        if (hours <= THRESHOLD_6H)  return 0.75;
        if (hours <= THRESHOLD_24H) return 0.5;
        if (hours <= THRESHOLD_72H) return 0.3;
        return 0.1;
    }
}
