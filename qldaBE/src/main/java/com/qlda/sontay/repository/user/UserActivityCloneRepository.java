package com.qlda.sontay.repository.user;


import com.qlda.sontay.domain.user.UserActivityClone;
import org.bson.types.ObjectId;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserActivityCloneRepository extends MongoRepository<UserActivityClone, ObjectId> {

    Page<UserActivityClone> findByFullNameContainingIgnoreCaseOrActionContainingIgnoreCase(String fullName, String action, Pageable pageable);

}
