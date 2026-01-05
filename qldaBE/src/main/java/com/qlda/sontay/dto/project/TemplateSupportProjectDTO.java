package com.qlda.sontay.dto.project;

import lombok.*;
import lombok.experimental.FieldDefaults;
import org.bson.types.ObjectId;

@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class TemplateSupportProjectDTO {
    String id;

    String name;

    String code;

    String projectName;

    String fileName;

    String fileCode;

    String link;

    Integer stt;

    Boolean isFillIn;

    Boolean isActivated;
}
