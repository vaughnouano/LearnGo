package com.csit321g6.gilaspilipinas.dto;

import java.time.LocalDateTime;

public record BadgeResponse(Long badgeId, String code, String name, String description, String criteria,
                            boolean unlocked, LocalDateTime awardedAt) {
}
