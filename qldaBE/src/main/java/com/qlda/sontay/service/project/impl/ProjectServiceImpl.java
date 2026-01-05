package com.qlda.sontay.service.project.impl;

import com.google.common.base.Strings;
import com.qlda.sontay.config.PocketBaseConfiguration;
import com.qlda.sontay.domain.auth.Role;
import com.qlda.sontay.domain.embedded_model.Difficulty;
import com.qlda.sontay.domain.embedded_model.ProjectPhaseDocument;
import com.qlda.sontay.domain.project.Project;
import com.qlda.sontay.domain.project.project_phase.ProjectPhase;
import com.qlda.sontay.domain.user.User;
import com.qlda.sontay.dto.project.ProjectDTO;
import com.qlda.sontay.dto.project.ProjectPhaseDTO;
import com.qlda.sontay.dto.project.ProjectTaskDTO;
import com.qlda.sontay.exception.payload.DataNotFoundException;
import com.qlda.sontay.mapper.project.ProjectDTOMapper;
import com.qlda.sontay.mapper.project.ProjectPhaseDTOMapper;
import com.qlda.sontay.repository.auth.UserRepository;
import com.qlda.sontay.repository.project.ProjectRepository;
import com.qlda.sontay.security.AuthoritiesConstants;
import com.qlda.sontay.security.SecurityUtils;
import com.qlda.sontay.service.excel.IExcelCustomService;
import com.qlda.sontay.service.fillIn.impl.FillInWordCustomServiceImpl;
import com.qlda.sontay.service.project.ProjectPhaseService;
import com.qlda.sontay.service.project.ProjectService;
import com.qlda.sontay.utils.PocketBaseUtil;
import com.qlda.sontay.utils.pocketBase.dto.PBAttachmentFile;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.compress.utils.FileNameUtils;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionStage;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProjectServiceImpl implements ProjectService {

    private final ProjectRepository projectRepository;

    private final ProjectPhaseService projectPhaseService;

    private final ProjectDTOMapper projectDTOMapper;

    private final ProjectPhaseDTOMapper projectPhaseDTOMapper;

    private final IExcelCustomService excelCustomService;

    private final PocketBaseUtil pocketBaseUtil;

    private final PocketBaseConfiguration pocketBaseConfiguration;

    private final FillInWordCustomServiceImpl fillInWordCustomService;

    private final UserRepository userRepository;

    private final MongoTemplate mongoTemplate;


    @Override
    public ProjectDTO addDifficulty(ObjectId projectId, Difficulty difficulty) {
        Project project = projectRepository.findById(projectId)
            .orElseThrow(() -> new DataNotFoundException("Project not found"));

        if (project.getDifficulties() == null) {
            project.setDifficulties(new ArrayList<>());
        }
        if (difficulty.getId() == null || difficulty.getId().isEmpty()) {
            difficulty.setId(new ObjectId().toHexString());
        }
        project.getDifficulties().add(difficulty);
        project.setUpdatedAt(new Date());

        Project saved = projectRepository.save(project);
        return projectDTOMapper.toDto(saved);
    }

    @Override
    public ProjectDTO updateDifficulty(ObjectId projectId, String difficultyId, Difficulty difficulty) {
        Project project = projectRepository.findById(projectId)
            .orElseThrow(() -> new DataNotFoundException("Project not found"));

        if (project.getDifficulties() != null) {
            for (int i = 0; i < project.getDifficulties().size(); i++) {
                if (project.getDifficulties().get(i).getId().equals(difficultyId)) {
                    difficulty.setId(difficultyId);
                    project.getDifficulties().set(i, difficulty);
                    break;
                }
            }
        }
        project.setUpdatedAt(new Date());

        Project saved = projectRepository.save(project);
        return projectDTOMapper.toDto(saved);
    }

    @Override
    public ProjectDTO deleteDifficulty(ObjectId projectId, String difficultyId) {
        Project project = projectRepository.findById(projectId)
            .orElseThrow(() -> new DataNotFoundException("Project not found"));

        if (project.getDifficulties() != null) {
            project.getDifficulties().removeIf(d -> d.getId().equals(difficultyId));
        }
        project.setUpdatedAt(new Date());

        Project saved = projectRepository.save(project);
        return projectDTOMapper.toDto(saved);
    }


    @Override
    @Transactional
    public ProjectDTO create(ProjectDTO req) {
        ProjectDTO filtered = filterProjectDependencies(req);
        List<ProjectPhaseDTO> phases = new ArrayList<>();
        if (filtered.getPhases() != null) {
            for (ProjectPhaseDTO phaseDTO : filtered.getPhases()) {
                phaseDTO.setId(null);
                ProjectPhaseDTO savedPhase = projectPhaseService.create(phaseDTO);
                phases.add(savedPhase);
            }
        }
        filtered.setPhases(phases);
        Project project = projectRepository.save(projectDTOMapper.toEntity(filtered));
        this.fillProjectDataToFileTemplate(project);

        return projectDTOMapper.toDto(project);
    }

    @Override
    public ProjectDTO findById(ObjectId id) {
        Project project = projectRepository.findById(id)
            .orElseThrow(() -> new DataNotFoundException("Project not found with id: " + id));
        return projectDTOMapper.toDto(project);
    }


    @Override
    public List<ProjectDTO> findAll() {
        User currentUser = userRepository.findByUserName(
            SecurityUtils.getCurrentUserLogin()
                .orElseThrow(() -> new DataNotFoundException("Tên người dùng không tồn tại!"))
        ).orElseThrow(() -> new DataNotFoundException("Người dùng không tồn tại!"));

        Role userRole = currentUser.getRole();

        if (userRole == null) {
            throw new DataNotFoundException("Người dùng không có vai trò hợp lệ!");
        }

        log.info(" Current user: {} | Role: {}", currentUser.getFullName(), userRole.getCode());

        List<Project> projects;

        if (Objects.equals(userRole.getCode(), AuthoritiesConstants.ADMIN)
            || Objects.equals(userRole.getCode(), AuthoritiesConstants.ROLE_PROJECT_MANAGEMENT)
            || Objects.equals(userRole.getCode(), AuthoritiesConstants.VIEWER)) {

            projects = projectRepository.findAll();
        } else if (Objects.equals(userRole.getCode(), AuthoritiesConstants.USER)) {
            projects = projectRepository.findAll().stream()
                .filter(p -> p.getUserMembers() != null &&
                    p.getUserMembers().stream()
                        .anyMatch(m -> m.getId().equals(currentUser.getId())))
                .collect(Collectors.toList());
        } else {
            projects = Collections.emptyList();
        }

        return projectDTOMapper.toDto(projects);
    }

//    @Override
//    @Transactional
//    public ProjectDTO update(ObjectId id, ProjectDTO dto) {
//        Project existing = projectRepository.findById(id)
//            .orElseThrow(() -> new DataNotFoundException("Project not found with id: " + id));
//
//        projectDTOMapper.partialUpdate(existing, dto);
//        existing.setUpdatedAt(new Date());
//
//        if (dto.getPhases() != null && !dto.getPhases().isEmpty()) {
//            List<ProjectPhase> updatedPhases = new ArrayList<>();
//
//            for (ProjectPhaseDTO phaseDTO : dto.getPhases()) {
//                ProjectPhaseDTO updatedPhaseDTO;
//
//                if (phaseDTO.getId() != null && !phaseDTO.getId().isEmpty()) {
//                    updatedPhaseDTO = projectPhaseService.update(new ObjectId(phaseDTO.getId()), phaseDTO);
//                } else {
//                    updatedPhaseDTO = projectPhaseService.create(phaseDTO);
//                }
//
//                updatedPhases.add(projectPhaseDTOMapper.toEntity(updatedPhaseDTO));
//            }
//
//            existing.setPhases(updatedPhases);
//        }
//
//        Project updatedProject = projectRepository.save(existing);
//
//        this.fillProjectDataToFileTemplate(updatedProject);
//
//        return projectDTOMapper.toDto(updatedProject);
//    }

    @Override
    @Transactional
    public ProjectDTO update(ObjectId id, ProjectDTO dto) {
        Project existing = projectRepository.findById(id)
            .orElseThrow(() -> new DataNotFoundException("Project not found with id: " + id));

        // Lấy danh sách phase hiện tại trong DB
        List<ProjectPhase> oldPhases = Optional.ofNullable(existing.getPhases()).orElse(Collections.emptyList());
        List<ObjectId> oldPhaseIds = oldPhases.stream()
            .filter(Objects::nonNull)
            .map(ProjectPhase::getId)
            .toList();

        // update
        projectDTOMapper.partialUpdate(existing, dto);
        existing.setUpdatedAt(new Date());

        // Danh sách phase sau khi update
        List<ProjectPhase> newPhases = new ArrayList<>();
        List<ObjectId> newPhaseIds = new ArrayList<>();

        if (dto.getPhases() != null && !dto.getPhases().isEmpty()) {
            for (ProjectPhaseDTO phaseDTO : dto.getPhases()) {
                ProjectPhaseDTO updatedPhaseDTO;

                // Nếu có id → update
                if (phaseDTO.getId() != null && !phaseDTO.getId().isEmpty()) {
                    updatedPhaseDTO = projectPhaseService.update(new ObjectId(phaseDTO.getId()), phaseDTO);
                    newPhaseIds.add(new ObjectId(phaseDTO.getId()));
                }
                // Nếu chưa có → tạo mới
                else {
                    updatedPhaseDTO = projectPhaseService.create(phaseDTO);
                    newPhaseIds.add(new ObjectId(updatedPhaseDTO.getId()));
                }
                newPhases.add(projectPhaseDTOMapper.toEntity(updatedPhaseDTO));
            }
        }

        //  XÓA những phase cũ không còn trong DTO
        List<ObjectId> phaseIdsToDelete = oldPhaseIds.stream()
            .filter(oldId -> !newPhaseIds.contains(oldId))
            .toList();

        for (ObjectId phaseIdToDelete : phaseIdsToDelete) {
            projectPhaseService.delete(phaseIdToDelete);
        }

        // Cập nhật danh sách phase mới cho Project
        existing.setPhases(newPhases);

        // Lưu lại project
        Project updatedProject = projectRepository.save(existing);

        this.fillProjectDataToFileTemplate(updatedProject);

        return projectDTOMapper.toDto(updatedProject);
    }


    @Override
    public String delete(ObjectId id) {

        if (projectRepository.existsById(id)) {
            Project project = projectRepository.findById(id).orElseThrow(() -> new RuntimeException("Không tìm thấy dự án với id =" + id));

            List<ProjectPhase> projectPhaseToDelete = Optional.ofNullable(project.getPhases()).orElse(Collections.emptyList());

            projectPhaseToDelete.stream()
                .filter(Objects::nonNull)
                .map(ProjectPhase::getId)
                .forEach(projectPhaseService::delete);

            projectRepository.deleteById(id);

            return id.toHexString();
        } else {
            throw new DataNotFoundException("projectRepository with ID " + id.toHexString() + " not found");
        }
    }

    @Override
    public ByteArrayInputStream exportProjectsDashboard() {
        User currentUser = userRepository.findByUserName(
            SecurityUtils.getCurrentUserLogin()
                .orElseThrow(() -> new DataNotFoundException("Tên người dùng không tồn tại!"))
        ).orElseThrow(() -> new DataNotFoundException("Người dùng không tồn tại!"));

        Role userRole = currentUser.getRole();
        List<Project> projects;

        if (Objects.equals(userRole.getCode(), AuthoritiesConstants.ADMIN)
            || Objects.equals(userRole.getCode(), AuthoritiesConstants.ROLE_PROJECT_MANAGEMENT)
            || Objects.equals(userRole.getCode(), AuthoritiesConstants.VIEWER)) {

            projects = projectRepository.findAll();
            log.info("Vai trò {} - Xuất tất cả dự án", userRole.getCode());

        } else if (Objects.equals(userRole.getCode(), AuthoritiesConstants.USER)) {

            projects = projectRepository.findAll().stream()
                .filter(p -> {
                    boolean isManager = p.getUserManager() != null
                        && p.getUserManager().getId().equals(currentUser.getId());

                    boolean isMember = p.getUserMembers() != null
                        && p.getUserMembers().stream()
                        .anyMatch(m -> m.getId().equals(currentUser.getId()));

                    return isManager || isMember;
                })
                .collect(Collectors.toList());
            log.info("Vai trò USER - Xuất {} dự án của người dùng", projects.size());

        } else {
            log.warn("Vai trò không xác định: {}", userRole.getCode());
            projects = Collections.emptyList();
        }

        log.info("Số lượng dự án để export: {}", projects.size());

        try {
            return this.excelCustomService.fillAndExportExcelDashboard(projects);
        } catch (IOException e) {
            log.error("Lỗi IO khi xuất Excel: ", e);
            throw new RuntimeException("Lỗi xuất Excel: " + e.getMessage(), e);
        } catch (Exception e) {
            log.error("Lỗi không xác định khi xuất Excel: ", e);
            throw new RuntimeException("Lỗi xuất Excel: " + e.getMessage(), e);
        }
    }

    @Override
    public ByteArrayInputStream exportDifficulties(ObjectId projectId) {
        Project project = projectRepository.findById(projectId).orElseThrow(() -> new RuntimeException("Không tìm thấy dự án với id =" + projectId));
        try {
            return this.excelCustomService.exportExcelDifficulty(project.getDifficulties());
        } catch (IOException e) {
            log.error("Lỗi IO khi xuất Excel: ", e);
            throw new RuntimeException("Lỗi xuất Excel: " + e.getMessage(), e);
        } catch (Exception e) {
            log.error("Lỗi không xác định khi xuất Excel: ", e);
            throw new RuntimeException("Lỗi xuất Excel: " + e.getMessage(), e);
        }
    }

    @Override
    public ByteArrayInputStream exportDisbursements() {
        return null;
    }

//    @Override
//    public ByteArrayInputStream exportDisbursements() {
//       return null;
//    }


    // utils \\
    private void fillProjectDataToFileTemplate(Project project) {
        project.getPhases().forEach(projectPhase -> {
            CompletableFuture.runAsync(() -> {
                try {
                    List<CompletableFuture<ProjectPhaseDocument>> projectPhaseDocumentCompletableFutures = projectPhase.getDocumentProjectPhase().stream().map(documentProjectPhase -> {
                        return CompletableFuture.supplyAsync(() -> {
                            try {
                                if (FillInWordCustomServiceImpl.DOCX_EXTENSION.equalsIgnoreCase(FileNameUtils.getExtension(documentProjectPhase.getName()))) {
                                    PBAttachmentFile pbAttachmentFile = pocketBaseUtil.getRecord(PocketBaseUtil.COLLECTION_ATTACHMENT_FILE.COLLECTION_NAME, documentProjectPhase.getId(), PBAttachmentFile.class);
                                    byte[] bytes = pocketBaseUtil.downloadFile(pbAttachmentFile.getFileUrl(pocketBaseConfiguration.getBaseUrl()));
                                    try (InputStream inputStream = new ByteArrayInputStream(bytes)) {
                                        byte[] bytesResult = fillInWordCustomService.fillTemplateHybrid(inputStream, project.getMappingData());
                                        PBAttachmentFile pbAttachmentFileNew;
                                        if (pbAttachmentFile.getIsTemplate() != null && pbAttachmentFile.getIsTemplate()) {
                                            pbAttachmentFileNew = pocketBaseUtil.uploadFile(
                                                PocketBaseUtil.COLLECTION_ATTACHMENT_FILE.COLLECTION_NAME,
                                                new HashMap<>(),
                                                Collections.singletonMap(
                                                    PocketBaseUtil.COLLECTION_ATTACHMENT_FILE.FIELD_FILEDATA,
                                                    new PocketBaseUtil.PBUpdateFileContentDto(documentProjectPhase.getId(), documentProjectPhase.getName(), bytesResult)
                                                ),
                                                PBAttachmentFile.class
                                            );
                                        } else {
                                            pbAttachmentFileNew = pocketBaseUtil.updateRecordWithFile(
                                                PocketBaseUtil.COLLECTION_ATTACHMENT_FILE.COLLECTION_NAME,
                                                documentProjectPhase.getId(),
                                                new HashMap<>(),
                                                Collections.singletonMap(
                                                    PocketBaseUtil.COLLECTION_ATTACHMENT_FILE.FIELD_FILEDATA,
                                                    new PocketBaseUtil.PBUpdateFileContentDto(documentProjectPhase.getId(), documentProjectPhase.getName(), bytesResult)
                                                ),
                                                PBAttachmentFile.class);
                                        }
                                        documentProjectPhase.setId(pbAttachmentFileNew.getId());
                                        documentProjectPhase.setUrl(pbAttachmentFileNew.getFileUrl(pocketBaseConfiguration.getBaseUrl()));
                                    }
                                } else {
                                    // todo code here for another file extension
                                }
                            } catch (Exception ex) {
                                log.error(ex.getMessage(), ex);
                            }
                            return documentProjectPhase;
                        }, PocketBaseUtil.EXECUTOR);
                    }).toList();

                    CompletableFuture<Void> allOf = CompletableFuture.allOf(projectPhaseDocumentCompletableFutures.toArray(new CompletableFuture[projectPhaseDocumentCompletableFutures.size()]));
                    allOf.thenAcceptAsync(v -> {
                        List<ProjectPhaseDocument> list = projectPhaseDocumentCompletableFutures.stream().map(CompletionStage::toCompletableFuture)
                            .map(CompletableFuture::join)
                            .toList();
                        projectPhaseService.update(projectPhase.getId(), projectPhaseDTOMapper.toDto(projectPhase));
                    });
                } catch (Exception ex) {
                    log.error(ex.getMessage(), ex);
                }
            }, PocketBaseUtil.EXECUTOR);
        });
    }

    public List<String> getValidDependenciesInProject(ProjectDTO projectDTO) {
        // Nếu dự án hoặc danh sách giai đoạn của nó là null, trả về danh sách rỗng.
        if (projectDTO == null || projectDTO.getPhases() == null) {
            return new ArrayList<>();
        }

        // Bước 1: Lấy tất cả các phaseCode hợp lệ trong dự án và đưa vào một Set để tra cứu nhanh.
        Set<String> existingPhaseCodes = projectDTO.getPhases().stream()
            .map(ProjectPhaseDTO::getPhaseCode)
            .filter(Objects::nonNull) // Lọc bỏ các phase không có phaseCode
            .collect(Collectors.toSet());

        // Danh sách để lưu trữ tất cả các dependency hợp lệ
        List<String> validDependencies = new ArrayList<>();

        // Bước 2: Duyệt qua từng giai đoạn (phase) của dự án
        for (ProjectPhaseDTO phase : projectDTO.getPhases()) {
            if (phase.getTasks() == null) {
                continue; // Bỏ qua nếu giai đoạn không có task nào
            }

            // Duyệt qua từng công việc (task) trong giai đoạn
            for (ProjectTaskDTO task : phase.getTasks()) {
                if (task.getDependencies() == null) {
                    continue; // Bỏ qua nếu task không có dependency nào
                }

                // Bước 3: Lọc danh sách dependencies của task với logic MỚI
                List<String> filteredDependencies = task.getDependencies().stream()
                    .filter(dep -> {
                        if (dep == null || dep.trim().isEmpty()) {
                            return false; // Loại bỏ dependency rỗng hoặc null
                        }

                        // Điều kiện 1: Nếu dependency không chứa dấu '.', nó hợp lệ (trường hợp [templateId])
                        if (!dep.contains(".")) {
                            return true;
                        }

                        // Điều kiện 2: Nếu dependency chứa dấu '.', kiểm tra xem phaseCode có tồn tại không
                        String phaseCodeFromDependency = dep.substring(0, dep.indexOf("."));
                        return existingPhaseCodes.contains(phaseCodeFromDependency);
                    })
                    .collect(Collectors.toList());

                // Bước 4: Thêm các dependencies đã được lọc vào danh sách kết quả cuối cùng
                validDependencies.addAll(filteredDependencies);
            }
        }

        return validDependencies;
    }

    public ProjectDTO filterProjectDependencies(ProjectDTO projectDTO) {
        // Nếu không có dữ liệu hợp lệ thì trả luôn
        if (projectDTO == null || projectDTO.getPhases() == null) {
            return projectDTO;
        }

        // Lấy tất cả templateId hiện có trong project (các task trong mọi phase)
        Set<String> existingTemplateIds = projectDTO.getPhases().stream()
            .filter(Objects::nonNull)
            .flatMap(phase -> Optional.ofNullable(phase.getTasks()).orElse(List.of()).stream())
            .map(ProjectTaskDTO::getTemplateId)
            .filter(Objects::nonNull)
            .collect(Collectors.toSet());

        // Duyệt qua từng phase và task để lọc dependency
        for (ProjectPhaseDTO phase : projectDTO.getPhases()) {
            if (phase.getTasks() == null) continue;

            for (ProjectTaskDTO task : phase.getTasks()) {
                if (task.getDependencies() == null || task.getDependencies().isEmpty()) continue;

                List<String> validDependencies = task.getDependencies().stream()
                    .filter(dep -> dep != null && !dep.trim().isEmpty())
                    .filter(dep -> {
                        // Nếu dep dạng "phaseCode.templateId" → lấy phần templateId sau dấu '.'
                        String templateId = dep.contains(".")
                            ? dep.substring(dep.indexOf(".") + 1)
                            : dep;

                        // Chỉ giữ nếu templateId có tồn tại trong project
                        return existingTemplateIds.contains(templateId);
                    })
                    .collect(Collectors.toList());

                task.setDependencies(validDependencies);
            }
        }

        return projectDTO;
    }

}
