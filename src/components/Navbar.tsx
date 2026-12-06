"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, User, ShieldCheck, Menu, X, Package } from "lucide-react";
import { useApp } from "./AppProvider";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/collection", label: "Collection" },
  { href: "/drydown", label: "Drydown Lab" },
  { href: "/maison", label: "Maison" },
  { href: "/atelier", label: "Atelier" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, cartCount, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#BFA15E]/30 bg-[#0F0F0F] text-[#F2E8D6]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3.5 sm:px-6 sm:py-4">
        <Link href="/" className="group flex min-w-0 items-center gap-2 sm:gap-2.5">
          <img
            src="/images/ghost-logo.png"
            alt="The Ghost Perfumes Logo"
            className="h-7 w-7 shrink-0 object-contain mix-blend-screen sm:h-9 sm:w-9"
          />
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-display text-xs font-semibold tracking-[0.12em] text-[#BFA15E] sm:text-xl sm:tracking-[0.22em]">
              THE GHOST PERFUMES
            </span>
            <span className="truncate font-mono text-[8.5px] tracking-[0.14em] text-[#F2E8D6]/70 sm:text-[10px] sm:tracking-[0.28em]">
              HAUTE OLFACTORY ATELIER
            </span>
          </div>
        </Link>

        {/* Desktop 5-Page Navigation */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-xs font-medium uppercase tracking-[0.18em] transition-colors ${
                  active
                    ? "border-b border-[#BFA15E] pb-1 text-[#BFA15E]"
                    : "text-[#F2E8D6] hover:text-[#BFA15E]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          {user && (
            <Link
              href="/orders"
              className={`hidden items-center gap-1.5 text-xs uppercase tracking-[0.14em] sm:inline-flex ${
                pathname.startsWith("/orders")
                  ? "text-[#BFA15E]"
                  : "text-[#F2E8D6] hover:text-[#BFA15E]"
              }`}
            >
              <Package className="h-4 w-4 text-[#BFA15E]" />
              <span>Orders</span>
            </Link>
          )}

          {user?.isAdmin && (
            <Link
              href="/admin"
              className="hidden items-center gap-1.5 border border-[#BFA15E] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#BFA15E] transition hover:bg-[#BFA15E] hover:text-[#0F0F0F] sm:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}

          <Link
            href="/cart"
            className="relative inline-flex items-center gap-1.5 border border-[#BFA15E]/40 px-2 py-1.5 text-xs uppercase tracking-[0.14em] text-[#F2E8D6] transition hover:border-[#BFA15E] hover:text-[#BFA15E] sm:px-3"
            aria-label="Shopping Bag"
          >
            <ShoppingBag className="h-4 w-4 text-[#BFA15E]" />
            <span className="hidden sm:inline">Bag</span>
            <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center bg-[#BFA15E] px-1 font-mono text-[11px] font-bold text-[#0F0F0F]">
              {cartCount}
            </span>
          </Link>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/auth"
                className="flex items-center gap-1.5 text-xs text-[#F2E8D6] hover:text-[#BFA15E]"
                title={user.email}
              >
                <User className="h-4 w-4 text-[#BFA15E]" />
                <span className="max-w-[110px] truncate">{user.name.split(" ")[0]}</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="text-[11px] uppercase tracking-widest text-[#F2E8D6]/70 hover:text-[#BFA15E]"
              >
                Out
              </button>
            </div>
          ) : (
            <Link
              href="/auth"
              className="hidden border border-[#BFA15E] bg-[#BFA15E] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#0F0F0F] transition hover:bg-[#0F0F0F] hover:text-[#BFA15E] sm:inline-block"
            >
              Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex items-center justify-center border border-[#BFA15E]/40 p-1.5 text-[#BFA15E] md:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#BFA15E]/25 bg-[#0F0F0F] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`py-1 text-xs uppercase tracking-[0.18em] ${
                  pathname === link.href ? "text-[#BFA15E]" : "text-[#F2E8D6]"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="my-1 h-px bg-[#BFA15E]/25" />
            <Link
              href="/orders"
              onClick={() => setMobileOpen(false)}
              className="py-1 text-xs uppercase tracking-[0.18em] text-[#F2E8D6]"
            >
              Live Orders & Tracking
            </Link>
            {user?.isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="py-1 text-xs uppercase tracking-[0.18em] text-[#BFA15E]"
              >
                Owner Admin Portal
              </Link>
            )}
            {user ? (
              <div className="flex items-center justify-between pt-2">
                <span className="truncate text-xs text-[#F2E8D6]/80">{user.email}</span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="border border-[#BFA15E] px-3 py-1 text-xs uppercase text-[#BFA15E]"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link
                href="/auth"
                onClick={() => setMobileOpen(false)}
                className="mt-1 inline-block bg-[#BFA15E] px-4 py-2 text-center text-xs font-bold uppercase tracking-[0.16em] text-[#0F0F0F]"
              >
                Sign In / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
