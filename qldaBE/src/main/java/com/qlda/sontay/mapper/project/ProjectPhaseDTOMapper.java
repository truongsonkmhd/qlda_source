package com.qlda.sontay.mapper.project;

import com.qlda.sontay.domain.project.project_phase.ProjectPhase;
import com.qlda.sontay.mapper.base.EntityMapper;
import com.qlda.sontay.mapper.base.ObjectIdMapper;
import com.qlda.sontay.dto.project.ProjectPhaseDTO;
import org.mapstruct.*;

import java.util.List;

@Mapper(
    componentModel = "spring",
    uses = {ObjectIdMapper.class, ProjectTaskDTOMapper.class }
)
public interface ProjectPhaseDTOMapper extends EntityMapper<ProjectPhaseDTO, ProjectPhase> {

    @Override
    @Mapping(source = "tasks", target = "tasks")
    @Mapping(source = "id", target = "id")
    @Mapping(source = "status", target = "status")
    ProjectPhase toEntity(ProjectPhaseDTO dto);

    @Override
    @Mapping(source = "tasks", target = "tasks")
    @Mapping(source = "id", target = "id")
    @Named("defaultProjectPhaseMapper")
    ProjectPhaseDTO toDto(ProjectPhase entity);

    @Override
    @IterableMapping(qualifiedByName = "defaultProjectPhaseMapper")
    List<ProjectPhaseDTO> toDto(List<ProjectPhase> projectPhases);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "tasks", ignore = true)
    @Named("taskResponseMapper")
    ProjectPhaseDTO toDtoResponseTask(ProjectPhase projectPhase);
}
