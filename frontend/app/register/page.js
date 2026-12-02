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
    <AuthShell title="Create account">
      <form onSubmit={handleSubmit} noValidate>
        <div className="auth-fields">
          {error && <div className="alert alert-error">{error}</div>}
          <label>Full Name
            <input name="name" value={form.name} onChange={handleChange} autoComplete="name" />
          </label>
          <label>Email
            <input name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" />
          </label>
          <label>Program
            <input name="program" value={form.program} onChange={handleChange} placeholder="BS Information Technology" />
          </label>
          <label>Password
            <input name="password" type="password" value={form.password} onChange={handleChange} autoComplete="new-password" />
          </label>
          <p className="hint small">At least 8 characters, with a letter and a number.</p>
        </div>

        <div className="auth-actions">
          <button type="submit" className="btn btn-block" disabled={submitting}>
            {submitting ? "Creating account…" : "Create account"}
          </button>
          <button type="button" className="btn btn-ghost btn-block"
            onClick={() => setError("Google sign-up is not connected yet.")}>Sign up with Google</button>
          <p className="switch">Already have an account? <Link href="/login" className="underline">Login</Link></p>
        </div>
      </form>
    </AuthShell>
  );
}
