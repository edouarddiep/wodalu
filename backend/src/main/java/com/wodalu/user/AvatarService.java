package com.wodalu.user;

import com.wodalu.config.UploadProperties;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Set;

@Service
public class AvatarService {

    private static final long MAX_SIZE_BYTES = 3L * 1024 * 1024;
    private static final Set<String> ALLOWED_TYPES = Set.of("image/jpeg", "image/png");

    private final AppUserRepository appUserRepository;
    private final UploadProperties uploadProperties;

    public AvatarService(AppUserRepository appUserRepository, UploadProperties uploadProperties) {
        this.appUserRepository = appUserRepository;
        this.uploadProperties = uploadProperties;
    }

    @Transactional
    public UserSummary upload(Long userId, MultipartFile file) {
        if (file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Fichier vide");
        }
        if (file.getSize() > MAX_SIZE_BYTES) {
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE, "Image trop volumineuse (3 Mo maximum)");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType)) {
            throw new ResponseStatusException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Formats acceptés : JPEG, PNG");
        }

        AppUser user = appUserRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));

        String extension = "image/png".equals(contentType) ? "png" : "jpg";
        String fileName = userId + "." + extension;
        Path avatarsDir = Path.of(uploadProperties.dir(), "avatars");
        try {
            Files.createDirectories(avatarsDir);
            Files.copy(file.getInputStream(), avatarsDir.resolve(fileName),
                    java.nio.file.StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new UncheckedIOException("Échec de l'enregistrement de l'image", e);
        }

        user.setAvatarUrl("/uploads/avatars/" + fileName);
        return UserSummary.from(user);
    }
}
