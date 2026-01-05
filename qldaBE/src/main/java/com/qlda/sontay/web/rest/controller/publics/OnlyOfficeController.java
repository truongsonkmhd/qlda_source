package com.qlda.sontay.web.rest.controller.publics;

import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.HashMap;
import java.util.Map;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j(topic = "ONLY-OFFICE-CONTROLLER")
@Tag(name = "Only Office Controller")
@RestController
@RequestMapping("/api/public/only-office")
public class OnlyOfficeController {

    @PostMapping("/edit")
    public ResponseEntity<Map<String, Object>> saveEditOnlyOfficeCallback(@RequestBody Map<String, Object> payload) {
        log.debug("REST request to post saveEditOnlyOfficeCallback(payload: {}) :", payload);
        Map<String, Object> response = new HashMap<>();
        response.put("error", 0);
        return ResponseEntity.ok().body(response);
    }
}
