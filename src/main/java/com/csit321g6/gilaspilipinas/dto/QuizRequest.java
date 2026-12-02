package com.csit321g6.gilaspilipinas.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record QuizRequest(
        @NotNull(message = "courseId is required") Long courseId,
        @NotBlank(message = "Quiz title is required") String title,
        @Min(0) Integer passingScore,
        @NotEmpty(message = "Quiz must have at least one question") @Valid List<QuizQuestionRequest> questions) {
}
