package com.qlda.sontay.dto;

import com.qlda.sontay.dto.auth.response.PageResponseAbstract;
import lombok.Getter;
import lombok.Setter;
import lombok.experimental.SuperBuilder;

import java.io.Serializable;
import java.util.List;
@Getter
@Setter
@SuperBuilder
public class UserPageHistoryResponse extends PageResponseAbstract implements Serializable  {
    private List<UserActivityCloneDTO> users;
}
