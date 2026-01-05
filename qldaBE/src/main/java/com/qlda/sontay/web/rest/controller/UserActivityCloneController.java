package com.qlda.sontay.web.rest.controller;

import com.qlda.sontay.dto.common.IResponseMessage;
import com.qlda.sontay.dto.common.SuccessResponseMessage;
import com.qlda.sontay.service.auth.UserActivityCloneService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/user-activities-clone")
@Slf4j(topic = "USER-ACTIVITIES-CONTROLLER")
@Tag(name = "user activities Controller")
@RequiredArgsConstructor
public class UserActivityCloneController {

    private final UserActivityCloneService userActivityCloneService;

    @Operation(summary = "Get User Sorted", description = "API retrieve user sorted ")
    @GetMapping("/List")
    ResponseEntity<IResponseMessage> getAllUsersWithSortBy(@RequestParam(required = false) String sortBy,
                                                           @RequestParam(defaultValue = "1", required = false) int pageNo,
                                                           @RequestParam(defaultValue = "10") int pageSize ,
                                                           @RequestParam(required = false) String search) {
            var listAllUsersWithSortBy = userActivityCloneService.getAllHistoryWithSortBy(sortBy, pageNo, pageSize,search);
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(listAllUsersWithSortBy));
    }
}
