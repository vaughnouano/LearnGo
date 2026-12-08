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
  const [showPassword, setShowPassword] = useState(false);
  const [infoMessage, setInfoMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (ready && user) router.replace("/dashboard");
  }, [ready, user, router]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  }

  function fillDemoAccount() {
    setForm({ email: "student@cit.edu", password: "LearnGo2026" });
    setError("");
    setInfoMessage("Demo credentials filled in. Click Login to continue.");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.email.trim() || !form.password) return setError("Enter your email and password.");
    setSubmitting(true);
    setError("");
    setInfoMessage("");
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
    <AuthShell title="Welcome Back!" subtitle="Sign in to continue your courses.">
      <form onSubmit={handleSubmit} noValidate>
        <div className="auth-fields" style={{ paddingTop: 18 }}>
          {error && <div className="alert alert-error">{error}</div>}
          {infoMessage && <div className="alert alert-ok">{infoMessage}</div>}

          <label>
            Email
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="student@cit.edu"
              autoComplete="email"
            />
          </label>

          <label>
            <span className="label-row">
              Password
              <button
                type="button"
                className="underline"
                style={{ background: "none", border: 0, padding: 0, font: "inherit", color: "var(--muted)" }}
                onClick={() => {
                  setError("");
                  setInfoMessage("Password resets are managed by your instructor or via Profile once signed in.");
                }}
              >
                Forgot your password?
              </button>
            </span>
            <div className="lg-input-wrap">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="lg-input-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </label>

          <div className="lg-demo-box">
            <div>
              <strong style={{ display: "block", fontSize: "0.75rem", letterSpacing: "0.04em", textTransform: "uppercase" }}>
                Demo Account
              </strong>
              <span className="hint small">student@cit.edu / LearnGo2026</span>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={fillDemoAccount}>
              Use demo
            </button>
          </div>
        </div>

        <div className="auth-actions" style={{ background: "#fafafa", padding: "18px 24px 22px" }}>
          <button type="submit" className="btn btn-block" disabled={submitting}>
            {submitting ? "Logging in…" : "Login"}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-block"
            onClick={() => {
              setInfoMessage("");
              setError("Google sign-in is not connected yet.");
            }}
          >
            Login with Google
          </button>
          <p className="switch">
            Don&apos;t have an account? <Link href="/register" className="underline">Sign up</Link>
          </p>
        </div>
      </form>
    </AuthShell>
  );
}
