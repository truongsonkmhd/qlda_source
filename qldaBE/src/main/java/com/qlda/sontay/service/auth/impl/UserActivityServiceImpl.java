package com.qlda.sontay.service.auth.impl;

import com.qlda.sontay.domain.user.UserActivity;
import com.qlda.sontay.domain.user.UserActivityClone;
import com.qlda.sontay.dto.UserActivityDTO;
import com.qlda.sontay.mapper.user.UserActivityMapper;
import com.qlda.sontay.repository.user.UserActivityCloneRepository;
import com.qlda.sontay.repository.user.UserActivityRepository;
import com.qlda.sontay.service.auth.UserActivityService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.List;
import java.util.concurrent.CompletableFuture;

import static org.springframework.data.domain.Sort.Direction.ASC;
import static org.springframework.data.domain.Sort.by;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserActivityServiceImpl implements UserActivityService {

    private final UserActivityRepository userActivityRepository;

    private final UserActivityMapper userActivityMapper;

    private final UserActivityCloneRepository cloneRepository;

    private final MongoTemplate mongoTemplate;

    private static final int MAX_RECORDS = 10;

    // mục đích làm như này để giảm tải việc load nhiều bảng ghi cùng lúc
    @Override
    public void logActivityAsync(String fullName, String action, String path, String method) {
        CompletableFuture.runAsync(() -> {
            try {
                Date now = new Date();

                UserActivity activity = UserActivity.builder()
                    .fullName(fullName)
                    .action(action)
                    .path(path)
                    .method(method)
                    .createdAt(now)
                    .build();

                userActivityRepository.save(activity);

                UserActivityClone clone = UserActivityClone.builder()
                    .fullName(activity.getFullName())
                    .action(activity.getAction())
                    .path(activity.getPath())
                    .method(activity.getMethod())
                    .createdAt(now)
                    .build();
                cloneRepository.save(clone);

                long total = mongoTemplate.count(new Query(), UserActivity.class);

                if (total > MAX_RECORDS) {
                    int toDeleteCount = (int) (total - MAX_RECORDS);

                    var query = new Query()
                        .with(by(ASC, "createdAt"))
                        .limit(toDeleteCount);

                    List<UserActivity> oldRecords = mongoTemplate.find(query, UserActivity.class);

                    if (!oldRecords.isEmpty()) {
                        List<ObjectId> idsToDelete = oldRecords.stream()
                            .map(UserActivity::getId)
                            .toList();

                        var deleteQuery = new Query(Criteria.where("_id").in(idsToDelete));
                        mongoTemplate.remove(deleteQuery, UserActivity.class);

                        log.info("Đã xóa {} bản ghi cũ trong UserActivity", oldRecords.size());
                    }
                }

            } catch (Exception e) {
                System.err.println("Lỗi khi ghi log hoạt động: " + e.getMessage());
            }
        });
    }


    @Override
    public List<UserActivityDTO> getUserActivity() {
       return userActivityMapper.toDto(userActivityRepository.findAll());
    }

}
