package com.wodalu.config;

import org.springframework.boot.EnvironmentPostProcessor;
import org.springframework.boot.SpringApplication;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.net.URI;
import java.util.Map;

/**
 * Render fournit DATABASE_URL au format postgres://user:pass@host:port/db (propriété
 * "connectionString" du blueprint), alors que Spring attend une URL JDBC et des
 * identifiants séparés. Traduit l'un vers l'autre avant le démarrage du contexte.
 * Sans effet en local (docker-compose), où DATABASE_URL n'est pas défini.
 */
public class DatabaseUrlEnvironmentPostProcessor implements EnvironmentPostProcessor {

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        String databaseUrl = environment.getProperty("DATABASE_URL");
        if (databaseUrl == null || databaseUrl.isBlank()) {
            return;
        }
        URI uri = URI.create(databaseUrl);
        String[] userInfo = uri.getUserInfo().split(":", 2);
        String jdbcUrl = "jdbc:postgresql://" + uri.getHost() + ":" + uri.getPort() + uri.getPath();

        environment.getPropertySources().addFirst(new MapPropertySource("databaseUrl", Map.of(
                "spring.datasource.url", jdbcUrl,
                "spring.datasource.username", userInfo[0],
                "spring.datasource.password", userInfo[1])));
    }
}
