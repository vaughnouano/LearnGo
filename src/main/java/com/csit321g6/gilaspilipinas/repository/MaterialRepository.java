package com.csit321g6.gilaspilipinas.repository;

import com.csit321g6.gilaspilipinas.entity.Material;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MaterialRepository extends JpaRepository<Material, Long> {
    List<Material> findByLesson_LessonId(Long lessonId);
}
