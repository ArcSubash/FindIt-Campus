package com.finditcampus.matching;

import org.springframework.stereotype.Component;

import java.util.*;

/**
 * Extracts structured attributes (color, category, objectType, brand, keywords)
 * from normalized text using configurable dictionaries.
 * All dictionaries are maintained here and easily extensible.
 */
@Component
public class AttributeExtractor {

    // ─── Color Dictionary ──────────────────────────────────────────────────────
    private static final Set<String> COLORS = new HashSet<>(Arrays.asList(
            "black", "white", "red", "blue", "green", "yellow", "orange",
            "pink", "purple", "gray", "grey", "brown", "silver", "gold",
            "transparent", "clear", "dark", "light"
    ));

    // ─── Category Dictionary ───────────────────────────────────────────────────
    private static final Map<String, String> CATEGORY_MAP;

    static {
        Map<String, String> m = new LinkedHashMap<>();
        // Bags
        m.put("bag", "bag");
        m.put("backpack", "bag");
        m.put("laptop bag", "bag");
        m.put("handbag", "bag");
        m.put("satchel", "bag");

        // Electronics
        m.put("phone", "phone");
        m.put("laptop", "laptop");
        m.put("tablet", "tablet");
        m.put("charger", "charger");
        m.put("earphones", "earphones");
        m.put("headphones", "headphones");
        m.put("power bank", "power bank");
        m.put("powerbank", "power bank");
        m.put("camera", "camera");
        m.put("calculator", "calculator");

        // Documents/Cards
        m.put("wallet", "wallet");
        m.put("id", "id card");
        m.put("card", "id card");
        m.put("passport", "id card");

        // Accessories
        m.put("keys", "keys");
        m.put("watch", "watch");
        m.put("glasses", "glasses");
        m.put("umbrella", "umbrella");
        m.put("bottle", "bottle");
        m.put("book", "book");
        m.put("notebook", "book");
        
        // Electronics (general)
        m.put("electronics", "electronics");

        // Other
        m.put("other", "other");

        CATEGORY_MAP = Collections.unmodifiableMap(m);
    }

    // ─── Object Type Dictionary ────────────────────────────────────────────────
    private static final Map<String, String> OBJECT_TYPE_MAP;

    static {
        Map<String, String> m = new LinkedHashMap<>();
        m.put("laptop bag", "laptop bag");
        m.put("shoulder bag", "shoulder bag");
        m.put("backpack", "backpack");
        m.put("messenger bag", "messenger bag");
        m.put("smartphone", "smartphone");
        m.put("feature phone", "feature phone");
        m.put("gaming laptop", "gaming laptop");
        m.put("scientific calculator", "scientific calculator");
        m.put("earbuds", "earbuds");
        m.put("over ear headphones", "over-ear headphones");
        m.put("sports bottle", "sports bottle");
        m.put("college id", "college id");
        m.put("student id", "student id");
        OBJECT_TYPE_MAP = Collections.unmodifiableMap(m);
    }

    // ─── Brand Dictionary ──────────────────────────────────────────────────────
    private static final Set<String> BRANDS = new HashSet<>(Arrays.asList(
            "hp", "dell", "lenovo", "apple", "samsung", "oneplus", "oppo",
            "vivo", "realme", "xiaomi", "mi", "casio", "nike", "adidas",
            "puma", "reebok", "sony", "jbl", "boat", "skull candy",
            "skullcandy", "bose", "sennheiser", "asus", "acer", "msi",
            "toshiba", "lg", "motorola", "nokia", "google", "huawei"
    ));

    /**
     * Extract all attributes from a list of normalized tokens.
     */
    public ExtractedAttributes extract(List<String> tokens, String originalText) {
        ExtractedAttributes attrs = new ExtractedAttributes();

        // Join for multi-word matching
        String joined = String.join(" ", tokens);
        String originalLower = originalText == null ? "" : originalText.toLowerCase();

        // Color
        for (String token : tokens) {
            if (COLORS.contains(token)) {
                attrs.setColor(token);
                break;
            }
        }

        // Brand
        for (String token : tokens) {
            if (BRANDS.contains(token)) {
                attrs.setBrand(token);
                break;
            }
        }
        // Also check original for known brand names that might be multi-word
        for (String brand : BRANDS) {
            if (originalLower.contains(brand)) {
                attrs.setBrand(brand);
                break;
            }
        }

        // Object type (multi-word, check joined tokens)
        for (Map.Entry<String, String> entry : OBJECT_TYPE_MAP.entrySet()) {
            if (joined.contains(entry.getKey()) || originalLower.contains(entry.getKey())) {
                attrs.setObjectType(entry.getValue());
                break;
            }
        }

        // Category
        for (Map.Entry<String, String> entry : CATEGORY_MAP.entrySet()) {
            if (joined.contains(entry.getKey()) || originalLower.contains(entry.getKey())) {
                attrs.setCategory(entry.getValue());
                break;
            }
        }

        // Keywords = unique tokens that are meaningful
        attrs.setKeywords(new ArrayList<>(new LinkedHashSet<>(tokens)));

        return attrs;
    }

    public Set<String> getColors() {
        return Collections.unmodifiableSet(COLORS);
    }

    public Set<String> getBrands() {
        return Collections.unmodifiableSet(BRANDS);
    }

    @lombok.Data
    public static class ExtractedAttributes {
        private String color;
        private String brand;
        private String category;
        private String objectType;
        private List<String> keywords = new ArrayList<>();
    }
}
