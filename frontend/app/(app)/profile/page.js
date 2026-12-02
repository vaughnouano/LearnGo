"use client";
import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useProgress } from "@/context/ProgressContext";
import PageHeader from "@/components/PageHeader";

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { points, badges, offlineLessons, removeLessonOffline } = useProgress();

  const [form, setForm] = useState({
    name: user.name,
    program: user.program || "BS Information Technology",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setSaved(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!form.name.trim()) return setError("Name cannot be empty.");
    if (form.newPassword) {
      if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(form.newPassword)) {
        return setError("New password needs at least 8 characters, with a letter and a number.");
      }
      if (form.newPassword !== form.confirmPassword) return setError("New passwords do not match.");
    }
    setSaving(true);
    try {
      await updateProfile({
        name: form.name.trim(),
        program: form.program.trim(),
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setForm((prev) => ({ ...prev, currentPassword: "", newPassword: "", confirmPassword: "" }));
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const savedList = Object.values(offlineLessons || {});

  return (
    <>
      <PageHeader title="Profile" subtitle={user.email} />

      <div className="two-col">
        <form className="card panel form" onSubmit={handleSubmit} noValidate>
          <h2>Your information</h2>
          {error && <div className="alert alert-error">{error}</div>}
          {saved && <div className="alert alert-ok">Changes saved to server.</div>}

          <label>Full Name
            <input name="name" value={form.name} onChange={handleChange} />
          </label>
          <label>Program
            <input name="program" value={form.program} onChange={handleChange} />
          </label>
          <label>Current password (required only when changing password)
            <input name="currentPassword" type="password" value={form.currentPassword} onChange={handleChange} autoComplete="current-password" />
          </label>
          <label>New password (optional)
            <input name="newPassword" type="password" value={form.newPassword} onChange={handleChange} autoComplete="new-password" />
          </label>
          <label>Confirm new password
            <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} autoComplete="new-password" />
          </label>
          <div>
            <button type="submit" className="btn" disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>

        <div className="stack">
          <section className="card panel">
            <h2>Achievements</h2>
            <p className="muted">{points} points earned</p>
            <div className="badges">
              {(badges || []).map((badge) => (
                <div key={badge.badgeId} className={badge.unlocked ? "badge unlocked" : "badge"}>
                  <strong>{badge.name}</strong>
                  <span>{badge.description}</span>
                  <em>{badge.unlocked ? "UNLOCKED" : "LOCKED"}</em>
                </div>
              ))}
            </div>
          </section>

          <section className="card panel">
            <h2>Offline Saved Lessons ({savedList.length})</h2>
            <p className="meta" style={{ marginBottom: 12 }}>Available even without an internet connection.</p>
            {savedList.length === 0 ? (
              <p className="muted" style={{ fontSize: "0.9rem" }}>Open any lesson and click &ldquo;Save Offline&rdquo;.</p>
            ) : (
              <div className="stack">
                {savedList.map((item) => (
                  <div key={item.lessonId} className="material-item">
                    <div>
                      <strong>{item.title}</strong>
                      <p className="meta">{item.courseTitle}</p>
                    </div>
                    <div className="row-actions">
                      <Link href={`/lessons/${item.lessonId}`} className="btn btn-ghost btn-sm">Read</Link>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => removeLessonOffline(item.lessonId)}>
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
