package com.csit321g6.gilaspilipinas.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CommentRequest(
        @NotNull(message = "userId is required") Long userId,
        @NotBlank(message = "Comment text is required") String commentText) {
}
