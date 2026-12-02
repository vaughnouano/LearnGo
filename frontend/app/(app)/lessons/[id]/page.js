"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  getLesson,
  getCourseLessons,
  deleteLesson,
  addMaterial,
  deleteMaterial,
  getLessonComments,
  addLessonComment,
  deleteLessonComment,
} from "@/lib/api";
import useFetch from "@/hooks/useFetch";
import { useAuth } from "@/context/AuthContext";
import { useProgress } from "@/context/ProgressContext";
import PageState from "@/components/PageState";

export default function LessonPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const {
    isEnrolled,
    enroll,
    loadingProgress,
    isCompleted,
    toggleLesson,
    isSavedOffline,
    saveLessonOffline,
    removeLessonOffline,
    offlineLessons,
  } = useProgress();

  const [actionError, setActionError] = useState("");
  const [busyComplete, setBusyComplete] = useState(false);

  // Material form state [F6]
  const [showMatForm, setShowMatForm] = useState(false);
  const [matForm, setMatForm] = useState({ fileName: "", fileUrl: "", fileType: "PDF" });
  const [matSaving, setMatSaving] = useState(false);

  // Comment form state [F16]
  const [commentText, setCommentText] = useState("");
  const [commentSaving, setCommentSaving] = useState(false);

  const { data, setData, loading, error, reload } = useFetch(async () => {
    try {
      const [lesson, comments] = await Promise.all([getLesson(id), getLessonComments(id)]);
      const siblings = await getCourseLessons(lesson.courseId);
      return { lesson, siblings, comments, offlineMode: false };
    } catch (err) {
      // [F15] Fallback to saved offline copy when server cannot be reached
      const cached = offlineLessons?.[id];
      if (cached) {
        return { lesson: cached, siblings: [cached], comments: [], offlineMode: true };
      }
      throw err;
    }
  }, [id]);

  if (loading || error) return <PageState loading={loading} error={error} onRetry={reload} />;

  const { lesson, siblings, comments, offlineMode } = data;
  if (!offlineMode && !loadingProgress && !isEnrolled(lesson.courseId)) {
    return (
      <div className="narrow">
        <Link href={`/courses/${lesson.courseId}`} className="back">← {lesson.courseTitle}</Link>
        <div className="card panel center">
          <h2>Enrollment Required</h2>
          <p className="muted">You must enroll in {lesson.courseTitle} before viewing its lessons.</p>
          <div className="head-actions">
            <button type="button" className="btn" onClick={() => enroll(lesson.courseId)}>Enroll now</button>
            <Link href={`/courses/${lesson.courseId}`} className="btn btn-ghost">Course details</Link>
          </div>
        </div>
      </div>
    );
  }
  const index = siblings.findIndex((l) => l.lessonId === lesson.lessonId);
  const prev = siblings[index - 1];
  const next = siblings[index + 1];
  const savedOffline = isSavedOffline(lesson.lessonId);

  async function handleToggleComplete() {
    setBusyComplete(true);
    setActionError("");
    try {
      await toggleLesson(lesson.lessonId);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyComplete(false);
    }
  }

  async function handleDelete() {
    if (!confirm(`Delete lesson "${lesson.title}"?`)) return;
    try {
      await deleteLesson(lesson.lessonId);
      router.push(`/courses/${lesson.courseId}`);
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function handleAddMaterial(e) {
    e.preventDefault();
    if (!matForm.fileName.trim() || !matForm.fileUrl.trim()) {
      return setActionError("Material file name and URL are required.");
    }
    setMatSaving(true);
    setActionError("");
    try {
      const created = await addMaterial({
        lessonId: lesson.lessonId,
        fileName: matForm.fileName.trim(),
        fileUrl: matForm.fileUrl.trim(),
        fileType: matForm.fileType,
      });
      setData((prevData) => ({
        ...prevData,
        lesson: {
          ...prevData.lesson,
          materials: [...(prevData.lesson.materials || []), created],
        },
      }));
      setMatForm({ fileName: "", fileUrl: "", fileType: "PDF" });
      setShowMatForm(false);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setMatSaving(false);
    }
  }

  async function handleDeleteMaterial(materialId) {
    if (!confirm("Remove this attached material?")) return;
    try {
      await deleteMaterial(materialId);
      setData((prevData) => ({
        ...prevData,
        lesson: {
          ...prevData.lesson,
          materials: (prevData.lesson.materials || []).filter((m) => m.materialId !== materialId),
        },
      }));
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function handlePostComment(e) {
    e.preventDefault();
    if (!commentText.trim()) return;
    setCommentSaving(true);
    setActionError("");
    try {
      const added = await addLessonComment(lesson.lessonId, {
        userId: user.userId,
        commentText: commentText.trim(),
      });
      setData((prevData) => ({
        ...prevData,
        comments: [...prevData.comments, added],
      }));
      setCommentText("");
    } catch (err) {
      setActionError(err.message);
    } finally {
      setCommentSaving(false);
    }
  }

  async function handleDeleteComment(commentId) {
    try {
      await deleteLessonComment(commentId);
      setData((prevData) => ({
        ...prevData,
        comments: prevData.comments.filter((c) => c.commentId !== commentId),
      }));
    } catch (err) {
      setActionError(err.message);
    }
  }

  function handleDownloadOfflineFile() {
    const lines = [
      `${lesson.courseTitle} — Lesson ${lesson.orderNo}: ${lesson.title}`,
      "=".repeat(60),
      "",
      lesson.content || "",
      "",
      "Attached Materials:",
      ...(lesson.materials || []).map((m) => `- [${m.fileType}] ${m.fileName}: ${m.fileUrl}`),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${lesson.title.replace(/[^a-z0-9]+/gi, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    saveLessonOffline(lesson);
  }

  return (
    <article className="narrow">
      <Link href={`/courses/${lesson.courseId}`} className="back">← {lesson.courseTitle}</Link>

      {offlineMode && (
        <div className="alert" style={{ marginBottom: 16 }}>
          Offline Mode: Viewing cached lesson saved on your device.
        </div>
      )}

      <div className="page-head">
        <div>
          <p className="meta">Lesson {lesson.orderNo} of {siblings.length}</p>
          <h1>{lesson.title}</h1>
        </div>
        <div className="head-actions">
          <button
            type="button"
            className={savedOffline ? "btn btn-ghost btn-sm" : "btn btn-ghost btn-sm"}
            onClick={() => (savedOffline ? removeLessonOffline(lesson.lessonId) : handleDownloadOfflineFile())}
          >
            {savedOffline ? "✓ Saved Offline" : "↓ Save Offline"}
          </button>
          <Link href={`/lessons/${lesson.lessonId}/edit`} className="btn btn-ghost btn-sm">Edit</Link>
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete</button>
        </div>
      </div>

      {actionError && <div className="alert alert-error" style={{ marginBottom: 16 }}>{actionError}</div>}

      <div className="card lesson-content">{lesson.content || "This lesson has no content yet."}</div>

      {/* Attached Learning Materials [F6, F15] */}
      <section className="card panel" style={{ marginTop: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <div>
            <h3>Learning Materials ({lesson.materials?.length || 0})</h3>
            <p className="meta">Documents, slides, images, and reference links attached to this lesson.</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowMatForm((v) => !v)}>
            {showMatForm ? "Cancel" : "+ Attach material"}
          </button>
        </div>

        {showMatForm && (
          <form onSubmit={handleAddMaterial} className="form" style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--line)" }}>
            <label>
              File / Material Name
              <input
                value={matForm.fileName}
                onChange={(e) => setMatForm((p) => ({ ...p, fileName: e.target.value }))}
                placeholder="Week_2_Lecture_Notes.pdf"
              />
            </label>
            <label>
              Resource URL
              <input
                value={matForm.fileUrl}
                onChange={(e) => setMatForm((p) => ({ ...p, fileUrl: e.target.value }))}
                placeholder="https://..."
              />
            </label>
            <label>
              Type
              <select
                value={matForm.fileType}
                onChange={(e) => setMatForm((p) => ({ ...p, fileType: e.target.value }))}
              >
                <option value="PDF">PDF Document</option>
                <option value="LINK">Reference Link</option>
                <option value="IMAGE">Diagram / Image</option>
                <option value="VIDEO">Video</option>
              </select>
            </label>
            <div>
              <button type="submit" className="btn btn-sm" disabled={matSaving}>
                {matSaving ? "Attaching…" : "Save material"}
              </button>
            </div>
          </form>
        )}

        {(lesson.materials || []).length === 0 ? (
          <p className="muted" style={{ marginTop: 12, fontSize: "0.92rem" }}>No materials attached yet.</p>
        ) : (
          <div className="material-list">
            {lesson.materials.map((m) => (
              <div key={m.materialId} className="material-item">
                <div className="material-meta">
                  <span className="pill">{m.fileType}</span>
                  <strong>{m.fileName}</strong>
                </div>
                <div className="row-actions">
                  <a href={m.fileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                    Open / Download ↗
                  </a>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteMaterial(m.materialId)}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="complete-row">
        <button
          className={isCompleted(lesson.lessonId) ? "btn btn-ghost" : "btn"}
          disabled={busyComplete}
          onClick={handleToggleComplete}
        >
          {isCompleted(lesson.lessonId) ? "✓ Completed (+10 pts) — click to undo" : "Mark as complete (+10 pts)"}
        </button>
      </div>

      <div className="pager">
        {prev ? <Link href={`/lessons/${prev.lessonId}`} className="btn btn-ghost">← {prev.title}</Link> : <span />}
        {next ? <Link href={`/lessons/${next.lessonId}`} className="btn">{next.title} →</Link> : <span />}
      </div>

      {/* Lesson Discussion & Comments [F16] */}
      <section className="card panel" style={{ marginTop: 32 }}>
        <h3>Lesson Discussion ({comments.length})</h3>
        <p className="meta" style={{ marginBottom: 16 }}>Ask questions or share study notes with classmates.</p>

        <form onSubmit={handlePostComment} className="form" style={{ marginBottom: 20 }}>
          <textarea
            rows={3}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Write a question or comment…"
          />
          <div>
            <button type="submit" className="btn btn-sm" disabled={commentSaving || !commentText.trim()}>
              {commentSaving ? "Posting…" : "Post comment"}
            </button>
          </div>
        </form>

        {comments.length === 0 ? (
          <p className="muted" style={{ fontSize: "0.92rem" }}>No comments yet. Start the discussion!</p>
        ) : (
          <div className="stack">
            {comments.map((c) => (
              <div key={c.commentId} className="comment-item">
                <div className="comment-head">
                  <div>
                    <strong>{c.userFullName}</strong>
                    <span className="meta" style={{ marginLeft: 8 }}>
                      {new Date(c.createdAt).toLocaleString()}
                    </span>
                  </div>
                  {c.userId === user?.userId && (
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteComment(c.commentId)}>
                      Delete
                    </button>
                  )}
                </div>
                <p>{c.commentText}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </article>
  );
}
