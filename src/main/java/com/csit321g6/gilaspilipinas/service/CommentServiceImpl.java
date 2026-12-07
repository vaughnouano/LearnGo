package com.csit321g6.gilaspilipinas.service;

import com.csit321g6.gilaspilipinas.dto.CommentRequest;
import com.csit321g6.gilaspilipinas.dto.CommentResponse;
import com.csit321g6.gilaspilipinas.entity.Comment;
import com.csit321g6.gilaspilipinas.entity.Lesson;
import com.csit321g6.gilaspilipinas.entity.User;
import com.csit321g6.gilaspilipinas.exception.ResourceNotFoundException;
import com.csit321g6.gilaspilipinas.repository.CommentRepository;
import com.csit321g6.gilaspilipinas.repository.LessonRepository;
import com.csit321g6.gilaspilipinas.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CommentServiceImpl implements CommentService {

    private final CommentRepository commentRepository;
    private final LessonRepository lessonRepository;
    private final UserRepository userRepository;

    public CommentServiceImpl(CommentRepository commentRepository, LessonRepository lessonRepository, UserRepository userRepository) {
        this.commentRepository = commentRepository;
        this.lessonRepository = lessonRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CommentResponse> getByLesson(Long lessonId) {
        return commentRepository.findByLesson_LessonIdOrderByCreatedAtAsc(lessonId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public CommentResponse addComment(Long lessonId, CommentRequest request) {
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found"));
        User user = userRepository.findById(request.userId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Comment c = new Comment();
        c.setLesson(lesson);
        c.setUser(user);
        c.setCommentText(request.commentText().trim());
        c.setCreatedAt(LocalDateTime.now());
        return toResponse(commentRepository.save(c));
    }

    @Override
    @Transactional
    public void deleteComment(Long commentId) {
        Comment c = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResourceNotFoundException("Comment not found"));
        commentRepository.delete(c);
    }

    private CommentResponse toResponse(Comment c) {
        return new CommentResponse(
                c.getCommentId(),
                c.getLesson().getLessonId(),
                c.getUser().getUserId(),
                c.getUser().getFullName(),
                c.getCommentText(),
                c.getCreatedAt()
        );
    }
}
