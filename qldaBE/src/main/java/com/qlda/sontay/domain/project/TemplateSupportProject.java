package com.qlda.sontay.domain.project;

import lombok.*;
import lombok.experimental.FieldDefaults;
import org.bson.types.ObjectId;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

/**
 * bảng danh mục thông tin template các loại văn bản liên quan
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "cl_template_support_project")
@FieldDefaults(level = AccessLevel.PRIVATE)
public class TemplateSupportProject {
    @Id
    ObjectId id;

    /**
     * tên biểu mẫu
     */
    @Field("name")
    String name;

    /**
     * mã biểu mẫu
     */
    @Field("code")
    String code;

    /**
     * tên dự án
     */
    @Field("project_name")
    String projectName;

    /**
     * tên file
     */
    @Field("file_name")
    String fileName;

    /**
     * mã file
     */
    @Field("file_code")
    String fileCode;

    /**
     * đường dẫn file
     */
    @Field("link")
    String link;

    /**
     * stt dùng để sắp xếp
     */
    @Field("stt")
    Integer stt;

    /**
     * cờ đánh dấu có cần fill in dữ liệu vào trong file hay không
     */
    @Field("is_fill_in")
    Boolean isFillIn;

    /**
     * cờ đánh dấu có đang sử dụng hay không
     */
    @Field("is_activated")
    Boolean isActivated;
}
