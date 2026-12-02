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
