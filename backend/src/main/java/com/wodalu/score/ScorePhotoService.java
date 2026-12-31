package com.wodalu.score;

import com.wodalu.common.ImageUploadStorage;
import com.wodalu.config.UploadProperties;
import com.wodalu.score.dto.ScoreDto;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

/**
 * Photo associée à un score, avec le résultat déjà composé en filigrane côté
 * client : le serveur se contente de stocker l'image déjà composée, comme
 * pour l'avatar.
 */
@Service
public class ScorePhotoService {

    private static final long MAX_SIZE_BYTES = 5L * 1024 * 1024;

    private final ScoreRepository scoreRepository;
    private final UploadProperties uploadProperties;

    public ScorePhotoService(ScoreRepository scoreRepository, UploadProperties uploadProperties) {
        this.scoreRepository = scoreRepository;
        this.uploadProperties = uploadProperties;
    }

    @Transactional
    public ScoreDto upload(Long scoreId, Long userId, MultipartFile file) {
        ImageUploadStorage.validate(file, MAX_SIZE_BYTES);

        Score score = scoreRepository.findById(scoreId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Score introuvable"));
        if (!score.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Impossible d'ajouter une photo au score d'un autre membre");
        }

        score.setPhotoUrl(ImageUploadStorage.save(file, uploadProperties.dir(), "score-photos", String.valueOf(scoreId)));
        return ScoreDto.from(score, false);
    }
}
