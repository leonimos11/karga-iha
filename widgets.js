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
  const step = cards[1].offsetLeft - cards[0].offsetLeft;
  destination = Math.max(0, Math.min(people.scrollWidth - people.clientWidth, (frame ? destination : from) + direction * step));
  stopSlide();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    people.scrollLeft = destination;
    return;
  }
  people.classList.add("sliding");
  const start = performance.now();
  function slide(now) {
    const progress = Math.min(1, (now - start) / 560);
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

const english = document.documentElement.lang === "en";
const locale = english ? "en-GB" : "tr-TR";
const languageLink = document.querySelector(".lang-switch");
languageLink.addEventListener("click", () => {
  const section = [...document.querySelectorAll("main section[id]")].reverse().find(el => el.getBoundingClientRect().top <= 100);
  languageLink.hash = section?.id || "ust";
});
const today = new Intl.DateTimeFormat("en-CA", { timeZone:"Europe/Istanbul", year:"numeric", month:"2-digit", day:"2-digit" }).formatToParts(new Date());
const part = name => Number(today.find(item => item.type === name).value);
const calendarMonth = new Date(part("year"), part("month") - 1, 1);
const initialMonth = calendarMonth.getTime();
const localToday = new Date(part("year"), part("month") - 1, part("day"));
let selectedDay = localToday;
const platform = document.querySelector("#platform");
const time = document.querySelector("#time");
function drawMonth() {
  document.querySelector("#month").textContent = calendarMonth.toLocaleDateString(locale,{month:"long",year:"numeric"});
  document.querySelector("#prevMonth").disabled = calendarMonth.getTime() === initialMonth;
  const days = document.querySelector("#days");
  days.replaceChildren();
  for (const weekday of (english ? ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"] : ["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"])) {
    const heading = document.createElement("b");
    heading.textContent = weekday;
    days.append(heading);
  }
  const count = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth()+1, 0).getDate();
  for (let day = 1; day <= count; day++) {
    const date = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), day);
    const cell = document.createElement("button");
    cell.type = "button";
    cell.disabled = date < localToday;
    cell.setAttribute("aria-label", date.toLocaleDateString(locale,{dateStyle:"full"}));
    cell.setAttribute("aria-pressed", String(+date === +selectedDay));
    cell.onclick = () => {
      days.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed","false");
      selectedDay = date;
      fillTimes();
      cell.setAttribute("aria-pressed","true");
      updateRequest();
    };
    cell.textContent = day;
    if (day === 1) cell.style.gridColumnStart = (calendarMonth.getDay()+6)%7+1;
    if (day === part("day") && calendarMonth.getMonth() === part("month")-1 && calendarMonth.getFullYear() === part("year")) cell.setAttribute("aria-current","date");
    days.append(cell);
  }
}
function changeMonth(step) {
  calendarMonth.setMonth(calendarMonth.getMonth()+step);
  drawMonth();
}
document.querySelector("#prevMonth").onclick = () => changeMonth(-1);
document.querySelector("#nextMonth").onclick = () => changeMonth(1);
drawMonth();
const boundaries = ["18:30","19:00","19:30","20:00","20:30","21:00"];
function futureSlot(start) {
  const [hour,minute] = start.split(":").map(Number);
  return Date.UTC(selectedDay.getFullYear(),selectedDay.getMonth(),selectedDay.getDate(),hour-3,minute) > Date.now();
}
function fillTimes() {
  time.replaceChildren(new Option(english ? "Select a time" : "Saat seçin", ""));
  for (let i=0; i<boundaries.length-1; i++) {
    const start = boundaries[i];
    if (futureSlot(start)) time.add(new Option(start + " – " + boundaries[i+1], start));
  }
  if (time.length === 1) time.options[0].text = english ? "Choose another day" : "Başka bir gün seçin";
}
function updateRequest() {
  const date = selectedDay.toLocaleDateString(locale,{dateStyle:"full"});
  document.querySelector("#summary").textContent = date + (time.value ? " · " + time.selectedOptions[0].text : "");
}
function updatePlatform() {
  const useCal = platform.value === "Google Meet";
  document.querySelector(".cal-live").hidden = !useCal;
  document.querySelector(".month").hidden = useCal;
  document.querySelector(".slots").hidden = useCal;
}
document.querySelector(".slots").addEventListener("submit", event => {
  event.preventDefault();
  if (!time.value || !futureSlot(time.value)) {
    fillTimes(); updateRequest(); time.reportValidity(); return;
  }
  const period = selectedDay.toLocaleDateString(locale,{dateStyle:"full"}) + ", " + time.selectedOptions[0].text;
  const subject = english ? "Meeting request – Microsoft Teams" : "Görüşme isteği – Microsoft Teams";
  const body = english ? "Hello Karga team, I would like to meet on Microsoft Teams on " + period + " (Istanbul time)." : "Merhaba Karga İHA Takımı, Microsoft Teams üzerinden görüşmek istiyorum. Önerdiğim zaman: " + period + " (İstanbul saati).";
  location.href = "mailto:karga.iha@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
});
time.addEventListener("change", updateRequest);
platform.addEventListener("change", updatePlatform);
fillTimes();
updatePlatform();
updateRequest();
