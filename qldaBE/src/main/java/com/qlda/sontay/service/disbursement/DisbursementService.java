package com.qlda.sontay.service.disbursement;



import com.qlda.sontay.dto.disbusement.DisbursementDTO;
import org.bson.types.ObjectId;

import java.util.List;

public interface DisbursementService {
    DisbursementDTO create(DisbursementDTO dto);

    String deleteById(ObjectId id);

    List<DisbursementDTO> findAll();

    DisbursementDTO findById(ObjectId id);
}
