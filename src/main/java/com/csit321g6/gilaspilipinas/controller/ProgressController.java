package com.csit321g6.gilaspilipinas.controller;

import com.csit321g6.gilaspilipinas.dto.UserProgressResponse;
import com.csit321g6.gilaspilipinas.service.ProgressService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users/{userId}")
public class ProgressController {

    private final ProgressService progressService;

    public ProgressController(ProgressService progressService) {
        this.progressService = progressService;
    }

    @GetMapping("/progress")
    public UserProgressResponse getProgress(@PathVariable Long userId) {
        return progressService.getUserProgress(userId);
    }

    @PostMapping("/enroll/{courseId}")
    public UserProgressResponse enroll(@PathVariable Long userId, @PathVariable Long courseId) {
        return progressService.enroll(userId, courseId);
    }

    @DeleteMapping("/enroll/{courseId}")
    public UserProgressResponse unenroll(@PathVariable Long userId, @PathVariable Long courseId) {
        return progressService.unenroll(userId, courseId);
    }

    @PostMapping("/lessons/{lessonId}/toggle")
    public UserProgressResponse toggleLesson(@PathVariable Long userId, @PathVariable Long lessonId) {
        return progressService.toggleLessonComplete(userId, lessonId);
    }
}
