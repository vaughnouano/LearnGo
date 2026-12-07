package com.csit321g6.gilaspilipinas.controller;

import com.csit321g6.gilaspilipinas.dto.*;
import com.csit321g6.gilaspilipinas.service.QuizService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class QuizController {

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    @PostMapping("/quizzes")
    public ResponseEntity<QuizResponse> createQuiz(@Valid @RequestBody QuizRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(quizService.createQuiz(request));
    }

    @GetMapping("/quizzes")
    public List<QuizResponse> getAllQuizzes() {
        return quizService.getAllQuizzes();
    }

    @GetMapping("/courses/{courseId}/quizzes")
    public List<QuizResponse> getByCourse(@PathVariable Long courseId) {
        return quizService.getQuizzesByCourse(courseId);
    }

    @GetMapping("/quizzes/{id}")
    public QuizResponse getQuiz(@PathVariable Long id) {
        return quizService.getQuizById(id);
    }

    @DeleteMapping("/quizzes/{id}")
    public ResponseEntity<Void> deleteQuiz(@PathVariable Long id) {
        quizService.deleteQuiz(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/quizzes/{id}/submit")
    public ResponseEntity<QuizAttemptResponse> submitQuiz(@PathVariable Long id, @Valid @RequestBody QuizSubmitRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(quizService.submitQuiz(id, request));
    }

    @GetMapping("/users/{userId}/attempts")
    public List<QuizAttemptResponse> getUserAttempts(@PathVariable Long userId) {
        return quizService.getUserAttempts(userId);
    }

    @GetMapping("/attempts/{attemptId}")
    public QuizAttemptResponse getAttempt(@PathVariable Long attemptId) {
        return quizService.getAttemptById(attemptId);
    }
}
