"use client";
import { useState } from "react";
import Link from "next/link";
import { getCourses, getLessons } from "@/lib/api";
import useFetch from "@/hooks/useFetch";
import { useProgress } from "@/context/ProgressContext";
import PageHeader from "@/components/PageHeader";
import PageState from "@/components/PageState";

function snippet(text = "", q) {
  const i = text.toLowerCase().indexOf(q);
  if (i === -1) return text.slice(0, 120);
  const start = Math.max(0, i - 40);
  return (start > 0 ? "…" : "") + text.slice(start, i + q.length + 80);
}

export default function SearchPage() {
  const { enrolled } = useProgress();
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState("mine");

  const { data, loading, error, reload } = useFetch(async () => {
    const [courses, lessons] = await Promise.all([getCourses(), getLessons()]);
    return { courses, lessons };
  });

  if (loading || error) return <PageState loading={loading} error={error} onRetry={reload} />;

  const q = query.trim().toLowerCase();
  const courseById = Object.fromEntries(data.courses.map((c) => [c.courseId, c]));

  const pool = scope === "mine" ? data.lessons.filter((l) => enrolled.includes(l.courseId)) : data.lessons;
  const results = q.length < 2
    ? []
    : pool.filter((l) => {
        const titleMatch = l.title.toLowerCase().includes(q);
        const contentMatch = (l.content || "").toLowerCase().includes(q);
        const materialMatch = (l.materials || []).some((m) => m.fileName.toLowerCase().includes(q));
        return titleMatch || contentMatch || materialMatch;
      });

  let message = null;
  if (q.length < 2) message = "Type at least 2 characters.";
  else if (results.length === 0) message = `No lessons or materials found for “${query.trim()}”.`;

  return (
    <>
      <PageHeader title="Search" subtitle="Find lessons by title, content, or attached learning material name." />

      <div className="search-row">
        <input className="search-input" placeholder="Search keywords or file names" value={query}
          onChange={(e) => setQuery(e.target.value)} autoFocus />
        <button className={scope === "mine" ? "btn" : "btn btn-ghost"} onClick={() => setScope("mine")}>My courses</button>
        <button className={scope === "all" ? "btn" : "btn btn-ghost"} onClick={() => setScope("all")}>Whole catalog</button>
      </div>

      {message ? (
        <p className="muted">{message}</p>
      ) : (
        <div className="stack">
          {results.map((lesson) => {
            const matchedMat = (lesson.materials || []).find((m) => m.fileName.toLowerCase().includes(q));
            return (
              <Link key={lesson.lessonId} href={`/lessons/${lesson.lessonId}`} className="card panel result">
                <h3>{lesson.title}</h3>
                <p className="meta">{courseById[lesson.courseId]?.code} · {lesson.courseTitle}</p>
                {matchedMat && (
                  <p style={{ marginTop: 6 }}>
                    <span className="pill">Matched Material: {matchedMat.fileName}</span>
                  </p>
                )}
                <p className="muted">{snippet(lesson.content, q)}</p>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
