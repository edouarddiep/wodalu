package com.wodalu.movement;

import com.wodalu.movement.dto.MovementDto;
import com.wodalu.movement.dto.SaveMovementRequest;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/movements")
public class MovementController {

    private final MovementService movementService;
    private final MovementRepository movementRepository;

    public MovementController(MovementService movementService, MovementRepository movementRepository) {
        this.movementService = movementService;
        this.movementRepository = movementRepository;
    }

    @GetMapping
    public Page<MovementDto> search(@RequestParam(required = false) String search, Pageable pageable) {
        return movementService.search(search, pageable).map(MovementDto::from);
    }

    @GetMapping("/{id}")
    public MovementDto get(@PathVariable Long id) {
        return MovementDto.from(movementService.get(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    @ResponseStatus(HttpStatus.CREATED)
    public MovementDto create(@Valid @RequestBody SaveMovementRequest request) {
        return MovementDto.from(movementService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public MovementDto update(@PathVariable Long id, @Valid @RequestBody SaveMovementRequest request) {
        return MovementDto.from(movementService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        movementRepository.deleteById(id);
    }
}
