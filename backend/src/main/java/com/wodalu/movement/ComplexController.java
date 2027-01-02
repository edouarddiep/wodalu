package com.wodalu.movement;

import com.wodalu.movement.dto.ComplexDto;
import com.wodalu.movement.dto.FindOrCreateComplexRequest;
import com.wodalu.movement.dto.SaveComplexRequest;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/complexes")
public class ComplexController {

    private final ComplexService complexService;
    private final ComplexRepository complexRepository;

    public ComplexController(ComplexService complexService, ComplexRepository complexRepository) {
        this.complexService = complexService;
        this.complexRepository = complexRepository;
    }

    @GetMapping
    public Page<ComplexDto> list(Pageable pageable) {
        return complexService.list(pageable).map(ComplexDto::from);
    }

    @GetMapping("/{id}")
    public ComplexDto get(@PathVariable Long id) {
        return ComplexDto.from(complexService.get(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    @ResponseStatus(HttpStatus.CREATED)
    public ComplexDto create(@Valid @RequestBody SaveComplexRequest request) {
        return ComplexDto.from(complexService.create(request));
    }

    @PostMapping("/find-or-create")
    @ResponseStatus(HttpStatus.CREATED)
    public ComplexDto findOrCreate(@Valid @RequestBody FindOrCreateComplexRequest request) {
        return ComplexDto.from(complexService.findOrCreate(request.movementIds()));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public ComplexDto update(@PathVariable Long id, @Valid @RequestBody SaveComplexRequest request) {
        return ComplexDto.from(complexService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        complexRepository.deleteById(id);
    }
}
