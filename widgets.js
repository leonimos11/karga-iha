const people = document.querySelector(".people");
const back = document.querySelector("#back");
const next = document.querySelector("#next");
function updateArrows() {
  back.disabled = people.scrollLeft < 2;
  next.disabled = people.scrollLeft >= people.scrollWidth - people.clientWidth - 2;
}
let frame = 0;
let destination = 0;
function stopSlide() {
  cancelAnimationFrame(frame);
  frame = 0;
  people.classList.remove("sliding");
}
function moveCard(direction) {
  const cards = people.children;
  if (cards.length < 2) return;
  const from = people.scrollLeft;
  const step = cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
  destination = Math.max(0, Math.min(people.scrollWidth - people.clientWidth, (frame ? destination : from) + direction * step));
  cancelAnimationFrame(frame);
  frame = 0;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    stopSlide();
    people.scrollLeft = destination;
    return;
  }
  people.classList.add("sliding");
  let start;
  function slide(now) {
    start ??= now;
    const progress = Math.min(1, (now - start) / 680);
    people.scrollLeft = from + (destination - from) * (1 - Math.cos(Math.PI * progress)) / 2;
    if (progress < 1) frame = requestAnimationFrame(slide);
    else stopSlide();
  }
  frame = requestAnimationFrame(slide);
}
people.addEventListener("pointerdown", stopSlide);
people.addEventListener("wheel", stopSlide, {passive:true});
back.onclick = () => moveCard(-1);
next.onclick = () => moveCard(1);
people.addEventListener("scroll", updateArrows, {passive:true});
window.addEventListener("resize", updateArrows);
updateArrows();

const languageLink = document.querySelector(".lang-switch");
languageLink.addEventListener("click", () => {
  const section = [...document.querySelectorAll("main section[id]")].reverse().find(el => el.getBoundingClientRect().top <= 100);
  languageLink.hash = section?.id || "ust";
});
