/* AI Agents world: motion. The night shift, so the page runs like a production line.
   1. Hero: the title's words switch on one after another, like lights on a night shift.
   2. The belt: the track runs out, then each agent's station lights up in turn, as a job passes along.
   3. Reports: the window slides in and the performance table prints row by row, like a log.
   4. The safety rules tick in one by one.
   Everything is visible without JS, without GSAP, and with reduced motion. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const rtl = document.documentElement.dir === "rtl";
  const fromStart = rtl ? 32 : -32; // x offset that comes from the reading start side
  const onScroll = (trigger, start = "top 80%") => ({ trigger, start, toggleActions: "play none none none" });

  /* ---------- 1. hero: words switch on ---------- */
  const h1 = document.querySelector(".hero h1");
  if (h1) {
    const text = h1.textContent.trim();
    h1.setAttribute("aria-label", text);
    h1.innerHTML = text.split(/\s+/).map((w) => `<span class="word" aria-hidden="true">${w}</span>`).join(" ");
    gsap.timeline({ delay: 0.15 })
      .from(h1.querySelectorAll(".word"), { opacity: 0, duration: 0.35, ease: "steps(3)", stagger: 0.12 })
      .from(".hero h1 ~ p, .hero .actions", { opacity: 0, y: 14, duration: 0.6, ease: "power2.out", stagger: 0.1 }, "-=0.2")
      .from(".hero .scene img", { opacity: 0, scale: 0.95, duration: 0.8, ease: "power2.out" }, 0.1)
      .from(".hero .float-card", { opacity: 0, scale: 0.6, duration: 0.5, ease: "back.out(2)", stagger: 0.15 }, 0.6);
  }

  /* ---------- 2. the belt ---------- */
  const belt = document.querySelector(".belt");
  if (belt) {
    const tl = gsap.timeline({ scrollTrigger: onScroll(belt) });
    tl.fromTo(belt, { "--belt": 0 }, { "--belt": 1, duration: 1.2, ease: "none" });
    belt.querySelectorAll(".station").forEach((st, i) => {
      const at = 0.15 + i * 0.3; // each station starts as the track reaches it
      tl.from(st.querySelector(".num"), { scale: 0, duration: 0.45, ease: "back.out(2.2)" }, at)
        .from(st.querySelectorAll("h3, p"), { opacity: 0, y: 12, duration: 0.45, ease: "power2.out", stagger: 0.06 }, at + 0.1)
        .from(st.querySelector(".mode"), { opacity: 0, x: fromStart / 2, duration: 0.35, ease: "power2.out" }, at + 0.3);
    });
  }

  /* ---------- 3. reports ---------- */
  document.querySelectorAll(".report").forEach((report) => {
    const tl = gsap.timeline({ scrollTrigger: onScroll(report) });
    tl.from(report, { clipPath: "inset(0 0 100% 0)", duration: 0.7, ease: "power2.inOut" })
      .from(report.querySelector(".window"), { opacity: 0, x: -fromStart, duration: 0.6, ease: "power3.out" }, "-=0.2")
      .from(report.querySelectorAll(".report-body > div:first-child > *"), { opacity: 0, y: 12, duration: 0.45, ease: "power2.out", stagger: 0.07 }, "-=0.45");
    const rows = report.querySelectorAll(".perf tbody tr");
    if (rows.length) gsap.from(rows, {
      opacity: 0, duration: 0.25, ease: "steps(2)", stagger: 0.14,
      scrollTrigger: onScroll(report.querySelector(".perf"), "top 85%"),
    });
  });

  /* ---------- 4. safety rules ---------- */
  const rules = document.querySelectorAll(".rules li");
  if (rules.length) gsap.from(rules, {
    opacity: 0, x: fromStart, duration: 0.5, ease: "power2.out", stagger: 0.15,
    scrollTrigger: onScroll(rules[0].parentElement),
  });
})();
