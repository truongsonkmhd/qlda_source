package com.qlda.sontay.mapper.role;

import com.qlda.sontay.domain.auth.Role;
import com.qlda.sontay.mapper.base.EntityMapper;
import com.qlda.sontay.dto.auth.response.RoleResponse;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface RoleResponseDTOMapper extends EntityMapper<RoleResponse, Role> {

    @Override
    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "name", source = "name")
    @Mapping(target = "description", source = "description")
    @Mapping(target = "code", source = "code")
    RoleResponse toDto(Role entity);

    @Override
    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "name", source = "name")
    @Mapping(target = "description", source = "description")
    @Mapping(target = "code", source = "code")
    Role toEntity(RoleResponse dto);
}
