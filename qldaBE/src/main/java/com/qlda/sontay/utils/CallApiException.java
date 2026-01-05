package com.qlda.sontay.utils;

public class CallApiException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    public CallApiException(String entityName, Object message) {
        super(String.format("%s not found: %s", entityName, String.valueOf(message)));
    }

}
