package com.qlda.sontay.common;

import lombok.Getter;

@Getter
public enum Priority {
    LOW("Thấp"),
    MEDIUM("Trung Bình"),
    HIGH("Cao"),
    CRITICAL("Khẩn Cấp");

    private final String label;

    Priority(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
