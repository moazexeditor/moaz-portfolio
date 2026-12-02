/* =========================================================
   Gold custom cursor (desktop / mouse only)
   - small amber dot follows the mouse exactly
   - gold ring follows with a soft delay
   - changes shape by what's under it, using data-cursor="play | drag | close"
     links & buttons get a "hover" state automatically
   ========================================================= */
(function () {
  const root = document.getElementById("cursor");
  if (!root) return;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!finePointer) { root.remove(); return; }           // phones / tablets: keep the normal touch behaviour

  document.documentElement.classList.add("has-cursor");
  const ring = root.querySelector(".cursor-ring");
  const dot = root.querySelector(".cursor-dot");
  const label = root.querySelector(".cursor-label");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FOLLOW = reducedMotion ? 1 : 0.18;                 // ring delay (1 = no delay)

  const LABELS = {
    play: `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M7 4.5v15l12-7.5z"/></svg>PLAY`,
    drag: "DRAG",
    close: "CLOSE"
  };

  let mx = -100, my = -100, rx = -100, ry = -100;
  let mode = "", seen = false, dirty = false;

  /* which state fits the element under the mouse */
  function modeFor(el) {
    if (!el || el.nodeType !== 1) return "";
    if (el.tagName === "IFRAME") return "hidden";          // YouTube player draws its own cursor
    if (el.id === "modal") return "close";
    const tagged = el.closest("[data-cursor]");
    if (tagged) return tagged.dataset.cursor;
    if (el.closest("a, button, .chip, [role='button']")) return "hover";
    return "";
  }

  function setMode(m) {
    if (m === mode) return;
    mode = m;
    root.classList.remove("is-play", "is-drag", "is-close", "is-hover", "is-hidden");
    if (m) root.classList.add("is-" + m);
    label.innerHTML = LABELS[m] || "";
  }

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    mx = e.clientX; my = e.clientY;
    if (!seen) { seen = true; rx = mx; ry = my; root.classList.add("is-ready"); }
  }, { passive: true });

  addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") setMode(modeFor(e.target)); }, { passive: true });

  // while scrolling (mouse still), the element under the cursor changes → re-check
  addEventListener("scroll", () => (dirty = true), { passive: true });

  addEventListener("pointerdown", () => root.classList.add("is-down"));
  addEventListener("pointerup", () => root.classList.remove("is-down"));

  // hide when the mouse leaves the window or goes into the YouTube player
  document.documentElement.addEventListener("mouseleave", () => root.classList.add("is-out"));
  document.documentElement.addEventListener("mouseenter", () => root.classList.remove("is-out"));
  addEventListener("blur", () => root.classList.add("is-out"));
  addEventListener("focus", () => root.classList.remove("is-out"));

  function loop() {
    rx += (mx - rx) * FOLLOW;
    ry += (my - ry) * FOLLOW;
    dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    if (dirty && seen) { dirty = false; setMode(modeFor(document.elementFromPoint(mx, my))); }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
