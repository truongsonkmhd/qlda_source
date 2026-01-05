package com.qlda.sontay.service.project;

import com.qlda.sontay.dto.file.FileCustomDto;
import com.qlda.sontay.dto.project.TemplateSupportProjectDTO;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

public interface TemplateSupportProjectService {
    List<TemplateSupportProjectDTO> getAll(Boolean isActivated);

    FileCustomDto getTempLateFile(UUID id) throws IOException;

//    FileCustomDto downloadSupportDocumentByTemplate(UUID templateId, UUID documentId) throws IOException, Docx4JException;
//
//    SupportDocumentDTO createSupportDocumentByTemplate(UUID templateId, UUID documentId) throws IOException, Docx4JException;
}
