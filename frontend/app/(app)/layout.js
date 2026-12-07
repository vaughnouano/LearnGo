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

  if (!ready || !user) return <p className="center-note">Loading…</p>;

  return (
    <>
      <Navbar />
      <main className="container page">{children}</main>
    </>
  );
}
