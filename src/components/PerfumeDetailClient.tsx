"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Heart, ShoppingBag, ShieldAlert, Box, ChevronLeft, ChevronRight, Images } from "lucide-react";
import { PerfumeDTO } from "@/lib/types";
import { Perfume3DStage } from "./Perfume3DStage";
import { useApp } from "./AppProvider";

export function PerfumeDetailClient({ perfume }: { perfume: PerfumeDTO }) {
  const { addToCart, toggleWishlist, wishlistIds } = useApp();
  const sizes = perfume.sizes.length > 0 ? perfume.sizes : [{ ml: 50, priceInr: perfume.priceInr }];
  const [selectedSize, setSelectedSize] = useState(sizes[sizes.length - 1]);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const photos = (perfume.images && perfume.images.length > 0 ? perfume.images : perfume.imageUrl ? [perfume.imageUrl] : []).filter(Boolean);
  const [mediaMode, setMediaMode] = useState<"3d" | "photo">("3d");
  const [photoIdx, setPhotoIdx] = useState(0);

  const isSaved = wishlistIds.includes(perfume.id);

  function showPrevPhoto() {
    if (photos.length === 0) return;
    setMediaMode("photo");
    setPhotoIdx((prev) => (prev - 1 + photos.length) % photos.length);
  }

  function showNextPhoto() {
    if (photos.length === 0) return;
    setMediaMode("photo");
    setPhotoIdx((prev) => (prev + 1) % photos.length);
  }

  async function handleAdd() {
    setAdding(true);
    await addToCart(perfume.id, selectedSize.ml, qty);
    setAdding(false);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link
        href="/collection"
        className="mb-6 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#0F0F0F]/80 hover:text-[#0F0F0F]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Collection
      </Link>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Full 3D Interactive Stage + Multi-Image Gallery */}
        <div className="lg:col-span-6">
          <div className="relative">
            {mediaMode === "3d" ? (
              <Perfume3DStage
                name={perfume.name}
                modelUrl={perfume.modelUrl}
                imageUrl={perfume.imageUrl}
                liquidHex={perfume.liquidHex}
                bottleShape={perfume.bottleShape}
                capStyle={perfume.capStyle}
                heightClass="h-[400px] sm:h-[500px]"
              />
            ) : (
              <div className="relative flex h-[400px] items-center justify-center overflow-hidden border border-[#BFA15E]/40 bg-[#070708] sm:h-[500px]">
                <img
                  src={photos[photoIdx] || perfume.imageUrl}
                  alt={`${perfume.name} — Photo ${photoIdx + 1}`}
                  className="h-full w-full object-contain p-3"
                />
                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={showPrevPhoto}
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 border border-[#BFA15E]/60 bg-[#0F0F0F]/85 p-2 text-[#BFA15E] transition hover:bg-[#BFA15E] hover:text-[#0F0F0F]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={showNextPhoto}
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 border border-[#BFA15E]/60 bg-[#0F0F0F]/85 p-2 text-[#BFA15E] transition hover:bg-[#BFA15E] hover:text-[#0F0F0F]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <span className="absolute bottom-3 right-3 border border-[#BFA15E]/50 bg-[#0F0F0F]/90 px-2.5 py-1 font-mono text-[11px] text-[#BFA15E]">
                      {photoIdx + 1} / {photos.length}
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          {/* 3D + Photos Switcher Strip */}
          {photos.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setMediaMode("3d")}
                className={`flex h-16 w-20 flex-col items-center justify-center gap-1 border font-mono text-[10px] uppercase tracking-wider transition ${
                  mediaMode === "3d"
                    ? "border-[#BFA15E] bg-[#0F0F0F] text-[#BFA15E] shadow-[0_0_0_1px_#BFA15E]"
                    : "border-[#0F0F0F]/25 bg-[#F2E8D6] text-[#0F0F0F] hover:border-[#0F0F0F]"
                }`}
              >
                <Box className="h-4 w-4" />
                <span>3D View</span>
              </button>
              {photos.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => {
                    setPhotoIdx(idx);
                    setMediaMode("photo");
                  }}
                  aria-label={`View photo ${idx + 1} of ${perfume.name}`}
                  className={`relative h-16 w-16 overflow-hidden border bg-[#070708] transition ${
                    mediaMode === "photo" && photoIdx === idx
                      ? "border-[#BFA15E] ring-2 ring-[#BFA15E]"
                      : "border-[#0F0F0F]/25 opacity-80 hover:opacity-100"
                  }`}
                >
                  <img src={src} alt={`${perfume.name} thumbnail ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <p className="mt-2 flex items-center gap-1.5 font-mono text-[11px] text-[#0F0F0F]/70">
            <Images className="h-3.5 w-3.5 text-[#BFA15E]" />
            {mediaMode === "3d"
              ? 'Drag anywhere on the 3D viewport to rotate 360°. Click thumbnails above to view bottle photos.'
              : `Viewing bottle gallery (${photoIdx + 1} of ${photos.length}). Click "3D View" to inspect 360° model.`}
          </p>
        </div>

        {/* Right: Olfactory & Commerce Details */}
        <div className="lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#0F0F0F]/70">
              {perfume.house} • {perfume.family}
            </span>
            <button
              type="button"
              onClick={() => toggleWishlist(perfume.id)}
              className="inline-flex items-center gap-1.5 border border-[#0F0F0F]/30 px-3 py-1.5 font-mono text-[11px] uppercase hover:bg-[#0F0F0F] hover:text-[#BFA15E]"
            >
              <Heart className={`h-3.5 w-3.5 ${isSaved ? "fill-[#BFA15E] text-[#BFA15E]" : ""}`} />
              {isSaved ? "Saved" : "Save"}
            </button>
          </div>

          <h1 className="mt-3 font-display text-4xl font-semibold text-[#0F0F0F] sm:text-5xl">
            {perfume.name}
          </h1>
          <p className="mt-2 font-mono text-xs uppercase tracking-[0.18em] text-[#0F0F0F]/75">
            {perfume.subtitle}
          </p>

          <p className="mt-5 text-sm leading-relaxed text-[#0F0F0F]/85 sm:text-base">
            {perfume.description}
          </p>

          {/* Metrics Row */}
          <div className="mt-6 grid grid-cols-3 gap-3 border-y border-[#0F0F0F]/15 py-4 text-center">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-[#0F0F0F]/60">
                Concentration
              </div>
              <div className="mt-1 text-xs font-semibold">{perfume.concentration}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-[#0F0F0F]/60">
                Projection
              </div>
              <div className="mt-1 text-xs font-semibold">{perfume.projection}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-[#0F0F0F]/60">
                Longevity
              </div>
              <div className="mt-1 text-xs font-semibold">{perfume.longevity}</div>
            </div>
          </div>

          {/* Size & Price */}
          <div className="mt-6">
            <div className="flex items-end justify-between">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-widest text-[#0F0F0F]/70">
                  Select Flacon Volume
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {sizes.map((s) => (
                    <button
                      key={s.ml}
                      type="button"
                      onClick={() => setSelectedSize(s)}
                      className={`border px-4 py-2 font-mono text-xs transition ${
                        selectedSize.ml === s.ml
                          ? "border-[#0F0F0F] bg-[#0F0F0F] text-[#BFA15E]"
                          : "border-[#0F0F0F]/35 text-[#0F0F0F]"
                      }`}
                    >
                      {s.ml} ml — ₹{s.priceInr.toLocaleString("en-IN")}
                    </button>
                  ))}
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#0F0F0F]/65">
                  Price
                </div>
                <div className="font-mono text-2xl font-bold text-[#0F0F0F]">
                  ₹{(selectedSize.priceInr * qty).toLocaleString("en-IN")}
                </div>
              </div>
            </div>

            {/* Qty + Add to Bag */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center border border-[#0F0F0F]/35">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-3 font-mono text-sm hover:bg-[#0F0F0F] hover:text-[#BFA15E]"
                >
                  −
                </button>
                <span className="px-4 font-mono text-sm font-bold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(10, q + 1))}
                  className="px-3.5 py-3 font-mono text-sm hover:bg-[#0F0F0F] hover:text-[#BFA15E]"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={!perfume.inStock || perfume.stockCount <= 0 || adding}
                onClick={handleAdd}
                className="tgp-btn-gold flex flex-1 items-center justify-center gap-2 px-6 py-3.5 text-xs disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4" />
                {perfume.inStock && perfume.stockCount > 0
                  ? adding
                    ? "Syncing to Bag..."
                    : "Add to Bag (Order via WhatsApp)"
                  : "Out of Stock"}
              </button>
            </div>

            <div className="mt-4 flex items-start gap-2 border border-[#0F0F0F]/20 bg-[#0F0F0F] p-3 text-xs text-[#F2E8D6]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#BFA15E]" />
              <span>
                <strong className="text-[#BFA15E]">Final Sale Policy:</strong> No returns allowed
                after payment. Sign in with your email to sync your bag across devices.
              </span>
            </div>
          </div>

          {/* Note Pyramid */}
          <div className="mt-8 space-y-4 border border-[#BFA15E]/40 p-5">
            <h2 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#0F0F0F]">
              Olfactory Note Pyramid
            </h2>
            <div>
              <div className="font-mono text-[11px] uppercase text-[#0F0F0F]/65">Top Notes</div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {perfume.topNotes.map((n) => (
                  <span key={n} className="border border-[#0F0F0F]/25 px-2.5 py-1 text-xs">
                    {n}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase text-[#0F0F0F]/65">Heart Notes</div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {perfume.heartNotes.map((n) => (
                  <span key={n} className="border border-[#0F0F0F]/25 px-2.5 py-1 text-xs">
                    {n}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase text-[#0F0F0F]/65">Base Notes</div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {perfume.baseNotes.map((n) => (
                  <span key={n} className="border border-[#0F0F0F] bg-[#0F0F0F] px-2.5 py-1 text-xs text-[#BFA15E]">
                    {n}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Accords */}
          {perfume.accords.length > 0 && (
            <div className="mt-6 border border-[#BFA15E]/40 p-5">
              <h2 className="mb-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#0F0F0F]">
                Main Accords
              </h2>
              <div className="space-y-2.5">
                {perfume.accords.map((acc) => (
                  <div key={acc.name} className="grid grid-cols-[120px_1fr_36px] items-center gap-3 text-xs">
                    <span className="font-medium">{acc.name}</span>
                    <div className="h-2 bg-[#0F0F0F]/15">
                      <div
                        className="h-full bg-[#BFA15E]"
                        style={{ width: `${Math.min(100, acc.strength)}%` }}
                      />
                    </div>
                    <span className="text-right font-mono">{acc.strength}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
