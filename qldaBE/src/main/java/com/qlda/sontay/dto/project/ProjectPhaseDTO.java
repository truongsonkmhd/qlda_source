package com.qlda.sontay.dto.project;


import com.qlda.sontay.common.PhaseStatus;
import com.qlda.sontay.common.TaskStatus;
import com.qlda.sontay.domain.embedded_model.ProjectPhaseDocument;
import com.qlda.sontay.dto.base.TimeFrameDTO;
import com.qlda.sontay.validator.EnumPattern;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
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
public class ProjectPhaseDTO extends TimeFrameDTO {

    String id;

  //  @NotBlank(message = "Tên giai đoạn không được để trống")
    String name;

  //  @Size(max = 1000, message = "Mô tả giai đoạn không được phép vượt quá 1000 kí tự ")
 //   @NotBlank(message = "Tên giai đoạn không được để trống")
    String description;

   // @NotNull(message = "Thứ tự giai đoạn là bắt buộc")
//@Min(value = 1, message = "Thứ tự giai đoạn phải >= 1")
    Integer order;

 //   @NotNull(message = "Trạng thái nhiệm vụ là bắt buộc")
 //   @EnumPattern(name = "status", regexp = "^(NOT_STARTED|IN_PROGRESS|COMPLETED|BLOCKED)$", message = "PhaseStatus không hợp lệ")
    PhaseStatus status;

    String phaseCode;

   // @Valid
    List< ProjectPhaseDocument> documentProjectPhase;

  //  @Valid
    List<ProjectTaskDTO> tasks;

 //   @Size(max = 500, message = "Cơ sở pháp lý không được phép vượt quá 500 kí tự ")
    String legalBasis;
}
