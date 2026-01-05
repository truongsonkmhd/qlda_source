package com.qlda.sontay.service.project.impl;

import com.qlda.sontay.domain.project.project_phase.ProjectPhaseCategory;
import com.qlda.sontay.domain.project.project_task.ProjectTask;
import com.qlda.sontay.exception.payload.DataNotFoundException;
import com.qlda.sontay.mapper.project.ProjectPhaseCategoryDTOMapper;
import com.qlda.sontay.repository.project.ProjectPhaseCategoryRepository;
import com.qlda.sontay.service.project.ProjectPhaseCategoryService;
import com.qlda.sontay.dto.project.ProjectPhaseDTO;
import lombok.RequiredArgsConstructor;
import org.bson.types.ObjectId;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ProjectPhaseCategoryServiceImpl implements ProjectPhaseCategoryService {

    private final ProjectPhaseCategoryRepository projectPhaseCategoryRepository;

    private final ProjectPhaseCategoryDTOMapper projectPhaseCategoryDTOMapper;

    @Override
    public ProjectPhaseDTO create(ProjectPhaseDTO req) {
        // Bước 1: Chuyển DTO thành Entity
        ProjectPhaseCategory projectPhaseCategory = projectPhaseCategoryDTOMapper.toEntity(req);

        // --- BƯỚC 2: SINH PHASE CODE CHO GIAI ĐOẠN (ĐẢM BẢO DUY NHẤT TOÀN CỤC) ---
        String basePhaseCode = generateCodeFromName(req.getName());
        String finalPhaseCode = basePhaseCode;
        int phaseCounter = 2;

        // Kiểm tra xem phaseCode đã tồn tại trong DB chưa, nếu có thì thêm hậu tố
        while (projectPhaseCategoryRepository.existsByPhaseCode(finalPhaseCode)) {
            finalPhaseCode = basePhaseCode + "_" + phaseCounter;
            phaseCounter++;
        }
        projectPhaseCategory.setPhaseCode(finalPhaseCode);


        // --- BƯỚC 3: SINH TEMPLATE ID CHO TỪNG CÔNG VIỆC (ĐẢM BẢO DUY NHẤT TRONG GIAI ĐOẠN) ---
        if (projectPhaseCategory.getTasks() != null && !projectPhaseCategory.getTasks().isEmpty()) {
            // Dùng Set để theo dõi các templateId đã được sinh ra trong phạm vi giai đoạn này
            Set<String> generatedTaskIdsInPhase = new HashSet<>();

            for (ProjectTask task : projectPhaseCategory.getTasks()) {
                // Sinh mã code gốc cho công việc từ tên của nó
                String baseTaskCode = generateCodeFromName(task.getName());
                String finalTaskCode = baseTaskCode;
                int taskCounter = 2;

                // Kiểm tra xem templateId đã tồn tại trong Set chưa, nếu có thì thêm hậu tố
                while (generatedTaskIdsInPhase.contains(finalTaskCode)) {
                    finalTaskCode = baseTaskCode + "_" + taskCounter;
                    taskCounter++;
                }

                // Gán templateId cuối cùng cho công việc
                task.setTemplateId(finalTaskCode);

                // Thêm templateId vừa tạo vào Set để kiểm tra cho các công việc tiếp theo
                generatedTaskIdsInPhase.add(finalTaskCode);
            }
        }

        // Bước 4: Lưu entity đã được chuẩn hóa hoàn toàn vào database
        ProjectPhaseCategory savedEntity = projectPhaseCategoryRepository.save(projectPhaseCategory);

        // Bước 5: Chuyển entity đã lưu trở lại DTO để trả về
        return projectPhaseCategoryDTOMapper.toDto(savedEntity);
    }

    @Override
    public ProjectPhaseDTO findById(ObjectId projectPhaseId) {
        var projectPhase = projectPhaseCategoryRepository.findById(projectPhaseId)
            .orElseThrow(() -> new DataNotFoundException("projectPhase not found with id: " + projectPhaseId));
        return projectPhaseCategoryDTOMapper.toDto(projectPhase);
    }
    @Override
    public List<ProjectPhaseDTO> findAll() {
        return projectPhaseCategoryDTOMapper.toDto(projectPhaseCategoryRepository.findAll());
    }

    @Override
    @Transactional
    public ProjectPhaseDTO update(ObjectId projectPhaseId, ProjectPhaseDTO dto) {
        ProjectPhaseCategory existing = projectPhaseCategoryRepository.findById(projectPhaseId)
            .orElseThrow(() -> new DataNotFoundException("Project not found with id: " + projectPhaseId));

        projectPhaseCategoryDTOMapper.partialUpdate(existing, dto);
       ;
        return projectPhaseCategoryDTOMapper.toDto(projectPhaseCategoryRepository.save(existing));
    }


    @Override
    public String delete(ObjectId id) {
        if (projectPhaseCategoryRepository.existsById(id)) {
            projectPhaseCategoryRepository.deleteById(id);
            return id.toHexString();
        } else {
            throw new DataNotFoundException("projectPhaseCategoryRepository with ID " + id.toHexString() + " not found");
        }
    }

    /**
     * Thanhqn
     * Hàm helper chung để chuyển đổi một chuỗi tên thành một chuỗi mã code.
     * Ví dụ: "Công việc kiểm thử" -> "CONG_VIEC_KIEM_THU"
     *
     * @param name Tên bất kỳ (của giai đoạn hoặc công việc)
     * @return Mã code đã được chuẩn hóa
     */
    private String generateCodeFromName(String name) {
        if (name == null || name.trim().isEmpty()) {
            return "ITEM_" + System.currentTimeMillis();
        }
        String normalized = java.text.Normalizer.normalize(name, java.text.Normalizer.Form.NFD);
        java.util.regex.Pattern pattern = java.util.regex.Pattern.compile("\\p{InCombiningDiacriticalMarks}+");
        normalized = pattern.matcher(normalized).replaceAll("");

        normalized = normalized.replaceAll("Đ", "D").replaceAll("đ", "d");

        normalized = normalized.toUpperCase();

        normalized = normalized.replaceAll("[^A-Z0-9_]+", "_");


        normalized = normalized.replaceAll("^_|_$", "");

        if (normalized.isEmpty()) {
            return "ITEM_" + System.currentTimeMillis();
        }

        return normalized;
    }

}
