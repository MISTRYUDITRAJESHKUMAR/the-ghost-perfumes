"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Sparkles,
  PackageCheck,
  Trash2,
  Plus,
  Save,
  ExternalLink,
  Edit3,
  ShieldCheck,
} from "lucide-react";
import { AccordItem, OrderDTO, PageContentDTO, PerfumeDTO } from "@/lib/types";
import { useApp } from "./AppProvider";
import { Perfume3DStage } from "./Perfume3DStage";

const PAGE_ROUTES: Record<string, string> = {
  home: "/",
  collection: "/collection",
  drydown: "/drydown",
  maison: "/maison",
  atelier: "/atelier",
};

const TRACKING_STAGES = [
  "Order Placed (WhatsApp)",
  "Payment Confirmed",
  "Hand-Poured & Bottled",
  "Dispatched",
  "Out for Delivery",
  "Delivered",
];

interface PerfumeFormState {
  id?: string;
  name: string;
  house: string;
  subtitle: string;
  description: string;
  priceInr: number;
  price50Inr: number;
  concentration: string;
  gender: string;
  family: string;
  projection: string;
  longevity: string;
  imageUrl: string;
  images: string[];
  modelUrl: string;
  bottleShape: "tall" | "short" | "rounded" | "obelisk";
  liquidHex: string;
  capStyle: "gold" | "silver" | "black";
  topNotesCsv: string;
  heartNotesCsv: string;
  baseNotesCsv: string;
  accords?: AccordItem[];
  stockCount: number;
  inStock: boolean;
  featured: boolean;
}

const EMPTY_PERFUME: PerfumeFormState = {
  name: "",
  house: "The Ghost Perfumes",
  subtitle: "",
  description: "",
  priceInr: 0,
  price50Inr: 550,
  concentration: "Eau de Parfum",
  gender: "Unisex",
  family: "Oud & Amber",
  projection: "Strong",
  longevity: "8+ Hours",
  imageUrl: "",
  images: [],
  modelUrl: "/models/SCENT-OF-DEATH-bottle-3D.glb",
  bottleShape: "short",
  liquidHex: "#BFA15E",
  capStyle: "black",
  topNotesCsv: "Bergamot, Saffron",
  heartNotesCsv: "Assam Oud, Rose",
  baseNotesCsv: "Ambergris, Sandalwood, Musk",
  stockCount: 25,
  inStock: true,
  featured: true,
};

