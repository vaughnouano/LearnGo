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

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      {submitError && <div className="alert alert-error">{submitError}</div>}

      <label>
        Course code
        <input name="code" value={form.code} onChange={handleChange} placeholder="CSIT340" />
        {errors.code && <span className="field-error">{errors.code}</span>}
      </label>

      <label>
        Title
        <input name="title" value={form.title} onChange={handleChange} placeholder="Industry Elective 1" />
        {errors.title && <span className="field-error">{errors.title}</span>}
      </label>

      <label>
        Description
        <textarea name="description" rows={4} value={form.description} onChange={handleChange}
          placeholder="What will learners get out of this course?" />
      </label>

      <div className="form-actions">
        <button type="submit" className="btn" disabled={saving}>{saving ? "Saving…" : submitLabel}</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
