"use client";
import { useState } from "react";
import Link from "next/link";
import { useProgress } from "@/context/ProgressContext";
import PageHeader from "@/components/PageHeader";

export default function AttemptsPage() {
  const { attempts } = useProgress();
  const [expandedId, setExpandedId] = useState(null);

  return (
    <>
      <PageHeader title="Quiz attempts" subtitle="Every quiz submission recorded on your account." />

      {!attempts || attempts.length === 0 ? (
        <div className="card panel center">
          <p>No attempts yet. Take a quiz from one of your enrolled courses.</p>
          <Link href="/catalog" className="btn">Go to catalog</Link>
        </div>
      ) : (
        <div className="stack">
          {attempts.map((a) => {
            const isOpen = expandedId === a.attemptId;
            return (
              <div key={a.attemptId} className="card panel">
                <div className="progress-row">
                  <div>
                    <span className="code-badge">{a.courseTitle}</span>
                    <h3 style={{ marginTop: 6 }}>{a.quizTitle}</h3>
                    <p className="meta">{new Date(a.takenAt).toLocaleString()}</p>
                  </div>
                  <div className="head-actions" style={{ alignItems: "center" }}>
                    <span className={a.passed ? "pill pill-pass" : "pill pill-fail"}>
                      {a.passed ? "PASSED" : "FAILED"}
                    </span>
                    <strong>{a.score} / {a.totalQuestions} ({a.percentage}%)</strong>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setExpandedId(isOpen ? null : a.attemptId)}
                    >
                      {isOpen ? "Hide breakdown" : "Review answers"}
                    </button>
                  </div>
                </div>

                {isOpen && a.answers && (
                  <div className="stack" style={{ marginTop: 18, paddingTop: 18, borderTop: "1px solid var(--line)" }}>
                    {a.answers.map((ans, idx) => (
                      <div key={ans.questionId} style={{ fontSize: "0.93rem" }}>
                        <p>
                          <strong>{idx + 1}. {ans.questionText}</strong>{" "}
                          <span className={ans.isCorrect ? "pill pill-pass" : "pill pill-fail"}>
                            {ans.isCorrect ? "✓" : "✕"}
                          </span>
                        </p>
                        <p className="meta">
                          Selected: {ans.selectedOptionText}
                          {!ans.isCorrect ? ` · Correct: ${ans.correctOptionText}` : ""}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
