package com.csit321g6.gilaspilipinas.repository;

import com.csit321g6.gilaspilipinas.entity.LessonProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface LessonProgressRepository extends JpaRepository<LessonProgress, Long> {
    List<LessonProgress> findByUser_UserIdAndIsCompletedTrue(Long userId);
    Optional<LessonProgress> findByUser_UserIdAndLesson_LessonId(Long userId, Long lessonId);
}
