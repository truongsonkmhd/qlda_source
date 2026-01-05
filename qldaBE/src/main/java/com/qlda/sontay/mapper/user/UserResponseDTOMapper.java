package com.qlda.sontay.mapper.user;

import com.qlda.sontay.domain.user.User;
import com.qlda.sontay.mapper.base.EntityMapper;
import com.qlda.sontay.dto.auth.response.UserResponse;
import com.qlda.sontay.mapper.base.ObjectIdMapper;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
//
@Mapper(componentModel = "spring" ,  uses = {ObjectIdMapper.class })
public interface UserResponseDTOMapper extends EntityMapper<UserResponse, User> {
    @Override
    @Mapping(source = "fullName", target = "fullName")
    @Mapping(source = "id", target = "id")
    UserResponse toDto(User entity);

    @Override
    @Mapping(source = "fullName", target = "fullName")
    @Mapping(source = "id", target = "id")
    User toEntity(UserResponse dto);
}
