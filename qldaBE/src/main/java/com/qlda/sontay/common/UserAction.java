package com.qlda.sontay.common;


import lombok.Getter;

import static com.qlda.sontay.utils.ApiPaths.*;

@Getter
public enum UserAction {
    // Project
    PROJECT_ADD(BASE_PROJECT + ADD, "đã thêm mới dự án"),
    PROJECT_UPDATE(BASE_PROJECT + UPDATE, "đã cập nhật dự án"),
    PROJECT_DELETE(BASE_PROJECT + DELETE, "đã xóa dự án"),

    // Project Difficulty
    DIFFICULTY_ADD(BASE_PROJECT + ADD_DIFFICULTY, "đã thêm mới vướng mắc"),
    DIFFICULTY_UPDATE(BASE_PROJECT + UPDATE_DIFFICULTY, "đã cập nhật vướng mắc"),
    DIFFICULTY_DELETE(BASE_PROJECT + DELETE_DIFFICULTY, "đã xóa vướng mắc"),

    // Phase Category
    PHASE_CATEGORY_ADD(BASE_PHASE_CATEGORY + ADD, "đã thêm mới loại giai đoạn"),
    PHASE_CATEGORY_UPDATE(BASE_PHASE_CATEGORY + UPDATE, "đã cập nhật loại giai đoạn"),
    PHASE_CATEGORY_DELETE(BASE_PHASE_CATEGORY + DELETE, "đã xóa loại giai đoạn"),

    // Task
    TASK_ADD(BASE_PROJECT_TASK + ADD, "đã thêm mới nhiệm vụ"),
    TASK_UPDATE(BASE_PROJECT_TASK + UPDATE, "đã cập nhật nhiệm vụ"),
    TASK_DELETE(BASE_PROJECT_TASK + DELETE, "đã xóa nhiệm vụ");

    private final String path;
    private final String action;

    UserAction(String path, String action) {
        this.path = path;
        this.action = action;
    }

}
