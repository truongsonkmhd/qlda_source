package com.qlda.sontay.service.auth;


import com.qlda.sontay.dto.auth.RoleDTO;

import java.util.List;

public interface RoleService {
    RoleDTO create(RoleDTO request);

    List<RoleDTO> getAll();

    String delete(String roleId);
}
