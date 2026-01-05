package com.qlda.sontay.mapper.role;

import com.qlda.sontay.domain.auth.Role;
import com.qlda.sontay.dto.auth.RoleDTO;
import com.qlda.sontay.mapper.base.EntityMapper;
import com.qlda.sontay.mapper.base.ObjectIdMapper;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring",
    uses = { ObjectIdMapper.class })
public interface RoleDTOMapper extends EntityMapper<RoleDTO, Role> {

    @Override
    @BeanMapping(ignoreByDefault = true)
    @Mapping(source = "id", target = "id")
    @Mapping(target = "name", source = "name")
    @Mapping(target = "description", source = "description")
    @Mapping(target = "code", source = "code")
    RoleDTO toDto(Role entity);

    @Override
    @BeanMapping(ignoreByDefault = true)
    @Mapping(source = "id", target = "id")
    @Mapping(target = "name", source = "name")
    @Mapping(target = "description", source = "description")
    @Mapping(target = "code", source = "code")
    Role toEntity(RoleDTO dto);
}
