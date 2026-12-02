package com.csit321g6.gilaspilipinas.repository;

import com.csit321g6.gilaspilipinas.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByLesson_LessonIdOrderByCreatedAtAsc(Long lessonId);
}
