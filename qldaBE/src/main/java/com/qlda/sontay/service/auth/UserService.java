package com.qlda.sontay.service.auth;

import com.qlda.sontay.dto.UserDTO;
import com.qlda.sontay.dto.auth.request.UserPasswordRequest;
import com.qlda.sontay.dto.auth.request.UserRequest;
import com.qlda.sontay.dto.auth.request.UserUpdateRequest;
import com.qlda.sontay.dto.auth.response.UserPageResponse;
import com.qlda.sontay.dto.auth.response.UserResponse;
import org.bson.types.ObjectId;

import java.util.List;

public interface UserService {
    UserPageResponse getAllUsersWithSortBy(String sortBy, int pageNo, int pageSize, String search);

    UserPageResponse getAllUsersWithSortByMultipleColumns(int pageNo, int pageSize, List<String> sorts, String search);

    UserResponse findById(ObjectId id);

    UserResponse saveUser(UserRequest user);

    UserResponse update(ObjectId userId , UserUpdateRequest user);

    ObjectId changePassword(UserPasswordRequest oldPassword , Boolean isResetPassword);

    ObjectId delete(ObjectId id);

    List<UserDTO> getAll();


}
