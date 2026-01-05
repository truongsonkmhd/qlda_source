package com.qlda.sontay.domain.embedded_model;

import lombok.*;
import lombok.experimental.FieldDefaults;
import lombok.experimental.SuperBuilder;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.core.mapping.Field;

import java.util.Date;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class UserTaskActivity {
    @Builder.Default
    String id = new ObjectId().toHexString();

    @Field("full_name")
    String fullName;

    @Field("action")
    String action;

    @Field("created_at")
    Date createdAt = new Date();
}
