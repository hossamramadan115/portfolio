const $ = (id) => document.getElementById(id);
const menu = $("menu-btn"), nav = $("nav-links");
menu?.addEventListener("click", () => nav.classList.toggle("show"));
if ($("year")) $("year").textContent = new Date().getFullYear();

document.querySelectorAll('a[href^="#"]').forEach((a) =>
  a.addEventListener("click", () => nav?.classList.remove("show")));

// active section in the nav
const links = [...document.querySelectorAll("#nav-links a")];
const setActive = () => {
  let id = "home";
  links.forEach((a) => {
    const s = document.querySelector(a.getAttribute("href"));
    if (s && s.getBoundingClientRect().top < innerHeight * 0.4) id = s.id;
  });
  if (innerHeight + scrollY >= document.body.scrollHeight - 2) id = "contact";
  links.forEach((a) => a.classList.toggle("active", a.hash === "#" + id));
};
addEventListener("scroll", setActive, { passive: true });
setActive();

// lightbox
const lb = $("sf-lightbox"), lbImg = $("sf-lb-img");
let list = [], current = 0;
const show = (i) => {
  current = (i + list.length) % list.length;
  lbImg.src = list[current].src;
  lbImg.alt = list[current].alt;
};
const toggle = (open) => {
  lb?.classList.toggle("open", open);
  lb?.setAttribute("aria-hidden", String(!open));
};
$("sf-close")?.addEventListener("click", () => toggle(false));
$("sf-lb-prev")?.addEventListener("click", () => show(current - 1));
$("sf-lb-next")?.addEventListener("click", () => show(current + 1));
lb?.addEventListener("click", (e) => { if (e.target === lb) toggle(false); });
addEventListener("keydown", (e) => {
  if (!lb?.classList.contains("open")) return;
  if (e.key === "Escape") toggle(false);
  if (e.key === "ArrowLeft") show(current - 1);
  if (e.key === "ArrowRight") show(current + 1);
});

// galleries
["sf", "th", "ve", "ys", "za", "fm", "md"].forEach((key) => {
  const track = $(key + "-track"), bar = $(key + "-bar");
  if (!track) return;
  const step = () => (track.querySelector("figure")?.offsetWidth || 220) + 20;
  $(key + "-prev")?.addEventListener("click", () => track.scrollBy({ left: -step() * 2, behavior: "smooth" }));
  $(key + "-next")?.addEventListener("click", () => track.scrollBy({ left: step() * 2, behavior: "smooth" }));
  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    if (bar) bar.style.width = (max > 0 ? Math.max(8, (track.scrollLeft / max) * 100) : 100) + "%";
  };
  track.addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  track.addEventListener("error", (e) => { e.target.closest("figure")?.remove(); update(); }, true);
  update();

  let down = false, x = 0, left = 0, moved = 0;
  track.addEventListener("pointerdown", (e) => {
    moved = 0;
    if (e.pointerType !== "mouse") return;
    down = true; x = e.clientX; left = track.scrollLeft;
  });
  addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - x;
    moved = Math.max(moved, Math.abs(dx));
    if (moved > 5) track.classList.add("dragging");
    track.scrollLeft = left - dx;
  });
  addEventListener("pointerup", () => { down = false; track.classList.remove("dragging"); });
  track.addEventListener("click", (e) => {
    const img = e.target.closest("figure")?.querySelector("img");
    if (!img || moved > 5 || !lb) return;
    list = [...track.querySelectorAll("img")];
    show(list.indexOf(img));
    toggle(true);
  });
});

// reveal + counters
const count = (el) => {
  const target = +el.dataset.count, start = performance.now();
  const tick = (now) => {
    const p = Math.min((now - start) / 1200, 1);
    el.textContent = Math.round(target * p);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add("in");
    en.target.querySelectorAll("[data-count]").forEach(count);
    io.unobserve(en.target);
  }), { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
} else {
  document.querySelectorAll("[data-count]").forEach((el) => (el.textContent = el.dataset.count));
}
