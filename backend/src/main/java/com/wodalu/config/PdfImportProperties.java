package com.wodalu.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "wodalu.pdfimport")
public record PdfImportProperties(String anthropicApiKey, String anthropicModel) {

    public boolean enabled() {
        return anthropicApiKey != null && !anthropicApiKey.isBlank();
    }
}
