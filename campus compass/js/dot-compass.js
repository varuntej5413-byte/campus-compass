/**
 * Campus Compass — Glowing Dot Compass (Signature Canvas Element)
 * -----------------------------------------------------------------
 * Renders ~100 glowing dots that:
 * 1. Follow cursor or touch smoothly (rotating the compass needle in "all" mode)
 * 2. Morph into 5 distinct symbols: Compass (all), AI, Web Development, Robotics, IoT
 * 3. Filter events when a symbol is chosen
 * 4. Respect prefers-reduced-motion
 */

window.createDotCompass = function createDotCompass(options) {
  const canvas = options.canvas;
  const stage = options.stage;
  const onSelectSymbol = options.onSelectSymbol;
  if (!canvas || !stage) return null;

  const ctx = canvas.getContext("2d");
  const SIZE = 360;
  const CENTER = SIZE / 2;
  const DOT_COUNT = 104;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let currentShape = "all";
  let pointerX = 0;       // Normalized -1..1
  let pointerY = 0;       // Normalized -1..1
  let pointerActive = false;
  let needleAngle = -Math.PI / 2; // Default North
  let targetAngle = -Math.PI / 2;

  // Build dot pool
  const dots = Array.from({ length: DOT_COUNT }, (_, i) => {
    const angle = (i / DOT_COUNT) * Math.PI * 2;
    return {
      x: CENTER + Math.cos(angle) * 110,
      y: CENTER + Math.sin(angle) * 110,
      tx: CENTER,
      ty: CENTER,
      r: 3,
      tr: 3,
      accent: false
    };
  });

  // Setup crisp HiDPI canvas scaling
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  /* ----------------------------------------------------------------------
     Symbol Point Generators (104 points per symbol)
     ---------------------------------------------------------------------- */
  function getShapePoints(shape) {
    const pts = [];

    if (shape === "all") {
      // Outer compass ring (48 dots)
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const isCardinal = i % 12 === 0;
        pts.push({
          x: CENTER + Math.cos(a) * 132,
          y: CENTER + Math.sin(a) * 132,
          r: isCardinal ? 4.2 : 2.3,
          accent: i === 36 // Top North tick
        });
      }
      // Inner compass ticks (16 dots)
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        pts.push({
          x: CENTER + Math.cos(a) * 76,
          y: CENTER + Math.sin(a) * 76,
          r: 1.8,
          accent: false
        });
      }
      // Rotating compass needle (40 dots) — rotated dynamically around CENTER
      for (let i = 0; i < 40; i++) {
        const t = (i / 39) * 2 - 1; // -1 (tail) to +1 (North tip)
        const dist = t * 102;
        const spread = (1 - Math.abs(t)) * 14;
        const side = i % 2 === 0 ? 1 : -1;
        const localX = dist;
        const localY = Math.abs(t) > 0.85 ? 0 : side * spread * 0.45;
        const cos = Math.cos(needleAngle);
        const sin = Math.sin(needleAngle);
        pts.push({
          x: CENTER + localX * cos - localY * sin,
          y: CENTER + localX * sin + localY * cos,
          r: t > 0.65 ? 4 : 2.9,
          accent: t > 0.15
        });
      }
      return pts;
    }

    if (shape === "ai") {
      // Central 4-point neural star + 6 satellite nodes + spokes
      // 18 dots for bright core diamond
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const starR = 26 + 18 * Math.pow(Math.abs(Math.cos(a * 2)), 2);
        pts.push({
          x: CENTER + Math.cos(a) * starR,
          y: CENTER + Math.sin(a) * starR,
          r: 3.4,
          accent: i % 3 === 0
        });
      }
      // 6 outer neural nodes (8 dots per node cluster = 48)
      for (let n = 0; n < 6; n++) {
        const baseA = (n / 6) * Math.PI * 2 - Math.PI / 2;
        const cx = CENTER + Math.cos(baseA) * 112;
        const cy = CENTER + Math.sin(baseA) * 112;
        for (let k = 0; k < 8; k++) {
          const ka = (k / 8) * Math.PI * 2;
          const rad = k === 0 ? 0 : 13;
          pts.push({
            x: cx + Math.cos(ka) * rad,
            y: cy + Math.sin(ka) * rad,
            r: k === 0 ? 4.4 : 2.5,
            accent: n === 0 && k < 3
          });
        }
      }
      // 38 spoke dots connecting core to outer nodes
      for (let i = 0; i < 38; i++) {
        const n = i % 6;
        const step = Math.floor(i / 6) + 1;
        const a = (n / 6) * Math.PI * 2 - Math.PI / 2;
        const d = 48 + step * 9;
        pts.push({
          x: CENTER + Math.cos(a) * d,
          y: CENTER + Math.sin(a) * d,
          r: 2.1,
          accent: false
        });
      }
      return pts;
    }

    if (shape === "web") {
      // Code brackets < / > inside a subtle rounded grid frame
      const addLine = (x1, y1, x2, y2, count, accent = false, r = 3.6) => {
        for (let i = 0; i < count; i++) {
          const t = count === 1 ? 0.5 : i / (count - 1);
          pts.push({
            x: x1 + (x2 - x1) * t,
            y: y1 + (y2 - y1) * t,
            r,
            accent
          });
        }
      };

      // Left chevron "<" (24 dots)
      addLine(125, 115, 72, 180, 12, false, 3.8);
      addLine(72, 180, 125, 245, 12, false, 3.8);

      // Center slash "/" in signal red (20 dots)
      addLine(204, 102, 156, 258, 20, true, 4.0);

      // Right chevron ">" (24 dots)
      addLine(235, 115, 288, 180, 12, false, 3.8);
      addLine(288, 180, 235, 245, 12, false, 3.8);

      // Outer rounded square perimeter (36 dots)
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        const max = Math.max(Math.abs(cos), Math.abs(sin));
        pts.push({
          x: CENTER + (cos / max) * 134,
          y: CENTER + (sin / max) * 134,
          r: 2.1,
          accent: false
        });
      }
      return pts;
    }

    if (shape === "robotics") {
      // Stylized robot head with twin circular sensor eyes and antenna
      // Antenna stem + glowing beacon (12 dots)
      for (let i = 0; i < 12; i++) {
        pts.push({
          x: CENTER,
          y: 44 + i * 5.2,
          r: i < 3 ? 4.4 : 2.6,
          accent: i < 4
        });
      }
      // Head frame (44 dots)
      for (let i = 0; i < 44; i++) {
        const a = (i / 44) * Math.PI * 2;
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        const max = Math.max(Math.abs(cos), Math.abs(sin));
        pts.push({
          x: CENTER + (cos / max) * 110,
          y: CENTER + 18 + (sin / max) * 86,
          r: 2.8,
          accent: false
        });
      }
      // Left eye ring + pupil (16 dots)
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const rad = i < 4 ? 5 : 22;
        pts.push({
          x: CENTER - 46 + Math.cos(a) * rad,
          y: CENTER + 6 + Math.sin(a) * rad,
          r: i < 4 ? 3.8 : 3.0,
          accent: i < 4
        });
      }
      // Right eye ring + pupil (16 dots)
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const rad = i < 4 ? 5 : 22;
        pts.push({
          x: CENTER + 46 + Math.cos(a) * rad,
          y: CENTER + 6 + Math.sin(a) * rad,
          r: i < 4 ? 3.8 : 3.0,
          accent: i < 4
        });
      }
      // Mouth grille bar (16 dots)
      for (let i = 0; i < 16; i++) {
        const col = i % 8;
        const row = Math.floor(i / 8);
        pts.push({
          x: CENTER - 49 + col * 14,
          y: CENTER + 56 + row * 12,
          r: 2.6,
          accent: false
        });
      }
      return pts;
    }

    // "iot" — Central hardware hub emitting concentric signal waves
    // Central hub cluster (16 dots)
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const rad = i < 4 ? 6 : 20;
      pts.push({
        x: CENTER + Math.cos(a) * rad,
        y: CENTER + Math.sin(a) * rad,
        r: i < 4 ? 4.3 : 3.1,
        accent: true
      });
    }
    // Three concentric wireless wave rings (broken arcs left/right & top/bottom)
    const arcs = [
      { rad: 54, count: 22 },
      { rad: 90, count: 30 },
      { rad: 126, count: 36 }
    ];
    arcs.forEach((arc) => {
      for (let i = 0; i < arc.count; i++) {
        const a = (i / arc.count) * Math.PI * 2;
        const isGap = Math.abs(Math.sin(a)) < 0.22; // Crisp broadcast gaps on left/right
        pts.push({
          x: CENTER + Math.cos(a) * arc.rad,
          y: CENTER + Math.sin(a) * arc.rad,
          r: isGap ? 1.3 : 3.3,
          accent: false
        });
      }
    });
    return pts;
  }

  function setShape(shape) {
    currentShape = shape;
    applyTargetPoints();
    if (reducedMotion) {
      dots.forEach((d) => {
        d.x = d.tx;
        d.y = d.ty;
        d.r = d.tr;
      });
      drawFrame();
    }
  }

  function applyTargetPoints() {
    const pts = getShapePoints(currentShape);
    for (let i = 0; i < DOT_COUNT; i++) {
      const p = pts[i % pts.length];
      dots[i].tx = p.x;
      dots[i].ty = p.y;
      dots[i].tr = p.r;
      dots[i].accent = p.accent;
    }
  }

  // Pointer / Touch tracking
  function handlePointer(e) {
    const rect = stage.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;

    pointerX = Math.max(-1, Math.min(1, dx / (rect.width / 2)));
    pointerY = Math.max(-1, Math.min(1, dy / (rect.height / 2)));
    pointerActive = true;
    targetAngle = Math.atan2(dy, dx);
  }

  stage.addEventListener("pointermove", handlePointer);
  stage.addEventListener("pointerdown", handlePointer);
  stage.addEventListener("pointerleave", () => {
    pointerActive = false;
    pointerX = 0;
    pointerY = 0;
    targetAngle = -Math.PI / 2;
  });

  // Cycle symbol when clicking/tapping the compass canvas itself
  const ORDER = ["all", "ai", "web", "robotics", "iot"];
  stage.addEventListener("click", () => {
    const nextIdx = (ORDER.indexOf(currentShape) + 1) % ORDER.length;
    if (typeof onSelectSymbol === "function") {
      onSelectSymbol(ORDER[nextIdx]);
    } else {
      setShape(ORDER[nextIdx]);
    }
  });

  /* ----------------------------------------------------------------------
     Render Loop
     ---------------------------------------------------------------------- */
  function drawFrame() {
    ctx.clearRect(0, 0, SIZE, SIZE);

    // Subtle hairline crosshair behind dots
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(CENTER, 20);
    ctx.lineTo(CENTER, SIZE - 20);
    ctx.moveTo(20, CENTER);
    ctx.lineTo(SIZE - 20, CENTER);
    ctx.stroke();

    const offsetX = pointerActive ? pointerX * 10 : 0;
    const offsetY = pointerActive ? pointerY * 10 : 0;

    dots.forEach((d) => {
      const drawX = d.x + offsetX * (d.accent ? 1.25 : 0.75);
      const drawY = d.y + offsetY * (d.accent ? 1.25 : 0.75);

      ctx.beginPath();
      ctx.arc(drawX, drawY, d.r, 0, Math.PI * 2);

      if (d.accent) {
        ctx.fillStyle = "#ff2e2e";
        ctx.shadowColor = "rgba(255, 46, 46, 0.75)";
        ctx.shadowBlur = 10;
      } else {
        ctx.fillStyle = "rgba(245, 245, 247, 0.9)";
        ctx.shadowColor = "rgba(255, 255, 255, 0.35)";
        ctx.shadowBlur = 5;
      }
      ctx.fill();
      ctx.shadowBlur = 0;
    });
  }

  function animate() {
    // Smoothly rotate compass needle in "all" mode toward pointer angle
    if (currentShape === "all") {
      let diff = targetAngle - needleAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      needleAngle += diff * 0.12;
      applyTargetPoints();
    }

    // Spring-interpolate dots toward their targets
    dots.forEach((d) => {
      d.x += (d.tx - d.x) * 0.14;
      d.y += (d.ty - d.y) * 0.14;
      d.r += (d.tr - d.r) * 0.16;
    });

    drawFrame();
    requestAnimationFrame(animate);
  }

  setShape("all");
  if (!reducedMotion) {
    requestAnimationFrame(animate);
  } else {
    drawFrame();
  }

  return { setShape };
};
