"use client";
import Link from "next/link";
import { getCourses } from "@/lib/api";
import useFetch from "@/hooks/useFetch";
import { useProgress } from "@/context/ProgressContext";
import CatalogCard from "@/components/CatalogCard";
import PageHeader from "@/components/PageHeader";
import PageState from "@/components/PageState";

export default function CatalogPage() {
  const { data: courses, loading, error, reload } = useFetch(getCourses);
  const { isEnrolled, enroll } = useProgress();

  if (loading || error) return <PageState loading={loading} error={error} onRetry={reload} />;

  return (
    <>
      <PageHeader title="Course catalog" subtitle="Browse every course and enroll to start learning.">
        <Link href="/courses/new" className="btn btn-ghost">+ New course</Link>
      </PageHeader>

      {courses.length === 0 ? (
        <div className="card panel"><p>No courses yet. Create the first one!</p></div>
      ) : (
        <div className="grid">
          {/* Rendering a list: map + a unique key per item */}
          {courses.map((course) => (
            <CatalogCard key={course.courseId} course={course}
              enrolled={isEnrolled(course.courseId)} onEnroll={enroll} />
          ))}
        </div>
      )}
    </>
  );
}
