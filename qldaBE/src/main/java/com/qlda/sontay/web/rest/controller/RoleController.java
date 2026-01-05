package com.qlda.sontay.web.rest.controller;


import com.qlda.sontay.dto.auth.RoleDTO;
import com.qlda.sontay.service.auth.RoleService;
import com.qlda.sontay.dto.common.IResponseMessage;
import com.qlda.sontay.dto.common.SuccessResponseMessage;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/roles")
@Slf4j(topic = "ROLE-CONTROLLER")
@Tag(name = "role Controller")
@RequiredArgsConstructor
public class RoleController {

    private final RoleService roleService;

    @PostMapping("/add")
    ResponseEntity<IResponseMessage> create(@Valid @RequestBody RoleDTO request){
        return ResponseEntity.ok().body(SuccessResponseMessage.CreatedSuccess(roleService.create(request)));
    }

    @GetMapping
    ResponseEntity<IResponseMessage> getAll(){
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(roleService.getAll()));
    }

    @DeleteMapping("/{roleId}")
    ResponseEntity<IResponseMessage> delete(@Valid @PathVariable String roleId) {
        return ResponseEntity.ok().body(
                SuccessResponseMessage.DeletedSuccess(roleService.delete(roleId))
        );
    }
}
