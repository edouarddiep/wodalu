package com.wodalu.planning;

import com.wodalu.planning.dto.ClassTemplateDto;
import com.wodalu.planning.dto.SaveClassTemplateRequest;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/planning/templates")
@PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
public class ClassTemplateController {

    private final PlanningService planningService;

    public ClassTemplateController(PlanningService planningService) {
        this.planningService = planningService;
    }

    @GetMapping
    public List<ClassTemplateDto> list() {
        return planningService.listTemplates();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ClassTemplateDto create(@Valid @RequestBody SaveClassTemplateRequest request) {
        return planningService.createTemplate(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ClassTemplateDto update(@PathVariable Long id, @Valid @RequestBody SaveClassTemplateRequest request) {
        return planningService.updateTemplate(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Long id) {
        planningService.deleteTemplate(id);
    }
}
