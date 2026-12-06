/* Drydown Perfume Section — Dynamic & Standalone Data Engine */
(function () {
  "use strict";

  /* ========================================================================
     1. CONTENT DATA BLOCK
        Sample perfumes removed per owner request.
        Populated dynamically from Admin catalog (window.__TGP_DRYDOWN_PERFUMES__)
        or by pasting custom perfume objects into this array.
     ======================================================================== */
  var DRYDOWN_PERFUMES = Array.isArray(window.__TGP_DRYDOWN_PERFUMES__)
    ? window.__TGP_DRYDOWN_PERFUMES__
    : [];

  /* ========================================================================
     2. INITIALIZATION & STATE
     ======================================================================== */
  var root = document.getElementById("drydown");
  if (!root) return;

  var elSelect = document.getElementById("dd-perfume-select");
  var elStage = document.getElementById("dd-stage");
  var elBottleGroup = document.getElementById("dd-bottle-shape-group");
  var elSprayerHit = document.getElementById("dd-sprayer-hit");
  var elPumpGroup = document.getElementById("dd-pump-group");
  var elSprayBtn = document.getElementById("dd-spray-btn");
  var elPauseBtn = document.getElementById("dd-pause-btn");
  var elSlider = document.getElementById("dd-time-slider");
  var elTimeLabel = document.getElementById("dd-time-label");
  var elClockPill = document.getElementById("dd-clock-pill");
  var elStageName = document.getElementById("dd-stage-name");
  var elStageDesc = document.getElementById("dd-stage-desc");
  var elStageTags = document.getElementById("dd-stage-tags");
  var elStageLog = document.getElementById("dd-stage-log");
  var elStrongest = document.getElementById("dd-strongest-note");
  var elNotesList = document.getElementById("dd-notes-list");
  var elCurveSvg = document.getElementById("dd-curve-svg");
  var elAccordsList = document.getElementById("dd-accords-list");
  var elProjVal = document.getElementById("dd-projection-val");
  var elMistStop1 = document.getElementById("dd-mist-stop-1");
  var elMistStop2 = document.getElementById("dd-mist-stop-2");
  var speedButtons = root.querySelectorAll(".dd-speed-btn");

  var state = {
    perfumeIndex: 0,
    sprayed: false,
    paused: false,
    minutes: 0,
    speed: 6, // Normal = 6 min/sec
    reachedStages: {},
    lastTick: null,
    rafId: null
  };

  function formatMinutes(m) {
    var rounded = Math.round(m);
    if (rounded < 60) return rounded + "m";
    var h = Math.floor(rounded / 60);
    var rem = rounded % 60;
    return rem === 0 ? h + "h" : h + "h " + rem + "m";
  }

  /* Mathematical evaporation curves across 0..360 min */
  function layerStrength(layer, min) {
    var t = Math.max(0, Math.min(360, min));
    if (layer === "top") {
      return Math.max(0.04, Math.exp(-t / 48));
    }
    if (layer === "heart") {
      var rise = 1 - Math.exp(-t / 28);
      var fall = Math.exp(-Math.max(0, t - 75) / 165);
      return Math.max(0.08, Math.min(1, 0.22 + 0.85 * rise * fall));
    }
    return Math.max(0.12, Math.min(1, 0.14 + 0.86 * (1 - Math.exp(-t / 115))));
  }

  function renderBottle(perfume) {
    var b = perfume.bottle;
    elStage.style.setProperty("--dd-glow-soft", b.glow);
    if (elMistStop1) elMistStop1.setAttribute("stop-color", b.liquid);
    if (elMistStop2) elMistStop2.setAttribute("stop-color", b.liquid);

    var shortLabel = (perfume.name || "GHOST").slice(0, 10).toUpperCase();
    var svg = "";
    if (b.shape === "short") {
      svg =
        '<rect x="56" y="114" width="128" height="140" rx="12" fill="#161616" stroke="rgba(255,255,255,0.42)" stroke-width="2"/>' +
        '<rect x="64" y="136" width="112" height="110" rx="7" fill="' + b.liquid + '" fill-opacity="0.88"/>' +
        '<rect x="56" y="114" width="128" height="140" rx="12" fill="url(#dd-glass-grad)"/>' +
        '<rect x="100" y="64" width="40" height="50" rx="3" fill="' + b.cap + '" stroke="#0F0F0F" stroke-width="1"/>' +
        '<rect x="84" y="168" width="72" height="40" rx="2" fill="#0F0F0F" stroke="#BFA15E" stroke-width="1"/>' +
        '<text x="120" y="192" text-anchor="middle" fill="#F2E8D6" font-size="8" font-family="monospace">' + shortLabel + '</text>';
    } else if (b.shape === "rounded") {
      svg =
        '<rect x="66" y="96" width="108" height="158" rx="36" fill="#161616" stroke="rgba(255,255,255,0.42)" stroke-width="2"/>' +
        '<rect x="74" y="120" width="92" height="126" rx="28" fill="' + b.liquid + '" fill-opacity="0.9"/>' +
        '<rect x="66" y="96" width="108" height="158" rx="36" fill="url(#dd-glass-grad)"/>' +
        '<rect x="98" y="64" width="44" height="32" rx="4" fill="' + b.cap + '" stroke="#BFA15E" stroke-width="1"/>' +
        '<rect x="86" y="154" width="68" height="44" rx="4" fill="#0F0F0F" stroke="#BFA15E" stroke-width="1"/>' +
        '<text x="120" y="180" text-anchor="middle" fill="#BFA15E" font-size="8" font-family="monospace">' + shortLabel + '</text>';
    } else {
      svg =
        '<rect x="74" y="84" width="92" height="170" rx="10" fill="#181818" stroke="rgba(255,255,255,0.45)" stroke-width="2"/>' +
        '<rect x="80" y="108" width="80" height="140" rx="6" fill="' + b.liquid + '" fill-opacity="0.88"/>' +
        '<rect x="74" y="84" width="92" height="170" rx="10" fill="url(#dd-glass-grad)"/>' +
        '<rect x="102" y="64" width="36" height="20" rx="2" fill="' + b.cap + '" stroke="#0F0F0F" stroke-width="1"/>' +
        '<rect x="94" y="150" width="52" height="44" rx="2" fill="#0F0F0F" stroke="#BFA15E" stroke-width="1"/>' +
        '<text x="120" y="176" text-anchor="middle" fill="#F2E8D6" font-size="8" font-family="monospace">' + shortLabel + '</text>';
    }
    elBottleGroup.innerHTML = svg;
  }

  function renderCurve(min) {
    var w = 300;
    var h = 130;
    var padX = 14;
    var padY = 14;
    var plotW = w - padX * 2;
    var plotH = h - padY * 2;

    function buildPath(layer) {
      var pts = [];
      for (var t = 0; t <= 360; t += 15) {
        var x = padX + (t / 360) * plotW;
        var y = padY + (1 - layerStrength(layer, t)) * plotH;
        pts.push((t === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1));
      }
      return pts.join(" ");
    }

    var markerX = padX + (Math.min(360, Math.max(0, min)) / 360) * plotW;
    var grid =
      '<line x1="' + padX + '" y1="' + (h - padY) + '" x2="' + (w - padX) + '" y2="' + (h - padY) + '" stroke="currentColor" stroke-opacity="0.2"/>' +
      '<line x1="' + padX + '" y1="' + padY + '" x2="' + padX + '" y2="' + (h - padY) + '" stroke="currentColor" stroke-opacity="0.2"/>';

    var paths =
      '<path d="' + buildPath("top") + '" fill="none" stroke="var(--dd-top)" stroke-width="2.2"/>' +
      '<path d="' + buildPath("heart") + '" fill="none" stroke="var(--dd-heart)" stroke-width="2.2"/>' +
      '<path d="' + buildPath("base") + '" fill="none" stroke="var(--dd-base)" stroke-width="2.2"/>';

    var marker = state.sprayed
      ? '<line x1="' + markerX.toFixed(1) + '" y1="' + padY + '" x2="' + markerX.toFixed(1) + '" y2="' + (h - padY) + '" stroke="#BFA15E" stroke-width="2" stroke-dasharray="3 3"/>'
      : "";

    elCurveSvg.innerHTML = grid + paths + marker;
  }

  function renderAccords(perfume) {
    elAccordsList.innerHTML = perfume.accords
      .map(function (a) {
        return (
          '<div class="dd-accord-row">' +
          '<span class="dd-note-name">' + a.name + "</span>" +
          '<div class="dd-bar-track"><div class="dd-bar-fill dd-bar-top" style="width:' + a.strength + '%"></div></div>' +
          '<span class="dd-note-pct">' + a.strength + "</span>" +
          "</div>"
        );
      })
      .join("");
    elProjVal.textContent = perfume.projection;
  }

  function renderEmptyState() {
    elSelect.innerHTML = "";
    var emptyOpt = document.createElement("option");
    emptyOpt.value = "";
    emptyOpt.textContent = "No perfumes added yet";
    elSelect.appendChild(emptyOpt);
    elSelect.disabled = true;
    elSprayBtn.disabled = true;
    elPauseBtn.disabled = true;
    elSlider.disabled = true;

    renderBottle({
      name: "THE GHOST",
      bottle: { shape: "tall", liquid: "#D99E40", glow: "rgba(191, 161, 94, 0.25)", cap: "#1A1A1A" }
    });
    elClockPill.textContent = "Catalog Empty";
    elTimeLabel.textContent = "Awaiting perfumes";
    elStageName.textContent = "No Perfumes in Drydown Lab Yet";
    elStageDesc.textContent =
      "All sample perfumes have been removed. Add your own fragrances in the Admin Portal and supply your 6-hour drydown analysis to simulate them here.";
    elStageTags.innerHTML = "";
    elStageLog.innerHTML = '<li class="dd-log-item">Add a perfume from Admin to unlock 6-hour simulation.</li>';
    elStrongest.textContent = "Strongest note right now: —";
    elNotesList.innerHTML = "";
    elAccordsList.innerHTML = "";
    elProjVal.textContent = "—";
    renderCurve(0);
  }

  function updateReadout() {
    if (DRYDOWN_PERFUMES.length === 0) {
      renderEmptyState();
      return;
    }

    var perfume = DRYDOWN_PERFUMES[state.perfumeIndex];

    if (!state.sprayed) {
      elClockPill.textContent = "Not sprayed yet";
      elTimeLabel.textContent = "Not sprayed yet";
      elStageName.textContent = "Not sprayed yet — " + perfume.name;
      elStageDesc.textContent = "Click the sprayer on the bottle or press Spray Perfume to begin the 6-hour wear clock.";
      elStageTags.innerHTML = "";
      elStageLog.innerHTML = '<li class="dd-log-item">Waiting for first spray...</li>';
      elStrongest.textContent = "Strongest note right now: Spray to activate evaporation";
      elNotesList.innerHTML = perfume.notes
        .map(function (n) {
          return (
            '<div class="dd-note-row">' +
            '<span class="dd-note-name" title="' + n.smell + '">' + n.name + "</span>" +
            '<div class="dd-bar-track"><div class="dd-bar-fill dd-bar-' + n.layer + '" style="width:0%"></div></div>' +
            '<span class="dd-note-pct">0%</span>' +
            "</div>"
          );
        })
        .join("");
      renderCurve(0);
      return;
    }

    var min = Math.min(360, Math.max(0, state.minutes));
    var timeStr = formatMinutes(min);
    elClockPill.textContent = timeStr + " / 6h";
    elTimeLabel.textContent = timeStr;
    elSlider.value = String(Math.round(min));

    var activeStage = perfume.stages[0];
    for (var i = 0; i < perfume.stages.length; i++) {
      if (min >= perfume.stages[i].min) {
        activeStage = perfume.stages[i];
        if (!state.reachedStages[activeStage.name]) {
          state.reachedStages[activeStage.name] = formatMinutes(activeStage.min);
        }
      }
    }

    elStageName.textContent = activeStage.name;
    elStageDesc.textContent = activeStage.desc;
    elStageTags.innerHTML = activeStage.tags
      .map(function (tag) {
        return '<span class="dd-tag">' + tag + "</span>";
      })
      .join("");

    var logKeys = Object.keys(state.reachedStages);
    elStageLog.innerHTML = logKeys
      .map(function (k) {
        return '<li class="dd-log-item">' + k + " (" + state.reachedStages[k] + ")</li>";
      })
      .join("");

    var topFactor = layerStrength("top", min);
    var heartFactor = layerStrength("heart", min);
    var baseFactor = layerStrength("base", min);

    var strongest = { name: "", pct: -1, smell: "" };
    elNotesList.innerHTML = perfume.notes
      .map(function (n) {
        var factor = n.layer === "top" ? topFactor : n.layer === "heart" ? heartFactor : baseFactor;
        var pct = Math.min(100, Math.round(n.weight * factor));
        if (pct > strongest.pct) {
          strongest = { name: n.name, pct: pct, smell: n.smell };
        }
        return (
          '<div class="dd-note-row">' +
          '<span class="dd-note-name" title="' + n.smell + '">' + n.name + "</span>" +
          '<div class="dd-bar-track"><div class="dd-bar-fill dd-bar-' + n.layer + '" style="width:' + pct + '%"></div></div>' +
          '<span class="dd-note-pct">' + pct + "%</span>" +
          "</div>"
        );
      })
      .join("");

    elStrongest.textContent =
      "Strongest note right now: " + strongest.name + " (" + strongest.pct + "% — " + strongest.smell + ")";

    renderCurve(min);
  }

  function triggerSprayAnimation() {
    elPumpGroup.classList.remove("dd-pressed");
    elStage.classList.remove("dd-spraying");
    void elStage.offsetWidth;
    elPumpGroup.classList.add("dd-pressed");
    elStage.classList.add("dd-spraying");
    setTimeout(function () {
      elPumpGroup.classList.remove("dd-pressed");
    }, 180);
  }

  function tick(ts) {
    if (!state.sprayed || state.paused) {
      state.lastTick = ts;
      return;
    }
    if (state.lastTick != null) {
      var dt = (ts - state.lastTick) / 1000;
      state.minutes = Math.min(360, state.minutes + dt * state.speed);
      updateReadout();
    }
    state.lastTick = ts;
    if (state.minutes < 360) {
      state.rafId = requestAnimationFrame(tick);
    }
  }

  function startSpray() {
    if (DRYDOWN_PERFUMES.length === 0) return;
    if (state.rafId) cancelAnimationFrame(state.rafId);
    state.sprayed = true;
    state.paused = false;
    state.minutes = 0;
    state.reachedStages = {};
    state.lastTick = null;
    elPauseBtn.disabled = false;
    elPauseBtn.textContent = "Pause";
    triggerSprayAnimation();
    updateReadout();
    state.rafId = requestAnimationFrame(tick);
  }

  function selectPerfume(idx) {
    if (state.rafId) cancelAnimationFrame(state.rafId);
    if (DRYDOWN_PERFUMES.length === 0) {
      renderEmptyState();
      return;
    }
    state.perfumeIndex = idx;
    state.sprayed = false;
    state.paused = false;
    state.minutes = 0;
    state.reachedStages = {};
    state.lastTick = null;
    elSlider.value = "0";
    elPauseBtn.disabled = true;
    elPauseBtn.textContent = "Pause";

    var p = DRYDOWN_PERFUMES[idx];
    renderBottle(p);
    renderAccords(p);
    updateReadout();
  }

  if (DRYDOWN_PERFUMES.length === 0) {
    renderEmptyState();
    return;
  }

  DRYDOWN_PERFUMES.forEach(function (p, i) {
    var opt = document.createElement("option");
    opt.value = String(i);
    opt.textContent = p.name;
    elSelect.appendChild(opt);
  });

  elSelect.addEventListener("change", function () {
    selectPerfume(Number(elSelect.value) || 0);
  });

  elSprayBtn.addEventListener("click", startSpray);
  elSprayerHit.addEventListener("click", startSpray);
  elSprayerHit.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      startSpray();
    }
  });

  elPauseBtn.addEventListener("click", function () {
    if (!state.sprayed) return;
    state.paused = !state.paused;
    elPauseBtn.textContent = state.paused ? "Resume" : "Pause";
    if (!state.paused && state.minutes < 360) {
      state.lastTick = null;
      state.rafId = requestAnimationFrame(tick);
    }
  });

  speedButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.speed = Number(btn.getAttribute("data-speed")) || 6;
      speedButtons.forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
    });
  });

  elSlider.addEventListener("input", function () {
    var val = Number(elSlider.value) || 0;
    if (!state.sprayed) {
      state.sprayed = true;
      state.paused = true;
      elPauseBtn.disabled = false;
      elPauseBtn.textContent = "Resume";
    }
    state.minutes = val;
    state.reachedStages = {};
    var perfume = DRYDOWN_PERFUMES[state.perfumeIndex];
    perfume.stages.forEach(function (st) {
      if (val >= st.min) {
        state.reachedStages[st.name] = formatMinutes(st.min);
      }
    });
    updateReadout();
  });

  selectPerfume(0);
})();
