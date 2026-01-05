package com.qlda.sontay.mapper.user;

import com.qlda.sontay.domain.user.UserActivity;
import com.qlda.sontay.dto.UserActivityDTO;
import com.qlda.sontay.mapper.base.EntityMapper;
import com.qlda.sontay.mapper.base.ObjectIdMapper;
import org.mapstruct.*;

@Mapper(
    componentModel = "spring",
    uses = { ObjectIdMapper.class }
)
public interface UserActivityMapper extends EntityMapper<UserActivityDTO, UserActivity> {

    @Override
    @Mapping(source = "id", target = "id")
    @Mapping(target = "method", ignore = true)
    UserActivity toEntity(UserActivityDTO dto);

    @Override
    @Mapping(source = "id", target = "id")
    UserActivityDTO toDto(UserActivity entity);

}
