package com.qlda.sontay.mapper.disbursement;

import com.qlda.sontay.domain.disbursement.DisbursementPlanOnlyProject;
import com.qlda.sontay.dto.disbusement.BaseDisbursementPlanDTO;
import com.qlda.sontay.mapper.base.EntityMapper;
import com.qlda.sontay.mapper.base.ObjectIdMapper;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring" ,  uses = {ObjectIdMapper.class })
public interface DisbursementPlanOnlyProjectDTOMapper extends EntityMapper<BaseDisbursementPlanDTO, DisbursementPlanOnlyProject> {
    @Override
    @Mapping(source = "id", target = "id")   // map list Phase <-> PhaseDTO
    DisbursementPlanOnlyProject toEntity(BaseDisbursementPlanDTO dto);

    @Override
    @Mapping(source = "id", target = "id")
    BaseDisbursementPlanDTO toDto(DisbursementPlanOnlyProject entity);
}
