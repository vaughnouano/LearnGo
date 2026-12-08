"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import AuthShell from "@/components/AuthShell";

export default function RegisterPage() {
  const { user, ready, register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", program: "BS Information Technology", password: "" });
  const [showPassword, setShowPassword] = useState(false);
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

  const hasMinLength = form.password.length >= 8;
  const hasLetter = /[A-Za-z]/.test(form.password);
  const hasNumber = /\d/.test(form.password);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return setError("Please enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError("Enter a valid email address.");
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(form.password)) {
      return setError("Password needs at least 8 characters, with a letter and a number.");
    }
    setSubmitting(true);
    setError("");
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        program: form.program.trim(),
        password: form.password,
      });
      router.push("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell title="Create account" subtitle="Start tracking your courses and progress.">
      <form onSubmit={handleSubmit} noValidate>
        <div className="auth-fields" style={{ paddingTop: 18 }}>
          {error && <div className="alert alert-error">{error}</div>}
          <label>
            Full Name
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Juan Dela Cruz"
              autoComplete="name"
            />
          </label>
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
            Program
            <input
              name="program"
              value={form.program}
              onChange={handleChange}
              placeholder="BS Information Technology"
            />
          </label>
          <label>
            Password
            <div className="lg-input-wrap">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={handleChange}
                placeholder="Create a strong password"
                autoComplete="new-password"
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
          <div
            style={{
              display: "flex",
              gap: 6,
              flexWrap: "wrap",
              padding: "10px 12px",
              borderRadius: 10,
              background: "#fafafa",
              border: "1px solid var(--line)",
            }}
            aria-label="Password requirements"
          >
            <span className={hasMinLength ? "pill pill-dark" : "pill"}>
              {hasMinLength ? "✓" : "·"} 8+ chars
            </span>
            <span className={hasLetter ? "pill pill-dark" : "pill"}>
              {hasLetter ? "✓" : "·"} 1 letter
            </span>
            <span className={hasNumber ? "pill pill-dark" : "pill"}>
              {hasNumber ? "✓" : "·"} 1 number
            </span>
          </div>
        </div>

        <div className="auth-actions" style={{ background: "#fafafa", padding: "18px 24px 22px" }}>
          <button type="submit" className="btn btn-block" disabled={submitting}>
            {submitting ? "Creating account…" : "Create account"}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-block"
            onClick={() => setError("Google sign-up is not connected yet.")}
          >
            Sign up with Google
          </button>
          <p className="switch">
            Already have an account? <Link href="/login" className="underline">Login</Link>
          </p>
        </div>
      </form>
    </AuthShell>
  );
}
