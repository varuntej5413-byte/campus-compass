/**
 * Campus Compass — Home Launch Controller (Sections 1 & 2)
 * --------------------------------------------------------
 * Connects:
 * 1. The glowing dot compass symbol selection -> event filtering
 * 2. Dot-assembly heading reveals (IntersectionObserver)
 * 3. Smooth scroll-linked reveal transition for Section 2 (no scroll hijacking)
 * 4. Section 2 "Next Event" product reveal, live countdown, and save light-flash
 */

(function initHomeLaunch() {
  const data = window.CAMPUS_DATA;
  if (!data) return;

  const SAVED_KEY = "campusCompassSavedEvents";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Unique 16x16 SVG dot-matrix icons per category (always paired with text label)
  const CATEGORY_DOT_ICONS = {
    ai: `<svg class="dot-icon" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="2.5" r="1.5" fill="currentColor"></circle>
      <circle cx="8" cy="8" r="2" fill="#ff2e2e"></circle>
      <circle cx="2.5" cy="8" r="1.5" fill="currentColor"></circle>
      <circle cx="13.5" cy="8" r="1.5" fill="currentColor"></circle>
      <circle cx="8" cy="13.5" r="1.5" fill="currentColor"></circle>
      <circle cx="4" cy="4" r="1" fill="currentColor"></circle>
      <circle cx="12" cy="12" r="1" fill="currentColor"></circle>
    </svg>`,
    web: `<svg class="dot-icon" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="4.5" cy="4.5" r="1.3" fill="currentColor"></circle>
      <circle cx="2.5" cy="8" r="1.3" fill="currentColor"></circle>
      <circle cx="4.5" cy="11.5" r="1.3" fill="currentColor"></circle>
      <circle cx="8" cy="8" r="1.5" fill="#ff2e2e"></circle>
      <circle cx="11.5" cy="4.5" r="1.3" fill="currentColor"></circle>
      <circle cx="13.5" cy="8" r="1.3" fill="currentColor"></circle>
      <circle cx="11.5" cy="11.5" r="1.3" fill="currentColor"></circle>
    </svg>`,
    robotics: `<svg class="dot-icon" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="2" r="1.3" fill="#ff2e2e"></circle>
      <circle cx="4.5" cy="6.5" r="1.6" fill="currentColor"></circle>
      <circle cx="11.5" cy="6.5" r="1.6" fill="currentColor"></circle>
      <circle cx="4" cy="11.5" r="1.2" fill="currentColor"></circle>
      <circle cx="8" cy="11.5" r="1.2" fill="currentColor"></circle>
      <circle cx="12" cy="11.5" r="1.2" fill="currentColor"></circle>
    </svg>`,
    iot: `<svg class="dot-icon" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="2" fill="#ff2e2e"></circle>
      <circle cx="8" cy="3" r="1.2" fill="currentColor"></circle>
      <circle cx="13" cy="8" r="1.2" fill="currentColor"></circle>
      <circle cx="8" cy="13" r="1.2" fill="currentColor"></circle>
      <circle cx="3" cy="8" r="1.2" fill="currentColor"></circle>
      <circle cx="4.5" cy="4.5" r="1" fill="currentColor"></circle>
      <circle cx="11.5" cy="4.5" r="1" fill="currentColor"></circle>
    </svg>`
  };

  // DOM Elements
  const compassCanvas = document.getElementById("compass-canvas");
  const compassStage = document.getElementById("compass-stage");
  const compassStatus = document.getElementById("compass-status");
  const symbolButtons = document.querySelectorAll("[data-symbol]");

  const revealSection = document.getElementById("next-event-section");
  const filterStatusText = document.getElementById("filter-status-text");
  const filterResetBtn = document.getElementById("filter-reset-btn");

  const productCard = document.getElementById("product-card");
  const revealCategoryChip = document.getElementById("reveal-category-chip");
  const revealSerial = document.getElementById("reveal-serial");
  const revealEventTitle = document.getElementById("reveal-event-title");
  const revealEventDesc = document.getElementById("reveal-event-desc");
  const revealEventDate = document.getElementById("reveal-event-date");
  const revealEventTime = document.getElementById("reveal-event-time");
  const revealEventVenue = document.getElementById("reveal-event-venue");
  const revealSaveBtn = document.getElementById("reveal-save-btn");

  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMins = document.getElementById("cd-mins");
  const cdSecs = document.getElementById("cd-secs");
  const queueList = document.getElementById("filtered-queue-list");

  let activeCategory = "all";
  let activeEvent = data.events[0];

  // 1. Initialize Signature Dot Compass
  const compass = window.createDotCompass({
    canvas: compassCanvas,
    stage: compassStage,
    onSelectSymbol: selectSymbol
  });

  symbolButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectSymbol(btn.dataset.symbol);
    });
  });

  if (filterResetBtn) {
    filterResetBtn.addEventListener("click", () => selectSymbol("all"));
  }

  function selectSymbol(symbol) {
    activeCategory = symbol;
    if (compass) compass.setShape(symbol);

    // Update symbol buttons state
    symbolButtons.forEach((btn) => {
      const isSelected = btn.dataset.symbol === symbol;
      btn.setAttribute("aria-pressed", String(isSelected));
    });

    // Update compass readout
    if (compassStatus) {
      if (symbol === "all") {
        compassStatus.textContent = "Mode: Compass · All 12 Events";
      } else {
        const lineName = data.lines[symbol]?.name || symbol;
        compassStatus.textContent = `Mode: ${lineName} · Filtered`;
      }
    }

    renderFilteredReveal();
  }

  // 2. Render Section 2 Next Event Product Reveal & Filtered Queue
  function getFilteredEvents() {
    const nowMs = Date.now();
    const matching = activeCategory === "all"
      ? data.events
      : data.events.filter((evt) => evt.category === activeCategory);

    // Prefer upcoming events in chronological order
    const upcoming = matching.filter((evt) => new Date(evt.dateISO).getTime() > nowMs);
    return upcoming.length ? upcoming : matching;
  }

  function renderFilteredReveal() {
    const filtered = getFilteredEvents();
    if (!filtered.length) return;

    // Pick the next chronological matching event unless the user picked one inside this filter
    if (!filtered.some((evt) => evt.id === activeEvent?.id)) {
      activeEvent = filtered[0];
    } else if (activeCategory !== "all" && activeEvent.category !== activeCategory) {
      activeEvent = filtered[0];
    }

    // Always default to the very next matching event when filter changes
    activeEvent = filtered[0];
    updateProductCard(activeEvent);
    renderQueueStrip(filtered);

    if (filterStatusText) {
      if (activeCategory === "all") {
        filterStatusText.textContent = `Showing all ${filtered.length} upcoming events`;
      } else {
        const catName = data.lines[activeCategory]?.name || activeCategory;
        filterStatusText.textContent = `Filtered by ${catName} · ${filtered.length} matching events`;
      }
    }
    if (filterResetBtn) {
      filterResetBtn.hidden = activeCategory === "all";
    }
  }

  function updateProductCard(evt) {
    activeEvent = evt;
    const lineInfo = data.lines[evt.category];

    if (revealCategoryChip) {
      revealCategoryChip.innerHTML = `${CATEGORY_DOT_ICONS[evt.category] || ""}<span>${lineInfo.name}</span>`;
    }
    if (revealSerial) {
      revealSerial.textContent = `Unit // ${evt.stationCode}`;
    }
    if (revealEventTitle) {
      revealEventTitle.textContent = evt.title;
    }
    if (revealEventDesc) {
      revealEventDesc.textContent = evt.description;
    }
    if (revealEventDate) revealEventDate.textContent = evt.dateLabel;
    if (revealEventTime) revealEventTime.textContent = evt.timeLabel;
    if (revealEventVenue) revealEventVenue.textContent = evt.venue;

    syncSaveButton(evt.id);
    updateCountdown();

    // Update queue pill active highlight
    document.querySelectorAll(".queue-pill").forEach((pill) => {
      pill.setAttribute("aria-pressed", String(pill.dataset.eventId === evt.id));
    });
  }

  function renderQueueStrip(events) {
    if (!queueList) return;
    queueList.innerHTML = "";

    // Show up to 3 next matching events in the quick reveal selector
    events.slice(0, 3).forEach((evt) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "queue-pill";
      btn.dataset.eventId = evt.id;
      btn.setAttribute("aria-pressed", String(evt.id === activeEvent.id));
      btn.innerHTML = `
        <span class="queue-pill__name">${evt.title}</span>
        <span class="queue-pill__date">${evt.shortDate} · ${evt.startTime}</span>
      `;
      btn.addEventListener("click", () => updateProductCard(evt));
      li.appendChild(btn);
      queueList.appendChild(li);
    });
  }

  // 3. Live Countdown Ticker
  function updateCountdown() {
    if (!activeEvent) return;
    const diffMs = new Date(activeEvent.dateISO).getTime() - Date.now();
    const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

    if (diffMs <= 0) {
      cdDays.textContent = "00";
      cdHours.textContent = "00";
      cdMins.textContent = "00";
      cdSecs.textContent = "00";
      return;
    }

    const totalSec = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    cdDays.textContent = pad(days);
    cdHours.textContent = pad(hours);
    cdMins.textContent = pad(mins);
    cdSecs.textContent = pad(secs);
  }

  setInterval(updateCountdown, 1000);

  // 4. Save Event + Light-Pattern Flash
  function getSavedIds() {
    try {
      return JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function syncSaveButton(eventId) {
    if (!revealSaveBtn) return;
    const isSaved = getSavedIds().includes(eventId);
    revealSaveBtn.setAttribute("aria-pressed", String(isSaved));
    revealSaveBtn.textContent = isSaved ? "Saved to Shortlist" : "Save Event";
  }

  if (revealSaveBtn) {
    revealSaveBtn.addEventListener("click", () => {
      if (!activeEvent) return;
      const saved = getSavedIds();
      const exists = saved.includes(activeEvent.id);
      const updated = exists
        ? saved.filter((id) => id !== activeEvent.id)
        : [...saved, activeEvent.id];

      localStorage.setItem(SAVED_KEY, JSON.stringify(updated));
      syncSaveButton(activeEvent.id);

      // Trigger light-pattern flash when an event is saved
      if (!exists && productCard && !reducedMotion) {
        productCard.classList.remove("is-flashing");
        void productCard.offsetWidth; // Restart CSS keyframe cleanly
        productCard.classList.add("is-flashing");
      }
    });
  }

  // 5. Dot-Assembly & Block Reveal on Scroll Entry
  const revealTargets = document.querySelectorAll("[data-dot-reveal], [data-reveal-block]");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach((el) => el.classList.add("is-revealed"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealTargets.forEach((el) => observer.observe(el));
  }

  // 5b. Expandable About Guide Modules (Keyboard & Touch Friendly)
  const guideTriggers = document.querySelectorAll(".guide-module__trigger");
  guideTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const moduleEl = trigger.closest(".guide-module");
      const panelId = trigger.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!moduleEl || !panel) return;

      const isExpanded = trigger.getAttribute("aria-expanded") === "true";
      const nextExpanded = !isExpanded;

      trigger.setAttribute("aria-expanded", String(nextExpanded));
      moduleEl.dataset.open = String(nextExpanded);
      panel.hidden = !nextExpanded;
    });
  });

  // 6. Smooth Scroll-Linked Transition for Section 2 (Zero Scroll Hijacking)
  if (revealSection && !reducedMotion) {
    let ticking = false;

    const updateScrollReveal = () => {
      const rect = revealSection.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Progress reaches 1 once the section top passes the middle of the viewport
      const raw = (vh - rect.top) / (vh * 0.65);
      const clamped = Math.max(0, Math.min(1, raw));
      revealSection.style.setProperty("--reveal-progress", clamped.toFixed(3));
      ticking = false;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          requestAnimationFrame(updateScrollReveal);
          ticking = true;
        }
      },
      { passive: true }
    );
    updateScrollReveal();
  }

  // Initial render
  selectSymbol("all");
})();
