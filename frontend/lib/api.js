// All talking to the Spring Boot backend happens in this one file.
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error("Cannot reach the server. Is the Spring Boot backend running on port 8080?");
  }

  if (res.status === 204) return null;

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty or non-JSON body */
  }

  if (!res.ok) {
    const fields = data?.fieldErrors ? Object.values(data.fieldErrors).join(", ") : "";
    throw new Error(fields || data?.message || `Request failed (${res.status})`);
  }
  return data;
}

const send = (method, body) => ({ method, body: JSON.stringify(body) });

// ---- Auth & Profile [F1, F2, F3] ----
export const registerUser = (data) => request("/auth/register", send("POST", data));
export const loginUser = (data) => request("/auth/login", send("POST", data));
export const getUserProfile = (userId) => request(`/auth/users/${userId}`);
export const updateUserProfile = (userId, data) => request(`/auth/users/${userId}`, send("PUT", data));

// ---- Courses [F4] ----
export const getCourses = () => request("/courses");
export const getCourse = (id) => request(`/courses/${id}`);
export const getCourseLessons = (id) => request(`/courses/${id}/lessons`);
export const createCourse = (data) => request("/courses", send("POST", data));
export const updateCourse = (id, data) => request(`/courses/${id}`, send("PUT", data));
export const deleteCourse = (id) => request(`/courses/${id}`, { method: "DELETE" });

// ---- Lessons [F5] ----
export const getLessons = () => request("/lessons");
export const getLesson = (id) => request(`/lessons/${id}`);
export const createLesson = (data) => request("/lessons", send("POST", data));
export const updateLesson = (id, data) => request(`/lessons/${id}`, send("PUT", data));
export const deleteLesson = (id) => request(`/lessons/${id}`, { method: "DELETE" });

// ---- Learning Materials [F6, F15] ----
export const getLessonMaterials = (lessonId) => request(`/materials/lesson/${lessonId}`);
export const addMaterial = (data) => request("/materials", send("POST", data));
export const deleteMaterial = (materialId) => request(`/materials/${materialId}`, { method: "DELETE" });

// ---- Quizzes & Attempts [F7, F8, F9] ----
export const getQuizzes = () => request("/quizzes");
export const getCourseQuizzes = (courseId) => request(`/courses/${courseId}/quizzes`);
export const getQuiz = (quizId) => request(`/quizzes/${quizId}`);
export const createQuiz = (data) => request("/quizzes", send("POST", data));
export const deleteQuiz = (quizId) => request(`/quizzes/${quizId}`, { method: "DELETE" });
export const submitQuizAttempt = (quizId, data) => request(`/quizzes/${quizId}/submit`, send("POST", data));
export const getUserAttempts = (userId) => request(`/users/${userId}/attempts`);
export const getAttemptDetail = (attemptId) => request(`/attempts/${attemptId}`);

// ---- Enrollment, Progress, Badges [F4, F10, F11, F14] ----
export const getUserProgress = (userId) => request(`/users/${userId}/progress`);
export const enrollCourse = (userId, courseId) => request(`/users/${userId}/enroll/${courseId}`, { method: "POST" });
export const unenrollCourse = (userId, courseId) => request(`/users/${userId}/enroll/${courseId}`, { method: "DELETE" });
export const toggleLessonComplete = (userId, lessonId) => request(`/users/${userId}/lessons/${lessonId}/toggle`, { method: "POST" });

// ---- Notifications [F13] ----
export const getUserNotifications = (userId) => request(`/users/${userId}/notifications`);
export const markNotificationRead = (notificationId) => request(`/notifications/${notificationId}/read`, { method: "PUT" });
export const markAllNotificationsRead = (userId) => request(`/users/${userId}/notifications/read-all`, { method: "PUT" });

// ---- Discussion & Comments [F16] ----
export const getLessonComments = (lessonId) => request(`/lessons/${lessonId}/comments`);
export const addLessonComment = (lessonId, data) => request(`/lessons/${lessonId}/comments`, send("POST", data));
export const deleteLessonComment = (commentId) => request(`/comments/${commentId}`, { method: "DELETE" });
