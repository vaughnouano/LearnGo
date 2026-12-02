package com.csit321g6.gilaspilipinas.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank(message = "Full name is required") @Size(max = 150) String fullName,
        @Size(max = 100) String program,
        String currentPassword,
        String newPassword) {
}
