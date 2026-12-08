"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import { getCourses } from "@/lib/api";
import useFetch from "@/hooks/useFetch";
import { useProgress } from "@/context/ProgressContext";
import CatalogCard from "@/components/CatalogCard";
import PageState from "@/components/PageState";

export default function CatalogPage() {
  const { data: courses, loading, error, reload } = useFetch(getCourses);
  const { isEnrolled, enroll } = useProgress();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [enrollingId, setEnrollingId] = useState(null);
  const [actionError, setActionError] = useState("");

  const counts = useMemo(() => {
    const list = courses || [];
    const enrolledCount = list.filter((c) => isEnrolled(c.courseId)).length;
    return {
      all: list.length,
      enrolled: enrolledCount,
      available: list.length - enrolledCount,
    };
  }, [courses, isEnrolled]);

  const filteredCourses = useMemo(() => {
    const list = courses || [];
    const q = query.trim().toLowerCase();
    return list.filter((course) => {
      const enrolled = isEnrolled(course.courseId);
      if (filter === "enrolled" && !enrolled) return false;
      if (filter === "available" && enrolled) return false;
      if (!q) return true;
      return (
        (course.code || "").toLowerCase().includes(q) ||
        (course.title || "").toLowerCase().includes(q) ||
        (course.description || "").toLowerCase().includes(q)
      );
    });
  }, [courses, query, filter, isEnrolled]);

  async function handleEnroll(courseId) {
    setEnrollingId(courseId);
    setActionError("");
    try {
      await enroll(courseId);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setEnrollingId(null);
    }
  }

  if (loading || error) return <PageState loading={loading} error={error} onRetry={reload} />;

  return (
    <>
      <style>{`
        .lg-catalog-hero {
          background-color: #0a0a0a;
          background-image:
            linear-gradient(to right, rgba(255, 255, 255, 0.06) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.06) 1px, transparent 1px);
          background-size: 28px 28px;
          color: #ffffff;
          border-radius: 18px;
          padding: 30px 32px;
          margin-bottom: 24px;
          border: 1.5px solid #0a0a0a;
          box-shadow: 6px 6px 0 #d4d4d4;
        }
        .lg-catalog-hero-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          flex-wrap: wrap;
        }
        .lg-catalog-hero .subtitle {
          color: rgba(255, 255, 255, 0.72);
          margin-top: 8px;
          font-size: 1rem;
        }
        .lg-btn-inverted {
          background: #ffffff;
          color: #0a0a0a;
          border-color: #ffffff;
        }
        .lg-btn-inverted:hover {
          background: #e6e6e6;
          opacity: 1;
        }
        .lg-catalog-metrics {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
          margin-top: 24px;
          padding-top: 20px;
          border-top: 1px solid rgba(255, 255, 255, 0.14);
        }
        .lg-catalog-metric {
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 12px;
          padding: 12px 16px;
        }
        .lg-catalog-metric span {
          display: block;
          font-size: 0.76rem;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: rgba(255, 255, 255, 0.65);
        }
        .lg-catalog-metric strong {
          display: block;
          font-size: 1.55rem;
          line-height: 1.2;
          margin-top: 2px;
          color: #ffffff;
        }
        .lg-filter-bar {
          background: #ffffff;
          border: 1.5px solid #0a0a0a;
          border-radius: 14px;
          padding: 14px 18px;
          margin-bottom: 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
          box-shadow: 4px 4px 0 #e6e6e6;
        }
        .lg-filter-tabs {
          display: inline-flex;
          gap: 4px;
          padding: 4px;
          border-radius: 10px;
          background: #f3f3f3;
          border: 1px solid #e6e6e6;
        }
        .lg-filter-tab {
          border: 0;
          background: transparent;
          color: #525252;
          padding: 6px 13px;
          border-radius: 7px;
          font: inherit;
          font-size: 0.84rem;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.15s, color 0.15s;
        }
        .lg-filter-tab:hover {
          color: #0a0a0a;
        }
        .lg-filter-tab.active {
          background: #0a0a0a;
          color: #ffffff;
        }
        .lg-course-card {
          background: #ffffff;
          border: 1.5px solid #d4d4d4;
          border-radius: 16px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease;
        }
        .lg-course-card:hover {
          transform: translateY(-3px);
          border-color: #0a0a0a;
          box-shadow: 6px 6px 0 #0a0a0a;
        }
        .lg-course-card.enrolled {
          border-color: #0a0a0a;
        }
        .lg-course-card-top {
          padding: 14px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          border-bottom: 1px solid #ececec;
          background: #fafafa;
        }
        .lg-course-card.enrolled .lg-course-card-top {
          background: #0a0a0a;
          color: #ffffff;
          border-bottom-color: #0a0a0a;
        }
        .lg-course-card-body {
          padding: 20px 22px 22px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .lg-course-card-meta {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin-top: 4px;
          padding-top: 14px;
          border-top: 1px dashed #e6e6e6;
        }
        @media (max-width: 680px) {
          .lg-catalog-hero { padding: 22px 20px; }
          .lg-catalog-metrics { grid-template-columns: 1fr; }
        }
      `}</style>

      <section className="lg-catalog-hero">
        <div className="lg-catalog-hero-top">
          <div>
            <span
              className="pill"
              style={{
                background: "rgba(255,255,255,0.12)",
                color: "#ffffff",
                borderColor: "rgba(255,255,255,0.25)",
                marginBottom: 10,
              }}
            >
              LearnGo Directory
            </span>
            <h1 style={{ color: "#ffffff" }}>Course catalog</h1>
            <p className="subtitle">Browse every course and enroll to start learning.</p>
          </div>
          <Link href="/courses/new" className="btn lg-btn-inverted">+ New course</Link>
        </div>

        <div className="lg-catalog-metrics">
          <div className="lg-catalog-metric">
            <span>Total Courses</span>
            <strong>{counts.all}</strong>
          </div>
          <div className="lg-catalog-metric">
            <span>Enrolled</span>
            <strong>{counts.enrolled}</strong>
          </div>
          <div className="lg-catalog-metric">
            <span>Available</span>
            <strong>{counts.available}</strong>
          </div>
        </div>
      </section>

      {actionError && (
        <div className="alert alert-error" style={{ marginBottom: 20 }}>
          {actionError}
        </div>
      )}

      {courses.length > 0 && (
        <div className="lg-filter-bar">
          <input
            type="search"
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by course code, title, or topic…"
            aria-label="Filter courses"
          />
          <div className="lg-filter-tabs" role="tablist" aria-label="Course enrollment filter">
            <button
              type="button"
              role="tab"
              aria-selected={filter === "all"}
              className={filter === "all" ? "lg-filter-tab active" : "lg-filter-tab"}
              onClick={() => setFilter("all")}
            >
              All ({counts.all})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === "enrolled"}
              className={filter === "enrolled" ? "lg-filter-tab active" : "lg-filter-tab"}
              onClick={() => setFilter("enrolled")}
            >
              Enrolled ({counts.enrolled})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === "available"}
              className={filter === "available" ? "lg-filter-tab active" : "lg-filter-tab"}
              onClick={() => setFilter("available")}
            >
              Available ({counts.available})
            </button>
          </div>
        </div>
      )}

      {courses.length === 0 ? (
        <div className="card panel center" style={{ borderStyle: "dashed", borderColor: "#bdbdbd" }}>
          <p>No courses yet. Create the first one to get started!</p>
          <Link href="/courses/new" className="btn btn-sm">+ Create course</Link>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="card panel center" style={{ borderStyle: "dashed", borderColor: "#bdbdbd" }}>
          <p className="muted">No courses match your current search or filter.</p>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setQuery("");
              setFilter("all");
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid">
          {filteredCourses.map((course) => (
            <CatalogCard
              key={course.courseId}
              course={course}
              enrolled={isEnrolled(course.courseId)}
              enrolling={enrollingId === course.courseId}
              onEnroll={handleEnroll}
            />
          ))}
        </div>
      )}
    </>
  );
}
