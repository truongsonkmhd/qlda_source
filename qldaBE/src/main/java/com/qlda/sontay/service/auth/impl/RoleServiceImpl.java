package com.qlda.sontay.service.auth.impl;


import com.qlda.sontay.exception.payload.DataNotFoundException;
import com.qlda.sontay.mapper.role.RoleDTOMapper;
import com.qlda.sontay.repository.auth.RoleRepository;
import com.qlda.sontay.service.auth.RoleService;
import com.qlda.sontay.dto.auth.RoleDTO;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.bson.types.ObjectId;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;


@Service
@RequiredArgsConstructor
@Slf4j
@FieldDefaults(level = AccessLevel.PRIVATE , makeFinal = true)
public class RoleServiceImpl implements RoleService {
    RoleRepository roleRepository;

    RoleDTOMapper roleDTOMapper;

    @Transactional
    @Override
    public RoleDTO create(RoleDTO request){
        var role = roleDTOMapper.toEntity(request);
        role.setId(new ObjectId().toHexString());
        role.setIsDeleted(false);
        role.setIsActivated(true);
        role = roleRepository.save(role);
        return roleDTOMapper.toDto(role);
    }

    @Override
    public List<RoleDTO> getAll(){
        return roleRepository.findAll()
                .stream()
                .map(roleDTOMapper::toDto)
                .toList();
    }

    @Override
    public String delete(String roleId) {
        if (roleRepository.existsById(roleId)) {
            roleRepository.deleteById(roleId);
            return roleId;
        } else {
            throw new DataNotFoundException("roleRepository with ID " + roleId + " not found");
        }
    }

}
