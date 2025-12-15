/* Kerzie AI landing page interactions (no dependencies) */

const qs = (sel, el = document) => el.querySelector(sel);
const qsa = (sel, el = document) => Array.from(el.querySelectorAll(sel));

function initYear() {
  const y = qs("#year");
  if (y) y.textContent = String(new Date().getFullYear());
}

function initMobileMenu() {
  const btn = qs("#menuBtn");
  const menu = qs("#mobileMenu");
  if (!btn || !menu) return;

  const close = () => {
    btn.setAttribute("aria-expanded", "false");
    menu.hidden = true;
    btn.setAttribute("aria-label", "Open menu");
  };

  const open = () => {
    btn.setAttribute("aria-expanded", "true");
    menu.hidden = false;
    btn.setAttribute("aria-label", "Close menu");
  };

  btn.addEventListener("click", () => {
    const expanded = btn.getAttribute("aria-expanded") === "true";
    if (expanded) close();
    else open();
  });

  qsa("a", menu).forEach((a) => a.addEventListener("click", close));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
}

function initSmoothScroll() {
  qsa('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || id === "#") return;
      const target = qs(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      history.pushState(null, "", id);
    });
  });
}

function initReveal() {
  const els = qsa(".reveal");
  if (els.length === 0) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    els.forEach((el) => el.classList.add("is-in"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.18 }
  );

  els.forEach((el) => io.observe(el));
}

function initContrastToggle() {
  const btn = qs("#themeBtn");
  if (!btn) return;

  const key = "kerzie_contrast";
  const saved = localStorage.getItem(key);
  if (saved === "high") document.documentElement.dataset.contrast = "high";

  btn.addEventListener("click", () => {
    const cur = document.documentElement.dataset.contrast;
    if (cur === "high") {
      delete document.documentElement.dataset.contrast;
      localStorage.setItem(key, "normal");
    } else {
      document.documentElement.dataset.contrast = "high";
      localStorage.setItem(key, "high");
    }
  });
}

function initContactForm() {
  const form = qs("#contactForm");
  const toast = qs("#toast");
  if (!form || !toast) return;

  const showToast = (msg, kind = "ok") => {
    toast.hidden = false;
    toast.textContent = msg;
    toast.classList.remove("form__toast--ok", "form__toast--warn", "form__toast--bad");
    toast.classList.add(`form__toast--${kind}`);
  };

  const clearInvalid = (el) => {
    el.removeAttribute("aria-invalid");
  };

  const setInvalid = (el) => {
    el.setAttribute("aria-invalid", "true");
  };

  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim());

  qsa("input, textarea", form).forEach((el) => {
    el.addEventListener("input", () => clearInvalid(el));
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    toast.hidden = true;

    const fd = new FormData(form);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const company = String(fd.get("company") || "").trim();
    const message = String(fd.get("message") || "").trim();

    const nameEl = qs('input[name="name"]', form);
    const emailEl = qs('input[name="email"]', form);
    const msgEl = qs('textarea[name="message"]', form);

    let ok = true;
    if (!name) {
      if (nameEl) setInvalid(nameEl);
      ok = false;
    }
    if (!email || !isEmail(email)) {
      if (emailEl) setInvalid(emailEl);
      ok = false;
    }
    if (!message) {
      if (msgEl) setInvalid(msgEl);
      ok = false;
    }

    if (!ok) {
      showToast("Please fill in your name, a valid email, and what you'd like to automate.", "bad");
      return;
    }

    const subject = encodeURIComponent("Kerzie AI — Automation Plan Request");
    const body = encodeURIComponent(
      [
        `Name: ${name}`,
        `Email: ${email}`,
        company ? `Company: ${company}` : null,
        "",
        "Automation request:",
        message,
        "",
        "— Sent from kerzie.ai landing page",
      ]
        .filter(Boolean)
        .join("\n")
    );

    // Uses mailto by default for a zero-backend setup.
    // Replace hello@kerzie.ai with your real inbox when ready.
    const mailto = `mailto:hello@kerzie.ai?subject=${subject}&body=${body}`;
    window.location.href = mailto;

    showToast("Opening your email client… If it doesn’t open, use “Email instead”.", "warn");
  });
}

function initParticles() {
  const canvas = qs("#particles");
  if (!canvas) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let raf = 0;

  const DPR = () => Math.min(window.devicePixelRatio || 1, 2);

  const rand = (min, max) => min + Math.random() * (max - min);

  const colors = [
    { r: 108, g: 241, b: 255, a: 0.18 },
    { r: 167, g: 139, b: 250, a: 0.16 },
    { r: 34, g: 197, b: 94, a: 0.12 },
  ];

  const particles = [];
  const count = () => (w < 700 ? 42 : w < 1100 ? 64 : 84);

  function resize() {
    const dpr = DPR();
    w = canvas.clientWidth = window.innerWidth;
    h = canvas.clientHeight = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    particles.length = 0;
    const n = count();
    for (let i = 0; i < n; i++) {
      const c = colors[(Math.random() * colors.length) | 0];
      particles.push({
        x: rand(0, w),
        y: rand(0, h),
        r: rand(0.8, 2.2),
        vx: rand(-0.18, 0.18),
        vy: rand(-0.12, 0.12),
        c,
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);

    // faint grid vibe
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1;
    const step = 64;
    for (let x = 0; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
      ctx.stroke();
    }
    ctx.restore();

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < -20) p.x = w + 20;
      if (p.x > w + 20) p.x = -20;
      if (p.y < -20) p.y = h + 20;
      if (p.y > h + 20) p.y = -20;

      ctx.beginPath();
      ctx.fillStyle = `rgba(${p.c.r},${p.c.g},${p.c.b},${p.c.a})`;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // connection lines (local)
    ctx.save();
    ctx.lineWidth = 1;
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        const max = 140;
        if (d2 < max * max) {
          const t = 1 - Math.sqrt(d2) / max;
          ctx.strokeStyle = `rgba(255,255,255,${0.08 * t})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    ctx.restore();

    raf = requestAnimationFrame(draw);
  }

  const onResize = () => resize();
  window.addEventListener("resize", onResize, { passive: true });
  resize();

  if (!reduced) draw();
  else {
    // Static render for reduced motion
    draw();
    cancelAnimationFrame(raf);
  }
}

initYear();
initMobileMenu();
initSmoothScroll();
initReveal();
initContrastToggle();
initContactForm();
initParticles();


