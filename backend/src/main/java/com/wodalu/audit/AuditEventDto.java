package com.wodalu.audit;

import java.time.Instant;

public record AuditEventDto(Long id, String actorName, String action, String resourceType, String resourceId,
                             String details, Instant createdAt) {

    public static AuditEventDto from(AuditEvent event) {
        return new AuditEventDto(event.getId(), event.getActorName(), event.getAction(), event.getResourceType(),
                event.getResourceId(), event.getDetails(), event.getCreatedAt());
    }
}
