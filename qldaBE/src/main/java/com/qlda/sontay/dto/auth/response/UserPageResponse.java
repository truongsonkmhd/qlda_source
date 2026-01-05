package com.qlda.sontay.dto.auth.response;

import lombok.Getter;
import lombok.Setter;
import lombok.experimental.SuperBuilder;

import java.io.Serializable;
import java.util.List;

@Setter
@Getter
@SuperBuilder
public class UserPageResponse extends PageResponseAbstract implements Serializable {
    private List<UserResponse> users;
}
