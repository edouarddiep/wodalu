package com.wodalu.score;

import com.wodalu.config.UploadProperties;
import com.wodalu.score.dto.ScoreDto;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Set;

/**
 * Photo associée à un score, avec le résultat déjà composé en filigrane côté
 * client : le serveur se contente de stocker l'image déjà composée, comme
 * pour l'avatar.
 */
@Service
public class ScorePhotoService {

    private static final long MAX_SIZE_BYTES = 5L * 1024 * 1024;
    private static final Set<String> ALLOWED_TYPES = Set.of("image/jpeg", "image/png");

    private final ScoreRepository scoreRepository;
    private final UploadProperties uploadProperties;

    public ScorePhotoService(ScoreRepository scoreRepository, UploadProperties uploadProperties) {
        this.scoreRepository = scoreRepository;
        this.uploadProperties = uploadProperties;
    }

    @Transactional
    public ScoreDto upload(Long scoreId, Long userId, MultipartFile file) {
        if (file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Fichier vide");
        }
        if (file.getSize() > MAX_SIZE_BYTES) {
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE, "Image trop volumineuse (5 Mo maximum)");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType)) {
            throw new ResponseStatusException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Formats acceptés : JPEG, PNG");
        }

        Score score = scoreRepository.findById(scoreId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Score introuvable"));
        if (!score.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Impossible d'ajouter une photo au score d'un autre membre");
        }

        String extension = "image/png".equals(contentType) ? "png" : "jpg";
        String fileName = scoreId + "." + extension;
        Path photosDir = Path.of(uploadProperties.dir(), "score-photos");
        try {
            Files.createDirectories(photosDir);
            Files.copy(file.getInputStream(), photosDir.resolve(fileName), StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new UncheckedIOException("Échec de l'enregistrement de la photo", e);
        }

        score.setPhotoUrl("/uploads/score-photos/" + fileName);
        return ScoreDto.from(score, false);
    }
}
