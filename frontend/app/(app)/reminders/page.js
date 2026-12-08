"use client";
import Link from "next/link";
import { getLessons, getQuizzes } from "@/lib/api";
import useFetch from "@/hooks/useFetch";
import { useProgress } from "@/context/ProgressContext";
import PageHeader from "@/components/PageHeader";
import PageState from "@/components/PageState";

export default function RemindersPage() {
  const {
    enrolled,
    isCompleted,
    attempts,
    notifications,
    readNotification,
    readAllNotifications,
  } = useProgress();

  const { data, loading, error, reload } = useFetch(async () => {
    const [lessons, quizzes] = await Promise.all([getLessons(), getQuizzes()]);
    return { lessons, quizzes };
  });

  if (loading || error) return <PageState loading={loading} error={error} onRetry={reload} />;

  const pendingLessons = data.lessons.filter(
    (l) => enrolled.includes(l.courseId) && !isCompleted(l.lessonId)
  );
  const attemptedQuizIds = new Set((attempts || []).map((a) => a.quizId));
  const pendingQuizzes = data.quizzes.filter(
    (q) => enrolled.includes(q.courseId) && !attemptedQuizIds.has(q.quizId)
  );
  const unreadCount = (notifications || []).filter((n) => !n.isRead).length;

  return (
    <>
      <PageHeader
        title="Reminders & Notifications"
        subtitle="Incomplete lessons, pending quizzes, and recent activity alerts."
      >
        {unreadCount > 0 && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={readAllNotifications}>
            Mark all alerts read
          </button>
        )}
      </PageHeader>

      <div className="two-col">
        <section>
          <h2 style={{ marginBottom: 14 }}>Unfinished Activities ({pendingLessons.length + pendingQuizzes.length})</h2>
          {pendingLessons.length === 0 && pendingQuizzes.length === 0 ? (
            <div className="card panel"><p>You are all caught up on your enrolled courses!</p></div>
          ) : (
            <div className="stack">
              {pendingLessons.map((lesson) => (
                <div key={`l-${lesson.lessonId}`} className="card panel progress-row">
                  <div>
                    <span className="pill">LESSON</span>
                    <h3 style={{ marginTop: 6 }}>{lesson.title}</h3>
                    <p className="meta">{lesson.courseTitle} · Lesson {lesson.orderNo}</p>
                  </div>
                  <Link href={`/lessons/${lesson.lessonId}`} className="btn btn-ghost btn-sm">Open</Link>
                </div>
              ))}

              {pendingQuizzes.map((quiz) => (
                <div key={`q-${quiz.quizId}`} className="card panel progress-row">
                  <div>
                    <span className="pill pill-dark">QUIZ</span>
                    <h3 style={{ marginTop: 6 }}>{quiz.title}</h3>
                    <p className="meta">{quiz.courseTitle} · {quiz.questionCount} questions</p>
                  </div>
                  <Link href={`/quizzes/${quiz.quizId}`} className="btn btn-sm">Take quiz</Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 style={{ marginBottom: 14 }}>Notifications ({notifications?.length || 0})</h2>
          {!notifications || notifications.length === 0 ? (
            <div className="card panel"><p>No notifications yet.</p></div>
          ) : (
            <div className="stack">
              {notifications.map((n) => (
                <div key={n.notificationId} className="card panel progress-row">
                  <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    {!n.isRead && <span className="unread-dot" style={{ marginTop: 7 }} />}
                    <div>
                      <p style={{ fontWeight: n.isRead ? 400 : 600 }}>{n.message}</p>
                      <p className="meta">{new Date(n.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                  {!n.isRead && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => readNotification(n.notificationId)}
                    >
                      Dismiss
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
