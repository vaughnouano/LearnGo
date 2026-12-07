"use client";
import { useState } from "react";

// Reusable form for "new lesson" and "edit lesson".
export default function LessonForm({ initial, submitLabel, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    content: initial?.content ?? "",
    orderNo: initial?.orderNo ?? 1,
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function validate() {
    const found = {};
    if (!form.title.trim()) found.title = "Title is required";
    else if (form.title.trim().length > 150) found.title = "Title must be at most 150 characters";
    if (!form.orderNo || Number(form.orderNo) < 1) found.orderNo = "Order must be 1 or higher";
    return found;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    setSubmitError("");
    try {
      await onSubmit({
        title: form.title.trim(),
        content: form.content,
        orderNo: Number(form.orderNo), // inputs give strings, the API wants a number
      });
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      {submitError && <div className="alert alert-error">{submitError}</div>}

      <label>
        Lesson title
        <input name="title" value={form.title} onChange={handleChange} placeholder="Intro to JSX" />
        {errors.title && <span className="field-error">{errors.title}</span>}
      </label>

      <label>
        Order in course
        <input name="orderNo" type="number" min="1" value={form.orderNo} onChange={handleChange} />
        {errors.orderNo && <span className="field-error">{errors.orderNo}</span>}
      </label>

      <label>
        Content
        <textarea name="content" rows={10} value={form.content} onChange={handleChange}
          placeholder="Write the lesson here…" />
      </label>

      <div className="form-actions">
        <button type="submit" className="btn" disabled={saving}>{saving ? "Saving…" : submitLabel}</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
