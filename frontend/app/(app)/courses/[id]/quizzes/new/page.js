"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getCourse, createQuiz } from "@/lib/api";
import useFetch from "@/hooks/useFetch";
import PageState from "@/components/PageState";

const emptyQuestion = () => ({
  questionText: "",
  options: [
    { optionText: "", isCorrect: true },
    { optionText: "", isCorrect: false },
    { optionText: "", isCorrect: false },
    { optionText: "", isCorrect: false },
  ],
});

export default function NewQuizPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: course, loading, error, reload } = useFetch(() => getCourse(id), [id]);

  const [title, setTitle] = useState("");
  const [passingScore, setPassingScore] = useState(60);
  const [questions, setQuestions] = useState([emptyQuestion()]);
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  if (loading || error) return <PageState loading={loading} error={error} onRetry={reload} />;

  function updateQuestionText(qIdx, value) {
    setQuestions((prev) => prev.map((q, i) => (i === qIdx ? { ...q, questionText: value } : q)));
  }

  function updateOptionText(qIdx, oIdx, value) {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIdx
          ? { ...q, options: q.options.map((o, j) => (j === oIdx ? { ...o, optionText: value } : o)) }
          : q
      )
    );
  }

  function setCorrectOption(qIdx, oIdx) {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIdx
          ? { ...q, options: q.options.map((o, j) => ({ ...o, isCorrect: j === oIdx })) }
          : q
      )
    );
  }

  function addQuestion() {
    setQuestions((prev) => [...prev, emptyQuestion()]);
  }

  function removeQuestion(qIdx) {
    if (questions.length <= 1) return;
    setQuestions((prev) => prev.filter((_, i) => i !== qIdx));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError("");
    if (!title.trim()) return setSubmitError("Quiz title is required.");

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.questionText.trim()) return setSubmitError(`Question ${i + 1} text is required.`);
      const filledOptions = q.options.filter((o) => o.optionText.trim());
      if (filledOptions.length < 2) {
        return setSubmitError(`Question ${i + 1} needs at least 2 answer choices.`);
      }
      if (!filledOptions.some((o) => o.isCorrect)) {
        return setSubmitError(`Select a valid non-empty correct answer for Question ${i + 1}.`);
      }
    }

    setSaving(true);
    try {
      await createQuiz({
        courseId: Number(id),
        title: title.trim(),
        passingScore: Number(passingScore) || 60,
        questions: questions.map((q, idx) => ({
          questionText: q.questionText.trim(),
          orderNo: idx + 1,
          options: q.options
            .filter((o) => o.optionText.trim())
            .map((o) => ({ optionText: o.optionText.trim(), isCorrect: o.isCorrect })),
        })),
      });
      router.push(`/courses/${id}`);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="narrow">
      <p className="muted">{course.code} · {course.title}</p>
      <h1 style={{ marginBottom: 20 }}>Create Quiz</h1>

      <form onSubmit={handleSubmit} className="stack" noValidate>
        {submitError && <div className="alert alert-error">{submitError}</div>}

        <div className="card panel form">
          <label>
            Quiz Title
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Module 1 Assessment" />
          </label>
          <label>
            Passing Score (%)
            <input
              type="number"
              min="1"
              max="100"
              value={passingScore}
              onChange={(e) => setPassingScore(e.target.value)}
            />
          </label>
        </div>

        {questions.map((q, qIdx) => (
          <div key={qIdx} className="card panel form">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3>Question {qIdx + 1}</h3>
              {questions.length > 1 && (
                <button type="button" className="btn btn-danger btn-sm" onClick={() => removeQuestion(qIdx)}>
                  Remove
                </button>
              )}
            </div>

            <label>
              Question Text
              <textarea
                rows={2}
                value={q.questionText}
                onChange={(e) => updateQuestionText(qIdx, e.target.value)}
                placeholder="Enter the question…"
              />
            </label>

            <div className="stack">
              <span className="meta">Answer Choices (select the radio button for the correct answer)</span>
              {q.options.map((opt, oIdx) => (
                <div key={oIdx} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <input
                    type="radio"
                    name={`correct_${qIdx}`}
                    checked={opt.isCorrect}
                    onChange={() => setCorrectOption(qIdx, oIdx)}
                    style={{ width: 18, height: 18 }}
                  />
                  <input
                    value={opt.optionText}
                    onChange={(e) => updateOptionText(qIdx, oIdx, e.target.value)}
                    placeholder={`Option ${oIdx + 1}`}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={addQuestion}>+ Add Question</button>
          <button type="submit" className="btn" disabled={saving}>{saving ? "Saving…" : "Save Quiz"}</button>
          <button type="button" className="btn btn-ghost" onClick={() => router.push(`/courses/${id}`)}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
