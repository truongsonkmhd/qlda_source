package com.qlda.sontay.utils.pocketBase.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldNameConstants;

import java.time.LocalDateTime;

@FieldNameConstants
@Data
@AllArgsConstructor
@NoArgsConstructor
public class PBAttachmentFile {

    @JsonProperty("id")
    private String id;

    @JsonProperty("fileName")
    private String fileName;

    @JsonProperty("fileData")
    private String fileData;

    @JsonProperty("created")
//    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'")
    private String created;

    @JsonProperty("updated")
//    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'")
    private String updated;

    @JsonProperty("collectionId")
    private String collectionId;

    @JsonProperty("collectionName")
    private String collectionName;

    @JsonProperty("isTemplate")
    private Boolean isTemplate;


    public PBAttachmentFile(String id, String fileName, String fileData) {
        this.id = id;
        this.fileName = fileName;
        this.fileData = fileData;
//        this.created = LocalDateTime.now();
//        this.updated = LocalDateTime.now();
    }


    public String getFileUrl(String pocketBaseUrl) {
        String baseUrl = pocketBaseUrl.endsWith("/") ?
            pocketBaseUrl.substring(0, pocketBaseUrl.length() - 1) : pocketBaseUrl;

        return String.format("%s/api/files/%s/%s/%s",
            baseUrl,
            this.collectionId,
            this.id,
            this.fileData);
    }

    public boolean isValidForDownload() {
        return this.id != null &&
            !this.id.trim().isEmpty() &&
            this.fileData != null &&
            !this.fileData.trim().isEmpty() &&
            this.collectionId != null &&
            !this.collectionId.trim().isEmpty();
    }

    public String getDisplayName() {
        return this.fileName != null && !this.fileName.trim().isEmpty() ?
            this.fileName : this.fileData;
    }

    public String getFileExtension() {
        if (this.fileData == null || this.fileData.trim().isEmpty()) {
            return "";
        }
        int lastDotIndex = this.fileData.lastIndexOf('.');
        return lastDotIndex > 0 ? this.fileData.substring(lastDotIndex + 1) : "";
    }
}
