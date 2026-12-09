(() => {
  const cfg = window.SITE_CONFIG || {};
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Config binding ---------- */
  cfg.whatsappUrl = `https://wa.me/${cfg.whatsapp}`;
  document.querySelectorAll("[data-config]").forEach((el) => {
    const key = el.dataset.config;
    el.textContent = cfg[key] || "";
    if (el.dataset.href === "tel") el.href = `tel:${(cfg.phone || "").replace(/\s+/g, "")}`;
  });
  document.querySelectorAll("[data-config-href]").forEach((el) => {
    el.href = cfg[el.dataset.configHref] || "#";
  });
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- Loader ---------- */
  window.addEventListener("load", () => {
    setTimeout(() => document.body.classList.add("is-loaded"), reduceMotion ? 0 : 900);
  });

  /* ---------- Nav ---------- */
  const nav = document.getElementById("nav");
  const toggle = document.getElementById("navToggle");
  const onScroll = () => nav.classList.toggle("nav--scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toggle.addEventListener("click", () => document.body.classList.toggle("menu-open"));
  document.querySelectorAll("#navLinks a").forEach((a) =>
    a.addEventListener("click", () => document.body.classList.remove("menu-open"))
  );

  /* ---------- Scroll reveal ---------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const delay = Number(e.target.dataset.delay || 0);
        setTimeout(() => e.target.classList.add("is-visible"), delay);
        io.unobserve(e.target);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );
  // stagger siblings in grids
  document.querySelectorAll(".cards, .why__grid").forEach((grid) =>
    [...grid.children].forEach((c, i) => (c.dataset.delay = i * 110))
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  /* ---------- Card tilt ---------- */
  if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--rx", `${-y * 8}deg`);
        card.style.setProperty("--ry", `${x * 10}deg`);
        card.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
        card.style.setProperty("--my", `${(y + 0.5) * 100}%`);
      });
      card.addEventListener("mouseleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  /* ---------- Parallax on about visual ---------- */
  const visual = document.querySelector(".about__svg");
  if (visual && !reduceMotion) {
    window.addEventListener(
      "scroll",
      () => {
        const r = visual.getBoundingClientRect();
        const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        visual.style.transform = `translateY(${p * -30}px)`;
      },
      { passive: true }
    );
  }

  /* ---------- Hero sparks (forge embers) ---------- */
  const canvas = document.getElementById("sparks");
  const ctx = canvas.getContext("2d");
  let W, H, DPR, sparks = [];
  const resize = () => {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  };
  const spawn = () => ({
    x: Math.random() * W,
    y: H + 10,
    vx: (Math.random() - 0.5) * 0.6,
    vy: -(0.6 + Math.random() * 1.6),
    life: 0,
    max: 220 + Math.random() * 260,
    r: 0.6 + Math.random() * 1.8,
    hue: 22 + Math.random() * 22,
  });
  const tick = () => {
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    if (sparks.length < (W < 700 ? 45 : 90)) sparks.push(spawn());
    sparks.forEach((s) => {
      s.life++;
      s.x += s.vx + Math.sin((s.life + s.max) * 0.02) * 0.25;
      s.y += s.vy;
      const a = Math.max(0, 1 - s.life / s.max);
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 5);
      g.addColorStop(0, `hsla(${s.hue},95%,65%,${a})`);
      g.addColorStop(1, `hsla(${s.hue},95%,50%,0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 5, 0, Math.PI * 2);
      ctx.fill();
    });
    sparks = sparks.filter((s) => s.life < s.max && s.y > -20);
    requestAnimationFrame(tick);
  };
  resize();
  window.addEventListener("resize", resize);
  if (!reduceMotion) tick();

  /* ---------- Enquiry form → WhatsApp ---------- */
  document.getElementById("quoteForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const text =
      `Hello Kameshwari Traders,%0A%0A` +
      `Name: ${encodeURIComponent(f.get("name"))}%0A` +
      `Phone: ${encodeURIComponent(f.get("phone"))}%0A` +
      `Product: ${encodeURIComponent(f.get("product"))}%0A` +
      `Details: ${encodeURIComponent(f.get("message") || "-")}`;
    window.open(`https://wa.me/${cfg.whatsapp}?text=${text}`, "_blank", "noopener");
  });
})();
