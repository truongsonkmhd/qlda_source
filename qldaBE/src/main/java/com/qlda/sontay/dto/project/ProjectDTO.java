package com.qlda.sontay.dto.project;

import com.qlda.sontay.common.ProjectStatus;
import com.qlda.sontay.domain.embedded_model.BaseDocument;
import com.qlda.sontay.domain.embedded_model.Difficulty;
import com.qlda.sontay.domain.embedded_model.DocumentFolder;
import com.qlda.sontay.dto.UserDTO;
import com.qlda.sontay.dto.base.TimeFrameDTO;
import lombok.*;
import lombok.experimental.FieldDefaults;
import lombok.experimental.SuperBuilder;

import java.util.Date;
import java.util.List;

@Getter
@Setter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class ProjectDTO extends TimeFrameDTO {

    String id;

    String name;

    String description;

    ProjectStatus status;

    Double progress;


    Integer teamSize;


    Double budget;


    String manager;


    String category;

    String location;

    String investmentLevel;
    String investmentApproval;
    String projectGroup;
    String investor;
    String investmentType;

  //  @NotBlank
    String managementType;
    String projectScale;

    Integer designStepCount;
    String designCapacity;
    Date approvalDate;

    List<String> legalDocuments;

    String constructionLevel;
    String constructionType;
    String constructionLocation;
    String designStandards;

    String goals;
    String syntheticMethod;
    String notes;
    List<ProjectPhaseDTO> phases;



    String numberTBMT;
    String timeExecution;
    List<String> contractorCompanyName;
    String contractor;
    Double contractorPrice;
    String contractorType;

    List<BaseDocument> relatedDocuments;

    String roleExecutor;
    String capitalProject;
    String field;

    // tài liệu dự án
    List<DocumentFolder> documentFolder;

    // milestones
    List<String> milestones;

    List<Difficulty> difficulties;

    Date createdAt;

    Date updatedAt;

    UserDTO userManager;

    List<UserDTO> userMembers;
}
