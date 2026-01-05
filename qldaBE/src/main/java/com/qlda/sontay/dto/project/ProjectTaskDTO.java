package com.qlda.sontay.dto.project;

import com.qlda.sontay.common.Priority;
import com.qlda.sontay.common.TaskStatus;
import com.qlda.sontay.domain.embedded_model.BaseDocument;
import com.qlda.sontay.domain.embedded_model.DiscussTask;
import com.qlda.sontay.domain.project.DocumentChecklistItem;
import com.qlda.sontay.domain.embedded_model.UserTaskActivity;
import com.qlda.sontay.dto.auth.response.UserResponse;
import com.qlda.sontay.dto.base.TimeFrameDTO;
import lombok.*;
import lombok.experimental.FieldDefaults;
import lombok.experimental.SuperBuilder;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class ProjectTaskDTO extends TimeFrameDTO {

    String id;

//    @NotBlank(message = "T�n c�ng vi?c kh�ng du?c d? tr?ng")
//    @Size(min = 3, max = 255, message = "T�n c�ng vi?c ph?i t? 3 d?n 255 k� t?")
    String name;

   // @Size(max = 1000, message = "M� t? kh�ng du?c vu?t qu� 1000 k� t?")
    String description;

//    @NotNull(message = "Tr?ng th�i c�ng vi?c l� b?t bu?c")
//    @EnumPattern(name = "taskStatus", regexp = "^(NOT_STARTED|IN_PROGRESS|COMPLETED|BLOCKED)$", message = "TaskStatus kh�ng h?p l?")
    TaskStatus taskStatus;

//    @NotNull(message = "�? uu ti�n l� b?t bu?c")
//    @EnumPattern(name = "priority", regexp = "^(LOW|MEDIUM|HIGH|CRITICAL)$", message = "Priority kh�ng h?p l?")
    Priority priority;

//    @NotNull(message = "Ti?n d? l� b?t bu?c")
//    @DecimalMin(value = "0.0", inclusive = true, message = "Ti?n d? ph?i >= 0")
//    @DecimalMax(value = "100.0", inclusive = true, message = "Ti?n d? ph?i <= 100")
    Double progress;

 //   @Valid
    List<UserResponse> assignUsers;

    List<String> dependencies;

  //  @Valid
    List<BaseDocument> documentsTask;

 //   @Size(max = 500, message = "Co s? ph�p l� kh�ng du?c vu?t qu� 500 k� t?")
    String legalBasis;

    String phaseId;

    String templateId;

    List<DocumentChecklistItem> documentChecklist;

    List<UserTaskActivity> userTaskActivities;

    List<DiscussTask> comments;

    ProjectPhaseDTO projectPhaseDTO;

    ProjectDTO projectDTO;
}
