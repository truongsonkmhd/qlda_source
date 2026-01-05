package com.qlda.sontay.dto.disbusement;

import com.qlda.sontay.domain.embedded_model.PlanItem;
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
public class BaseDisbursementPlanDTO {

    String id;

    List<PlanItem> items;
}
