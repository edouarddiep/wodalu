package com.wodalu.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "wodalu.app")
public record AppProperties(String name, String identifier, String subtitle) {
}
