package com.csit321g6.gilaspilipinas.service;

import com.csit321g6.gilaspilipinas.dto.*;
import java.util.List;

public interface QuizService {
    QuizResponse createQuiz(QuizRequest request);
    List<QuizResponse> getAllQuizzes();
    List<QuizResponse> getQuizzesByCourse(Long courseId);
    QuizResponse getQuizById(Long quizId);
    void deleteQuiz(Long quizId);
    QuizAttemptResponse submitQuiz(Long quizId, QuizSubmitRequest request);
    List<QuizAttemptResponse> getUserAttempts(Long userId);
    QuizAttemptResponse getAttemptById(Long attemptId);
}
