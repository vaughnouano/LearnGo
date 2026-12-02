package com.csit321g6.gilaspilipinas.repository;

import com.csit321g6.gilaspilipinas.entity.UserBadge;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface UserBadgeRepository extends JpaRepository<UserBadge, Long> {
    List<UserBadge> findByUser_UserId(Long userId);
    boolean existsByUser_UserIdAndBadge_BadgeId(Long userId, Long badgeId);
}
