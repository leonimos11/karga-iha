function showPublicCalendar(address) {
  if (!address) return;
  let url;
  try { url = new URL(address); } catch { return; }
  if (url.origin !== "https://calendar.google.com" || url.pathname !== "/calendar/embed" || !url.searchParams.get("src")) return;
  const link = document.createElement("a");
  link.className = "textlink";
  const publicUrl = new URL("https://calendar.google.com/calendar/embed");
  publicUrl.searchParams.set("src", url.searchParams.get("src"));
  publicUrl.searchParams.set("mode", "AGENDA");
  publicUrl.searchParams.set("hl", "tr");
  publicUrl.searchParams.set("ctz", "Europe/Istanbul");
  link.href = publicUrl.href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  const frame = document.createElement("iframe");
  frame.src = publicUrl.href;
  frame.title = "Karga İHA herkese açık etkinlikleri";
  frame.loading = "lazy";
  frame.referrerPolicy = "no-referrer";
  document.getElementById("calendar").replaceChildren(frame, link);
  link.textContent = "Herkese açık takım takvimini aç ↗";

}
showPublicCalendar(window.kargaTakvimAdresi);

if (window.Lenis) {
  new window.Lenis({
    autoRaf: true,
    smoothWheel: true,
    lerp: 0.09,
    wheelMultiplier: 0.9,
    respectReducedMotion: true,
    prevent: element => element.matches("select, textarea"),
    virtualScroll: ({ deltaX, deltaY, event }) =>
      !event.shiftKey && Math.abs(deltaY) >= Math.abs(deltaX)
  });
}

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const reveals = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting);
    visible.forEach(({ target }, index) => {
      reveals.unobserve(target);
      if (reducedMotion.matches) return;
      const distance = target.matches("h2") ? 34 : 20;
      target.animate(
        [{ opacity: 0.25, translate: `0 ${distance}px` }, { opacity: 1, translate: "0 0" }],
        { duration: 720, delay: Math.min(index, 4) * 65, easing: "cubic-bezier(.2,.75,.25,1)", fill: "backwards" }
      );
    });
  }, { threshold: 0.12 });

  const targets = "main section h2, .split p, .work-card, .project-photo, .project-copy, .split li, .carousel, #mentor h3, .meet, footer .socials";
  document.querySelectorAll(targets).forEach(target => {
    if (target.getBoundingClientRect().top >= window.innerHeight) reveals.observe(target);
  });
}

const progress = document.querySelector(".reading-progress");
const menuSections = Array.from(document.querySelectorAll('header nav a[href^="#"]'), link => ({
  link,
  section: document.getElementById(link.hash.slice(1))
})).filter(({ section }) => section);
let scrollFrame = 0;
let currentLink;

function updateScrollIndicators() {
  scrollFrame = 0;
  const height = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.setProperty("--reading-progress", height > 0 ? Math.min(1, Math.max(0, window.scrollY / height)) : 0);
  const line = Math.max(window.innerHeight * .33, progress.getBoundingClientRect().bottom + 24);
  const visible = menuSections.findLast(({ section }) => section.getBoundingClientRect().top <= line)?.link;
  if (visible === currentLink) return;
  currentLink?.removeAttribute("aria-current");
  visible?.setAttribute("aria-current", "location");
  currentLink = visible;
}

function scheduleScrollIndicators() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollIndicators);
}

window.addEventListener("scroll", scheduleScrollIndicators, { passive: true });
window.addEventListener("resize", scheduleScrollIndicators);
scheduleScrollIndicators();

function playOpening() {
  if (reducedMotion.matches || location.hash) return;
  try {
    const directIntro = new URLSearchParams(location.search).get("intro") === "1"
      && performance.getEntriesByType("navigation")[0]?.type === "navigate";
    if (!directIntro && sessionStorage.getItem("karga-cinematic-seen")) return;
    sessionStorage.setItem("karga-cinematic-seen", "1");
  } catch {
    return;
  }

  const opening = document.createElement("div");
  opening.className = "flight-opening";
  const scene = document.createElement("div");
  scene.className = "flight-scene";
  scene.setAttribute("aria-hidden", "true");
  const mark = document.createElement("img");
  mark.src = "assets/karga-acik.webp";
  mark.alt = "";
  mark.width = 1192;
  mark.height = 525;
  const name = document.createElement("strong");
  name.textContent = "KARGA İHA";
  const motto = document.createElement("p");
  motto.textContent = document.querySelector(".hero h1").innerText.replace(/\s+/g, " ").trim();
  scene.append(mark, name, motto);
  opening.append(scene);

  function close() {
    clearTimeout(timeout);
    document.removeEventListener("keydown", onKeyDown);
    opening.remove();
  }
  function onKeyDown(event) {
    if (event.key === "Escape") close();
  }
  document.addEventListener("keydown", onKeyDown);
  opening.addEventListener("animationend", event => {
    if (event.target === opening && !event.pseudoElement) close();
  });
  document.documentElement.classList.add("has-played-opening");
  document.body.prepend(opening);

  // Measure both logos before the opening animation starts.
  mark.style.animation = "none";
  const start = mark.getBoundingClientRect();
  const hero = document.querySelector(".hero .plate img").getBoundingClientRect();
  opening.style.setProperty("--mark-x", (hero.left + hero.width / 2 - start.left - start.width / 2) + "px");
  opening.style.setProperty("--mark-y", (hero.top + hero.height / 2 - start.top - start.height / 2) + "px");
  opening.style.setProperty("--mark-scale", hero.width / start.width);
  mark.style.removeProperty("animation");
  const timeout = setTimeout(close, 4550);
}

playOpening();
