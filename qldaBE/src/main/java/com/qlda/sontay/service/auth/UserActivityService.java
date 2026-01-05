package com.qlda.sontay.service.auth;

import com.qlda.sontay.dto.UserActivityDTO;

import java.util.List;

public interface UserActivityService {

    void logActivityAsync(String username, String action, String path, String method);

    List<UserActivityDTO> getUserActivity();
}
