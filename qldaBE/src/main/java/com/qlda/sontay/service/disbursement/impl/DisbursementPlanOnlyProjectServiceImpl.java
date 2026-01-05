package com.qlda.sontay.service.disbursement.impl;

import com.qlda.sontay.domain.disbursement.DisbursementPlanOnlyProject;
import com.qlda.sontay.dto.disbusement.BaseDisbursementPlanDTO;
import com.qlda.sontay.mapper.disbursement.DisbursementPlanOnlyProjectDTOMapper;
import com.qlda.sontay.repository.disbursement.DisbursementPlanOnlyProjectRepository;
import com.qlda.sontay.service.disbursement.DisbursementPlanOnlyProjectService;
import lombok.RequiredArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DisbursementPlanOnlyProjectServiceImpl implements DisbursementPlanOnlyProjectService {

    private final DisbursementPlanOnlyProjectRepository disbursementPlanOnlyProjectRepository;
    private final DisbursementPlanOnlyProjectDTOMapper disbursementPlanOnlyProjectDTOMapper;

    @Override
    public BaseDisbursementPlanDTO create(BaseDisbursementPlanDTO dto) {
        if (dto == null) {
            throw new IllegalArgumentException("DTO cannot be null");
        }
        DisbursementPlanOnlyProject entity = disbursementPlanOnlyProjectDTOMapper.toEntity(dto);
        DisbursementPlanOnlyProject savedEntity = disbursementPlanOnlyProjectRepository.save(entity);
        return disbursementPlanOnlyProjectDTOMapper.toDto(savedEntity);
    }

    @Override
    public String deleteById(ObjectId id) {
        if (id == null) {
            throw new IllegalArgumentException("ID cannot be null");
        }
        if (disbursementPlanOnlyProjectRepository.existsById(id)) {
            disbursementPlanOnlyProjectRepository.deleteById(id);
            return id.toHexString();
        } else {
            throw new IllegalArgumentException("DisbursementPlanOnlyProject with ID " + id.toHexString() + " not found");
        }
    }

    @Override
    public List<BaseDisbursementPlanDTO> findAll() {
        // Lấy tất cả entities và chuyển đổi sang DTO
        return disbursementPlanOnlyProjectRepository.findAll().stream()
            .map(disbursementPlanOnlyProjectDTOMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    public BaseDisbursementPlanDTO findById(ObjectId id) {
        if (id == null) {
            throw new IllegalArgumentException("ID cannot be null");
        }
        // Tìm entity theo ID, nếu không tìm thấy thì ném ngoại lệ
        DisbursementPlanOnlyProject entity = disbursementPlanOnlyProjectRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("DisbursementPlanOnlyProject with ID " + id.toHexString() + " not found"));
        // Chuyển đổi entity thành DTO
        return disbursementPlanOnlyProjectDTOMapper.toDto(entity);
    }
}
