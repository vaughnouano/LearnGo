"use client";
import { useState } from "react";

// Reusable form for BOTH "new course" and "edit course".
// Props: initial values, button label, and onSubmit(data) which does the API call.
export default function CourseForm({ initial, submitLabel, onSubmit, onCancel }) {
  // Controlled form: React state is the single source of truth for every input.
  const [form, setForm] = useState({
    code: initial?.code ?? "",
    title: initial?.title ?? "",
    description: initial?.description ?? "",
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  // One handler for all inputs: the input's `name` attribute picks which field to update.
  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  // Same rules as the backend (CourseRequest.java) so users get instant feedback.
  function validate() {
    const found = {};
    if (!form.code.trim()) found.code = "Course code is required";
    else if (form.code.trim().length > 20) found.code = "Code must be at most 20 characters";
    if (!form.title.trim()) found.title = "Title is required";
    else if (form.title.trim().length > 150) found.title = "Title must be at most 150 characters";
    return found;
  }

  async function handleSubmit(e) {
    e.preventDefault(); // stop the browser's full-page reload
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    setSubmitError("");
    try {
      await onSubmit({
        code: form.code.trim().toUpperCase(),
        title: form.title.trim(),
        description: form.description.trim(),
      });
    } catch (err) {
      setSubmitError(err.message); // e.g. 409 duplicate code
    } finally {
      setSaving(false);
    }
  }

  const previewCode = form.code.trim().toUpperCase() || "COURSE101";
  const previewTitle = form.title.trim() || "Course title preview";
  const previewDescription =
    form.description.trim() || "Your course description will appear here in the catalog.";

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div
        style={{
          border: "1.5px solid #0a0a0a",
          borderRadius: 16,
          overflow: "hidden",
          background: "#ffffff",
          boxShadow: "5px 5px 0 #e6e6e6",
        }}
        aria-label="Live catalog card preview"
      >
        <div
          style={{
            background: "#0a0a0a",
            color: "#ffffff",
            padding: "12px 20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span
            className="code-badge"
            style={{ borderColor: "#ffffff", color: "#ffffff", background: "rgba(255,255,255,0.12)" }}
          >
            {previewCode}
          </span>
          <span style={{ fontSize: "0.75rem", letterSpacing: "0.06em", textTransform: "uppercase", color: "rgba(255,255,255,0.72)" }}>
            Live Catalog Preview
          </span>
        </div>
        <div style={{ padding: "18px 20px" }}>
          <h3 style={{ marginBottom: 6 }}>{previewTitle}</h3>
          <p className="muted" style={{ fontSize: "0.94rem" }}>{previewDescription}</p>
        </div>
      </div>

      <form
        className="card form"
        style={{
          border: "1.5px solid #0a0a0a",
          borderRadius: 16,
          boxShadow: "6px 6px 0 #0a0a0a",
          padding: 28,
        }}
        onSubmit={handleSubmit}
        noValidate
      >
        {submitError && <div className="alert alert-error">{submitError}</div>}

        <label>
          <span className="label-row">
            <span>Course code</span>
            <span className="hint small" style={{ fontWeight: 400 }}>{form.code.trim().length}/20</span>
          </span>
          <input
            name="code"
            value={form.code}
            onChange={handleChange}
            placeholder="CSIT340"
            maxLength={25}
          />
          {errors.code && <span className="field-error">{errors.code}</span>}
        </label>

        <label>
          <span className="label-row">
            <span>Title</span>
            <span className="hint small" style={{ fontWeight: 400 }}>{form.title.trim().length}/150</span>
          </span>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Industry Elective 1"
          />
          {errors.title && <span className="field-error">{errors.title}</span>}
        </label>

        <label>
          <span className="label-row">
            <span>Description</span>
            <span className="hint small" style={{ fontWeight: 400 }}>Optional</span>
          </span>
          <textarea
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            placeholder="What will learners get out of this course?"
          />
        </label>

        <div className="form-actions" style={{ paddingTop: 8, borderTop: "1px solid var(--line)" }}>
          <button type="submit" className="btn" disabled={saving}>
            {saving ? "Saving…" : submitLabel}
          </button>
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
