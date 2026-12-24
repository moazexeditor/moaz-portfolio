/* ============ Helpers ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const thumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const workKey = (w) => w.id || w.drive || w.file;                                   // YouTube id or Google Drive file id
const workThumb = (w) => w.cover || (w.drive ? `https://drive.google.com/thumbnail?id=${w.drive}&sz=w800` : thumb(w.id));
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const hasGsap = !!window.gsap;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (hasGsap) gsap.registerPlugin(ScrollTrigger);

/* ============ Smooth scroll ============ */
let lenis = null;
if (window.Lenis && hasGsap && !reduced) {
  lenis = new Lenis({ lerp: 0.09 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollToEl = (sel) => (lenis ? lenis.scrollTo(sel) : $(sel).scrollIntoView({ behavior: "smooth" }));
$$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
  const id = a.getAttribute("href");
  if (id.length > 1) { e.preventDefault(); scrollToEl(id); }
}));

/* ============ Content ============ */
const wa = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(SITE.whatsappText)}`;
$$(".js-wa").forEach((a) => { a.href = wa; a.target = "_blank"; a.rel = "noopener"; });
$("#heroPhoto").src = SITE.photo;
$("#mailLink").href = $("#soMail").href = $("#cvMail").href = `mailto:${SITE.email}`;
$("#cvMail").textContent = SITE.email;
$("#igLink").href = $("#soIg").href = `https://www.instagram.com/${SITE.instagram}/`;
$("#year").textContent = new Date().getFullYear();

$("#aboutText").textContent = ABOUT.text;
$("#eduTitle").textContent = ABOUT.education;
$("#eduSchool").textContent = ABOUT.school;
$("#tools").innerHTML = TOOLS.map((t) =>
  `<div class="tool reveal" title="${t.name}"><i class="ic">${ICONS[t.icon] || ""}</i><span>${t.name}</span></div>`).join("");

$("#cvRole").textContent = CV.role;
$("#cvDate").textContent = CV.date;
$("#cvPlace").textContent = CV.place;
$("#cvList").innerHTML = CV.bullets.map((b) => `<li>${b}</li>`).join("");
$("#cvEdu").textContent = ABOUT.education;
$("#cvSchool").textContent = ABOUT.school;
$("#skills").innerHTML = CV.skills.map((s) => `<span>${s}</span>`).join("");
$("#printCv").addEventListener("click", () => print());

/* ============ Hanging card ============ */
window.lanyard = new Lanyard($(".hero"), $("#badge"), $("#strap"), {
  text: `@${SITE.instagram}  ·  ${SITE.strapText}  ·  `
});

/* =========================================================
   WORK — deal every video card from a deck that follows you
   ========================================================= */
const catName = (k) => (CATEGORIES.find((c) => c.key === k) || {}).name || k;
let currentCat = "all";
let cards = [];          // { el, inner, slot, p, target, intro, r, i }
let triggers = [];

function renderFilters() {
  const chip = (k, label, n) => `<button class="chip ${currentCat === k ? "active" : ""}" data-cat="${k}">${label}<small>${n}</small></button>`;
  $("#filters").innerHTML = chip("all", "All", WORKS.length) +
    CATEGORIES.map((c) => chip(c.key, c.name, WORKS.filter((w) => w.cat === c.key).length)).join("");
}
$("#filters").addEventListener("click", (e) => {
  const b = e.target.closest(".chip");
  if (!b || b.dataset.cat === currentCat) return;
  currentCat = b.dataset.cat;
  $$("#filters .chip").forEach((c) => c.classList.toggle("active", c === b));
  buildGrid(true);
});

