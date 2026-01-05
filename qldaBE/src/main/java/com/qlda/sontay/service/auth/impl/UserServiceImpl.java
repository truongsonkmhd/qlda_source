package com.qlda.sontay.service.auth.impl;

import com.qlda.sontay.common.UserStatus;
import com.qlda.sontay.domain.auth.Role;
import com.qlda.sontay.domain.user.User;
import com.qlda.sontay.dto.UserDTO;
import com.qlda.sontay.exception.DuplicateResourceException;
import com.qlda.sontay.exception.ResourceNotFoundException;
import com.qlda.sontay.mapper.role.RoleDTOMapper;
import com.qlda.sontay.mapper.user.UserDTOMapper;
import com.qlda.sontay.mapper.user.UserResponseDTOMapper;
import com.qlda.sontay.repository.auth.RoleRepository;
import com.qlda.sontay.repository.auth.UserRepository;
import com.qlda.sontay.service.auth.UserService;
import com.qlda.sontay.dto.auth.request.UserPasswordRequest;
import com.qlda.sontay.dto.auth.request.UserRequest;
import com.qlda.sontay.dto.auth.request.UserUpdateRequest;
import com.qlda.sontay.dto.auth.response.UserPageResponse;
import com.qlda.sontay.dto.auth.response.UserResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.types.ObjectId;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@Slf4j(topic = "USER-SERVICE")
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;

    private final RoleRepository roleRepository;

    private final PasswordEncoder passwordEncoder;

    private final UserResponseDTOMapper userResponseDTOMapper;

    private final RoleDTOMapper roleDTOMapper;

    private final UserDTOMapper userDTOMapper;

    private static final Pattern SORT_PATTERN = Pattern.compile("(\\w+?)(:)(asc|desc)", Pattern.CASE_INSENSITIVE);

    @Override
    public UserPageResponse getAllUsersWithSortBy(String sortBy, int pageNo, int pageSize, String search) {
        log.info("Fetching users with sortBy: {}, pageNo: {}, pageSize: {}, search: {}", sortBy, pageNo, pageSize, search);

        int adjustedPageNo = Math.max(pageNo, 0);

        List<Sort.Order> sorts = parseSortParameters(sortBy != null ? List.of(sortBy) : Collections.emptyList());

        Pageable pageable = PageRequest.of(adjustedPageNo, pageSize, Sort.by(sorts));

        Page<User> users;
        if (StringUtils.hasText(search)) {
            users = userRepository.findByFullNameContainingIgnoreCaseOrEmailContainingIgnoreCase(search, search, pageable);
        } else {
            users = userRepository.findAll(pageable);
        }

        return getUserPageResponse(adjustedPageNo, pageSize, users);
    }

    private List<Sort.Order> parseSortParameters(List<String> sortParams) {
        List<Sort.Order> orders = new ArrayList<>();

        if (sortParams.isEmpty()) {
            orders.add(new Sort.Order(Sort.Direction.ASC, "id"));
            return orders;
        }

        for (String sortBy : sortParams) {
            if (!StringUtils.hasLength(sortBy)) {
                continue;
            }

            Matcher matcher = SORT_PATTERN.matcher(sortBy);
            if (matcher.matches()) {
                String field = matcher.group(1);
                String direction = matcher.group(3);
                Sort.Order order = new Sort.Order(
                    direction.equalsIgnoreCase("asc") ? Sort.Direction.ASC : Sort.Direction.DESC,
                    field
                );
                orders.add(order);
            } else {
                log.warn("Invalid sort parameter: {}. Skipping.", sortBy);
            }
        }

        // Ensure at least one valid sort order (fallback to default if none valid)
        if (orders.isEmpty()) {
            orders.add(new Sort.Order(Sort.Direction.ASC, "id"));
        }

        return orders;
    }
    @Override
    public UserPageResponse getAllUsersWithSortByMultipleColumns(int pageNo, int pageSize, List<String> sorts, String search) {
        log.info("Fetching users with sorts: {}, pageNo: {}, pageSize: {}, search: {}", sorts, pageNo, pageSize, search);

        int adjustedPageNo = Math.max(pageNo - 1, 0);

        List<Sort.Order> orders = parseSortParameters(sorts != null ? sorts : Collections.emptyList());

        Pageable pageable = PageRequest.of(adjustedPageNo, pageSize, Sort.by(orders));

        Page<User> users;
        if (StringUtils.hasText(search)) {
            log.debug("Applying search filter: {}", search);
            users = userRepository.findByFullNameContainingIgnoreCaseOrEmailContainingIgnoreCase(search, search, pageable);
        } else {
            users = userRepository.findAll(pageable);
        }

        if (users.isEmpty() && adjustedPageNo > 0) {
            log.debug("No results found for page {}, falling back to page 0", adjustedPageNo);
            pageable = PageRequest.of(0, pageSize, Sort.by(orders));
            users = StringUtils.hasText(search)
                ? userRepository.findByFullNameContainingIgnoreCaseOrEmailContainingIgnoreCase(search, search, pageable)
                : userRepository.findAll(pageable);
        }

        return getUserPageResponse(adjustedPageNo, pageSize, users);
    }
    /**
     * Convert UserEntities to user
     *
     * @param page
     * @param pageSize
     * @param userEntities
     * @return
     */
    private UserPageResponse getUserPageResponse(int page, int pageSize, Page<User> userEntities) {
        log.info("Convert User Entity Page");

        List<UserResponse> userList = userEntities.stream().map(entity -> UserResponse.builder()
            .id(entity.getId().toHexString())
            .gender(entity.getGender())
            .birthday(entity.getBirthday())
            .username(entity.getUsername())
            .fullName(entity.getFullName())
            .gender(entity.getGender())
            .phone(entity.getPhone())
            .status(entity.getStatus())
            .email(entity.getEmail())
            .role(roleDTOMapper.toDto(entity.getRole()))
            .build()
        ).toList();
        return UserPageResponse.builder()
            .users(userList)
            .pageNumber(page)
            .pageSize(pageSize)
            .totalPages(userEntities.getTotalPages())
            .totalElements(userEntities.getTotalElements())
            .build()
            ;
    }

    @Override
    public UserResponse findById(ObjectId id) {
        return userResponseDTOMapper.toDto(getUserEntity(id));
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public UserResponse saveUser(UserRequest req) {
        Role role = roleRepository.findById(req.getRoleId())
            .orElseThrow(() -> new RuntimeException("Role not found"));

        if (userRepository.existsByUsernameIgnoreCase(req.getUsername())) {
            throw new DuplicateResourceException("Tên đăng nhập đã tồn tại: " + req.getUsername());
        }

//        if (StringUtils.hasText(req.getEmail()) && userRepository.existsByEmailIgnoreCase(req.getEmail())) {
//            throw new DuplicateResourceException("Email đã tồn tại:" + req.getEmail());
//        }
//
//        if (StringUtils.hasText(req.getPhone()) && userRepository.existsByPhone(req.getPhone())) {
//            throw new DuplicateResourceException("Số điện thoại đã tồn tại:  " + req.getPhone());
//        }
        User user = User.builder()
            .gender(req.getGender())
            .birthday(req.getBirthday())
            .fullName(req.getFullName())
            .email(req.getEmail())
            .phone(req.getPhone())
            .username(req.getUsername())
            .password(passwordEncoder.encode(req.getPassword()))
            .status(UserStatus.ACTIVE)
            .isFistLogin(true)
            .isDeleted(false)
            .role(role)
            .build();

        userRepository.save(user);

        log.info("User has added successfully, userId={}", user.getId());

        return userResponseDTOMapper.toDto(user);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public UserResponse update(ObjectId userId, UserUpdateRequest req) {
        User user = getUserEntity(userId);

        if (req.getRoleId() != null) {
            Role role = roleRepository.findById(req.getRoleId())
                .orElseThrow(() -> new RuntimeException("Role not found"));
            user.setRole(role);
        }
        if (req.getFullName() != null) user.setFullName(req.getFullName());
        if (req.getEmail() != null) user.setEmail(req.getEmail());
        if (req.getPhone() != null) user.setPhone(req.getPhone());
        if (req.getGender() != null) user.setGender(req.getGender());
        if (req.getBirthday() != null) user.setBirthday(req.getBirthday());
        if (req.getStatus() != null) user.setStatus(req.getStatus());

        if (req.getUsername() != null) user.setUsername(req.getUsername());

        User updatedUser = userRepository.save(user);

        log.info("✅ Updated user successfully, userId={}", updatedUser.getId());

        return userResponseDTOMapper.toDto(updatedUser);
    }


    @Override
    @Transactional(rollbackFor = Exception.class)
    public ObjectId changePassword(UserPasswordRequest req ,Boolean isResetPassword) {
        log.info("Changing password for user: {}", req);

        User user = getUserEntity(req.getId());

        if (!req.getPassword().equals(req.getConfirmPassword())) {
            throw new RuntimeException("Passwords do not match");
        }

        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setIsFistLogin(isResetPassword);
        userRepository.save(user);

        log.info("Password changed successfully for user: {}", user.getId());
        return user.getId();
    }


    @Override
    public ObjectId delete(ObjectId id) {
        log.info("Deleting user: {}", id);


        User user = getUserEntity(id);
        user.setStatus(UserStatus.INACTIVE);
        userRepository.save(user);
        log.info("Deleted user: {}", user);
        return id;
    }

    @Override
    public List<UserDTO> getAll() {
        List<User> users = userRepository.findAll();
        if (users.isEmpty()) {
            return Collections.emptyList();
        }
        return userDTOMapper.toDto(users);
    }

    private User getUserEntity(ObjectId id) {
        return userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

}
