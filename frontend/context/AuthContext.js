"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { loginUser, registerUser, updateUserProfile } from "@/lib/api";

const AuthContext = createContext(null);
const SESSION_KEY = "learngo_session";

function readStoredSession() {
  try {
    const saved = localStorage.getItem(SESSION_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUser(readStoredSession());
    setReady(true);

    // Keep session synchronized across open browser tabs.
    function handleStorage(event) {
      if (event.key === SESSION_KEY) {
        setUser(readStoredSession());
      }
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  function startSession(u) {
    const session = {
      userId: u.userId,
      name: u.fullName || u.name,
      email: u.email,
      program: u.program || "BS Information Technology",
      points: u.points ?? 0,
    };
    setUser(session);
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }

  async function register({ name, email, password, program }) {
    const created = await registerUser({ fullName: name, email, password, program });
    return startSession(created);
  }

  async function login({ email, password }) {
    const loggedIn = await loginUser({ email, password });
    return startSession(loggedIn);
  }

  async function updateProfile({ name, program, currentPassword, newPassword }) {
    if (!user?.userId) throw new Error("Not logged in.");
    const updated = await updateUserProfile(user.userId, {
      fullName: name,
      program,
      currentPassword,
      newPassword,
    });
    return startSession(updated);
  }

  function logout() {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  }

  return (
    <AuthContext.Provider
      value={{ user, ready, isAuthenticated: Boolean(user), register, login, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
