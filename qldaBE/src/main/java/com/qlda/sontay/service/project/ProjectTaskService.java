package com.qlda.sontay.service.project;

import com.qlda.sontay.common.Priority;
import com.qlda.sontay.common.TaskStatus;
import com.qlda.sontay.domain.embedded_model.DiscussTask;
import com.qlda.sontay.domain.embedded_model.UserTaskActivity;
import com.qlda.sontay.domain.project.project_task.ProjectTask;
import com.qlda.sontay.dto.project.ProjectTaskDTO;
import com.qlda.sontay.dto.project.TaskCountDTO;
import org.bson.types.ObjectId;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.Date;
import java.util.List;

public interface ProjectTaskService {
    ProjectTaskDTO create(ProjectTaskDTO req);
    ProjectTaskDTO findById(ObjectId projectTaskId);
    List<ProjectTaskDTO> findAllDTO();
    List<ProjectTask> findAll();
    ProjectTaskDTO delete(ObjectId projectTaskId);
    ProjectTaskDTO update(ObjectId projectTaskId, ProjectTaskDTO req);
    Page<ProjectTaskDTO> searchNormal(String keyword, String tab, String projectId, Pageable pageable);
    List<TaskCountDTO> countTasksByStatus();
    Page<ProjectTaskDTO> getAllTasksWithPhaseAndProjectPaginated(Pageable pageable,  String filter, String username);
    Page<ProjectTaskDTO> searchAdvanced(
        TaskStatus taskStatus,
        Priority priority,
        Date dateFrom,
        Date dateTo,
        Double progressMin,
        Double progressMax,
        String tab,
        String projectId,
        Pageable pageable
    );


    List<DiscussTask> getComments(ObjectId taskId);

    ProjectTask addComment(ObjectId taskId, DiscussTask comment);

    ProjectTask deleteComment(ObjectId taskId, String commentId);

    List<UserTaskActivity> getUserTaskActivities(String taskId);

    ProjectTask addUserTaskActivity(String taskId, UserTaskActivity activity);
}
