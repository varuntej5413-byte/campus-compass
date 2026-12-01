/**
 * Campus Compass — Home "Campus Transit" Controller
 * -------------------------------------------------
 * Builds:
 * 1. Interactive SVG metro map (desktop/tablet) with line draw-in + moving trains
 * 2. Vertical chronological route (phones)
 * 3. Line highlight / dim controls
 * 4. Station hover/focus preview bar + click-to-open details dialog
 * 5. Live 5-event Departure Board with real-time countdowns
 */

(function initHomeTransit() {
  const data = window.CAMPUS_DATA;
  if (!data) return;

  const SVG_NS = "http://www.w3.org/2000/svg";
  const SAVED_KEY = "campusCompassSavedEvents";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Map track paths (stations lie directly along these coordinates in date order)
  const TRACKS = {
    ai: {
      d: "M 35 80 L 260 80 L 305 120 L 710 120 L 750 80 L 1085 80",
      speed: 58,
      offset: 0
    },
    web: {
      d: "M 35 170 L 290 170 L 335 210 L 675 210 L 715 170 L 1085 170",
      speed: 52,
      offset: 240
    },
    robotics: {
      d: "M 35 260 L 440 260 L 485 300 L 890 300 L 930 260 L 1085 260",
      speed: 48,
      offset: 480
    },
    iot: {
      d: "M 35 350 L 530 350 L 575 390 L 845 390 L 885 350 L 1085 350",
      speed: 55,
      offset: 140
    }
  };

  // Coordinates for the 12 events in strict chronological order (Dec 1 -> Dec 15)
  const STATION_POSITIONS = {
    "evt-01": { x: 75, y: 80, labelPos: "below" },
    "evt-02": { x: 163, y: 170, labelPos: "below" },
    "evt-03": { x: 251, y: 260, labelPos: "below" },
    "evt-04": { x: 339, y: 350, labelPos: "below" },
    "evt-05": { x: 427, y: 210, labelPos: "above" },
    "evt-06": { x: 515, y: 120, labelPos: "above" },
    "evt-07": { x: 603, y: 300, labelPos: "above" },
    "evt-08": { x: 691, y: 390, labelPos: "above" },
    "evt-09": { x: 779, y: 170, labelPos: "below" },
    "evt-10": { x: 867, y: 80, labelPos: "below" },
    "evt-11": { x: 955, y: 350, labelPos: "below" },
    "evt-12": { x: 1043, y: 260, labelPos: "below" }
  };

  // DOM references
  const svg = document.getElementById("metro-svg");
  const mobileRoute = document.getElementById("transit-route-mobile");
  const linePills = document.querySelectorAll("[data-line-filter]");
  const previewTitle = document.getElementById("preview-title");
  const previewMeta = document.getElementById("preview-meta");
  const previewBadge = document.getElementById("preview-badge");
  const previewOpenBtn = document.getElementById("preview-open-btn");

  const departureList = document.getElementById("departure-list");
  const departureClock = document.getElementById("departure-clock");

  const modal = document.getElementById("station-modal");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalBadge = document.getElementById("modal-badge");
  const modalCode = document.getElementById("modal-code");
  const modalTitle = document.getElementById("modal-title");
  const modalDesc = document.getElementById("modal-desc");
  const modalMeta = document.getElementById("modal-meta");
  const modalSaveBtn = document.getElementById("modal-save-btn");

  let activeLine = "all";
  let selectedEventId = data.events[0].id;
  let lastFocusedEl = null;

  // Store SVG elements for train animation and line highlighting
  const linePathEls = {};
  const trainEls = [];

  // Initialize everything on the Home page
  renderDesktopMetroMap();
  renderMobileRoute();
  bindLinePills();
  updatePreview(data.events[0]);
  renderDepartureBoard();
  startClockAndCountdowns();
  bindModalControls();
  if (!reducedMotion) {
    startTrainLoop();
  }

  /* ----------------------------------------------------------------------
     1. Build Interactive SVG Metro Map (Desktop / Tablet)
     ---------------------------------------------------------------------- */
  function renderDesktopMetroMap() {
    if (!svg) return;
    svg.innerHTML = "";

    // Date guide lines at top of map
    const axisGroup = createSvgEl("g", { "aria-hidden": "true" });
    data.events.forEach((evt) => {
      const pos = STATION_POSITIONS[evt.id];
      axisGroup.appendChild(createSvgEl("line", {
        x1: pos.x,
        y1: 28,
        x2: pos.x,
        y2: 412,
        class: "metro-axis-rule"
      }));
      const dateText = createSvgEl("text", {
        x: pos.x,
        y: 18,
        "text-anchor": "middle",
        class: "metro-axis-label"
      });
      dateText.textContent = evt.shortDate.toUpperCase();
      axisGroup.appendChild(dateText);
    });
    svg.appendChild(axisGroup);

    // Draw the 4 colored transit lines
    const linesGroup = createSvgEl("g");
    Object.keys(TRACKS).forEach((lineId, index) => {
      const lineInfo = data.lines[lineId];
      const track = TRACKS[lineId];

      const path = createSvgEl("path", {
        d: track.d,
        stroke: `var(--line-${lineId})`,
        class: "metro-line-path",
        tabindex: "0",
        role: "button",
        "aria-label": `${lineInfo.name} transit line — click to highlight or show all`,
        "data-line": lineId
      });

      // Measure path length for draw-on-load animation
      linesGroup.appendChild(path);
      const totalLen = path.getTotalLength();

      if (!reducedMotion) {
        path.style.strokeDasharray = totalLen;
        path.style.strokeDashoffset = totalLen;
        path.style.animationDelay = `${index * 120}ms`;
        path.classList.add("is-animating");
      }

      path.addEventListener("click", () => toggleLineFilter(lineId));
      path.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleLineFilter(lineId);
        }
      });

      linePathEls[lineId] = path;
    });
    svg.appendChild(linesGroup);

    // Create a moving train marker for each line
    const trainsGroup = createSvgEl("g", { "aria-hidden": "true" });
    Object.keys(TRACKS).forEach((lineId) => {
      const path = linePathEls[lineId];
      const totalLen = path.getTotalLength();
      const startPt = path.getPointAtLength(TRACKS[lineId].offset % totalLen);

      const train = createSvgEl("g", {
        class: "metro-train",
        "data-line": lineId,
        transform: `translate(${startPt.x}, ${startPt.y})`
      });

      train.appendChild(createSvgEl("rect", {
        x: -11,
        y: -6,
        width: 22,
        height: 12,
        rx: 6,
        fill: "#ffffff",
        stroke: `var(--line-${lineId})`,
        "stroke-width": 2.5
      }));

      train.appendChild(createSvgEl("circle", {
        cx: 5,
        cy: 0,
        r: 2.5,
        fill: `var(--line-${lineId})`
      }));

      trainsGroup.appendChild(train);
      trainEls.push({
        el: train,
        path,
        totalLen,
        lineId,
        dist: TRACKS[lineId].offset % totalLen,
        speed: TRACKS[lineId].speed
      });
    });
    svg.appendChild(trainsGroup);

    // Draw interactive station nodes for all 12 events in date order
    const stationsGroup = createSvgEl("g");
    data.events.forEach((evt) => {
      const pos = STATION_POSITIONS[evt.id];
      const lineInfo = data.lines[evt.category];

      const station = createSvgEl("g", {
        class: "metro-station",
        tabindex: "0",
        role: "button",
        "data-event-id": evt.id,
        "data-line": evt.category,
        "aria-label": `${evt.title}, ${lineInfo.name}, ${evt.dateLabel}, ${evt.venue}`
      });

      // Soft focus/hover halo
      station.appendChild(createSvgEl("circle", {
        cx: pos.x,
        cy: pos.y,
        r: 17,
        class: "metro-station__halo"
      }));

      // Station ring
      station.appendChild(createSvgEl("circle", {
        cx: pos.x,
        cy: pos.y,
        r: 9,
        stroke: `var(--line-${evt.category})`,
        class: "metro-station__ring"
      }));

      // Compact station signage pill placed above or below node
      const labelY = pos.labelPos === "above" ? pos.y - 48 : pos.y + 16;
      const boxW = 132;
      const clampedX = Math.min(Math.max(pos.x, boxW / 2 + 8), 1120 - boxW / 2 - 8);

      station.appendChild(createSvgEl("rect", {
        x: clampedX - boxW / 2,
        y: labelY,
        width: boxW,
        height: 34,
        rx: 5,
        class: "metro-station__label-bg"
      }));

      const codeText = createSvgEl("text", {
        x: clampedX - boxW / 2 + 7,
        y: labelY + 13,
        class: "metro-station__code"
      });
      codeText.textContent = `${evt.stationCode} · ${evt.shortDate}`;
      station.appendChild(codeText);

      const titleText = createSvgEl("text", {
        x: clampedX - boxW / 2 + 7,
        y: labelY + 27,
        class: "metro-station__title"
      });
      titleText.textContent = truncateText(evt.title, 18);
      station.appendChild(titleText);

      // Hover or keyboard focus shows preview; click or Enter/Space opens details
      station.addEventListener("mouseenter", () => updatePreview(evt));
      station.addEventListener("focus", () => updatePreview(evt));
      station.addEventListener("click", () => openStationModal(evt, station));
      station.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openStationModal(evt, station);
        }
      });

      stationsGroup.appendChild(station);
    });
    svg.appendChild(stationsGroup);
  }

  /* ----------------------------------------------------------------------
     2. Build Vertical Route View (Phones < 768px)
     ---------------------------------------------------------------------- */
  function renderMobileRoute() {
    if (!mobileRoute) return;
    mobileRoute.innerHTML = "";

    data.events.forEach((evt) => {
      const lineInfo = data.lines[evt.category];
      const stopBtn = document.createElement("button");
      stopBtn.type = "button";
      stopBtn.className = "route-stop";
      stopBtn.dataset.eventId = evt.id;
      stopBtn.dataset.line = evt.category;
      stopBtn.style.setProperty("--stop-color", `var(--line-${evt.category})`);
      stopBtn.style.borderLeftColor = `var(--line-${evt.category})`;

      stopBtn.innerHTML = `
        <div class="route-stop__top">
          <span class="category-badge category-badge--${evt.category}">${lineInfo.name}</span>
          <span class="route-stop__date">${evt.shortDate} · ${evt.startTime}</span>
        </div>
        <p class="route-stop__title">${evt.title}</p>
        <p class="route-stop__meta">${evt.venue}</p>
      `;

      stopBtn.addEventListener("focus", () => updatePreview(evt));
      stopBtn.addEventListener("click", () => {
        updatePreview(evt);
        openStationModal(evt, stopBtn);
      });

      mobileRoute.appendChild(stopBtn);
    });
  }

  /* ----------------------------------------------------------------------
     3. Line Highlight & Dimming Controls
     ---------------------------------------------------------------------- */
  function bindLinePills() {
    linePills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const lineId = pill.dataset.lineFilter;
        if (lineId === "all") {
          setActiveLine("all");
        } else {
          toggleLineFilter(lineId);
        }
      });
    });
  }

  function toggleLineFilter(lineId) {
    setActiveLine(activeLine === lineId ? "all" : lineId);
  }

  function setActiveLine(lineId) {
    activeLine = lineId;

    // Update legend pills
    linePills.forEach((pill) => {
      const target = pill.dataset.lineFilter;
      const isSelected = target === activeLine;
      pill.setAttribute("aria-pressed", String(isSelected));
      pill.classList.toggle("is-active", isSelected && activeLine !== "all");
      pill.classList.toggle("is-dimmed", activeLine !== "all" && target !== "all" && !isSelected);
    });

    // Highlight active SVG line, dim others
    document.querySelectorAll(".metro-line-path, .metro-train, .metro-station, .route-stop").forEach((el) => {
      const elLine = el.dataset.line;
      const isMatch = activeLine === "all" || elLine === activeLine;
      el.classList.toggle("is-dimmed", !isMatch);
      if (el.classList.contains("metro-line-path")) {
        el.classList.toggle("is-highlighted", activeLine !== "all" && isMatch);
      }
    });

    // Update station preview to the first event on the highlighted line
    if (activeLine !== "all") {
      const firstOnLine = data.events.find((evt) => evt.category === activeLine);
      if (firstOnLine) updatePreview(firstOnLine);
    }
  }

  /* ----------------------------------------------------------------------
     4. Moving Trains Animation Loop
     ---------------------------------------------------------------------- */
  function startTrainLoop() {
    let lastTime = performance.now();

    function tick(now) {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      trainEls.forEach((train) => {
        train.dist = (train.dist + train.speed * dt) % train.totalLen;
        const pt = train.path.getPointAtLength(train.dist);
        train.el.setAttribute("transform", `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
      });

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  /* ----------------------------------------------------------------------
     5. Station Preview Bar & Details Modal
     ---------------------------------------------------------------------- */
  function updatePreview(evt) {
    selectedEventId = evt.id;
    const lineInfo = data.lines[evt.category];

    if (previewBadge) {
      previewBadge.className = `category-badge category-badge--${evt.category}`;
      previewBadge.textContent = `${lineInfo.code} · ${lineInfo.name}`;
    }
    if (previewTitle) {
      previewTitle.textContent = evt.title;
    }
    if (previewMeta) {
      previewMeta.textContent = `${evt.dateLabel} · ${evt.timeLabel} · ${evt.venue}`;
    }

    document.querySelectorAll(".metro-station").forEach((node) => {
      node.classList.toggle("is-selected", node.dataset.eventId === evt.id);
    });
  }

  if (previewOpenBtn) {
    previewOpenBtn.addEventListener("click", () => {
      const evt = data.events.find((item) => item.id === selectedEventId) || data.events[0];
      openStationModal(evt, previewOpenBtn);
    });
  }

  function openStationModal(evt, triggerEl) {
    if (!modal) return;
    lastFocusedEl = triggerEl || document.activeElement;
    selectedEventId = evt.id;

    const lineInfo = data.lines[evt.category];
    modalBadge.className = `category-badge category-badge--${evt.category}`;
    modalBadge.textContent = `${lineInfo.code} · ${lineInfo.name}`;
    modalCode.textContent = `Station ${evt.stationCode}`;
    modalTitle.textContent = evt.title;
    modalDesc.textContent = evt.description;
    modalMeta.innerHTML = `
      <li><strong>Date:</strong> ${evt.dateLabel}</li>
      <li><strong>Time:</strong> ${evt.timeLabel}</li>
      <li><strong>Venue:</strong> ${evt.venue}</li>
    `;

    syncModalSaveButton(evt.id);
    modal.hidden = false;
    modalCloseBtn.focus();
  }

  function closeStationModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  function bindModalControls() {
    if (!modal) return;
    modalCloseBtn.addEventListener("click", closeStationModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeStationModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) {
        closeStationModal();
      }
    });

    if (modalSaveBtn) {
      modalSaveBtn.addEventListener("click", () => {
        toggleSavedEvent(selectedEventId);
        syncModalSaveButton(selectedEventId);
      });
    }
  }

  function getSavedIds() {
    try {
      return JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function toggleSavedEvent(eventId) {
    const saved = getSavedIds();
    const exists = saved.includes(eventId);
    const updated = exists ? saved.filter((id) => id !== eventId) : [...saved, eventId];
    localStorage.setItem(SAVED_KEY, JSON.stringify(updated));
  }

  function syncModalSaveButton(eventId) {
    if (!modalSaveBtn) return;
    const isSaved = getSavedIds().includes(eventId);
    modalSaveBtn.setAttribute("aria-pressed", String(isSaved));
    modalSaveBtn.textContent = isSaved ? "★ Saved to My Journey" : "Save Event";
  }

  /* ----------------------------------------------------------------------
     6. Live Departure Board (Next 5 Events + Live Countdowns)
     ---------------------------------------------------------------------- */
  function getNextFiveEvents(nowMs) {
    const upcoming = data.events.filter((evt) => new Date(evt.dateISO).getTime() > nowMs);
    return (upcoming.length ? upcoming : data.events).slice(0, 5);
  }

  function renderDepartureBoard() {
    if (!departureList) return;
    const nextFive = getNextFiveEvents(Date.now());
    departureList.innerHTML = "";

    nextFive.forEach((evt) => {
      const lineInfo = data.lines[evt.category];
      const li = document.createElement("li");
      li.className = "departure-row";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "departure-row__btn";
      btn.innerHTML = `
        <div>
          <div class="departure-row__main">
            <span class="category-badge category-badge--${evt.category}">${lineInfo.code} · ${lineInfo.name}</span>
            <span class="departure-row__title">${evt.title}</span>
          </div>
          <div class="departure-row__meta">${evt.dateLabel} · ${evt.timeLabel} · ${evt.venue}</div>
        </div>
        <span class="departure-row__countdown" data-countdown-for="${evt.id}">--</span>
      `;

      btn.addEventListener("click", () => {
        updatePreview(evt);
        openStationModal(evt, btn);
      });

      li.appendChild(btn);
      departureList.appendChild(li);
    });

    updateCountdowns();
  }

  function startClockAndCountdowns() {
    updateCountdowns();
    setInterval(updateCountdowns, 1000);
  }

  function updateCountdowns() {
    const now = new Date();
    if (departureClock) {
      departureClock.textContent = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      });
    }

    document.querySelectorAll("[data-countdown-for]").forEach((el) => {
      const evt = data.events.find((item) => item.id === el.dataset.countdownFor);
      if (!evt) return;

      const diffMs = new Date(evt.dateISO).getTime() - now.getTime();
      if (diffMs <= 0) {
        el.textContent = "Departed";
        return;
      }

      const totalSec = Math.floor(diffMs / 1000);
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;

      const pad = (n) => String(n).padStart(2, "0");
      el.textContent = days > 0
        ? `T-${days}d ${pad(hours)}h ${pad(mins)}m ${pad(secs)}s`
        : `T-${pad(hours)}h ${pad(mins)}m ${pad(secs)}s`;
    });
  }

  /* ----------------------------------------------------------------------
     Helpers
     ---------------------------------------------------------------------- */
  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      el.setAttribute(key, String(value));
    });
    return el;
  }

  function truncateText(text, maxLen) {
    return text.length > maxLen ? `${text.slice(0, maxLen - 1)}…` : text;
  }
})();
