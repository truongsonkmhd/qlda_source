package com.qlda.sontay.mapper.user;

import com.qlda.sontay.domain.user.User;
import com.qlda.sontay.mapper.base.EntityMapper;
import com.qlda.sontay.dto.auth.request.UserUpdateRequest;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface UserUpdateRequestDTOMapper extends EntityMapper<UserUpdateRequest, User> {


}
