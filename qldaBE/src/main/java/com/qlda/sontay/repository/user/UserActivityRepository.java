package com.qlda.sontay.repository.user;

import com.qlda.sontay.domain.user.UserActivity;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserActivityRepository extends MongoRepository<UserActivity, ObjectId> {
}
