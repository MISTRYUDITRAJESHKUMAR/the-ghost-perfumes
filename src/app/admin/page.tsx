import React from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { AdminClient } from "@/components/AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSessionUser();

  if (!session) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="border border-[#BFA15E] bg-[#0F0F0F] p-10 text-[#F2E8D6]">
          <ShieldAlert className="mx-auto h-10 w-10 text-[#BFA15E]" />
          <h1 className="mt-4 font-display text-3xl text-[#BFA15E]">
            Owner Sign In Required
          </h1>
          <p className="mt-3 text-sm text-[#F2E8D6]/80">
            Admin registration is disabled. Sign in using one of the authorized owner email
            accounts to access the Command Studio.
          </p>
          <Link href="/auth?next=/admin" className="tgp-btn-gold mt-6 inline-block px-7 py-3 text-xs">
            Sign In to Admin
          </Link>
        </div>
      </div>
    );
  }

  if (!session.isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="border border-[#BFA15E] bg-[#0F0F0F] p-10 text-[#F2E8D6]">
          <ShieldAlert className="mx-auto h-10 w-10 text-[#BFA15E]" />
          <h1 className="mt-4 font-display text-3xl text-[#BFA15E]">
            403 — Access Restricted
          </h1>
          <p className="mt-3 text-sm text-[#F2E8D6]/80">
            You are signed in as <span className="font-mono text-[#BFA15E]">{session.email}</span>.
            This Admin Module is strictly locked to the authorized owner emails only.
          </p>
          <Link href="/" className="tgp-btn-gold mt-6 inline-block px-7 py-3 text-xs">
            Return to Storefront
          </Link>
        </div>
      </div>
    );
  }

  return <AdminClient adminEmail={session.email} />;
}
