"use client";

import React, { useMemo, useState } from "react";
import { Search, SlidersHorizontal, RotateCcw } from "lucide-react";
import { PerfumeDTO } from "@/lib/types";
import { PerfumeCard } from "./PerfumeCard";

export function CollectionClient({ initialPerfumes }: { initialPerfumes: PerfumeDTO[] }) {
  const [query, setQuery] = useState("");
  const [selectedFamilies, setSelectedFamilies] = useState<string[]>([]);
  const [concentration, setConcentration] = useState("All");
  const [gender, setGender] = useState("All");
  const [projection, setProjection] = useState("All");
  const [noteFilter, setNoteFilter] = useState("");
  const [maxPrice, setMaxPrice] = useState(30000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const families = useMemo(
    () => Array.from(new Set(initialPerfumes.map((p) => p.family))).sort(),
    [initialPerfumes]
  );
  const concentrations = useMemo(
    () => Array.from(new Set(initialPerfumes.map((p) => p.concentration))).sort(),
    [initialPerfumes]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const noteQ = noteFilter.trim().toLowerCase();

    let list = initialPerfumes.filter((p) => {
      if (q) {
        const hay = [
          p.name,
          p.house,
          p.subtitle,
          p.description,
          p.family,
          ...p.topNotes,
          ...p.heartNotes,
          ...p.baseNotes,
          ...p.accords.map((a) => a.name),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (selectedFamilies.length > 0 && !selectedFamilies.includes(p.family)) {
        return false;
      }
      if (concentration !== "All" && p.concentration !== concentration) return false;
      if (gender !== "All" && p.gender !== gender) return false;
      if (projection !== "All" && p.projection !== projection) return false;

      if (noteQ) {
        const allNotes = [...p.topNotes, ...p.heartNotes, ...p.baseNotes].map((n) =>
          n.toLowerCase()
        );
        if (!allNotes.some((n) => n.includes(noteQ))) return false;
      }

      const lowestSizePrice =
        p.sizes.length > 0 ? Math.min(...p.sizes.map((s) => s.priceInr)) : p.priceInr;
      if (lowestSizePrice > maxPrice) return false;
      if (inStockOnly && (!p.inStock || p.stockCount <= 0)) return false;

      return true;
    });

    if (sortBy === "price-asc") {
      list = [...list].sort((a, b) => a.priceInr - b.priceInr);
    } else if (sortBy === "price-desc") {
      list = [...list].sort((a, b) => b.priceInr - a.priceInr);
    } else if (sortBy === "name") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [
    initialPerfumes,
    query,
    selectedFamilies,
    concentration,
    gender,
    projection,
    noteFilter,
    maxPrice,
    inStockOnly,
    sortBy,
  ]);

  function toggleFamily(fam: string) {
    setSelectedFamilies((prev) =>
      prev.includes(fam) ? prev.filter((f) => f !== fam) : [...prev, fam]
    );
  }

  function resetAll() {
    setQuery("");
    setSelectedFamilies([]);
    setConcentration("All");
    setGender("All");
    setProjection("All");
    setNoteFilter("");
    setMaxPrice(30000);
    setInStockOnly(false);
    setSortBy("featured");
  }

  const filterPanel = (
    <div className="space-y-6 border border-[#BFA15E]/40 bg-[#F2E8D6] p-5">
      <div className="flex items-center justify-between border-b border-[#0F0F0F]/15 pb-3">
        <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#0F0F0F]">
          Filter System
        </span>
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-1 font-mono text-[11px] uppercase text-[#0F0F0F]/75 hover:text-[#0F0F0F]"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>

      {/* Fragrance Family */}
      <div>
        <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#0F0F0F]/75">
          Fragrance Family
        </h3>
        <div className="mt-2.5 space-y-2">
          {families.map((fam) => (
            <label key={fam} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={selectedFamilies.includes(fam)}
                onChange={() => toggleFamily(fam)}
                className="h-4 w-4 accent-[#0F0F0F]"
              />
              <span>{fam}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Specific Note */}
      <div>
        <label className="block font-mono text-[11px] uppercase tracking-[0.18em] text-[#0F0F0F]/75">
          Filter by Note (Top / Heart / Base)
        </label>
        <input
          type="text"
          value={noteFilter}
          onChange={(e) => setNoteFilter(e.target.value)}
          placeholder="e.g. Saffron, Birch, Apple..."
          className="mt-2 w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-sm text-[#0F0F0F] placeholder:text-[#0F0F0F]/45 focus:border-[#0F0F0F] focus:outline-none"
        />
      </div>

      {/* Concentration */}
      <div>
        <label className="block font-mono text-[11px] uppercase tracking-[0.18em] text-[#0F0F0F]/75">
          Concentration
        </label>
        <select
          value={concentration}
          onChange={(e) => setConcentration(e.target.value)}
          className="mt-2 w-full border border-[#0F0F0F]/30 bg-[#F2E8D6] px-3 py-2 text-sm text-[#0F0F0F]"
        >
          <option value="All">All Concentrations</option>
          {concentrations.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Gender & Projection */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block font-mono text-[11px] uppercase tracking-[0.15em] text-[#0F0F0F]/75">
            Profile
          </label>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="mt-1.5 w-full border border-[#0F0F0F]/30 bg-[#F2E8D6] px-2 py-2 text-xs text-[#0F0F0F]"
          >
            <option value="All">All</option>
            <option value="Unisex">Unisex</option>
            <option value="Masculine">Masculine</option>
            <option value="Feminine">Feminine</option>
          </select>
        </div>
        <div>
          <label className="block font-mono text-[11px] uppercase tracking-[0.15em] text-[#0F0F0F]/75">
            Projection
          </label>
          <select
            value={projection}
            onChange={(e) => setProjection(e.target.value)}
            className="mt-1.5 w-full border border-[#0F0F0F]/30 bg-[#F2E8D6] px-2 py-2 text-xs text-[#0F0F0F]"
          >
            <option value="All">All</option>
            <option value="Strong">Strong</option>
            <option value="Moderate">Moderate</option>
            <option value="Intimate">Intimate</option>
          </select>
        </div>
      </div>

      {/* Max Price */}
      <div>
        <div className="flex justify-between font-mono text-[11px] uppercase tracking-[0.15em] text-[#0F0F0F]/75">
          <span>Max Price</span>
          <span>₹{maxPrice.toLocaleString("en-IN")}</span>
        </div>
        <input
          type="range"
          min={2000}
          max={30000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="mt-2 w-full accent-[#0F0F0F]"
        />
      </div>

      {/* In Stock */}
      <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="h-4 w-4 accent-[#0F0F0F]"
        />
        <span>Available In Stock Only</span>
      </label>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Top Search & Sort Bar */}
      <div className="mb-8 flex flex-col gap-4 border-b border-[#0F0F0F]/15 pb-6 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0F0F0F]/60" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search perfume name, house, accord, or scent note..."
            className="w-full border border-[#0F0F0F]/35 bg-[#F2E8D6] py-3 pl-10 pr-4 text-sm text-[#0F0F0F] placeholder:text-[#0F0F0F]/50 focus:border-[#0F0F0F] focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="inline-flex items-center gap-2 border border-[#0F0F0F] px-4 py-2.5 text-xs font-semibold uppercase tracking-widest lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </button>

          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-[#0F0F0F]/70">
              {filtered.length} {filtered.length === 1 ? "Flacon" : "Flacons"}
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort perfumes"
              className="border border-[#0F0F0F]/35 bg-[#F2E8D6] px-3 py-2.5 font-mono text-xs uppercase text-[#0F0F0F]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name">Alphabetical (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      {mobileFiltersOpen && <div className="mb-6 lg:hidden">{filterPanel}</div>}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">{filterPanel}</aside>

        <div className="lg:col-span-9">
          {initialPerfumes.length === 0 ? (
            <div className="border border-[#BFA15E]/40 p-12 text-center">
              <p className="font-display text-2xl text-[#0F0F0F]">
                The Vault Is Ready for Your First Fragrance.
              </p>
              <p className="mt-2 text-sm text-[#0F0F0F]/75">
                All sample perfumes have been cleared. Add your own fragrances from the Owner Admin Portal.
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="border border-[#BFA15E]/40 p-12 text-center">
              <p className="font-display text-2xl text-[#0F0F0F]">
                No fragrances match those exact filters.
              </p>
              <p className="mt-2 text-sm text-[#0F0F0F]/75">
                Try clearing one of your note or family filters to explore the full vault.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="tgp-btn-gold mt-5 px-6 py-2.5 text-xs"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((perfume) => (
                <PerfumeCard key={perfume.id} perfume={perfume} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
