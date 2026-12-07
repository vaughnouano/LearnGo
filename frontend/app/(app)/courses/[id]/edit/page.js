"use client";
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
      <h1>Edit course</h1>
      <CourseForm initial={course} submitLabel="Save changes" onSubmit={handleUpdate}
        onCancel={() => router.push(`/courses/${id}`)} />
    </div>
  );
}
