/* v2: aurora, orbit, shapes, headline reveal, project filters, click burst */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };

  document.body.prepend(el("div", "fx-aurora", "<i></i><i></i><i></i>"));

  /* hero: morphing blob, floating shapes */
  const vis = $(".hero-visual"), frame = $(".hero-photo-frame");
  if (vis && frame) {
    vis.prepend(el("div", "fx-blob"));
  }
  const hero = $(".hero");
  if (hero) {
    hero.style.position = "relative";
    const sh = el("div", "fx-shapes");
    [["6%","12%","22px",".3","0s",1.2],["44%","6%","14px",".4","-2s",.8,"f"],["52%","78%","30px",".6","-4s",1.6],["92%","20%","18px","","-1s",1,"f"],["4%","82%","16px","30%","-3s",1.4],["70%","92%","12px","","-5s",.7,"f"]]
      .forEach(([x, y, s, br, dl, k, f]) => { const b = el("b", f || ""); b.style.cssText = `--x:${x};--y:${y};--s:${s};--dl:${dl};--k:${k * 12}${br ? ";--br:" + br : ""}`; sh.appendChild(b); });
    hero.prepend(sh);
  }

  /* word-by-word heading reveal */
  $$(".section-header h2,.section-copy h2,.contact-section h2,.cta-inner h2").forEach(h => {
    const t = h.textContent.trim(); h.setAttribute("aria-label", t);
    h.innerHTML = t.split(/\s+/).map((w, i) => `<span class="fx-w" aria-hidden="true" style="--i:${i}">${w}</span>`).join(" ");
  });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("fx-seen"); io.unobserve(e.target); } }), { threshold: .15 });
  $$(".section,.contact-section,.cta-band").forEach(s => io.observe(s));

  /* project filters */
  const grid = $(".project-grid");
  if (grid) {
    const bar = el("div", "fx-filters");
    bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Filter projects");
    [["all", "All"], ["ai", "AI"], ["web", "Web"], ["python", "Python"]].forEach(([k, l], i) => {
      const b = el("button", i ? "" : "on", l); b.type = "button"; b.dataset.f = k; bar.appendChild(b);
    });
    grid.before(bar);
    bar.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      $$("button", bar).forEach(x => x.classList.toggle("on", x === b));
      $$(".project-link", grid).forEach(p => {
        const show = b.dataset.f === "all" || (p.dataset.cats || "").split(" ").includes(b.dataset.f);
        p.hidden = !show;
        if (show) { p.classList.remove("fx-pop"); void p.offsetWidth; p.classList.add("fx-pop"); p.classList.add("fx-on"); }
      });
    });
  }

  /* click burst */
  if (!reduce) document.addEventListener("click", e => {
    if (!e.target.closest(".btn,.social-btn,.fx-filters button")) return;
    for (let i = 0; i < 12; i++) {
      const d = el("span", "fx-burst"), a = Math.PI * 2 * i / 12, v = 40 + Math.random() * 40;
      d.style.left = e.clientX - 4 + "px"; d.style.top = e.clientY - 4 + "px";
      d.style.background = ["#a78bfa", "#f0abfc", "#93c5fd", "#c4b5fd"][i % 4];
      document.body.appendChild(d);
      d.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v}px) scale(0)`, opacity: 0 }], { duration: 650, easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = () => d.remove();
    }
  });
})();
