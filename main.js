/* =====================================================================
   Gemeinsames Skript für alle Seiten – hier musst du nichts ändern.
   Die Inhalte stehen in der jeweiligen HTML-Datei (ganz unten).
   ===================================================================== */

function toEmbed(url) {
  if (!url) return null;
  let m;
  if ((m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/))) {
    const t = url.match(/[?&](?:t|start)=(\d+)/);
    return "https://www.youtube-nocookie.com/embed/" + m[1] + "?rel=0" + (t ? "&start=" + t[1] : "");
  }
  if ((m = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/)))
    return "https://player.vimeo.com/video/" + m[1] + (m[2] ? "?h=" + m[2] + "&" : "?") + "dnt=1";
  if ((m = url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/)))
    return "https://www.tiktok.com/player/v1/" + m[1] + "?description=0&music_info=0";
  return url;
}
/* Vorschaubild eines YouTube-Videos */
function ytThumb(url) {
  const m = url && url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  return m ? "https://i.ytimg.com/vi/" + m[1] + "/hqdefault.jpg" : null;
}
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
const pad = n => String(n).padStart(2, "0");

/* Schwarz-Weiß-Testbild, solange kein Video eingetragen ist */
function testcard(vertical) {
  const w = vertical ? 90 : 160, h = vertical ? 160 : 90, cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.36;
  let steps = "", grid = "";
  const sw = (r * 2) / 6;
  for (let i = 0; i < 6; i++) { const g = Math.round(255 - i * 51); steps += `<rect x="${cx - r + i * sw}" y="${cy - r * 0.18}" width="${sw}" height="${r * 0.36}" fill="rgb(${g},${g},${g})"/>`; }
  for (let x = 10; x < w; x += 10) grid += `<line x1="${x}" y1="0" x2="${x}" y2="${h}"/>`;
  for (let y = 10; y < h; y += 10) grid += `<line x1="0" y1="${y}" x2="${w}" y2="${y}"/>`;
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="${w}" height="${h}" fill="#4a4a4a"/><g stroke="#9a9a9a" stroke-width=".4">${grid}</g>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#000" stroke="#fff" stroke-width="1.2"/>
    <rect x="${cx - r}" y="${cy - r * 0.62}" width="${r * 2}" height="${r * 0.3}" fill="#fff"/>${steps}
    <rect x="${cx - r * 0.7}" y="${cy + r * 0.32}" width="${r * 1.4}" height="${r * 0.36}" fill="#000" stroke="#fff" stroke-width=".6"/>
    <text x="${cx}" y="${cy + r * 0.58}" text-anchor="middle" font-family="VT323, monospace" font-size="${r * 0.24}" fill="#fff">NO SIGNAL</text>
    <line x1="${cx}" y1="${cy - r}" x2="${cx}" y2="${cy + r}" stroke="#fff" stroke-width=".4" opacity=".6"/></svg>`;
}

/* Video, Vorschaubild oder Testbild */
function media(item) {
  const src = toEmbed(item.video);
  if (src) return `<div class="video"><iframe src="${esc(src)}" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="${esc(item.title)}"></iframe></div>`;
  if (item.image) return `<div class="video"><img src="${esc(item.image)}" alt="" loading="lazy"></div>`;
  return `<div class="video" title="Video-Link einfügen">${testcard(item.vertical)}</div>`;
}

function windowBox(item, filename, inner) {
  return `<div class="win${item.vertical ? " vertical" : ""}">
    <div class="titlebar"><span class="lights"><i></i><i></i><i></i></span>${esc(filename)}</div>
    <div class="win-body">${inner}<div class="player-bar">◀◀ ▶ ▮▮ ▶▶ <div class="prog"></div></div></div>
  </div>`;
}

/* Startseite: Kategorien */
function renderCategories(list, el) {
  el.innerHTML = list.map((c, i) => {
    const thumb = c.image || ytThumb(c.video);
    const inner = thumb
      ? `<a class="video thumb" href="${esc(c.link)}" aria-label="${esc(c.title)} ansehen"><img src="${esc(thumb)}" alt="" loading="lazy"><span class="play">▶</span></a>`
      : `<a class="video thumb" href="${esc(c.link)}" aria-label="${esc(c.title)} ansehen">${testcard(c.vertical).replace("NO SIGNAL", "▶ ANSEHEN")}</a>`;
    return `<article class="case">
    ${windowBox(c, c.file || "kategorie_" + pad(i + 1) + ".mov", inner)}
    <div class="info">
      <div class="num"><b>●</b> ${pad(i + 1)}</div>
      <h3>${esc(c.title)}</h3>
      <span class="tag">${esc(c.tag)}</span>
      <p>${esc(c.desc)}</p>
      <a class="btn dark" href="${esc(c.link)}">${esc(c.button || "Ansehen")}</a>
    </div>
  </article>`;
  }).join("");
}

/* Kurzinfos unter der Erklärung – nur was ausgefüllt ist */
function facts(p) {
  const rows = [["Für", p.client], ["Team", p.team], ["Datum", p.year], ["Tools", p.tools]].filter(r => r[1]);
  return rows.length ? `<dl class="facts">${rows.map(r => `<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join("")}</dl>` : "";
}

/* Unterseiten: einzelne Projekte */
function renderProjects(list, el) {
  el.innerHTML = list.map((p, i) => `<article class="case">
    ${windowBox(p, "projekt_" + pad(i + 1) + ".mov", media(p))}
    <div class="info">
      <div class="num"><b>●</b> ${pad(i + 1)}</div>
      <h3>${esc(p.title)}</h3>
      <span class="tag">${esc(p.role)}</span>
      <p>${esc(p.desc)}</p>
      ${facts(p)}
    </div>
  </article>`).join("");
}

/* Datum, Jahr, "zuletzt aktualisiert", Timecode */
(function () {
  const now = new Date();
  const months = ["JAN","FEB","MÄR","APR","MAI","JUN","JUL","AUG","SEP","OKT","NOV","DEZ"];
  const set = (id, t) => { const e = document.getElementById(id); if (e) e.textContent = t; };
  set("date", now.getDate() + " " + months[now.getMonth()] + " " + now.getFullYear());
  set("year", now.getFullYear());
  const mod = new Date(document.lastModified);
  set("updated", pad(mod.getDate()) + "." + pad(mod.getMonth() + 1) + "." + mod.getFullYear());

  const tc = document.getElementById("tc");
  if (!tc) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t0 = performance.now();
  (function tick() {
    const f = Math.floor((performance.now() - t0) / 40);
    tc.textContent = pad(Math.floor(f / 90000)) + ":" + pad(Math.floor(f / 1500) % 60) + ":" + pad(Math.floor(f / 25) % 60) + ":" + pad(f % 25);
    if (!reduce) requestAnimationFrame(tick);
  })();
})();
