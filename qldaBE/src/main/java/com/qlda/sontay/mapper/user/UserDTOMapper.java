package com.qlda.sontay.mapper.user;

import com.qlda.sontay.domain.user.User;
import com.qlda.sontay.dto.UserDTO;
import com.qlda.sontay.mapper.base.EntityMapper;
import com.qlda.sontay.mapper.base.ObjectIdMapper;
import org.mapstruct.*;

/**
 * Mapper chuyển đổi giữa User và UserDTO
 */
@Mapper(
        componentModel = "spring",
        uses = { ObjectIdMapper.class }
)
public interface UserDTOMapper extends EntityMapper<UserDTO, User> {

    @Override
    @Mapping(source = "id", target = "id")
    User toEntity(UserDTO dto);

    @Override
    @Mapping(source = "id", target = "id")
    @Mapping(source = "role.id", target = "roleId")
    @Mapping(source = "role.name", target = "roleName")
    @Mapping(source = "role.code", target = "roleCode")
    UserDTO toDto(User entity);

    @Named("partialUpdate")
    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    void partialUpdate(@MappingTarget User entity, UserDTO dto);
}
