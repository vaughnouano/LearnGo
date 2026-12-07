package com.csit321g6.gilaspilipinas.service;

import com.csit321g6.gilaspilipinas.dto.BadgeResponse;
import com.csit321g6.gilaspilipinas.dto.QuizAttemptResponse;
import com.csit321g6.gilaspilipinas.dto.UserProgressResponse;
import com.csit321g6.gilaspilipinas.entity.*;
import com.csit321g6.gilaspilipinas.exception.ResourceNotFoundException;
import com.csit321g6.gilaspilipinas.repository.*;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ProgressServiceImpl implements ProgressService {

    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final LessonRepository lessonRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final LessonProgressRepository progressRepository;
    private final QuizAttemptRepository attemptRepository;
    private final BadgeRepository badgeRepository;
    private final UserBadgeRepository userBadgeRepository;
    private final NotificationRepository notificationRepository;
    private final QuizServiceImpl quizService;

    public ProgressServiceImpl(UserRepository userRepository, CourseRepository courseRepository,
                               LessonRepository lessonRepository, EnrollmentRepository enrollmentRepository,
                               LessonProgressRepository progressRepository, QuizAttemptRepository attemptRepository,
                               BadgeRepository badgeRepository, UserBadgeRepository userBadgeRepository,
                               NotificationRepository notificationRepository, @Lazy QuizServiceImpl quizService) {
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.lessonRepository = lessonRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.progressRepository = progressRepository;
        this.attemptRepository = attemptRepository;
        this.badgeRepository = badgeRepository;
        this.userBadgeRepository = userBadgeRepository;
        this.notificationRepository = notificationRepository;
        this.quizService = quizService;
    }

    @Override
    @Transactional(readOnly = true)
    public UserProgressResponse getUserProgress(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<Long> enrolledIds = enrollmentRepository.findByUser_UserId(userId).stream()
                .map(e -> e.getCourse().getCourseId())
                .toList();

        List<Long> completedIds = progressRepository.findByUser_UserIdAndIsCompletedTrue(userId).stream()
                .map(lp -> lp.getLesson().getLessonId())
                .toList();

        List<QuizAttemptResponse> attempts = attemptRepository.findByUser_UserIdOrderByTakenAtDesc(userId).stream()
                .map(quizService::toAttemptResponse)
                .toList();

        Map<Long, UserBadge> earnedMap = userBadgeRepository.findByUser_UserId(userId).stream()
                .collect(Collectors.toMap(ub -> ub.getBadge().getBadgeId(), ub -> ub));

        List<BadgeResponse> badges = badgeRepository.findAll().stream().map(b -> {
            UserBadge ub = earnedMap.get(b.getBadgeId());
            return new BadgeResponse(
                    b.getBadgeId(),
                    b.getCode(),
                    b.getName(),
                    b.getDescription(),
                    b.getCriteria(),
                    ub != null,
                    ub != null ? ub.getAwardedAt() : null
            );
        }).toList();

        return new UserProgressResponse(user.getUserId(), user.getPoints(), enrolledIds, completedIds, attempts, badges);
    }

    @Override
    @Transactional
    public UserProgressResponse enroll(Long userId, Long courseId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));

        if (!enrollmentRepository.existsByUser_UserIdAndCourse_CourseId(userId, courseId)) {
            Enrollment e = new Enrollment();
            e.setUser(user);
            e.setCourse(course);
            e.setEnrolledAt(LocalDateTime.now());
            enrollmentRepository.save(e);

            Notification notif = new Notification();
            notif.setUser(user);
            notif.setMessage("Enrolled in " + course.getCode() + ": " + course.getTitle());
            notificationRepository.save(notif);

            evaluateBadges(userId);
        }
        return getUserProgress(userId);
    }

    @Override
    @Transactional
    public UserProgressResponse unenroll(Long userId, Long courseId) {
        enrollmentRepository.findByUser_UserIdAndCourse_CourseId(userId, courseId)
                .ifPresent(enrollmentRepository::delete);
        return getUserProgress(userId);
    }

    @Override
    @Transactional
    public UserProgressResponse toggleLessonComplete(Long userId, Long lessonId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found"));

        LessonProgress lp = progressRepository.findByUser_UserIdAndLesson_LessonId(userId, lessonId)
                .orElseGet(() -> {
                    LessonProgress fresh = new LessonProgress();
                    fresh.setUser(user);
                    fresh.setLesson(lesson);
                    fresh.setIsCompleted(false);
                    return fresh;
                });

        boolean newState = !Boolean.TRUE.equals(lp.getIsCompleted());
        lp.setIsCompleted(newState);
        lp.setCompletedAt(newState ? LocalDateTime.now() : null);
        progressRepository.save(lp);

        // Award or deduct 10 points
        int updatedPts = Math.max(0, user.getPoints() + (newState ? 10 : -10));
        user.setPoints(updatedPts);
        userRepository.save(user);

        if (newState) {
            evaluateBadges(userId);
        }
        return getUserProgress(userId);
    }

    @Override
    @Transactional
    public void evaluateBadges(Long userId) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) return;

        List<Enrollment> enrollments = enrollmentRepository.findByUser_UserId(userId);
        List<LessonProgress> completed = progressRepository.findByUser_UserIdAndIsCompletedTrue(userId);
        List<QuizAttempt> attempts = attemptRepository.findByUser_UserIdOrderByTakenAtDesc(userId);

        int completedCount = completed.size();
        int enrolledCount = enrollments.size();
        int attemptCount = attempts.size();
        boolean hasPerfectScore = attempts.stream()
                .anyMatch(a -> a.getTotalQuestions() > 0 && a.getScore().equals(a.getTotalQuestions()));

        List<Long> completedLessonIds = completed.stream().map(lp -> lp.getLesson().getLessonId()).toList();
        boolean hasCompletedCourse = enrollments.stream().anyMatch(e -> {
            List<Lesson> lessons = e.getCourse().getLessons();
            return !lessons.isEmpty() && lessons.stream().allMatch(l -> completedLessonIds.contains(l.getLessonId()));
        });

        awardIfEligible(user, "first-step", completedCount >= 1);
        awardIfEligible(user, "on-a-roll", completedCount >= 5);
        awardIfEligible(user, "quiz-taker", attemptCount >= 1);
        awardIfEligible(user, "perfect-score", hasPerfectScore);
        awardIfEligible(user, "explorer", enrolledCount >= 3);
        awardIfEligible(user, "graduate", hasCompletedCourse);
    }

    private void awardIfEligible(User user, String badgeCode, boolean condition) {
        if (!condition) return;
        badgeRepository.findByCode(badgeCode).ifPresent(badge -> {
            if (!userBadgeRepository.existsByUser_UserIdAndBadge_BadgeId(user.getUserId(), badge.getBadgeId())) {
                UserBadge ub = new UserBadge();
                ub.setUser(user);
                ub.setBadge(badge);
                ub.setAwardedAt(LocalDateTime.now());
                userBadgeRepository.save(ub);

                Notification notif = new Notification();
                notif.setUser(user);
                notif.setMessage("Badge Unlocked: " + badge.getName() + " — " + badge.getDescription());
                notificationRepository.save(notif);
            }
        });
    }
}
