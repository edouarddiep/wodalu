package com.wodalu.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "wodalu.encryption")
public record EncryptionProperties(String dataKey) {
}
