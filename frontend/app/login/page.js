"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import AuthShell from "@/components/AuthShell";

export default function LoginPage() {
  const { user, ready, login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (ready && user) router.replace("/dashboard");
  }, [ready, user, router]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.email.trim() || !form.password) return setError("Enter your email and password.");
    setSubmitting(true);
    setError("");
    try {
      await login({ email: form.email.trim(), password: form.password });
      router.push("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell title="Welcome Back!">
      <form onSubmit={handleSubmit} noValidate>
        <div className="auth-fields">
          {error && <div className="alert alert-error">{error}</div>}

          <label>Email
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="student@cit.edu" autoComplete="email" />
          </label>

          <label>
            <span className="label-row">
              Password
              <span className="underline">Forgot your password?</span>
            </span>
            <input name="password" type="password" value={form.password} onChange={handleChange} autoComplete="current-password" />
          </label>
          <p className="hint small">Demo account: student@cit.edu / LearnGo2026</p>
        </div>

        <div className="auth-actions">
          <button type="submit" className="btn btn-block" disabled={submitting}>
            {submitting ? "Logging in…" : "Login"}
          </button>
          <button type="button" className="btn btn-ghost btn-block"
            onClick={() => setError("Google sign-in is not connected yet.")}>Login with Google</button>
          <p className="switch">Don&apos;t have an account? <Link href="/register" className="underline">Sign up</Link></p>
        </div>
      </form>
    </AuthShell>
  );
}
