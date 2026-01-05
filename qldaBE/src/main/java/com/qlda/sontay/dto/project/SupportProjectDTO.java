package com.qlda.sontay.dto.project;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Size;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.Instant;
import java.util.UUID;

@Setter
@Getter
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SupportProjectDTO {
    String id;

    @Schema(description = "tên tài liệu")
    String name;

    @Schema(description = "mã tài liệu")
    String code;

    @Schema(description = "tên biểu mẫu")
    String templateName;

    @Size(max = 50)
    @Schema(description = "mã biểu mẫu")
    String templateCode;

    @Schema(description = "nội dung html form")
    String htmlContent;

    @Schema(description = "dữ liệu của form lưu dạng JSON")
    String value;

    //    @Schema(description = "nội dung file dạng Bas64")
    //    @Lob
    //    private String fileBase64Content;

    @Schema(description = "id trên hệ thống fileServer")
    private UUID idInFileServer;

    @Schema(description = "tên file")
    private String fileName;

    @Schema(description = "đuôi file")
    private String extension;

    @Schema(description = "đường dẫn file")
    private String link;

    @Schema(description = "cờ đánh dấu đây là tài liệu chính hay không (tài liệu chính thì cần ký)")
    private Boolean isMainSupportDoc;

    @Size(max = 500)
    @Schema(description = "lý do sửa")
    private String reasonEdit;

    private Instant createdDate;

    private String createdName;

    private Instant modifiedDate;

    private String modifiedName;
}
