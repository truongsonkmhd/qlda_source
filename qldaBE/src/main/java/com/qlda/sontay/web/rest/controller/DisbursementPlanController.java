package com.qlda.sontay.web.rest.controller;

import com.qlda.sontay.dto.common.IResponseMessage;
import com.qlda.sontay.dto.common.SuccessResponseMessage;
import com.qlda.sontay.dto.disbusement.BaseDisbursementPlanDTO;
import com.qlda.sontay.service.disbursement.DisbursementPlanService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.types.ObjectId;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/disbursement-plans-general")
@Slf4j(topic = "DISBURSEMENT-PLANS-CONTROLLER")
@Tag(name = "disbursement_plans Controller")
@RequiredArgsConstructor
public class DisbursementPlanController {

    private final DisbursementPlanService disbursementPlanService;

    @PostMapping("/add")
    ResponseEntity<IResponseMessage> create( @RequestBody BaseDisbursementPlanDTO request) {
        return ResponseEntity.ok().body(SuccessResponseMessage.CreatedSuccess(disbursementPlanService.create(request)));
    }

    @GetMapping("/get-all")
    ResponseEntity<IResponseMessage> getAll() {
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(disbursementPlanService.findAll()));
    }

    @GetMapping("/get-disbursement-plan-by-id/{disbursementPlansId}")
    ResponseEntity<IResponseMessage> getProjectById( @PathVariable ObjectId disbursementPlansId) {
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(disbursementPlanService.findById(disbursementPlansId)));
    }

    @DeleteMapping("/delete/{disbursementPlanId}")
    ResponseEntity<IResponseMessage> delete( @PathVariable ObjectId disbursementPlanId) {
        return ResponseEntity.ok().body(
            SuccessResponseMessage.DeletedSuccess(disbursementPlanService.deleteById(disbursementPlanId))
        );
    }

}
