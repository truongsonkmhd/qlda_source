package com.qlda.sontay.dto.mail;

import lombok.Data;

import java.util.List;

@Data
public class MailDto {
    private List<String> emails;
    private String subject;
    private String content;
}
