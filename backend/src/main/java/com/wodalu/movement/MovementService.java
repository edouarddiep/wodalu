package com.wodalu.movement;

import com.wodalu.movement.dto.SaveMovementRequest;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class MovementService {

    private final MovementRepository movementRepository;

    public MovementService(MovementRepository movementRepository) {
        this.movementRepository = movementRepository;
    }

    @Cacheable(value = "movements", condition = "#search == null || #search.isBlank()")
    public Page<Movement> search(String search, Pageable pageable) {
        if (search == null || search.isBlank()) {
            return movementRepository.findAllWithAliases(pageable);
        }
        return movementRepository.search(search, pageable);
    }

    public Movement get(Long id) {
        return movementRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mouvement introuvable"));
    }

    @Transactional
    @CacheEvict(value = "movements", allEntries = true)
    public Movement create(SaveMovementRequest request) {
        if (movementRepository.existsByNameIgnoreCase(request.name())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce mouvement existe déjà");
        }
        Movement movement = new Movement(request.name(), request.category(), request.weighted());
        movement.replaceAliases(aliasesOrEmpty(request.aliases()));
        return movementRepository.save(movement);
    }

    @Transactional
    @CacheEvict(value = "movements", allEntries = true)
    public Movement update(Long id, SaveMovementRequest request) {
        Movement movement = get(id);
        movement.setName(request.name());
        movement.setCategory(request.category());
        movement.setWeighted(request.weighted());
        movement.replaceAliases(aliasesOrEmpty(request.aliases()));
        return movement;
    }

    private static List<String> aliasesOrEmpty(List<String> aliases) {
        return aliases == null ? List.of() : aliases;
    }
}
