package com.qlda.sontay.web.rest.controller;


import com.qlda.sontay.domain.embedded_model.Difficulty;
import com.qlda.sontay.dto.UserDTO;
import com.qlda.sontay.dto.common.IResponseMessage;
import com.qlda.sontay.dto.common.SuccessResponseMessage;
import com.qlda.sontay.dto.mail.MailContent;
import com.qlda.sontay.dto.mail.MailDto;
import com.qlda.sontay.dto.project.ProjectDTO;
import com.qlda.sontay.security.SecurityUtils;
import com.qlda.sontay.service.project.ProjectService;
import com.qlda.sontay.utils.MailUtil;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.types.ObjectId;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayInputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

import static com.qlda.sontay.utils.ApiPaths.*;

@RestController
@RequestMapping(BASE_PROJECT)
@Slf4j(topic = "PROJECT-CONTROLLER")
@Tag(name = "project Controller")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;
    private final MailUtil mailUtil;
    private final MailContent mailContents;

    @PostMapping(ADD)
    ResponseEntity<IResponseMessage> create(@RequestBody ProjectDTO request, HttpServletRequest req) {
        ProjectDTO projectDTO = projectService.create(request);
        List<String> emails = new ArrayList<>();
        // nếu sau này bắt buộc chọn quản lý thì bỏ
        if (projectDTO.getUserManager() != null) {
            emails.add(projectDTO.getUserManager().getEmail());
        }
        // nếu sau này bắt buộc chọn ít nhất 1 thành viên thì bỏ
        if (!projectDTO.getUserMembers().isEmpty()) {
            projectDTO.getUserMembers().forEach(member -> {
                emails.add(member.getEmail());
            });
        }
        String mailSubject = "Dự án [" + projectDTO.getName() + "]: đã được giao cho bạn";

        String mailContent = mailContents.createMailContent(projectDTO, req);
        MailDto mailDto = new MailDto();
        mailDto.setContent(mailContent);
        mailDto.setSubject(mailSubject);
        mailDto.setEmails(emails);
        mailUtil.sendMail(mailDto);
        return ResponseEntity.ok().body(SuccessResponseMessage.CreatedSuccess(projectDTO));
    }

    @GetMapping("/getAll")
    ResponseEntity<IResponseMessage> getAll() {
        List<ProjectDTO> listProject = projectService.findAll();
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(listProject));
    }

    @GetMapping(GET_BY_ID)
    ResponseEntity<IResponseMessage> getProjectById(@PathVariable ObjectId id) {
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(projectService.findById(id)));
    }

    @PutMapping(UPDATE)
    ResponseEntity<IResponseMessage> update(@RequestBody ProjectDTO request, @PathVariable ObjectId id, HttpServletRequest req) {
        ProjectDTO projectDTO = projectService.update(id, request);
        List<String> emails = new ArrayList<>();
        // nếu sau này bắt buộc chọn quản lý thì bỏ
        if (projectDTO.getUserManager() != null) {
            emails.add(projectDTO.getUserManager().getEmail());
        }
        // nếu sau này bắt buộc chọn ít nhất 1 thành viên thì bỏ
        if (!projectDTO.getUserMembers().isEmpty()) {
            projectDTO.getUserMembers().forEach(member -> {
                emails.add(member.getEmail());
            });
        }
        String mailSubject = "Dự án [" + projectDTO.getName() + "]: của bạn đã được cập nhật";

        String mailContent = mailContents.createMailContent(projectDTO, req, req.getRemoteUser());
        MailDto mailDto = new MailDto();
        mailDto.setContent(mailContent);
        mailDto.setSubject(mailSubject);
        mailDto.setEmails(emails);
        mailUtil.sendMail(mailDto);
        return ResponseEntity.ok().body(
            SuccessResponseMessage.UpdatedSuccess(projectDTO)
        );
    }

    @DeleteMapping(DELETE)
    ResponseEntity<IResponseMessage> delete(@PathVariable ObjectId id ,@RequestParam(required = false,defaultValue = "") String projectName) {
        return ResponseEntity.ok().body(
            SuccessResponseMessage.DeletedSuccess(projectService.delete(id))
        );
    }

    // ====== Difficulty API ======
    @PostMapping(ADD_DIFFICULTY)
    ResponseEntity<IResponseMessage> addDifficulty(
        @PathVariable ObjectId projectId,
        @RequestBody Difficulty difficulty,
        HttpServletRequest req) {
        ProjectDTO projectDTO = projectService.addDifficulty(projectId, difficulty);

        boolean hasDifficulty = false;
        for (int i = 0; i < projectDTO.getDifficulties().size(); i++) {
            Boolean isProcessed = projectDTO.getDifficulties().get(i).getIsProcessed();
            if (isProcessed != null && isProcessed) {
                hasDifficulty = true;
                break;
            }
        }
        if (hasDifficulty) {
            List<String> emails = new ArrayList<>();
            // nếu sau này bắt buộc chọn quản lý thì bỏ
            if (projectDTO.getUserManager() != null) {
                emails.add(projectDTO.getUserManager().getEmail());
            }
            // nếu sau này bắt buộc chọn ít nhất 1 thành viên thì bỏ
            if (!projectDTO.getUserMembers().isEmpty()) {
                projectDTO.getUserMembers().forEach(member -> {
                    emails.add(member.getEmail());
                });
            }
            String mailSubject = "Dự án [" + projectDTO.getName() + "]: của bạn có vướng mắc chưa giải quyết";

            String mailContent = mailContents.createMailContent(projectDTO, projectDTO.getDifficulties(), req);
            MailDto mailDto = new MailDto();
            mailDto.setContent(mailContent);
            mailDto.setSubject(mailSubject);
            mailDto.setEmails(emails);
            mailUtil.sendMail(mailDto);
        }
        return ResponseEntity.ok().body(
            SuccessResponseMessage.CreatedSuccess(projectDTO)
        );
    }

    @PutMapping(UPDATE_DIFFICULTY)
    ResponseEntity<IResponseMessage> updateDifficulty(
        @PathVariable ObjectId projectId,
        @PathVariable String difficultyId,
        @RequestBody Difficulty difficulty,
        HttpServletRequest req) {
        ProjectDTO projectDTO = projectService.updateDifficulty(projectId, difficultyId, difficulty);

        String dif = "";
        for (int i = 0; i < projectDTO.getDifficulties().size(); i++) {
            if (Objects.equals(difficultyId, projectDTO.getDifficulties().get(i).getId())) {
                dif = projectDTO.getDifficulties().get(i).getName();
                break;
            }
        }

        List<String> emails = new ArrayList<>();
        // nếu sau này bắt buộc chọn quản lý thì bỏ
        if (projectDTO.getUserManager() != null) {
            emails.add(projectDTO.getUserManager().getEmail());
        }
        // nếu sau này bắt buộc chọn ít nhất 1 thành viên thì bỏ
        if (!projectDTO.getUserMembers().isEmpty()) {
            projectDTO.getUserMembers().forEach(member -> {
                emails.add(member.getEmail());
            });
        }
        String mailSubject = "Dự án [" + projectDTO.getName() + "]: của bạn có vướng mắc đã được cập nhật";

        String mailContent = mailContents.createMailContent(projectDTO, dif, req, req.getRemoteUser());
        MailDto mailDto = new MailDto();
        mailDto.setContent(mailContent);
        mailDto.setSubject(mailSubject);
        mailDto.setEmails(emails);
        mailUtil.sendMail(mailDto);
        return ResponseEntity.ok().body(
            SuccessResponseMessage.UpdatedSuccess(projectDTO)
        );
    }

    @DeleteMapping(DELETE_DIFFICULTY)
    ResponseEntity<IResponseMessage> deleteDifficulty(
        @PathVariable ObjectId projectId,
        @PathVariable String difficultyId) {
        return ResponseEntity.ok().body(
            SuccessResponseMessage.DeletedSuccess(projectService.deleteDifficulty(projectId, difficultyId))
        );
    }

    @PostMapping(EXPORT_DASHBOARD)
    public ResponseEntity<InputStreamResource> exportExcel() throws Exception {
        log.info("Bắt đầu export Excel");
        ByteArrayInputStream in = projectService.exportProjectsDashboard();
        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=filled_dashboard.xlsx");
        headers.add("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        log.info("Trả về file Excel, kích thước stream: {}", in.available());
        return ResponseEntity.ok()
            .headers(headers)
            .body(new InputStreamResource(in));
    }

    @PostMapping(EXPORT_DIFFICULTIES)
    public ResponseEntity<InputStreamResource> exportExcelDifficulties(@PathVariable ObjectId id) throws Exception {
        log.info("Bắt đầu export Excel");
        ByteArrayInputStream in = projectService.exportDifficulties(id);
        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=filled_dashboard.xlsx");
        headers.add("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        log.info("Trả về file Excel, kích thước stream: {}", in.available());
        return ResponseEntity.ok()
            .headers(headers)
            .body(new InputStreamResource(in));
    }

    @PostMapping("/export-disbursement")
    public ResponseEntity<InputStreamResource> exportDisbursements() throws Exception {
        log.info("Bắt đầu export Excel");
        ByteArrayInputStream in = projectService.exportDisbursements();
        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=filled_dashboard.xlsx");
        headers.add("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        log.info("Trả về file Excel, kích thước stream: {}", in.available());
        return ResponseEntity.ok()
            .headers(headers)
            .body(new InputStreamResource(in));
    }

}
