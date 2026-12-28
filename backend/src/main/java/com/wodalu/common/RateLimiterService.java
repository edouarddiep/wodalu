package com.wodalu.common;

import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Limiteur de tentatives en mémoire, par clé (ex. "login:email"). Suffisant pour une
 * seule box (~30 utilisateurs simultanés) ; pas besoin d'un magasin partagé externe.
 */
@Component
public class RateLimiterService {

    private final ConcurrentHashMap<String, Deque<Instant>> attempts = new ConcurrentHashMap<>();

    public void check(String key, int maxAttempts, Duration window) {
        Instant now = Instant.now();
        Deque<Instant> history = attempts.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (history) {
            while (!history.isEmpty() && history.peekFirst().isBefore(now.minus(window))) {
                history.pollFirst();
            }
            if (history.size() >= maxAttempts) {
                throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                        "Trop de tentatives, réessayez plus tard");
            }
            history.addLast(now);
        }
    }
}
