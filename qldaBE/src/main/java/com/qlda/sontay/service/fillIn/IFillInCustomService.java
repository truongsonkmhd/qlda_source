package com.qlda.sontay.service.fillIn;

import java.io.IOException;
import java.io.InputStream;
import java.util.Map;

public interface IFillInCustomService {

    byte[] fillTemplateWithFormatting(InputStream inputStream, Map<String, Object> formData) throws IOException;
}
