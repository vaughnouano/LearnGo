"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createCourse } from "@/lib/api";
import CourseForm from "@/components/CourseForm";

export default function NewCoursePage() {
  const router = useRouter();

  async function handleCreate(data) {
    const created = await createCourse(data);
    router.push(`/courses/${created.courseId}`);
  }

  return (
    <div className="narrow">
      <Link href="/catalog" className="back">← Back to catalog</Link>
      <div
        style={{
          marginBottom: 24,
          paddingBottom: 18,
          borderBottom: "1.5px solid #0a0a0a",
        }}
      >
        <span className="pill pill-dark" style={{ marginBottom: 10 }}>Course Builder</span>
        <h1>New course</h1>
        <p className="subtitle">Add a course to the catalog so students can enroll and access lessons.</p>
      </div>
      <CourseForm submitLabel="Create course" onSubmit={handleCreate} onCancel={() => router.push("/catalog")} />
    </div>
  );
}
