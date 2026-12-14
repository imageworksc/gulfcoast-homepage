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
    5. Gallery carousel
    6. Lightbox
    7. Reveal on scroll
    8. Quote form → email
    9. Deep-link realign
   10. Rolling button labels
   11. Services accordion
   12. Scroll-lit statements
   13. Parallax collage (About)
   14. Quality: entrance on view
   15. Scroll loop
   16. Count-up numbers
   17. Footer year
   ========================================================================== */
(() => {
  "use strict";

  /* 1. Helpers & media queries ------------------------------------------ */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (k) => 1 - Math.pow(1 - k, 3);

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  /* 5. Gallery carousel ------------------------------------------------ */
  // Native scroll-snap does the swiping; this adds mouse drag, the arrows,
  // the "n / total" counter and the progress bar (--cp).
  const carousel = $("#carousel");
  const slides = $$(".slide", carousel);
  const photos = slides.map((a) => a.getAttribute("href"));
  const total = photos.length;
  const prevBtn = $("#carousel-prev");
  const nextBtn = $("#carousel-next");
  const counter = $("#carousel-now");
  const progress = $(".carousel-progress");

  const updateCarousel = () => {
    const max = carousel.scrollWidth - carousel.clientWidth;
    const x = carousel.scrollLeft;
    const edge = slides[0].offsetLeft;
    const first = slides.findIndex((s) => s.offsetLeft + s.offsetWidth / 2 > x + edge);
    const atEnd = x >= max - 2;
    counter.textContent = String(atEnd ? total : Math.max(1, first + 1));
    progress.style.setProperty("--cp", (max > 0 ? Math.max(0.04, x / max) : 1).toFixed(3));
    prevBtn.disabled = x <= 2;
    nextBtn.disabled = atEnd;
  };
  const page = (dir) => {
    carousel.scrollBy({ left: dir * carousel.clientWidth * 0.75, behavior: reduceMotion ? "auto" : "smooth" });
  };
  prevBtn.addEventListener("click", () => page(-1));
  nextBtn.addEventListener("click", () => page(1));
  carousel.addEventListener("scroll", () => requestAnimationFrame(updateCarousel), { passive: true });
  window.addEventListener("resize", updateCarousel);
  carousel.addEventListener("keydown", (e) => {
    if (e.target !== carousel) return;
    if (e.key === "ArrowRight") { e.preventDefault(); page(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); page(-1); }
  });

  // mouse drag (touch and pens keep native scrolling)
  let drag = null;
  let dragged = false;
  carousel.addEventListener("pointerdown", (e) => {
    dragged = false;
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag = { x: e.clientX, left: carousel.scrollLeft };
  });
  window.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!dragged && Math.abs(dx) > 6) {
      dragged = true;
      carousel.classList.add("is-dragging");
    }
    if (dragged) carousel.scrollLeft = drag.left - dx;
  });
  window.addEventListener("pointerup", () => {
    if (!drag) return;
    drag = null;
    if (!dragged) return;
    // let snap pick the nearest slide from where the drag stopped
    const left = carousel.scrollLeft;
    carousel.classList.remove("is-dragging");
    carousel.scrollLeft = left;
  });
  updateCarousel();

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

  carousel.addEventListener("click", (e) => {
    const a = e.target.closest(".slide");
    if (!a) return;
    e.preventDefault();
    if (dragged) return; // a drag is not a click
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
  // One open at a time. Links to #service-… (the footer) open that service.
  const services = $$(".svc");
  const setService = (item, open) => {
    item.classList.toggle("open", open);
    $(".svc-head", item).setAttribute("aria-expanded", String(open));
  };
  const openOnly = (item) => services.forEach((other) => setService(other, other === item));

  services.forEach((item) => {
    $(".svc-head", item).addEventListener("click", () => {
      if (item.classList.contains("open")) setService(item, false);
      else openOnly(item);
    });
  });

  const serviceFromHash = (hash) => services.find((item) => `#${item.id}` === hash);
  const goToService = (item) => {
    openOnly(item);
    const behavior = reduceMotion ? "auto" : "smooth";
    item.scrollIntoView({ behavior, block: "start" });
    // a panel collapsing above shifts the target while scrolling: re-align once it settles
    window.setTimeout(() => item.scrollIntoView({ behavior, block: "start" }), 800);
  };
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#service-"]');
    const item = link && serviceFromHash(link.getAttribute("href"));
    if (!item) return;
    e.preventDefault();
    history.pushState(null, "", `#${item.id}`);
    goToService(item);
  });
  const openFromHash = () => {
    const item = serviceFromHash(location.hash);
    if (item) openOnly(item);
  };
  window.addEventListener("hashchange", openFromHash);
  openFromHash();

  /* 12. Scroll-lit statements (words light up as you scroll) ------------ */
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
    return { el, items: $$(".w", el) };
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

  /* 13. Parallax collage (About) ---------------------------------------- */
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

  /* 14. Quality: full photo, content enters in one go ------------------ */
  const detail = $(".detail");
  if (detail && !reduceMotion) {
    detail.classList.add("is-armed");
    const detailIO = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      detail.classList.add("in");
      detailIO.disconnect();
    }, { threshold: 0.3 });
    detailIO.observe(detail);
  }

  /* 15. Scroll loop (one rAF per frame) --------------------------------- */
  let ticking = false;
  const onScrollFx = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateLit();
      updateParallax();
      ticking = false;
    });
  };
  window.addEventListener("scroll", onScrollFx, { passive: true });
  window.addEventListener("resize", onScrollFx);
  onScrollFx();

  /* 16. Count-up numbers ------------------------------------------------ */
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

  /* 17. Footer year ----------------------------------------------------- */
  $("#year").textContent = String(new Date().getFullYear());
})();
