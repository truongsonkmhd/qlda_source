package com.qlda.sontay.dto.file;

import lombok.*;
import lombok.experimental.FieldDefaults;

@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class FileCustomDto {
    String fileName;
    byte[] bytes;
}
