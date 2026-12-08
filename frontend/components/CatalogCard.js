import Link from "next/link";

export default function CatalogCard({ course, enrolled, enrolling = false, onEnroll }) {
  return (
    <article className={enrolled ? "lg-course-card enrolled" : "lg-course-card"}>
      <div className="lg-course-card-top">
        <span
          className="code-badge"
          style={
            enrolled
              ? { borderColor: "#ffffff", color: "#ffffff", background: "rgba(255,255,255,0.12)" }
              : { background: "#ffffff" }
          }
        >
          {course.code}
        </span>
        <span
          className={enrolled ? "pill" : "pill"}
          style={
            enrolled
              ? { background: "#ffffff", color: "#0a0a0a", borderColor: "#ffffff" }
              : { background: "#ffffff", color: "#525252" }
          }
        >
          {enrolled ? "✓ Enrolled" : "Open"}
        </span>
      </div>

      <div className="lg-course-card-body">
        <h3 style={{ marginBottom: 10 }}>{course.title}</h3>
        <p className="muted clamp" style={{ flex: 1 }}>
          {course.description || "No description yet."}
        </p>

        <div className="lg-course-card-meta">
          <span className="pill" style={{ background: "#fafafa" }}>
            {course.lessonCount} {course.lessonCount === 1 ? "lesson" : "lessons"}
          </span>
          {typeof course.quizCount === "number" && (
            <span className="pill" style={{ background: "#fafafa" }}>
              {course.quizCount} {course.quizCount === 1 ? "quiz" : "quizzes"}
            </span>
          )}
        </div>

        <div className="card-actions" style={{ paddingTop: 16 }}>
          <Link
            href={`/courses/${course.courseId}`}
            className={enrolled ? "btn" : "btn btn-ghost"}
            style={{ flex: 1 }}
          >
            {enrolled ? "Continue →" : "View details"}
          </Link>
          {!enrolled && (
            <button
              type="button"
              className="btn"
              style={{ flex: 1 }}
              disabled={enrolling}
              onClick={() => onEnroll(course.courseId)}
            >
              {enrolling ? "Enrolling…" : "Enroll"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
