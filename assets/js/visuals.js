/* AI Videos & Images world: motion.
   1. Titles rise in word by word (hero on load, section titles on scroll).
   2. Work tilts up from the floor into place as it scrolls in.
   3. Videos (.reel) play silently while on screen; a button turns the sound on.
   Content is fully visible without JS, without GSAP, and with reduced motion. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 3. videos: one plays at a time, muted, while on screen; sound on request ----------
     Only one video plays so a row of reels doesn't download all at once (works without GSAP). */
  const reels = [...document.querySelectorAll(".reel")].filter((r) => r.querySelector("video"));
  const visible = new Set();
  let active = null;
  const label = (r) => {
    const v = r.querySelector("video"), b = r.querySelector(".sound");
    if (!b) return;
    b.setAttribute("aria-pressed", String(!v.muted));
    b.textContent = v.muted ? b.dataset.on : b.dataset.off;
  };
  const activate = (reel) => {
    reels.forEach((r) => {
      if (r === reel) return;
      const v = r.querySelector("video");
      v.pause(); v.muted = true; label(r);
    });
    active = reel;
    if (reel) reel.querySelector("video").play().catch(() => {});
  };
  // the visible reel nearest the middle of the screen plays
  const pick = () => {
    if (active && visible.has(active)) return;
    const mid = innerHeight / 2;
    let best = null, dist = Infinity;
    visible.forEach((r) => {
      const b = r.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - mid);
      if (d < dist) { dist = d; best = r; }
    });
    activate(best);
  };
  reels.forEach((reel) => {
    const video = reel.querySelector("video");
    const btn = reel.querySelector(".sound");
    video.muted = true;
    if (!reduce) reel.addEventListener("mouseenter", () => activate(reel));
    if (btn) {
      btn.addEventListener("click", () => {
        if (active !== reel || video.paused) activate(reel);
        video.muted = !video.muted;
        if (!video.muted) video.play().catch(() => {});
        label(reel);
      });
    }
  });
  if (!reduce && reels.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { const r = e.target.closest(".reel"); e.isIntersecting ? visible.add(r) : visible.delete(r); });
      if (active && !visible.has(active)) { const v = active.querySelector("video"); v.pause(); v.muted = true; label(active); active = null; }
      pick();
    }, { threshold: 0.6 });
    reels.forEach((r) => io.observe(r.querySelector("video")));
  }

  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const rtl = document.documentElement.dir === "rtl";

  /* ---------- 1. titles: split into words, each rises and straightens ---------- */
  const split = (el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    el.innerHTML = words.map((w) => `<span class="word" aria-hidden="true">${w}</span>`).join(" ");
    return el.querySelectorAll(".word");
  };
  const rise = (words, extra = {}) => gsap.from(words, {
    yPercent: 90, rotate: rtl ? -6 : 6, opacity: 0,
    duration: 0.9, ease: "power4.out", stagger: 0.07, ...extra,
  });

  const hero = document.querySelector(".hero h1");
  if (hero) rise(split(hero), { delay: 0.15 });
  document.querySelectorAll(".section-head h2, .contact h2").forEach((h) => {
    rise(split(h), { scrollTrigger: { trigger: h, start: "top 88%", toggleActions: "play none none none" } });
  });

  /* ---------- 2. work tilts up from the floor ---------- */
  const tilt = (targets, trigger, stagger = 0) => gsap.from(targets, {
    rotateX: 28, y: 70, opacity: 0, transformOrigin: "50% 100%",
    duration: 1.1, ease: "power3.out", stagger,
    scrollTrigger: { trigger, start: "top 85%", toggleActions: "play none none none" },
  });
  document.querySelectorAll(".piece").forEach((piece) => {
    const shot = piece.querySelector(".shot");
    if (shot) tilt(shot, shot);
    piece.querySelectorAll(".posts, .reels").forEach((list) => tilt(list.children, list, 0.1));
  });
})();
