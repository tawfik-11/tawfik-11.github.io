/* Home: colour shift between worlds. Clicking a door opens it, floods the screen
   with that world's colour from where you clicked, then the world loads.
   Plain links still work without JS, with a modifier key, and with reduced motion. */
(() => {
  const shift = document.querySelector(".shift");
  if (!shift || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.querySelectorAll(".door").forEach((door) => {
    door.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      const box = door.querySelector(".frame").getBoundingClientRect();
      shift.style.setProperty("--shift", door.dataset.color);
      shift.style.setProperty("--x", `${box.left + box.width / 2}px`);
      shift.style.setProperty("--y", `${box.top + box.height / 2}px`);
      door.classList.add("opening");
      requestAnimationFrame(() => shift.classList.add("go"));
      setTimeout(() => { location.href = door.href; }, 560);
    });
  });

  // coming back with the browser's back button: show the hallway again
  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    shift.classList.remove("go");
    document.querySelectorAll(".door.opening").forEach((d) => d.classList.remove("opening"));
  });
})();
