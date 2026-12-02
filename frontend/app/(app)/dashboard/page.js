"use client";
import Link from "next/link";
import { getCourses, getLessons } from "@/lib/api";
import useFetch from "@/hooks/useFetch";
import { useAuth } from "@/context/AuthContext";
import { useProgress } from "@/context/ProgressContext";
import PageHeader from "@/components/PageHeader";
import PageState from "@/components/PageState";

export default function DashboardPage() {
  const { user } = useAuth();
  const progress = useProgress();

  const { data, loading, error, reload } = useFetch(async () => {
    const [courses, lessons] = await Promise.all([getCourses(), getLessons()]);
    return { courses, lessons };
  });

  if (loading || error) return <PageState loading={loading} error={error} onRetry={reload} />;

  const { courses, lessons } = data;
  const lessonsByCourse = {};
  lessons.forEach((l) => {
    (lessonsByCourse[l.courseId] ||= []).push(l);
  });

  const enrolledCourses = courses.filter((c) => progress.isEnrolled(c.courseId));
  const earnedBadges = (progress.badges || []).filter((b) => b.unlocked).length;
  const recentAttempts = (progress.attempts || []).slice(0, 3);

  return (
    <>
      <PageHeader title={`Hello, ${user.name}`} subtitle={`${user.program || "Student"} · Track your enrolled courses and quiz scores.`} />

      <div className="stats">
        <div className="card stat"><p>Points</p><strong>{progress.points}</strong></div>
        <div className="card stat"><p>Badges earned</p><strong>{earnedBadges}</strong></div>
        <div className="card stat"><p>Courses enrolled</p><strong>{enrolledCourses.length}</strong></div>
      </div>

      <div className="section-head" style={{ marginTop: 0 }}>
        <h2>Enrolled Courses</h2>
        <Link href="/catalog" className="btn btn-ghost btn-sm">Browse catalog</Link>
      </div>

      {enrolledCourses.length === 0 ? (
        <div className="card panel center">
          <p>You are not enrolled in any course yet.</p>
          <Link href="/catalog" className="btn">Browse catalog</Link>
        </div>
      ) : (
        <div className="stack">
          {enrolledCourses.map((course) => {
            const courseLessons = lessonsByCourse[course.courseId] || [];
            const done = courseLessons.filter((l) => progress.isCompleted(l.lessonId)).length;
            const percent = courseLessons.length ? Math.round((done / courseLessons.length) * 100) : 0;
            return (
              <div key={course.courseId} className="card panel progress-row">
                <div className="progress-info">
                  <span className="code-badge">{course.code}</span>
                  <h3 style={{ marginTop: 6 }}>{course.title}</h3>
                  <p className="meta">{done} of {courseLessons.length} lessons complete ({percent}%)</p>
                  <div className="bar"><div style={{ width: `${percent}%` }} /></div>
                </div>
                <Link href={`/courses/${course.courseId}`} className="btn">Continue</Link>
              </div>
            );
          })}
        </div>
      )}

      {recentAttempts.length > 0 && (
        <>
          <div className="section-head">
            <h2>Recent Quiz Results</h2>
            <Link href="/attempts" className="btn btn-ghost btn-sm">View all attempts</Link>
          </div>
          <div className="stack">
            {recentAttempts.map((a) => (
              <div key={a.attemptId} className="card panel progress-row">
                <div>
                  <h3>{a.quizTitle}</h3>
                  <p className="meta">{a.courseTitle} · {new Date(a.takenAt).toLocaleString()}</p>
                </div>
                <div className="head-actions" style={{ alignItems: "center" }}>
                  <span className={a.passed ? "pill pill-pass" : "pill pill-fail"}>
                    {a.passed ? "PASSED" : "NEEDS REVIEW"}
                  </span>
                  <strong>{a.score} / {a.totalQuestions} ({a.percentage}%)</strong>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
