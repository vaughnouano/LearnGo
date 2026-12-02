package com.csit321g6.gilaspilipinas.dto;

import java.time.LocalDateTime;

public record UserResponse(Long userId, String fullName, String email, String program, Integer points, LocalDateTime createdAt) {
}
