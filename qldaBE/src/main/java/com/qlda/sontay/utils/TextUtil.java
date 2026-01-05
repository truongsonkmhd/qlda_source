package com.qlda.sontay.utils;

import java.text.Normalizer;
import java.util.regex.Pattern;

public class TextUtil {

    private static final Pattern DIACRITIC_PATTERN = Pattern.compile("\\p{InCombiningDiacriticalMarks}+");

    public static String removeVietnameseTones(String input) {
        if (input == null) return null;

        String normalized = Normalizer.normalize(input, Normalizer.Form.NFD);
        String withoutDiacritics = DIACRITIC_PATTERN.matcher(normalized).replaceAll("");
        withoutDiacritics = withoutDiacritics.replaceAll("đ", "d").replaceAll("Đ", "D");

        return withoutDiacritics;
    }
}
