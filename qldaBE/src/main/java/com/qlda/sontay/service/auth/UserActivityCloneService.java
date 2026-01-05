package com.qlda.sontay.service.auth;

import com.qlda.sontay.dto.UserPageHistoryResponse;

public interface UserActivityCloneService {
    UserPageHistoryResponse getAllHistoryWithSortBy(String sortBy, int pageNo, int pageSize, String search);
}
