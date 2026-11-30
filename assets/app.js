// Interaktywność notatek (wspólna dla wszystkich stron)
(function () {
  const root = document.documentElement;
  const page = document.body.dataset.page;          // np. "01-logika" albo "index"
  const ALL = window.MD_CHAPTERS || [];
  const isDone = (id) => localStorage.getItem("md-done-" + id) === "1";

  // ---------- motyw
  document.getElementById("btn-theme").onclick = () => {
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    localStorage.setItem("md-theme", root.dataset.theme);
  };

  // ---------- pokaż/ukryj wszystkie rozwiązania
  const btnSol = document.getElementById("btn-sol");
  let solOpen = false;
  if (!document.querySelector("main details")) btnSol.style.display = "none";
  btnSol.onclick = () => {
    solOpen = !solOpen;
    document.querySelectorAll("main details").forEach((d) => (d.open = solOpen));
    btnSol.textContent = solOpen ? "Ukryj wszystkie rozwiązania" : "Pokaż wszystkie rozwiązania";
  };
  window.addEventListener("beforeprint", () => document.querySelectorAll("details").forEach((d) => (d.open = true)));

  // ---------- "rozdział przerobiony"
  const sec = document.querySelector("section.chapter");
  if (sec) {
    const lab = document.createElement("label");
    lab.className = "chapter-done";
    lab.innerHTML = '<input type="checkbox"> Rozdział przerobiony';
    const cb = lab.querySelector("input");
    cb.checked = isDone(page);
    cb.onchange = () => { localStorage.setItem("md-done-" + page, cb.checked ? "1" : "0"); marks(); };
    sec.appendChild(lab);
  }
  function marks() {
    document.querySelectorAll("nav.toc li.t1").forEach((li) => {
      const id = li.dataset.ch, a = li.querySelector("a");
      let m = a.querySelector(".done-mark");
      if (isDone(id) && !m) { m = document.createElement("span"); m.className = "done-mark"; m.textContent = "✓"; a.appendChild(m); }
      if (!isDone(id) && m) m.remove();
    });
    document.querySelectorAll(".card[data-ch]").forEach((c) => c.classList.toggle("is-done", isDone(c.dataset.ch)));
    const n = ALL.filter(isDone).length;
    document.getElementById("progress-txt").textContent = `Przerobione rozdziały: ${n} / ${ALL.length}`;
    const hp = document.querySelector(".home-progress>div");
    if (hp) hp.style.width = (100 * n / Math.max(1, ALL.length)) + "%";
  }
  marks();

  // ---------- podświetlanie aktywnej sekcji w spisie
  const links = [...document.querySelectorAll("nav.toc li.current a")];
  const byId = Object.fromEntries(links.map((a) => [a.hash.slice(1), a]));
  const heads = [...document.querySelectorAll("main h2[id]")];
  const bar = document.getElementById("readbar");
  function onScroll() {
    const h = document.documentElement;
    bar.style.width = (100 * h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) + "%";
    let cur = null;
    for (const x of heads) { if (x.getBoundingClientRect().top < 120) cur = x; else break; }
    links.forEach((a) => a.classList.remove("active"));
    if (cur && byId[cur.id]) byId[cur.id].classList.add("active");
  }
  document.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  document.querySelectorAll("nav.toc a").forEach((a) => a.addEventListener("click", () => document.querySelector("nav.toc").classList.remove("show")));
  const act = document.querySelector("nav.toc li.current");
  if (act) { const nv = document.querySelector("nav.toc"); nv.scrollTop = Math.max(0, act.offsetTop - 140); }

  // ---------- wyszukiwarka
  const q = document.getElementById("toc-search"), nav = document.querySelector("nav.toc");
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ł/g, "l");
  q.addEventListener("input", () => {
    const v = norm(q.value.trim());
    nav.classList.toggle("searching", !!v);
    document.querySelectorAll("nav.toc li.t1").forEach((li) => {
      let any = false;
      li.querySelectorAll("li.t2").forEach((t) => { const ok = !v || norm(t.textContent).includes(v); t.classList.toggle("hide", !ok); any = any || ok; });
      const self = !v || norm(li.querySelector("a").textContent).includes(v);
      li.classList.toggle("hide", !(self || any));
      if (self && v) li.querySelectorAll("li.t2").forEach((t) => t.classList.remove("hide"));
    });
  });
  let lastHit = null;
  q.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const v = norm(q.value.trim());
    if (!v) return;
    const els = [...document.querySelectorAll("main h1,main h2,main h3,main p,main li,main td")];
    const start = lastHit ? els.indexOf(lastHit) + 1 : 0;
    const hit = els.slice(start).concat(els.slice(0, start)).find((el) => norm(el.textContent).includes(v));
    if (!hit) return;
    lastHit = hit;
    const det = hit.closest("details");
    if (det) det.open = true;
    hit.scrollIntoView({ block: "center" });
    hit.style.outline = "2px solid var(--accent)";
    hit.style.borderRadius = "6px";
    setTimeout(() => (hit.style.outline = ""), 1800);
  });
})();
