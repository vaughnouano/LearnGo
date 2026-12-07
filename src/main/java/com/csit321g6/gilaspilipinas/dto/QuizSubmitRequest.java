package com.csit321g6.gilaspilipinas.dto;

import jakarta.validation.constraints.NotNull;
import java.util.Map;

public record QuizSubmitRequest(
        @NotNull(message = "userId is required") Long userId,
        @NotNull(message = "answers map is required") Map<Long, Long> answers) {
}
