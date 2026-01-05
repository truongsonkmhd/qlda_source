package com.qlda.sontay.web.rest.controller;

import com.qlda.sontay.dto.common.IResponseMessage;
import com.qlda.sontay.dto.common.SuccessResponseMessage;
import com.qlda.sontay.dto.disbusement.BaseDisbursementPlanDTO;
import com.qlda.sontay.service.disbursement.DisbursementPlanOnlyProjectService;
import com.qlda.sontay.service.disbursement.DisbursementPlanService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.types.ObjectId;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/disbursement-plan-for-projects")
@Slf4j(topic = "DISBURSEMENT-PLAN-FOR-PROJECTS-CONTROLLER")
@Tag(name = "disbursement_plan_for_projects Controller")
@RequiredArgsConstructor
public class DisbursementPlanOnlyProjectController {

    private final DisbursementPlanOnlyProjectService disbursementPlanOnlyProjectService;

    @PostMapping("/add")
    ResponseEntity<IResponseMessage> create( @RequestBody BaseDisbursementPlanDTO request) {
        return ResponseEntity.ok().body(SuccessResponseMessage.CreatedSuccess(disbursementPlanOnlyProjectService.create(request)));
    }

    @GetMapping("/get-all")
    ResponseEntity<IResponseMessage> getAll() {
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(disbursementPlanOnlyProjectService.findAll()));
    }

    @GetMapping("/get-disbursement/{disbursementPlanOnlyProjectId}")
    ResponseEntity<IResponseMessage> getProjectById( @PathVariable ObjectId disbursementPlanOnlyProjectId) {
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(disbursementPlanOnlyProjectService.findById(disbursementPlanOnlyProjectId)));
    }

    @DeleteMapping("/delete/{disbursementPlanOnlyProjectId}")
    ResponseEntity<IResponseMessage> delete( @PathVariable ObjectId disbursementPlanOnlyProjectId) {
        return ResponseEntity.ok().body(
            SuccessResponseMessage.DeletedSuccess(disbursementPlanOnlyProjectService.deleteById(disbursementPlanOnlyProjectId))
        );
    }

}
