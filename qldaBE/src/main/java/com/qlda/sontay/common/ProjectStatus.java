package com.qlda.sontay.common;

import java.util.HashMap;
import java.util.Map;

public enum ProjectStatus {
    PLANNING("Lập kế hoạch"),ACTIVE("Đang hoạt động") ,ON_HOLD("Tạm dừng"), COMPLETED("Hoàn thành"),CANCELLED("Đã hủy"),IN_PROGRESS("Đang thi công");;
    private String value;

    private static Map map = new HashMap();

    private ProjectStatus(String value){
        this.value = value;
    }

    static {
        for (ProjectStatus projectStatus : ProjectStatus.values()) {
            map.put(projectStatus.value, projectStatus);
        }
    }

    public static ProjectStatus fromValue(String value) {
        return (ProjectStatus) map.get(value);
    }

    public String getValue() {
        return value;
    }
}
