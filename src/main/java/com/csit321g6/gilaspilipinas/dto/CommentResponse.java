package com.csit321g6.gilaspilipinas.dto;

import java.time.LocalDateTime;

public record CommentResponse(Long commentId, Long lessonId, Long userId, String userFullName,
                              String commentText, LocalDateTime createdAt) {
}
