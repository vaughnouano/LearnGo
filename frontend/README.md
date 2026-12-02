# LearnGo Frontend (Next.js)

Monochrome UI built from the team's Figma design, fully wired to the Spring Boot 3.3 REST API.

## Run it
1. Ensure MySQL 8 is running on port `3306` and start the Spring Boot backend (`mvn spring-boot:run`) -> `http://localhost:8080`
2. In this folder:
```bash
npm install
npm run dev
```
3. Open `http://localhost:3000`.
   Demo account seeded by backend: `student@cit.edu` / `LearnGo2026` (or register a new account).

## Implemented Features (`[F1]`–`[F16]`)
- **Authentication & Profile (`[F1]`–`[F3]`)**: `/login`, `/register`, `/profile` connected to `/api/auth` with BCrypt password hashing.
- **Course Catalog & Enrollment (`[F4]`)**: `/catalog`, `/courses/[id]`, `/courses/new`, `/courses/[id]/edit`.
- **Lesson Viewer & Materials (`[F5]`, `[F6]`)**: `/lessons/[id]`, `/courses/[id]/lessons/new`, `/lessons/[id]/edit` with attached documents/links/images.
- **Quizzes & Auto-Grading (`[F7]`–`[F9]`)**: `/courses/[id]/quizzes/new`, `/quizzes/[id]`, `/attempts` with instant score calculation, pass/fail status, and answer review.
- **Progress Dashboard, Search & Reminders (`[F10]`–`[F13]`)**: `/dashboard`, `/search`, `/reminders` with live notification dismissal.
- **Gamification, Offline Study & Discussions (`[F14]`–`[F16]`)**: Points & server-evaluated badges, offline lesson downloads, and per-lesson comment threads.
