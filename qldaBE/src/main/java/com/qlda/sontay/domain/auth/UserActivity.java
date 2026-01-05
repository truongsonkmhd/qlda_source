package com.qlda.sontay.domain.auth;

import com.qlda.sontay.domain.base.BaseEntity;
import lombok.*;
import lombok.experimental.FieldDefaults;
import org.bson.types.ObjectId;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.util.Date;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Document(collection = "cl_user_activity")
public class UserActivity{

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
    Date createdAt = new Date();
}
