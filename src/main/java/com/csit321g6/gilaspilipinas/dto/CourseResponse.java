package com.csit321g6.gilaspilipinas.dto;

public record CourseResponse(Long courseId, String code, String title, String description, int lessonCount, int quizCount) {
}
