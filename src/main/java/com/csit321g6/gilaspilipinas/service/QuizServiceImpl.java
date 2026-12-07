package com.csit321g6.gilaspilipinas.service;

import com.csit321g6.gilaspilipinas.dto.*;
import com.csit321g6.gilaspilipinas.entity.*;
import com.csit321g6.gilaspilipinas.exception.BadRequestException;
import com.csit321g6.gilaspilipinas.exception.ResourceNotFoundException;
import com.csit321g6.gilaspilipinas.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class QuizServiceImpl implements QuizService {

    private final QuizRepository quizRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final QuizAttemptRepository attemptRepository;
    private final NotificationRepository notificationRepository;
    private final ProgressService progressService;

    public QuizServiceImpl(QuizRepository quizRepository, CourseRepository courseRepository,
                           UserRepository userRepository, QuizAttemptRepository attemptRepository,
                           NotificationRepository notificationRepository, ProgressService progressService) {
        this.quizRepository = quizRepository;
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
        this.attemptRepository = attemptRepository;
        this.notificationRepository = notificationRepository;
        this.progressService = progressService;
    }

    @Override
    @Transactional
    public QuizResponse createQuiz(QuizRequest request) {
        Course course = courseRepository.findById(request.courseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));

        Quiz quiz = new Quiz();
        quiz.setCourse(course);
        quiz.setTitle(request.title().trim());
        quiz.setPassingScore(request.passingScore() != null ? request.passingScore() : 60);

        int qOrder = 1;
        for (QuizQuestionRequest qr : request.questions()) {
            boolean hasCorrect = qr.options().stream().anyMatch(QuizOptionRequest::isCorrect);
            if (!hasCorrect) {
                throw new BadRequestException("Question '" + qr.questionText() + "' must have at least one correct option.");
            }
            Question q = new Question();
            q.setQuiz(quiz);
            q.setQuestionText(qr.questionText().trim());
            q.setOrderNo(qr.orderNo() != null ? qr.orderNo() : qOrder++);

            for (QuizOptionRequest or : qr.options()) {
                Option opt = new Option();
                opt.setQuestion(q);
                opt.setOptionText(or.optionText().trim());
                opt.setIsCorrect(Boolean.TRUE.equals(or.isCorrect()));
                q.getOptions().add(opt);
            }
            quiz.getQuestions().add(q);
        }

        Quiz saved = quizRepository.save(quiz);
        return toQuizResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<QuizResponse> getAllQuizzes() {
        return quizRepository.findAll().stream().map(this::toQuizResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<QuizResponse> getQuizzesByCourse(Long courseId) {
        if (!courseRepository.existsById(courseId)) {
            throw new ResourceNotFoundException("Course not found");
        }
        return quizRepository.findByCourse_CourseId(courseId).stream().map(this::toQuizResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public QuizResponse getQuizById(Long quizId) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found"));
        return toQuizResponse(quiz);
    }

    @Override
    @Transactional
    public void deleteQuiz(Long quizId) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found"));
        quizRepository.delete(quiz);
    }

    @Override
    @Transactional
    public QuizAttemptResponse submitQuiz(Long quizId, QuizSubmitRequest request) {
        User user = userRepository.findById(request.userId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found"));

        QuizAttempt attempt = new QuizAttempt();
        attempt.setUser(user);
        attempt.setQuiz(quiz);
        attempt.setTakenAt(LocalDateTime.now());

        int score = 0;
        int total = quiz.getQuestions().size();
        Map<Long, Long> submittedAnswers = request.answers();

        for (Question q : quiz.getQuestions()) {
            Long selectedOptId = submittedAnswers.get(q.getQuestionId());
            Option selectedOption = null;
            if (selectedOptId != null) {
                selectedOption = q.getOptions().stream()
                        .filter(o -> o.getOptionId().equals(selectedOptId))
                        .findFirst()
                        .orElse(null);
            }
            boolean isCorrect = selectedOption != null && Boolean.TRUE.equals(selectedOption.getIsCorrect());
            if (isCorrect) score++;

            AttemptAnswer ans = new AttemptAnswer();
            ans.setAttempt(attempt);
            ans.setQuestion(q);
            ans.setSelectedOption(selectedOption);
            ans.setIsCorrect(isCorrect);
            attempt.getAnswers().add(ans);
        }

        attempt.setScore(score);
        attempt.setTotalQuestions(total);
        QuizAttempt saved = attemptRepository.save(attempt);

        // Award points (+20 per quiz attempt, +10 bonus if passed)
        int pct = total > 0 ? Math.round((score * 100.0f) / total) : 0;
        int earnedPoints = 20 + (pct >= quiz.getPassingScore() ? 10 : 0);
        user.setPoints(user.getPoints() + earnedPoints);
        userRepository.save(user);

        // Notification & Badge check
        Notification notif = new Notification();
        notif.setUser(user);
        notif.setMessage("Quiz submitted: " + quiz.getTitle() + " — Score: " + score + "/" + total + " (" + pct + "%). +" + earnedPoints + " pts!");
        notificationRepository.save(notif);

        progressService.evaluateBadges(user.getUserId());

        return toAttemptResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<QuizAttemptResponse> getUserAttempts(Long userId) {
        return attemptRepository.findByUser_UserIdOrderByTakenAtDesc(userId).stream()
                .map(this::toAttemptResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public QuizAttemptResponse getAttemptById(Long attemptId) {
        QuizAttempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResourceNotFoundException("Attempt not found"));
        return toAttemptResponse(attempt);
    }

    private QuizResponse toQuizResponse(Quiz q) {
        List<QuizQuestionResponse> qList = q.getQuestions().stream()
                .map(question -> new QuizQuestionResponse(
                        question.getQuestionId(),
                        question.getQuestionText(),
                        question.getOrderNo(),
                        question.getOptions().stream()
                                .map(o -> new QuizOptionResponse(o.getOptionId(), o.getOptionText(), o.getIsCorrect()))
                                .toList()
                )).toList();

        return new QuizResponse(q.getQuizId(), q.getCourse().getCourseId(), q.getCourse().getTitle(),
                q.getTitle(), q.getPassingScore(), qList.size(), qList);
    }

    public QuizAttemptResponse toAttemptResponse(QuizAttempt a) {
        int total = a.getTotalQuestions();
        int pct = total > 0 ? Math.round((a.getScore() * 100.0f) / total) : 0;
        boolean passed = pct >= a.getQuiz().getPassingScore();

        List<AttemptAnswerResponse> answerResponses = a.getAnswers().stream().map(ans -> {
            Question q = ans.getQuestion();
            Option correctOpt = q.getOptions().stream()
                    .filter(o -> Boolean.TRUE.equals(o.getIsCorrect()))
                    .findFirst()
                    .orElse(null);

            return new AttemptAnswerResponse(
                    q.getQuestionId(),
                    q.getQuestionText(),
                    ans.getSelectedOption() != null ? ans.getSelectedOption().getOptionId() : null,
                    ans.getSelectedOption() != null ? ans.getSelectedOption().getOptionText() : "No answer selected",
                    correctOpt != null ? correctOpt.getOptionId() : null,
                    correctOpt != null ? correctOpt.getOptionText() : "",
                    ans.getIsCorrect()
            );
        }).collect(Collectors.toList());

        return new QuizAttemptResponse(
                a.getAttemptId(),
                a.getUser().getUserId(),
                a.getQuiz().getQuizId(),
                a.getQuiz().getTitle(),
                a.getQuiz().getCourse().getCourseId(),
                a.getQuiz().getCourse().getTitle(),
                a.getScore(),
                total,
                pct,
                passed,
                a.getTakenAt(),
                answerResponses
        );
    }
}
