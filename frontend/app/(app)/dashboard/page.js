"use client";
import Link from "next/link";
import { getCourses, getLessons } from "@/lib/api";
import useFetch from "@/hooks/useFetch";
import { useAuth } from "@/context/AuthContext";
import { useProgress } from "@/context/ProgressContext";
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
  const badges = progress.badges || [];
  const earnedBadges = badges.filter((b) => b.unlocked).length;
  const recentAttempts = (progress.attempts || []).slice(0, 3);

  let totalEnrolledLessons = 0;
  let completedEnrolledLessons = 0;
  let nextLessonToResume = null;

  enrolledCourses.forEach((course) => {
    const courseLessons = lessonsByCourse[course.courseId] || [];
    totalEnrolledLessons += courseLessons.length;
    courseLessons.forEach((lesson) => {
      if (progress.isCompleted(lesson.lessonId)) {
        completedEnrolledLessons += 1;
      } else if (!nextLessonToResume) {
        nextLessonToResume = { lesson, course };
      }
    });
  });

  const overallPercent = totalEnrolledLessons
    ? Math.round((completedEnrolledLessons / totalEnrolledLessons) * 100)
    : 0;

  return (
    <>
      <style>{`
        .lg-dash-hero {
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
        .lg-dash-hero-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          flex-wrap: wrap;
        }
        .lg-dash-hero .subtitle {
          color: rgba(255, 255, 255, 0.72);
          margin-top: 8px;
          font-size: 1rem;
        }
        .lg-dash-btn-white {
          background: #ffffff;
          color: #0a0a0a;
          border-color: #ffffff;
        }
        .lg-dash-btn-white:hover {
          background: #e6e6e6;
          opacity: 1;
        }
        .lg-dash-btn-outline {
          background: transparent;
          color: #ffffff;
          border-color: rgba(255, 255, 255, 0.36);
        }
        .lg-dash-btn-outline:hover {
          background: rgba(255, 255, 255, 0.12);
          opacity: 1;
        }
        .lg-dash-mastery {
          margin-top: 22px;
          padding: 16px 18px;
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.16);
        }
        .lg-dash-mastery-bar {
          height: 9px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.16);
          margin-top: 10px;
          overflow: hidden;
        }
        .lg-dash-mastery-bar > div {
          height: 100%;
          background: #ffffff;
          border-radius: 999px;
          transition: width 0.25s ease;
        }
        .lg-dash-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 30px;
        }
        .lg-dash-stat {
          background: #ffffff;
          border: 1.5px solid #0a0a0a;
          border-radius: 14px;
          padding: 18px 20px;
          box-shadow: 4px 4px 0 #e6e6e6;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .lg-dash-stat:hover {
          transform: translateY(-2px);
          box-shadow: 5px 5px 0 #0a0a0a;
        }
        .lg-dash-stat-label {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.78rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--muted);
          font-weight: 600;
        }
        .lg-dash-stat strong {
          display: block;
          font-size: 2rem;
          line-height: 1.25;
          margin-top: 6px;
          color: #0a0a0a;
        }
        .lg-dash-course {
          background: #ffffff;
          border: 1.5px solid #0a0a0a;
          border-radius: 16px;
          overflow: hidden;
          transition: transform 0.16s ease, box-shadow 0.16s ease;
        }
        .lg-dash-course:hover {
          transform: translateY(-2px);
          box-shadow: 6px 6px 0 #0a0a0a;
        }
        .lg-dash-course-head {
          background: #0a0a0a;
          color: #ffffff;
          padding: 11px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }
        .lg-dash-course-body {
          padding: 20px 22px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
        }
        .lg-dash-attempt {
          background: #ffffff;
          border: 1.5px solid #e6e6e6;
          border-radius: 14px;
          padding: 18px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .lg-dash-attempt:hover {
          border-color: #0a0a0a;
          box-shadow: 4px 4px 0 #e6e6e6;
        }
        .lg-dash-badge-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 12px;
        }
        .lg-dash-badge {
          border: 1.5px dashed #d4d4d4;
          border-radius: 14px;
          padding: 16px 18px;
          background: #fafafa;
          color: var(--muted);
          display: grid;
          gap: 4px;
        }
        .lg-dash-badge.unlocked {
          border-style: solid;
          border-color: #0a0a0a;
          background: #ffffff;
          color: #0a0a0a;
          box-shadow: 4px 4px 0 #e6e6e6;
        }
        @media (max-width: 860px) {
          .lg-dash-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .lg-dash-hero { padding: 22px 20px; }
        }
        @media (max-width: 520px) {
          .lg-dash-stats { grid-template-columns: 1fr; }
        }
      `}</style>

      <section className="lg-dash-hero">
        <div className="lg-dash-hero-top">
          <div>
            <span
              className="pill"
              style={{
                background: "rgba(255,255,255,0.12)",
                color: "#ffffff",
                borderColor: "rgba(255,255,255,0.25)",
                marginBottom: 10,
              }}
            >
              {user.program || "Student Workspace"}
            </span>
            <h1 style={{ color: "#ffffff" }}>Hello, {user.name}</h1>
            <p className="subtitle">Track your enrolled courses, completed lessons, and recent quiz scores.</p>
          </div>
          <div className="head-actions">
            {nextLessonToResume ? (
              <Link
                href={`/lessons/${nextLessonToResume.lesson.lessonId}`}
                className="btn lg-dash-btn-white"
              >
                Resume learning →
              </Link>
            ) : (
              <Link href="/catalog" className="btn lg-dash-btn-white">
                Browse catalog
              </Link>
            )}
            <Link href="/catalog" className="btn lg-dash-btn-outline">
              All courses
            </Link>
          </div>
        </div>

        <div className="lg-dash-mastery">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
            <strong style={{ color: "#ffffff", fontSize: "0.95rem" }}>
              Overall Learning Progress
            </strong>
            <span style={{ fontSize: "0.86rem", color: "rgba(255,255,255,0.75)" }}>
              {completedEnrolledLessons} of {totalEnrolledLessons}{" "}
              {totalEnrolledLessons === 1 ? "lesson" : "lessons"} completed ({overallPercent}%)
            </span>
          </div>
          <div className="lg-dash-mastery-bar">
            <div style={{ width: `${overallPercent}%` }} />
          </div>
          {nextLessonToResume && (
            <p style={{ fontSize: "0.82rem", color: "rgba(255,255,255,0.68)", marginTop: 10 }}>
              Up next: <strong style={{ color: "#ffffff" }}>{nextLessonToResume.lesson.title}</strong>{" "}
              in {nextLessonToResume.course.code}
            </p>
          )}
        </div>
      </section>

      <div className="lg-dash-stats">
        <div className="lg-dash-stat">
          <div className="lg-dash-stat-label">
            <span>Points</span>
            <span>★</span>
          </div>
          <strong>{progress.points}</strong>
        </div>
        <div className="lg-dash-stat">
          <div className="lg-dash-stat-label">
            <span>Badges earned</span>
            <span>◆</span>
          </div>
          <strong>
            {earnedBadges}
            {badges.length > 0 && (
              <span style={{ fontSize: "0.95rem", fontWeight: 500, color: "var(--muted)" }}>
                {" "}/ {badges.length}
              </span>
            )}
          </strong>
        </div>
        <div className="lg-dash-stat">
          <div className="lg-dash-stat-label">
            <span>Courses enrolled</span>
            <span>▤</span>
          </div>
          <strong>{enrolledCourses.length}</strong>
        </div>
        <div className="lg-dash-stat">
          <div className="lg-dash-stat-label">
            <span>Lessons done</span>
            <span>✓</span>
          </div>
          <strong>{completedEnrolledLessons}</strong>
        </div>
      </div>

      <div className="section-head" style={{ marginTop: 0 }}>
        <div>
          <h2>Enrolled Courses</h2>
          <p className="meta">Pick up right where you left off in your active courses.</p>
        </div>
        <Link href="/catalog" className="btn btn-ghost btn-sm">Browse catalog</Link>
      </div>

      {enrolledCourses.length === 0 ? (
        <div className="card panel center" style={{ borderStyle: "dashed", borderColor: "#bdbdbd" }}>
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
              <article key={course.courseId} className="lg-dash-course">
                <div className="lg-dash-course-head">
                  <span
                    className="code-badge"
                    style={{ borderColor: "#ffffff", color: "#ffffff", background: "rgba(255,255,255,0.12)" }}
                  >
                    {course.code}
                  </span>
                  <span
                    className="pill"
                    style={{ background: "#ffffff", color: "#0a0a0a", borderColor: "#ffffff" }}
                  >
                    {percent === 100 ? "✓ Completed" : `${percent}% complete`}
                  </span>
                </div>
                <div className="lg-dash-course-body">
                  <div className="progress-info" style={{ minWidth: 220 }}>
                    <h3 style={{ marginBottom: 4 }}>{course.title}</h3>
                    <p className="meta">
                      {done} of {courseLessons.length} {courseLessons.length === 1 ? "lesson" : "lessons"} complete
                    </p>
                    <div className="bar">
                      <div style={{ width: `${percent}%`, transition: "width 0.25s ease" }} />
                    </div>
                  </div>
                  <Link href={`/courses/${course.courseId}`} className="btn">
                    Continue →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {recentAttempts.length > 0 && (
        <>
          <div className="section-head">
            <div>
              <h2>Recent Quiz Results</h2>
              <p className="meta">Your latest auto-graded quiz attempts.</p>
            </div>
            <Link href="/attempts" className="btn btn-ghost btn-sm">View all attempts</Link>
          </div>
          <div className="stack">
            {recentAttempts.map((a) => (
              <div key={a.attemptId} className="lg-dash-attempt">
                <div>
                  <h3 style={{ marginBottom: 2 }}>{a.quizTitle}</h3>
                  <p className="meta">{a.courseTitle} · {new Date(a.takenAt).toLocaleString()}</p>
                </div>
                <div className="head-actions" style={{ alignItems: "center" }}>
                  <span className={a.passed ? "pill pill-dark" : "pill pill-fail"}>
                    {a.passed ? "✓ PASSED" : "NEEDS REVIEW"}
                  </span>
                  <span className="pill" style={{ background: "#ffffff", borderColor: "#0a0a0a" }}>
                    {a.score} / {a.totalQuestions} ({a.percentage}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {badges.length > 0 && (
        <>
          <div className="section-head">
            <div>
              <h2>Milestones &amp; Badges</h2>
              <p className="meta">Earn points and unlock monochrome milestone badges as you learn.</p>
            </div>
          </div>
          <div className="lg-dash-badge-grid">
            {badges.map((b) => (
              <div key={b.badgeId || b.name} className={b.unlocked ? "lg-dash-badge unlocked" : "lg-dash-badge"}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <strong>{b.name}</strong>
                  <span className={b.unlocked ? "pill pill-dark" : "pill"}>
                    {b.unlocked ? "Unlocked" : "Locked"}
                  </span>
                </div>
                <span style={{ fontSize: "0.82rem", color: "var(--muted)" }}>{b.description}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
