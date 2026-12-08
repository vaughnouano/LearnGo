// Badge rules + points. Everything is calculated from the learner's progress and the lessons from the API.
export const POINTS_PER_LESSON = 10;
export const POINTS_PER_QUIZ = 20;

export const BADGES = [
  { id: "first-step", name: "First Step", desc: "Complete your first lesson", test: (s) => s.completedCount >= 1 },
  { id: "on-a-roll", name: "On a Roll", desc: "Complete 5 lessons", test: (s) => s.completedCount >= 5 },
  { id: "quiz-taker", name: "Quiz Taker", desc: "Submit your first quiz", test: (s) => s.attempts.length >= 1 },
  { id: "perfect-score", name: "Perfect Score", desc: "Score 100% on a quiz", test: (s) => s.attempts.some((a) => a.total > 0 && a.score === a.total) },
  { id: "explorer", name: "Explorer", desc: "Enroll in 3 courses", test: (s) => s.enrolled.length >= 3 },
  {
    id: "graduate", name: "Graduate", desc: "Finish every lesson in a course",
    test: (s) => Object.values(s.lessonsByCourse).some((list) => list.length > 0 && list.every((l) => s.completed.includes(l.lessonId))),
  },
];

// progress = { enrolled, completed, attempts }, lessons = array from GET /lessons
export function computeStats(progress, lessons) {
  const lessonIds = lessons.map((l) => l.lessonId);
  // only count completed lessons that still exist in the backend
  const completed = progress.completed.filter((id) => lessonIds.includes(id));

  const lessonsByCourse = {};
  lessons.forEach((l) => {
    (lessonsByCourse[l.courseId] ||= []).push(l);
  });

  const s = { ...progress, completed, completedCount: completed.length, lessonsByCourse };
  const badges = BADGES.map((b) => ({ ...b, unlocked: b.test(s) }));
  const points = completed.length * POINTS_PER_LESSON + progress.attempts.length * POINTS_PER_QUIZ;
  return { points, badges, completedCount: completed.length, lessonsByCourse };
}
