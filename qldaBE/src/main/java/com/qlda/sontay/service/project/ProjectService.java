package com.qlda.sontay.service.project;


import com.qlda.sontay.domain.embedded_model.Difficulty;
import com.qlda.sontay.dto.project.ProjectDTO;
import org.bson.types.ObjectId;

import java.io.ByteArrayInputStream;
import java.util.List;

public interface ProjectService {
    ProjectDTO create(ProjectDTO req);
    ProjectDTO findById(ObjectId id);
    List<ProjectDTO> findAll();
    ProjectDTO update(ObjectId id, ProjectDTO project);
    String delete(ObjectId id);
    ProjectDTO addDifficulty(ObjectId projectId, Difficulty difficulty);
    ProjectDTO updateDifficulty(ObjectId projectId, String difficultyId, Difficulty difficulty);
    ProjectDTO deleteDifficulty(ObjectId projectId, String difficultyId);
    ByteArrayInputStream exportProjectsDashboard();
    ByteArrayInputStream exportDifficulties(ObjectId projectId);
    ByteArrayInputStream exportDisbursements();
}
