package com.csit321g6.gilaspilipinas.service;

import com.csit321g6.gilaspilipinas.dto.UserProgressResponse;

public interface ProgressService {
    UserProgressResponse getUserProgress(Long userId);
    UserProgressResponse enroll(Long userId, Long courseId);
    UserProgressResponse unenroll(Long userId, Long courseId);
    UserProgressResponse toggleLessonComplete(Long userId, Long lessonId);
    void evaluateBadges(Long userId);
}
