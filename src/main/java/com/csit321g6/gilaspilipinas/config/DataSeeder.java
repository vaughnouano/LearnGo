package com.csit321g6.gilaspilipinas.config;

import com.csit321g6.gilaspilipinas.entity.*;
import com.csit321g6.gilaspilipinas.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final BadgeRepository badgeRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;

    public DataSeeder(BadgeRepository badgeRepository, CourseRepository courseRepository, UserRepository userRepository) {
        this.badgeRepository = badgeRepository;
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedBadges();
        seedDemoStudent();
        seedSampleCourses();
    }

    private void seedBadges() {
        if (badgeRepository.count() > 0) return;
        List<Badge> badges = List.of(
                createBadge("first-step", "First Step", "Complete your first lesson", "Complete >= 1 lesson"),
                createBadge("on-a-roll", "On a Roll", "Complete 5 lessons", "Complete >= 5 lessons"),
                createBadge("quiz-taker", "Quiz Taker", "Submit your first quiz", "Submit >= 1 quiz"),
                createBadge("perfect-score", "Perfect Score", "Score 100% on a quiz", "Achieve 100% on any quiz"),
                createBadge("explorer", "Explorer", "Enroll in 3 courses", "Enroll in >= 3 courses"),
                createBadge("graduate", "Graduate", "Finish every lesson in a course", "Complete 100% of a course")
        );
        badgeRepository.saveAll(badges);
    }

    private Badge createBadge(String code, String name, String desc, String criteria) {
        Badge b = new Badge();
        b.setCode(code);
        b.setName(name);
        b.setDescription(desc);
        b.setCriteria(criteria);
        return b;
    }

    private void seedDemoStudent() {
        if (userRepository.existsByEmail("student@cit.edu")) return;
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        User demo = new User();
        demo.setFullName("Yesha Kangel Hermosilla");
        demo.setEmail("student@cit.edu");
        demo.setPasswordHash(encoder.encode("LearnGo2026"));
        demo.setProgram("BS Information Technology");
        demo.setPoints(0);
        userRepository.save(demo);
    }

    private void seedSampleCourses() {
        if (courseRepository.count() > 0) return;

        // 5 Sample Courses matching SMART Objective #2 in project documentation
        Course c1 = buildCourse("CSIT321", "Applications Development & Emerging Tech",
                "Full-stack web and mobile application architecture using Spring Boot REST APIs and Next.js.");
        Lesson c1l1 = addLesson(c1, 1, "Introduction to Full-Stack Architecture",
                "Modern web applications separate the frontend client (Next.js / React) from the backend REST API (Spring Boot). Communication happens over HTTP using JSON payloads.");
        addMaterial(c1l1, "CSIT321_Week1_Slides.pdf", "https://docs.spring.io/spring-boot/index.html", "PDF");
        addMaterial(c1l1, "REST_API_Cheatsheet.link", "https://restfulapi.net/", "LINK");
        Lesson c1l2 = addLesson(c1, 2, "Designing Normalized Relational Schemas",
                "An Entity-Relationship Diagram (ERD) maps business entities such as User, Course, Lesson, and Quiz into relational tables connected via primary and foreign keys.");
        addMaterial(c1l2, "LearnGo_ERD_Reference.png", "https://www.mysql.com/products/workbench/", "IMAGE");
        addQuiz(c1, "CSIT321 Module 1 Quiz", 70, List.of(
                q("Which format is standard for Spring Boot REST API payloads?", 1,
                        opt("JSON", true), opt("CSV", false), opt("YAML", false), opt("Binary XML", false)),
                q("What annotation maps a Java class to a database table in JPA?", 2,
                        opt("@Entity", true), opt("@Service", false), opt("@RestController", false), opt("@Bean", false)),
                q("Which HTTP status code indicates a resource was successfully created?", 3,
                        opt("201 Created", true), opt("200 OK", false), opt("404 Not Found", false), opt("409 Conflict", false))
        ));

        Course c2 = buildCourse("CSIT340", "Industry Elective: Modern Frontend",
                "Component-driven UI development with React Hooks, Context API, and Next.js App Router.");
        Lesson c2l1 = addLesson(c2, 1, "React State & Controlled Forms",
                "Controlled inputs bind their value directly to React state via useState, enabling real-time validation before submitting requests to the server.");
        addMaterial(c2l1, "React_Hooks_Guide.link", "https://react.dev/reference/react", "LINK");
        Lesson c2l2 = addLesson(c2, 2, "Dynamic Routing in Next.js App Router",
                "Folder names wrapped in square brackets like [id] create dynamic URL segments accessed through the useParams() hook.");
        addQuiz(c2, "Next.js & React Fundamentals Quiz", 60, List.of(
                q("Which hook reads dynamic route parameters like [id] in Next.js?", 1,
                        opt("useParams()", true), opt("useEffect()", false), opt("useRef()", false), opt("useMemo()", false)),
                q("Which directive marks a Next.js component as a Client Component?", 2,
                        opt("\"use client\"", true), opt("\"use server\"", false), opt("\"use strict\"", false), opt("\"use browser\"", false))
        ));

        Course c3 = buildCourse("IT224", "Information Management & MySQL",
                "Relational database modeling, SQL queries, indexing, and transaction integrity.");
        Lesson c3l1 = addLesson(c3, 1, "Primary Keys, Foreign Keys & Constraints",
                "Foreign keys enforce referential integrity between parent and child tables, preventing orphan records during updates and deletes.");
        addQuiz(c3, "Database Integrity Check", 60, List.of(
                q("Which constraint ensures every value in a column is distinct?", 1,
                        opt("UNIQUE", true), opt("NOT NULL", false), opt("DEFAULT", false), opt("CHECK", false)),
                q("What does CASCADE DELETE do on a parent-child relationship?", 2,
                        opt("Automatically deletes child rows when the parent is deleted", true),
                        opt("Prevents deleting any row", false),
                        opt("Sets the primary key to NULL", false),
                        opt("Backs up the table first", false))
        ));

        Course c4 = buildCourse("NET201", "Data Communications & Networking",
                "Fundamentals of TCP/IP, HTTP/HTTPS protocols, DNS resolution, and mobile connectivity.");
        Lesson c4l1 = addLesson(c4, 1, "How HTTP Request-Response Cycles Work",
                "Every API call sends a method (GET, POST, PUT, DELETE), headers, and optional JSON body, receiving a status code and response payload.");
        addQuiz(c4, "HTTP & Web Protocols Quiz", 60, List.of(
                q("Which HTTP method is idempotent and used to update an existing record?", 1,
                        opt("PUT", true), opt("POST", false), opt("CONNECT", false), opt("TRACE", false)),
                q("What does CORS stand for?", 2,
                        opt("Cross-Origin Resource Sharing", true),
                        opt("Centralized Object Routing System", false),
                        opt("Client Origin Request Security", false),
                        opt("Cached Object Response Service", false))
        ));

        Course c5 = buildCourse("HCI101", "Mobile-First UI/UX Principles",
                "Designing lightweight, accessible, high-contrast interfaces optimized for smartphone screens.");
        Lesson c5l1 = addLesson(c5, 1, "Designing for Small Screens & Low Bandwidth",
                "High-contrast monochrome palettes, clear typography, and minimal asset payloads keep mobile learning apps fast even on unstable cellular data.");
        addQuiz(c5, "Mobile UX Design Quiz", 60, List.of(
                q("Why is a lightweight monochrome UI beneficial for mobile learning?", 1,
                        opt("High legibility and fast rendering on mobile devices", true),
                        opt("It disables CSS media queries", false),
                        opt("It prevents database queries", false),
                        opt("It requires 4K monitors", false))
        ));

        courseRepository.saveAll(List.of(c1, c2, c3, c4, c5));
    }

    private Course buildCourse(String code, String title, String desc) {
        Course c = new Course();
        c.setCode(code);
        c.setTitle(title);
        c.setDescription(desc);
        return c;
    }

    private Lesson addLesson(Course c, int orderNo, String title, String content) {
        Lesson l = new Lesson();
        l.setCourse(c);
        l.setOrderNo(orderNo);
        l.setTitle(title);
        l.setContent(content);
        c.getLessons().add(l);
        return l;
    }

    private void addMaterial(Lesson l, String name, String url, String type) {
        Material m = new Material();
        m.setLesson(l);
        m.setFileName(name);
        m.setFileUrl(url);
        m.setFileType(type);
        l.getMaterials().add(m);
    }

    private void addQuiz(Course c, String title, int passingScore, List<Question> questions) {
        Quiz q = new Quiz();
        q.setCourse(c);
        q.setTitle(title);
        q.setPassingScore(passingScore);
        for (Question question : questions) {
            question.setQuiz(q);
            q.getQuestions().add(question);
        }
        c.getQuizzes().add(q);
    }

    private Question q(String text, int orderNo, Option... options) {
        Question question = new Question();
        question.setQuestionText(text);
        question.setOrderNo(orderNo);
        for (Option o : options) {
            o.setQuestion(question);
            question.getOptions().add(o);
        }
        return question;
    }

    private Option opt(String text, boolean correct) {
        Option o = new Option();
        o.setOptionText(text);
        o.setIsCorrect(correct);
        return o;
    }
}
