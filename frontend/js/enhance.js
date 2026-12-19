/* Enhancement layer — additive, does not touch script.js logic */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const add = (tag, id) => { const e = document.createElement(tag); if (id) e.id = id; document.body.appendChild(e); return e; };
  let mx = -999, my = -999;

  /* scroll progress, parallax glows, back-to-top */
  const bar = add("div", "scroll-progress"), top = add("button", "fx-top");
  top.type = "button"; top.textContent = "↑"; top.setAttribute("aria-label", "Back to top");
  top.onclick = () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  const onScroll = () => {
    const m = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${m > 0 ? scrollY / m : 0})`;
    document.documentElement.style.setProperty("--sy", scrollY);
    top.classList.toggle("fx-show", scrollY > 700);
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* tech marquee after hero */
  const hero = $(".hero");
  if (hero) {
    const words = ["HTML", "CSS", "JavaScript", "React", "Node.js", "Python", "MongoDB", "PostgreSQL", "AI", "Problem Solving"];
    const row = words.map(w => `<span>${w}</span><i>✦</i>`).join("");
    const m = document.createElement("div");
    m.className = "fx-marquee"; m.setAttribute("aria-hidden", "true");
    m.innerHTML = `<div>${row.repeat(2)}</div>`;
    hero.insertAdjacentElement("afterend", m);
  }

  /* pointer: hero parallax, cursor, tilt, spotlight, magnetic buttons */
  addEventListener("pointermove", e => {
    mx = e.clientX; my = e.clientY;
    document.documentElement.style.setProperty("--px", (mx / innerWidth - .5).toFixed(3));
    document.documentElement.style.setProperty("--py", (my / innerHeight - .5).toFixed(3));
  }, { passive: true });

  if (fine && !reduce) {
    const dot = add("div", "fx-dot"), ring = add("div", "fx-ring"); let rx = 0, ry = 0;
    (function f() { rx += (mx - rx) * .18; ry += (my - ry) * .18;
      dot.style.transform = `translate(${mx - 3.5}px,${my - 3.5}px)`;
      ring.style.transform = `translate(${rx - ring.offsetWidth / 2}px,${ry - ring.offsetHeight / 2}px)`;
      requestAnimationFrame(f); })();
    document.addEventListener("pointerover", e => ring.classList.toggle("fx-big", !!e.target.closest("a,button,.project-link,.skill-card,input,textarea")));

    $$(".project-link,.stat-card").forEach(c => {
      c.addEventListener("pointermove", e => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty("--mx", x * 100 + "%"); c.style.setProperty("--my", y * 100 + "%");
        if (c.classList.contains("project-link")) { c.style.setProperty("--ry", (x - .5) * 10 + "deg"); c.style.setProperty("--rx", (.5 - y) * 10 + "deg"); }
      });
      c.addEventListener("pointerleave", () => { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
    });

    $$(".btn,.social-btn,.theme-toggle,.text-link").forEach(b => {
      b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .25}px ${(e.clientY - r.top - r.height / 2) * .25}px`; });
      b.addEventListener("pointerleave", () => { b.style.translate = ""; });
    });
  }

  /* staggered entrance for grids + heading underline */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("fx-on", "fx-seen"); io.unobserve(e.target);
  }), { threshold: .12 });
  $$(".project-grid > *,.timeline-grid > *,.experience-grid > *,.stats > *,.skill-card").forEach((el, i) => {
    el.classList.add("fx-in"); el.style.setProperty("--d", i % 4); io.observe(el);
  });
  $$(".section,.contact-section").forEach(s => io.observe(s));
})();
