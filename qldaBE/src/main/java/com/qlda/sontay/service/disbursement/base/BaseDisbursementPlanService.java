package com.qlda.sontay.service.disbursement.base;



import com.qlda.sontay.dto.disbusement.BaseDisbursementPlanDTO;
import org.bson.types.ObjectId;

import java.util.List;

public interface BaseDisbursementPlanService {
    BaseDisbursementPlanDTO create(BaseDisbursementPlanDTO dto);

    String deleteById(ObjectId id);

    List<BaseDisbursementPlanDTO> findAll();

    BaseDisbursementPlanDTO findById(ObjectId id);
}
