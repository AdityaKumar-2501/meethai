"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { BrandIcon } from "@/components/ui/BrandIcon";
import { useStore, type CustomerUser } from "@/components/providers/StoreProvider";
import { cn } from "@/lib/utils";

const DEMO_EMAIL = "aditi@mithai.demo";
const DEMO_PASSWORD = "SweetDemo123!";

function sanitizeNextPath(raw?: string): string {
  if (!raw || typeof raw !== "string") return "/account";
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return "/account";
  if (trimmed.includes("\\") || /[\u0000-\u001f\u007f]/.test(trimmed)) return "/account";
  return trimmed;
}

export function AuthCardClient({
  mode,
  nextPath,
}: {
  mode: "login" | "signup";
  nextPath?: string;
}) {
  const router = useRouter();
  const { site, user, authLoading, cartCount, setUser, logoutCustomer } = useStore();

  const safeNext = useMemo(() => sanitizeNextPath(nextPath), [nextPath]);
  const hasExplicitNext = Boolean(nextPath && safeNext !== "/account");
  const isCheckoutFlow = safeNext.startsWith("/checkout");

  const loginHref = hasExplicitNext
    ? `/login?next=${encodeURIComponent(safeNext)}`
    : "/login";
  const signupHref = hasExplicitNext
    ? `/signup?next=${encodeURIComponent(safeNext)}`
    : "/signup";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = () => {
    if (error) setError(null);
  };

  const handleFillDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setError(null);
  };

  const handleSwitchAccount = async () => {
    setSigningOut(true);
    try {
      await logoutCustomer();
    } finally {
      setSigningOut(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Enter your email and password to continue.");
      return;
    }

    if (mode === "signup") {
      if (name.trim().length < 2) {
        setError("Enter your full name to create an account.");
        return;
      }
      if (phone.trim().length < 7) {
        setError("Enter a valid mobile number for delivery updates.");
        return;
      }
      if (password.length < 8) {
        setError("Use at least 8 characters for your password.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/signup";
      const payload =
        mode === "login"
          ? { email: trimmedEmail, password }
          : {
              name: name.trim(),
              email: trimmedEmail,
              phone: phone.trim(),
              password,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      let data: { user?: CustomerUser; error?: string } = {};
      try {
        data = (await res.json()) as { user?: CustomerUser; error?: string };
      } catch {
        // non-JSON response handled below
      }

      if (!res.ok || !data.user) {
        const fallback =
          mode === "login"
            ? "Could not sign in. Check your email and password, then try again."
            : "Could not create your account. Check your details and try again.";
        setError(data.error ?? fallback);
        return;
      }

      setUser(data.user);
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mx-auto max-w-[460px]">
        {/* Checkout bag reassurance chip */}
        {isCheckoutFlow && cartCount > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mb-5 flex items-center justify-center gap-2 rounded-full bg-[var(--color-sage)]/80 border border-[var(--color-primary)]/10 px-4 py-2 text-xs font-semibold text-[var(--color-primary)]"
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
            <span>
              {cartCount} {cartCount === 1 ? "item" : "items"} saved in your bag while you{" "}
              {mode === "login" ? "sign in" : "create an account"}
            </span>
          </motion.div>
        )}

        {/* Layered editorial card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          {/* Decorative pastel offset frame */}
          <div
            aria-hidden="true"
            className="hidden sm:block absolute -inset-2.5 rounded-[1.85rem] bg-[var(--color-peach)]/35 border border-[var(--color-border)]/70 -rotate-[0.8deg]"
          />

          <div className="relative rounded-[var(--radius-banner)] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 sm:p-8 shadow-[0_18px_45px_-28px_rgba(87,37,56,0.38)]">
            {/* Brand eyebrow */}
            <div className="flex items-center gap-2 text-[var(--color-primary)] mb-4">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[var(--color-butter)]/75">
                <BrandIcon name={site.brand.logoIcon} className="w-4 h-4" />
              </span>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                {site.brand.name} account
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-[2.1rem] font-bold leading-tight text-[var(--color-primary)]">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--color-text-muted)] leading-relaxed">
              {mode === "login"
                ? isCheckoutFlow
                  ? "Sign in to finish your order and track delivery updates."
                  : "Sign in to view past orders and check out faster."
                : isCheckoutFlow
                ? "Create an account to complete checkout and save your order history."
                : "Save your details for faster checkout and live order tracking."}
            </p>

            {/* Mode switcher tabs */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="mt-6 grid grid-cols-2 rounded-full bg-[var(--color-surface-muted)] p-1 border border-[var(--color-border)]/70"
            >
              <Link
                role="tab"
                aria-selected={mode === "login"}
                href={loginHref}
                className={cn(
                  "relative z-10 inline-flex items-center justify-center min-h-[44px] rounded-full text-sm font-semibold transition-colors",
                  mode === "login"
                    ? "text-[var(--color-primary-foreground)]"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
                )}
              >
                {mode === "login" && (
                  <motion.span
                    layoutId="auth-mode-tab"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-[var(--color-primary)]"
                  />
                )}
                Sign in
              </Link>
              <Link
                role="tab"
                aria-selected={mode === "signup"}
                href={signupHref}
                className={cn(
                  "relative z-10 inline-flex items-center justify-center min-h-[44px] rounded-full text-sm font-semibold transition-colors",
                  mode === "signup"
                    ? "text-[var(--color-primary-foreground)]"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
                )}
              >
                {mode === "signup" && (
                  <motion.span
                    layoutId="auth-mode-tab"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-[var(--color-primary)]"
                  />
                )}
                Create account
              </Link>
            </div>

            {/* Already signed in state */}
            {!authLoading && user ? (
              <div className="mt-6 rounded-[var(--radius-card)] bg-[var(--color-sage)]/75 border border-[var(--color-primary)]/10 p-5">
                <p className="text-sm font-bold text-[var(--color-primary)]">
                  Signed in as {user.name}
                </p>
                <p className="mt-0.5 text-xs text-[var(--color-primary)]/80 break-all">
                  {user.email}
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Link href={safeNext} className="btn-primary min-h-[44px]">
                    <span>{isCheckoutFlow ? "Continue to checkout" : "Go to account"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    disabled={signingOut}
                    onClick={handleSwitchAccount}
                    className="btn-outline !bg-white/85 min-h-[44px]"
                  >
                    {signingOut ? "Signing out..." : "Sign out"}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                {error && (
                  <div
                    role="alert"
                    aria-live="assertive"
                    className="flex items-start gap-2.5 rounded-xl bg-[#fff2f3] border border-[var(--color-danger)]/35 px-3.5 py-3 text-xs sm:text-sm font-medium text-[#8c2432]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[var(--color-danger)]" />
                    <span>{error}</span>
                  </div>
                )}

                {mode === "signup" && (
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-bold text-[var(--color-primary)] mb-1.5"
                    >
                      Full name
                    </label>
                    <input
                      id="auth-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        clearError();
                      }}
                      placeholder="Aditi Shah"
                      className="input-editorial min-h-[44px]"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-bold text-[var(--color-primary)] mb-1.5"
                  >
                    Email address
                  </label>
                  <input
                    id="auth-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearError();
                    }}
                    placeholder="you@example.com"
                    className="input-editorial min-h-[44px]"
                  />
                </div>

                {mode === "signup" && (
                  <div>
                    <label
                      htmlFor="auth-phone"
                      className="block text-xs font-bold text-[var(--color-primary)] mb-1.5"
                    >
                      Mobile number
                    </label>
                    <input
                      id="auth-phone"
                      name="phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        clearError();
                      }}
                      placeholder="+91 90000 00000"
                      className="input-editorial min-h-[44px]"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-bold text-[var(--color-primary)] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="auth-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={mode === "signup" ? 8 : undefined}
                      autoComplete={
                        mode === "login" ? "current-password" : "new-password"
                      }
                      aria-describedby={
                        mode === "signup" ? "auth-password-hint" : undefined
                      }
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearError();
                      }}
                      placeholder={
                        mode === "login" ? "Enter your password" : "At least 8 characters"
                      }
                      className="input-editorial min-h-[44px] !pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      className="absolute right-0.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl text-[var(--color-text-muted)] hover:text-[var(--color-primary)] cursor-pointer transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" strokeWidth={2} />
                      ) : (
                        <Eye className="w-4 h-4" strokeWidth={2} />
                      )}
                    </button>
                  </div>
                  {mode === "signup" && (
                    <p
                      id="auth-password-hint"
                      className="mt-1.5 text-xs text-[var(--color-text-muted)]"
                    >
                      Use at least 8 characters.
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary w-full min-h-[46px] mt-2"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {mode === "login"
                      ? submitting
                        ? "Signing in..."
                        : "Sign in"
                      : submitting
                      ? "Creating account..."
                      : "Create account"}
                  </span>
                </button>
              </form>
            )}

            {/* Demo credentials helper card on login mode */}
            {mode === "login" && !user && (
              <div className="mt-6 rounded-[var(--radius-card)] bg-[var(--color-butter)]/50 border border-[var(--color-primary)]/12 p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-primary)]">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      Demo account
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-primary)]/85 break-all">
                      <span className="font-semibold">Email:</span> {DEMO_EMAIL}
                    </p>
                    <p className="text-xs text-[var(--color-primary)]/85">
                      <span className="font-semibold">Password:</span> {DEMO_PASSWORD}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleFillDemo}
                    className="btn-outline !bg-white/90 !py-2 !px-3.5 !text-xs min-h-[44px] shrink-0 self-start sm:self-center"
                  >
                    Fill demo details
                  </button>
                </div>
              </div>
            )}

            {/* Footer switch link */}
            {!user && (
              <p className="mt-6 text-center text-xs sm:text-sm text-[var(--color-text-muted)]">
                {mode === "login" ? "New to " : "Already have an account with "}
                {site.brand.name}?{" "}
                <Link
                  href={mode === "login" ? signupHref : loginHref}
                  className="font-semibold text-[var(--color-primary)] underline underline-offset-4 hover:opacity-80"
                >
                  {mode === "login" ? "Create account" : "Sign in"}
                </Link>
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
