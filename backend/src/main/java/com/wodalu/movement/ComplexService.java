package com.wodalu.movement;

import com.wodalu.movement.dto.SaveComplexRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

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

    @Transactional
    public Complex findOrCreate(List<Long> movementIds) {
        List<ComplexPart> candidateParts = new ArrayList<>();
        for (int i = 0; i < movementIds.size(); i++) {
            candidateParts.add(new ComplexPart(i, findMovement(movementIds.get(i)), 1));
        }
        String signature = Complex.computeSignature(candidateParts);
        return complexRepository.findBySignature(signature)
                .orElseGet(() -> {
                    Complex complex = new Complex(buildAutoName(candidateParts));
                    complex.replaceParts(candidateParts);
                    return complexRepository.save(complex);
                });
    }

    private String buildAutoName(List<ComplexPart> parts) {
        return parts.stream().map(p -> p.getMovement().getName()).collect(Collectors.joining(" + "));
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
