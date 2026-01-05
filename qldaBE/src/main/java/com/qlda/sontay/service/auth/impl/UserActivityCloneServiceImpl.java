package com.qlda.sontay.service.auth.impl;

import com.qlda.sontay.domain.user.UserActivityClone;
import com.qlda.sontay.dto.UserActivityCloneDTO;
import com.qlda.sontay.dto.UserPageHistoryResponse;
import com.qlda.sontay.mapper.user.UserActivityCloneMapper;
import com.qlda.sontay.repository.user.UserActivityCloneRepository;
import com.qlda.sontay.service.auth.UserActivityCloneService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@Slf4j
@RequiredArgsConstructor
public class UserActivityCloneServiceImpl implements UserActivityCloneService {

    private final UserActivityCloneRepository cloneRepository;

    private final UserActivityCloneMapper userActivityCloneMapper;

    private static final Pattern SORT_PATTERN = Pattern.compile("(\\w+?)(:)(asc|desc)", Pattern.CASE_INSENSITIVE);


    @Override
    public UserPageHistoryResponse getAllHistoryWithSortBy(String sortBy, int pageNo, int pageSize, String search) {
        log.info("Fetching AllHistory with sortBy: {}, pageNo: {}, pageSize: {}, search: {}", sortBy, pageNo, pageSize, search);

        int adjustedPageNo = Math.max(pageNo - 1, 0);

        // Parse sort params (e.g. "createdAt:desc")
        List<Sort.Order> sorts = parseSortParameters(
            sortBy != null ? List.of(sortBy) : Collections.emptyList()
        );
        Pageable pageable = PageRequest.of(adjustedPageNo, pageSize, Sort.by(sorts));

        Page<UserActivityClone> pageEntity;

        // Nếu có tìm kiếm theo fullName hoặc action
        if (StringUtils.hasText(search)) {
            log.debug("Applying search filter for keyword: {}", search);
            pageEntity = cloneRepository.findByFullNameContainingIgnoreCaseOrActionContainingIgnoreCase(search, search, pageable);
        } else {
            pageEntity = cloneRepository.findAll(pageable);
        }

        // Nếu không có dữ liệu ở page hiện tại → fallback về page 0
        if (pageEntity.isEmpty() && adjustedPageNo > 0) {
            pageable = PageRequest.of(0, pageSize, Sort.by(sorts));
            pageEntity = StringUtils.hasText(search)
                    ? cloneRepository.findByFullNameContainingIgnoreCaseOrActionContainingIgnoreCase(search, search, pageable)
                : cloneRepository.findAll(pageable);
        }

        //  Convert sang DTO
        Page<UserActivityCloneDTO> pageDTO = pageEntity.map(userActivityCloneMapper::toDto);

        //  Gói dữ liệu trả về
        return UserPageHistoryResponse.builder()
            .users(pageDTO.getContent())
            .pageNumber(adjustedPageNo + 1)
            .pageSize(pageSize)
            .totalElements(pageDTO.getTotalElements())
            .totalPages(pageDTO.getTotalPages())
            .build();
    }

    private List<Sort.Order> parseSortParameters(List<String> sortParams) {
        List<Sort.Order> orders = new ArrayList<>();

        if (sortParams.isEmpty()) {
            orders.add(new Sort.Order(Sort.Direction.DESC, "createdAt"));
            return orders;
        }

        for (String sortBy : sortParams) {
            if (!StringUtils.hasLength(sortBy)) continue;

            Matcher matcher = SORT_PATTERN.matcher(sortBy);
            if (matcher.matches()) {
                String field = matcher.group(1);
                String direction = matcher.group(3);
                orders.add(new Sort.Order(
                    direction.equalsIgnoreCase("asc") ? Sort.Direction.ASC : Sort.Direction.DESC,
                    field
                ));
            } else {
                log.warn("Invalid sort parameter: {}. Skipping.", sortBy);
            }
        }

        if (orders.isEmpty()) {
            orders.add(new Sort.Order(Sort.Direction.DESC, "createdAt"));
        }

        return orders;
    }


}
