// Zetris – Webseite: Navigation, Logo aus Blöcken, fallende Steine, Einblenden, Bild-Zoom, Release-Links
(function () {
  const cols = ["#8a5cff", "#2fd6c1", "#ff5f86"];

  // gemeinsame Navigation und Fußzeile (eine Stelle für alle Seiten)
  const page = document.body.dataset.page;
  const gh = repoUrl();
  const links = [["index.html", "Home", "home"], ["setup.html", "Setup Guide", "setup"], ["faq.html", "FAQ", "faq"], ["changelog.html", "Changelog", "changelog"]];
  const nav = document.createElement("nav");
  nav.className = "top";
  nav.innerHTML = `<div class="wrap"><a class="brand" href="index.html"><img class="pixel" src="img/icon.png" alt="">ZETRIS</a>
    <button class="burger" aria-label="Menu">≡</button>
    <ul>${links.map(l => `<li><a href="${l[0]}" class="${l[2] === page ? "on" : ""}">${l[1]}</a></li>`).join("")}
    <li class="gh"><a href="${gh}" target="_blank" rel="noopener">GitHub</a></li></ul></div>`;
  document.body.prepend(nav);
  nav.querySelector(".burger").onclick = () => nav.querySelector("ul").classList.toggle("open");

  const foot = document.createElement("footer");
  foot.innerHTML = `<div class="wrap"><div>
      <p><b style="color:var(--dim)">Zetris</b> is an unofficial fan project for preservation and fun. It is not affiliated with, endorsed or sponsored by any rights holder of the original game.</p>
      <p>Zetris ships no game data. All graphics, music and game data are read at runtime from a ROM image that you dumped from a cartridge you own. Do not ask for ROMs – we cannot help with that.</p>
      <p>All trademarks belong to their respective owners.</p>
      <p class="legal"><b style="color:var(--dim)">License:</b> Zetris is freeware – free to download, play and share unchanged. The game's source code is not published.
        <b style="color:var(--dim)">Feedback &amp; bugs:</b> <a href="${gh}/issues" target="_blank" rel="noopener">open an issue on GitHub</a>.</p></div>
    <nav>${links.map(l => `<a href="${l[0]}">${l[1]}</a>`).join("")}<a href="${gh}" target="_blank" rel="noopener">GitHub</a></nav></div>`;
  document.body.append(foot);

  // Release- und Repo-Links aus der Pages-Adresse ableiten (name.github.io/repo)
  function repoUrl() {
    if (location.hostname.endsWith("github.io")) {
      const user = location.hostname.split(".")[0], repo = location.pathname.split("/")[1] || `${user}.github.io`;
      return `https://github.com/${user}/${repo}`;
    }
    return "https://github.com/";
  }
  document.querySelectorAll("[data-gh]").forEach(a => a.href = gh + (a.dataset.gh || ""));

  // Logo aus Blöcken
  const logo = document.querySelector(".logo-blocks");
  if (logo) {
    const rows = ["#### #### ### ###  # ####", "  #  #     #  #  # # #   ", " #   ###   #  ###  # ####", "#    #     #  # #  #    #", "#### ####  #  #  # # ####"];
    rows.forEach(r => [...r].forEach((ch, x) => {
      const i = document.createElement("i");
      if (ch === "#") { i.style.background = cols[Math.floor(x / 5) % 3]; i.style.animationDelay = (x / 5 | 0) * 0.18 + "s"; } else i.className = "e";
      logo.appendChild(i);
    }));
  }

  // fallende Steine im Hintergrund (sehr leise)
  const cv = document.createElement("canvas");
  cv.id = "rain";
  document.body.prepend(cv);
  const g = cv.getContext("2d");
  const shapes = [[[0,0],[1,0],[2,0],[3,0]], [[0,0],[1,0],[0,1],[1,1]], [[0,0],[1,0],[2,0],[1,1]], [[0,0],[0,1],[1,1],[2,1]], [[2,0],[0,1],[1,1],[2,1]], [[1,0],[2,0],[0,1],[1,1]], [[0,0],[1,0],[1,1],[2,1]]];
  let drops = [];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function size() {
    cv.width = innerWidth; cv.height = innerHeight;
    drops = Array.from({ length: Math.max(6, Math.round(innerWidth / 110)) }, () => newDrop(Math.random() * innerHeight));
  }
  function newDrop(y) { return { x: Math.random() * innerWidth, y, v: .25 + Math.random() * .6, s: shapes[Math.random() * 7 | 0], c: cols[Math.random() * 3 | 0], k: 10 + Math.random() * 8 }; }
  size(); addEventListener("resize", size);
  (function draw() {
    g.clearRect(0, 0, cv.width, cv.height);
    for (const d of drops) {
      g.globalAlpha = .09; g.fillStyle = d.c;
      for (const [cx, cy] of d.s) g.fillRect(Math.round(d.x + cx * d.k), Math.round(d.y + cy * d.k), d.k - 2, d.k - 2);
      if (!still) { d.y += d.v; if (d.y > cv.height + 60) Object.assign(d, newDrop(-60)); }
    }
    requestAnimationFrame(draw);
  })();

  // Abschnitte gleiten beim Scrollen herein
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }), { threshold: .1 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  // Bilder groß ansehen
  const zoom = document.createElement("div");
  zoom.id = "zoom"; zoom.innerHTML = "<img alt=''>";
  document.body.append(zoom);
  zoom.onclick = () => zoom.classList.remove("on");
  document.querySelectorAll(".gallery img").forEach(img => img.onclick = () => { zoom.querySelector("img").src = img.src; zoom.classList.add("on"); });
})();


/* Version auf den Download-Knöpfen und den direkten Download-Link vom neuesten GitHub-Release holen */
(function () {
  if (!window.fetch) return;
  fetch('https://api.github.com/repos/SeventeenKnight/zetris/releases/latest')
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (rel) {
      if (!rel || !rel.tag_name) return;
      var v = rel.tag_name.replace(/^v/i, '');
      document.querySelectorAll('.btn .sub').forEach(function (s) {
        s.textContent = s.textContent.replace(/V[0-9]+(?:[.][0-9]+)+/i, 'V' + v);
      });
      var zip = (rel.assets || []).filter(function (a) { return /\.zip$/i.test(a.name); })[0];
      if (!zip) return;
      document.querySelectorAll('[data-asset]').forEach(function (a) { a.href = zip.browser_download_url; });
      document.querySelectorAll('[data-asset-name]').forEach(function (n) { n.textContent = zip.name; });
    })
    .catch(function () {});
})();

/* Kopieren-Knöpfe */
document.querySelectorAll('.copy[data-copy]').forEach(function (b) {
  b.onclick = function () {
    var t = b.dataset.copy, done = function () { var o = b.textContent; b.textContent = 'COPIED'; setTimeout(function () { b.textContent = o; }, 1400); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, function () {});
  };
});
