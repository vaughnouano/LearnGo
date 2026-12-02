import Link from "next/link";

export default function CatalogCard({ course, enrolled, onEnroll }) {
  return (
    <article className="card course-card">
      <div style={{ marginBottom: 8 }}>
        <span className="code-badge">{course.code}</span>
      </div>
      <h3>{course.title}</h3>
      <p className="muted clamp">{course.description || "No description yet."}</p>
      <p className="meta">
        {course.lessonCount} {course.lessonCount === 1 ? "lesson" : "lessons"}
        {typeof course.quizCount === "number" ? ` · ${course.quizCount} ${course.quizCount === 1 ? "quiz" : "quizzes"}` : ""}
      </p>
      <div className="card-actions">
        <Link href={`/courses/${course.courseId}`} className="btn btn-ghost">View</Link>
        {enrolled ? (
          <button className="btn btn-ghost" disabled>Enrolled</button>
        ) : (
          <button className="btn" onClick={() => onEnroll(course.courseId)}>Enroll</button>
        )}
      </div>
    </article>
  );
}
