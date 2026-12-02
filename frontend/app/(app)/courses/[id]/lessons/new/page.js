"use client";
import { useParams, useRouter } from "next/navigation";
import { getCourse, getCourseLessons, createLesson } from "@/lib/api";
import useFetch from "@/hooks/useFetch";
import LessonForm from "@/components/LessonForm";
import PageState from "@/components/PageState";

export default function NewLessonPage() {
  const { id } = useParams();
  const router = useRouter();

  // Fetch the course (for its title) and its lessons (to suggest the next order number).
  const { data, loading, error, reload } = useFetch(async () => {
    const [course, lessons] = await Promise.all([getCourse(id), getCourseLessons(id)]);
    const nextOrder = lessons.reduce((max, l) => Math.max(max, l.orderNo), 0) + 1;
    return { course, nextOrder };
  }, [id]);

  if (loading || error) return <PageState loading={loading} error={error} onRetry={reload} />;

  async function handleCreate(form) {
    await createLesson({ ...form, courseId: Number(id) }); // courseId = foreign key to the parent course
    router.push(`/courses/${id}`);
  }

  return (
    <div className="narrow">
      <p className="muted">{data.course.code} · {data.course.title}</p>
      <h1>New lesson</h1>
      <LessonForm initial={{ orderNo: data.nextOrder }} submitLabel="Add lesson" onSubmit={handleCreate}
        onCancel={() => router.push(`/courses/${id}`)} />
    </div>
  );
}
