"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getQuiz, submitQuizAttempt } from "@/lib/api";
import useFetch from "@/hooks/useFetch";
import { useAuth } from "@/context/AuthContext";
import { useProgress } from "@/context/ProgressContext";
import PageState from "@/components/PageState";

export default function QuizTakePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { refreshProgress, isEnrolled, enroll, loadingProgress } = useProgress();
  const { data: quiz, loading, error, reload } = useFetch(() => getQuiz(id), [id]);

  const [selected, setSelected] = useState({}); // { questionId: optionId }
  const [result, setResult] = useState(null); // QuizAttemptResponse from backend
  const [showReview, setShowReview] = useState(true);
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading || error) return <PageState loading={loading} error={error} onRetry={reload} />;
  if (!loadingProgress && !isEnrolled(quiz.courseId)) {
    return (
      <div className="narrow">
        <Link href={`/courses/${quiz.courseId}`} className="back">← {quiz.courseTitle}</Link>
        <div className="card panel center">
          <h2>Enrollment Required</h2>
          <p className="muted">You must enroll in {quiz.courseTitle} before taking this quiz.</p>
          <div className="head-actions">
            <button type="button" className="btn" onClick={() => enroll(quiz.courseId)}>Enroll now</button>
            <Link href={`/courses/${quiz.courseId}`} className="btn btn-ghost">Course details</Link>
          </div>
        </div>
      </div>
    );
  }

  const answeredCount = Object.keys(selected).length;
  const totalQuestions = quiz.questions.length;

  function chooseOption(questionId, optionId) {
    setSelected((prev) => ({ ...prev, [questionId]: optionId }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (answeredCount < totalQuestions) {
      return setSubmitError(`Please answer all ${totalQuestions} questions before submitting (${answeredCount}/${totalQuestions} answered).`);
    }
    setSubmitting(true);
    setSubmitError("");
    try {
      const attempt = await submitQuizAttempt(quiz.quizId, {
        userId: user.userId,
        answers: selected,
      });
      setResult(attempt);
      await refreshProgress();
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function handleRetake() {
    setSelected({});
    setResult(null);
    setSubmitError("");
  }

  return (
    <div className="narrow">
      <Link href={`/courses/${quiz.courseId}`} className="back">← {quiz.courseTitle}</Link>

      <div className="page-head">
        <div>
          <span className="code-badge">QUIZ · PASSING {quiz.passingScore}%</span>
          <h1>{quiz.title}</h1>
          <p className="meta">{totalQuestions} {totalQuestions === 1 ? "question" : "questions"}</p>
        </div>
      </div>

      {result ? (
        <div className="stack">
          <div className="card panel center">
            <span className={result.passed ? "pill pill-dark" : "pill pill-fail"}>
              {result.passed ? "PASSED" : "DID NOT PASS"}
            </span>
            <h2>
              Score: {result.score} / {result.totalQuestions} ({result.percentage}%)
            </h2>
            <p className="muted">
              Your attempt has been saved to your history and points have been updated.
            </p>
            <div className="head-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setShowReview((v) => !v)}>
                {showReview ? "Hide Answer Review" : "View Correct & Incorrect Answers"}
              </button>
              <button type="button" className="btn" onClick={handleRetake}>Retake Quiz</button>
              <Link href="/attempts" className="btn btn-ghost">Attempt History</Link>
            </div>
          </div>

          {showReview && (
            <div className="stack">
              <h3>Answer Review</h3>
              {result.answers.map((ans, idx) => (
                <div key={ans.questionId} className="quiz-question">
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 8 }}>
                    <strong>{idx + 1}. {ans.questionText}</strong>
                    <span className={ans.isCorrect ? "pill pill-pass" : "pill pill-fail"}>
                      {ans.isCorrect ? "✓ Correct" : "✕ Incorrect"}
                    </span>
                  </div>
                  <p className="meta">Your answer: <strong>{ans.selectedOptionText}</strong></p>
                  {!ans.isCorrect && (
                    <p className="meta" style={{ color: "var(--ink)", marginTop: 4 }}>
                      Correct answer: <strong>{ans.correctOptionText}</strong>
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="stack">
          {submitError && <div className="alert alert-error">{submitError}</div>}

          {quiz.questions.map((q, idx) => (
            <div key={q.questionId} className="quiz-question">
              <h3>{idx + 1}. {q.questionText}</h3>
              <div className="option-list">
                {q.options.map((opt) => {
                  const isChosen = selected[q.questionId] === opt.optionId;
                  return (
                    <button
                      key={opt.optionId}
                      type="button"
                      className={isChosen ? "option-btn selected" : "option-btn"}
                      onClick={() => chooseOption(q.questionId, opt.optionId)}
                    >
                      <span>{isChosen ? "●" : "○"}</span>
                      <span>{opt.optionText}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="form-actions" style={{ justifyContent: "space-between", alignItems: "center" }}>
            <span className="meta">{answeredCount} of {totalQuestions} answered</span>
            <button type="submit" className="btn" disabled={submitting}>
              {submitting ? "Grading…" : "Submit Quiz"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
