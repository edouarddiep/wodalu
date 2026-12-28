package com.wodalu.auth.dto;

import java.time.Instant;

public record ResetCodeResponse(String code, Instant expiresAt) {
}
