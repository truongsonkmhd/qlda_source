package com.qlda.sontay.domain.disbursement;

import com.qlda.sontay.domain.base.BaseEntity;
import com.qlda.sontay.domain.embedded_model.PlanItem;
import io.mongock.utils.field.Field;
import lombok.*;
import lombok.experimental.FieldDefaults;
import lombok.experimental.SuperBuilder;

import java.util.List;

@Getter
@Setter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PROTECTED)
public abstract class BaseDisbursementPlan extends BaseEntity {
    @Field("items")
    List<PlanItem> items;
}
