# LearnGo Backend (Spring Boot 3.3 / Java 17 / MySQL)

Complete REST API for **LearnGo** covering all Must-have, Should-have, and Nice-to-have functional requirements (`[F1]`–`[F16]`) from the project documentation.

## 1. Database Setup
Ensure MySQL 8 is running on port `3306`. The application creates `learngo_db` and all tables automatically (`createDatabaseIfNotExist=true` + `ddl-auto=update`), and seeds 6 badges, 5 sample courses with lessons/materials/quizzes, and a demo student (`student@cit.edu` / `LearnGo2026`).

## 2. Run
```bash
mvn clean install
mvn spring-boot:run
```
Base URL: `http://localhost:8080/api`

## 3. REST Endpoints
- **Auth & Profile**: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/users/{id}`, `PUT /api/auth/users/{id}`
- **Courses**: `GET/POST /api/courses`, `GET/PUT/DELETE /api/courses/{id}`, `GET /api/courses/{id}/lessons`
- **Lessons**: `GET/POST /api/lessons`, `GET/PUT/DELETE /api/lessons/{id}`
- **Learning Materials**: `POST /api/materials`, `GET /api/materials/lesson/{lessonId}`, `DELETE /api/materials/{id}`
- **Quizzes & Auto-Grading**: `GET/POST /api/quizzes`, `GET /api/courses/{courseId}/quizzes`, `GET/DELETE /api/quizzes/{id}`, `POST /api/quizzes/{id}/submit`, `GET /api/users/{userId}/attempts`, `GET /api/attempts/{attemptId}`
- **Enrollment, Progress & Badges**: `GET /api/users/{userId}/progress`, `POST/DELETE /api/users/{userId}/enroll/{courseId}`, `POST /api/users/{userId}/lessons/{lessonId}/toggle`
- **Notifications**: `GET /api/users/{userId}/notifications`, `PUT /api/notifications/{id}/read`, `PUT /api/users/{userId}/notifications/read-all`
- **Lesson Comments**: `GET/POST /api/lessons/{lessonId}/comments`, `DELETE /api/comments/{commentId}`
