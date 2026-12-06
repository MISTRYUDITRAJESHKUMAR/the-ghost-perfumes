"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, MailCheck } from "lucide-react";
import { useApp } from "@/components/AppProvider";

function AuthFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/collection";
  const isAdminLoginOnly = nextPath === "/admin";

  const { user, refreshAuthAndCart, consumePendingAction, showToast, logout } = useApp();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "login"
            ? { email, password }
            : { email, password, name, phone, address }
        ),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        setSubmitting(false);
        return;
      }

      await refreshAuthAndCart();
      await consumePendingAction();
      showToast(`Signed in as ${data.user.email}. Account synced from DB.`);
      if (data.user.isAdmin && nextPath === "/collection") {
        router.push("/admin");
      } else {
        router.push(nextPath);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="border border-[#BFA15E] bg-[#0F0F0F] p-8 text-[#F2E8D6]">
          <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[#BFA15E]">
            <MailCheck className="h-4 w-4" />
            Email Account Synced
          </div>
          <h1 className="mt-3 font-display text-3xl font-semibold text-[#F2E8D6]">
            {user.name}
          </h1>
          <p className="mt-1 font-mono text-xs text-[#BFA15E]">{user.email}</p>
          <p className="mt-4 text-sm text-[#F2E8D6]/80">
            Your shopping bag, wishlist, shipping profile, and live order tracking are permanently
            tied to this email in our fast database. Log in from any device to continue seamlessly.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/cart" className="tgp-btn-gold px-5 py-2.5 text-xs">
              Open Bag
            </Link>
            <Link
              href="/orders"
              className="border border-[#BFA15E] px-5 py-2.5 text-xs uppercase tracking-widest text-[#BFA15E] hover:bg-[#BFA15E] hover:text-[#0F0F0F]"
            >
              My Orders &amp; Live Tracking
            </Link>
            {user.isAdmin && (
              <Link
                href="/admin"
                className="border border-[#F2E8D6]/40 px-5 py-2.5 text-xs uppercase tracking-widest text-[#F2E8D6] hover:border-[#BFA15E] hover:text-[#BFA15E]"
              >
                Open Admin Portal
              </Link>
            )}
            <button
              type="button"
              onClick={logout}
              className="border border-[#F2E8D6]/30 px-5 py-2.5 text-xs uppercase tracking-widest text-[#F2E8D6]/80 hover:border-[#BFA15E]"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-14 sm:px-6">
      <div className="border border-[#BFA15E] bg-[#0F0F0F] p-7 text-[#F2E8D6] sm:p-9">
        <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#BFA15E]">
          <ShieldCheck className="h-4 w-4" />
          Cross-Device Email Authentication
        </div>
        <h1 className="mt-2 font-display text-3xl font-semibold text-[#F2E8D6]">
          {isAdminLoginOnly
            ? "Owner Admin Sign In"
            : mode === "login"
              ? "Sign In to The Atelier"
              : "Create Your Atelier Account"}
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-[#F2E8D6]/75">
          {isAdminLoginOnly
            ? "Admin registration is disabled. Sign in with an authorized owner email to open the Admin Portal."
            : "Browsing is always open. Sign in with your email to add fragrances to your bag, generate WhatsApp order bills, and sync your data across any device."}
        </p>

        {/* Tabs (Register hidden on Admin sign-in route) */}
        {!isAdminLoginOnly && (
          <div className="mt-6 grid grid-cols-2 border border-[#BFA15E]/40">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`py-2.5 font-mono text-xs uppercase tracking-widest ${
                mode === "login"
                  ? "bg-[#BFA15E] font-bold text-[#0F0F0F]"
                  : "text-[#F2E8D6]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`py-2.5 font-mono text-xs uppercase tracking-widest ${
                mode === "register"
                  ? "bg-[#BFA15E] font-bold text-[#0F0F0F]"
                  : "text-[#F2E8D6]"
              }`}
            >
              Register
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "register" && (
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#BFA15E]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="mt-1.5 w-full border border-[#BFA15E]/40 bg-[#181818] px-3.5 py-2.5 text-sm text-[#F2E8D6] focus:border-[#BFA15E] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#BFA15E]">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="mt-1.5 w-full border border-[#BFA15E]/40 bg-[#181818] px-3.5 py-2.5 text-sm text-[#F2E8D6] focus:border-[#BFA15E] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#BFA15E]">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="mt-1.5 w-full border border-[#BFA15E]/40 bg-[#181818] px-3.5 py-2.5 text-sm text-[#F2E8D6] focus:border-[#BFA15E] focus:outline-none"
            />
          </div>

          {mode === "register" && (
            <>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-[#BFA15E]">
                  WhatsApp / Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="mt-1.5 w-full border border-[#BFA15E]/40 bg-[#181818] px-3.5 py-2.5 text-sm text-[#F2E8D6] focus:border-[#BFA15E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-[#BFA15E]">
                  Delivery Address
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, City, State, PIN Code"
                  className="mt-1.5 w-full border border-[#BFA15E]/40 bg-[#181818] px-3.5 py-2.5 text-sm text-[#F2E8D6] focus:border-[#BFA15E] focus:outline-none"
                />
              </div>
            </>
          )}

          {error && (
            <div className="border border-red-400/60 bg-red-950/40 px-3.5 py-2.5 text-xs text-[#F2E8D6]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="tgp-btn-gold w-full py-3.5 text-xs disabled:opacity-60"
          >
            {submitting
              ? "Synchronizing..."
              : mode === "login"
                ? "Sign In & Sync Account"
                : "Register & Sync Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center font-mono text-xs">Loading Auth...</div>}>
      <AuthFormInner />
    </Suspense>
  );
}
