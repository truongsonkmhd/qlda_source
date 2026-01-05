package com.qlda.sontay.domain.mail;

import com.qlda.sontay.domain.base.BaseEntity;
import lombok.*;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.Date;
import java.util.List;

@EqualsAndHashCode(callSuper = true)
@Document(collection = "mail_batches")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MailBatch extends BaseEntity {
    private String subject;
    private String content;
    private List<String> recipients; // danh sách người nhận

    private boolean sent;
    private int retryCount;

    private Date sentAt;
}
