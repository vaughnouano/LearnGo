package com.csit321g6.gilaspilipinas.dto;

public record AttemptAnswerResponse(Long questionId, String questionText, Long selectedOptionId,
                                    String selectedOptionText, Long correctOptionId, String correctOptionText,
                                    Boolean isCorrect) {
}
