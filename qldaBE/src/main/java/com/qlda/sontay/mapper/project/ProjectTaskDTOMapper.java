package com.qlda.sontay.mapper.project;

import com.qlda.sontay.domain.project.project_task.ProjectTask;
import com.qlda.sontay.mapper.base.EntityMapper;
import com.qlda.sontay.mapper.base.ObjectIdMapper;
import com.qlda.sontay.dto.project.ProjectTaskDTO;

import com.qlda.sontay.mapper.user.UserDTOMapper;
import org.mapstruct.*;

import java.util.List;

@Mapper(componentModel = "spring",uses = {ObjectIdMapper.class , UserDTOMapper.class})
public interface ProjectTaskDTOMapper extends EntityMapper<ProjectTaskDTO, ProjectTask> {
    @Override
    @Mapping(source = "id", target = "id")
    @Mapping(source = "assignUsers", target = "assignUsers")
    ProjectTask toEntity(ProjectTaskDTO dto);

    @Override
    @Mapping(source = "id", target = "id")
    @Mapping(source = "assignUsers", target = "assignUsers")
    @Named("taskDefaultMapper")
    ProjectTaskDTO toDto(ProjectTask entity);

    @Override
    @Named("taskDefaultList")
    @IterableMapping(qualifiedByName = "taskDefaultMapper")
    List<ProjectTaskDTO> toDto(List<ProjectTask> entities);

    @Named("taskResponseMapper")
    @Mapping(target = "userTaskActivities", ignore = true)
    @Mapping(target = "comments", ignore = true)
    ProjectTaskDTO toSearchDto(ProjectTask entity);

    @IterableMapping(qualifiedByName = "taskResponseMapper")
    List<ProjectTaskDTO> toSearchDto(List<ProjectTask> entities);

    @Named("partialUpdate")
    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    void partialUpdate(@MappingTarget ProjectTask entity, ProjectTaskDTO dto);

}
