// Lapisan motion bersama: reveal berurutan, progress scroll, magnetic button, spotlight kursor, parallax, transisi tema.
// Memakai atribut data-* dan properti translate/scale (bukan transform/class) supaya tidak bentrok dengan React dan animasi yang sudah ada.
export function initMotion(cfg = {}) {
  if (typeof window === "undefined" || window.__motionOn) return;
  window.__motionOn = true;
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (reduce) { root.dataset.motion = "off"; return; }
  root.dataset.motion = "on";

  // progress scroll
  const bar = document.createElement("div"); bar.className = "m-progress"; bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${h > 0 ? Math.min(1, y / h) : 0})`;
      root.style.setProperty("--sy", String(Math.min(y, 1600)));
      root.dataset.scrolled = y > 12 ? "1" : "0";
      ticking = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // reveal berurutan
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.dataset.m = "in"; io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  const sel = (cfg.reveal || []).join(",");
  const tag = () => {
    if (!sel) return;
    document.querySelectorAll(sel).forEach((el) => {
      if (el.dataset.m) return;
      const sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty("--md", Math.min(sib, 6) * 0.07 + "s");
      el.dataset.m = "";
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92) requestAnimationFrame(() => { el.dataset.m = "in"; });
      else io.observe(el);
    });
  };
  tag();
  let mt = 0;
  new MutationObserver(() => { clearTimeout(mt); mt = setTimeout(tag, 60); }).observe(document.body, { childList: true, subtree: true });

  // transisi tema yang halus
  new MutationObserver(() => {
    root.classList.add("m-theming");
    clearTimeout(window.__mth); window.__mth = setTimeout(() => root.classList.remove("m-theming"), 450);
  }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });

  if (!fine) return;
  // spotlight kursor
  const spot = document.createElement("div"); spot.className = "m-spot"; spot.setAttribute("aria-hidden", "true");
  document.body.appendChild(spot);
  let sx = -999, sy = -999, raf = 0;
  window.addEventListener("pointermove", (e) => {
    sx = e.clientX; sy = e.clientY;
    if (!raf) raf = requestAnimationFrame(() => { spot.style.transform = `translate(${sx - 260}px, ${sy - 260}px)`; spot.style.opacity = "1"; raf = 0; });
  }, { passive: true });
  document.addEventListener("pointerleave", () => { spot.style.opacity = "0"; });

  // magnetic button
  const mag = (cfg.magnet || []).join(",");
  if (mag) {
    document.addEventListener("pointermove", (e) => {
      const el = e.target.closest && e.target.closest(mag);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      el.style.translate = `${(dx * 8).toFixed(1)}px ${(dy * 6 - 1).toFixed(1)}px`;
    }, { passive: true });
    document.addEventListener("pointerout", (e) => {
      const el = e.target.closest && e.target.closest(mag);
      if (el && !el.contains(e.relatedTarget)) el.style.translate = "";
    }, { passive: true });
  }
}
