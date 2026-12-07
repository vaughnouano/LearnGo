"use client";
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
      <h1>New course</h1>
      <CourseForm submitLabel="Create course" onSubmit={handleCreate} onCancel={() => router.push("/catalog")} />
    </div>
  );
}
