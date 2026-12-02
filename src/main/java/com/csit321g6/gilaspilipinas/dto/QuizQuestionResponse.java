package com.csit321g6.gilaspilipinas.dto;

import java.util.List;

public record QuizQuestionResponse(Long questionId, String questionText, Integer orderNo, List<QuizOptionResponse> options) {
}
