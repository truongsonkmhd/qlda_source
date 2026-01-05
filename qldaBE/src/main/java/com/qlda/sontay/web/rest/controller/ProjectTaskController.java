package com.qlda.sontay.web.rest.controller;


import com.qlda.sontay.common.Priority;
import com.qlda.sontay.common.TaskStatus;
import com.qlda.sontay.domain.embedded_model.DiscussTask;
import com.qlda.sontay.domain.embedded_model.UserTaskActivity;
import com.qlda.sontay.dto.common.IResponseMessage;
import com.qlda.sontay.dto.common.SuccessResponseMessage;
import com.qlda.sontay.dto.mail.MailContent;
import com.qlda.sontay.dto.mail.MailDto;
import com.qlda.sontay.dto.project.ProjectTaskDTO;
import com.qlda.sontay.dto.project.TaskCountDTO;
import com.qlda.sontay.service.project.ProjectTaskService;
import com.qlda.sontay.utils.MailUtil;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.types.ObjectId;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import static com.qlda.sontay.utils.ApiPaths.*;

@RestController
@RequestMapping(BASE_PROJECT_TASK)
@Slf4j(topic = "TASK-CONTROLLER")
@Tag(name = "task Controller")
@RequiredArgsConstructor
public class ProjectTaskController {

    private final ProjectTaskService projectTaskService;
    private final MailUtil mailUtil;
    private final MailContent mailContents;

    @PostMapping(ADD)
    public ResponseEntity<IResponseMessage> create(@RequestBody ProjectTaskDTO request, HttpServletRequest req) {
        ProjectTaskDTO projectTaskDTO = projectTaskService.create(request);
        List<String> emails = new ArrayList<>();
        // nếu sau này bắt buộc chọn ít nhất 1 thành viên thì bỏ
        if (!projectTaskDTO.getAssignUsers().isEmpty()) {
            projectTaskDTO.getAssignUsers().forEach(member -> {
                emails.add(member.getEmail());
            });
        }

        String mailSubject = "Nhiệm vụ [" + projectTaskDTO.getName() + "]: đã được giao cho bạn";

        String mailContent = mailContents.createMailContent(projectTaskDTO, req);
        MailDto mailDto = new MailDto();
        mailDto.setContent(mailContent);
        mailDto.setSubject(mailSubject);
        mailDto.setEmails(emails);
        mailUtil.sendMail(mailDto);

        return ResponseEntity.ok().body(SuccessResponseMessage.CreatedSuccess(projectTaskDTO));
    }

    @GetMapping(GET_ALL)
    public ResponseEntity<IResponseMessage> getAll(Pageable pageable, @RequestParam(required = false) String filter,
                                                   @RequestParam(required = false) String username) {
        Page<ProjectTaskDTO> tasks = projectTaskService.getAllTasksWithPhaseAndProjectPaginated(pageable, filter, username);
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(tasks));
    }

    @GetMapping(GET_BY_ID)
    public ResponseEntity<IResponseMessage> getProjectById(@PathVariable ObjectId id) {
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(projectTaskService.findById(id)));
    }

    @PutMapping(UPDATE)
    public ResponseEntity<IResponseMessage> update(@PathVariable ObjectId id, @RequestBody ProjectTaskDTO request, HttpServletRequest req) {
        ProjectTaskDTO projectTaskDTO = projectTaskService.update(id, request);
        List<String> emails = new ArrayList<>();
        // nếu sau này bắt buộc chọn ít nhất 1 thành viên thì bỏ
        if (!projectTaskDTO.getAssignUsers().isEmpty()) {
            projectTaskDTO.getAssignUsers().forEach(member -> {
                emails.add(member.getEmail());
            });
        }
        String mailSubject = "Nhiệm vụ [" + projectTaskDTO.getName() + "]: của bạn đã được cập nhật.";

        String mailContent = mailContents.createMailContent(projectTaskDTO, req, req.getRemoteUser());
        MailDto mailDto = new MailDto();
        mailDto.setContent(mailContent);
        mailDto.setSubject(mailSubject);
        mailDto.setEmails(emails);
        mailUtil.sendMail(mailDto);
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(projectTaskDTO));
    }

    @DeleteMapping(DELETE)
    public ResponseEntity<IResponseMessage> delete(@PathVariable ObjectId id , @RequestParam(required = false,defaultValue = "") String projectTaskName) {
        return ResponseEntity.ok().body(
            SuccessResponseMessage.DeletedSuccess(projectTaskService.delete(id))
        );
    }

    @GetMapping("/count-tasks")
    ResponseEntity<IResponseMessage> countTasksByStatus() {
        List<TaskCountDTO> result = projectTaskService.countTasksByStatus();
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(result));
    }

    @GetMapping(SEARCH_NORMAL)
    public ResponseEntity<IResponseMessage> searchNormal(@RequestParam(required = false) String keyword, @RequestParam String tab, @RequestParam(required = false) String projectId, Pageable pageable) {
        return ResponseEntity.ok(SuccessResponseMessage.LoadedSuccess(projectTaskService.searchNormal(keyword, tab, projectId, pageable)));
    }

    @PostMapping(SEARCH_ADVANCED)
    public ResponseEntity<IResponseMessage> searchAdvanced(
        @RequestParam(required = false) TaskStatus taskStatus,
        @RequestParam(required = false) Priority priority,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) Date dateFrom,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) Date dateTo,
        @RequestParam(required = false) Double progressMin,
        @RequestParam(required = false) Double progressMax,
        @RequestParam String tab,
        @RequestParam(required = false) String projectId,
        Pageable pageable
    ) {
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(projectTaskService.searchAdvanced(taskStatus, priority, dateFrom, dateTo, progressMin, progressMax, tab, projectId, pageable)));
    }


    // ========== COMMENTS ==========
    @GetMapping("/{taskId}/comments")
    public ResponseEntity<IResponseMessage> getComments(@PathVariable String taskId) {
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(projectTaskService.getComments(new ObjectId(taskId))));
    }

    @PostMapping("/{taskId}/comments")
    public ResponseEntity<IResponseMessage> addComment(@PathVariable String taskId, @RequestBody DiscussTask comment) {
        return ResponseEntity.ok().body(SuccessResponseMessage.CreatedSuccess(projectTaskService.addComment(new ObjectId(taskId), comment)));
    }

    @DeleteMapping("/{taskId}/comments/{commentId}")
    public ResponseEntity<IResponseMessage> deleteComment(@PathVariable String taskId, @PathVariable String commentId) {
        return ResponseEntity.ok().body(
            SuccessResponseMessage.DeletedSuccess(projectTaskService.deleteComment(new ObjectId(taskId), commentId))
        );
    }

    // ========== USER TASK ACTIVITIES ==========
    @GetMapping("/{taskId}/activities")
    public ResponseEntity<IResponseMessage> getActivities(@PathVariable String taskId) {
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(projectTaskService.getUserTaskActivities(taskId)));

    }

    @PostMapping("/{taskId}/activities")
    public ResponseEntity<IResponseMessage> addActivity(@PathVariable String taskId, @RequestBody UserTaskActivity activity) {
        return ResponseEntity.ok().body(SuccessResponseMessage.CreatedSuccess(projectTaskService.addUserTaskActivity(taskId, activity)));

    }

}
