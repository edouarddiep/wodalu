package com.wodalu.user;

import com.wodalu.common.ImageUploadStorage;
import com.wodalu.config.UploadProperties;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AvatarService {

    private static final long MAX_SIZE_BYTES = 3L * 1024 * 1024;

    private final AppUserRepository appUserRepository;
    private final UploadProperties uploadProperties;

    public AvatarService(AppUserRepository appUserRepository, UploadProperties uploadProperties) {
        this.appUserRepository = appUserRepository;
        this.uploadProperties = uploadProperties;
    }

    @Transactional
    public UserSummary upload(Long userId, MultipartFile file) {
        ImageUploadStorage.validate(file, MAX_SIZE_BYTES);

        AppUser user = appUserRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));

        user.setAvatarUrl(ImageUploadStorage.save(file, uploadProperties.dir(), "avatars", String.valueOf(userId)));
        return UserSummary.from(user);
    }
}
