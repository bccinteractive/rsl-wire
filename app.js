"use strict";
/* RSL Wire. Reads the JSON files the bot writes to data/ and draws every page from them. Routes are plain hashes: #coach-texas, #game-830866058. */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const files = {}, get = n => files[n] ??= fetch(`data/${n}.json`).then(r => { if (!r.ok) throw Error(n); return r.json(); }).catch(e => { delete files[n]; throw e; });
/* A packed build (the preview) ships games, logs and images in a few big files; the normal build has one file each. */
const load = async n => { const k = D?.packed && n.match(/^(game|log)-/)?.[1]; if (!k) return get(n); const v = (await get(`pack-${k}`))[n]; if (!v) throw Error(n); return v; };
let PACK = {}; const src = p => PACK[p] || p;
const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
const f1 = v => v == null ? "–" : (Math.round(v * 10) / 10).toFixed(1), int = v => (v || 0).toLocaleString("en-US");
let D, C, by, my = null;
try { my = localStorage.getItem("rslwire.team"); } catch {}

const NAV = [["scores", "Scores", [["scores", "This week", "Every game, scores and lines"], ["best", "Best games", "The season's games, ranked"]]],
  ["coaches", "Coaches", [["coaches", "Standings", "Records against each other"], ["top25", "Top 25", "This week's poll"], ["power", "Power rankings", "Every coach, best to worst"], ["teamstats", "Team stats", "Offense, defense, ball control"], ["trophies", "Trophy room", "Every title, by coach"]]],
  ["stats", "Stats", [["stats", "Passing"], ["stats-rushing", "Rushing"], ["stats-receiving", "Receiving"], ["stats-defense", "Defense"], ["stats-blocking", "Blocking"], ["stats-kicking", "Kicking"], ["stats-punting", "Punting"], ["stats-returns", "Returns"]]],
  ["awards", "Awards", [["awards", "Heisman race", "Our candidates, by place"], ["awards-races", "Award races", "Maxwell, Biletnikoff and more"], ["awards-team", "All-RSL team", "Best season at each position"], ["awards-weekly", "Players of the week", "The latest weekly winners"]]],
  ["recruiting", "Recruiting", [["recruiting", "Class rankings", "Every coach's class"], ["recruiting-commits", "Commits", "Filter by stars, position, state"], ["recruiting-feed", "Latest", "Newest commits and flips"]]],
  ["news", "News", [["news", "All news"], ["news-recap", "Game recaps"], ["news-report", "The RSL Report"], ["news-analysis", "Analysis"]]],
  ["history", "History", [["history", "Champions", "Every national title"], ["trophies", "Trophy room", "Every title, by coach"], ["history-records", "Records", "Head-to-head bests"], ["history-brackets", "Playoff brackets", "Back to CFB 25"]]]];
