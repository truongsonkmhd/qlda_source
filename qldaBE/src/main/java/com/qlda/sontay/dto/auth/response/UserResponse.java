package com.qlda.sontay.dto.auth.response;


import com.qlda.sontay.common.Gender;
import com.qlda.sontay.common.UserStatus;
import com.qlda.sontay.dto.auth.RoleDTO;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.io.Serializable;
import java.util.Date;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class UserResponse implements Serializable {
    String id;
    Gender gender;
    Date birthday;
    String username;
    String email;
    String phone;
    UserStatus status;
    Boolean isFistLogin;
    String fullName;
    RoleDTO role;
}
