package com.csit321g6.gilaspilipinas.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record MaterialRequest(
        @NotNull(message = "lessonId is required") Long lessonId,
        @NotBlank(message = "fileName is required") @Size(max = 200) String fileName,
        @NotBlank(message = "fileUrl is required") @Size(max = 500) String fileUrl,
        @NotBlank(message = "fileType is required") @Size(max = 50) String fileType) {
}
