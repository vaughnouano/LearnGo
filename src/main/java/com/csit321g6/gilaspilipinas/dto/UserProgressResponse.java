package com.csit321g6.gilaspilipinas.dto;

import java.util.List;

public record UserProgressResponse(Long userId, Integer points, List<Long> enrolledCourseIds,
                                   List<Long> completedLessonIds, List<QuizAttemptResponse> attempts,
                                   List<BadgeResponse> badges) {
}
