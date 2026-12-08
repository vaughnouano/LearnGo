"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { getCourse, getCourseLessons, getCourseQuizzes, deleteLesson, deleteCourse, deleteQuiz } from "@/lib/api";
import useFetch from "@/hooks/useFetch";
import { useProgress } from "@/context/ProgressContext";
import PageState from "@/components/PageState";

export default function CourseDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { isEnrolled, enroll, unenroll, isCompleted, attempts } = useProgress();
  const course = useFetch(() => getCourse(id), [id]);
  const lessons = useFetch(() => getCourseLessons(id), [id]);
  const quizzes = useFetch(() => getCourseQuizzes(id), [id]);
  const [actionError, setActionError] = useState("");
  const [busyEnroll, setBusyEnroll] = useState(false);

  async function handleEnrollToggle(courseId, enrolled) {
    setBusyEnroll(true);
    setActionError("");
    try {
      if (enrolled) await unenroll(courseId);
      else await enroll(courseId);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyEnroll(false);
    }
  }

  async function handleDeleteLesson(lesson) {
    if (!confirm(`Delete lesson "${lesson.title}"?`)) return;
    try {
      await deleteLesson(lesson.lessonId);
      lessons.setData((prev) => prev.filter((l) => l.lessonId !== lesson.lessonId));
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function handleDeleteQuiz(quiz) {
    if (!confirm(`Delete quiz "${quiz.title}"?`)) return;
    try {
      await deleteQuiz(quiz.quizId);
      quizzes.setData((prev) => prev.filter((q) => q.quizId !== quiz.quizId));
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function handleDeleteCourse() {
    if (!confirm(`Delete "${course.data.title}" and all of its lessons and quizzes?`)) return;
    try {
      await deleteCourse(id);
      router.push("/catalog");
    } catch (err) {
      setActionError(err.message);
    }
  }

  if (course.loading || lessons.loading || quizzes.loading) return <PageState loading />;
  if (course.error || lessons.error || quizzes.error) {
    return (
      <PageState
        error={course.error || lessons.error || quizzes.error}
        onRetry={() => { course.reload(); lessons.reload(); quizzes.reload(); }}
      />
    );
  }

  const c = course.data;
  const courseId = c.courseId;
  const enrolled = isEnrolled(courseId);
  const totalLessons = lessons.data.length;
  const done = lessons.data.filter((l) => isCompleted(l.lessonId)).length;
  const progressPct = totalLessons > 0 ? Math.round((done / totalLessons) * 100) : 0;
  const nextLesson = lessons.data.find((l) => !isCompleted(l.lessonId)) || lessons.data[0];

  return (
    <>
      <style>{`
        .lg-course-hero {
          background-color: #0a0a0a;
          background-image:
            linear-gradient(to right, rgba(255, 255, 255, 0.06) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.06) 1px, transparent 1px);
          background-size: 28px 28px;
          color: #ffffff;
          border-radius: 18px;
          padding: 30px 32px;
          margin-bottom: 26px;
          border: 1.5px solid #0a0a0a;
          box-shadow: 6px 6px 0 #d4d4d4;
        }
        .lg-course-hero .subtitle {
          color: rgba(255, 255, 255, 0.74);
          margin-top: 10px;
          max-width: 680px;
        }
        .lg-hero-progress {
          margin-top: 24px;
          padding-top: 20px;
          border-top: 1px solid rgba(255, 255, 255, 0.16);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
        }
        .lg-hero-bar {
          height: 9px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.18);
          margin-top: 10px;
          overflow: hidden;
        }
        .lg-hero-bar > div {
          height: 100%;
          background: #ffffff;
          border-radius: 999px;
          transition: width 0.25s ease;
        }
        .lg-btn-white {
          background: #ffffff;
          color: #0a0a0a;
          border-color: #ffffff;
        }
        .lg-btn-white:hover {
          background: #e6e6e6;
          opacity: 1;
        }
        .lg-btn-outline-light {
          background: transparent;
          color: #ffffff;
          border-color: rgba(255, 255, 255, 0.38);
        }
        .lg-btn-outline-light:hover {
          background: rgba(255, 255, 255, 0.12);
          opacity: 1;
        }
        .lg-lesson-row {
          border: 1.5px solid #e6e6e6;
          border-radius: 14px;
          background: #ffffff;
          transition: border-color 0.15s, transform 0.15s, box-shadow 0.15s;
        }
        .lg-lesson-row:hover {
          border-color: #0a0a0a;
          transform: translateX(2px);
          box-shadow: 4px 4px 0 #e6e6e6;
        }
        .lg-quiz-card {
          border: 1.5px solid #e6e6e6;
          border-radius: 14px;
          background: #ffffff;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .lg-quiz-card:hover {
          border-color: #0a0a0a;
          box-shadow: 4px 4px 0 #e6e6e6;
        }
        @media (max-width: 680px) {
          .lg-course-hero { padding: 22px 20px; }
        }
      `}</style>

      <Link href="/catalog" className="back">← Back to catalog</Link>

      <section className="lg-course-hero">
        <div className="page-head" style={{ marginBottom: 0 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
              <span
                className="code-badge"
                style={{ borderColor: "#ffffff", color: "#ffffff", background: "rgba(255,255,255,0.12)" }}
              >
                {c.code}
              </span>
              <span
                className="pill"
                style={
                  enrolled
                    ? { background: "#ffffff", color: "#0a0a0a", borderColor: "#ffffff" }
                    : { background: "transparent", color: "rgba(255,255,255,0.8)", borderColor: "rgba(255,255,255,0.3)" }
                }
              >
                {enrolled ? "✓ Enrolled" : "Not enrolled"}
              </span>
              <span
                className="pill"
                style={{ background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.8)", borderColor: "rgba(255,255,255,0.18)" }}
              >
                {totalLessons} {totalLessons === 1 ? "lesson" : "lessons"} · {quizzes.data.length} {quizzes.data.length === 1 ? "quiz" : "quizzes"}
              </span>
            </div>
            <h1 style={{ color: "#ffffff" }}>{c.title}</h1>
            <p className="subtitle">{c.description || "No description yet."}</p>
          </div>
          <div className="head-actions">
            <button
              className={enrolled ? "btn lg-btn-outline-light" : "btn lg-btn-white"}
              disabled={busyEnroll}
              onClick={() => handleEnrollToggle(courseId, enrolled)}
            >
              {busyEnroll ? "Updating…" : enrolled ? "Unenroll" : "Enroll in course"}
            </button>
          </div>
        </div>

        {enrolled ? (
          <div className="lg-hero-progress">
            <div className="progress-info" style={{ minWidth: 220 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
                <strong style={{ color: "#ffffff" }}>Course progress</strong>
                <span style={{ fontSize: "0.86rem", color: "rgba(255,255,255,0.75)" }}>
                  {done} of {totalLessons} {totalLessons === 1 ? "lesson" : "lessons"} complete ({progressPct}%)
                </span>
              </div>
              <div className="lg-hero-bar">
                <div style={{ width: `${progressPct}%` }} />
              </div>
            </div>
            {nextLesson && (
              <Link href={`/lessons/${nextLesson.lessonId}`} className="btn lg-btn-white btn-sm">
                {done === totalLessons ? "Review first lesson" : done > 0 ? "Continue learning →" : "Start learning →"}
              </Link>
            )}
          </div>
        ) : (
          <div className="lg-hero-progress">
            <span style={{ fontSize: "0.92rem", color: "rgba(255,255,255,0.78)" }}>
              Enroll in this course to unlock lessons, download learning materials, and take quizzes.
            </span>
            <button
              type="button"
              className="btn lg-btn-white btn-sm"
              disabled={busyEnroll}
              onClick={() => handleEnrollToggle(courseId, false)}
            >
              {busyEnroll ? "Enrolling…" : "Enroll now"}
            </button>
          </div>
        )}
      </section>

      {actionError && <div className="alert alert-error" style={{ marginBottom: 20 }}>{actionError}</div>}

      <div className="section-head">
        <div>
          <h2>Lessons ({lessons.data.length})</h2>
          {enrolled && <p className="meta">{done} of {lessons.data.length} complete</p>}
        </div>
        <div className="head-actions">
          <Link href={`/courses/${id}/edit`} className="btn btn-ghost btn-sm">Edit course</Link>
          <button className="btn btn-danger btn-sm" onClick={handleDeleteCourse}>Delete course</button>
          <Link href={`/courses/${id}/lessons/new`} className="btn btn-sm">+ Add lesson</Link>
        </div>
      </div>

      {lessons.data.length === 0 ? (
        <div className="card panel center" style={{ borderStyle: "dashed", borderColor: "#bdbdbd" }}>
          <p>No lessons yet. Add the first one!</p>
        </div>
      ) : (
        <ol className="lesson-list">
          {lessons.data.map((lesson) => (
            <li key={lesson.lessonId} className="lesson-row lg-lesson-row">
              <span className={isCompleted(lesson.lessonId) ? "order done" : "order"}>
                {isCompleted(lesson.lessonId) ? "✓" : lesson.orderNo}
              </span>
              {enrolled ? (
                <Link href={`/lessons/${lesson.lessonId}`} className="lesson-title">
                  {lesson.title}
                  {lesson.materials?.length > 0 && (
                    <span className="pill" style={{ marginLeft: 10, fontWeight: 500 }}>
                      {lesson.materials.length} {lesson.materials.length === 1 ? "material" : "materials"}
                    </span>
                  )}
                </Link>
              ) : (
                <span className="lesson-title muted">{lesson.title} (Enroll to unlock)</span>
              )}
              <div className="row-actions">
                <Link href={`/lessons/${lesson.lessonId}/edit`} className="btn btn-ghost btn-sm">Edit</Link>
                <button className="btn btn-danger btn-sm" onClick={() => handleDeleteLesson(lesson)}>Delete</button>
              </div>
            </li>
          ))}
        </ol>
      )}

      {/* Quizzes Section [F7, F8] */}
      <div className="section-head">
        <div>
          <h2>Course Quizzes ({quizzes.data.length})</h2>
          <p className="meta">Auto-graded assessments for this course.</p>
        </div>
        <div className="head-actions">
          <Link href={`/courses/${id}/quizzes/new`} className="btn btn-sm">+ Create quiz</Link>
        </div>
      </div>

      {quizzes.data.length === 0 ? (
        <div className="card panel center" style={{ borderStyle: "dashed", borderColor: "#bdbdbd" }}>
          <p>No quizzes yet for this course.</p>
        </div>
      ) : (
        <div className="stack">
          {quizzes.data.map((quiz) => {
            const quizAttempts = (attempts || []).filter((a) => a.quizId === quiz.quizId);
            const best = quizAttempts.reduce((max, a) => Math.max(max, a.percentage), -1);
            return (
              <div key={quiz.quizId} className="panel progress-row lg-quiz-card">
                <div>
                  <h3>{quiz.title}</h3>
                  <p className="meta">
                    {quiz.questionCount} {quiz.questionCount === 1 ? "question" : "questions"} · Passing score: {quiz.passingScore}%
                    {best >= 0 ? ` · Best score: ${best}%` : ""}
                  </p>
                </div>
                <div className="row-actions">
                  {enrolled ? (
                    <Link href={`/quizzes/${quiz.quizId}`} className="btn btn-sm">
                      {quizAttempts.length > 0 ? "Retake quiz" : "Take quiz"}
                    </Link>
                  ) : (
                    <button className="btn btn-ghost btn-sm" disabled>Enroll to take</button>
                  )}
                  <button className="btn btn-danger btn-sm" onClick={() => handleDeleteQuiz(quiz)}>Delete</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
