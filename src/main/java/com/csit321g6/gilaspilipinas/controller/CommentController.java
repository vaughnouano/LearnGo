package com.csit321g6.gilaspilipinas.controller;

import com.csit321g6.gilaspilipinas.dto.CommentRequest;
import com.csit321g6.gilaspilipinas.dto.CommentResponse;
import com.csit321g6.gilaspilipinas.service.CommentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CommentController {

    private final CommentService commentService;

    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    @GetMapping("/lessons/{lessonId}/comments")
    public List<CommentResponse> getByLesson(@PathVariable Long lessonId) {
        return commentService.getByLesson(lessonId);
    }

    @PostMapping("/lessons/{lessonId}/comments")
    public ResponseEntity<CommentResponse> addComment(@PathVariable Long lessonId, @Valid @RequestBody CommentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(commentService.addComment(lessonId, request));
    }

    @DeleteMapping("/comments/{commentId}")
    public ResponseEntity<Void> deleteComment(@PathVariable Long commentId) {
        commentService.deleteComment(commentId);
        return ResponseEntity.noContent().build();
    }
}
