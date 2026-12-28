package com.wodalu.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record GenerateResetCodeRequest(@NotBlank @Email String email) {
}
