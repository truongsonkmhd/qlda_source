//package com.qlda.sontay.mapper.user;
//
//import com.qlda.sontay.domain.user.User;
//import com.qlda.sontay.dto.auth.response.UserResponse;
//import com.qlda.sontay.mapper.base.EntityMapper;
//import com.qlda.sontay.dto.auth.request.UserRequest;
//import com.qlda.sontay.mapper.base.ObjectIdMapper;
//import org.mapstruct.Mapper;
//import org.mapstruct.Mapping;
//
//@Mapper(componentModel = "spring" ,  uses = {ObjectIdMapper.class })
//public interface UserRequestDTOMapper extends EntityMapper<UserRequest, User> {
//    @Override
//    @Mapping(source = "id", target = "id")
//    UserRequest toDto(User entity);
//
//    @Override
//    @Mapping(source = "id", target = "id")
//    User toEntity(UserRequest dto);
//}
