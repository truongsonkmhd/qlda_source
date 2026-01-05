package com.qlda.sontay.service.project.impl;

import com.qlda.sontay.domain.project.project_task.ProjectTask;
import com.qlda.sontay.domain.project.project_phase.ProjectPhase;
import com.qlda.sontay.dto.project.ProjectPhaseDTO;
import com.qlda.sontay.dto.project.ProjectTaskDTO;
import com.qlda.sontay.exception.payload.DataNotFoundException;
import com.qlda.sontay.mapper.project.ProjectPhaseDTOMapper;
import com.qlda.sontay.mapper.project.ProjectTaskDTOMapper;
import com.qlda.sontay.repository.project.ProjectPhaseRepository;
import com.qlda.sontay.service.project.ProjectPhaseService;
import com.qlda.sontay.service.project.ProjectTaskService;
import lombok.RequiredArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class ProjectPhaseServiceImpl implements ProjectPhaseService {

    private final ProjectPhaseRepository projectPhaseRepository;

    private final ProjectTaskService projectTaskService;

    private final ProjectTaskDTOMapper projectTaskDTOMapper;

    private final ProjectPhaseDTOMapper projectPhaseDTOMapper;

    @Override
    @Transactional
    public ProjectPhaseDTO create(ProjectPhaseDTO req) {
        ProjectPhase projectPhase = projectPhaseDTOMapper.toEntity(req);

        if (req.getTasks() != null && !req.getTasks().isEmpty()) {
            List<ProjectTask> updatedTasks = new ArrayList<>();
            for (ProjectTaskDTO taskDTO : req.getTasks()) {
                ProjectTaskDTO updatedTaskDTO = projectTaskService.create(taskDTO);
                updatedTasks.add(projectTaskDTOMapper.toEntity(updatedTaskDTO));
            }
            projectPhase.setTasks(updatedTasks);
        }

        // Lưu phase duy nhất 1 lần
        ProjectPhase saved = projectPhaseRepository.save(projectPhase);

        return projectPhaseDTOMapper.toDto(saved);
    }

    @Override
    public ProjectPhaseDTO findById(ObjectId projectPhaseId) {
        var projectPhase = projectPhaseRepository.findById(projectPhaseId)
            .orElseThrow(() -> new DataNotFoundException("projectPhase not found with id: " + projectPhaseId));
        return projectPhaseDTOMapper.toDto(projectPhase);
    }

    @Override
    public List<ProjectPhaseDTO> findAll() {
        return projectPhaseDTOMapper.toDto(projectPhaseRepository.findAll());
    }

    @Override
    @Transactional
    public ProjectPhaseDTO update(ObjectId projectPhaseId, ProjectPhaseDTO dto) {
        ProjectPhase existing = projectPhaseRepository.findById(projectPhaseId)
            .orElseThrow(() -> new DataNotFoundException("ProjectPhase not found with id: " + projectPhaseId));

        projectPhaseDTOMapper.partialUpdate(existing, dto);

        existing.setUpdatedAt(new Date());

        if (dto.getTasks() != null && !dto.getTasks().isEmpty()) {
            List<ProjectTask> updatedTasks = new ArrayList<>();
            for (ProjectTaskDTO taskDTO : dto.getTasks()) {
                ProjectTaskDTO updatedTaskDTO;
                if (taskDTO.getId() != null && !taskDTO.getId().isEmpty()) {
                    updatedTaskDTO = projectTaskService.update(new ObjectId(taskDTO.getId()), taskDTO);
                } else {
                    updatedTaskDTO = projectTaskService.create(taskDTO);
                }
                updatedTasks.add(projectTaskDTOMapper.toEntity(updatedTaskDTO));
            }
            existing.setTasks(updatedTasks);
        } else {
            existing.setTasks(new ArrayList<>());
        }
        ProjectPhase updatedPhase = projectPhaseRepository.save(existing);
        return projectPhaseDTOMapper.toDto(updatedPhase);
    }

    @Override
    public String delete(ObjectId id) {

        if (projectPhaseRepository.existsById(id)) {
            ProjectPhase projectPhase = projectPhaseRepository.findById(id).orElseThrow(() -> new RuntimeException("Không tìm thấy projectphase với id =" + id));

            List<ProjectTask> tasksToDelete = Optional.ofNullable(projectPhase.getTasks())
                .orElse(Collections.emptyList());

            tasksToDelete.stream()
                .filter(Objects::nonNull)
                .map(ProjectTask::getId)
                .forEach(projectTaskService::delete);

            projectPhaseRepository.deleteById(id);
            return id.toHexString();
        } else {
            throw new DataNotFoundException("projectPhaseRepository with ID " + id.toHexString() + " not found");
        }
    }


}
