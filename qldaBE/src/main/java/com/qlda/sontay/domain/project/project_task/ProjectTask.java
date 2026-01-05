package com.qlda.sontay.domain.project.project_task;
import com.qlda.sontay.common.Priority;
import com.qlda.sontay.common.TaskStatus;
import com.qlda.sontay.domain.embedded_model.UserTaskActivity;
import com.qlda.sontay.domain.user.User;
import com.qlda.sontay.domain.base.TimeFrameEntity;
import com.qlda.sontay.domain.embedded_model.BaseDocument;
import com.qlda.sontay.domain.embedded_model.DiscussTask;
import com.qlda.sontay.domain.project.DocumentChecklistItem;
import lombok.*;
import lombok.experimental.FieldDefaults;

import lombok.experimental.SuperBuilder;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Document(collection = "cl_project_task")
public class ProjectTask extends TimeFrameEntity {

    @Field("name")
    String name;

    @Field("description")
    String description;

    @Field("taskStatus")
    TaskStatus taskStatus;

    @Field("priority")
    Priority priority;

    @Field("progress")
    Double progress;

    @Field("assign_users")
    List<User> assignUsers;

    @Field("dependencies")
    List<String> dependencies;

    @Field("documents_task")
    List<BaseDocument> documentsTask;

    @Field("legal_basis")
    String legalBasis;

    @Field("template_id")
    String templateId;

    @Field("user_task_activities")
    List<UserTaskActivity> userTaskActivities;

    @Field("comments")
    List<DiscussTask> comments = new ArrayList<>();

    @Field("document_checklist")
    List<DocumentChecklistItem> documentChecklist;


}
