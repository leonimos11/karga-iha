const people = document.querySelector(".people");
const back = document.querySelector("#back");
const next = document.querySelector("#next");
function updateArrows() {
  back.disabled = people.scrollLeft < 2;
  next.disabled = people.scrollLeft >= people.scrollWidth - people.clientWidth - 2;
}
const track = document.querySelector(".people-track");
let animation;
let destination;

function finishSlide() {
  if (!animation) return;
  animation.cancel();
  people.scrollLeft = destination;
  animation = undefined;
  people.classList.remove("sliding");
  updateArrows();
}

function movePair(direction) {
  if (animation || track.children.length < 3) return;
  const [first, , third] = track.children;
  const step = third.offsetLeft - first.offsetLeft;
  const from = people.scrollLeft;
  destination = Math.max(0, Math.min(people.scrollWidth - people.clientWidth, from + direction * step));
  if (Math.abs(destination - from) < 1) return;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  people.classList.add("sliding");
  animation = track.animate(
    [{ transform: "translateX(0px)" }, { transform: `translateX(${from - destination}px)` }],
    { duration: reducedMotion ? 320 : 720, easing: "cubic-bezier(.45, 0, .25, 1)", fill: "forwards" }
  );
  animation.onfinish = finishSlide;
}

people.addEventListener("pointerdown", finishSlide);
back.onclick = () => movePair(-1);
next.onclick = () => movePair(1);
people.addEventListener("scroll", updateArrows, {passive:true});
window.addEventListener("resize", () => {
  finishSlide();
  updateArrows();
});
updateArrows();

const languageLink = document.querySelector(".lang-switch");
languageLink.addEventListener("click", () => {
  const section = [...document.querySelectorAll("main section[id]")].reverse().find(el => el.getBoundingClientRect().top <= 100);
  languageLink.hash = section?.id || "ust";
});
