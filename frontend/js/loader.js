/* Drives the speed read-out and ramps the road motion while the loader plays (4.6s, matches loader.css) */
(() => {
  const ld = document.getElementById("door-loader");
  if (!ld) return;
  const num = ld.querySelector("[data-speed]"), pct = ld.querySelector("[data-pct]"), arc = ld.querySelector(".ld-arc");
  const DUR = 4600, ease = t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  let t0 = null;
  const ramp = r => ld.querySelectorAll(".ld-lane,.ld-lamps i").forEach(el => el.getAnimations().forEach(a => (a.playbackRate = r)));
  const step = now => {
    if (t0 === null) t0 = now;
    const p = Math.min((now - t0) / DUR, 1), e = ease(p);
    num.textContent = Math.round(e * 240);
    pct.textContent = Math.round(p * 100) + "%";
    arc.style.strokeDashoffset = 212 * (1 - e);
    ramp(.5 + e * 3);
    if (p < 1 && document.getElementById("door-loader")) requestAnimationFrame(step);
  };
  const start = () => requestAnimationFrame(step);
  if (ld.classList.contains("is-driving")) start();
  else new MutationObserver((_, o) => { if (ld.classList.contains("is-driving")) { o.disconnect(); start(); } }).observe(ld, { attributes: true, attributeFilter: ["class"] });
})();
