package com.wodalu.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "wodalu.jwt")
public record JwtProperties(String secret, long accessTokenMinutes) {
}