function buildGrid(fromFilter) {
  const list = currentCat === "all" ? WORKS : WORKS.filter((w) => w.cat === currentCat);
  $("#grid").innerHTML = list.map((w, i) => `
    <div class="wslot">
      <div class="wcard" style="--d:-${(i * 0.83 % 5).toFixed(2)}s" data-id="${workKey(w)}" data-wide="${w.wide ? 1 : 0}" role="button" tabindex="0" aria-label="${w.title}">
        <div class="tcard"><div class="tcard-inner">
          <div class="face front"><div class="wc-win">
            <img src="${workThumb(w)}" alt="" loading="lazy" referrerpolicy="no-referrer" />
            <span class="wc-play"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>
            <span class="wc-info"><b>${w.title}</b><small>${catName(w.cat)}</small></span>
          </div></div>
          <div class="face back"><span class="mono">MG</span></div>
        </div></div>
      </div>
    </div>`).join("");

  triggers.forEach((t) => t.kill());
  triggers = [];
  cards = $$("#grid .wslot").map((slot, i) => ({
    slot, el: $(".wcard", slot), inner: $(".tcard-inner", slot),
    p: 0, target: 0, intro: fromFilter ? 0 : 1, r: (Math.random() - 0.5) * 24, i
  }));

  if (!hasGsap || reduced) { cards.forEach((c) => { c.p = c.target = 1; c.el.classList.add("dealt"); }); paint(true); return; }

  // column index → right-hand cards are dealt a little later
  const tops = cards.map((c) => c.slot.offsetTop);
  cards.forEach((c, i) => {
    let col = 0; for (let j = i - 1; j >= 0 && tops[j] === tops[i]; j--) col++;
    const delay = col * 70;
    triggers.push(ScrollTrigger.create({
      trigger: c.slot,
      start: `top+=${delay} bottom`,
      end: `top+=${delay} 35%`,
      // once a card is dealt it stays dealt (no re-stacking when scrolling back up)
      onUpdate: (s) => (c.target = Math.max(c.target, s.progress)),
      onRefresh: (s) => (c.target = Math.max(c.target, s.progress))
    }));
    if (fromFilter) gsap.to(c, { intro: 1, duration: 1.1, ease: "power2.out", delay: 0.05 + i * 0.06 });
  });
  ScrollTrigger.refresh();
}

/* move every card between the deck and its slot */
const DECK_SCALE = 0.42;   // size of the floating deck (0–1)
const DEAL_SPEED = 0.78;   // base speed of one card (progress per second) when scrolling slowly
const DEAL_GAP = 0.45;     // next card waits until the previous one is this far (0–1) → one by one
const SCROLL_BOOST = 2.6;  // faster scrolling deals up to (1 + this) × faster
let boost = 0;             // smoothed scroll-speed factor (0 … SCROLL_BOOST)
const ARC = 60;            // height of the flight arc in px
const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);   // smooth start + soft landing
let lastPaint = performance.now();
function paint(force) {
  const a = $("#deckAnchor").getBoundingClientRect();
  const n = cards.length;
  const nowMs = performance.now();
  const dt = Math.min(0.1, (nowMs - lastPaint) / 1000);
  lastPaint = nowMs;
  const now = nowMs / 1000;

  // follow the mouse-wheel speed: ease in/out of the boost so speed changes feel smooth
  const v = lenis ? Math.abs(lenis.velocity || 0) : 0;
  const want = Math.min(SCROLL_BOOST, v / 6);
  boost += (want - boost) * (want > boost ? 0.12 : 0.04);   // speeds up quickly, calms down gently
  const speed = DEAL_SPEED * (1 + boost);
  const gap = Math.max(0.25, DEAL_GAP - boost * 0.07);       // cards also follow each other closer

  let prev = 1, rank = 0;
  for (const c of cards) {
    // sequential dealing: a card only moves once the previous one is well on its way
    const cap = prev >= 0.999 ? 1 : clamp01((prev - gap) / (1 - gap));
    const goal = Math.min(c.target, cap);
    if (force) c.p = goal;
    else c.p += Math.max(-speed * dt * 2, Math.min(speed * dt, goal - c.p));
    prev = c.p;
    const p = Math.min(c.p, c.intro);
    const s = c.slot.getBoundingClientRect();
    const move = smoother(clamp01(p / 0.7));
    const flip = smoother(clamp01((p - 0.5) / 0.5));
    const arc = Math.sin(move * Math.PI) * ARC;   // card lifts a little mid-flight
    // thick pile: every undealt card sits a bit lower/right than the one above it
    const inDeck = p < 0.001;
    const depth = inDeck ? Math.min(rank++, 18) : 0;
    const stack = (1 - move) * depth * 1.7;
    const dx = a.left + a.width / 2 - (s.left + s.width / 2);
    const dy = a.top - s.top;
    // idle float once the card is dealt (each card on its own rhythm)
    const idle = reduced ? 0 : flip;
    const fy = Math.sin(now * 1.1 + c.i * 0.9) * 7 * idle;
    const fr = Math.sin(now * 0.8 + c.i * 1.7) * 0.9 * idle;
    const x = dx * (1 - move) + stack;
    const y = dy * (1 - move) + stack + fy - arc;
    const sc = DECK_SCALE + (1 - DECK_SCALE) * move;
    const rot = c.r * 0.25 * (1 - move) + Math.sin(move * Math.PI) * c.r * 0.5 + fr;  // small tilt in the pile, swing in flight
    c.el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg) scale(${sc})`;
    c.inner.style.transform = `rotateY(${180 * (1 - flip)}deg)`;
    // dealt videos stay on top; the deck and flying cards pass underneath them
    c.el.style.zIndex = p >= 0.999 ? 100 : n - c.i;
    const dealt = p >= 0.999;
    if (dealt !== c.dealt) {
      c.dealt = dealt;
      c.el.classList.toggle("dealt", dealt);
      // gold cursor shows PLAY only on cards that are already face up
      if (dealt) c.el.dataset.cursor = "play"; else delete c.el.dataset.cursor;
    }
  }
}

/* 3D tilt that follows the mouse */
$("#grid").addEventListener("pointermove", (e) => {
  const card = e.target.closest(".wcard.dealt");
  if (!card || e.pointerType !== "mouse") return;
  const r = card.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
  const t = $(".tcard", card);
  t.style.transform = `perspective(900px) translateY(-10px) rotateX(${-py * 14}deg) rotateY(${px * 16}deg)`;
  t.style.setProperty("--gx", `${(px + 0.5) * 100}%`);
  t.style.setProperty("--gy", `${(py + 0.5) * 100}%`);
});
$("#grid").addEventListener("pointerout", (e) => {
  const card = e.target.closest(".wcard");
  if (card && !card.contains(e.relatedTarget)) $(".tcard", card).style.transform = "";
});

/* ============ Video modal ============ */
const modal = $("#modal");
function openVideo(card) {
  const id = card.dataset.id, wide = card.dataset.wide === "1";
  const work = [...FEATURED, ...WORKS].find((w) => workKey(w) === id) || {};
  const box = $("#modalBox");
  box.className = "modal-box" + (wide ? " wide" : "");

  if (work.file) {
    // local video file (assets/videos/...) — plays everywhere, even when index.html is opened directly
    box.innerHTML = `<video src="${work.file}" controls autoplay playsinline></video>`;
  } else if (work.drive) {
    // Google Drive video (file must be shared as "Anyone with the link")
    box.innerHTML = `<iframe src="https://drive.google.com/file/d/${work.drive}/preview" title="Video"
      allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`;
  } else if (/^https?:$/.test(location.protocol)) {
    const params = new URLSearchParams({ autoplay: 1, rel: 0, playsinline: 1, modestbranding: 1, origin: location.origin });
    box.innerHTML = `<iframe src="https://www.youtube.com/embed/${id}?${params}" title="YouTube video"
      referrerpolicy="strict-origin-when-cross-origin"
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  } else {
    // opened as a file: YouTube refuses to play inside the page (error 153)
    box.innerHTML = `<div class="modal-note">
      <img src="${thumb(id)}" alt="" />
      <p>To play videos inside the portfolio, open it with <b>Open Portfolio.bat</b>.</p>
    </div>`;
  }
  modal.classList.add("open");
  lenis && lenis.stop();
  document.body.style.overflow = "hidden";
}
$("#grid").addEventListener("click", (e) => { const c = e.target.closest(".wcard.dealt"); if (c) openVideo(c); });
$("#grid").addEventListener("keydown", (e) => { const c = e.target.closest(".wcard"); if (c && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openVideo(c); } });
function closeModal() {
  modal.classList.remove("open");
  $("#modalBox").innerHTML = "";
  lenis && lenis.start();
  document.body.style.overflow = "";
}
$("#modalClose").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

