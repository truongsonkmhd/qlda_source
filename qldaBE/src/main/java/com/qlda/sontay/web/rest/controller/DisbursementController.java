package com.qlda.sontay.web.rest.controller;

import com.qlda.sontay.dto.common.IResponseMessage;
import com.qlda.sontay.dto.common.SuccessResponseMessage;
import com.qlda.sontay.dto.disbusement.DisbursementDTO;
import com.qlda.sontay.dto.project.ProjectDTO;
import com.qlda.sontay.service.disbursement.DisbursementService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.types.ObjectId;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/disbursements")
@Slf4j(topic = "DISBURSEMENT-CONTROLLER")
@Tag(name = "disbursement Controller")
@RequiredArgsConstructor
public class DisbursementController {

    private final DisbursementService disbursementService;

    @PostMapping("/add")
    ResponseEntity<IResponseMessage> create( @RequestBody DisbursementDTO request) {
        return ResponseEntity.ok().body(SuccessResponseMessage.CreatedSuccess(disbursementService.create(request)));
    }

    @GetMapping("/get-all")
    ResponseEntity<IResponseMessage> getAll() {
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(disbursementService.findAll()));
    }

    @GetMapping("/get-disbursement-by-id/{disbursementId}")
    ResponseEntity<IResponseMessage> getProjectById(@PathVariable ObjectId disbursementId) {
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(disbursementService.findById(disbursementId)));
    }

    @DeleteMapping("/delete/{disbursementId}")
    ResponseEntity<IResponseMessage> delete( @PathVariable ObjectId disbursementId) {
        return ResponseEntity.ok().body(
            SuccessResponseMessage.DeletedSuccess(disbursementService.deleteById(disbursementId))
        );
    }

}
