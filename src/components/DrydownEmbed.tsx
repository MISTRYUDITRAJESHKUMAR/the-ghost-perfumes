"use client";

import React, { useEffect, useState } from "react";
import { PerfumeDTO } from "@/lib/types";

function mapPerfumeToDrydown(p: PerfumeDTO) {
  const capHex =
    p.capStyle === "black" ? "#1A1A1A" : p.capStyle === "silver" ? "#C9CDD2" : "#BFA15E";
  const top = p.topNotes.length > 0 ? p.topNotes : ["Top Accord"];
  const heart = p.heartNotes.length > 0 ? p.heartNotes : ["Heart Accord"];
  const base = p.baseNotes.length > 0 ? p.baseNotes : ["Base Accord"];

  return {
    id: p.slug,
    name: p.name,
    bottle: {
      shape: p.bottleShape === "short" ? "short" : p.bottleShape === "rounded" ? "rounded" : "tall",
      liquid: p.liquidHex || "#D99E40",
      glow: `${p.liquidHex || "#BFA15E"}55`,
      cap: capHex,
    },
    projection: p.projection || "Strong",
    accords:
      p.accords.length > 0
        ? p.accords
        : [{ name: p.family || "Signature", strength: 90 }],
    notes: [
      ...top.map((n, i) => ({ name: n, layer: "top", weight: Math.max(70, 92 - i * 8), smell: `${n} top note` })),
      ...heart.map((n, i) => ({ name: n, layer: "heart", weight: Math.max(65, 88 - i * 8), smell: `${n} heart note` })),
      ...base.map((n, i) => ({ name: n, layer: "base", weight: Math.max(72, 94 - i * 7), smell: `${n} base note` })),
    ],
    stages: [
      {
        min: 0,
        name: "First burst",
        desc: `Opening mist releases ${top.join(", ")} with crisp vibrancy.`,
        tags: top.slice(0, 3).map((n) => n.toLowerCase()),
      },
      {
        min: 6,
        name: "Settling",
        desc: `Alcohol flashes off as ${top[0]} settles toward ${heart[0]}.`,
        tags: [top[0], heart[0]].map((n) => n.toLowerCase()),
      },
      {
        min: 35,
        name: "Heart",
        desc: `The core character blooms with ${heart.join(", ")}.`,
        tags: heart.slice(0, 3).map((n) => n.toLowerCase()),
      },
      {
        min: 120,
        name: "Dry-down",
        desc: `Rich base resins of ${base.join(", ")} anchor the composition.`,
        tags: base.slice(0, 3).map((n) => n.toLowerCase()),
      },
      {
        min: 240,
        name: "Skin scent",
        desc: `Intimate trail of ${base.slice(0, 2).join(" & ")} lingers close to skin.`,
        tags: base.slice(0, 2).map((n) => n.toLowerCase()),
      },
    ],
  };
}

