package com.csit321g6.gilaspilipinas.repository;

import com.csit321g6.gilaspilipinas.entity.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {
    List<QuizAttempt> findByUser_UserIdOrderByTakenAtDesc(Long userId);
    List<QuizAttempt> findByUser_UserIdAndQuiz_QuizId(Long userId, Long quizId);
}
