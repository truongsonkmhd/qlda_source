package com.qlda.sontay.utils;


public final class ApiPaths {

    private ApiPaths() {}

    public static final String BASE_PROJECT = "/api/projects";
    public static final String BASE_PHASE_CATEGORY = "/api/project-phase-category";
    public static final String BASE_PROJECT_TASK = "/api/project-tasks";

    public static final String ADD = "/add";
    public static final String GET_ALL = "/getAll";
    public static final String GET_BY_ID = "/getById/{id}";
    public static final String UPDATE = "/update/{id}";
    public static final String DELETE = "/delete/{id}";

    // Difficulty API
    public static final String ADD_DIFFICULTY = "/{projectId}/difficulties";
    public static final String UPDATE_DIFFICULTY = "/{projectId}/difficulties/update/{difficultyId}";
    public static final String DELETE_DIFFICULTY = "/{projectId}/difficulties/delete/{difficultyId}";

    // Export
    public static final String EXPORT_DASHBOARD = "/export-dashboard";
    public static final String EXPORT_DIFFICULTIES = "/export-difficulties/{id}";

    // search
    public static final String SEARCH_NORMAL = "/search-normal";
    public static final String SEARCH_ADVANCED = "/search-advanced";

}
