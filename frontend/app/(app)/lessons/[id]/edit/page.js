"use client";
import { useParams, useRouter } from "next/navigation";
import { getLesson, updateLesson } from "@/lib/api";
import useFetch from "@/hooks/useFetch";
import LessonForm from "@/components/LessonForm";
import PageState from "@/components/PageState";

export default function EditLessonPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: lesson, loading, error, reload } = useFetch(() => getLesson(id), [id]);

  if (loading || error) return <PageState loading={loading} error={error} onRetry={reload} />;

  async function handleUpdate(form) {
    await updateLesson(id, { ...form, courseId: lesson.courseId });
    router.push(`/lessons/${id}`);
  }

  return (
    <div className="narrow">
      <p className="muted">{lesson.courseTitle}</p>
      <h1>Edit lesson</h1>
      <LessonForm initial={lesson} submitLabel="Save changes" onSubmit={handleUpdate}
        onCancel={() => router.push(`/lessons/${id}`)} />
    </div>
  );
}
