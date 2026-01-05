package com.qlda.sontay.utils;

import com.qlda.sontay.config.PocketBaseConfiguration;
import jakarta.annotation.PostConstruct;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.experimental.NonFinal;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j(topic = "POCKET-BASE-UTIL")

@Component
public class PocketBaseUtil {

    PocketBaseConfiguration pocketBaseConfiguration;
    RestTemplate restTemplate;


    @NonFinal
    @Value("${execute.thread-pool-size:3}")
    int threadPoolSize;

    public static ExecutorService EXECUTOR;
    @NonFinal
    public static final class COLLECTION_ATTACHMENT_FILE {
        public static final String COLLECTION_NAME = "AttachmentFile";
        public static final String FIELD_ID = "id";
        public static final String FIELD_FILENAME = "fileName";
        public static final String FIELD_FILEDATA = "fileData";
        public static final String FIELD_CREATED = "created";
        public static final String FIELD_UPDATED = "updated";
    }

    @PostConstruct
    public void setup() {
        PocketBaseUtil.EXECUTOR = Executors.newFixedThreadPool(threadPoolSize);
    }

    private HttpHeaders createHeaders() {
        HttpHeaders headers = new HttpHeaders();
        if (pocketBaseConfiguration.getAuthToken() != null) {
            headers.set("Authorization", "Bearer " + pocketBaseConfiguration.getAuthToken());
        }
        headers.setContentType(MediaType.APPLICATION_JSON);
        return headers;
    }

    public <T> T createRecord(String collection, Map<String, Object> data, Class<T> tclass) {
        String url = pocketBaseConfiguration.getBaseUrl() + "/api/collections/" + collection + "/records";
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(data, createHeaders());
        ResponseEntity<T> response = restTemplate.postForEntity(url, entity, tclass);
        if (response.getStatusCode().is2xxSuccessful()) {
            return response.getBody();
        } else {
            log.error("Failed to create record in collection {}", collection);
            throw new RuntimeException("Failed to create record");
        }
    }

    public <T> T  getRecord(String collection, String id, Class<T> tclass) {
        String url = pocketBaseConfiguration.getBaseUrl() + "/api/collections/" + collection + "/records/" + id;
        HttpEntity<Void> entity = new HttpEntity<>(createHeaders());
        ResponseEntity<T> response = restTemplate.exchange(url, HttpMethod.GET, entity, tclass);
        if (response.getStatusCode().is2xxSuccessful()) {
            return response.getBody();
        } else {
            log.error("Failed to get record {} from collection {}", id, collection);
            throw new RuntimeException("Failed to get record");
        }
    }

    public <T> T updateRecord(String collection, String id, Map<String, Object> data, Class<T> tclass) {
        String url = pocketBaseConfiguration.getBaseUrl() + "/api/collections/" + collection + "/records/" + id;
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(data, createHeaders());
        ResponseEntity<T> response = restTemplate.exchange(url, HttpMethod.PATCH, entity, tclass);
        if (response.getStatusCode().is2xxSuccessful()) {
            return response.getBody();
        } else {
            log.error("Failed to update record {} in collection {}", id, collection);
            throw new RuntimeException("Failed to update record");
        }
    }

    public void deleteRecord(String collection, String id) {
        String url = pocketBaseConfiguration.getBaseUrl() + "/api/collections/" + collection + "/records/" + id;
        HttpEntity<Void> entity = new HttpEntity<>(createHeaders());
        ResponseEntity<Void> response = restTemplate.exchange(url, HttpMethod.DELETE, entity, Void.class);
        if (!response.getStatusCode().is2xxSuccessful()) {
            log.error("Failed to delete record {} from collection {}", id, collection);
            throw new RuntimeException("Failed to delete record");
        }
    }

