package com.qlda.sontay.web.rest.controller;


import com.qlda.sontay.service.auth.UserService;
import com.qlda.sontay.dto.common.IResponseMessage;
import com.qlda.sontay.dto.common.SuccessResponseMessage;
import com.qlda.sontay.dto.auth.request.UserPasswordRequest;
import com.qlda.sontay.dto.auth.request.UserRequest;
import com.qlda.sontay.dto.auth.request.UserUpdateRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.bson.types.ObjectId;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@Tag(name = "User Controller")
@Slf4j(topic = "USER_CONTROLLER")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class UserController {

    UserService userService;

    @Operation(summary = "Get User Sorted", description = "API retrieve user sorted ")
    @GetMapping("/List")
    ResponseEntity<IResponseMessage> getAllUsersWithSortBy(@RequestParam(required = false) String sortBy,
                                                           @RequestParam(defaultValue = "1", required = false) int pageNo,
                                                           @RequestParam(defaultValue = "10") int pageSize ,
                                                           @RequestParam(required = false) String search) {

        var listAllUsersWithSortBy = userService.getAllUsersWithSortBy(sortBy, pageNo, pageSize,search);
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(listAllUsersWithSortBy));
    }

    @Operation(summary = "Get User Sorted multiple column", description = "API retrieve user sorted multiple column")
    @GetMapping("/List_sort_multiple")
    ResponseEntity<IResponseMessage> getAllUsersWithSortByMultipleColumns(
        @RequestParam(defaultValue = "1") int pageNo,
        @RequestParam(defaultValue = "10") int pageSize,
        @RequestParam(required = false) List<String> sorts,
        @RequestParam(required = false) String search) {
        log.info("Request get all of users with sort by multiple column");
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(userService.getAllUsersWithSortByMultipleColumns( pageNo, pageSize, sorts ,search)));

    }

    @Operation(summary = "Get user detail", description = "API retrieve user detail by ID from database")
    @GetMapping("/{userId}")
    public ResponseEntity<IResponseMessage> getUserDetail(@PathVariable ObjectId userId) {
        log.info("Get user detail by ID: {}", userId);
        var userDetailById = userService.findById(userId);
        return ResponseEntity. ok().body(SuccessResponseMessage.LoadedSuccess(userDetailById));
    }

    @Operation(summary = "Create User", description = "API add new user to database")
    @PostMapping("/add")
    ResponseEntity<IResponseMessage> createUser(@Valid @RequestBody UserRequest request) {
        return ResponseEntity.ok().body(SuccessResponseMessage.CreatedSuccess(userService.saveUser(request)));
    }

    @Operation(summary = "Update User", description = "API update user to database")
    @PutMapping("/upd/{userId}")
    ResponseEntity<IResponseMessage> updateUser(@PathVariable ObjectId userId, @RequestBody UserUpdateRequest request) {
        log.info("Updating user: {}", request);
        return ResponseEntity.ok().body(SuccessResponseMessage.UpdatedSuccess(userService.update(userId,request)));
    }

    @Operation(
            summary = "Deactivate User",
            description = "API deactivate (soft delete) user from database"
    )
    @DeleteMapping("del/{userId}")
    ResponseEntity<IResponseMessage> deleteUser(@PathVariable("userId") ObjectId userId) {
        log.info("Deleting user: {}", userId);
        return ResponseEntity.ok().body(SuccessResponseMessage.UpdatedSuccess(userService.delete(userId)));

    }

    @Operation(summary = "Change Password", description = "API change password user to database")
    @PostMapping("/change-pwd/{isResetPassword}")
    ResponseEntity<IResponseMessage> changePassword(@RequestBody UserPasswordRequest request , @PathVariable Boolean isResetPassword) {
        log.info("Changing password for user: {}", request);
        return ResponseEntity. ok().body(SuccessResponseMessage.LoadedSuccess(userService.changePassword(request,isResetPassword)));
    }

    @GetMapping("")
    ResponseEntity<IResponseMessage> getAll() {
        var listAllUsers = userService.getAll();
        return ResponseEntity.ok().body(SuccessResponseMessage.LoadedSuccess(listAllUsers));
    }

}
