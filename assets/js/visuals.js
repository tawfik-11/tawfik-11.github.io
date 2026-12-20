/* AI Videos & Images world: motion.
   1. Titles rise in word by word (hero on load, section titles on scroll).
   2. Work tilts up from the floor into place as it scrolls in.
   3. Videos (.reel) play silently while on screen; a button turns the sound on.
   Content is fully visible without JS, without GSAP, and with reduced motion. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 3. videos: muted autoplay in view, sound on request (works without GSAP) ---------- */
  document.querySelectorAll(".reel").forEach((reel) => {
    const video = reel.querySelector("video");
    const btn = reel.querySelector(".sound");
    if (!video) return;
    video.muted = true;
    if (!reduce) {
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting) video.play().catch(() => {});
        else video.pause();
      }, { threshold: 0.5 }).observe(video);
    }
    if (btn) {
      btn.addEventListener("click", () => {
        video.muted = !video.muted;
        if (!video.muted) video.play().catch(() => {});
        btn.setAttribute("aria-pressed", String(!video.muted));
        btn.textContent = video.muted ? btn.dataset.on : btn.dataset.off;
      });
    }
  });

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
    const shot = piece.querySelector(".shot, .reel");
    if (shot) tilt(shot, shot);
    const posts = piece.querySelectorAll(".posts li");
    if (posts.length) tilt(posts, piece.querySelector(".posts"), 0.1);
  });
})();
