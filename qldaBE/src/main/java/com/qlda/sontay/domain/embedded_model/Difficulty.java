package com.qlda.sontay.domain.embedded_model;

import lombok.*;
import lombok.experimental.FieldDefaults;
import lombok.experimental.SuperBuilder;
import org.bson.types.ObjectId;

import java.util.Date;

@Getter
@Setter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Difficulty {
    @Builder.Default
    String id = new ObjectId().toHexString();

    String name ;

    String description;

    // trạng thái
    Boolean isProcessed;

    // nhiệm vụ
    String difficultTask;

    // giai đoạn
    String difficultPhase;

    Date occurredAt;

}
