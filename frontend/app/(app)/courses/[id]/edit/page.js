"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { getCourse, updateCourse } from "@/lib/api";
import useFetch from "@/hooks/useFetch";
import CourseForm from "@/components/CourseForm";
import PageState from "@/components/PageState";

export default function EditCoursePage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: course, loading, error, reload } = useFetch(() => getCourse(id), [id]);

  if (loading || error) return <PageState loading={loading} error={error} onRetry={reload} />;

  async function handleUpdate(data) {
    await updateCourse(id, data);
    router.push(`/courses/${id}`);
  }

  return (
    <div className="narrow">
      <Link href={`/courses/${id}`} className="back">← Back to course</Link>
      <div
        style={{
          marginBottom: 24,
          paddingBottom: 18,
          borderBottom: "1.5px solid #0a0a0a",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <span className="code-badge" style={{ background: "#ffffff" }}>{course.code}</span>
          <span className="pill pill-dark">Editing</span>
        </div>
        <h1>Edit course</h1>
        <p className="subtitle">Update the course code, title, or overview shown in the catalog.</p>
      </div>
      <CourseForm
        initial={course}
        submitLabel="Save changes"
        onSubmit={handleUpdate}
        onCancel={() => router.push(`/courses/${id}`)}
      />
    </div>
  );
}
