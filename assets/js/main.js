/* Gulfcoast Boatworks – homepage interactions */
(function () {
  "use strict";

  /* ---------- Header: solid on scroll ---------- */
  const header = document.querySelector(".site-header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile nav ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("main-nav");
  const setNav = (open) => {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => setNav(!nav.classList.contains("open")));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setNav(false)));

  /* ---------- Active nav link ---------- */
  const links = [...document.querySelectorAll('.main-nav ul a[href^="#"]')];
  const sections = links
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const id = "#" + e.target.id;
        links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === id));
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => spy.observe(s));

  /* ---------- Gallery (markup is static in index.html) ---------- */
  const masonry = document.getElementById("masonry");
  const items = [...masonry.querySelectorAll("a")];
  const photos = items.map((a) => a.getAttribute("href"));
  const TOTAL = photos.length;
  const STEP = 12;
  const moreBtn = document.getElementById("show-more");
  function renderMore() {
    const hidden = masonry.querySelectorAll("a.is-hidden");
    [...hidden].slice(0, STEP).forEach((a) => a.classList.remove("is-hidden"));
    if (!masonry.querySelector("a.is-hidden")) moreBtn.hidden = true;
  }
  moreBtn.addEventListener("click", renderMore);

  /* ---------- Lightbox ---------- */
  const lb = document.getElementById("lightbox");
  const lbImg = lb.querySelector("img");
  const lbCount = lb.querySelector(".lb-count");
  let current = 0;
  let lastFocus = null;

  function show(i) {
    current = (i + TOTAL) % TOTAL;
    lbImg.src = photos[current];
    lbImg.alt = `Repair project photo ${current + 1}`;
    lbCount.textContent = `${current + 1} / ${TOTAL}`;
  }
  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    lb.querySelector(".lb-close").focus();
  }
  function close() {
    lb.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  masonry.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    e.preventDefault();
    open(Number(a.dataset.index));
  });
  lb.querySelector(".lb-close").addEventListener("click", close);
  lb.querySelector(".lb-prev").addEventListener("click", () => show(current - 1));
  lb.querySelector(".lb-next").addEventListener("click", () => show(current + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
  // swipe
  let x0 = null;
  lb.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    x0 = null;
  });

  /* ---------- Reveal on scroll ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  /* ---------- Quote form → email ---------- */
  const form = document.getElementById("quote-form");
  const note = document.getElementById("form-note");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll("[required]").forEach((f) => {
      const bad = !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value));
      f.classList.toggle("invalid", bad);
      if (bad) ok = false;
    });
    if (!ok) { note.textContent = "Please fill in your name, a valid email and a short description."; return; }
    const d = Object.fromEntries(new FormData(form));
    const subject = `Quote request – ${d.service}${d.boat ? " – " + d.boat : ""}`;
    const body =
      `Name: ${d.name}\nPhone: ${d.phone}\nEmail: ${d.email}\nBoat: ${d.boat}\nService: ${d.service}\n\n${d.message}`;
    window.location.href =
      "mailto:gulfcoastboatworksllc@gmail.com?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);
    note.textContent = "Opening your email app… If nothing happens, call us at (727) 871-3373.";
  });

  /* ---------- Re-align deep links (#contact etc.) after fonts/images settle ---------- */
  window.addEventListener("load", () => {
    if (!location.hash) return;
    const target = document.querySelector(location.hash);
    if (target) target.scrollIntoView({ behavior: "instant", block: "start" });
  });

  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Rolling text on buttons ---------- */
  document.querySelectorAll(".btn").forEach((btn) => {
    if (btn.querySelector(".roll")) return;
    if (btn.children.length) return; // only plain-text buttons
    const t = btn.textContent.trim();
    btn.innerHTML = "";
    const r = document.createElement("span");
    r.className = "roll";
    r.dataset.text = t;
    r.textContent = t;
    btn.appendChild(r);
  });
  document.querySelectorAll(".roll").forEach((r) => {
    const inner = document.createElement("span");
    inner.className = "roll-in";
    inner.dataset.text = r.dataset.text || r.textContent;
    inner.textContent = r.textContent;
    r.textContent = "";
    r.appendChild(inner);
  });

  /* ---------- Services accordion ---------- */
  const svcs = [...document.querySelectorAll(".svc")];
  svcs.forEach((li) => {
    const head = li.querySelector(".svc-head");
    head.addEventListener("click", () => {
      const willOpen = !li.classList.contains("open");
      svcs.forEach((o) => {
        o.classList.remove("open");
        o.querySelector(".svc-head").setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        li.classList.add("open");
        head.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- Bento tiles: cursor glow ---------- */
  document.querySelectorAll(".tile").forEach((f) => {
    f.addEventListener("pointermove", (e) => {
      const r = f.getBoundingClientRect();
      f.style.setProperty("--mx", `${e.clientX - r.left}px`);
      f.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Magnetic buttons ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".btn").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.25;
        const y = (e.clientY - r.top - r.height / 2) * 0.35;
        b.style.transform = `translate(${x}px, ${y}px)`;
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }

  /* ---------- Scroll-lit statements (words light up as you scroll) ---------- */
  const litBlocks = [...document.querySelectorAll("[data-words]")].map((el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) texts.push(walker.currentNode);
    texts.forEach((t) => {
      const frag = document.createDocumentFragment();
      t.nodeValue.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
        const w = document.createElement("span");
        w.className = "w";
        w.textContent = part;
        frag.appendChild(w);
      });
      t.parentNode.replaceChild(frag, t);
    });
    // words and inline pills light up in reading order
    return { el, items: [...el.querySelectorAll(".w, .pill")] };
  });
  function updateLit() {
    const vh = window.innerHeight;
    litBlocks.forEach(({ el, items }) => {
      const r = el.getBoundingClientRect();
      // 0 when the block's top is at 85% of the viewport, 1 when its bottom reaches 45%
      const start = vh * 0.85, end = vh * 0.45;
      const p = reduceMotion ? 1 : Math.min(1, Math.max(0, (start - r.top) / (start - end + r.height)));
      const n = Math.round(p * items.length);
      items.forEach((it, i) => it.classList.toggle("lit", i < n));
    });
  }

  /* ---------- Parallax collage (About) ---------- */
  const para = [...document.querySelectorAll("[data-speed]")];
  function updateParallax() {
    if (reduceMotion) return;
    const vh = window.innerHeight;
    para.forEach((el) => {
      const r = el.getBoundingClientRect();
      const offset = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.speed);
      el.style.setProperty("--py", `${offset.toFixed(1)}px`);
    });
  }

  /* ---------- Quality section: image expands to full screen on scroll ---------- */
  const detail = document.querySelector(".detail");
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  function updateDetail() {
    if (!detail) return;
    const r = detail.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    const p = reduceMotion ? 1 : clamp01(-r.top / (total || 1));
    const e = 1 - Math.pow(1 - clamp01(p / 0.5), 3); // expansion, eased
    const small = window.innerWidth < 900;
    const baseX = small ? 6 : 22, baseY = small ? 18 : 14;
    const st = detail.style;
    st.setProperty("--ins-x", `${((1 - e) * baseX).toFixed(2)}%`);
    st.setProperty("--ins-y", `${((1 - e) * baseY).toFixed(2)}%`);
    st.setProperty("--rad", `${((1 - e) * 28).toFixed(1)}px`);
    st.setProperty("--sc", (1.25 - 0.25 * e).toFixed(3));
    st.setProperty("--shade", e.toFixed(3));
    st.setProperty("--co", clamp01((p - 0.32) / 0.25).toFixed(3));
    st.setProperty("--p", clamp01((p - 0.35) / 0.6).toFixed(3));
  }

  let scrollTick = false;
  const onScrollFx = () => {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(() => { updateLit(); updateParallax(); updateDetail(); scrollTick = false; });
  };
  window.addEventListener("scroll", onScrollFx, { passive: true });
  window.addEventListener("resize", onScrollFx);
  onScrollFx();

  /* ---------- Count-up numbers ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      const el = e.target, to = Number(el.dataset.count);
      if (reduceMotion) { el.textContent = to; return; }
      const t0 = performance.now(), dur = 1400;
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      };
      el.textContent = "0";
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  counters.forEach((c) => countIO.observe(c));

  /* ---------- Year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
