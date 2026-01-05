package com.qlda.sontay.repository.project;

import com.qlda.sontay.domain.project.project_phase.ProjectPhase;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectPhaseRepository extends MongoRepository<ProjectPhase, ObjectId> {
    Optional<ProjectPhase> findByTasks_Id(ObjectId taskId);
    List<ProjectPhase> findByTasks_IdIn(Collection<ObjectId> taskIds);
}
