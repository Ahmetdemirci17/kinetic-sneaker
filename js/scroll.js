/* ==========================================================================
   KINETIC — Apple-Grade Scroll-Scrubbed Choreography Engine (Site-Wide)
   Drives sticky cinema beats, hero parallax, engineering auto-stepping,
   bento/lineup/store/finale parallax, progress hairline, and counters.
   ========================================================================== */

import { store } from "./store.js";

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

let manualLayerLockUntil = 0;

export function lockManualLayerSelection() {
  manualLayerLockUntil = performance.now() + 6000;
}

export function initScrollChoreography() {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const root = document.documentElement;
  const hero = document.getElementById("overview");
  const cinemaTrack = document.getElementById("cinema-track");
  const engineeringSec = document.getElementById("engineering");
  const cinemaBeats = Array.from(document.querySelectorAll(".cinema-beat"));
  const cinemaDots = Array.from(document.querySelectorAll(".cinema-rail-dot"));

  function updateScroll() {
    const scrollY = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    root.style.setProperty("--scroll-progress", clamp(scrollY / maxScroll, 0, 1).toFixed(4));

    if (prefersReduced) return;

    const vh = window.innerHeight || 900;

    // 1. Hero subtle parallax & scale
    if (hero) {
      const heroRect = hero.getBoundingClientRect();
      const heroP = clamp(-heroRect.top / Math.max(1, heroRect.height * 0.85), 0, 1);
      hero.style.setProperty("--hero-p", heroP.toFixed(4));
    }

    // 2. Sticky Cinema 260vh Scroll-Scrubbed Beats
    if (cinemaTrack) {
      const rect = cinemaTrack.getBoundingClientRect();
      const scrollable = Math.max(1, cinemaTrack.offsetHeight - vh);
      const p = clamp(-rect.top / scrollable, 0, 1);
      cinemaTrack.style.setProperty("--cinema-p", p.toFixed(4));

      const badge1Opacity = clamp((p - 0.14) / 0.18, 0, 1) * clamp((0.88 - p) / 0.14, 0, 1);
      const badge2Opacity = clamp((p - 0.36) / 0.18, 0, 1) * clamp((0.94 - p) / 0.14, 0, 1);
      cinemaTrack.style.setProperty("--badge1-o", badge1Opacity.toFixed(3));
      cinemaTrack.style.setProperty("--badge2-o", badge2Opacity.toFixed(3));

      const activeBeat = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
      cinemaBeats.forEach((beat, idx) => beat.classList.toggle("active", idx === activeBeat));
      cinemaDots.forEach((dot, idx) => dot.classList.toggle("active", idx === activeBeat));
    }

    // 3. Engineering section scroll-linked automatic layer stepping
    if (engineeringSec && performance.now() > manualLayerLockUntil) {
      const er = engineeringSec.getBoundingClientRect();
      if (er.top < vh * 0.55 && er.bottom > vh * 0.35) {
        const ep = clamp((vh * 0.55 - er.top) / Math.max(1, er.height * 0.65), 0, 1);
        const autoLayer = ep < 0.33 ? "upper" : ep < 0.66 ? "plate" : "outsole";
        if (store.state.activeLayer !== autoLayer) {
          store.setActiveLayer(autoLayer);
        }
      }
    }

    // 4. Site-wide scroll parallax (Anatomy, Bento tiles, Lineup cards, Stores, Finale)
    document.querySelectorAll("[data-parallax]").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -120 || r.top > vh + 120) return;
      const p = clamp((vh - r.top) / (vh + r.height), 0, 1);
      el.style.setProperty("--parallax-p", p.toFixed(4));
    });
  }

  let ticking = false;
  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(() => {
        updateScroll();
        ticking = false;
      });
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  updateScroll();

  // 5. Animated Telemetry Number Counters
  const counters = Array.from(document.querySelectorAll("[data-count-to]"));
  if (counters.length > 0 && "IntersectionObserver" in window && !prefersReduced) {
    const counterObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = Number(el.dataset.countTo);
          const suffix = el.dataset.countSuffix || "";
          const duration = 900;
          const start = performance.now();

          function tick(now) {
            const elapsed = clamp((now - start) / duration, 0, 1);
            const eased = 1 - Math.pow(1 - elapsed, 3);
            const current = Math.round(target * eased);
            el.textContent = `${current}${suffix}`;
            if (elapsed < 1) {
              requestAnimationFrame(tick);
            } else {
              el.textContent = `${target}${suffix}`;
            }
          }

          requestAnimationFrame(tick);
          obs.unobserve(el);
        });
      },
      { threshold: 0.35 }
    );
    counters.forEach((el) => counterObs.observe(el));
  }
}
