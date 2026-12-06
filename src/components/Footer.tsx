import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[#BFA15E]/35 bg-[#0F0F0F] text-[#F2E8D6]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div>
          <h3 className="font-display text-lg font-semibold tracking-[0.2em] text-[#BFA15E]">
            THE GHOST PERFUMES
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#F2E8D6]/80">
            Architectural nocturnal fragrances crafted in small macerated batches.
            Explore every flacon in 3D and experience its six-hour skin drydown.
          </p>
        </div>

        <div>
          <h4 className="font-mono text-xs uppercase tracking-[0.2em] text-[#BFA15E]">
            Storefront
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/" className="hover:text-[#BFA15E]">Home Atelier</Link></li>
            <li><Link href="/collection" className="hover:text-[#BFA15E]">3D Collection & Filter</Link></li>
            <li><Link href="/drydown" className="hover:text-[#BFA15E]">Drydown 6h Lab</Link></li>
            <li><Link href="/maison" className="hover:text-[#BFA15E]">Maison & Live Notes</Link></li>
            <li><Link href="/atelier" className="hover:text-[#BFA15E]">Atelier Concierge</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-mono text-xs uppercase tracking-[0.2em] text-[#BFA15E]">
            WhatsApp Order Desk
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <a
                href="https://wa.me/917874848643"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#BFA15E]"
              >
                Primary Desk: +91 7874848643
              </a>
            </li>
            <li>
              <a
                href="https://wa.me/917046626097"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#BFA15E]"
              >
                Secondary Desk: +91 7046626097
              </a>
            </li>
            <li><Link href="/orders" className="hover:text-[#BFA15E]">Live Order Tracking</Link></li>
            <li><Link href="/admin" className="hover:text-[#BFA15E]">Owner Admin Portal</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-mono text-xs uppercase tracking-[0.2em] text-[#BFA15E]">
            Purchase Policy
          </h4>
          <p className="mt-4 border border-[#BFA15E]/35 p-3.5 text-xs leading-relaxed text-[#F2E8D6]/85">
            <strong className="text-[#BFA15E]">NO RETURNS ALLOWED:</strong> To protect
            botanical purity and seal authenticity, all fragrance orders are strictly final
            sale upon payment. Bill invoice files are generated automatically at checkout.
          </p>
        </div>
      </div>

      <div className="border-t border-[#BFA15E]/20 px-4 py-5 text-center font-mono text-xs tracking-widest text-[#F2E8D6]/60">
        © {new Date().getFullYear()} THE GHOST PERFUMES • ALL RIGHTS RESERVED
      </div>
    </footer>
  );
}
