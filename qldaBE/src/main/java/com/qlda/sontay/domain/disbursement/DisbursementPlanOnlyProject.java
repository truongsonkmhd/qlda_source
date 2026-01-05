package com.qlda.sontay.domain.disbursement;

import lombok.*;
import lombok.experimental.FieldDefaults;
import lombok.experimental.SuperBuilder;
import org.springframework.data.mongodb.core.mapping.Document;

@Getter
@Setter
@SuperBuilder
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Document(collection = "cl_disbursement_plan_only_project")
public class DisbursementPlanOnlyProject extends BaseDisbursementPlan {}
