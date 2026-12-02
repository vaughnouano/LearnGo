package com.csit321g6.gilaspilipinas.dto;

import java.util.List;

public record QuizResponse(Long quizId, Long courseId, String courseTitle, String title, Integer passingScore,
                           int questionCount, List<QuizQuestionResponse> questions) {
}
