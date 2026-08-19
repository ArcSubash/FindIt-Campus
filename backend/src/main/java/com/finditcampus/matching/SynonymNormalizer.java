package com.finditcampus.matching;

import org.springframework.stereotype.Component;

import java.util.*;

/**
 * Local synonym normalization dictionary.
 * Maps variant forms to canonical terms.
 * All synonyms configured here and nowhere else.
 */
@Component
public class SynonymNormalizer {

    /**
     * Maps each synonym to its canonical form.
     * Add new synonyms by updating this map.
     */
    private static final Map<String, String> SYNONYM_MAP;

    static {
        Map<String, String> map = new HashMap<>();

        // Phone
        map.put("mobile", "phone");
        map.put("smartphone", "phone");
        map.put("cellphone", "phone");
        map.put("handphone", "phone");
        map.put("iphone", "phone");

        // Bag
        map.put("backpack", "bag");
        map.put("schoolbag", "bag");
        map.put("satchel", "bag");
        map.put("handbag", "bag");
        map.put("purse", "bag");
        map.put("knapsack", "bag");
        map.put("rucksack", "bag");
        map.put("tote", "bag");

        // Laptop
        map.put("notebook", "laptop");
        map.put("macbook", "laptop");
        map.put("chromebook", "laptop");
        map.put("ultrabook", "laptop");

        // Earphones
        map.put("earbuds", "earphones");
        map.put("airpods", "earphones");
        map.put("earpods", "earphones");
        map.put("earpiece", "earphones");
        map.put("buds", "earphones");
        map.put("tws", "earphones");

        // Headphones
        map.put("headset", "headphones");
        map.put("cans", "headphones");

        // ID card
        map.put("identity", "id");
        map.put("identification", "id");
        map.put("idcard", "id");
        map.put("collegeid", "id");
        map.put("studentid", "id");
        map.put("card", "id");

        // Bottle
        map.put("waterbottle", "bottle");
        map.put("flask", "bottle");
        map.put("sipper", "bottle");

        // Keys
        map.put("keychain", "keys");
        map.put("keyring", "keys");
        map.put("key", "keys");

        // Watch
        map.put("wristwatch", "watch");
        map.put("smartwatch", "watch");

        // Calculator
        map.put("calc", "calculator");
        map.put("scientific", "calculator");

        // Charger
        map.put("adapter", "charger");
        map.put("cable", "charger");

        // Umbrella
        map.put("brolly", "umbrella");
        map.put("parasol", "umbrella");

        // Wallet
        map.put("purse", "wallet");
        map.put("billfold", "wallet");

        // Power bank
        map.put("powerbank", "power bank");
        map.put("portablecharger", "power bank");
        map.put("battery", "power bank");

        // Color aliases
        map.put("grey", "gray");
        map.put("scarlet", "red");
        map.put("navy", "blue");
        map.put("cream", "white");
        map.put("ivory", "white");
        map.put("golden", "gold");
        map.put("maroon", "brown");

        SYNONYM_MAP = Collections.unmodifiableMap(map);
    }

    /**
     * Normalize a token to its canonical synonym if one exists.
     */
    public String normalize(String token) {
        return SYNONYM_MAP.getOrDefault(token.toLowerCase(), token.toLowerCase());
    }

    /**
     * Normalize a list of tokens.
     */
    public List<String> normalizeAll(List<String> tokens) {
        List<String> result = new ArrayList<>();
        for (String token : tokens) {
            result.add(normalize(token));
        }
        return result;
    }

    public Map<String, String> getSynonymMap() {
        return SYNONYM_MAP;
    }
}
