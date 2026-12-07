package com.csit321g6.gilaspilipinas.service;

import com.csit321g6.gilaspilipinas.dto.CommentRequest;
import com.csit321g6.gilaspilipinas.dto.CommentResponse;
import java.util.List;

public interface CommentService {
    List<CommentResponse> getByLesson(Long lessonId);
    CommentResponse addComment(Long lessonId, CommentRequest request);
    void deleteComment(Long commentId);
}
