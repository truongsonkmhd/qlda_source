package com.qlda.sontay.repository.disbursement;

import com.qlda.sontay.domain.disbursement.DisbursementPlanOnlyProject;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DisbursementPlanOnlyProjectRepository extends MongoRepository<DisbursementPlanOnlyProject, ObjectId> {
}
