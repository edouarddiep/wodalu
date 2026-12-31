package com.wodalu.common;

import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Set;

public final class ImageUploadStorage {

    private static final Set<String> ALLOWED_TYPES = Set.of("image/jpeg", "image/png");

    private ImageUploadStorage() {
    }

    public static void validate(MultipartFile file, long maxSizeBytes) {
        if (file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Fichier vide");
        }
        if (file.getSize() > maxSizeBytes) {
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE,
                    "Image trop volumineuse (" + (maxSizeBytes / (1024 * 1024)) + " Mo maximum)");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType)) {
            throw new ResponseStatusException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Formats acceptés : JPEG, PNG");
        }
    }

    public static String save(MultipartFile file, String uploadDir, String subDir, String baseName) {
        String extension = "image/png".equals(file.getContentType()) ? "png" : "jpg";
        String fileName = baseName + "." + extension;
        Path dir = Path.of(uploadDir, subDir);
        try {
            Files.createDirectories(dir);
            Files.copy(file.getInputStream(), dir.resolve(fileName), StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new UncheckedIOException("Échec de l'enregistrement de l'image", e);
        }
        return "/uploads/" + subDir + "/" + fileName;
    }
}
