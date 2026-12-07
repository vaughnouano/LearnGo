package com.csit321g6.gilaspilipinas.dto;

import java.time.LocalDateTime;
import java.util.List;

public record QuizAttemptResponse(Long attemptId, Long userId, Long quizId, String quizTitle, Long courseId,
                                  String courseTitle, Integer score, Integer totalQuestions, Integer percentage,
                                  Boolean passed, LocalDateTime takenAt, List<AttemptAnswerResponse> answers) {
}
