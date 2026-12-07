"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  enrollCourse,
  getUserNotifications,
  getUserProgress,
  markAllNotificationsRead,
  markNotificationRead,
  toggleLessonComplete,
  unenrollCourse,
} from "@/lib/api";

const ProgressContext = createContext(null);
const EMPTY = { points: 0, enrolled: [], completed: [], attempts: [], badges: [], notifications: [], offlineLessons: {} };

export function ProgressProvider({ children }) {
  const { user } = useAuth();
  const [data, setData] = useState(EMPTY);
  const [loadingProgress, setLoadingProgress] = useState(false);

  const offlineKey = user?.userId ? `learngo_offline_${user.userId}` : null;

  const loadOffline = useCallback(() => {
    if (!offlineKey) return {};
    try {
      return JSON.parse(localStorage.getItem(offlineKey)) || {};
    } catch {
      return {};
    }
  }, [offlineKey]);

  const refreshProgress = useCallback(async () => {
    if (!user?.userId) {
      setData(EMPTY);
      return;
    }
    setLoadingProgress(true);
    try {
      const [prog, notifs] = await Promise.all([
        getUserProgress(user.userId),
        getUserNotifications(user.userId),
      ]);
      setData({
        points: prog.points ?? 0,
        enrolled: prog.enrolledCourseIds || [],
        completed: prog.completedLessonIds || [],
        attempts: prog.attempts || [],
        badges: prog.badges || [],
        notifications: notifs || [],
        offlineLessons: loadOffline(),
      });
    } catch {
      setData((prev) => ({ ...prev, offlineLessons: loadOffline() }));
    } finally {
      setLoadingProgress(false);
    }
  }, [user?.userId, loadOffline]);

  useEffect(() => {
    refreshProgress();
  }, [refreshProgress]);

  const applyServerProgress = async (prog) => {
    const notifs = user?.userId ? await getUserNotifications(user.userId) : [];
    setData((prev) => ({
      ...prev,
      points: prog.points ?? 0,
      enrolled: prog.enrolledCourseIds || [],
      completed: prog.completedLessonIds || [],
      attempts: prog.attempts || [],
      badges: prog.badges || [],
      notifications: notifs,
    }));
  };

  const enroll = async (courseId) => {
    if (!user?.userId) return;
    const prog = await enrollCourse(user.userId, courseId);
    await applyServerProgress(prog);
  };

  const unenroll = async (courseId) => {
    if (!user?.userId) return;
    const prog = await unenrollCourse(user.userId, courseId);
    await applyServerProgress(prog);
  };

  const toggleLesson = async (lessonId) => {
    if (!user?.userId) return;
    const prog = await toggleLessonComplete(user.userId, lessonId);
    await applyServerProgress(prog);
  };

  const readNotification = async (notificationId) => {
    await markNotificationRead(notificationId);
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.notificationId === notificationId ? { ...n, isRead: true } : n
      ),
    }));
  };

  const readAllNotifications = async () => {
    if (!user?.userId) return;
    await markAllNotificationsRead(user.userId);
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
    }));
  };

  // [F15] Save/remove lesson + materials for offline study
  const saveLessonOffline = (lesson) => {
    if (!offlineKey) return;
    const current = loadOffline();
    const updated = { ...current, [lesson.lessonId]: { ...lesson, savedAt: new Date().toISOString() } };
    localStorage.setItem(offlineKey, JSON.stringify(updated));
    setData((prev) => ({ ...prev, offlineLessons: updated }));
  };

  const removeLessonOffline = (lessonId) => {
    if (!offlineKey) return;
    const current = loadOffline();
    delete current[lessonId];
    localStorage.setItem(offlineKey, JSON.stringify(current));
    setData((prev) => ({ ...prev, offlineLessons: current }));
  };

  const value = {
    ...data,
    loadingProgress,
    refreshProgress,
    enroll,
    unenroll,
    toggleLesson,
    readNotification,
    readAllNotifications,
    saveLessonOffline,
    removeLessonOffline,
    isEnrolled: (id) => data.enrolled.includes(Number(id)),
    isCompleted: (id) => data.completed.includes(Number(id)),
    isSavedOffline: (id) => Boolean(data.offlineLessons?.[id]),
  };

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  return useContext(ProgressContext);
}
