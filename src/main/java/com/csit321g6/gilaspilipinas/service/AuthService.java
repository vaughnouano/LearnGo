package com.csit321g6.gilaspilipinas.service;

import com.csit321g6.gilaspilipinas.dto.*;

public interface AuthService {
    UserResponse register(RegisterRequest request);
    UserResponse login(LoginRequest request);
    UserResponse getUser(Long userId);
    UserResponse updateProfile(Long userId, UpdateProfileRequest request);
}
