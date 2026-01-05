package com.qlda.sontay.common;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum ActiveTab {
    ALL("all"),
    MY_TASK("my-tasks"),
    OVERDUE("overdue");
    private final String name;
}
