"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, Eye, EyeOff } from "lucide-react";
import { BrandIcon } from "@/components/ui/BrandIcon";

export function AdminLoginClient({ brandName }: { brandName: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Incorrect email or password.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-[var(--color-background)]">
      <div className="w-full max-w-md rounded-[var(--radius-banner)] bg-[var(--color-surface)] border border-[var(--color-border)] p-8 shadow-[0_18px_45px_-28px_rgba(87,37,56,0.35)]">
        <div className="inline-flex items-center gap-2 text-[var(--color-primary)] mb-5">
          <BrandIcon name="flower" className="w-5 h-5" />
          <span className="font-display text-xl font-bold">{brandName}</span>
        </div>

        <h1 className="font-display text-3xl font-bold text-[var(--color-primary)]">
          Admin Studio
        </h1>
        <p className="mt-1.5 text-sm text-[var(--color-text-muted)]">
          Sign in to manage products, orders, categories, copy, and theme tokens.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-bold text-[var(--color-primary)] mb-1.5">
              Admin email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                placeholder="admin@mithaiandco.in"
                className="input-editorial !pl-10"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-bold text-[var(--color-primary)] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-password"
                type={showPass ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                placeholder="Enter password"
                className="input-editorial !pl-10 !pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[var(--color-text-muted)] hover:text-[var(--color-primary)] cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-[#fff2f3] border border-[#b83b4a]/30 px-3.5 py-2.5 text-xs font-semibold text-[#8c2432]">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full !py-3 min-h-[46px]">
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="mt-5 rounded-xl bg-[var(--color-surface-muted)] p-3.5 text-xs text-[var(--color-text-muted)] space-y-1">
          <p className="font-bold text-[var(--color-primary)]">Default local credentials</p>
          <p>Email: <code>admin@mithaiandco.in</code></p>
          <p>Password: <code>mithai-admin-2026</code></p>
          <button
            type="button"
            onClick={() => {
              setEmail("admin@mithaiandco.in");
              setPassword("mithai-admin-2026");
            }}
            className="mt-1 font-bold text-[var(--color-primary)] underline underline-offset-2 cursor-pointer"
          >
            Fill local credentials
          </button>
        </div>
      </div>
    </div>
  );
}