/* ============ Nav + floating WhatsApp ============ */
const nav = $("#nav"), fab = $(".fab");
addEventListener("scroll", () => {
  nav.classList.toggle("scrolled", scrollY > 40);
  fab.classList.toggle("show", scrollY > innerHeight * 0.7);
}, { passive: true });

/* =========================================================
   FEATURED — big cards: each comes up face down, grows and flips
   face up as you scroll; stays face up once revealed
   ========================================================= */
const featureVideos = [];   // only one card has its sound on at a time
function initFeature(f, index) {
  const root = document.createElement("div");
  root.className = "feature";
  root.innerHTML = `
    <p class="eyebrow f-eyebrow">${f.tag || ""}</p>
    <div class="fslot${f.wide ? " wide" : ""}">
      <div class="wcard fcard" data-id="${workKey(f)}" data-wide="${f.wide ? 1 : 0}" role="button" tabindex="0" aria-label="${f.title}">
        <div class="tcard"><div class="tcard-inner">
          <div class="face front"><div class="wc-win">
            <img class="f-img" src="${workThumb(f)}" alt="" referrerpolicy="no-referrer" />
            <span class="wc-play f-play"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>
            <span class="wc-info f-info"><b>${f.title}</b><small>${f.sub || ""}</small></span>
          </div></div>
          <div class="face back"><span class="mono">MG</span></div>
        </div></div>
      </div>
    </div>`;
  $("#features").appendChild(root);
  const fc = $(".fcard", root), slot = $(".fslot", root), inner = $(".tcard-inner", fc);
  bindFeature(fc);

  // own video file: autoplay muted + loop inside the card, with a sound button
  if (f.file) {
    const win = $(".wc-win", fc);
    const v = document.createElement("video");
    Object.assign(v, { src: f.file, muted: true, loop: true, playsInline: true, preload: index ? "none" : "auto" });
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    if (f.cover) v.poster = f.cover;
    v.className = "f-video";
    $(".f-img", fc).replaceWith(v);
    fc.classList.add("has-video");
    // the first card plays as soon as the page opens; the others load and play when you get near them
    let active = index === 0;
    const play = () => { if (active) v.play().catch(() => {}); };
    play();
    if (index) new IntersectionObserver(([e]) => {
      active = e.isIntersecting;
      if (active && !modal.classList.contains("open")) play(); else v.pause();
    }, { rootMargin: "300px 0px" }).observe(slot);

    const btn = document.createElement("button");
    btn.className = "f-sound";
    btn.type = "button";
    const ICON_OFF = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="m23 9-6 6M17 9l6 6"/></svg>`;
    const ICON_ON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>`;
    const sync = () => {
      btn.innerHTML = v.muted ? ICON_OFF : ICON_ON;
      btn.setAttribute("aria-label", v.muted ? "Unmute" : "Mute");
      btn.classList.toggle("on", !v.muted);
    };
    sync();
    featureVideos.push({ v, sync });
    btn.addEventListener("click", (e) => {
      e.stopPropagation();               // the button only toggles sound, it doesn't open the player
      v.muted = !v.muted;
      if (!v.muted) featureVideos.forEach((o) => { if (o.v !== v) { o.v.muted = true; o.sync(); } });
      play();
      sync();
    });
    win.appendChild(btn);

    // pause the card while the big player is open, resume after
    new MutationObserver(() => {
      if (modal.classList.contains("open")) v.pause(); else play();
    }).observe(modal, { attributes: true, attributeFilter: ["class"] });
  }

  const reveal = (up) => {
    fc.classList.toggle("dealt", up);
    if (up) fc.dataset.cursor = "play"; else delete fc.dataset.cursor;
  };
  if (!hasGsap || reduced) { reveal(true); return; }

  gsap.set(inner, { rotateY: 180 });
  const tl = gsap.timeline({ paused: true })
    .fromTo(fc, { scale: 0.5, rotate: -12, y: 90 }, { scale: 1, rotate: 0, y: 0, ease: "power2.out", duration: 1 }, 0)
    .to(inner, { rotateY: 0, ease: "power2.inOut", duration: 0.55 }, 0.4);
  let goal = 0, p = 0, last = performance.now();
  ScrollTrigger.create({
    trigger: slot, start: "top 92%", end: "center 55%",
    onUpdate: (s) => (goal = Math.max(goal, s.progress)),
    onRefresh: (s) => (goal = Math.max(goal, s.progress))
  });
  gsap.ticker.add(() => {
    const now = performance.now(), dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    if (p === goal) return;
    // time-based easing: same speed on any frame rate
    p += Math.max((goal - p) * (1 - Math.exp(-dt * 5.5)), dt * 0.35);
    if (p > goal - 0.002) p = goal;
    tl.progress(p);
    if ((p >= 0.98) !== fc.classList.contains("dealt")) reveal(p >= 0.98);
  });
}
function bindFeature(card) {
  const open = () => card.classList.contains("dealt") && openVideo(card);
  const t = $(".tcard", card);
  card.addEventListener("click", open);
  card.addEventListener("keydown", (e) => {
    if (e.target === card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(); }
  });
  card.addEventListener("pointermove", (e) => {
    if (!card.classList.contains("dealt") || e.pointerType !== "mouse") return;
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
    t.style.transform = `perspective(1200px) translateY(-8px) rotateX(${-py * 10}deg) rotateY(${px * 12}deg)`;
    t.style.setProperty("--gx", `${(px + 0.5) * 100}%`);
    t.style.setProperty("--gy", `${(py + 0.5) * 100}%`);
  });
  card.addEventListener("pointerleave", () => (t.style.transform = ""));
}

/* ============ Start ============ */
FEATURED.forEach(initFeature);
renderFilters();
buildGrid(false);

if (hasGsap) {
  gsap.ticker.add(() => paint(false));
  gsap.from(".hero-word span", { yPercent: 110, duration: 1.3, ease: "power4.out", stagger: 0.06, delay: 0.15 });
  gsap.from(".nav-links a", { opacity: 0, y: -10, duration: 0.8, stagger: 0.08, delay: 0.8 });
  $$(".reveal").forEach((el) => gsap.to(el, {
    opacity: 1, y: 0, duration: 1, ease: "power3.out",
    scrollTrigger: { trigger: el, start: "top 88%" }
  }));
  addEventListener("load", () => ScrollTrigger.refresh());
} else {
  $$(".reveal").forEach((el) => (el.style.cssText = "opacity:1;transform:none"));
}
