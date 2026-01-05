package com.qlda.sontay.mapper.project;

import com.qlda.sontay.domain.project.Project;
import com.qlda.sontay.mapper.base.EntityMapper;
import com.qlda.sontay.mapper.base.ObjectIdMapper;
import com.qlda.sontay.dto.project.ProjectDTO;
import com.qlda.sontay.mapper.user.UserDTOMapper;
import org.mapstruct.Mapper;
import org.mapstruct.*;

import java.util.List;

@Mapper(
        componentModel = "spring",
        uses = {ObjectIdMapper.class, ProjectPhaseDTOMapper.class , UserDTOMapper.class} // dùng mapper của phase
)
public interface ProjectDTOMapper extends EntityMapper<ProjectDTO, Project> {
    @Override
    @Mapping(source = "phases", target = "phases")
    @Mapping(source = "difficulties", target = "difficulties")
    @Mapping(source = "userManager", target = "userManager")
    @Mapping(source = "userMembers", target = "userMembers")
    @Mapping(source = "id", target = "id")   // map list Phase <-> PhaseDTO
    Project toEntity(ProjectDTO dto);

    @Override
    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(source = "phases", target = "phases")
    @Mapping(source = "difficulties", target = "difficulties")
    @Mapping(source = "userManager", target = "userManager")
    @Mapping(source = "userMembers", target = "userMembers")
    @Mapping(source = "id", target = "id")
    @Named("defaultProjectMapper")
    ProjectDTO toDto(Project entity);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "phases", ignore = true)
    @Named("taskResponseMapper")
    ProjectDTO toDtoResponseTask(Project project);

    @Override
    @IterableMapping(qualifiedByName = "defaultProjectMapper")
    List<ProjectDTO> toDto(List<Project> projects);

    @Named("partialUpdate")
    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    void partialUpdate(@MappingTarget Project entity, ProjectDTO dto);
}
