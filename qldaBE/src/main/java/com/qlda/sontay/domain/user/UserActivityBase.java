package com.qlda.sontay.domain.user;
import lombok.*;
import lombok.experimental.FieldDefaults;
import lombok.experimental.SuperBuilder;
import org.bson.types.ObjectId;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Field;

import java.util.Date;

@Getter
@Setter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public abstract class UserActivityBase {

    @Id
    ObjectId id;

    @Field("full_name")
    String fullName;

    @Field("action")
    String action;

    @Field("path")
    String path;

    @Field("method")
    String method;

    @Field("created_at")
    Date createdAt ;
}
