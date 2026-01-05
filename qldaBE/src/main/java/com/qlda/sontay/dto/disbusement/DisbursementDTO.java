package com.qlda.sontay.dto.disbusement;

import com.qlda.sontay.common.DisbursementStatus;
import com.qlda.sontay.domain.embedded_model.DisbursementItem;
import com.qlda.sontay.validator.EnumPattern;
import com.qlda.sontay.validator.EnumValue;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.*;
import lombok.experimental.FieldDefaults;
import lombok.experimental.SuperBuilder;

import java.util.List;

@Getter
@Setter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class DisbursementDTO {

    String id;

    String code;

    String projectId;

    String period;

    List< DisbursementItem> items;

    String note;

    List< String> milestones;

    Double advanceDeduction;

    Double completionPct;

    DisbursementStatus status;
}
