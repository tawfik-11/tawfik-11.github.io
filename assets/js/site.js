// Shared site script: WhatsApp links and the contact form's WhatsApp button.
// Set the number once here, international format, digits only (e.g. 2010xxxxxxxx).
const WHATSAPP = "";

const waUrl = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

if (WHATSAPP) {
  document.querySelectorAll("[data-wa]").forEach((a) => {
    a.href = waUrl(a.dataset.wa);
    a.target = "_blank";
    a.rel = "noopener";
  });
}

document.documentElement.classList.add("js");

// Projects wheel: scrolling through the section turns the wheel.
// The card at the pointer is active and its project's details are shown.
document.querySelectorAll(".works").forEach((sec) => {
  const cards = [...sec.querySelectorAll(".card")];
  const projects = [...sec.querySelectorAll(".project")];
  const step = 22; // keep in step with --step in web.css
  const wide = matchMedia("(min-width: 901px)");
  let target = 0, current = 0, active = -1, ticking = false;
  let shownKey = projects.find((p) => p.classList.contains("is-active"))?.dataset.project;

  const setActive = (i) => {
    if (i === active) return;
    const dir = i - active;
    active = i;
    cards.forEach((c, k) => c.classList.toggle("is-active", k === i));
    const key = cards[i].dataset.project;
    if (key === shownKey) return;
    shownKey = key;
    const to = projects.find((p) => p.dataset.project === key);
    // a world script may animate the change (see web.js); otherwise just swap
    if (window.projectSwap) window.projectSwap(to, dir);
    else projects.forEach((p) => p.classList.toggle("is-active", p === to));
  };

  const frame = () => {
    current += (target - current) * 0.18;
    if (Math.abs(target - current) < 0.05) current = target;
    sec.style.setProperty("--rot", `${current}deg`);
    setActive(Math.round(current / step));
    if (current !== target) requestAnimationFrame(frame);
    else ticking = false;
  };

  const onScroll = () => {
    if (!wide.matches) return;
    const r = sec.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    target = p * (cards.length - 1) * step;
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  };

  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  setActive(0);
  onScroll();
});

document.querySelectorAll("[data-wa-form]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const form = btn.closest("form");
    if (!form.reportValidity()) return;
    const f = new FormData(form);
    const isAr = document.documentElement.lang === "ar";
    const text = isAr
      ? `مرحبًا توفيق، أنا ${f.get("name")}.\nنوع الموقع: ${f.get("type")}\n${f.get("message")}`
      : `Hi Tawfik, I'm ${f.get("name")}.\nProject type: ${f.get("type")}\n${f.get("message")}`;
    if (WHATSAPP) window.open(waUrl(text), "_blank", "noopener");
    else alert("WhatsApp number not set yet (assets/js/site.js).");
  });
});