    public <T> T updateRecordWithFile(String collection, String id, Map<String, Object> data, Map<String, PBUpdateFileContentDto> files, Class<T> tclass) throws IOException {
        String url = pocketBaseConfiguration.getBaseUrl() + "/api/collections/" + collection + "/records/" + id;
        HttpHeaders headers = new HttpHeaders();
        if (pocketBaseConfiguration.getAuthToken() != null) {
            headers.set("Authorization", "Bearer " + pocketBaseConfiguration.getAuthToken());
        }
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        if (data != null) {
            for (Map.Entry<String, Object> entry : data.entrySet()) {
                body.add(entry.getKey(), entry.getValue());
            }
        }
        if (files != null) {
            for (Map.Entry<String, PBUpdateFileContentDto> entry : files.entrySet()) {
                PBUpdateFileContentDto pbUpdateFileContentDto = entry.getValue();
                body.add(entry.getKey(), new ByteArrayResource(pbUpdateFileContentDto.getFileBytes()) {
                    @Override
                    public String getFilename() {
                        return pbUpdateFileContentDto.getFileName();
                    }
                });
            }
        }

        HttpEntity<MultiValueMap<String, Object>> entity = new HttpEntity<>(body, headers);
        ResponseEntity<T> response = restTemplate.exchange(url, HttpMethod.PATCH, entity, tclass);
        if (response.getStatusCode().is2xxSuccessful()) {
            return response.getBody();
        } else {
            log.error("Failed to update record {} in collection {} with files", id, collection);
            throw new RuntimeException("Failed to update record with files");
        }
    }

    public <T> T uploadFile(String collection, Map<String, Object> data, Map<String, PBUpdateFileContentDto> files, Class<T> tclass) throws IOException {
        String url = pocketBaseConfiguration.getBaseUrl() + "/api/collections/" + collection + "/records";
        HttpHeaders headers = new HttpHeaders();
        if (pocketBaseConfiguration.getAuthToken() != null) {
            headers.set("Authorization", "Bearer " + pocketBaseConfiguration.getAuthToken());
        }
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        if (data != null) {
            for (Map.Entry<String, Object> entry : data.entrySet()) {
                body.add(entry.getKey(), entry.getValue());
            }
        }

        if(files != null){
            for (Map.Entry<String, PBUpdateFileContentDto> entry : files.entrySet()) {
                PBUpdateFileContentDto pbUpdateFileContentDto = entry.getValue();
                body.add(entry.getKey(), new ByteArrayResource(pbUpdateFileContentDto.getFileBytes()){
                    @Override
                    public String getFilename() {
                        return pbUpdateFileContentDto.getFileName();
                    }
                });
            }
        }

        HttpEntity<MultiValueMap<String, Object>> entity = new HttpEntity<>(body, headers);
        ResponseEntity<T> response = restTemplate.postForEntity(url, entity, tclass);
        if (response.getStatusCode().is2xxSuccessful()) {
            return response.getBody();
        } else {
            log.error("Failed to upload file to collection {}", collection);
            throw new RuntimeException("Failed to upload file");
        }
    }

    public byte[] downloadFile(String collection, String recordId, String filename) {
        String url = pocketBaseConfiguration.getBaseUrl() + "/api/files/" + collection + "/" + recordId + "/" + filename;
        HttpEntity<Void> entity = new HttpEntity<>(createHeaders());
        ResponseEntity<byte[]> response = restTemplate.exchange(url, HttpMethod.GET, entity, byte[].class);
        if (response.getStatusCode().is2xxSuccessful()) {
            return response.getBody();
        } else {
            log.error("Failed to download file {} from record {}", filename, recordId);
            throw new RuntimeException("Failed to download file");
        }
        }

    public byte[] downloadFile(String url) {
        HttpEntity<Void> entity = new HttpEntity<>(createHeaders());
        ResponseEntity<byte[]> response = restTemplate.exchange(url, HttpMethod.GET, entity, byte[].class);
        if (response.getStatusCode().is2xxSuccessful()) {
            return response.getBody();
        } else {
            log.error("Failed to download file from url: {}", url);
            throw new RuntimeException("Failed to download file");
        }
    }



    // utils \\
    private HttpHeaders createFileHeaders(String filename, String mimeType) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(mimeType != null ? mimeType : "application/octet-stream"));
        ContentDisposition contentDisposition = ContentDisposition
            .builder("form-data")
            .name("fileData")
            .filename(filename != null ? filename : "file")
            .build();
        headers.setContentDisposition(contentDisposition);
        return headers;
    }

    // class DTO hỗ trợ update file
    @Data
    @AllArgsConstructor
    public static class PBUpdateFileContentDto {
        private String id;
        private String fileName;
        private byte[] fileBytes;
    }
}