export function DrydownEmbed({ perfumes = [] }: { perfumes?: PerfumeDTO[] }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    (window as unknown as { __TGP_DRYDOWN_PERFUMES__?: unknown[] }).__TGP_DRYDOWN_PERFUMES__ =
      perfumes.map(mapPerfumeToDrydown);

    // Load standalone drydown.css once
    const existingCss = document.getElementById("dd-standalone-css");
    if (!existingCss) {
      const link = document.createElement("link");
      link.id = "dd-standalone-css";
      link.rel = "stylesheet";
      link.href = "/drydown/drydown.css";
      document.head.appendChild(link);
    }

    // Load Google Fonts required by Drydown CRS
    const existingFont = document.getElementById("dd-standalone-fonts");
    if (!existingFont) {
      const f = document.createElement("link");
      f.id = "dd-standalone-fonts";
      f.rel = "stylesheet";
      f.href =
        "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=DM+Mono:wght@400;500&family=Inter:wght@400;500;600&display=swap";
      document.head.appendChild(f);
    }

    // Remove and re-run drydown.js cleanly on mount so SPA navigation re-hydrates the section
    const prevScript = document.getElementById("dd-standalone-js");
    if (prevScript) prevScript.remove();
    const script = document.createElement("script");
    script.id = "dd-standalone-js";
    script.src = `/drydown/drydown.js?v=${Date.now()}`;
    script.async = false;
    document.body.appendChild(script);

    return () => {
      const s = document.getElementById("dd-standalone-js");
      if (s) s.remove();
    };
  }, [perfumes]);

  return (
    <div>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 pb-3 pt-2">
        <span className="font-mono text-xs uppercase tracking-widest text-[#0F0F0F]/70">
          Theme Preview Mode (`data-theme`)
        </span>
        <div className="inline-flex border border-[#0F0F0F]/25">
          <button
            type="button"
            onClick={() => setTheme("light")}
            className={`px-3 py-1 font-mono text-xs uppercase ${
              theme === "light" ? "bg-[#0F0F0F] text-[#BFA15E]" : "text-[#0F0F0F]"
            }`}
          >
            Warm Ivory
          </button>
          <button
            type="button"
            onClick={() => setTheme("dark")}
            className={`px-3 py-1 font-mono text-xs uppercase ${
              theme === "dark" ? "bg-[#0F0F0F] text-[#BFA15E]" : "text-[#0F0F0F]"
            }`}
          >
            Obsidian Dark
          </button>
        </div>
      </div>

      <section
        className="dd border-y border-[#BFA15E]/35"
        id="drydown"
        data-theme={theme}
        aria-label="Drydown Six-Hour Perfume Simulator"
      >
        <div className="dd-wrap">
          <header className="dd-header">
            <div>
              <p className="dd-kicker">Interactive Olfactory Evolution • 0 to 6 Hours</p>
              <h2 className="dd-title">Drydown: How It Smells Over Six Hours</h2>
            </div>
            <div className="dd-picker-wrap">
              <label className="dd-label" htmlFor="dd-perfume-select">
                Select Perfume
              </label>
              <select className="dd-select" id="dd-perfume-select" />
            </div>
          </header>

          <div className="dd-grid">
            <div className="dd-stage" id="dd-stage">
              <div className="dd-stage-table">
                <svg
                  className="dd-bottle-svg"
                  id="dd-bottle-svg"
                  viewBox="0 0 240 280"
                  role="img"
                  aria-label="Perfume bottle illustration"
                >
                  <defs>
                    <linearGradient id="dd-glass-grad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
                      <stop offset="22%" stopColor="#FFFFFF" stopOpacity="0.08" />
                      <stop offset="80%" stopColor="#FFFFFF" stopOpacity="0.04" />
                      <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.26" />
                    </linearGradient>
                    <radialGradient id="dd-mist-grad" cx="0" cy="0.5" r="1">
                      <stop offset="0%" stopColor="#BFA15E" stopOpacity="0.7" id="dd-mist-stop-1" />
                      <stop offset="100%" stopColor="#BFA15E" stopOpacity="0" id="dd-mist-stop-2" />
                    </radialGradient>
                  </defs>

                  <g id="dd-mist-layer">
                    <polygon
                      className="dd-mist-cone"
                      points="132,56 232,16 232,96"
                      fill="url(#dd-mist-grad)"
                      opacity="0"
                    />
                    <circle
                      className="dd-mist-particle"
                      cx="144"
                      cy="56"
                      r="3"
                      fill="#FFFFFF"
                      style={{ "--dx": "64px", "--dy": "-22px" } as React.CSSProperties}
                    />
                    <circle
                      className="dd-mist-particle"
                      cx="148"
                      cy="54"
                      r="4"
                      fill="#FFFFFF"
                      style={{ "--dx": "78px", "--dy": "-6px" } as React.CSSProperties}
                    />
                    <circle
                      className="dd-mist-particle"
                      cx="146"
                      cy="58"
                      r="2.5"
                      fill="#FFFFFF"
                      style={{ "--dx": "58px", "--dy": "14px" } as React.CSSProperties}
                    />
                    <circle
                      className="dd-mist-particle"
                      cx="152"
                      cy="55"
                      r="3.5"
                      fill="#FFFFFF"
                      style={{ "--dx": "88px", "--dy": "4px" } as React.CSSProperties}
                    />
                    <circle
                      className="dd-mist-particle"
                      cx="142"
                      cy="57"
                      r="2"
                      fill="#FFFFFF"
                      style={{ "--dx": "48px", "--dy": "-12px" } as React.CSSProperties}
                    />
                  </g>

                  <g id="dd-bottle-shape-group" />

                  <g
                    className="dd-sprayer-hit"
                    id="dd-sprayer-hit"
                    role="button"
                    tabIndex={0}
                    aria-label="Spray perfume atomizer"
                  >
                    <g className="dd-pump-group" id="dd-pump-group">
                      <rect
                        x="104"
                        y="42"
                        width="32"
                        height="22"
                        rx="3"
                        fill="#D5D5D5"
                        stroke="#0F0F0F"
                        strokeWidth="1"
                      />
                      <circle cx="132" cy="53" r="3" fill="#0F0F0F" />
                    </g>
                  </g>
                </svg>
              </div>

              <div className="dd-controls">
                <div className="dd-btn-row">
                  <button type="button" className="dd-btn dd-btn-primary" id="dd-spray-btn">
                    Spray Perfume
                  </button>
                  <button type="button" className="dd-btn" id="dd-pause-btn" disabled>
                    Pause
                  </button>
                </div>

                <div className="dd-speed-group">
                  <span className="dd-label">Clock Speed</span>
                  <div className="dd-speed-pills" role="group" aria-label="Simulation speed">
                    <button type="button" className="dd-speed-btn" data-speed="2" aria-pressed="false">
                      Slow (2m/s)
                    </button>
                    <button type="button" className="dd-speed-btn" data-speed="6" aria-pressed="true">
                      Normal (6m/s)
                    </button>
                    <button type="button" className="dd-speed-btn" data-speed="20" aria-pressed="false">
                      Fast (20m/s)
                    </button>
                  </div>
                </div>

                <div className="dd-slider-wrap">
                  <div className="dd-slider-head">
                    <label htmlFor="dd-time-slider">On-Skin Time Scrub</label>
                    <span id="dd-time-label">Not sprayed yet</span>
                  </div>
                  <input
                    className="dd-slider"
                    id="dd-time-slider"
                    type="range"
                    min="0"
                    max="360"
                    step="1"
                    defaultValue="0"
                    aria-label="Elapsed wear time in minutes"
                  />
                </div>
              </div>
            </div>

            <div className="dd-readout">
              <div className="dd-card">
                <div className="dd-now-top">
                  <span className="dd-card-title" style={{ margin: 0 }}>
                    What You Are Smelling Now
                  </span>
                  <span className="dd-clock-pill" id="dd-clock-pill">
                    Not sprayed yet
                  </span>
                </div>
                <h3 className="dd-stage-name" id="dd-stage-name">
                  Press Spray to Begin
                </h3>
                <p className="dd-desc" id="dd-stage-desc">
                  Click the bottle sprayer or press Spray Perfume to apply onto skin and observe the
                  6-hour transformation.
                </p>
                <div className="dd-tags" id="dd-stage-tags" />
              </div>

              <div className="dd-card">
                <p className="dd-card-title">Stage Log</p>
                <ul className="dd-log-list" id="dd-stage-log">
                  <li className="dd-log-item">Waiting for first spray...</li>
                </ul>
              </div>

              <div className="dd-card">
                <p className="dd-card-title">Notes in the Air</p>
                <p className="dd-strongest" id="dd-strongest-note">
                  Strongest note right now: —
                </p>
                <div className="dd-notes-list" id="dd-notes-list" />
              </div>

              <div className="dd-two-col">
                <div className="dd-card">
                  <p className="dd-card-title">6-Hour Evolution Curve</p>
                  <svg
                    className="dd-curve-svg"
                    id="dd-curve-svg"
                    viewBox="0 0 300 130"
                    aria-label="Top, heart, and base strength curve over 6 hours"
                  />
                  <div className="dd-curve-legend">
                    <span>
                      <span className="dd-dot" style={{ background: "var(--dd-top)" }} />
                      Top
                    </span>
                    <span>
                      <span className="dd-dot" style={{ background: "var(--dd-heart)" }} />
                      Heart
                    </span>
                    <span>
                      <span className="dd-dot" style={{ background: "var(--dd-base)" }} />
                      Base
                    </span>
                  </div>
                </div>

                <div className="dd-card">
                  <p className="dd-card-title">Accord Profile &amp; Projection</p>
                  <div id="dd-accords-list" />
                  <div className="dd-projection-box">
                    <span className="dd-label">Projection</span>
                    <span className="dd-proj-badge" id="dd-projection-val">
                      Strong
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <footer className="dd-footer">
            Note timings and smell descriptions are an illustrative approximation of typical wear, not
            a laboratory measurement; real skin chemistry, climate, and batch vary. Third-party
            fragrance names are used descriptively in plain text.
          </footer>
        </div>
      </section>
    </div>
  );
}
