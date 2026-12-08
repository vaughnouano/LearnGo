"use client";
import { useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

// "/" sends visitors to their dashboard if signed in, or to the login page otherwise.
export default function Home() {
  const { user, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    router.replace(user ? "/dashboard" : "/login");
  }, [ready, user, router]);

  const statusText = !ready
    ? "Checking your session…"
    : user
      ? "Opening your dashboard…"
      : "Redirecting to sign in…";

  return (
    <main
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
      <style>{`
        @keyframes lg-spin { to { transform: rotate(360deg); } }
        .lg-home-card {
          max-width: 380px;
          width: 100%;
          border: 1.5px solid #0a0a0a;
          box-shadow: 6px 6px 0 #0a0a0a;
          border-radius: 16px;
          background: #ffffff;
          overflow: hidden;
        }
        .lg-spinner {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          border: 2.5px solid #e6e6e6;
          border-top-color: #0a0a0a;
          animation: lg-spin 0.75s linear infinite;
        }
      `}</style>
      <div className="lg-home-card">
        <div style={{ height: 5, background: "#0a0a0a" }} />
        <div className="panel center" style={{ gap: 14 }}>
          <Image src="/logo.png" alt="LearnGo" width={180} height={46} priority />
          <div className="lg-spinner" aria-hidden="true" />
          <div>
            <p style={{ fontWeight: 700, letterSpacing: "-0.01em" }}>Welcome to LearnGo</p>
            <p className="hint small" style={{ marginTop: 4 }}>{statusText}</p>
          </div>
        </div>
      </div>
    </main>
  );
}
