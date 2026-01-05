package com.qlda.sontay.repository.project;

import com.qlda.sontay.dto.project.TaskCountDTO;
import com.qlda.sontay.domain.project.project_task.ProjectTask;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.Aggregation;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectTaskRepository extends MongoRepository<ProjectTask, ObjectId> {
    @Aggregation(pipeline = {
        "{ $group: { _id: '$taskStatus', count: { $sum: 1 } } }"
    })
    List<TaskCountDTO> countTasksByStatus();

    @Aggregation(pipeline = {
        "{ $match: { 'assign_users._id': ?0 } }",
        "{ $group: { _id: '$taskStatus', count: { $sum: 1 } } }"
    })
    List<TaskCountDTO> countTasksByStatusForUser(ObjectId userId);

    long count();
}
