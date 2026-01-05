package com.qlda.sontay.common;

public enum TaskStatus {
    NOT_STARTED("Chưa bắt đầu"),
    IN_PROGRESS("Đang thực hiện"),
    COMPLETED("Hoàn thành");

    private final String label;

    TaskStatus(String label) { this.label = label; }

    public String getLabel() {
        return label;
    }
}
