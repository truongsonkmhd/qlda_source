package com.qlda.sontay.mapper.user;

import com.qlda.sontay.domain.user.UserActivityClone;
import com.qlda.sontay.dto.UserActivityCloneDTO;
import com.qlda.sontay.mapper.base.EntityMapper;
import com.qlda.sontay.mapper.base.ObjectIdMapper;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(
    componentModel = "spring",
    uses = { ObjectIdMapper.class }
)
public interface UserActivityCloneMapper extends EntityMapper<UserActivityCloneDTO, UserActivityClone> {

    @Override
    @Mapping(source = "id", target = "id")
    @Mapping(target = "method", ignore = true)
    UserActivityClone toEntity(UserActivityCloneDTO dto);

    @Override
    @Mapping(source = "id", target = "id")
    UserActivityCloneDTO toDto(UserActivityClone entity);

}
