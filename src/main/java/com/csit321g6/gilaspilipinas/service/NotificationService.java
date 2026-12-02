package com.csit321g6.gilaspilipinas.service;

import com.csit321g6.gilaspilipinas.dto.NotificationResponse;
import java.util.List;

public interface NotificationService {
    List<NotificationResponse> getUserNotifications(Long userId);
    void markAsRead(Long notificationId);
    void markAllAsRead(Long userId);
}
