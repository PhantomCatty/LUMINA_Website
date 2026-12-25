/* ==========================================================================
   Subtle Celestial Pinpoint Starfield & Luciarion Twin-Orbit Hairlines
   Throttled to ~20fps & paused while obscured by Hero or hidden tab
   ========================================================================== */
(() => {
  const canvas = document.getElementById('celestial-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0;
  let h = 0;
  let stars = [];
  let angle = 0;
  let lastDraw = 0;
  const FRAME_INTERVAL = 50; // ~20fps is visually identical for slow drift and saves GPU

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(90, Math.max(40, Math.floor((w * h) / 22000)));
    stars = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: i % 11 === 0 ? 1.4 : (i % 4 === 0 ? 0.95 : 0.65),
      phase: Math.random() * Math.PI * 2,
      speed: 0.003 + Math.random() * 0.006,
      gold: i % 8 === 0
    }));
    draw(0);
  }

  function draw(ts) {
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.82;
    const cy = h * 0.32;
    const rOuter = Math.min(w, h) * 0.42;
    const rInner = rOuter * 0.66;

    ctx.save();
    ctx.strokeStyle = 'rgba(241, 243, 248, 0.055)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([2, 8]);
    ctx.beginPath();
    ctx.arc(cx, cy, rInner, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const p1x = cx + Math.cos(angle) * rOuter;
    const p1y = cy + Math.sin(angle) * rOuter;
    const p2x = cx + Math.cos(-angle * 1.4 + 1.2) * rInner;
    const p2y = cy + Math.sin(-angle * 1.4 + 1.2) * rInner;

    ctx.fillStyle = 'rgba(230, 188, 92, 0.65)';
    ctx.beginPath();
    ctx.arc(p1x, p1y, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(149, 123, 255, 0.65)';
    ctx.beginPath();
    ctx.arc(p2x, p2y, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    for (const s of stars) {
      const a = reducedMotion ? 0.55 : 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase + ts * s.speed * 0.14));
      ctx.fillStyle = s.gold
        ? `rgba(230, 188, 92, ${a.toFixed(2)})`
        : `rgba(220, 228, 255, ${(a * 0.82).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function tick(ts) {
    requestAnimationFrame(tick);
    if (document.hidden) return;
    // Skip painting while Hero completely covers the viewport (prevents competing with hero video)
    if (window.scrollY < window.innerHeight * 0.65) return;
    if (ts - lastDraw < FRAME_INTERVAL) return;
    lastDraw = ts;
    angle += 0.0022;
    draw(ts);
  }

  window.addEventListener('resize', resize);
  resize();
  if (!reducedMotion) {
    requestAnimationFrame(tick);
  }
})();
