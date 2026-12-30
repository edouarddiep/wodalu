package com.wodalu.movement;

import com.wodalu.movement.dto.SaveComplexRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ComplexService {

    private final ComplexRepository complexRepository;
    private final MovementRepository movementRepository;

    public ComplexService(ComplexRepository complexRepository, MovementRepository movementRepository) {
        this.complexRepository = complexRepository;
        this.movementRepository = movementRepository;
    }

    public Page<Complex> list(Pageable pageable) {
        return complexRepository.findAllByOrderByName(pageable);
    }

    public Complex get(Long id) {
        return complexRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Complexe introuvable"));
    }

    @Transactional
    public Complex create(SaveComplexRequest request) {
        Complex complex = new Complex(request.name());
        applyParts(complex, request);
        ensureSignatureIsUnique(complex, null);
        return complexRepository.save(complex);
    }

    @Transactional
    public Complex update(Long id, SaveComplexRequest request) {
        Complex complex = get(id);
        complex.setName(request.name());
        applyParts(complex, request);
        ensureSignatureIsUnique(complex, id);
        return complex;
    }

    private void applyParts(Complex complex, SaveComplexRequest request) {
        List<ComplexPart> parts = request.parts().stream()
                .map(p -> new ComplexPart(p.position(), findMovement(p.movementId()), p.reps()))
                .toList();
        complex.replaceParts(parts);
    }

    private void ensureSignatureIsUnique(Complex complex, Long excludingId) {
        complexRepository.findBySignature(complex.getSignature())
                .filter(existing -> !existing.getId().equals(excludingId))
                .ifPresent(existing -> {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce complexe existe déjà");
                });
    }

    private Movement findMovement(Long movementId) {
        return movementRepository.findById(movementId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Mouvement introuvable : " + movementId));
    }
}
