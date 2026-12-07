package com.csit321g6.gilaspilipinas.dto;

import java.util.List;

public record LessonResponse(Long lessonId, Long courseId, String courseTitle, String title, String content,
                             Integer orderNo, List<MaterialResponse> materials) {
}
