package com.csit321g6.gilaspilipinas.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record QuizOptionRequest(
        @NotBlank(message = "Option text is required") String optionText,
        @NotNull(message = "isCorrect is required") Boolean isCorrect) {
}
