package com.qlda.sontay.common;

import java.util.HashMap;
import java.util.Map;

public enum DisbursementStatus {
    DRAFT("Bản nháp"), SUBMITTED("Đã nộp"),APPROVING("Đang phê duyệt"),BLOCKED("Bị chặn"),
    APPROVED("Đã phê duyệt"),PAYMENT_ORDERED("Đã lập lệnh chi tiền"),PAID("Đã thanh toán"),REJECTED("Bị từ chối"),
    NEED_INFO("Cần bổ sung thông tin");

    private String value;

    private static Map map = new HashMap();

    private DisbursementStatus(String value){
        this.value = value;
    }

    static {
        for (DisbursementStatus disbursementStatus : DisbursementStatus.values()) {
            map.put(disbursementStatus.value, disbursementStatus);
        }
    }

    public static DisbursementStatus fromValue(String value) {
        return (DisbursementStatus) map.get(value);
    }

    public String getValue() {
        return value;
    }

}
