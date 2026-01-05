package com.qlda.sontay.domain.project;

import com.qlda.sontay.domain.base.BaseEntity;
import lombok.*;
import lombok.experimental.FieldDefaults;
import org.bson.types.ObjectId;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.util.UUID;

/**
 * văn bản tài liệu ứng với Project (vd: , ...)
 */
@Setter
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Document(collection = "cl_support_project")
public class SupportProject extends BaseEntity {
    /**
     * tên tài liệu
     */
    @Field("name")
    String name;

    /**
     * mã tài liệu
     */
    @Field("code")
    String code;

    /**
     * tên biểu mẫu
     */
    @Field("template_name")
    String templateName;

    /**
     * mã biểu mẫu
     */
    @Field("template_code")
    String templateCode;

    /**
     * nội dung html form
     */
    @Field("html_content")
    String htmlContent;

    /**
     * dữ liệu của form lưu dạng JSON
     */
    @Field("value")
    String value;

    /**
     * id trên hệ thống fileServer
     */
    @Field("id_in_file_server")
    UUID idInFileServer;

    /**
     * tên file
     */
    @Field("file_name")
    String fileName;

    /**
     * đuôi file
     */
    @Field("extension")
    String extension;

    /**
     * đường dẫn file
     */
    @Field("link")
    String link;

    /**
     * cờ đánh dấu đây là tài liệu chính hay không (tài liệu chính thì cần ký)
     */
    @Field("is_main_support_doc")
    Boolean isMainSupportDoc;

    /**
     * lý do sửa
     */
    @Field("reason_edit")
    String reason_edit;

    @Field("created_name")
    String createdName;

    @Field("updated_name")
    String updatedName;
}
