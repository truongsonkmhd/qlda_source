package com.qlda.sontay.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.qlda.sontay.common.UserAction;
import com.qlda.sontay.domain.user.User;
import com.qlda.sontay.exception.payload.DataNotFoundException;
import com.qlda.sontay.repository.auth.UserRepository;
import com.qlda.sontay.security.SecurityUtils;
import com.qlda.sontay.service.auth.UserActivityService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Component;
import org.springframework.util.AntPathMatcher;
import org.springframework.web.servlet.HandlerInterceptor;

import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Slf4j
@Component
@RequiredArgsConstructor
public class ActivityInterceptor implements HandlerInterceptor {

    private final UserActivityService activityService;
    private final UserRepository userRepository;
    private final AntPathMatcher pathMatcher = new AntPathMatcher();

    private final ObjectMapper mapper = new ObjectMapper();

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        try {
            //  1. Lấy user hiện tại
            User currentUser = userRepository.findByUserName(
                SecurityUtils.getCurrentUserLogin()
                    .orElseThrow(() -> new DataNotFoundException("Tên người dùng không tồn tại!"))
            ).orElseThrow(() -> new DataNotFoundException("Người dùng không tồn tại!"));

            //  2. Lấy thông tin request
            String path = request.getRequestURI();
            String method = request.getMethod();
            String nameValue = extractDynamicFieldFromBody(request , path);

            //  3. Tìm hành động tương ứng
            resolveAction(path).ifPresent(action ->
                activityService.logActivityAsync(
                    currentUser.getFullName(),
                    action + (nameValue != null ? " - " + nameValue : ""),
                    path,
                    method
                )
            );

        } catch (Exception e) {
            log.warn(" ActivityInterceptor error: {}", e.getMessage());
        }
        return true;
    }

    /**
     * Tìm hành động dựa theo path (dùng enum UserAction)
     */
    private Optional<String> resolveAction(String path) {
        for (UserAction action : UserAction.values()) {
            if (pathMatcher.match(action.getPath(), path)) {
                return Optional.of(action.getAction());
            }
        }
        return Optional.empty();
    }

    /**
     * Đọc tên đối tượng (name) từ body JSON nếu có
     */
    private String extractDynamicFieldFromBody(HttpServletRequest request, String path) {
        try {
            String body;
            if (request instanceof CachedBodyHttpServletRequest cachedRequest) {
                body = cachedRequest.getCachedBody();
            } else {
                body = new String(request.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            }

            if ((body == null || body.isBlank()) && request.getParameterMap().isEmpty()) return null;

            Map<String, Object> map = new HashMap<>();
            if(body != null && !body.isBlank())
                map = mapper.readValue(body, Map.class);

            // Xác định key cần lấy dựa vào path
            String fieldKey = resolveFieldKeyByPath(path,request.getMethod());

            Object value = map.get(fieldKey);

            if (value == null) {
                value = request.getParameter(fieldKey);
                if(value == null) return null;
            }

            if (value instanceof Map subMap && subMap.containsKey("name")) {
                return subMap.get("name").toString();
            }

            return value.toString();

        } catch (Exception e) {
            log.debug("Không thể đọc body để lấy tên theo path: {}", e.getMessage());
        }
        return null;
    }

    private String resolveFieldKeyByPath(String path, String httpMethod) {
        System.out.println("SNNNMM" + path);

        if (path.contains("/projects/delete") && HttpMethod.DELETE.name().equals(httpMethod)) return "projectName";
        if (path.contains("/project-tasks/delete") && HttpMethod.DELETE.name().equals(httpMethod)) return "projectTaskName";
        return "name";
    }


}