const ICON = {home: "M3 11 12 4l9 7v9h-6v-6H9v6H3z", scores: "M3 5h18v14H3zM12 5v14M3 10h18", coaches: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6", stats: "M5 20v-8M12 20V4M19 20v-11", news: "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7", menu: "M4 7h16M4 12h16M4 17h16", x: "M6 6l12 12M18 6 6 18", down: "m6 9 6 6 6-6"};
const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;

/* ---------- small pieces ---------- */
const team = t => D.teams[t] || {id: "", ab: String(t).slice(0, 4).toUpperCase(), c: "333333", c2: "888888"};
const logo = (t, cls = "") => team(t).id && team(t).logo !== false ? `<img src="${src(`logos/${team(t).id}.png`)}" alt="" class="${cls}" loading="lazy" width="32" height="32">` : `<span class="${cls}"></span>`;
const hex = t => "#" + team(t).c;
const ab = t => esc(team(t).ab);
const coachOf = t => by[t]?.coach;
const sideCoach = s => s.c || coachOf(s.t) || "CPU";   // s.c: who coached then, when it isn't today's coach
const curRank = t => D.top25.find(x => x.t === t)?.r;
const rk = r => r ? `<span class="rk">${r}</span>` : "";
const cHref = t => by[t] ? `#coach-${by[t].slug}` : null;
const link = (href, html, cls = "") => href ? `<a href="${href}" class="${cls}">${html}</a>` : `<span class="${cls}">${html}</span>`;
const isMy = (...ts) => my && ts.includes(my);
const who = (t, sub) => link(cHref(t), `${logo(t)}<span><b>${esc(coachOf(t) || t)}</b><small>${esc(sub ?? t)}</small></span>`, "who");
const player = (p, sub) => link(`#player-${p.k}`, `${logo(p.t)}<span><b>${esc(p.n)}</b><small>${esc(sub ?? `${p.p} · ${p.t}`)}</small></span>`, "who");
const sec = (title, body, more = "", id = "") => body ? `<section class="sec"${id && ` id="${id}"`}><header><h2>${title}</h2>${more}</header>${body}</section>` : "";
const seg = (items, cur) => `<nav class="seg" aria-label="Sections">${items.map(([h, l]) => `<a href="#${h}"${h === cur ? ' aria-current="page"' : ""}>${l}</a>`).join("")}</nav>`;
const pill = (id, items, cur) => `<div class="pill" id="${id}">${items.map(([v, l]) => `<button data-v="${v}" aria-pressed="${v === cur}">${l}</button>`).join("")}</div>`;
const wlabel = w => D.games.find(g => g.w === w)?.wl || `Week ${w - 1}`;
const won = (g, t) => (g.a.t === t) === (g.a.s > g.h.s);
const gHref = g => g.hh ? `#game-${g.k}` : null;
const star = n => `<span class="stars" aria-label="${n} star">${"★".repeat(n)}</span>`;

function card(g, big) {
  const done = g.f, lose = s => done && s.s < (s === g.a ? g.h : g.a).s ? " lost" : "";
  const st = done ? (g.sim ? "Final, simmed" : "Final") : g.w === D.week ? "Not played yet" : g.wl;
  if (big && !done) return `<a class="game big${isMy(g.a.t, g.h.t) ? " my" : ""}" href="${gHref(g)}" style="--a:${hex(g.a.t)};--b:${hex(g.h.t)}"><div class="st"><span>Game of the week</span><span>${st}</span></div>
    <div class="vs">${[g.a, g.h].map(s => `<div>${logo(s.t)}<b>${rk(s.r)}${esc(s.t)}</b><small>${esc(coachOf(s.t))}, ${esc(by[s.t]?.record)}</small></div>`).join('<div class="mid">at</div>')}</div>
    <div class="ft">Pete has ${esc(g.line || "no line yet")}</div></a>`;
  const row = s => `<div class="tm${lose(s)}">${logo(s.t)}<div><b>${rk(s.r)}${esc(s.t)}</b><small>${esc(sideCoach(s))}${done || !by[s.t] ? "" : ", " + esc(by[s.t].record)}</small></div>${done ? `<span class="sc">${s.s}</span>` : ""}</div>`;
  const ft = done ? g.title && esc(g.title) : g.line && `Pete has ${esc(g.line)}`;
  const body = `<div class="st"><span>${st}</span><span>${g.gotw ? "Game of the week" : ""}</span></div>${row(g.a)}${row(g.h)}${ft ? `<div class="ft">${ft}</div>` : ""}`;
  return link(gHref(g), body, `game${isMy(g.a.t, g.h.t) ? " my" : ""}`);
}

/* sortable tables: cols = {h, v(row) sort value, c(row) cell html, n: number column, ok(row): enough volume to rank} */
const tables = {};
function table(id, cols, rows, o = {}) {
  const T = tables[id] = {cols, rows, o, sort: o.sort ?? null, desc: o.desc ?? true, show: o.page || 50};
  return `<div data-table="${id}">${draw(id, T)}</div>`;
}
function draw(id, T) {
  let rows = T.rows.slice();
  if (T.sort != null) {
    const c = T.cols[T.sort], v = r => c.v(r);
    if (c.ok) rows = rows.filter(c.ok);
    rows.sort((a, b) => { const x = v(a), y = v(b); if (x == null) return y == null ? 0 : 1; if (y == null) return -1;
      return (typeof x === "string" ? x.localeCompare(y) : x - y) * (T.desc ? -1 : 1); });
  }
  const cut = rows.slice(0, T.show);
  return `<div class="scroll"><table><thead><tr>${T.cols.map((c, i) => `<th scope="col" class="${c.n ? "n" : ""}${c.name ? " name" : ""}"${c.w ? ' style="width:1%"' : ""}${T.sort === i ? ` aria-sort="${T.desc ? "descending" : "ascending"}"` : ""}>${c.v ? `<button data-sort="${i}"${c.t ? ` title="${esc(c.t)}"` : ""}>${c.h}</button>` : c.h}</th>`).join("")}</tr></thead>
  <tbody>${cut.map((r, j) => `<tr class="${T.o.my?.(r) ? "my" : ""}">${T.cols.map((c, i) => `<td class="${c.n ? "n" : ""}${c.name ? " name" : ""}${T.sort === i ? " on" : ""}">${c.c ? c.c(r, j) : esc(c.v(r) ?? "–")}</td>`).join("")}</tr>`).join("") || `<tr><td colspan="${T.cols.length}" class="muted">${T.o.empty || "Nothing here yet."}</td></tr>`}</tbody></table></div>${rows.length > T.show ? `<button class="btn more" data-more>Show more (${rows.length - T.show} left)</button>` : ""}`;
}
document.addEventListener("click", e => {
  const box = e.target.closest("[data-table]"), T = box && tables[box.dataset.table]; if (!T) return;
  const s = e.target.closest("[data-sort]");
  if (s) { const i = +s.dataset.sort; T.desc = T.sort === i ? !T.desc : !(T.cols[i].low || typeof T.cols[i].v(T.rows[0] || {}) === "string"); T.sort = i; }
  else if (e.target.closest("[data-more]")) T.show += 50; else return;
  const x = $(".scroll", box).scrollLeft; box.innerHTML = draw(box.dataset.table, T); $(".scroll", box).scrollLeft = x;
  if (s) $(`[data-sort="${s.dataset.sort}"]`, box).focus();
});

/* ---------- player stat categories ---------- */
const div = (a, b, m = 1) => b ? m * a / b : null;
const S = (k, h, t) => ({h, t, n: 1, v: p => p.x[k] || 0, c: p => int(p.x[k])}), R = (h, t, fn, min) => ({h, t, n: 1, v: p => fn(p.x), c: p => f1(fn(p.x)), ok: p => min(p.x) && fn(p.x) != null});
const CAT = {
  passing: {l: "Passing", has: x => x.att, sort: 1, min: "Rates need 5 attempts a game.", cols: [
    S("py", "Yards"), S("ptd", "TD", "Touchdowns"), S("int", "Int", "Interceptions"), {h: "Cmp/Att", n: 1, v: p => p.x.att, c: p => `${p.x.cmp || 0}/${p.x.att}`},
    R("Pct", "Completion percentage", x => div(x.cmp || 0, x.att, 100), x => x.att >= 5 * x.gp), R("Y/A", "Yards per attempt", x => div(x.py || 0, x.att), x => x.att >= 5 * x.gp),
    R("Rating", "Passer rating, college formula", x => div(8.4 * (x.py || 0) + 330 * (x.ptd || 0) + 100 * (x.cmp || 0) - 200 * (x.int || 0), x.att), x => x.att >= 5 * x.gp), S("plg", "Long")]},
  rushing: {l: "Rushing", has: x => x.car, sort: 2, min: "Average needs 3 carries a game.", cols: [S("car", "Att", "Carries"), S("ry", "Yards"), R("Avg", "Yards per carry", x => div(x.ry || 0, x.car), x => x.car >= 3 * x.gp), S("rtd", "TD", "Touchdowns"), S("rlg", "Long"), S("bt", "Broken", "Broken tackles"), S("yac", "After hit", "Yards after first hit"), S("fum", "Fum", "Fumbles")]},
  receiving: {l: "Receiving", has: x => x.rec, sort: 2, min: "Average needs 1 catch a game.", cols: [S("rec", "Rec", "Catches"), S("rcy", "Yards"), R("Avg", "Yards per catch", x => div(x.rcy || 0, x.rec), x => x.rec >= x.gp), S("rctd", "TD", "Touchdowns"), S("rclg", "Long"), S("ryac", "YAC", "Yards after catch"), S("drp", "Drops")]},
  defense: {l: "Defense", has: x => x.tkl || x.sck || x.di || x.pd, sort: 1, cols: [S("tkl", "Tackles"), S("solo", "Solo"), S("tfl", "TFL", "Tackles for loss"), {...S("sck", "Sacks"), c: p => p.x.sck ? +p.x.sck : 0}, S("di", "Int", "Interceptions"), S("pd", "PD", "Passes defended"), S("ff", "FF", "Forced fumbles"), S("fr", "FR", "Fumble recoveries"), S("dtd", "TD", "Touchdowns")]},
  blocking: {l: "Blocking", has: x => x.pan || x.ska, sort: 1, cols: [S("pan", "Pancakes"), S("ska", "Sacks allowed")]},
  kicking: {l: "Kicking", has: x => x.fga || x.xpa, sort: 5, cols: [{h: "FG", n: 1, v: p => p.x.fgm || 0, c: p => `${p.x.fgm || 0}/${p.x.fga || 0}`}, {h: "FG pct", n: 1, v: p => div(p.x.fgm || 0, p.x.fga, 100), c: p => p.x.fga ? f1(100 * (p.x.fgm || 0) / p.x.fga) : "–"}, S("fgl", "Long"), {h: "XP", t: "Extra points", n: 1, v: p => p.x.xpm || 0, c: p => `${p.x.xpm || 0}/${p.x.xpa || 0}`}, {h: "Points", n: 1, v: p => 3 * (p.x.fgm || 0) + (p.x.xpm || 0)}]},
  punting: {l: "Punting", has: x => x.pnt, sort: 2, cols: [S("pnt", "Punts"), {h: "Avg", t: "Yards per punt", n: 1, v: p => div(p.x.pnty || 0, p.x.pnt), c: p => f1(div(p.x.pnty || 0, p.x.pnt))}, S("pntl", "Long"), S("p20", "In 20", "Downed inside the 20")]},
  returns: {l: "Returns", has: x => x.kr || x.pr, sort: 2, cols: [S("kr", "KR", "Kick returns"), S("kry", "KR yards"), S("krtd", "KR TD"), S("pr", "PR", "Punt returns"), S("pry", "PR yards"), S("prtd", "PR TD")]}};
const mainCat = p => ({QB: "passing", HB: "rushing", FB: "rushing", WR: "receiving", TE: "receiving", K: "kicking", P: "punting", LT: "blocking", LG: "blocking", C: "blocking", RG: "blocking", RT: "blocking"}[p.p] || "defense");
const using = (ps, scope) => ps.map(p => ({...p, x: scope === "h" ? p.h : p.s}));
function statTable(id, ps, cat, o = {}) {
  const K = CAT[cat], rows = ps.filter(p => K.has(p.x));
  return table(id, [{h: "Player", name: 1, c: p => player(p, o.team ? p.p : undefined)}, ...K.cols, {h: "GP", t: "Games played", n: 1, v: p => p.x.gp || 0}], rows, {sort: K.sort, my: p => !o.team && isMy(p.t), empty: "Nobody has recorded one yet."});
}

/* ---------- pages ---------- */
function meStrip() {
  const c = by[my];
  if (!c) return `<div class="me" style="--a:#6b5423"><div class="nx"><b>Make this page yours</b><span>Pick your team to pin your next game here.</span></div><button class="btn gold" data-pick>Pick my team</button></div>`;
  const g = D.games.find(g => !g.f && g.w >= D.week && (g.a.t === my || g.h.t === my)), last = D.games.filter(g => g.f && (g.a.t === my || g.h.t === my)).at(-1);
  const o = g && (g.a.t === my ? g.h : g.a), w = last && won(last, my), lo = last && (last.a.t === my ? last.h : last.a), ls = last && (last.a.t === my ? last.a : last.h);
  return `<div class="me" style="--a:${hex(my)}">${logo(my)}<div class="nx"><b>${g ? `${g.wl}: ${g.a.t === my ? "at" : "vs"} ${o.r ? `No. ${o.r} ` : ""}${esc(o.t)}` : "Regular season complete"}</b><span>${g ? `${o.t in by ? esc(coachOf(o.t)) : "CPU"}${g.line ? `. Pete has ${esc(g.line)}` : ""}. ` : ""}${last ? `Last out: ${w ? "beat" : "lost to"} ${esc(lo.t)} ${w ? `${ls.s}-${lo.s}` : `${lo.s}-${ls.s}`}.` : ""}</span></div>
  <div class="kv"><div><b>${esc(c.record)}</b><span>Record</span></div><div><b>${esc(c.h2h)}</b><span>vs coaches</span></div><div><b>${c.rank ? "#" + c.rank : "NR"}</b><span>Poll</span></div></div>${g && g.hh ? `<a class="btn" href="${gHref(g)}">Matchup</a>` : ""}<a class="btn" href="${cHref(my)}">My page</a></div>`;
}
const leadCard = g => `<a class="lead" href="#game-${g.k}"><div class="art" style="--a:${hex(g.a.t)};--b:${hex(g.h.t)}">${logo(g.a.t)}<span><b class="${g.a.s < g.h.s ? "dim" : ""}">${g.a.s}</b><b class="${g.h.s < g.a.s ? "dim" : ""}">${g.h.s}</b></span>${logo(g.h.t)}</div><div class="tx"><h2>${esc(g.title)}</h2><p>${g.wl}${g.why?.length ? `. ${esc(g.why.join(", ").replace(/^./, c => c.toUpperCase()))}` : ""}</p></div></a>`;
const newsRow = s => {
  const g = s.type === "recap" && D.games.find(g => g.k === s.id), h = s.type === "history" && s.title.match(/: (.+) Wins/)?.[1];
  const ic = g ? logo(g.a.t) + logo(g.h.t) : h && team(h).id ? logo(h) : `<img src="assets/rsl_icon.png" alt="" width="38" height="38">`;
  const kind = {recap: "Recap", report: "The RSL Report", analysis: "Analysis", history: "Playoff bracket"}[s.type];
  return `<a href="${g || s.type === "recap" ? `#game-${s.id}` : `#story-${s.id}`}"><span class="ic">${ic}</span><span><h3>${esc(s.title.replace(/ · 2030 · /, ", "))}</h3><p>${kind}${g ? `, ${g.wl}` : ""}</p></span></a>`;
};
const standRow = (c, i, v) => `<a class="row${isMy(c.team) ? " my" : ""}" href="${cHref(c.team)}">${logo(c.team)}<span><b>${esc(c.coach)}</b><small>${rk(c.rank)}${esc(c.team)}</small></span><span class="v">${v}</span></a>`;

async function home() {
  const P = await load("players"), rec = await load("recruiting"), wk = D.games.filter(g => g.w === D.week), hh = wk.filter(g => g.hh), left = wk.filter(g => !g.f).length;
  hh.sort((a, b) => !!b.gotw - !!a.gotw || a.f - b.f);
  const titled = D.games.filter(g => g.title && !g.sim), lw = Math.max(...titled.filter(g => g.w < D.week).map(g => g.w)), top = titled.filter(g => g.w >= lw).sort((a, b) => (b.best || 0) - (a.best || 0))[0];
  const last = titled.filter(g => g.w >= lw && g !== top).reverse().slice(0, 6);
  const lead = (k, l, n = 3) => `<div><h3>${l}</h3><div class="list">${P.filter(p => p.s[k]).sort((a, b) => b.s[k] - a.s[k]).slice(0, n).map(p => `<a class="row${isMy(p.t) ? " my" : ""}" href="#player-${p.k}">${logo(p.t)}<span><b>${esc(p.n)}</b><small>${p.p}, ${esc(coachOf(p.t))}'s ${esc(p.t)}</small></span><span class="v">${int(p.s[k])}</span></a>`).join("")}</div></div>`;
  return ["RSL Wire", `<div class="wrap">${meStrip()}<div class="cols mix"><div class="col">
    <section class="sec"><header><h1>${esc(D.label)}</h1><a class="link" href="#scores">All scores</a></header>
      <p>${left ? `<b>${left} of ${wk.length} games left</b> <span class="muted">before the league can advance.</span>` : `<b>Every game is in.</b> <span class="muted">All ${wk.length} are final.</span>`}</p><div class="prog" role="img" aria-label="${wk.length - left} of ${wk.length} games played" style="margin-bottom:18px"><i style="width:${100 * (wk.length - left) / wk.length}%"></i></div>
      <div class="games">${hh.map(g => card(g, g.gotw)).join("") || '<p class="muted">No coaches play each other this week.</p>'}</div></section>
    ${sec("Latest recaps", `<div class="news">${last.map(g => newsRow({type: "recap", id: g.k, title: g.title})).join("")}</div>`, '<a class="link" href="#news">All news</a>')}
    ${sec("Stat leaders", `<div class="two">${lead("py", "Passing yards")}${lead("ry", "Rushing yards")}${lead("rcy", "Receiving yards")}${lead("sck", "Sacks")}</div>`, '<a class="link" href="#stats">All stats</a>')}
  </div><div class="col">
    ${top ? `<div class="o2">${sec("Top story", leadCard(top))}</div>` : ""}
    ${sec("Head-to-head standings", `<div class="list">${C.slice(0, 10).map((c, i) => standRow(c, i, c.h2h)).join("")}</div>`, '<a class="link" href="#coaches">Full table</a>')}
    ${sec("New commits", `<div class="list">${rec.feed.filter(x => x.t).slice(0, 6).map(x => `<a class="row${isMy(x.t) ? " my" : ""}" href="${cHref(x.t)}-recruits">${logo(x.t)}<span><b>${esc(x.n)}</b><small>${x.p} to ${esc(x.t)}</small></span>${star(x.s)}</a>`).join("")}</div>`, '<a class="link" href="#recruiting">Recruiting</a>')}
  </div></div></div>`];
}

function scores(a) {
  const weeks = [...new Set(D.games.map(g => g.w))].sort((x, y) => x - y), w = +a || D.week, i = weeks.indexOf(w), gs = D.games.filter(g => g.w === w), hh = gs.filter(g => g.hh), cpu = gs.filter(g => !g.hh);
  hh.sort((x, y) => !!y.gotw - !!x.gotw); cpu.sort((x, y) => y.f - x.f);
  return [`${wlabel(w)} scores`, `<div class="wrap">${seg([["scores", "Week by week"], ["best", "Best games"]], "scores")}<div class="head"><h1>${esc(wlabel(w))} scores</h1><div class="filters" style="margin:0">
    ${i > 0 ? `<a class="btn" href="#scores-${weeks[i - 1]}">Previous</a>` : ""}<label class="sr" for="wk">Week</label><select id="wk">${weeks.map(x => `<option value="${x}"${x === w ? " selected" : ""}>${esc(wlabel(x))}${x === D.week ? " (now)" : ""}</option>`).join("")}</select>${i < weeks.length - 1 ? `<a class="btn" href="#scores-${weeks[i + 1]}">Next</a>` : ""}</div></div>
    <div class="stack">${sec("Coach vs coach", `<div class="games">${hh.map(g => card(g)).join("") || '<p class="muted">No head-to-head games this week.</p>'}</div>`)}${sec("Against the CPU", cpu.length ? `<div class="games">${cpu.map(g => card(g)).join("")}</div>` : "")}</div></div>`,
    () => $("#wk").onchange = e => location.hash = `scores-${e.target.value}`];
}

function bestGames() {
  const gs = D.games.filter(g => g.best != null).sort((a, b) => b.best - a.best);
  return ["Best games", `<div class="wrap">${seg([["scores", "Week by week"], ["best", "Best games"]], "best")}<div class="head"><div><h1>Best games of ${D.season}</h1><p class="muted">Every head-to-head final, scored on closeness, upsets, comebacks, ranks and overtime.</p></div></div>${table("best", [
    {h: "Score", n: 1, w: 1, v: g => g.best, c: g => Math.round(g.best)}, {h: "Game", name: 1, c: g => { const [w, l] = g.a.s > g.h.s ? [g.a, g.h] : [g.h, g.a]; return `<a class="who" href="#game-${g.k}">${logo(w.t)}<span><b>${rk(w.r)}${ab(w.t)} ${w.s}, ${rk(l.r)}${ab(l.t)} ${l.s}</b><small>${esc(sideCoach(w))} over ${esc(sideCoach(l))}</small></span></a>`; }},
    {h: "Why", c: g => `<span class="muted">${esc(g.why.join(", ") || `${Math.abs(g.a.s - g.h.s)}-point win`)}</span>`}, {h: "Week", v: g => g.w, c: g => esc(g.wl.replace("Week ", "")), n: 1}], gs, {sort: 0, my: g => isMy(g.a.t, g.h.t), page: 25})}</div>`];
}

/* two-sided bars: better side in gold */
const tape = rows => `<div class="tape">${rows.map(([l, a, b, show, low]) => { const m = Math.max(Math.abs(a), Math.abs(b)) || 1, A = a === b ? 0 : (a > b) !== !!low, w = v => Math.max(2, 100 * Math.abs(v) / m); return `<div class="tp"><span class="l">${l}</span><b class="${A ? "on" : ""}">${show(a)}</b><div class="bars"><span><i class="${A ? "on" : ""}" style="width:${w(a)}%"></i></span><span><i class="${!A && a !== b ? "on" : ""}" style="width:${w(b)}%"></i></span></div><b class="${!A && a !== b ? "on" : ""}">${show(b)}</b></div>`; }).join("")}</div>`;
const clock = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
const form = t => `<div class="form">${D.games.filter(g => g.f && (g.a.t === t || g.h.t === t)).slice(-5).map(g => `<i class="${won(g, t) ? "w" : "l"}">${won(g, t) ? "W" : "L"}</i>`).join("")}</div>`;

async function game(k) {
  const g = D.games.find(g => g.k === k && g.hh); if (!g) { const s = D.stories.find(s => s.id === k); return s ? page(s.path) : missing("That game isn't on the Wire."); }
  const [a, h] = [g.a, g.h], ca = by[a.t], ch = by[h.t], t = [a.t, h.t];
  const side = s => link(cHref(s.t), `${logo(s.t)}<div class="nm">${rk(s.r)}${esc(s.t)}</div><small>${esc(sideCoach(s))}${g.f ? "" : `, ${esc(by[s.t].record)}`}</small>`);
  const hero = `<div class="hero" style="--a:${hex(a.t)};--b:${hex(h.t)}"><div class="wrap sb">${side(a)}<div class="mid">${g.f ? `<div class="scs"><span class="${a.s < h.s ? "dim" : ""}">${a.s}</span><span class="${h.s < a.s ? "dim" : ""}">${h.s}</span></div><p>Final, ${esc(g.wl)}${g.sim ? ", simmed" : ""}</p>` : `<div class="at">at</div><p>${esc(g.wl)}${g.gotw ? "<br>Game of the week" : ""}${g.line ? `<br>Pete has ${esc(g.line)}` : ""}</p>`}</div>${side(h)}</div></div>`;
  const [sa, sh] = g.ser || [0, 0], series = sa + sh ? `${sa === sh ? `Series tied ${sa}-${sh}` : `${esc(sideCoach(sa > sh ? a : h))} leads the series ${Math.max(sa, sh)}-${Math.min(sa, sh)}`} (2030 only)` : "First meeting on record (2030 only)";
  if (!g.f) {
    const P = using(await load("players"), "s"), spec = [["ppg", "Points per game", 0], ["papg", "Points allowed", 1], ["yds", "Yards per game", 0], ["oyds", "Yards allowed", 1], ["pas", "Passing yards", 0], ["rush", "Rushing yards", 0], ["third", "3rd down conversions", 0, v => Math.round(v) + "%"], ["give", "Turnovers", 1], ["take", "Takeaways", 0]];
    const best = (tm, key) => P.filter(p => p.t === tm && p.x[key]).sort((x, y) => y.x[key] - x.x[key])[0];
    const watch = tm => `<div><h3 style="margin-bottom:6px">${esc(tm)}</h3><div class="list">${[["py", "passing yards"], ["ry", "rushing yards"], ["rcy", "receiving yards"], ["tkl", "tackles"], ["sck", "sacks"]].map(([key, l]) => { const p = best(tm, key); return p ? `<a class="row" href="#player-${p.k}">${logo(tm)}<span><b>${esc(p.n)}</b><small>${p.p}, ${l}</small></span><span class="v">${int(p.x[key])}</span></a>` : ""; }).join("")}</div></div>`;
    return [`${a.t} at ${h.t}`, `${hero}<div class="wrap"><h1 class="sr">${esc(a.t)} at ${esc(h.t)}, ${esc(g.wl)}</h1><div class="cols"><div class="col">${ca.stats.ppg != null && ch.stats.ppg != null ? sec("How they match up", tape(spec.filter(([x]) => ca.stats[x] != null && ch.stats[x] != null).map(([x, l, low, sh]) => [l, ca.stats[x], ch.stats[x], sh || (v => f1(v)), low])) + '<p class="note">Season averages. The better number is in gold.</p>') : ""}${sec("Players to watch", `<div class="two">${watch(a.t)}${watch(h.t)}</div>`)}</div>
    <div class="col">${sec("The series", `<p>${series}</p>`)}${sec("Last five", t.map(x => `<div class="row">${logo(x)}<span><b>${esc(coachOf(x))}</b><small>${esc(by[x].streak ? `Streak: ${by[x].streak}` : "")}</small></span>${form(x)}</div>`).join(""))}${sec("Record vs coaches", t.map(x => `<div class="row">${logo(x)}<b>${esc(coachOf(x))}</b><span class="v">${esc(by[x].h2h)}</span></div>`).join(""))}<p class="note">After the game is played, this page becomes the recap and box score.</p></div></div></div>`];
  }
  const b = await load(`game-${k}`).catch(() => ({})), r = b.recap, ot = b.q && (b.q[0][4] || b.q[1][4]);
  const line = b.q ? `<div class="scroll"><table><thead><tr><th>Team</th>${["1", "2", "3", "4", ...(ot ? ["OT"] : []), "Total"].map(x => `<th class="n">${x}</th>`).join("")}</tr></thead><tbody>${[a, h].map((s, i) => `<tr><td><span class="who">${logo(s.t)}<b>${ab(s.t)}</b></span></td>${b.q[i].slice(0, ot ? 5 : 4).map(q => `<td class="n">${q}</td>`).join("")}<td class="n on">${s.s}</td></tr>`).join("")}</tbody></table></div>` : "";
  const ts = b.ts, tr = ts && [["Total yards", "offYardsGained"], ["Passing yards", "offPassYards"], ["Rushing yards", "offRushYards"], ["First downs", "offFirstdown"], ["Yards per play", "offYardsPerPlay", 0, f1], ["Turnovers", "turnovers", 1], ["Penalty yards", "penaltyYards", 1], ["Time of possession", "possessionSeconds", 0, clock]].map(([l, key, low, sh]) => [l, ts[0][key], ts[1][key], sh || (v => int(v)), low]);
  if (tr) tr.splice(4, 0, ["3rd down", div(ts[0].thirdDownConversions, ts[0].thirdDowns) || 0, div(ts[1].thirdDownConversions, ts[1].thirdDowns) || 0, null, 0]);
  if (tr) { const s3 = ts.map(x => `${x.thirdDownConversions}/${x.thirdDowns}`); let n = 0; tr[4][3] = () => s3[n++]; }
  const box = b.p && (tm => ["passing", "rushing", "receiving", "defense", "kicking"].map(c => { const K = CAT[c], ps = b.p.filter(p => p[2] === tm).map(([k, n,, x]) => ({k, n, t: tm, x})).filter(p => K.has(p.x)); return ps.length ? `<h3 style="margin:22px 0 10px">${K.l}</h3>` + table(`bx${c}`, [{h: "Player", name: 1, c: p => `<a class="link" style="color:inherit" href="#player-${p.k}">${esc(p.n)}</a>`}, ...K.cols.map(c => ({...c, ok: null}))], ps, {sort: K.sort, page: 12}) : ""; }).join(""));
  return [r?.title || `${a.t} at ${h.t}`, `${hero}<div class="wrap"><div class="cols"><div class="col"><article>${r ? `<h1 style="margin-bottom:18px">${esc(r.title)}</h1><div class="prose">${r.paras.map(p => `<p>${esc(p)}</p>`).join("")}</div>` : `<h1>${g.sim ? "This one was simmed" : "Final"}</h1><p class="muted" style="margin-top:12px">${g.sim ? "Simmed games don't get a recap and don't count head to head." : "The recap is on its way."}</p>`}${r?.snitch ? `<div class="quote"><b>The Sideline Snitch</b><p>${esc(r.snitch)}</p></div>` : ""}</article>
    ${box ? sec("Box score", `${pill("bxt", t.map(x => [x, esc(x)]), a.s > h.s ? a.t : h.t)}<div id="bx">${box(a.s > h.s ? a.t : h.t)}</div>`) : ""}</div>
    <div class="col">${line ? sec("By quarter", line) : ""}${tr ? sec("Team stats", tape(tr)) : ""}${sec("The series", `<p>${series}</p>`)}</div></div></div>`,
    () => box && ($("#bxt").onclick = e => { const v = e.target.dataset?.v; if (!v) return; $$("#bxt button").forEach(x => x.setAttribute("aria-pressed", x.dataset.v === v)); $("#bx").innerHTML = box(v); })];
}

const COACHTABS = [["coaches", "Standings"], ["teamstats", "Team stats"], ["top25", "Top 25"], ["power", "Power rankings"], ["trophies", "Trophy room"]];
const pct = s => { const [w, l] = s.split("-").map(Number); return w + l ? w / (w + l) + w / 1e3 : -1; };
const movesSec = () => sec("Joined and left", D.moves?.length ? `<div class="list">${D.moves.map(m => link(m.k === "joined" && by[m.t]?.us === m.u ? cHref(m.t) : null, `${logo(m.t)}<span><b>${esc(m.c)}</b><small>${m.k === "joined" ? "Joined, taking over" : "Left"} ${esc(m.t)}</small></span><span class="muted">${m.y === String(D.season) ? "" : m.y + ", "}${esc(m.w)}</span>`, "row")).join("")}</div><p class="note">Games stay with whoever coached them. A new coach's record against coaches starts at 0-0.</p>` : "", "", "moves");
function coachesPage() {
  return ["Coaches", `<div class="wrap">${seg(COACHTABS, "coaches")}<div class="head"><div><h1>Coach standings</h1><p class="muted">Sorted by record against other coaches. Tap a column to sort by it.</p></div></div>${table("coaches", [
    {h: "Coach", name: 1, c: c => link(cHref(c.team), `${c.av ? `<img class="av" src="${src(`coaches/${c.slug}.jpg`)}" alt="" loading="lazy">` : logo(c.team)}<span><b>${esc(c.coach)}</b><small>${esc(c.team)}</small></span>`, "who")},
    {h: "vs coaches", n: 1, v: c => pct(c.h2h), c: c => c.h2h}, {h: "Overall", n: 1, v: c => pct(c.record), c: c => c.record}, {h: "Conf", n: 1, v: c => pct(c.conf_record || "0-0"), c: c => esc(c.conf_record)}, {h: "Poll", n: 1, low: 1, v: c => c.rank ?? null, c: c => c.rank ? "#" + c.rank : "–"},
    {h: "Streak", n: 1, v: c => (c.streak[0] === "W" ? 1 : -1) * (+c.streak.slice(1) || 0), c: c => `<span class="${c.streak[0] === "W" ? "win" : "loss"}">${c.streak}</span>`}, {h: "Ranked wins", n: 1, v: c => c.ranked_wins}, {h: "Pts", t: "Points per game", n: 1, v: c => c.stats.ppg, c: c => f1(c.stats.ppg)}, {h: "Pts allowed", n: 1, low: 1, v: c => c.stats.papg, c: c => f1(c.stats.papg)}, {h: "Class", t: "National recruiting class rank", n: 1, low: 1, v: c => c.class_rank ?? null, c: c => c.class_rank ? "#" + c.class_rank : "–"}], C, {sort: 1, my: c => isMy(c.team)})}<p class="note">Records against coaches started in 2030. Simmed games and games the CPU played for a coach don't count.</p><div style="margin-top:40px">${movesSec()}</div></div>`];
}
const show = (k, v) => v == null ? "–" : k === "top" ? clock(v) : /third/.test(k) ? Math.round(v) + "%" : k === "margin" || k === "half2" ? (v > 0 ? "+" : "") + f1(v) : ["yds", "pas", "rush", "oyds", "opas", "orush", "pen"].includes(k) ? Math.round(v) : f1(v);
function teamStats() {
  let part = "Offense", sc = "stats";
  const body = () => table("ts", [{h: "Coach", name: 1, c: c => who(c.team)}, ...D.specs[part].map(([k, l, s, high]) => ({h: l.replace(/^Yards/, "Yds").replace(/yards/, "yds").replace(" allowed", ""), t: l, n: 1, low: !high, v: c => c[sc][k] ?? null, c: c => show(k, c[sc][k])}))], C, {sort: part === "Ball control" ? 1 : 2, desc: part !== "Defense", my: c => isMy(c.team)});
  return ["Team stats", `<div class="wrap">${seg(COACHTABS, "teamstats")}<div class="head"><div><h1>Team stats</h1><p class="muted">Per game. Games a coach didn't play, such as sims, are left out.</p></div></div><div class="filters">${pill("tp", Object.keys(D.specs).map(x => [x, x]), part)}${pill("tsc", [["stats", "All games"], ["stats_h2h", "vs coaches"], ["stats_cpu", "vs CPU"]], sc)}</div><div id="tsb">${body()}</div></div>`, () => {
    const on = (id, fn) => $(id).onclick = e => { const v = e.target.dataset?.v; if (!v) return; fn(v); $$(id + " button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === v)); $("#tsb").innerHTML = body(); };
    on("#tp", v => part = v); on("#tsc", v => sc = v); }];
}
function top25() {
  return ["Top 25", `<div class="wrap">${seg(COACHTABS, "top25")}<div class="head"><div><h1>Top 25</h1><p class="muted">The poll going into ${esc(D.label)}. Arrows show how our teams moved since last week.</p></div></div>${table("top", [{h: "Rank", n: 1, w: 1, c: x => `<b>${x.r}</b>`}, {h: "Team", name: 1, c: x => link(cHref(x.t), `${logo(x.t)}<span><b>${esc(x.t)}</b><small>${esc(coachOf(x.t) || "CPU")}</small></span>`, "who")}, {h: "Record", n: 1, c: x => x.rec}, {h: "Move", n: 1, c: x => { if (!(x.t in by)) return ""; const p = D.move[x.t]; if (!p || p > 25) return "New"; const d = p - x.r; return d ? `<span class="${d > 0 ? "win" : "loss"}">${d > 0 ? "▲" : "▼"} ${Math.abs(d)}</span>` : "–"; }}], D.top25, {my: x => isMy(x.t)})}</div>`];
}

function power(a) {
  const L = D.power || [], i = a ? L.findIndex(x => x.id === a) : 0, x = L[i];
  if (a && !x) return page(`desk/power-${a}`);
  const head = `${seg(COACHTABS, "power")}<div class="head"><div><h1>Coach power rankings</h1><p class="muted">Every coach, ranked on win rate, poll rank and roster strength. New rankings come out every week.</p></div>`;
  if (!x) return ["Power rankings", `<div class="wrap">${head}</div><p class="muted">The first rankings of the season aren't out yet.</p></div>`];
  const was = L[i + 1], old = was && Object.fromEntries(was.rows.map(r => [r[1], r[4]]));
  const name = r => { const n = coachOf(r[1]); return n && n.toLowerCase() === r[0].toLowerCase() ? n : r[0]; };
  const cols = [{h: "Rank", n: 1, w: 1, c: r => `<b>${r[4]}</b>`}, {h: "Coach", name: 1, c: r => link(cHref(r[1]), `${logo(r[1])}<span><b>${esc(name(r))}</b><small>${esc(r[1])}</small></span>`, "who")}, {h: "Record", t: "Record when the rankings came out", n: 1, c: r => r[2]}, {h: "Poll", t: "Poll rank when the rankings came out", n: 1, c: r => r[3] ? "#" + r[3] : "–"}];
  if (old) cols.push({h: "Move", t: `Since ${was.w}`, n: 1, c: r => { const d = old[r[1]] ? old[r[1]] - r[4] : null; return d == null ? "New" : d ? `<span class="${d > 0 ? "win" : "loss"}">${d > 0 ? "▲" : "▼"} ${Math.abs(d)}</span>` : "–"; }});
  return ["Power rankings", `<div class="wrap">${head}${L.length > 1 ? `<div class="filters" style="margin:0"><label class="sr" for="pw">Week</label><select id="pw">${L.map(y => `<option value="${y.id}"${y === x ? " selected" : ""}>${esc(y.w)}${y === L[0] ? " (latest)" : ""}</option>`).join("")}</select></div>` : ""}</div><p class="muted" style="margin-bottom:12px">As of ${esc(x.w)}.${was ? ` Arrows show moves since ${esc(was.w)}.` : ""}${x.est ? " This week is an estimate: there's no poll on file from before Week 5, so it uses scoring margin in its place." : ""}</p><div class="pw">${table("pw", cols, x.rows, {my: r => isMy(r[1])})}</div></div>`, () => { const s = $("#pw"); if (s) s.onchange = e => location.hash = `power-${e.target.value}`; }];
}

/* trophies: photos of the real ones (tools/cut_trophy_photos.py) */
const CUPS = {National: "national", SEC: "sec", "Big Ten": "bigten", ACC: "acc", "Big 12": "big12", American: "american", "Pac-12": "pac12"};
function trophyCase(c) {
  const all = c.trophies.map(x => { const [, y, k] = x.match(/^(\d+) (.+) Champion$/) || [0, "", x]; return {y, k, nat: k === "National", f: CUPS[k] || "conference"}; }).sort((a, b) => b.nat - a.nat || b.y - a.y);
  if (!all.length) return "";
  const cup = t => `<figure class="${t.nat ? "nat" : t.f === "sec" ? "wide" : ""}"><img src="${src(`trophies/${t.f}.webp`)}" alt="${esc(t.y)} ${esc(t.k)} championship trophy"><figcaption><b>${esc(t.y)}</b>${t.nat ? "National champion" : `${esc(t.k)} champion`}</figcaption></figure>`;
  return `<div class="tc banners" style="--a:${hex(c.team)}"><div class="hang">${all.map(t => `<div class="ban${t.nat ? " nat" : ""}">${logo(c.team)}<span>${t.nat ? "National" : esc(t.k)}</span><i>Champions</i><b>${esc(t.y)}</b></div>`).join("")}</div><div class="row1">${all.map(cup).join("")}</div></div>`;
}
function trophies() {
  const n = c => c.trophies.filter(x => /National/.test(x)).length, cs = C.filter(c => c.trophies.length).sort((a, b) => n(b) - n(a) || b.trophies.length - a.trophies.length), none = C.filter(c => !c.trophies.length);
  const body = () => cs.map(c => `<section class="sec"><header><a class="who" href="${cHref(c.team)}">${logo(c.team)}<span><b style="font:700 26px/1.1 var(--cond)">${esc(c.coach)}</b><small>${esc(c.team)}</small></span></a><span class="muted">${c.trophies.length} ${c.trophies.length > 1 ? "titles" : "title"}</span></header>${trophyCase(c)}</section>`).join("");
  return ["Trophy room", `<div class="wrap">${seg(COACHTABS, "trophies")}<div class="head"><div><h1>Trophy room</h1><p class="muted">National and conference titles won in CFB 27.</p></div></div><div class="rooms" id="rooms">${body()}</div>${sec("Still chasing the first one", `<div class="chips">${none.map(c => link(cHref(c.team), `${logo(c.team)}${esc(c.coach)}`, "chip lg")).join("")}</div>`)}</div>`];
}

/* the coach page */
const CT = [["", "Overview"], ["schedule", "Schedule"], ["stats", "Team stats"], ["players", "Players"], ["recruits", "Recruits"]];
async function coach(a) {
  a = C.find(c => c.us === a)?.slug || a;   // links to the older coach pages use the EA name
  const c = C.filter(c => a === c.slug || a.startsWith(c.slug + "-")).sort((x, y) => y.slug.length - x.slug.length)[0]; if (!c) {
    const m = (D.moves || []).find(m => m.k === "left" && (m.u === a || m.s === a)); return missing(m ? `${esc(m.c)} left ${esc(m.t)} in ${esc(m.w)}.` : "That coach isn't in the league."); }
  const tab = a.slice(c.slug.length + 1), t = c.team, base = `coach-${c.slug}`, gs = D.games.filter(g => g.a.t === t || g.h.t === t);
  const hero = `<div class="hero one" style="--a:${hex(t)}"><div class="wrap ch">${logo(t, "lg")}<div class="id">${c.av ? `<img class="av" src="${src(`coaches/${c.slug}.jpg`)}" alt="">` : ""}<div><h1>${esc(c.coach)}</h1><p>${rk(c.rank && "#" + c.rank)}${esc(t)} ${esc(D.teams[t].nick)}, ${esc(c.conf)}${c.joined ? `. Joined in ${esc(c.joined.split(" · ").pop())}` : ""}</p></div></div><div class="kv"><div><b>${c.record}</b><span>Record</span></div><div><b>${c.h2h}</b><span>vs coaches</span></div><div><b>${c.streak || "–"}</b><span>Streak</span></div></div><button class="btn" data-pin="${esc(t)}">${my === t ? "Your team" : "Make this my team"}</button></div></div>`;
  const wrap = (body, after) => [`${c.coach}, ${t}`, `${hero}<div class="wrap">${seg(CT.map(([k, l]) => [k ? `${base}-${k}` : base, l]), tab ? `${base}-${tab}` : base)}${body}</div>`, after];
  if (tab === "schedule") return wrap(table("sch", [{h: "Week", c: g => esc(g.wl.replace("Week ", ""))}, {h: "Opponent", name: 1, c: g => { const o = g.a.t === t ? g.h : g.a; return link(cHref(o.t), `${logo(o.t)}<span><b>${g.a.t === t ? "at " : ""}${rk(o.r)}${esc(o.t)}</b><small>${esc(sideCoach(o))}</small></span>`, "who"); }}, {h: "Result", c: g => { if (!g.f) return g.line ? `<a class="link" href="#game-${g.k}">${esc(g.line)}</a>` : `<span class="muted">${g.hh ? `<a class="link" href="#game-${g.k}">Preview</a>` : "Not played"}</span>`; const m = g.a.t === t ? g.a : g.h, o = m === g.a ? g.h : g.a, w = m.s > o.s, x = `<b class="${w ? "win" : "loss"}">${w ? "W" : "L"}</b> ${m.s}-${o.s}`; return (g.hh ? `<a href="#game-${g.k}" class="link" style="color:inherit">${x}</a>` : x) + (g.sim ? ' <span class="muted">simmed</span>' : "") + (m.c ? ` <span class="muted">${m.c === "CPU" ? "no coach yet" : `under ${esc(m.c)}`}</span>` : ""); }}], gs, {}));
  if (tab === "stats") return wrap(`<div class="stack">${Object.entries(D.specs).map(([n, sp]) => sec(n, table("cs" + n[0], [{h: "Per game", name: 1, c: s => esc(s[1])}, {h: "Season", n: 1, c: s => `<b>${show(s[0], c.stats[s[0]])}</b>`}, {h: `Rank of ${c.of}`, n: 1, c: s => c.places[s[0]] ? nth(c.places[s[0]]) : "–"}, {h: "vs coaches", n: 1, c: s => show(s[0], c.stats_h2h[s[0]])}, {h: "vs CPU", n: 1, c: s => show(s[0], c.stats_cpu[s[0]])}], sp, {}))).join("")}</div><p class="note">Games this coach didn't play are left out.</p>`);
  if (tab === "players") { const P = (await load("players")).filter(p => p.t === t); let sc = "s"; const body = () => Object.keys(CAT).filter(k => P.some(p => CAT[k].has(p[sc]))).map(k => sec(CAT[k].l, statTable("cp" + k, using(P, sc), k, {team: 1}))).join("");
    return wrap(`<div class="filters">${pill("csc", [["s", "All games"], ["h", "vs coaches"]], sc)}</div><div class="stack" id="cpl">${body()}</div>`, () => $("#csc").onclick = e => { const v = e.target.dataset?.v; if (!v) return; sc = v; $$("#csc button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === v)); $("#cpl").innerHTML = body(); }); }
  if (tab === "recruits") { const R = await load("recruiting"), k = D.classes.find(x => x.t === t), rs = R.commits.filter(x => x.t === t); return wrap(`${k ? `<div class="tiles" style="margin-bottom:24px"><div><b>#${k.r}</b><span>National class rank</span></div><div><b>${k.n}</b><span>Commits</span></div>${["Five", "Four", "Three"].map((l, i) => `<div><b>${k.c[i]}</b><span>${l}-star</span></div>`).join("")}</div>` : ""}${commitTable("cr", rs, true)}`); }
  const next = gs.find(g => !g.f && g.w >= D.week), bw = gs.filter(g => g.f && g.best != null && won(g, t) && !(g.a.t === t ? g.a : g.h).c).sort((x, y) => y.best - x.best).slice(0, 3), P = (await load("players")).filter(p => p.t === t);
  const tile = (v, l) => `<div><b>${v}</b><span>${l}</span></div>`, pl = k => c.places[k] ? `, ${nth(c.places[k])} of ${c.of}` : "";
  const top = [["py", "passing yards"], ["ry", "rushing yards"], ["rcy", "receiving yards"], ["tkl", "tackles"], ["sck", "sacks"], ["di", "interceptions"]].map(([k, l]) => { const p = P.filter(p => p.s[k]).sort((x, y) => y.s[k] - x.s[k])[0]; return p ? `<a class="row nb" href="#player-${p.k}"><span><b>${esc(p.n)}</b><small>${p.p}, ${l}</small></span><span class="v">${int(p.s[k])}</span></a>` : ""; }).join("");
  return wrap(`${c.trophies.length ? `<section class="sec" style="margin-bottom:36px"><header><h2>Trophy case</h2><a class="link" href="#trophies">Trophy room</a></header><div id="tcase">${trophyCase(c)}</div></section>` : ""}<div class="cols flip"><div class="col"><div class="tiles">${tile(f1(c.stats.ppg), "Points per game" + pl("ppg"))}${tile(f1(c.stats.papg), "Points allowed" + pl("papg"))}${tile(c.ranked_wins, "Ranked wins vs coaches")}${tile(c.class_rank ? "#" + c.class_rank : "–", "Recruiting class")}</div>
    ${c.line ? `<div class="quote"><b>The Sideline Snitch</b><p>${esc(c.line)}</p></div>` : ""}
    ${c.ranks.some(Boolean) ? sec("Poll rank by week", `<div class="chart" id="poll"></div><table class="sr"><caption>Poll rank by week</caption>${D.weeks.map((w, i) => `<tr><th>${w}</th><td>${c.ranks[i] <= 25 && c.ranks[i] || "Unranked"}</td></tr>`).join("")}</table>`) : ""}
    ${sec("Best wins", bw.length ? `<div class="games">${bw.map(g => card(g)).join("")}</div>` : "")}
    ${sec("Record against each coach", c.rivals.length ? `<div class="two" style="gap:0 32px">${c.rivals.map(r => link(cHref(r.team), `${logo(r.team || r.was)}<span><b>${esc(r.coach)}</b><small>${esc(r.team || (r.was ? `${r.was}, left the league` : ""))}</small></span><span class="v ${r.w > r.l ? "win" : r.l > r.w ? "loss" : ""}">${r.w}-${r.l}</span>`, "row")).join("")}</div><p class="note">2030 only.</p>` : "")}</div>
    <div class="col">${next ? sec(next.w === D.week ? "This week" : "Next up", card(next)) : ""}${c.trophies.length ? "" : sec("Trophy case", `<div class="tc case empty"><p>The shelf is ready. No CFB 27 titles yet.</p></div>`)}${sec("Team leaders", top && `<div class="list">${top}</div>`, `<a class="link" href="#${base}-players">All players</a>`)}</div></div>`, () => pollChart($("#poll"), c.ranks));
}
function pollChart(el, ranks) {
  if (!el) return;
  const pts = ranks.map(r => r && r <= 25 ? r : null), H = 220, L = 36, B = 28, T = 14;
  const drawIt = () => {
    const W = el.clientWidth - 24, x = i => L + 14 + i * (W - L - 40) / Math.max(1, pts.length - 1), y = r => T + (r - 1) * (H - T - B) / 24;
    let d = "", pen = false; pts.forEach((r, i) => { if (r == null) { pen = false; return; } d += `${pen ? "L" : "M"}${x(i)} ${y(r)}`; pen = true; });
    const li = pts.findLastIndex(r => r != null);
    el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Line chart of poll rank by week. Full values are in the table that follows.">${[1, 5, 10, 15, 20, 25].map(r => `<line x1="${L}" x2="${W}" y1="${y(r)}" y2="${y(r)}" stroke="#2b2b2f"/><text x="${L - 8}" y="${y(r) + 5}" text-anchor="end" font-size="13" fill="#aaa69c">${r}</text>`).join("")}${pts.map((_, i) => `<text x="${x(i)}" y="${H - 6}" text-anchor="middle" font-size="13" fill="#aaa69c">${W < 420 ? D.weeks[i].replace("Week ", "") : D.weeks[i].replace("Week", "Wk")}</text>`).join("")}<path d="${d}" fill="none" stroke="#e6b450" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>${pts.map((r, i) => r == null ? "" : `<circle cx="${x(i)}" cy="${y(r)}" r="5" fill="#e6b450" stroke="#151517" stroke-width="2"/>`).join("")}${li >= 0 ? `<text x="${x(li) - (li === pts.length - 1 ? 0 : 0)}" y="${y(pts[li]) + (pts[li] < 4 ? 24 : -12)}" text-anchor="middle" font-size="16" font-weight="700" fill="#f5f3ee">#${pts[li]}</text>` : ""}${pts.map((r, i) => `<rect data-i="${i}" x="${x(i) - (W - L) / pts.length / 2}" y="0" width="${(W - L) / pts.length}" height="${H}" fill="transparent"/>`).join("")}</svg><div class="tip" hidden></div>`;
    const tip = $(".tip", el);
    $("svg", el).onpointermove = e => { const i = e.target.dataset?.i; if (i == null) { tip.hidden = true; return; } tip.hidden = false; tip.textContent = `${D.weeks[i]}: ${pts[i] ? "#" + pts[i] : "unranked"}`; tip.style.left = Math.min(Math.max(70, x(+i) + 12), W - 50) + "px"; tip.style.top = Math.max(46, y(pts[i] || 25) + 6) + "px"; };
    $("svg", el).onpointerleave = () => tip.hidden = true;
  };
  const ro = new ResizeObserver(() => { if (el.isConnected) { if (el.dataset.w !== String(el.clientWidth)) { el.dataset.w = el.clientWidth; drawIt(); } } else ro.disconnect(); }); ro.observe(el);
}

async function stats(a) {
  const P = await load("players"); let cat = CAT[a] ? a : "passing", sc = "s", tm = "";
  const body = () => statTable("st", using(P, sc).filter(p => !tm || p.t === tm), cat) + (CAT[cat].min ? `<p class="note">${CAT[cat].min}</p>` : "");
  return [`${CAT[cat].l} leaders`, `<div class="wrap">${seg(Object.entries(CAT).map(([k, v]) => [k === "passing" ? "stats" : `stats-${k}`, v.l]), cat === "passing" ? "stats" : `stats-${cat}`)}<div class="head"><div><h1>${CAT[cat].l} leaders</h1><p class="muted">Every player on a coached team. Tap a column to sort by it.</p></div></div><div class="filters">${pill("sc", [["s", "All games"], ["h", "vs coaches"]], sc)}<label class="sr" for="tm">Team</label><select id="tm"><option value="">All teams</option>${C.map(c => c.team).sort().map(t => `<option>${esc(t)}</option>`).join("")}</select></div><div id="stb">${body()}</div></div>`, () => {
    $("#sc").onclick = e => { const v = e.target.dataset?.v; if (!v) return; sc = v; $$("#sc button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === v)); $("#stb").innerHTML = body(); };
    $("#tm").onchange = e => { tm = e.target.value; $("#stb").innerHTML = body(); }; }];
}
async function playerPage(k) {
  const p = (await load("players")).find(p => String(p.k) === k); if (!p) return missing("That player hasn't recorded a stat this season.");
  const [log, aw] = await Promise.all([load(`log-${by[p.t].slug}`).catch(() => ({})), load("awards")]), cats = Object.keys(CAT).filter(c => CAT[c].has(p.s)), mc = mainCat(p); cats.sort((a, b) => (b === mc) - (a === mc));
  const rows = (log[k] || []).map(([g, x]) => ({g: D.games.find(y => y.k === g), x: {gp: 1, ...x}})).filter(r => r.g).sort((a, b) => b.g.w - a.g.w);
  const cols = c => CAT[c].cols.map(c => ({...c, c: c.c || (r => esc(c.v(r))), v: undefined, ok: null}));
  const honors = [...aw.heisman.filter(x => x.k === p.k).map(x => `No. ${x.r} in the Heisman race`), ...aw.races.flatMap(r => r.c.filter(x => x.k === p.k).map(x => `No. ${x.r} for the ${r.a}`)), ...aw.weekly.filter(x => x.k === p.k).map(x => `${x.c === "National" ? "National" : x.c} ${x.a}, ${x.w}`), ...aw.aa.flatMap(t => t.p.some(x => x.k === p.k) ? [`${t.a}${t.c === "National" ? "" : ` (${t.c})`}`] : [])];
  const line = rows => cats.slice(0, 3).map(c => sec(CAT[c].l, table("pg" + c, [{h: "Game", name: 1, c: r => { const o = r.g.a.t === p.t ? r.g.h : r.g.a, m = r.g.a.t === p.t ? r.g.a : r.g.h; return link(gHref(r.g), `${logo(o.t)}<span><b>${r.g.a.t === p.t ? "at " : ""}${ab(o.t)}</b><small>${r.g.wl}, ${m.s > o.s ? "W" : "L"} ${m.s}-${o.s}</small></span>`, "who"); }}, ...cols(c)], rows.filter(r => CAT[c].has(r.x)), {}))).join("");
  const tot = c => `<h3 style="margin:0 0 10px">${CAT[c].l}</h3>${table("pt" + c, [{h: "2030", name: 1, c: r => r.l}, ...cols(c), {h: "GP", n: 1, c: r => r.x.gp || 0}], [{l: "All games", x: p.s}, ...(CAT[c].has(p.h) ? [{l: "vs coaches", x: p.h}] : [])], {})}`;
  return [p.n, `<div class="hero one" style="--a:${hex(p.t)}"><div class="wrap ch">${logo(p.t, "lg")}<div class="id"><div><h1>${esc(p.n)}</h1><p>#${p.j} ${p.p}, <a class="link" style="color:inherit;text-decoration:underline" href="${cHref(p.t)}">${esc(coachOf(p.t))}'s ${esc(p.t)}</a></p></div></div></div></div><div class="wrap"><div class="cols"><div class="col">${sec("Season totals", `<div class="stack">${cats.slice(0, 3).map(c => `<div style="margin-top:18px">${tot(c)}</div>`).join("")}</div>`)}<div><h2 style="margin-bottom:14px">Game log</h2><div class="stack">${line(rows)}</div></div></div><div class="col">${sec("Awards", honors.length ? `<div class="list">${honors.map(h => `<div class="row nb"><b>${esc(h)}</b></div>`).join("")}</div>` : '<p class="muted">None yet this season.</p>')}</div></div></div>`];
}

/* All-RSL team: season stats turned into points, best at each position */
const val = x => ({QB: (x.py || 0) / 25 + 4 * (x.ptd || 0) - 2 * (x.int || 0) + (x.ry || 0) / 10 + 6 * (x.rtd || 0), SK: ((x.ry || 0) + (x.rcy || 0)) / 10 + 6 * ((x.rtd || 0) + (x.rctd || 0)) + .5 * (x.rec || 0), OL: (x.pan || 0) - 3 * (x.ska || 0),
  D: 4 * (x.sck || 0) + 1.5 * (x.tfl || 0) + .5 * (x.tkl || 0) + 5 * (x.di || 0) + 1.5 * (x.pd || 0) + 3 * (x.ff || 0) + 2 * (x.fr || 0) + 6 * (x.dtd || 0), K: 3 * (x.fgm || 0) - ((x.fga || 0) - (x.fgm || 0)) + .5 * (x.xpm || 0), P: x.pnt >= 10 ? x.pnty / x.pnt + (x.p20 || 0) / 2 : 0});
const TEAM = [["Offense", [["QB", ["QB"], 1, "QB"], ["RB", ["HB", "FB"], 2, "SK"], ["WR", ["WR"], 3, "SK"], ["TE", ["TE"], 1, "SK"], ["LT", ["LT"], 1, "OL"], ["LG", ["LG"], 1, "OL"], ["C", ["C"], 1, "OL"], ["RG", ["RG"], 1, "OL"], ["RT", ["RT"], 1, "OL"]]], ["Defense and special teams", [["EDGE", ["LEDG", "REDG"], 2, "D"], ["DT", ["DT"], 2, "D"], ["LB", ["SAM", "MIKE", "WILL"], 3, "D"], ["CB", ["CB"], 2, "D"], ["S", ["FS", "SS"], 2, "D"], ["K", ["K"], 1, "K"], ["P", ["P"], 1, "P"]]]];
const sum = (p, x = p.s) => { const j = a => a.filter(Boolean).join(", "), n = (v, l) => v ? `${int(v)} ${l}` : ""; switch (mainCat(p)) { case "passing": return j([n(x.py, "pass yds"), n(x.ptd, "TD"), n(x.int, "int")]); case "rushing": return j([n(x.ry, "rush yds"), n((x.rtd || 0) + (x.rctd || 0), "TD")]); case "receiving": return j([n(x.rec, "rec"), n(x.rcy, "yds"), n(x.rctd, "TD")]); case "blocking": return j([n(x.pan, "pancakes"), `${x.ska || 0} sacks allowed`]); case "kicking": return `${x.fgm || 0}/${x.fga || 0} FG, ${x.xpm || 0} XP`; case "punting": return `${f1(x.pnty / x.pnt)} avg`; default: return j([n(x.tkl, "tkl"), n(x.sck, "sacks"), n(x.di, "int"), n(x.pd, "PD")]); } };
async function awards(at) {
  const [A, P] = await Promise.all([load("awards"), load("players")]), row = (x, v) => `<a class="row${isMy(x.t) ? " my" : ""}" href="${x.k ? `#player-${x.k}` : cHref(x.t)}">${logo(x.t)}<span><b>${esc(x.n)}</b><small>${esc([x.p, x.t].filter(Boolean).join(", "))}</small></span><span class="v">${v}</span></a>`;
  const names = new Set(P.map(p => p.k)), safe = x => names.has(x.k) || !x.k ? x : {...x, k: 0};
  const all = TEAM.map(([side, ps]) => `<div><h3 style="margin-bottom:6px">${side}</h3><div class="list">${ps.flatMap(([l, pos, n, f]) => P.filter(p => pos.includes(p.p)).map(p => [val(p.s)[f], p]).sort((a, b) => b[0] - a[0]).slice(0, n).map(([, p]) => `<a class="row${isMy(p.t) ? " my" : ""}" href="#player-${p.k}">${logo(p.t)}<span><b>${esc(p.n)}</b><small>${esc(coachOf(p.t))}'s ${esc(p.t)}. ${sum(p)}</small></span><span class="v">${l}</span></a>`)).join("")}</div></div>`).join("");
  const wins = {}; A.weekly.forEach(w => wins[w.t] = (wins[w.t] || 0) + 1); const lw = A.weekly.at(-1)?.w;
  const order = ["Bear Bryant COTY Award", "Maxwell Award", "Walter Camp Award", "Davey O'Brien Award", "Doak Walker Award", "Fred Biletnikoff Award", "John Mackey Award", "Outland Trophy", "Chuck Bednarik Award", "Bronko Nagurski Trophy", "Dick Butkus Award", "Paycom Jim Thorpe Award"], ord = a => { const i = order.indexOf(a); return i < 0 ? 99 : i; }, nice = a => a.replace("Bear Bryant COTY Award", "Coach of the Year").replace("Paycom ", "");
  let open = false; const races = A.races.slice().sort((a, b) => ord(a.a) - ord(b.a)), grid = () => races.slice(0, open ? 99 : 6).map(r => `<div class="race"><h3>${esc(nice(r.a))}</h3><div class="list">${r.c.slice(0, 5).map(x => row(safe(x), x.r)).join("")}</div></div>`).join("");
  return ["Awards", `<div class="wrap"><div class="head"><div><h1>Awards</h1><p class="muted">Award races as the game ranks them, showing candidates from our teams only. The number is the national place.</p></div></div><div class="stack">
    ${sec("Heisman race", A.heisman.length ? `<div class="two">${A.heisman.map(x => `<a class="race" href="#player-${x.k}"><div class="who" style="align-items:center">${logo(x.t)}<span><b style="font-size:20px">No. ${x.r} ${esc(x.n)}</b><small>${x.p}, ${esc(coachOf(x.t))}'s ${esc(x.t)}</small></span></div><p style="margin:12px 0 0">${esc(x.g.replace(/:$/, ""))}<br><span class="muted">${esc(x.l.replace(/\n/g, ", "))}</span></p></a>`).join("")}</div>` : '<p class="muted">Nobody from our teams is in the top 4.</p>')}
    ${sec("Award races", `<div class="two" id="races">${grid()}</div>${races.length > 6 ? `<button class="btn more" id="allraces">Show all ${races.length} races</button>` : ""}`, "", "at-races")}
    ${sec("All-RSL team", `<p class="muted">The best season at each position among coached teams, picked from season stats and updated every week.</p><div class="two">${all}</div>`, "", "at-team")}
    ${sec(`Players of the week, ${esc(lw)}`, `<div class="two" style="gap:0 32px">${A.weekly.filter(w => w.w === lw).map(w => { const x = safe(w); return link(x.k ? `#player-${x.k}` : cHref(x.t), `${logo(w.t)}<span><b>${esc(w.n)}</b><small>${esc(w.c)} ${esc(w.a.replace(" Player of the Week", ""))}, ${esc(coachOf(w.t))}'s ${esc(w.t)}<br>${esc(w.l.replace(/\n/g, ", "))}</small></span><span></span>`, "row"); }).join("")}</div>`, "", "at-weekly")}
    ${sec("Most weekly awards", `<div class="two" style="gap:0 32px">${Object.entries(wins).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t, n]) => standRow(by[t], 0, n)).join("")}</div>`)}</div></div>`, () => { jump(at); const b = $("#allraces"); if (b) b.onclick = () => { open = true; $("#races").innerHTML = grid(); b.remove(); }; }];
}

const commitTable = (id, rs, noTeam) => table(id, [{h: "Recruit", name: 1, c: r => `<span class="who">${noTeam ? "" : logo(r.t)}<span><b>${esc(r.n)}</b><small>${esc(r.hm)}, ${esc(r.st)}${r.tr ? " (transfer)" : ""}</small></span></span>`}, {h: "Rank", t: "National rank", n: 1, low: 1, v: r => r.r || null, c: r => r.r ? "#" + int(r.r) : "–"}, {h: "Stars", v: r => r.s, c: r => star(r.s)}, {h: "Pos", v: r => r.p}, ...(noTeam ? [] : [{h: "Committed to", v: r => r.t, c: r => link(cHref(r.t), esc(r.t), "link")}])], rs, {sort: 1, desc: false, my: r => !noTeam && isMy(r.t), empty: "No commits match."});
async function recruiting(a) {
  const R = await load("recruiting"), tabs = seg([["recruiting", "Class rankings"], ["recruiting-commits", "Commits"], ["recruiting-feed", "Latest"]], a ? `recruiting-${a}` : "recruiting"), head = (h, p) => `<div class="wrap">${tabs}<div class="head"><div><h1>${h}</h1><p class="muted">${p}</p></div></div>`;
  if (a === "commits") { const pos = [...new Set(R.commits.map(r => r.p))].sort(), sts = [...new Set(R.commits.map(r => r.st).filter(Boolean))].sort(), F = {s: "", p: "", st: "", t: ""}, body = () => commitTable("cm", R.commits.filter(r => (!F.s || r.s === +F.s) && (!F.p || r.p === F.p) && (!F.st || r.st === F.st) && (!F.t || r.t === F.t))), sel = (id, l, os) => `<label class="sr" for="f${id}">${l}</label><select id="f${id}" data-f="${id}"><option value="">${l}</option>${os.map(([v, x]) => `<option value="${esc(v)}">${esc(x)}</option>`).join("")}</select>`;
    return ["Commits", `${head("Commits", `Every recruit committed to a coached team, ${R.commits.length} so far.`)}<div class="filters">${sel("s", "Any stars", [5, 4, 3, 2].map(x => [x, `${x}-star`]))}${sel("p", "Any position", pos.map(x => [x, x]))}${sel("st", "Any state", sts.map(x => [x, x]))}${sel("t", "Any team", C.map(c => [c.team, c.team]).sort())}</div><div id="cmb">${body()}</div></div>`, () => $$("[data-f]").forEach(s => s.onchange = () => { F[s.dataset.f] = s.value; $("#cmb").innerHTML = body(); })]; }
  if (a === "feed") { const wk = [...new Set(R.feed.map(x => x.w))]; return ["Latest commits", `${head("Latest commits", "Commits, flips and signings, newest week first.")}<div class="stack">${wk.map(w => sec(w, `<div class="two" style="gap:0 32px">${R.feed.filter(x => x.w === w).map(x => `<a class="row${isMy(x.t, x.from) ? " my" : ""}" href="${cHref(x.t || x.from) || "#recruiting"}">${logo(x.t || x.from)}<span><b>${esc(x.n)}</b><small>${x.p}${x.r ? `, No. ${int(x.r)}` : ""}. ${x.k === "decommit" ? `Left ${esc(x.from)}` : x.from ? `Flipped from ${esc(x.from)} to ${esc(x.t)}` : `${x.k === "sign" ? "Signed with" : "Committed to"} ${esc(x.t)}`}</small></span>${star(x.s)}</a>`).join("")}</div>`)).join("")}</div></div>`]; }
  return ["Recruiting", `${head(`${D.season} class rankings`, "Coached teams only, by national rank.")}${table("cl", [{h: "Rank", n: 1, w: 1, low: 1, v: x => x.r, c: x => "#" + x.r}, {h: "Coach", name: 1, c: x => link(cHref(x.t) + "-recruits", `${logo(x.t)}<span><b>${esc(coachOf(x.t))}</b><small>${esc(x.t)}</small></span>`, "who")}, {h: "Points", n: 1, v: x => x.pts, c: x => f1(x.pts)}, {h: "Commits", n: 1, v: x => x.n}, ...["5★", "4★", "3★"].map((h, i) => ({h, n: 1, v: x => x.c[i]}))], D.classes, {sort: 0, desc: false, my: x => isMy(x.t)})}</div>`];
}

function news(a) {
  const T = [["news", "All"], ["news-recap", "Recaps"], ["news-report", "The RSL Report"], ["news-analysis", "Analysis"]], ss = D.stories.filter(s => a ? s.type === a : s.type !== "history"); let n = 20;
  return ["News", `<div class="wrap">${seg(T, a ? `news-${a}` : "news")}<div class="head"><h1>${T.find(t => t[0] === (a ? `news-${a}` : "news"))?.[1] === "All" ? "News" : esc(T.find(t => t[0] === `news-${a}`)?.[1] || "News")}</h1></div><div class="news" id="nl">${ss.slice(0, n).map(newsRow).join("")}</div>${ss.length > n ? '<button class="btn more" id="nm">Show more</button>' : ""}</div>`, () => { const b = $("#nm"); if (b) b.onclick = () => { n += 30; $("#nl").innerHTML = ss.slice(0, n).map(newsRow).join(""); if (n >= ss.length) b.remove(); }; }];
}
/* the body of an older page, with its logos, brackets and links pointed at this site */
function oldBody(html, path) {
  const espn = Object.fromEntries(Object.values(D.teams).map(t => [t.espn, t.id])), doc = new DOMParser().parseFromString(html, "text/html"), root = new URL(".", location.href), at = new URL(path, root);
  $$("img", doc).forEach(i => { const u = i.getAttribute("src") || "", m = u.match(/500\/(\d+)\.png/), h = u.match(/img\/history\/(.+)\.(?:png|jpg)/); if (m) { if (espn[m[1]]) i.setAttribute("src", src(`logos/${espn[m[1]]}.png`)); } else if (h) { i.setAttribute("src", src(D.packed ? `img/${h[1]}.jpg` : `img/brackets/${h[1]}.jpg`)); i.alt = "Playoff bracket"; } else i.setAttribute("src", new URL(u, at)); });
  $$("a[href]", doc).forEach(l => { const u = new URL(l.getAttribute("href"), at); if (u.href.startsWith(root.href)) { const r = window.rslRoute?.(u.pathname.slice(root.pathname.length)); l.setAttribute("href", r ? `#${r}` : u.hash || "#home"); } });
  $$("script", doc).forEach(x => x.remove());
  $$("p", doc).forEach(x => /^\s*Transcription notes/.test(x.textContent) && x.remove());
  return doc;
}
/* any older page that has no page of its own here: past weeks' boards, last season's recaps */
async function page(path) {
  if (!/^\w[\w-]*(\/\w[\w-]*)+$/.test(path)) return missing("That page isn't on the Wire.");
  const r = await fetch(`${path}.html`); if (!r.ok) return missing("That page isn't on the Wire.");
  const m = $("main", oldBody(await r.text(), path)); if (!m) return missing("That page isn't on the Wire.");
  const take = s => { const e = $(s, m), t = e?.textContent.trim() || ""; e?.remove(); return t; }, title = take("h1").replace(/ · 20\d\d · /, ", "), lede = take(".lede");
  take(".kick"); take(".upd");
  const up = [[/^recaps/, "news-recap", "Game recaps"], [/^desk\/top25/, "top25", "Top 25"], [/^desk\/heis/, "awards", "Heisman race"], [/^desk/, "coaches", "Coaches"], [/^(previews|pickem)/, "scores", "Scores"], [/./, "news", "News"]].find(x => x[0].test(path));
  return [title, `<div class="wrap"><article class="story old"><p class="muted" style="margin-bottom:8px;font-size:16px"><a class="link" href="#${up[1]}">${up[2]}</a></p><h1 style="margin-bottom:12px">${esc(title)}</h1><p class="muted">${esc(lede)}</p>${m.innerHTML}</article></div>`];
}
async function story(id) {
  const s = D.stories.find(s => s.id === id), B = s && (await load("stories"))[id]; if (!B) return missing("That story isn't on the Wire.");
  if (D.packed && s.type === "history") Object.assign(PACK, await get("pack-img"));
  const doc = oldBody(B, s.path || id);
  return [s.title, `<div class="wrap"><article class="story"><p class="muted" style="margin-bottom:8px;font-size:16px"><a class="link" href="#${s.type === "history" ? "history" : "news"}">${s.type === "history" ? "History" : "News"}</a></p><h1 style="margin-bottom:12px">${esc(s.title.replace(/ · 2030 · /, ", "))}</h1><p class="muted">${esc(s.lede)}</p>${doc.body.innerHTML}</article></div>`];
}
function history(at) {
  const hs = D.stories.filter(s => s.type === "history"), era = {cfb27: "CFB 27", "cfb26-reboot": "CFB 26 reboot", cfb26: "CFB 26", cfb25: "CFB 25"}, key = id => id.match(/history-(cfb26-reboot|cfb\d\d)/)[1], num = id => +id.match(/(\d+)$/)[1];
  return ["History", `<div class="wrap"><div class="head"><div><h1>League history</h1><p class="muted">Champions, records and every playoff bracket since CFB 25.</p></div></div><div class="stack">${sec("National champions, CFB 27", `<div class="games champs">${D.champs.map(x => link(cHref(x.t), `<img class="cup" src="${src("trophies/national.webp")}" alt=""><div class="st" style="color:var(--ink)"><span>${x.y}</span></div><div class="tm">${logo(x.t)}<div><b>${esc(x.t)}</b><small>${esc(x.c)}</small></div></div><div class="ft">Beat ${esc(x.oc === "CPU" ? x.o : `${x.oc}'s ${x.o}`)} ${esc(x.res)}</div>`, "game")).join("")}</div>`)}
    ${sec("Head-to-head records", `<div class="list">${D.records.map(r => `<div class="row nb"><span><b>${esc(r.n)}</b><small>${esc(r.d)}</small></span></div>`).join("")}</div><p class="note">Since 2030.</p>`, "", "at-records")}<div id="at-brackets" class="stack">
    ${Object.entries(era).map(([k, l]) => sec(`${l} brackets`, `<div class="games">${hs.filter(s => key(s.id) === k).sort((a, b) => num(b.id) - num(a.id)).map(s => { const t = s.title.match(/: (.+) Wins/)?.[1]; return `<a class="game" href="#story-${s.id}"><div class="tm">${logo(t)}<div><b>${esc(t)}</b><small>Season ${num(s.id)} champion</small></div></div></a>`; }).join("")}</div>`)).join("")}</div></div></div>`, () => jump(at)];
}
const jump = id => id && setTimeout(() => $(`#at-${id}`)?.scrollIntoView(), 0);
const missing = m => ["Not found", `<div class="wrap pad"><h1>${m}</h1><p style="margin-top:16px"><a class="link" href="#home">Go to this week</a></p></div>`];

/* ---------- router and chrome ---------- */
const ROUTES = {home, scores, best: bestGames, game, coaches: coachesPage, teamstats: teamStats, top25, power, trophies, coach, stats, player: playerPage, awards, recruiting, news, story, page, history};
/* names the old front page used */
const OLD = {report: "news-report", week: "home", rankings: "top25", records: "history-records"};
const PARENT = {best: "scores", game: "scores", teamstats: "coaches", top25: "coaches", power: "coaches", trophies: "coaches", coach: "coaches", player: "stats", story: "news", page: "news"};
let turn = 0, prevBase = "";
async function go() {
  let h = "home"; try { h = decodeURIComponent(location.hash.slice(1)) || h; } catch {} h = OLD[h] || h; if (h === "main") return;
  const [, name, arg] = h.match(/^([a-z0-9]+)-?(.*)$/) || [], t = ++turn; let out;
  try { out = await (ROUTES[name] || (() => missing("That page isn't here.")))(arg); } catch (e) { console.error(e); out = ["Error", `<div class="wrap pad"><h1>This page didn't load</h1><p style="margin:12px 0 16px" class="muted">Check your connection and try again.</p><button class="btn" id="retry">Try again</button></div>`, () => $("#retry").onclick = go]; }
  if (t !== turn) return;
  $("#main").innerHTML = out[1]; out[2]?.(); document.title = out[0] === "RSL Wire" ? "RSL Wire" : `${out[0]} | RSL Wire`;
  const cur = name === "story" && arg.startsWith("history") ? "history" : name === "page" ? {desk: "coaches", previews: "scores", pickem: "scores"}[arg.split("/")[0]] || "news" : PARENT[name] || name; $$("#nav .mi>a,#tabbar a").forEach(a => a.getAttribute("href") === `#${cur}` ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  const base = name === "coach" ? h.split("-").slice(0, 2).join("-") : ""; if (!(base && base === prevBase)) scrollTo(0, 0); prevBase = base; $$(".seg [aria-current]").forEach(a => a.parentElement.scrollLeft = a.offsetLeft - 60);
  if (t > 1) $("#main").focus({preventScroll: true});
}
function mine() { $("#mineBtn").innerHTML = by[my] ? `${logo(my)}<span>${esc(by[my].coach)}</span>` : "My team"; $("#mineBtn").setAttribute("aria-label", by[my] ? `My team: ${my}. Change team` : "Pick my team");
  $("#teams").innerHTML = C.slice().sort((a, b) => a.team.localeCompare(b.team)).map(c => `<button data-pin="${esc(c.team)}" aria-pressed="${c.team === my}">${logo(c.team)}<span>${esc(c.team)}<small>${esc(c.coach)}</small></span></button>`).join("") + (my ? '<button data-pin="">No team</button>' : ""); }
let ix;
async function find(q) {
  q = q.trim().toLowerCase(); const cs = C.filter(c => !q || `${c.coach} ${c.team} ${D.teams[c.team].nick}`.toLowerCase().includes(q)).slice(0, q ? 6 : 8); let ps = [];
  if (q.length > 1) { ix ??= await load("players"); ps = ix.filter(p => p.n.toLowerCase().includes(q)).slice(0, 12); }
  $("#hits").innerHTML = cs.length + ps.length ? `<div class="list">${cs.map(c => standRow(c, 0, c.record)).join("")}${ps.map(p => `<a class="row" href="#player-${p.k}">${logo(p.t)}<span><b>${esc(p.n)}</b><small>${p.p}, ${esc(p.t)}</small></span><span class="muted">${sum(p)}</span></a>`).join("")}</div>` : `<p class="muted">Nothing matches "${esc(q)}".</p>`;
}
document.addEventListener("click", e => {
  const pin = e.target.closest("[data-pin]"); if (pin) { my = pin.dataset.pin || null; try { my ? localStorage.setItem("rslwire.team", my) : localStorage.removeItem("rslwire.team"); } catch {} $("#pick").close(); mine(); go(); return; }
  if (e.target.closest("[data-pick],#mineBtn")) return $("#pick").showModal();
  if (e.target.closest("#moreBtn")) return $("#more").showModal();
  if (e.target.closest("#searchBtn")) { $("#search").showModal(); $("#q").value = ""; find(""); return; }
  const dlg = e.target.closest("dialog"); if (dlg && (e.target === dlg || e.target.closest("[data-close],a"))) dlg.close();
  if (e.target.id === "skip") { e.preventDefault(); $("#main").focus(); }
});
document.addEventListener("keydown", e => { if (e.key === "/" && !/INPUT|SELECT/.test(e.target.tagName) && !$("dialog[open]")) { e.preventDefault(); $("#searchBtn").click(); } });
$("#q").addEventListener("input", e => find(e.target.value));
$("#nav").innerHTML = NAV.map(([h, l, sub], i) => `<div class="mi"><a href="#${h}">${l}</a><button aria-expanded="false" aria-controls="dd${i}" aria-label="Open ${l} menu">${svg("down")}</button><div class="dd" id="dd${i}"><div class="ddl">${sub.map(([k, t, d]) => `<a href="#${k}"><b>${t}</b>${d ? `<small>${d}</small>` : ""}</a>`).join("")}</div>${h === "coaches" ? '<div class="ddt" id="ddteams"></div>' : ""}</div></div>`).join("");
$("#fnav").innerHTML = NAV.map(([h, l, sub]) => `<div><b>${l}</b>${sub.map(([k, t]) => `<a href="#${k}">${t}</a>`).join("")}</div>`).join("");
$("#tabbar").innerHTML = [["home", "Home"], ["scores", "Scores"], ["coaches", "Coaches"], ["stats", "Stats"], ["news", "News"]].map(([h, l]) => `<a href="#${h}">${svg(h)}${l}</a>`).join("");
$("#morelinks").innerHTML = '<a class="solo" href="#home">Home</a>' + NAV.map(([h, l, sub]) => `<details name="menu"><summary>${l}${svg("down")}</summary>${sub.map(([k, t]) => `<a href="#${k}">${t}</a>`).join("")}</details>`).join("") + '<details name="menu"><summary>Coach pages' + svg("down") + '</summary><div class="ddt" id="menuteams"></div></details>';
/* dropdowns: hover for a mouse, the arrow button for touch and keyboard */
{
  const items = $$(".mi"), set = (m, on) => { m.classList.toggle("open", on); $("button", m).setAttribute("aria-expanded", on); }, shut = x => items.forEach(m => m !== x && set(m, false)); let timer;
  items.forEach(m => {
    m.addEventListener("pointerenter", e => { if (e.pointerType !== "mouse") return; clearTimeout(timer); timer = setTimeout(() => { shut(m); set(m, true); }, $(".mi.open") ? 0 : 90); });
    m.addEventListener("pointerleave", e => { if (e.pointerType !== "mouse") return; clearTimeout(timer); timer = setTimeout(() => set(m, false), 180); });
    m.addEventListener("focusout", e => { if (!m.contains(e.relatedTarget)) set(m, false); });
    $("button", m).onclick = e => { clearTimeout(timer); const on = !(e.detail === 0 || e.pointerType !== "mouse" ? m.classList.contains("open") : false); shut(m); set(m, on); };
    m.addEventListener("keydown", e => { if (e.key === "Escape") { set(m, false); $("button", m).focus(); } if (e.key === "ArrowDown") { e.preventDefault(); shut(m); set(m, true); const L = $$(".dd a", m), i = L.indexOf(document.activeElement); L[Math.min(i + 1, L.length - 1)].focus(); } if (e.key === "ArrowUp") { e.preventDefault(); const L = $$(".dd a", m), i = L.indexOf(document.activeElement); i > 0 ? L[i - 1].focus() : $("button", m).focus(); } });
  });
  document.addEventListener("click", e => { if (!e.target.closest(".mi")) shut(); else if (e.target.closest(".mi a")) { shut(); document.activeElement.blur?.(); } });
}
get("core").then(async d => { if (d.packed) PACK = {...await get("pack-logos")}; D = d; C = d.coaches; by = Object.fromEntries(C.map(c => [c.team, c])); if (my && !by[my]) my = null; D.move = Object.fromEntries(C.map(c => [c.team, c.ranks.at(-2)]));
  $("#stamp").textContent = `Updated ${new Date(d.updated * 1000).toLocaleString([], {month: "short", day: "numeric", hour: "numeric", minute: "2-digit"})}`; mine(); $("#ddteams").innerHTML = $("#menuteams").innerHTML = C.slice().sort((a, b) => a.team.localeCompare(b.team)).map(c => `<a href="${cHref(c.team)}">${logo(c.team)}<span>${esc(c.team)}<small>${esc(c.coach)}</small></span></a>`).join(""); addEventListener("hashchange", go); go(); })
  .catch(e => { console.error(e); $("#main").innerHTML = '<div class="wrap pad"><h1>The Wire didn\'t load</h1><p class="muted" style="margin-top:12px">Check your connection and refresh the page.</p></div>'; });
}
