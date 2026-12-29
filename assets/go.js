/* Sends the Wire's older pages (the ones Discord posts link to) to the same thing on the new site.
   The older pages stay in place: Discord reads its link previews from them, and the bots read their tables. */
window.rslRoute = path => {   // "recaps/2030/123" -> "game-123"
  const p = path.replace(/^\/+|\.html$/g, ""), m = p.match(/^(\w+)\/(.+)$/);
  if (!m) return null;
  const [, dir, f] = m;
  if (dir === "recaps") return `game-${f.split("/").pop()}`;
  if (dir === "coaches") return f === "index" ? "coaches" : f === "stats" ? "teamstats" : `coach-${f}`;
  if (dir === "best") return "best";
  if (dir === "desk" && f.startsWith("power-")) return f;
  if (dir === "records") return "history-records";
  if (dir === "recruiting") return f === "class-rankings" ? "recruiting" : "recruiting-commits";
  if (dir === "history" && f === "index") return "history";
  return /^(report|analysis|history)$/.test(dir) ? `story-${dir}-${f}` : `page-${p}`;
};
(() => {
  const base = document.currentScript.src.replace(/assets\/go\.js.*$/, ""), here = location.href.split(/[?#]/)[0];
  const to = !/[?&]plain\b/.test(location.search) && here.startsWith(base) && rslRoute(here.slice(base.length));
  if (to) location.replace(`${base}#${to}`);
})();
