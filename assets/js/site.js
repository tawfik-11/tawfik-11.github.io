// Shared site script: WhatsApp links and the contact form's WhatsApp button.
// Set the number once here, international format, digits only (e.g. 2010xxxxxxxx).
const WHATSAPP = "201220868670";

const waUrl = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

if (WHATSAPP) {
  document.querySelectorAll("[data-wa]").forEach((a) => {
    a.href = waUrl(a.dataset.wa);
    a.target = "_blank";
    a.rel = "noopener";
  });
}

document.querySelectorAll("[data-wa-form]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const form = btn.closest("form");
    if (!form.reportValidity()) return;
    const f = new FormData(form);
    const isAr = document.documentElement.lang === "ar";
    const text = isAr
      ? `مرحبًا توفيق، أنا ${f.get("name")}.\nنوع المشروع: ${f.get("type")}\n${f.get("message")}`
      : `Hi Tawfik, I'm ${f.get("name")}.\nProject type: ${f.get("type")}\n${f.get("message")}`;
    if (WHATSAPP) window.open(waUrl(text), "_blank", "noopener");
    else alert("WhatsApp number not set yet (assets/js/site.js).");
  });
});

// "Send by email": opens the visitor's email app with a ready message to Tawfik.
// GitHub Pages can't receive form posts, so nothing is sent to a server.
// (Without JavaScript, the form's mailto: action does the same, more plainly.)
const EMAIL = "tawfiknassar31@gmail.com";
document.querySelectorAll("form.form").forEach((form) => {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(form);
    if (f.get("company")) return; // the hidden field only bots fill in
    const isAr = document.documentElement.lang === "ar";
    const name = f.get("name") || "";
    const subject = isAr ? `طلب من ${name}: ${f.get("type")}` : `Request from ${name}: ${f.get("type")}`;
    const lines = isAr
      ? [`مرحبًا توفيق، أنا ${name}.`, `نوع المشروع: ${f.get("type")}`, "", f.get("message"), "", f.get("email") ? `بريدي للرد: ${f.get("email")}` : ""]
      : [`Hi Tawfik, I'm ${name}.`, `Project type: ${f.get("type")}`, "", f.get("message"), "", f.get("email") ? `My email for a reply: ${f.get("email")}` : ""];
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n").trim())}`;
  });
});
