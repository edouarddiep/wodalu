package com.wodalu.pdfimport;

import com.wodalu.pdfimport.dto.PdfImportPreviewDto;
import com.wodalu.pdfimport.dto.PdfImportStatusDto;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/pdfimport")
public class PdfImportController {

    private final PdfImportService pdfImportService;

    public PdfImportController(PdfImportService pdfImportService) {
        this.pdfImportService = pdfImportService;
    }

    @GetMapping("/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public PdfImportStatusDto status() {
        return new PdfImportStatusDto(pdfImportService.isEnabled());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public PdfImportPreviewDto importFile(@RequestParam("file") MultipartFile file, Authentication authentication) {
        return pdfImportService.importFile(file, Long.valueOf(authentication.getName()));
    }
}
