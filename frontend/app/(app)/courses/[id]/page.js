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
  const done = lessons.data.filter((l) => isCompleted(l.lessonId)).length;

  return (
    <>
      <Link href="/catalog" className="back">← Back to catalog</Link>

      <div className="page-head">
        <div>
          <span className="code-badge">{c.code}</span>
          <h1>{c.title}</h1>
          <p className="subtitle">{c.description || "No description yet."}</p>
        </div>
        <div className="head-actions">
          <button
            className={enrolled ? "btn btn-ghost" : "btn"}
            disabled={busyEnroll}
            onClick={() => handleEnrollToggle(courseId, enrolled)}
          >
            {busyEnroll ? "Updating…" : enrolled ? "Unenroll" : "Enroll in course"}
          </button>
        </div>
      </div>

      {actionError && <div className="alert alert-error">{actionError}</div>}

      {!enrolled && (
        <div className="alert" style={{ marginBottom: 20 }}>
          Enroll in this course to open lessons, download learning materials, and take quizzes.
        </div>
      )}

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
        <div className="card panel"><p>No lessons yet. Add the first one!</p></div>
      ) : (
        <ol className="lesson-list">
          {lessons.data.map((lesson) => (
            <li key={lesson.lessonId} className="card lesson-row">
              <span className={isCompleted(lesson.lessonId) ? "order done" : "order"}>
                {isCompleted(lesson.lessonId) ? "✓" : lesson.orderNo}
              </span>
              {enrolled ? (
                <Link href={`/lessons/${lesson.lessonId}`} className="lesson-title">
                  {lesson.title}
                  {lesson.materials?.length > 0 && (
                    <span className="meta" style={{ marginLeft: 8, fontWeight: 400 }}>
                      ({lesson.materials.length} {lesson.materials.length === 1 ? "material" : "materials"})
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
        <div className="card panel"><p>No quizzes yet for this course.</p></div>
      ) : (
        <div className="stack">
          {quizzes.data.map((quiz) => {
            const quizAttempts = (attempts || []).filter((a) => a.quizId === quiz.quizId);
            const best = quizAttempts.reduce((max, a) => Math.max(max, a.percentage), -1);
            return (
              <div key={quiz.quizId} className="card panel progress-row">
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
