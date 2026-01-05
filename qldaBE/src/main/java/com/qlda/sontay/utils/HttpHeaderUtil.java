package com.qlda.sontay.utils;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

/**
 * Class xử lý cho Header của response và request
 */
public class HttpHeaderUtil {

    /**
     * sửa lỗi file name khi có tiếng việt khi download file cho Content-Disposition header
     * UTF-8
     */
    public static String encodeFilename(String filename) {
        String encodedFilename = URLEncoder.encode(filename, StandardCharsets.UTF_8).replaceAll("\\+", "%20");
        return "attachment; filename*=UTF-8''" + encodedFilename;
    }
}
