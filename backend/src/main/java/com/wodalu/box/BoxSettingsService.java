package com.wodalu.box;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class BoxSettingsService {

    private final BoxSettingsRepository boxSettingsRepository;

    public BoxSettingsService(BoxSettingsRepository boxSettingsRepository) {
        this.boxSettingsRepository = boxSettingsRepository;
    }

    @Cacheable("boxSettings")
    public BoxSettings load() {
        return boxSettingsRepository.findById((short) 1)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                        "Réglages de la box manquants"));
    }

    @CacheEvict(value = "boxSettings", allEntries = true)
    public BoxSettings save(BoxSettings settings) {
        return boxSettingsRepository.save(settings);
    }
}
