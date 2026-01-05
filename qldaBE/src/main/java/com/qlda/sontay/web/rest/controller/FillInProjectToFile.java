package com.qlda.sontay.web.rest.controller;

import com.qlda.sontay.dto.common.IResponseMessage;
import lombok.extern.slf4j.Slf4j;
import org.bson.types.ObjectId;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/projects/template-support-project")
@Slf4j
public class FillInProjectToFile {

    /**
    * {@code GET /template-support-project/:id} : get "id" templateSupportProject
    *
    * @param id the id of the templateSupportProjectDto to retrieve
    * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the templateSupportDocumentDto, or with status {@code 404 (Not Found)}
    */
//    @GetMapping("{id}")
//    public ResponseEntity<IResponseMessage> getTemplateSupportProject(@PathVariable("id") ObjectId id){
//        log.debug("REST request to get TemplateSupportProject: {}", id);
//        return ResponseEntity.ok().body();
//    }


}
