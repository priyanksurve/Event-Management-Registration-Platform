"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, ShieldAlert } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Invalid credentials");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-aurora-dark text-white relative overflow-hidden flex flex-col justify-center px-4 py-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-50" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-rose-500/20 blur-3xl animate-orb-a" />
        <div className="absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-indigo-500/25 blur-3xl animate-orb-b" />
      </div>
      <div className="relative z-10 mx-auto w-full max-w-md space-y-6 animate-fade-up">
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400 mx-auto animate-float-slow">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold">Platform Admin Login</h1>
          <p className="text-sm text-slate-400">
            Moderation &amp; oversight console for EventForge owners.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 space-y-4"
        >
          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@eventforge.local"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Admin Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign in as Admin
          </button>

          <p className="text-xs text-slate-400 text-center">
            Configured via <code className="font-mono">ADMIN_EMAIL</code> &amp;{" "}
            <code className="font-mono">ADMIN_PASSWORD</code> in{" "}
            <code className="font-mono">.env</code>.
          </p>
        </form>

        <p className="text-center text-sm text-slate-400">
          <Link href="/" className="hover:text-white underline">
            ← Back to EventForge Home
          </Link>
        </p>
      </div>
    </div>
  );
}
