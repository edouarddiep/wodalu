package com.wodalu.audit;

import com.wodalu.user.AppUser;
import com.wodalu.user.AppUserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuditService {

    private final AuditEventRepository auditEventRepository;
    private final AppUserRepository appUserRepository;

    public AuditService(AuditEventRepository auditEventRepository, AppUserRepository appUserRepository) {
        this.auditEventRepository = auditEventRepository;
        this.appUserRepository = appUserRepository;
    }

    @Transactional
    public void record(Long actorId, String action, String resourceType, String resourceId, String details) {
        AppUser actor = appUserRepository.findById(actorId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        auditEventRepository.save(new AuditEvent(actor, action, resourceType, resourceId, details));
    }

    @Transactional(readOnly = true)
    public Page<AuditEventDto> list(Pageable pageable) {
        return auditEventRepository.findAllByOrderByCreatedAtDesc(pageable).map(AuditEventDto::from);
    }
}
