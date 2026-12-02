/* =========================================================
   Hanging card on a lanyard — simple Verlet physics
   - the strap is a chain of points
   - the card is two points (top + bottom) so it swings naturally
   - drag/throw with mouse or finger, a single tap flips it
   - text (@instagram · AI VIDEO CREATOR) is printed along the strap
   ========================================================= */
class Lanyard {
  constructor(hero, badge, canvas, opts = {}) {
    this.hero = hero;
    this.badge = badge;
    this.card = badge.querySelector(".tcard");
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.text = opts.text || "";
    this.N = 16;
    this.G = 2200;
    this.DAMP = 0.992;
    this.STEP = 1 / 120;
    this.drag = null;
    this.ry = 0;
    this.visible = true;
    this.acc = 0;
    this.last = performance.now();

    this.bindPointer();
    new IntersectionObserver(([e]) => (this.visible = e.isIntersecting)).observe(hero);
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => this.reset(false), 150); });
    this.reset(true);
    requestAnimationFrame((t) => this.loop(t));
  }

  reset(dropIn) {
    const r = this.hero.getBoundingClientRect();
    this.w = r.width; this.h = r.height;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.canvas.width = this.w * dpr; this.canvas.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const mobile = this.w < 640;
    this.cw = mobile ? Math.min(230, this.w * 0.5) : Math.min(300, Math.max(210, this.w * 0.19));
    this.ch = this.cw * 7.4 / 5;
    this.badge.style.setProperty("--cw", this.cw + "px");

    const fx = mobile ? 0.5 : 0.72;
    this.anchor = { x: this.w * fx, y: -20 };
    this.ropeLen = mobile ? this.h * 0.18 : this.h * 0.2;
    this.seg = this.ropeLen / this.N;

    this.pts = [];
    const ang = dropIn ? -(mobile ? 0.45 : 0.75) : 0;   // swings in from the center side
    for (let i = 0; i <= this.N; i++) {
      const d = i * this.seg;
      const x = this.anchor.x + Math.sin(ang) * d, y = this.anchor.y + Math.cos(ang) * d;
      this.pts.push({ x, y, px: x, py: y, inv: i === 0 ? 0 : 1 });
    }
    const T = this.pts[this.N];
    T.inv = 0.5;
    this.B = { x: T.x + Math.sin(ang) * this.ch, y: T.y + Math.cos(ang) * this.ch, inv: 0.5 };
    this.B.px = this.B.x; this.B.py = this.B.y;
  }

  get T() { return this.pts[this.N]; }

  bindPointer() {
    const local = (e) => { const r = this.hero.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    this.badge.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      this.badge.setPointerCapture(e.pointerId);
      const p = local(e), T = this.T, a = this.angle();
      const dx = p.x - T.x, dy = p.y - T.y, c = Math.cos(-a), s = Math.sin(-a);
      this.drag = { lx: dx * c - dy * s, ly: dx * s + dy * c, x: p.x, y: p.y, moved: 0 };
      this.badge.classList.add("grabbing");
    });
    this.badge.addEventListener("pointermove", (e) => {
      if (!this.drag) return;
      const p = local(e);
      this.drag.moved += Math.hypot(p.x - this.drag.x, p.y - this.drag.y);
      this.drag.x = p.x; this.drag.y = p.y;
    });
    const end = () => {
      if (!this.drag) return;
      if (this.drag.moved < 6) this.card.classList.toggle("is-down");
      this.drag = null;
      this.badge.classList.remove("grabbing");
    };
    this.badge.addEventListener("pointerup", end);
    this.badge.addEventListener("pointercancel", end);
  }

  angle() { const T = this.T, B = this.B; return Math.atan2(-(B.x - T.x), B.y - T.y); }

  step(dt) {
    const all = [...this.pts, this.B];
    for (const p of all) {
      if (p.inv === 0) continue;
      const vx = (p.x - p.px) * this.DAMP, vy = (p.y - p.py) * this.DAMP;
      p.px = p.x; p.py = p.y;
      p.x += vx; p.y += vy + this.G * dt * dt;
    }
    for (let k = 0; k < 14; k++) {
      for (let i = 0; i < this.N; i++) this.solve(this.pts[i], this.pts[i + 1], this.seg);
      this.solve(this.T, this.B, this.ch);
      if (this.drag) {
        const a = this.angle(), c = Math.cos(a), s = Math.sin(a);
        const ox = this.drag.lx * c - this.drag.ly * s, oy = this.drag.lx * s + this.drag.ly * c;
        const T = this.T, B = this.B, mx = this.drag.x - ox - T.x, my = this.drag.y - oy - T.y;
        T.x += mx; T.y += my; B.x += mx * 0.5; B.y += my * 0.5;
      }
      for (const p of all) {
        if (p.inv === 0) continue;
        const cx = Math.max(10, Math.min(this.w - 10, p.x)), cy = Math.min(this.h - 10, p.y);
        if (cx !== p.x) { p.px = cx; p.x = cx; }
        if (cy !== p.y) { p.py = cy; p.y = cy; }
      }
    }
  }

  solve(a, b, len) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.0001, w = a.inv + b.inv;
    if (w === 0) return;
    const diff = (d - len) / d / w;
    a.x += dx * diff * a.inv; a.y += dy * diff * a.inv;
    b.x -= dx * diff * b.inv; b.y -= dy * diff * b.inv;
  }

  /* ---------- draw ---------- */
  render() {
    const T = this.T, a = this.angle(), deg = a * 180 / Math.PI;
    const vx = (this.B.x - this.B.px) / this.STEP;
    this.ry += (Math.max(-40, Math.min(40, vx * 0.03)) - this.ry) * 0.12;
    this.badge.style.transform = `translate(${T.x - this.cw / 2}px, ${T.y}px) rotate(${deg}deg) perspective(900px) rotateY(${this.ry}deg)`;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);
    const clip = { x: T.x + Math.sin(a) * 16, y: T.y - Math.cos(a) * 16 };
    const pts = [...this.pts.slice(0, this.N), clip];

    const path = () => {
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
      }
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    };
    ctx.lineCap = "butt"; ctx.lineJoin = "round";
    path(); ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 24; ctx.stroke();
    path(); ctx.strokeStyle = "#7a3f0c"; ctx.lineWidth = 21; ctx.stroke();
    path(); ctx.strokeStyle = "#e0852b"; ctx.lineWidth = 18; ctx.stroke();

    this.drawText(pts);
  }

  /* text printed along the strap, reading top → bottom */
  drawText(pts) {
    if (!this.text) return;
    const ctx = this.ctx;
    // cumulative lengths
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    const total = cum[cum.length - 1];
    const at = (s) => {
      let i = 1; while (i < cum.length - 1 && cum[i] < s) i++;
      const a = pts[i - 1], b = pts[i], t = (s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, ang: Math.atan2(b.y - a.y, b.x - a.x) };
    };

    ctx.font = "800 10.5px Manrope, sans-serif";
    ctx.fillStyle = "#10141d";
    ctx.textBaseline = "middle";
    const SP = 1.6;               // letter spacing
    const ICON = 12;              // instagram icon size
    const tokens = [{ icon: true, w: ICON + 5 }, ...[...this.text].map((ch) => ({ ch, w: ctx.measureText(ch).width + SP }))];
    const patLen = tokens.reduce((s, t) => s + t.w, 0);

    const endS = total - 14;
    let s = endS - patLen * Math.ceil(endS / patLen);
    while (s < endS) {
      for (const tk of tokens) {
        if (s >= 0 && s + tk.w <= endS) {
          const p = at(s + tk.w / 2);
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang);
          if (tk.icon) this.igIcon(ICON);
          else ctx.fillText(tk.ch, -tk.w / 2 + SP / 2, 0.5);
          ctx.restore();
        }
        s += tk.w;
        if (s >= endS) break;
      }
    }
  }

  igIcon(sz) {
    const ctx = this.ctx, h = sz / 2, r = sz * 0.3;
    ctx.save();
    ctx.strokeStyle = "#10141d"; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-h + r, -h); ctx.arcTo(h, -h, h, h, r); ctx.arcTo(h, h, -h, h, r); ctx.arcTo(-h, h, -h, -h, r); ctx.arcTo(-h, -h, h, -h, r);
    ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, sz * 0.22, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(h * 0.55, -h * 0.55, 1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  loop(t) {
    const dt = Math.min(0.05, (t - this.last) / 1000);
    this.last = t;
    if (this.visible) {
      this.acc += dt;
      while (this.acc >= this.STEP) { this.step(this.STEP); this.acc -= this.STEP; }
      this.render();
    }
    requestAnimationFrame((n) => this.loop(n));
  }
}
