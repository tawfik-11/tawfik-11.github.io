/* Websites world: motion. The page is a blueprint, so things get drawn, then built.
   1. Hero: the title is written in with a marker-like wipe; the pixel scene snaps in.
   2. Project sheets: the dimension line draws out from the middle, the browser frame is drafted,
      then the screenshot renders top to bottom like a page loading; the notes follow.
   3. Service specs are stamped in one after another.
   Everything is visible without JS, without GSAP, and with reduced motion. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const rtl = document.documentElement.dir === "rtl";
  // a wipe that opens from the reading start side
  const hiddenFromStart = rtl ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
  const shown = "inset(0 0% 0 0%)";
  const onScroll = (trigger, start = "top 82%") => ({ trigger, start, toggleActions: "play none none none" });

  /* ---------- 1. hero ---------- */
  const h1 = document.querySelector(".hero h1");
  const hero = gsap.timeline({ delay: 0.1 });
  if (h1) hero.from(h1, { clipPath: hiddenFromStart, duration: 1.1, ease: "power3.inOut" });
  hero.from(".hero h1 ~ p, .hero .actions", { opacity: 0, y: 16, duration: 0.6, ease: "power2.out", stagger: 0.1 }, "-=0.45");
  // pixel art: snaps in in hard steps, not a smooth fade
  hero.from(".hero .scene img", { opacity: 0, scale: 0.95, duration: 0.8, ease: "power2.out" }, 0.1);
  hero.from(".hero .float-card", { opacity: 0, scale: 0.6, duration: 0.5, ease: "back.out(2)", stagger: 0.15 }, 0.6);

  /* ---------- 2. project sheets ---------- */
  document.querySelectorAll(".sheet").forEach((sheet) => {
    const tl = gsap.timeline({ scrollTrigger: onScroll(sheet) });
    tl.from(sheet, { clipPath: "inset(0 0 100% 0)", duration: 0.7, ease: "power2.inOut" })
      .from(sheet.querySelector(".dimension"), { scaleX: 0, opacity: 0, duration: 0.6, ease: "power2.out" }, "-=0.2")
      .from(sheet.querySelector(".browser"), { clipPath: hiddenFromStart, duration: 0.6, ease: "power2.inOut" }, "-=0.35")
      .from(sheet.querySelector(".browser img"), { clipPath: "inset(0 0 100% 0)", duration: 0.9, ease: "steps(8)" }, "-=0.1")
      .from(sheet.querySelectorAll(".notes .body > *, .notes .links"), { opacity: 0, x: rtl ? -24 : 24, duration: 0.5, ease: "power2.out", stagger: 0.08 }, "-=0.8");
  });

  /* ---------- 3. service specs ---------- */
  const specs = document.querySelectorAll(".specs .spec");
  if (specs.length) gsap.from(specs, {
    opacity: 0, y: 28, rotate: rtl ? 1.5 : -1.5, duration: 0.5, ease: "back.out(1.6)", stagger: 0.12,
    scrollTrigger: onScroll(specs[0].parentElement),
  });
})();
