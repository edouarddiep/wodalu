package com.wodalu.auth;

import tools.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * Traduit les rejets de Spring Security (hors du pipeline MVC, donc hors de
 * GlobalExceptionHandler) en ProblemDetail, pour une forme d'erreur homogène.
 */
public final class RestAuthEntryPoints {

    private RestAuthEntryPoints() {
    }

    @Component
    public static class EntryPoint implements AuthenticationEntryPoint {
        private final ObjectMapper objectMapper;

        public EntryPoint(ObjectMapper objectMapper) {
            this.objectMapper = objectMapper;
        }

        @Override
        public void commence(HttpServletRequest request, HttpServletResponse response,
                              AuthenticationException authException) throws IOException {
            write(response, HttpStatus.UNAUTHORIZED, "Non authentifié", objectMapper);
        }
    }

    @Component
    public static class DeniedHandler implements AccessDeniedHandler {
        private final ObjectMapper objectMapper;

        public DeniedHandler(ObjectMapper objectMapper) {
            this.objectMapper = objectMapper;
        }

        @Override
        public void handle(HttpServletRequest request, HttpServletResponse response,
                            AccessDeniedException accessDeniedException) throws IOException {
            write(response, HttpStatus.FORBIDDEN, "Accès refusé", objectMapper);
        }
    }

    private static void write(HttpServletResponse response, HttpStatus status, String detail,
                               ObjectMapper objectMapper) throws IOException {
        response.setStatus(status.value());
        response.setCharacterEncoding("UTF-8");
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
        response.getOutputStream().write(objectMapper.writeValueAsBytes(problem));
    }
}
