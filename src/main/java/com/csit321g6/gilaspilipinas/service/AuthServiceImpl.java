package com.csit321g6.gilaspilipinas.service;

import com.csit321g6.gilaspilipinas.dto.*;
import com.csit321g6.gilaspilipinas.entity.Notification;
import com.csit321g6.gilaspilipinas.entity.User;
import com.csit321g6.gilaspilipinas.exception.BadRequestException;
import com.csit321g6.gilaspilipinas.exception.DuplicateResourceException;
import com.csit321g6.gilaspilipinas.exception.ResourceNotFoundException;
import com.csit321g6.gilaspilipinas.exception.UnauthorizedException;
import com.csit321g6.gilaspilipinas.repository.NotificationRepository;
import com.csit321g6.gilaspilipinas.repository.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AuthServiceImpl(UserRepository userRepository, NotificationRepository notificationRepository) {
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
    }

    @Override
    @Transactional
    public UserResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new DuplicateResourceException("An account with this email already exists.");
        }
        if (!request.password().matches("^(?=.*[A-Za-z])(?=.*\\d).{8,}$")) {
            throw new BadRequestException("Password must be at least 8 characters and include a letter and a number.");
        }
        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setProgram(request.program() != null && !request.program().isBlank() ? request.program().trim() : "BS Information Technology");
        user.setPoints(0);
        User saved = userRepository.save(user);

        Notification welcome = new Notification();
        welcome.setUser(saved);
        welcome.setMessage("Welcome to LearnGo, " + saved.getFullName() + "! Browse the catalog and enroll in a course to get started.");
        notificationRepository.save(welcome);

        return toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email().trim().toLowerCase())
                .orElseThrow(() -> new UnauthorizedException("Incorrect email or password."));
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("Incorrect email or password.");
        }
        return toResponse(user);
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return toResponse(user);
    }

    @Override
    @Transactional
    public UserResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (request.newPassword() != null && !request.newPassword().isBlank()) {
            if (request.currentPassword() == null || !passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
                throw new BadRequestException("Current password is incorrect.");
            }
            if (!request.newPassword().matches("^(?=.*[A-Za-z])(?=.*\\d).{8,}$")) {
                throw new BadRequestException("New password must be at least 8 characters and include a letter and a number.");
            }
            user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        }

        user.setFullName(request.fullName().trim());
        if (request.program() != null) {
            user.setProgram(request.program().trim());
        }
        return toResponse(userRepository.save(user));
    }

    private UserResponse toResponse(User u) {
        return new UserResponse(u.getUserId(), u.getFullName(), u.getEmail(), u.getProgram(), u.getPoints(), u.getCreatedAt());
    }
}
