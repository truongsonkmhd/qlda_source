package com.qlda.sontay.utils;

import com.qlda.sontay.domain.mail.MailBatch;
import com.qlda.sontay.dto.mail.MailDto;
import com.qlda.sontay.repository.mail.MailBatchRepository;
import jakarta.mail.MessagingException;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.experimental.NonFinal;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpMethod;
import org.springframework.mail.MailException;
import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Retryable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
@Component
public class MailUtil {

    CallApiUtil callApiUtil;
    MailBatchRepository mailBatchRepository;

    @NonFinal
    @Value("${mail-service.base-url}")
    String MAIL_SERVICE_BASE_URL;

    private final String SEND = "/api/email/send";

    @Async
    public void sendMail(MailDto mailDto){
        try{
            String url = MAIL_SERVICE_BASE_URL + SEND;
            this.callApiUtil.createRestTemplate(url, mailDto, HttpMethod.POST, new HashMap<>(), Map.class);
        }catch (Exception ex) {
            log.error(ex.getMessage(), ex);
            MailBatch mailFailed = MailBatch.builder()
                .recipients(mailDto.getEmails())
                .subject(mailDto.getSubject())
                .content(mailDto.getContent())
                .sent(false)
                .retryCount(0)
                .build();
            mailBatchRepository.save(mailFailed);
        }
    }
}
