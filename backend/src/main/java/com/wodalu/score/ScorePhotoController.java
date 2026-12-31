package com.wodalu.score;

import com.wodalu.score.dto.ScoreDto;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/scores/{scoreId}")
public class ScorePhotoController {

    private final ScorePhotoService scorePhotoService;

    public ScorePhotoController(ScorePhotoService scorePhotoService) {
        this.scorePhotoService = scorePhotoService;
    }

    @PostMapping("/photo")
    public ScoreDto uploadPhoto(@PathVariable Long scoreId, @RequestParam("file") MultipartFile file,
                                 Authentication authentication) {
        return scorePhotoService.upload(scoreId, Long.valueOf(authentication.getName()), file);
    }
}
