// Websites world: GSAP transition when the wheel moves to another project.
// A marker-yellow bar sweeps across the details, the old project is swapped out
// under it, then the new title rises word by word and the rest follows.
(() => {
  if (!window.gsap) return;
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const wide = matchMedia("(min-width: 901px)");
  const info = document.querySelector(".works-info");
  if (!info) return;
  root.classList.add("has-gsap");

  // wrap each title word so it can rise out of its own mask
  info.querySelectorAll(".project h3").forEach((h) => {
    h.innerHTML = h.textContent.trim().split(/\s+/)
      .map((w) => `<span class="w"><span>${w}</span></span>`).join(" ");
  });

  // the wipe covers the project details only, not the section heading
  const box = document.createElement("div");
  box.className = "project-box";
  const list = info.querySelectorAll(".project");
  list[0].before(box);
  list.forEach((p) => box.appendChild(p));
  const wipe = document.createElement("div");
  wipe.className = "wipe";
  wipe.setAttribute("aria-hidden", "true");
  box.appendChild(wipe);

  const rtl = getComputedStyle(info).direction === "rtl";
  const start = rtl ? "right center" : "left center";
  const end = rtl ? "left center" : "right center";
  let tl;

  window.projectSwap = (to, dir) => {
    // finish any running swap first, so "from" is what is really on screen
    if (tl) { tl.progress(1).kill(); tl = null; }
    const from = box.querySelector(".project.is-active");
    if (!from || from === to) { if (!from) to.classList.add("is-active"); return; }
    const swap = () => { from.classList.remove("is-active"); to.classList.add("is-active"); };
    if (reduce.matches || !wide.matches) { swap(); return; }

    const words = to.querySelectorAll("h3 .w > span");
    const paras = to.querySelectorAll("p");
    const cells = to.querySelectorAll(".title-block > div");
    const btn = to.querySelector(".btn");
    const d = dir >= 0 ? 1 : -1;

    tl = gsap.timeline({ defaults: { ease: "power3.out" } })
      .to(from, { y: -18 * d, autoAlpha: 0, duration: 0.25, ease: "power2.in" })
      .fromTo(wipe, { scaleX: 0, transformOrigin: start }, { scaleX: 1, duration: 0.32, ease: "power3.in" }, 0.05)
      .add(() => { swap(); gsap.set(from, { clearProps: "all" }); })
      .set(wipe, { transformOrigin: end })
      .to(wipe, { scaleX: 0, duration: 0.45, ease: "power3.inOut" })
      .from(words, { yPercent: 110 * d, duration: 0.7, stagger: 0.07, ease: "power4.out" }, "<0.1")
      .from(paras, { y: 28 * d, autoAlpha: 0, duration: 0.55, stagger: 0.1 }, "<0.15")
      .from(cells, { y: 14, autoAlpha: 0, duration: 0.4, stagger: 0.06 }, "<0.15")
      .from(btn, { scale: 0.85, autoAlpha: 0, duration: 0.45, ease: "back.out(2)" }, "<0.1");
  };
})();
