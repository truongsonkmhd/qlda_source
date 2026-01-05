package com.qlda.sontay.service.disbursement.impl;


import com.qlda.sontay.domain.disbursement.DisbursementPlanGeneral;
import com.qlda.sontay.dto.disbusement.BaseDisbursementPlanDTO;
import com.qlda.sontay.exception.payload.DataNotFoundException;
import com.qlda.sontay.mapper.disbursement.DisbursementPlanDTOMapper;
import com.qlda.sontay.repository.disbursement.DisbursementPlanRepository;
import com.qlda.sontay.service.disbursement.DisbursementPlanService;
import lombok.RequiredArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DisbursementPlanServiceImpl implements DisbursementPlanService {

    private final DisbursementPlanRepository disbursementPlanRepository;
    private final DisbursementPlanDTOMapper disbursementPlanDTOMapper;

    @Override
    public BaseDisbursementPlanDTO create(BaseDisbursementPlanDTO dto) {
        DisbursementPlanGeneral savedEntity = disbursementPlanRepository.save(disbursementPlanDTOMapper.toEntity(dto));
        return disbursementPlanDTOMapper.toDto(savedEntity);
    }

    @Override
    public String deleteById(ObjectId id) {
        if (disbursementPlanRepository.existsById(id)) {
            disbursementPlanRepository.deleteById(id);
            return id.toHexString();
        } else {
            throw new DataNotFoundException("DisbursementPlanGeneral with ID " + id.toHexString() + " not found");
        }
    }

    @Override
    public List<BaseDisbursementPlanDTO> findAll() {
        return disbursementPlanRepository.findAll().stream()
            .map(disbursementPlanDTOMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    public BaseDisbursementPlanDTO findById(ObjectId id) {
        DisbursementPlanGeneral entity = disbursementPlanRepository.findById(id)
            .orElseThrow(() -> new DataNotFoundException("DisbursementPlanGeneral with ID " + id.toHexString() + " not found"));
        return disbursementPlanDTOMapper.toDto(entity);
    }
}