export function AdminClient({ adminEmail }: { adminEmail: string }) {
  const { showToast } = useApp();
  const [tab, setTab] = useState<"pages" | "catalog" | "orders">("pages");

  const [pages, setPages] = useState<PageContentDTO[]>([]);
  const [selectedPageKey, setSelectedPageKey] = useState<string>("home");
  const [pageDraft, setPageDraft] = useState<PageContentDTO | null>(null);
  const [savingPage, setSavingPage] = useState(false);

  const [perfumes, setPerfumes] = useState<PerfumeDTO[]>([]);
  const [availableModels, setAvailableModels] = useState<{ name: string; url: string }[]>([]);
  const [availableImages, setAvailableImages] = useState<{ name: string; url: string }[]>([]);
  const [perfumeForm, setPerfumeForm] = useState<PerfumeFormState>(EMPTY_PERFUME);
  const [newImgUrl, setNewImgUrl] = useState("");
  const [uploadingImgs, setUploadingImgs] = useState(false);
  const [savingPerfume, setSavingPerfume] = useState(false);

  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [orderEdits, setOrderEdits] = useState<
    Record<
      string,
      { paymentStatus: string; trackingStage: string; estimatedDelivery: string; trackingNote: string }
    >
  >({});

  const loadAllAdminData = useCallback(async () => {
    const [pRes, catRes, ordRes, modRes] = await Promise.all([
      fetch("/api/admin/pages", { cache: "no-store" }),
      fetch("/api/admin/perfumes", { cache: "no-store" }),
      fetch("/api/admin/orders", { cache: "no-store" }),
      fetch("/api/admin/upload", { cache: "no-store" }),
    ]);

    if (pRes.ok) {
      const pd = await pRes.json();
      setPages(pd.pages || []);
    }
    if (catRes.ok) {
      const cd = await catRes.json();
      setPerfumes(cd.perfumes || []);
    }
    if (modRes.ok) {
      const md = await modRes.json();
      setAvailableModels(md.models || []);
      setAvailableImages(md.images || []);
    }
    if (ordRes.ok) {
      const od = await ordRes.json();
      const list = (od.orders || []) as OrderDTO[];
      setOrders(list);
      const map: typeof orderEdits = {};
      list.forEach((o) => {
        map[o.id] = {
          paymentStatus: o.paymentStatus,
          trackingStage: o.trackingStage,
          estimatedDelivery: o.estimatedDelivery,
          trackingNote: o.trackingNote,
        };
      });
      setOrderEdits(map);
    }
  }, []);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  useEffect(() => {
    const found = pages.find((p) => p.pageKey === selectedPageKey) || pages[0] || null;
    if (found) {
      setPageDraft(JSON.parse(JSON.stringify(found)));
    }
  }, [pages, selectedPageKey]);

  async function savePageCms(e: React.FormEvent) {
    e.preventDefault();
    if (!pageDraft) return;
    setSavingPage(true);
    const res = await fetch("/api/admin/pages", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pageDraft),
    });
    setSavingPage(false);
    if (res.ok) {
      showToast(`Page "${pageDraft.navLabel}" updated live on User Module!`);
      await loadAllAdminData();
    } else {
      showToast("Failed to save page changes.");
    }
  }

  function startEditPerfume(p: PerfumeDTO) {
    const size50 = p.sizes.find((s) => s.ml <= 50)?.priceInr || p.priceInr || 550;
    const size100 = p.sizes.find((s) => s.ml === 100)?.priceInr || 0;
    const existingImages =
      p.images && p.images.length > 0
        ? p.images
        : p.imageUrl
          ? [p.imageUrl]
          : [];
    setPerfumeForm({
      id: p.id,
      name: p.name,
      house: p.house,
      subtitle: p.subtitle,
      description: p.description,
      priceInr: size100,
      price50Inr: size50,
      concentration: p.concentration,
      gender: p.gender,
      family: p.family,
      projection: p.projection,
      longevity: p.longevity,
      imageUrl: p.imageUrl || existingImages[0] || "",
      images: existingImages,
      modelUrl: p.modelUrl || "/models/SCENT-OF-DEATH-bottle-3D.glb",
      bottleShape: p.bottleShape,
      liquidHex: p.liquidHex,
      capStyle: p.capStyle,
      topNotesCsv: p.topNotes.join(", "),
      heartNotesCsv: p.heartNotes.join(", "),
      baseNotesCsv: p.baseNotes.join(", "),
      accords: p.accords,
      stockCount: p.stockCount,
      inStock: p.inStock,
      featured: p.featured,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function savePerfume(e: React.FormEvent) {
    e.preventDefault();
    setSavingPerfume(true);
    const splitCsv = (s: string) =>
      s
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);

    const price50 = Number(perfumeForm.price50Inr) || 0;
    const price100 = Number(perfumeForm.priceInr) || 0;
    const sizes = [
      ...(price50 > 0 ? [{ ml: 50, priceInr: price50 }] : []),
      ...(price100 > 0 ? [{ ml: 100, priceInr: price100 }] : []),
    ];
    const effectivePrice = price100 > 0 ? price100 : price50;
    const galleryImages = perfumeForm.images.filter(Boolean);
    const coverImage = perfumeForm.imageUrl.trim() || galleryImages[0] || "/images/atelier-hero.svg";
    const finalImages =
      galleryImages.length > 0
        ? galleryImages.includes(coverImage)
          ? galleryImages
          : [coverImage, ...galleryImages]
        : [coverImage];

    const payload = {
      id: perfumeForm.id,
      name: perfumeForm.name,
      house: perfumeForm.house,
      subtitle: perfumeForm.subtitle,
      description: perfumeForm.description,
      priceInr: effectivePrice,
      sizes: sizes.length > 0 ? sizes : [{ ml: 50, priceInr: 550 }],
      concentration: perfumeForm.concentration,
      gender: perfumeForm.gender,
      family: perfumeForm.family,
      projection: perfumeForm.projection,
      longevity: perfumeForm.longevity,
      imageUrl: coverImage,
      images: finalImages,
      modelUrl: perfumeForm.modelUrl,
      bottleShape: perfumeForm.bottleShape,
      liquidHex: perfumeForm.liquidHex,
      capStyle: perfumeForm.capStyle,
      topNotes: splitCsv(perfumeForm.topNotesCsv),
      heartNotes: splitCsv(perfumeForm.heartNotesCsv),
      baseNotes: splitCsv(perfumeForm.baseNotesCsv),
      accords:
        perfumeForm.accords && perfumeForm.accords.length > 0
          ? perfumeForm.accords
          : [
              { name: perfumeForm.family, strength: 92 },
              { name: "Signature Trail", strength: 84 },
              { name: "Resin & Musk", strength: 76 },
            ],
      stockCount: Number(perfumeForm.stockCount),
      inStock: perfumeForm.inStock,
      featured: perfumeForm.featured,
    };

    const method = perfumeForm.id ? "PUT" : "POST";
    const res = await fetch("/api/admin/perfumes", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setSavingPerfume(false);

    if (res.ok) {
      showToast(
        perfumeForm.id
          ? "Perfume updated & synced to User Vault."
          : "New perfume added to User Vault!"
      );
      setPerfumeForm(EMPTY_PERFUME);
      await loadAllAdminData();
    } else {
      const err = await res.json();
      showToast(err.error || "Failed to save perfume.");
    }
  }

  async function deletePerfume(id: string, name: string) {
    if (!confirm(`Delete "${name}" permanently from the storefront catalog?`)) return;
    const res = await fetch(`/api/admin/perfumes?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      showToast(`Deleted "${name}" from catalog.`);
      await loadAllAdminData();
    }
  }

  async function saveOrderTracking(orderId: string) {
    const draft = orderEdits[orderId];
    if (!draft) return;
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, ...draft }),
    });
    if (res.ok) {
      showToast("Live order tracking & delivery ETA updated for customer!");
      await loadAllAdminData();
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border border-[#BFA15E] bg-[#0F0F0F] p-6 text-[#F2E8D6]">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[#BFA15E]">
            <ShieldCheck className="h-4 w-4" />
            Owner-Only Admin Portal • Locked to {adminEmail}
          </div>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#F2E8D6] sm:text-4xl">
            The Ghost Perfumes — Command Studio
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("pages")}
            className={`inline-flex items-center gap-2 border px-4 py-2.5 font-mono text-xs uppercase tracking-wider ${
              tab === "pages"
                ? "border-[#BFA15E] bg-[#BFA15E] font-bold text-[#0F0F0F]"
                : "border-[#BFA15E]/40 text-[#F2E8D6]"
            }`}
          >
            <FileText className="h-4 w-4" />
            Pages CMS ({pages.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("catalog")}
            className={`inline-flex items-center gap-2 border px-4 py-2.5 font-mono text-xs uppercase tracking-wider ${
              tab === "catalog"
                ? "border-[#BFA15E] bg-[#BFA15E] font-bold text-[#0F0F0F]"
                : "border-[#BFA15E]/40 text-[#F2E8D6]"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            Perfume Catalog ({perfumes.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={`inline-flex items-center gap-2 border px-4 py-2.5 font-mono text-xs uppercase tracking-wider ${
              tab === "orders"
                ? "border-[#BFA15E] bg-[#BFA15E] font-bold text-[#0F0F0F]"
                : "border-[#BFA15E]/40 text-[#F2E8D6]"
            }`}
          >
            <PackageCheck className="h-4 w-4" />
            Live Orders ({orders.length})
          </button>
        </div>
      </div>

      {/* TAB 1: PAGE CMS EDITOR (ALL 5 USER PAGES) */}
      {tab === "pages" && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-4">
            <h2 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#0F0F0F]">
              Select User Page to Update
            </h2>
            {pages.map((p) => (
              <button
                key={p.pageKey}
                type="button"
                onClick={() => setSelectedPageKey(p.pageKey)}
                className={`flex w-full items-center justify-between border p-4 text-left transition ${
                  selectedPageKey === p.pageKey
                    ? "border-[#0F0F0F] bg-[#0F0F0F] text-[#F2E8D6]"
                    : "border-[#BFA15E]/40 bg-[#F2E8D6] text-[#0F0F0F] hover:border-[#0F0F0F]"
                }`}
              >
                <div>
                  <div
                    className={`font-mono text-[10px] uppercase tracking-widest ${
                      selectedPageKey === p.pageKey ? "text-[#BFA15E]" : "text-[#0F0F0F]/65"
                    }`}
                  >
                    /{p.pageKey === "home" ? "" : p.pageKey}
                  </div>
                  <div className="font-display text-xl font-semibold">{p.navLabel} Page</div>
                </div>
                <Edit3 className="h-4 w-4 text-[#BFA15E]" />
              </button>
            ))}
          </div>

          <div className="lg:col-span-8">
            {pageDraft && (
              <form
                onSubmit={savePageCms}
                className="space-y-4 border border-[#BFA15E]/50 p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0F0F0F]/15 pb-3">
                  <div>
                    <h3 className="font-display text-2xl font-semibold">
                      Editing &ldquo;{pageDraft.navLabel}&rdquo; Page
                    </h3>
                    <p className="font-mono text-[11px] text-[#0F0F0F]/70">
                      Changes publish immediately to the live User Module.
                    </p>
                  </div>
                  <Link
                    href={PAGE_ROUTES[pageDraft.pageKey] || "/"}
                    target="_blank"
                    className="tgp-btn-outline inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px]"
                  >
                    View Live Page <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[11px] uppercase">Eyebrow Label</label>
                    <input
                      type="text"
                      value={pageDraft.eyebrow}
                      onChange={(e) => setPageDraft({ ...pageDraft, eyebrow: e.target.value })}
                      className="mt-1 w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] uppercase">Brand Slogan</label>
                    <input
                      type="text"
                      value={pageDraft.slogan}
                      onChange={(e) => setPageDraft({ ...pageDraft, slogan: e.target.value })}
                      className="mt-1 w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[11px] uppercase">Primary Headline</label>
                  <input
                    type="text"
                    value={pageDraft.headline}
                    onChange={(e) => setPageDraft({ ...pageDraft, headline: e.target.value })}
                    className="mt-1 w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] uppercase">Subheadline</label>
                  <textarea
                    rows={2}
                    value={pageDraft.subheadline}
                    onChange={(e) => setPageDraft({ ...pageDraft, subheadline: e.target.value })}
                    className="mt-1 w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] uppercase">Body Copy / Details</label>
                  <textarea
                    rows={3}
                    value={pageDraft.bodyText}
                    onChange={(e) => setPageDraft({ ...pageDraft, bodyText: e.target.value })}
                    className="mt-1 w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] uppercase">
                    Announcement Strip Text
                  </label>
                  <input
                    type="text"
                    value={pageDraft.announcementText}
                    onChange={(e) =>
                      setPageDraft({ ...pageDraft, announcementText: e.target.value })
                    }
                    className="mt-1 w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Hero Image Upload + Picker + Preview */}
                  <div className="space-y-2 border border-[#0F0F0F]/15 p-3">
                    <label className="block font-mono text-[11px] uppercase">Hero Image</label>
                    {availableImages.length > 0 && (
                      <select
                        value={pageDraft.heroImageUrl}
                        onChange={(e) =>
                          setPageDraft({ ...pageDraft, heroImageUrl: e.target.value })
                        }
                        className="w-full border border-[#0F0F0F]/30 bg-[#F2E8D6] px-2 py-1.5 text-xs"
                      >
                        <option value="">Select saved image or upload...</option>
                        {availableImages.map((img) => (
                          <option key={img.url} value={img.url}>
                            {img.name}
                          </option>
                        ))}
                      </select>
                    )}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={pageDraft.heroImageUrl}
                        onChange={(e) =>
                          setPageDraft({ ...pageDraft, heroImageUrl: e.target.value })
                        }
                        placeholder="/uploads/your-hero.jpg"
                        className="w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-xs"
                      />
                      <label className="cursor-pointer whitespace-nowrap border border-[#0F0F0F] px-3 py-2 font-mono text-[11px] uppercase hover:bg-[#0F0F0F] hover:text-[#BFA15E]">
                        Upload Img
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const fd = new FormData();
                            fd.append("file", file);
                            const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
                            const data = await res.json();
                            if (res.ok && data.url) {
                              setPageDraft((prev) =>
                                prev ? { ...prev, heroImageUrl: data.url } : prev
                              );
                              setAvailableImages((prev) => [
                                { name: data.fileName, url: data.url },
                                ...prev,
                              ]);
                              showToast(`Uploaded Hero Image: ${data.fileName}`);
                            } else {
                              showToast(data.error || "Upload failed");
                            }
                          }}
                        />
                      </label>
                    </div>
                    {pageDraft.heroImageUrl && (
                      <img
                        src={pageDraft.heroImageUrl}
                        alt="Hero preview"
                        className="h-24 w-full border border-[#BFA15E]/40 bg-[#0F0F0F] object-cover"
                      />
                    )}
                  </div>

                  {/* Secondary Image Upload + Picker + Preview */}
                  <div className="space-y-2 border border-[#0F0F0F]/15 p-3">
                    <label className="block font-mono text-[11px] uppercase">Secondary Image</label>
                    {availableImages.length > 0 && (
                      <select
                        value={pageDraft.secondaryImageUrl}
                        onChange={(e) =>
                          setPageDraft({ ...pageDraft, secondaryImageUrl: e.target.value })
                        }
                        className="w-full border border-[#0F0F0F]/30 bg-[#F2E8D6] px-2 py-1.5 text-xs"
                      >
                        <option value="">Select saved image or upload...</option>
                        {availableImages.map((img) => (
                          <option key={img.url} value={img.url}>
                            {img.name}
                          </option>
                        ))}
                      </select>
                    )}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={pageDraft.secondaryImageUrl}
                        onChange={(e) =>
                          setPageDraft({ ...pageDraft, secondaryImageUrl: e.target.value })
                        }
                        placeholder="/uploads/your-secondary.jpg"
                        className="w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-xs"
                      />
                      <label className="cursor-pointer whitespace-nowrap border border-[#0F0F0F] px-3 py-2 font-mono text-[11px] uppercase hover:bg-[#0F0F0F] hover:text-[#BFA15E]">
                        Upload Img
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const fd = new FormData();
                            fd.append("file", file);
                            const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
                            const data = await res.json();
                            if (res.ok && data.url) {
                              setPageDraft((prev) =>
                                prev ? { ...prev, secondaryImageUrl: data.url } : prev
                              );
                              setAvailableImages((prev) => [
                                { name: data.fileName, url: data.url },
                                ...prev,
                              ]);
                              showToast(`Uploaded Secondary Image: ${data.fileName}`);
                            } else {
                              showToast(data.error || "Upload failed");
                            }
                          }}
                        />
                      </label>
                    </div>
                    {pageDraft.secondaryImageUrl && (
                      <img
                        src={pageDraft.secondaryImageUrl}
                        alt="Secondary preview"
                        className="h-24 w-full border border-[#BFA15E]/40 bg-[#0F0F0F] object-cover"
                      />
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[11px] uppercase">CTA Button Text</label>
                    <input
                      type="text"
                      value={pageDraft.ctaText}
                      onChange={(e) => setPageDraft({ ...pageDraft, ctaText: e.target.value })}
                      className="mt-1 w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] uppercase">CTA Link</label>
                    <input
                      type="text"
                      value={pageDraft.ctaLink}
                      onChange={(e) => setPageDraft({ ...pageDraft, ctaLink: e.target.value })}
                      className="mt-1 w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                {/* Live Extra Fields (e.g., Maison Live Dispatch synced directly to User Page) */}
                {Object.keys(pageDraft.extra || {}).length > 0 && (
                  <div className="border border-[#BFA15E] bg-[#0F0F0F] p-4 text-[#F2E8D6]">
                    <div className="mb-3 font-mono text-[11px] uppercase tracking-widest text-[#BFA15E]">
                      Live Shared Data Fields (Syncs to User Page)
                    </div>
                    <div className="space-y-3">
                      {Object.entries(pageDraft.extra).map(([k, val]) => (
                        <div key={k}>
                          <label className="block font-mono text-[10px] uppercase text-[#BFA15E]/80">
                            {k}
                          </label>
                          <input
                            type="text"
                            value={val}
                            onChange={(e) =>
                              setPageDraft({
                                ...pageDraft,
                                extra: { ...pageDraft.extra, [k]: e.target.value },
                              })
                            }
                            className="mt-1 w-full border border-[#BFA15E]/40 bg-[#181818] px-3 py-2 text-xs text-[#F2E8D6]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Featured Perfumes for this page */}
                <div>
                  <label className="block font-mono text-[11px] uppercase">
                    Featured Perfumes Shown on This Page
                  </label>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {perfumes.map((p) => {
                      const checked = pageDraft.featuredSlugs.includes(p.slug);
                      return (
                        <label
                          key={p.id}
                          className="flex cursor-pointer items-center gap-2 border border-[#0F0F0F]/20 px-3 py-2 text-xs"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              const next = checked
                                ? pageDraft.featuredSlugs.filter((s) => s !== p.slug)
                                : [...pageDraft.featuredSlugs, p.slug];
                              setPageDraft({ ...pageDraft, featuredSlugs: next });
                            }}
                            className="accent-[#0F0F0F]"
                          />
                          <span className="truncate font-medium">{p.name}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingPage}
                  className="tgp-btn-gold inline-flex items-center gap-2 px-7 py-3.5 text-xs"
                >
                  <Save className="h-4 w-4" />
                  {savingPage ? "Publishing..." : `Save & Publish "${pageDraft.navLabel}" Page`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PERFUME CATALOG CRUD + LIVE 3D PREVIEW + DELETE */}
      {tab === "catalog" && (
        <div className="space-y-10">
          <div className="grid grid-cols-1 gap-8 border border-[#BFA15E]/50 p-6 lg:grid-cols-12">
            <form onSubmit={savePerfume} className="space-y-4 lg:col-span-8">
              <div className="flex items-center justify-between border-b border-[#0F0F0F]/15 pb-3">
                <h2 className="font-display text-2xl font-semibold">
                  {perfumeForm.id ? `Edit: ${perfumeForm.name}` : "Add New Perfume to User Vault"}
                </h2>
                {perfumeForm.id && (
                  <button
                    type="button"
                    onClick={() => setPerfumeForm(EMPTY_PERFUME)}
                    className="font-mono text-xs uppercase underline"
                  >
                    Cancel Edit / New
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-[11px] uppercase">Perfume Name *</label>
                  <input
                    type="text"
                    required
                    value={perfumeForm.name}
                    onChange={(e) => setPerfumeForm({ ...perfumeForm, name: e.target.value })}
                    placeholder="e.g. Ghost Midnight Vetiver"
                    className="mt-1 w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase">House / Brand</label>
                  <input
                    type="text"
                    value={perfumeForm.house}
                    onChange={(e) => setPerfumeForm({ ...perfumeForm, house: e.target.value })}
                    className="mt-1 w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase">Subtitle / Key Notes</label>
                <input
                  type="text"
                  value={perfumeForm.subtitle}
                  onChange={(e) => setPerfumeForm({ ...perfumeForm, subtitle: e.target.value })}
                  placeholder="Smoked Vetiver, Black Pepper & Gold Amber"
                  className="mt-1 w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase">Description</label>
                <textarea
                  rows={2}
                  value={perfumeForm.description}
                  onChange={(e) => setPerfumeForm({ ...perfumeForm, description: e.target.value })}
                  className="mt-1 w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <label className="block font-mono text-[11px] uppercase">50ml Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={perfumeForm.price50Inr}
                    onChange={(e) =>
                      setPerfumeForm({ ...perfumeForm, price50Inr: Number(e.target.value) })
                    }
                    className="mt-1 w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase">100ml Price (0=N/A)</label>
                  <input
                    type="number"
                    min={0}
                    value={perfumeForm.priceInr}
                    onChange={(e) =>
                      setPerfumeForm({ ...perfumeForm, priceInr: Number(e.target.value) })
                    }
                    className="mt-1 w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase">Stock Count</label>
                  <input
                    type="number"
                    value={perfumeForm.stockCount}
                    onChange={(e) =>
                      setPerfumeForm({ ...perfumeForm, stockCount: Number(e.target.value) })
                    }
                    className="mt-1 w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase">Family</label>
                  <select
                    value={perfumeForm.family}
                    onChange={(e) => setPerfumeForm({ ...perfumeForm, family: e.target.value })}
                    className="mt-1 w-full border border-[#0F0F0F]/30 bg-[#F2E8D6] px-2 py-2 text-sm"
                  >
                    <option>Oud &amp; Amber</option>
                    <option>Fresh Aquatic</option>
                    <option>Smoky Citrus</option>
                    <option>Leather</option>
                    <option>Woody Musk</option>
                    <option>Floral Noir</option>
                    <option>Gourmand</option>
                    <option>Floral Musk</option>
                    <option>Leather Rose</option>
                    <option>Amber Incense</option>
                    <option>Fruity Amber</option>
                    <option>Fresh Aromatic</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block font-mono text-[11px] uppercase">Concentration</label>
                  <select
                    value={perfumeForm.concentration}
                    onChange={(e) =>
                      setPerfumeForm({ ...perfumeForm, concentration: e.target.value })
                    }
                    className="mt-1 w-full border border-[#0F0F0F]/30 bg-[#F2E8D6] px-2 py-2 text-sm"
                  >
                    <option>Extrait de Parfum</option>
                    <option>Eau de Parfum</option>
                    <option>Eau de Toilette</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase">Gender Profile</label>
                  <select
                    value={perfumeForm.gender}
                    onChange={(e) => setPerfumeForm({ ...perfumeForm, gender: e.target.value })}
                    className="mt-1 w-full border border-[#0F0F0F]/30 bg-[#F2E8D6] px-2 py-2 text-sm"
                  >
                    <option>Unisex</option>
                    <option>Masculine</option>
                    <option>Feminine</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase">Projection</label>
                  <select
                    value={perfumeForm.projection}
                    onChange={(e) => setPerfumeForm({ ...perfumeForm, projection: e.target.value })}
                    className="mt-1 w-full border border-[#0F0F0F]/30 bg-[#F2E8D6] px-2 py-2 text-sm"
                  >
                    <option>Strong</option>
                    <option>Moderate</option>
                    <option>Intimate</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-[11px] uppercase">
                    3D Model (.GLB) Selector or Upload
                  </label>
                  {availableModels.length > 0 && (
                    <select
                      value={perfumeForm.modelUrl}
                      onChange={(e) =>
                        setPerfumeForm({ ...perfumeForm, modelUrl: e.target.value })
                      }
                      className="mt-1 w-full border border-[#0F0F0F]/30 bg-[#F2E8D6] px-2 py-2 text-xs"
                    >
                      {availableModels.map((m) => (
                        <option key={m.url} value={m.url}>
                          3D File: {m.name}
                        </option>
                      ))}
                      <option value="">Use Procedural 3D + Front Image Label</option>
                    </select>
                  )}
                  <div className="mt-1.5 flex gap-2">
                    <input
                      type="text"
                      value={perfumeForm.modelUrl}
                      onChange={(e) =>
                        setPerfumeForm({ ...perfumeForm, modelUrl: e.target.value })
                      }
                      placeholder="/models/SCENT-OF-DEATH-bottle-3D.glb"
                      className="w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-xs"
                    />
                    <label className="cursor-pointer whitespace-nowrap border border-[#0F0F0F] px-3 py-2 font-mono text-[11px] uppercase hover:bg-[#0F0F0F] hover:text-[#BFA15E]">
                      Upload .GLB
                      <input
                        type="file"
                        accept=".glb,.gltf"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const fd = new FormData();
                          fd.append("file", file);
                          const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
                          const data = await res.json();
                          if (res.ok && data.url) {
                            setPerfumeForm((prev) => ({ ...prev, modelUrl: data.url }));
                            setAvailableModels((prev) => [
                              { name: data.fileName, url: data.url },
                              ...prev.filter((x) => x.url !== data.url),
                            ]);
                            showToast(`Uploaded 3D model: ${data.fileName}`);
                          } else {
                            showToast(data.error || "Upload failed");
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase">
                    Product Gallery Photos ({perfumeForm.images.length}) — Multi-Upload or URL
                  </label>
                  <div className="mt-1 flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={newImgUrl}
                      onChange={(e) => setNewImgUrl(e.target.value)}
                      placeholder="Paste image URL & click Add..."
                      className="min-w-[160px] flex-1 border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const u = newImgUrl.trim();
                        if (!u) return;
                        setPerfumeForm((prev) => {
                          const nextImgs = prev.images.includes(u) ? prev.images : [...prev.images, u];
                          return {
                            ...prev,
                            imageUrl: prev.imageUrl || u,
                            images: nextImgs,
                          };
                        });
                        setNewImgUrl("");
                      }}
                      className="border border-[#0F0F0F]/40 px-3 py-2 font-mono text-[11px] uppercase hover:bg-[#0F0F0F] hover:text-[#BFA15E]"
                    >
                      + Add URL
                    </button>
                    <label className="cursor-pointer whitespace-nowrap border border-[#0F0F0F] bg-[#0F0F0F] px-3 py-2 font-mono text-[11px] uppercase text-[#BFA15E] hover:opacity-90">
                      {uploadingImgs ? "Uploading..." : "Upload Photos"}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={async (e) => {
                          const files = Array.from(e.target.files || []);
                          if (files.length === 0) return;
                          setUploadingImgs(true);
                          const uploadedUrls: string[] = [];
                          for (const file of files) {
                            const fd = new FormData();
                            fd.append("file", file);
                            const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
                            const data = await res.json();
                            if (res.ok && data.url) {
                              uploadedUrls.push(data.url);
                            }
                          }
                          setUploadingImgs(false);
                          if (uploadedUrls.length > 0) {
                            setPerfumeForm((prev) => {
                              const merged = [...prev.images];
                              uploadedUrls.forEach((u) => {
                                if (!merged.includes(u)) merged.push(u);
                              });
                              return {
                                ...prev,
                                imageUrl: prev.imageUrl || uploadedUrls[0],
                                images: merged,
                              };
                            });
                            showToast(`Uploaded ${uploadedUrls.length} photo(s) to gallery!`);
                          } else {
                            showToast("Photo upload failed.");
                          }
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>

                  {/* Multi-Image Thumbnail Strip */}
                  {perfumeForm.images.length > 0 && (
                    <div className="mt-2.5 grid grid-cols-4 gap-2 border border-[#BFA15E]/35 bg-[#F2E8D6]/60 p-2">
                      {perfumeForm.images.map((imgUrl, idx) => {
                        const isCover = (perfumeForm.imageUrl || perfumeForm.images[0]) === imgUrl;
                        return (
                          <div
                            key={`${imgUrl}-${idx}`}
                            className={`group relative overflow-hidden border bg-[#070708] ${
                              isCover ? "border-[#BFA15E] ring-1 ring-[#BFA15E]" : "border-[#0F0F0F]/25"
                            }`}
                          >
                            <img src={imgUrl} alt={`Photo ${idx + 1}`} className="h-16 w-full object-cover" />
                            <div className="flex items-center justify-between bg-[#0F0F0F]/90 px-1.5 py-0.5 font-mono text-[9px] text-[#F2E8D6]">
                              <button
                                type="button"
                                onClick={() => setPerfumeForm((prev) => ({ ...prev, imageUrl: imgUrl }))}
                                className={isCover ? "font-bold text-[#BFA15E]" : "hover:text-[#BFA15E]"}
                              >
                                {isCover ? "COVER" : "Set Cover"}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setPerfumeForm((prev) => {
                                    const remaining = prev.images.filter((_, i) => i !== idx);
                                    return {
                                      ...prev,
                                      images: remaining,
                                      imageUrl:
                                        prev.imageUrl === imgUrl ? remaining[0] || "" : prev.imageUrl,
                                    };
                                  })
                                }
                                className="text-red-400 hover:text-red-200"
                                title="Remove photo"
                              >
                                ×
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block font-mono text-[11px] uppercase">3D Bottle Shape</label>
                  <select
                    value={perfumeForm.bottleShape}
                    onChange={(e) =>
                      setPerfumeForm({
                        ...perfumeForm,
                        bottleShape: e.target.value as PerfumeFormState["bottleShape"],
                      })
                    }
                    className="mt-1 w-full border border-[#0F0F0F]/30 bg-[#F2E8D6] px-2 py-2 text-sm"
                  >
                    <option value="tall">Tall</option>
                    <option value="short">Short Wide</option>
                    <option value="rounded">Rounded</option>
                    <option value="obelisk">Obelisk</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase">3D Liquid Color</label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="color"
                      value={perfumeForm.liquidHex}
                      onChange={(e) =>
                        setPerfumeForm({ ...perfumeForm, liquidHex: e.target.value })
                      }
                      className="h-9 w-12 cursor-pointer border border-[#0F0F0F]/30 bg-transparent"
                    />
                    <input
                      type="text"
                      value={perfumeForm.liquidHex}
                      onChange={(e) =>
                        setPerfumeForm({ ...perfumeForm, liquidHex: e.target.value })
                      }
                      className="w-full border border-[#0F0F0F]/30 bg-transparent px-2 py-2 font-mono text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase">3D Cap Finish</label>
                  <select
                    value={perfumeForm.capStyle}
                    onChange={(e) =>
                      setPerfumeForm({
                        ...perfumeForm,
                        capStyle: e.target.value as PerfumeFormState["capStyle"],
                      })
                    }
                    className="mt-1 w-full border border-[#0F0F0F]/30 bg-[#F2E8D6] px-2 py-2 text-sm"
                  >
                    <option value="gold">Burnished Gold</option>
                    <option value="silver">Brushed Silver</option>
                    <option value="black">Obsidian Black</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block font-mono text-[11px] uppercase">Top Notes (CSV)</label>
                  <input
                    type="text"
                    value={perfumeForm.topNotesCsv}
                    onChange={(e) =>
                      setPerfumeForm({ ...perfumeForm, topNotesCsv: e.target.value })
                    }
                    className="mt-1 w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase">Heart Notes (CSV)</label>
                  <input
                    type="text"
                    value={perfumeForm.heartNotesCsv}
                    onChange={(e) =>
                      setPerfumeForm({ ...perfumeForm, heartNotesCsv: e.target.value })
                    }
                    className="mt-1 w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase">Base Notes (CSV)</label>
                  <input
                    type="text"
                    value={perfumeForm.baseNotesCsv}
                    onChange={(e) =>
                      setPerfumeForm({ ...perfumeForm, baseNotesCsv: e.target.value })
                    }
                    className="mt-1 w-full border border-[#0F0F0F]/30 bg-transparent px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-2 text-xs font-medium">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={perfumeForm.inStock}
                    onChange={(e) => setPerfumeForm({ ...perfumeForm, inStock: e.target.checked })}
                    className="accent-[#0F0F0F]"
                  />
                  In Stock (Visible &amp; Purchasable)
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={perfumeForm.featured}
                    onChange={(e) =>
                      setPerfumeForm({ ...perfumeForm, featured: e.target.checked })
                    }
                    className="accent-[#0F0F0F]"
                  />
                  Featured Signature
                </label>
              </div>

              <button
                type="submit"
                disabled={savingPerfume}
                className="tgp-btn-gold inline-flex items-center gap-2 px-7 py-3.5 text-xs"
              >
                <Plus className="h-4 w-4" />
                {savingPerfume
                  ? "Saving..."
                  : perfumeForm.id
                    ? "Update Perfume in Catalog"
                    : "Publish Perfume to User Vault"}
              </button>
            </form>

            {/* Live 3D Bottle Preview inside Admin */}
            <div className="lg:col-span-4">
              <div className="mb-2 font-mono text-xs uppercase tracking-widest text-[#0F0F0F]/75">
                Live 3D Flacon Preview
              </div>
              <Perfume3DStage
                name={perfumeForm.name || "New Ghost Fragrance"}
                modelUrl={perfumeForm.modelUrl}
                imageUrl={perfumeForm.imageUrl}
                liquidHex={perfumeForm.liquidHex}
                bottleShape={perfumeForm.bottleShape}
                capStyle={perfumeForm.capStyle}
                heightClass="h-[340px]"
              />
            </div>
          </div>

          {/* Existing Perfumes List with Edit & Delete */}
          <div>
            <h3 className="mb-4 font-display text-2xl font-semibold">
              Manage Live Catalog ({perfumes.length} Fragrances)
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {perfumes.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-4 border border-[#BFA15E]/40 p-4"
                >
                  <div className="flex items-center gap-3">
                    {p.imageUrl && (
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="h-14 w-14 shrink-0 border border-[#BFA15E]/40 bg-[#070708] object-cover"
                      />
                    )}
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-widest text-[#0F0F0F]/65">
                        {p.family} • {p.concentration} • Stock: {p.stockCount} • {(p.images || []).length} Photos + 3D
                      </div>
                      <div className="font-display text-xl font-semibold">{p.name}</div>
                      <div className="font-mono text-xs font-bold">
                        50ml: ₹{(p.sizes.find((s) => s.ml <= 50)?.priceInr || p.priceInr).toLocaleString("en-IN")}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEditPerfume(p)}
                      className="tgp-btn-outline px-3 py-1.5 text-[11px]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePerfume(p.id, p.name)}
                      className="border border-red-700 px-3 py-1.5 text-[11px] font-semibold uppercase text-red-800 hover:bg-red-800 hover:text-white"
                      aria-label={`Delete ${p.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: LIVE ORDER TRACKING & DELIVERY TIME MANAGER */}
      {tab === "orders" && (
        <div className="space-y-6">
          <div className="border-b border-[#0F0F0F]/15 pb-3">
            <h2 className="font-display text-2xl font-semibold">
              WhatsApp Orders &amp; Live Tracking Manager
            </h2>
            <p className="text-xs text-[#0F0F0F]/75">
              Update payment verification, live stage, and exact delivery date/time. Customers see
              updates instantaneously on their Orders page.
            </p>
          </div>

          {orders.length === 0 ? (
            <div className="border border-[#BFA15E]/40 p-10 text-center text-sm">
              No customer orders placed yet.
            </div>
          ) : (
            orders.map((order) => {
              const draft = orderEdits[order.id] || {
                paymentStatus: order.paymentStatus,
                trackingStage: order.trackingStage,
                estimatedDelivery: order.estimatedDelivery,
                trackingNote: order.trackingNote,
              };
              return (
                <div
                  key={order.id}
                  className="border border-[#BFA15E] bg-[#0F0F0F] p-6 text-[#F2E8D6]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#BFA15E]/30 pb-4">
                    <div>
                      <div className="font-mono text-lg font-bold text-[#BFA15E]">
                        {order.orderNumber}
                      </div>
                      <div className="text-sm font-medium">
                        {order.customerName} • {order.customerEmail} • {order.customerPhone}
                      </div>
                      <div className="mt-1 text-xs text-[#F2E8D6]/75">
                        Address: {order.shippingAddress}
                      </div>
                    </div>
                    <div className="text-right font-mono">
                      <div className="text-xl font-bold text-[#BFA15E]">
                        ₹{order.totalInr.toLocaleString("en-IN")}
                      </div>
                      <div className="text-[11px] text-[#F2E8D6]/70">
                        WhatsApp: +91 {order.whatsappTarget}
                      </div>
                    </div>
                  </div>

                  <div className="my-4 text-xs text-[#F2E8D6]/85">
                    Items:{" "}
                    {order.items
                      .map((i) => `${i.name} (${i.sizeMl}ml × ${i.quantity})`)
                      .join(" • ")}
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div>
                      <label className="block font-mono text-[10px] uppercase text-[#BFA15E]">
                        Payment Status
                      </label>
                      <select
                        value={draft.paymentStatus}
                        onChange={(e) =>
                          setOrderEdits({
                            ...orderEdits,
                            [order.id]: { ...draft, paymentStatus: e.target.value },
                          })
                        }
                        className="mt-1 w-full border border-[#BFA15E]/40 bg-[#181818] px-3 py-2 text-xs text-[#F2E8D6]"
                      >
                        <option>Awaiting Payment</option>
                        <option>Paid (Verified)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] uppercase text-[#BFA15E]">
                        Live Tracking Stage
                      </label>
                      <select
                        value={draft.trackingStage}
                        onChange={(e) =>
                          setOrderEdits({
                            ...orderEdits,
                            [order.id]: { ...draft, trackingStage: e.target.value },
                          })
                        }
                        className="mt-1 w-full border border-[#BFA15E]/40 bg-[#181818] px-3 py-2 text-xs text-[#F2E8D6]"
                      >
                        {TRACKING_STAGES.map((st) => (
                          <option key={st}>{st}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] uppercase text-[#BFA15E]">
                        Delivery Date &amp; Time ETA
                      </label>
                      <input
                        type="text"
                        value={draft.estimatedDelivery}
                        onChange={(e) =>
                          setOrderEdits({
                            ...orderEdits,
                            [order.id]: { ...draft, estimatedDelivery: e.target.value },
                          })
                        }
                        placeholder="e.g. Dec 8, 2026 • 2:00 PM – 6:00 PM"
                        className="mt-1 w-full border border-[#BFA15E]/40 bg-[#181818] px-3 py-2 text-xs text-[#F2E8D6]"
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
                    <div className="flex-1">
                      <label className="block font-mono text-[10px] uppercase text-[#BFA15E]">
                        Live Tracking Message for Customer
                      </label>
                      <input
                        type="text"
                        value={draft.trackingNote}
                        onChange={(e) =>
                          setOrderEdits({
                            ...orderEdits,
                            [order.id]: { ...draft, trackingNote: e.target.value },
                          })
                        }
                        className="mt-1 w-full border border-[#BFA15E]/40 bg-[#181818] px-3 py-2 text-xs text-[#F2E8D6]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => saveOrderTracking(order.id)}
                      className="tgp-btn-gold px-5 py-2.5 text-xs"
                    >
                      Push Live Tracking Update
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
