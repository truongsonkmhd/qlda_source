package com.qlda.sontay.domain.project;

import lombok.*;
import lombok.experimental.FieldDefaults;
import lombok.experimental.SuperBuilder;
import org.bson.types.ObjectId;

import java.util.List;

@Getter
@Setter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PROTECTED)
public class DocumentChecklistItem {

    String name;

    Boolean isCompleted;

    List<String> linkedDocumentIds;

}
