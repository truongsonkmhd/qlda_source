package com.qlda.sontay.repository.mail;

import com.qlda.sontay.domain.mail.MailBatch;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface MailBatchRepository extends MongoRepository<MailBatch, ObjectId> {
}

