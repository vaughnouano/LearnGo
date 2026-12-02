package com.csit321g6.gilaspilipinas.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record QuizQuestionRequest(
        @NotBlank(message = "Question text is required") String questionText,
        Integer orderNo,
        @NotEmpty(message = "At least two options are required") @Valid List<QuizOptionRequest> options) {
}
