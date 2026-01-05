package com.qlda.sontay.dto;

import com.qlda.sontay.common.Gender;
import com.qlda.sontay.common.UserStatus;
import lombok.*;

import java.util.Date;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserDTO {
    private String id;
    private String fullName;
    private String username;
    private String email;
    private String phone;
    private Gender gender;
    private Date birthday;
    private UserStatus status;

    private String roleId;
    private String roleName;
    private String roleCode;
}
