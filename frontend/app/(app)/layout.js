"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

// Every page inside the (app) folder is protected: no user -> redirect to /login.
// "(app)" is a route group, so it does NOT appear in the URL.
export default function AppLayout({ children }) {
  const { user, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, user, router]);

  if (!ready || !user) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 24,
          backgroundColor: "#f3f3f3",
          backgroundImage: "radial-gradient(#d4d4d4 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      >
        <style>{`@keyframes lg-spin { to { transform: rotate(360deg); } }`}</style>
        <div
          className="card panel center"
          style={{
            maxWidth: 360,
            width: "100%",
            border: "1.5px solid #0a0a0a",
            boxShadow: "6px 6px 0 #0a0a0a",
          }}
        >
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: "50%",
              border: "2.5px solid #e6e6e6",
              borderTopColor: "#0a0a0a",
              animation: "lg-spin 0.75s linear infinite",
            }}
            aria-hidden="true"
          />
          <p style={{ fontWeight: 700 }}>
            {!ready ? "Checking your session…" : "Redirecting to sign in…"}
          </p>
          <p className="hint small">Please wait a moment while we prepare your workspace.</p>
        </div>
      </div>
    );
  }

  const initials = (user.name || "LG")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#fafafa" }}>
      <Navbar />
      <main className="container page" style={{ flex: 1, width: "100%" }}>
        {children}
      </main>
      <footer style={{ borderTop: "1.5px solid #0a0a0a", background: "#ffffff" }}>
        <div
          className="container"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            paddingTop: 16,
            paddingBottom: 16,
            fontSize: "0.85rem",
            color: "var(--muted)",
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#0a0a0a",
                display: "inline-block",
              }}
            />
            <strong style={{ color: "#0a0a0a" }}>LearnGo</strong>
            <span>· Student Learning Workspace</span>
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: "#0a0a0a",
                color: "#ffffff",
                fontSize: "0.7rem",
                fontWeight: 700,
                display: "inline-grid",
                placeItems: "center",
              }}
            >
              {initials}
            </span>
            <span>
              Signed in as <strong style={{ color: "#0a0a0a" }}>{user.name}</strong>
              {user.program ? ` · ${user.program}` : ""}
            </span>
          </span>
        </div>
      </footer>
    </div>
  );
}
