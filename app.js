(() => {
  const params = new URLSearchParams(location.search);
  const cfg = Object.assign(
    { SHEET_URL: "", SHEET_NAME: "", OFFERS_TAB: "", JOININGS_TAB: "", REFRESH_SECONDS: 5, ROWS_PER_PAGE: 4, PAGE_SECONDS: 8, TAGLINE: "" },
    window.BOARD_CONFIG || {}
  );
  // Optional overrides: index.html?sheet=<url or id>&tab=<name>&rows=5
  if (params.get("sheet")) cfg.SHEET_URL = params.get("sheet");
  if (params.get("tab")) cfg.SHEET_NAME = params.get("tab");
  if (params.get("rows")) cfg.ROWS_PER_PAGE = Number(params.get("rows")) || cfg.ROWS_PER_PAGE;

  const DEMO = [
    { name: "Priya", team: "Talent Gladiators", offers: 4, joinings: 0 },
    { name: "Agalya", team: "Talent Gladiators", offers: 2, joinings: 2 },
    { name: "Shweta", team: "Guardians of Talent", offers: 1, joinings: 0 },
    { name: "Bikash", team: "Talent Gladiators", offers: 0, joinings: 2 },
    { name: "Monika A", team: "Talent Titans", offers: 0, joinings: 1 },
  ];

  const $ = (id) => document.getElementById(id);
  const AVATAR =
    '<svg viewBox="0 0 40 40"><circle cx="20" cy="13" r="8.5" fill="#5b6fa3"/><path d="M3 42c0-11 7.5-17 17-17s17 6 17 17Z" fill="#5b6fa3"/></svg>';

  // ── Fit the 1920×1080 stage to whatever screen we're on ──
  const stage = $("stage");
  function fit() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `scale(${s}) translate(-50%, -50%)`;
  }
  addEventListener("resize", fit);
  fit();

  // ── Confetti ──
  const confetti = $("confetti");
  for (let i = 0; i < 34; i++) {
    const p = document.createElement("i");
    const w = 8 + Math.random() * 16;
    p.style.cssText =
      `left:${Math.random() * 100}vw;width:${w}px;height:${w * (0.4 + Math.random() * 0.5)}px;` +
      `--dx:${(Math.random() - 0.5) * 20}vw;--rot:${(Math.random() - 0.5) * 1400}deg;` +
      `animation-duration:${9 + Math.random() * 12}s;animation-delay:${-Math.random() * 20}s;`;
    confetti.appendChild(p);
  }

  $("tagline").textContent = cfg.TAGLINE;

  function setDate() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    $("date").textContent = `${p(d.getDate())}-${p(d.getMonth() + 1)}-${d.getFullYear()}`;
  }

  function setStatus(kind, text) {
    const el = $("status");
    el.className = kind;
    el.querySelector("span").textContent = text;
  }

  // ── Google Sheet loader (JSONP, so it works from any host or a local file) ──
  const idMatch = /\/d\/([\w-]+)/.exec(cfg.SHEET_URL);
  const sheetId = idMatch ? idMatch[1] : cfg.SHEET_URL.trim();
  const gidMatch = /[#&?]gid=(\d+)/.exec(cfg.SHEET_URL);

  let seq = 0;
  function fetchSheet(tab) {
    return new Promise((resolve, reject) => {
      const cb = "__board_" + Date.now() + "_" + seq++;
      const s = document.createElement("script");
      const done = (fn, v) => { clearTimeout(timer); delete window[cb]; s.remove(); fn(v); };
      const timer = setTimeout(() => done(reject, new Error("timeout")), 12000);
      window[cb] = (res) =>
        res && res.status !== "error" && res.table
          ? done(resolve, res.table)
          : done(reject, new Error("sheet error"));
      s.onerror = () => done(reject, new Error("unreachable"));
      const which = tab ? `sheet=${encodeURIComponent(tab)}` : gidMatch ? `gid=${gidMatch[1]}` : "gid=0";
      s.src =
        `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq` +
        `?tqx=out:json;responseHandler:${cb}&headers=1&${which}&_=${Date.now()}`;
      document.head.appendChild(s);
    });
  }

  const cell = (c) => (c && c.v != null ? c.v : "");
  const toNum = (v) => { const n = parseFloat(String(v).replace(/,/g, "")); return isFinite(n) ? n : 0; };

  function parseTable(table) {
    let rows = table.rows.map((r) => r.c.map(cell));
    let heads = table.cols.map((c) => String(c.label || "").trim().toLowerCase());
    if (!heads.some(Boolean) && rows.length) {
      heads = rows.shift().map((v) => String(v).trim().toLowerCase());
    }
    const col = (...keys) => heads.findIndex((h) => keys.some((k) => h.includes(k)));
    const iName = col("name", "recruiter"), iTeam = col("team"), iOff = col("offer"), iJoin = col("join");
    if (iName < 0 || (iOff < 0 && iJoin < 0)) throw new Error("columns");

    // Sum repeated names, so the sheet can be a running log or a summary.
    const people = new Map();
    for (const r of rows) {
      const name = String(r[iName]).trim();
      if (!name) continue;
      const team = iTeam >= 0 ? String(r[iTeam]).trim() : "";
      const key = (name + "|" + team).toLowerCase();
      const p = people.get(key) || { name, team, offers: 0, joinings: 0 };
      if (iOff >= 0) p.offers += toNum(r[iOff]);
      if (iJoin >= 0) p.joinings += toNum(r[iJoin]);
      people.set(key, p);
    }
    return [...people.values()];
  }

  // ── Rendering ──
  // Everyone with a count above 0 is shown, highest first. If a panel has more
  // people than fit on one screen, it rotates through pages automatically.
  const lists = {
    offers: { field: "offers", unit: "Offers", sig: "", rows: [], page: 0, prev: new Map() },
    joinings: { field: "joinings", unit: "Joinings", sig: "", rows: [], page: 0, prev: new Map() },
  };
  const perPage = () => Math.max(1, cfg.ROWS_PER_PAGE);
  const pageCount = (L) => Math.max(1, Math.ceil(L.rows.length / perPage()));

  function draw(id, changed) {
    const L = lists[id];
    const ul = $(id);
    const pages = pageCount(L);
    if (L.page >= pages) L.page = 0;
    const shown = L.rows.slice(L.page * perPage(), (L.page + 1) * perPage());
    const slots = pages > 1 ? perPage() : Math.max(shown.length, 1);

    ul.style.fontSize = Math.round(40 * Math.min(1, 3 / slots)) + "px";
    ul.textContent = "";
    if (!shown.length) {
      const li = document.createElement("li");
      li.className = "empty";
      li.textContent = "No updates yet";
      ul.appendChild(li);
    }
    shown.forEach((p, i) => {
      const li = document.createElement("li");
      li.className = "row";
      li.style.animationDelay = i * 0.08 + "s";
      li.innerHTML = `<div class="avatar">${AVATAR}</div><div class="who"><b></b><small></small></div><div class="num"></div><div class="unit"></div>`;
      li.querySelector("b").textContent = p.name;
      li.querySelector("small").textContent = p.team ? `(${p.team})` : "";
      const num = li.querySelector(".num");
      num.textContent = p.count;
      li.querySelector(".unit").textContent = p.count === 1 ? L.unit.replace(/s$/, "") : L.unit;
      if (changed && changed.has(p.key)) num.classList.add("bump");
      ul.appendChild(li);
    });
    // Keep the row size steady on a short last page.
    for (let i = shown.length; shown.length && i < slots; i++) {
      const li = document.createElement("li");
      li.className = "row filler";
      ul.appendChild(li);
    }

    const dots = ul.parentNode.querySelector(".pages");
    dots.textContent = "";
    for (let i = 0; pages > 1 && i < pages; i++) {
      dots.appendChild(document.createElement("i")).className = i === L.page ? "on" : "";
    }
  }

  function renderList(id, people) {
    const L = lists[id];
    const rows = people
      .filter((p) => p[L.field] > 0)
      .map((p) => ({ key: (p.name + "|" + p.team).toLowerCase(), name: p.name, team: p.team, count: p[L.field] }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

    const sig = JSON.stringify(rows);
    if (sig === L.sig) return;
    const first = L.sig === "";
    L.sig = sig;

    // Which numbers are new or different since the last read?
    const changed = new Set(first ? [] : rows.filter((r) => L.prev.get(r.key) !== r.count).map((r) => r.key));
    L.prev = new Map(rows.map((r) => [r.key, r.count]));
    L.rows = rows;
    // Jump to the page holding the first change so the update is seen right away.
    const at = rows.findIndex((r) => changed.has(r.key));
    if (at >= 0) L.page = Math.floor(at / perPage());
    draw(id, changed);
  }

  setInterval(() => {
    for (const id in lists) {
      if (pageCount(lists[id]) > 1) {
        lists[id].page = (lists[id].page + 1) % pageCount(lists[id]);
        draw(id);
      }
    }
  }, Math.max(3, cfg.PAGE_SECONDS) * 1000);

  function render(people) {
    renderList("offers", people);
    renderList("joinings", people);
  }

  // ── Main loop ──
  async function tick() {
    setDate();
    if (!sheetId) {
      render(DEMO);
      setStatus("demo", "Demo data — add your Google Sheet link in config.js");
      return;
    }
    try {
      // Two tabs (one per panel) if both are named, otherwise a single combined tab.
      const tabs = cfg.OFFERS_TAB && cfg.JOININGS_TAB ? [cfg.OFFERS_TAB, cfg.JOININGS_TAB] : [cfg.SHEET_NAME];
      const tables = await Promise.all(tabs.map(fetchSheet));
      render(tables.flatMap(parseTable));
      setStatus("", "Live · updated " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    } catch (e) {
      // Keep showing the last good data; just flag the problem.
      setStatus(
        "warn",
        e.message === "columns"
          ? "Sheet tabs need columns: Name, Team, and Offers / Joinings"
          : "Can't read the sheet — check it is shared as “Anyone with the link”. Retrying…"
      );
    } finally {
      setTimeout(tick, Math.max(2, cfg.REFRESH_SECONDS) * 1000);
    }
  }
  tick();

  // ── Self-update: reload when a new version of the board is deployed, so the
  //    TV never needs a manual refresh. (Skipped when opened as a local file.) ──
  if (location.protocol.startsWith("http")) {
    let known = null;
    const check = async () => {
      try {
        const res = await fetch("index.html?_=" + Date.now(), { cache: "no-store" });
        if (!res.ok) return;
        const text = await res.text();
        if (known !== null && text !== known) location.reload();
        known = text;
      } catch (e) { /* offline: try again next time */ }
    };
    check();
    setInterval(check, 60000);
  }
})();
