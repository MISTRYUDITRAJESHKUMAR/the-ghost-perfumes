"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Sparkles, Images, ChevronLeft, ChevronRight } from "lucide-react";
import { PerfumeDTO } from "@/lib/types";
import { useApp } from "./AppProvider";
import { Perfume3DStage } from "./Perfume3DStage";

export function PerfumeCard({ perfume }: { perfume: PerfumeDTO }) {
  const { addToCart, toggleWishlist, wishlistIds } = useApp();
  const sizes = perfume.sizes.length > 0 ? perfume.sizes : [{ ml: 50, priceInr: perfume.priceInr }];
  const [selectedSize, setSelectedSize] = useState(sizes[sizes.length - 1]);
  const [adding, setAdding] = useState(false);
  const [inView, setInView] = useState(false);
  const photos = (perfume.images && perfume.images.length > 0 ? perfume.images : perfume.imageUrl ? [perfume.imageUrl] : []).filter(Boolean);
  const [cardMode, setCardMode] = useState<"3d" | "photo">("3d");
  const [photoIdx, setPhotoIdx] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);

  const isSaved = wishlistIds.includes(perfume.id);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? false);
      },
      { rootMargin: "160px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  async function handleAdd() {
    setAdding(true);
    await addToCart(perfume.id, selectedSize.ml, 1);
    setAdding(false);
  }

  return (
    <article ref={cardRef} className="tgp-card-ivory flex flex-col justify-between p-5">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#0F0F0F]/70">
            {perfume.family}
          </span>
          <button
            type="button"
            onClick={() => toggleWishlist(perfume.id)}
            aria-label={`Save ${perfume.name} to wishlist`}
            className="border border-[#0F0F0F]/20 p-1.5 text-[#0F0F0F] transition hover:border-[#BFA15E] hover:bg-[#0F0F0F] hover:text-[#BFA15E]"
          >
            <Heart className={`h-3.5 w-3.5 ${isSaved ? "fill-[#BFA15E] text-[#BFA15E]" : ""}`} />
          </button>
        </div>

        {/* Live 3D Model + Photo Gallery Pedestal */}
        <div className="relative overflow-hidden">
          {cardMode === "3d" ? (
            <Link href={`/perfumes/${perfume.slug}`} className="relative block">
              {inView ? (
                <Perfume3DStage
                  name={perfume.name}
                  modelUrl={perfume.modelUrl}
                  imageUrl={perfume.imageUrl}
                  liquidHex={perfume.liquidHex}
                  bottleShape={perfume.bottleShape}
                  capStyle={perfume.capStyle}
                  heightClass="h-60"
                  interactive={false}
                  compact={true}
                />
              ) : (
                <div className="flex h-60 items-center justify-center border border-[#BFA15E]/40 bg-[#070708] font-mono text-[10px] uppercase tracking-widest text-[#BFA15E]">
                  Loading 3D Flacon...
                </div>
              )}
            </Link>
          ) : (
            <div className="relative h-60 border border-[#BFA15E]/40 bg-[#070708]">
              <Link href={`/perfumes/${perfume.slug}`} className="block h-full w-full">
                <img
                  src={photos[photoIdx] || perfume.imageUrl}
                  alt={`${perfume.name} photo ${photoIdx + 1}`}
                  className="h-full w-full object-cover"
                />
              </Link>
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setPhotoIdx((prev) => (prev - 1 + photos.length) % photos.length);
                    }}
                    aria-label="Previous image"
                    className="absolute left-2 top-1/2 z-20 -translate-y-1/2 border border-[#BFA15E]/60 bg-[#0F0F0F]/85 p-1 text-[#BFA15E] hover:bg-[#BFA15E] hover:text-[#0F0F0F]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setPhotoIdx((prev) => (prev + 1) % photos.length);
                    }}
                    aria-label="Next image"
                    className="absolute right-2 top-1/2 z-20 -translate-y-1/2 border border-[#BFA15E]/60 bg-[#0F0F0F]/85 p-1 text-[#BFA15E] hover:bg-[#BFA15E] hover:text-[#0F0F0F]"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
            </div>
          )}

          {/* Switcher between 3D View and Photos */}
          <div className="absolute bottom-2.5 right-2.5 z-20 flex items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setCardMode("3d");
              }}
              className={`inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider transition ${
                cardMode === "3d"
                  ? "border-[#BFA15E] bg-[#0F0F0F] text-[#BFA15E]"
                  : "border-[#BFA15E]/40 bg-[#0F0F0F]/75 text-[#F2E8D6]/80 hover:text-[#BFA15E]"
              }`}
            >
              <Sparkles className="h-2.5 w-2.5" /> 3D
            </button>
            {photos.length > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setCardMode("photo");
                }}
                className={`inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider transition ${
                  cardMode === "photo"
                    ? "border-[#BFA15E] bg-[#0F0F0F] text-[#BFA15E]"
                    : "border-[#BFA15E]/40 bg-[#0F0F0F]/75 text-[#F2E8D6]/80 hover:text-[#BFA15E]"
                }`}
              >
                <Images className="h-2.5 w-2.5" />
                {cardMode === "photo" ? `${photoIdx + 1}/${photos.length}` : `${photos.length}`}
              </button>
            )}
          </div>
        </div>

        <div className="mt-4">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#0F0F0F]/65">
            {perfume.house} • {perfume.concentration}
          </div>
          <Link href={`/perfumes/${perfume.slug}`}>
            <h3 className="mt-1 font-display text-xl font-semibold text-[#0F0F0F] hover:underline">
              {perfume.name}
            </h3>
          </Link>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#0F0F0F]/80">
            {perfume.subtitle}
          </p>

          {/* Note Pyramid Chips */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {[...perfume.topNotes.slice(0, 2), ...perfume.baseNotes.slice(0, 1)].map((n) => (
              <span
                key={n}
                className="border border-[#0F0F0F]/20 px-2 py-0.5 font-mono text-[10px] text-[#0F0F0F]"
              >
                {n}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 border-t border-[#0F0F0F]/15 pt-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {sizes.map((s) => (
              <button
                key={s.ml}
                type="button"
                onClick={() => setSelectedSize(s)}
                className={`border px-2 py-1 font-mono text-[11px] transition ${
                  selectedSize.ml === s.ml
                    ? "border-[#0F0F0F] bg-[#0F0F0F] text-[#BFA15E]"
                    : "border-[#0F0F0F]/30 text-[#0F0F0F] hover:border-[#0F0F0F]"
                }`}
              >
                {s.ml}ml
              </button>
            ))}
          </div>
          <div className="font-mono text-base font-bold text-[#0F0F0F]">
            ₹{selectedSize.priceInr.toLocaleString("en-IN")}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link
            href={`/perfumes/${perfume.slug}`}
            className="tgp-btn-outline flex items-center justify-center px-3 py-2.5 text-[11px]"
          >
            Inspect 3D
          </Link>
          <button
            type="button"
            disabled={!perfume.inStock || perfume.stockCount <= 0 || adding}
            onClick={handleAdd}
            className="tgp-btn-gold flex items-center justify-center gap-1.5 px-3 py-2.5 text-[11px] disabled:opacity-50"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {perfume.inStock && perfume.stockCount > 0
              ? adding
                ? "Adding..."
                : "Add to Bag"
              : "Sold Out"}
          </button>
        </div>
      </div>
    </article>
  );
}
