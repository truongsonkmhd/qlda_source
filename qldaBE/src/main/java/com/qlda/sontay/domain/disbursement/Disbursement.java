package com.qlda.sontay.domain.disbursement;

import com.qlda.sontay.common.DisbursementStatus;
import com.qlda.sontay.domain.base.BaseEntity;
import com.qlda.sontay.domain.embedded_model.BaseDocument;
import com.qlda.sontay.domain.embedded_model.DisbursementItem;
import com.qlda.sontay.domain.project.project_phase.ProjectPhase;
import io.mongock.utils.field.Field;
import lombok.*;
import lombok.experimental.FieldDefaults;
import lombok.experimental.SuperBuilder;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@SuperBuilder
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Document(collection = "cl_disbursements")
public class Disbursement extends BaseEntity {

    @Field("code")
    String code;

    @Field("projectId")
    ObjectId projectId;

    @Field("period")
    String period;

    @Field("items")
    List<DisbursementItem> items;

    @Field("relatedDocuments")
    List<BaseDocument> relatedDocuments;

    @Field("note")
    String note;

    @Field("milestones")
    List<String> milestones;

    @Field("advanceDeduction")
    Double advanceDeduction;

    @Field("completionPct")
    Double completionPct;

    @Field("status")
    DisbursementStatus status;

}
