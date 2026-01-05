package com.qlda.sontay.web.rest.controller;


import com.qlda.sontay.service.project.ProjectPhaseCategoryService;
import com.qlda.sontay.dto.project.ProjectPhaseDTO;
import com.qlda.sontay.dto.common.IResponseMessage;
import com.qlda.sontay.dto.common.SuccessResponseMessage;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.types.ObjectId;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import static com.qlda.sontay.utils.ApiPaths.*;

@RestController
@RequestMapping(BASE_PHASE_CATEGORY)
@Slf4j(topic = "PHASE-CATEGORY-CONTROLLER")
@Tag(name = "phase category Controller")
@RequiredArgsConstructor
public class ProjectPhaseCategoryController {

    private final ProjectPhaseCategoryService projectPhaseServiceCategory;

    @PostMapping(ADD)
    ResponseEntity<IResponseMessage> create( @RequestBody ProjectPhaseDTO request) {
        return ResponseEntity.ok().body(SuccessResponseMessage.CreatedSuccess(projectPhaseServiceCategory.create(request)));
    }

    @GetMapping(GET_ALL)
    ResponseEntity<IResponseMessage> getAll() {
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(projectPhaseServiceCategory.findAll()));
    }

    @GetMapping(GET_BY_ID)
    ResponseEntity<IResponseMessage> getProjectById(@PathVariable ObjectId id) {
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(projectPhaseServiceCategory.findById(id)));
    }

    @PutMapping(UPDATE)
    ResponseEntity<IResponseMessage> update(@RequestBody ProjectPhaseDTO request, @PathVariable ObjectId id) {
        return ResponseEntity.ok().body(
            SuccessResponseMessage.UpdatedSuccess(projectPhaseServiceCategory.update(id, request))
        );
    }

    @DeleteMapping(DELETE)
    ResponseEntity<IResponseMessage> delete( @PathVariable ObjectId id) {
        return ResponseEntity.ok().body(
            SuccessResponseMessage.DeletedSuccess(projectPhaseServiceCategory.delete(id))
        );
    }
}
