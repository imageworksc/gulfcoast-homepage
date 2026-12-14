/* ==========================================================================
   Gulfcoast Boatworks — homepage interactions
   --------------------------------------------------------------------------
   Rules (shared with the Drupal-hosted sites):
   - const / let only, arrow functions only, no globals (one IIFE).
   - No inline styles: JS only toggles classes and sets CSS custom
     properties (style.setProperty), the stylesheet does the rest.
   - Ids are prefixed gc- where the Drupal theme could collide.

    1. Helpers & media queries
    2. Header (solid on scroll)
    3. Mobile menu
    4. Active nav link
    5. Gallery: show more
    6. Lightbox
    7. Reveal on scroll
    8. Quote form → email
    9. Deep-link realign
   10. Rolling button labels
   11. Services accordion
   12. Bento tiles: cursor glow
   13. Magnetic buttons
   14. Scroll-lit statements
   15. Parallax collage (About)
   16. Quality: scroll-expanding image
   17. Scroll loop
   18. Count-up numbers
   19. Footer year
   ========================================================================== */
(() => {
  "use strict";

  /* 1. Helpers & media queries ------------------------------------------ */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (k) => 1 - Math.pow(1 - k, 3);

  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tablet = window.matchMedia("(max-width: 820px)");

  const lockScroll = (on) => document.body.classList.toggle("gc-lock", on);

  /* 2. Header (solid on scroll) ----------------------------------------- */
  const header = $("#gc-nav");
  const onHeaderScroll = () => header.classList.toggle("scrolled", window.scrollY > 40);
  onHeaderScroll();
  window.addEventListener("scroll", onHeaderScroll, { passive: true });

  /* 3. Mobile menu ------------------------------------------------------ */
  const toggle = $(".nav-toggle");
  const nav = $("#gc-menu");
  const setNav = (open) => {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    lockScroll(open);
  };
  toggle.addEventListener("click", () => setNav(!nav.classList.contains("open")));
  $$("a", nav).forEach((a) => a.addEventListener("click", () => setNav(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) setNav(false);
  });

  /* 4. Active nav link -------------------------------------------------- */
  const navLinks = $$('#gc-menu ul a[href^="#"]');
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = `#${entry.target.id}`;
      navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  navLinks
    .map((a) => $(a.getAttribute("href")))
    .filter(Boolean)
    .forEach((section) => spy.observe(section));

  /* 5. Gallery: show more (markup is static in index.html) -------------- */
  const masonry = $("#masonry");
  const photos = $$("a", masonry).map((a) => a.getAttribute("href"));
  const total = photos.length;
  const STEP = 12;
  const moreBtn = $("#show-more");
  const renderMore = () => {
    $$("a.is-hidden", masonry).slice(0, STEP).forEach((a) => a.classList.remove("is-hidden"));
    if (!$("a.is-hidden", masonry)) moreBtn.hidden = true;
  };
  moreBtn.addEventListener("click", renderMore);

  /* 6. Lightbox --------------------------------------------------------- */
  const lb = $("#lightbox");
  const lbImg = $("img", lb);
  const lbCount = $(".lb-count", lb);
  const lbClose = $(".lb-close", lb);
  let current = 0;
  let lastFocus = null;
  let touchX = null;

  const showPhoto = (i) => {
    current = (i + total) % total;
    lbImg.src = photos[current];
    lbImg.alt = `Repair project photo ${current + 1}`;
    lbCount.textContent = `${current + 1} / ${total}`;
  };
  const openLightbox = (i) => {
    lastFocus = document.activeElement;
    showPhoto(i);
    lb.hidden = false;
    lockScroll(true);
    lbClose.focus();
  };
  const closeLightbox = () => {
    lb.hidden = true;
    lockScroll(false);
    if (lastFocus) lastFocus.focus();
  };

  masonry.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    e.preventDefault();
    openLightbox(Number(a.dataset.index));
  });
  lbClose.addEventListener("click", closeLightbox);
  $(".lb-prev", lb).addEventListener("click", () => showPhoto(current - 1));
  $(".lb-next", lb).addEventListener("click", () => showPhoto(current + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showPhoto(current - 1);
    if (e.key === "ArrowRight") showPhoto(current + 1);
  });
  lb.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) showPhoto(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* 7. Reveal on scroll ------------------------------------------------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const revealIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        revealIO.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach((el) => revealIO.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  /* 8. Quote form → email ----------------------------------------------- */
  const form = $("#quote-form");
  const note = $("#form-note");
  const EMAIL = "gulfcoastboatworksllc@gmail.com";
  const isBad = (field) =>
    !field.value.trim() || (field.type === "email" && !/^\S+@\S+\.\S+$/.test(field.value));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const invalid = $$("[required]", form).filter((field) => {
      const bad = isBad(field);
      field.classList.toggle("invalid", bad);
      return bad;
    });
    if (invalid.length) {
      note.textContent = "Please fill in your name, a valid email and a short description.";
      invalid[0].focus();
      return;
    }
    const d = Object.fromEntries(new FormData(form));
    const subject = `Quote request – ${d.service}${d.boat ? ` – ${d.boat}` : ""}`;
    const body = [
      `Name: ${d.name}`,
      `Phone: ${d.phone}`,
      `Email: ${d.email}`,
      `Boat: ${d.boat}`,
      `Service: ${d.service}`,
      "",
      d.message,
    ].join("\n");
    window.location.href =
      `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = "Opening your email app… If nothing happens, call us at (727) 871-3373.";
  });

  /* 9. Deep-link realign (after fonts and images settle) ---------------- */
  window.addEventListener("load", () => {
    if (!location.hash) return;
    const target = $(location.hash);
    if (target) target.scrollIntoView({ behavior: "instant", block: "start" });
  });

  /* 10. Rolling button labels ------------------------------------------- */
  $$(".btn").forEach((btn) => {
    if ($(".roll", btn) || btn.children.length) return; // plain-text buttons only
    const label = btn.textContent.trim();
    const roll = document.createElement("span");
    roll.className = "roll";
    roll.dataset.text = label;
    roll.textContent = label;
    btn.replaceChildren(roll);
  });
  $$(".roll").forEach((roll) => {
    const inner = document.createElement("span");
    inner.className = "roll-in";
    inner.dataset.text = roll.dataset.text || roll.textContent;
    inner.textContent = roll.textContent;
    roll.replaceChildren(inner);
  });

  /* 11. Services accordion ---------------------------------------------- */
  const services = $$(".svc");
  services.forEach((item) => {
    const head = $(".svc-head", item);
    head.addEventListener("click", () => {
      const willOpen = !item.classList.contains("open");
      services.forEach((other) => {
        other.classList.remove("open");
        $(".svc-head", other).setAttribute("aria-expanded", "false");
      });
      item.classList.toggle("open", willOpen);
      head.setAttribute("aria-expanded", String(willOpen));
    });
  });

  /* 12. Bento tiles: cursor glow ---------------------------------------- */
  $$(".tile").forEach((tile) => {
    tile.addEventListener("pointermove", (e) => {
      const r = tile.getBoundingClientRect();
      tile.style.setProperty("--mx", `${e.clientX - r.left}px`);
      tile.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* 13. Magnetic buttons ------------------------------------------------ */
  if (finePointer && !reduceMotion) {
    $$(".btn").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty("--tx", `${((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1)}px`);
        btn.style.setProperty("--ty", `${((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1)}px`);
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.removeProperty("--tx");
        btn.style.removeProperty("--ty");
      });
    });
  }

  /* 14. Scroll-lit statements (words light up as you scroll) ------------ */
  const splitWords = (el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) {
      if (walker.currentNode.nodeValue.trim()) textNodes.push(walker.currentNode);
    }
    textNodes.forEach((node) => {
      const frag = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).filter(Boolean).forEach((part) => {
        if (/^\s+$/.test(part)) {
          frag.append(" ");
          return;
        }
        const word = document.createElement("span");
        word.className = "w";
        word.textContent = part;
        frag.append(word);
      });
      node.replaceWith(frag);
    });
    el.classList.add("is-split");
    // words and inline pills light up in reading order
    return { el, items: $$(".w, .pill", el) };
  };
  const litBlocks = $$("[data-words]").map(splitWords);

  const updateLit = () => {
    const vh = window.innerHeight;
    const start = vh * 0.85; // block top at 85% of the viewport → 0
    const end = vh * 0.45;   // block bottom at 45% → 1
    litBlocks.forEach(({ el, items }) => {
      const r = el.getBoundingClientRect();
      const p = reduceMotion ? 1 : clamp01((start - r.top) / (start - end + r.height));
      const n = Math.round(p * items.length);
      items.forEach((item, i) => item.classList.toggle("lit", i < n));
    });
  };

  /* 15. Parallax collage (About) ---------------------------------------- */
  const parallax = $$("[data-speed]");
  const updateParallax = () => {
    if (reduceMotion) return;
    const vh = window.innerHeight;
    parallax.forEach((el) => {
      const r = el.getBoundingClientRect();
      const offset = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.speed);
      el.style.setProperty("--py", `${offset.toFixed(1)}px`);
    });
  };

  /* 16. Quality: scroll-expanding image --------------------------------- */
  // CSS defaults are the final (expanded) state, so the section reads fine
  // without JS; here we only drive the progress while it is pinned.
  const detail = $(".detail");
  const updateDetail = () => {
    if (!detail || reduceMotion) return;
    const r = detail.getBoundingClientRect();
    const travel = r.height - window.innerHeight;
    const p = clamp01(-r.top / (travel || 1));
    const e = easeOut(clamp01(p / 0.5)); // expansion, eased
    const [baseX, baseY] = tablet.matches ? [6, 18] : [22, 14];
    const set = (name, value) => detail.style.setProperty(name, value);
    set("--ins-x", `${((1 - e) * baseX).toFixed(2)}%`);
    set("--ins-y", `${((1 - e) * baseY).toFixed(2)}%`);
    set("--rad", `${((1 - e) * 2.8).toFixed(2)}rem`);
    set("--sc", (1.25 - 0.25 * e).toFixed(3));
    set("--shade", e.toFixed(3));
    set("--co", clamp01((p - 0.32) / 0.25).toFixed(3));
    set("--p", clamp01((p - 0.35) / 0.6).toFixed(3));
  };

  /* 17. Scroll loop (one rAF per frame) --------------------------------- */
  let ticking = false;
  const onScrollFx = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateLit();
      updateParallax();
      updateDetail();
      ticking = false;
    });
  };
  window.addEventListener("scroll", onScrollFx, { passive: true });
  window.addEventListener("resize", onScrollFx);
  onScrollFx();

  /* 18. Count-up numbers ------------------------------------------------ */
  const countUp = (el) => {
    const to = Number(el.dataset.count);
    if (reduceMotion) {
      el.textContent = String(to);
      return;
    }
    const t0 = performance.now();
    const duration = 1400;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / duration);
      el.textContent = String(Math.round(to * easeOut(k)));
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = "0";
    requestAnimationFrame(step);
  };
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      countIO.unobserve(entry.target);
      countUp(entry.target);
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((el) => countIO.observe(el));

  /* 19. Footer year ----------------------------------------------------- */
  $("#year").textContent = String(new Date().getFullYear());
})();
