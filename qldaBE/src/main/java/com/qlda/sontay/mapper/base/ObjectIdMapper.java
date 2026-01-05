package com.qlda.sontay.mapper.base;
import org.bson.types.ObjectId;
import org.springframework.stereotype.Component;

@Component
public class ObjectIdMapper {

    public String asString(ObjectId objectId) {
        return objectId != null ? objectId.toHexString() : null;
    }

    public ObjectId asObjectId(String id) {
        if (id != null && id.length() == 24 && id.matches("^[0-9a-fA-F]{24}$")) {
            try {
                return new ObjectId(id);
            } catch (IllegalArgumentException e) {
                throw new IllegalArgumentException("Invalid ObjectId format: " + id, e);
            }
        }
        return null;
    }
}
