(() => {
  const CFG = window.SITE_CONFIG;
  const API = "https://fortnite-api.com";
  const $ = (s) => document.querySelector(s);
  const pad = (n) => String(n).padStart(2, "0");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const TYPES = {
    season: "Season", event: "Event", live: "Live event",
    comp: "Competitive", update: "Update", shop: "Shop",
  };

  const events = CFG.events
    .map((e) => ({ ...e, s: new Date(e.start), e: e.end ? new Date(e.end) : null }))
    .sort((a, b) => a.s - b.s);

  // ---------- helpers ----------
  function split(ms) {
    ms = Math.max(0, ms);
    const t = Math.floor(ms / 1000);
    return { d: Math.floor(t / 86400), h: Math.floor((t % 86400) / 3600), m: Math.floor((t % 3600) / 60), s: t % 60 };
  }
  function fmt(ms) {
    const { d, h, m, s } = split(ms);
    return (d ? d + "d " : "") + `${pad(h)}:${pad(m)}:${pad(s)}`;
  }
  const fmtDate = (d) => d.toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

  function nextUtcMidnight(now) {
    const d = new Date(now);
    d.setUTCHours(24, 0, 0, 0);
    return d;
  }
  function nextWeekly(now, dow = 4, hour = 14) { // Thursday 14:00 UTC
    const d = new Date(now);
    d.setUTCHours(hour, 0, 0, 0);
    let add = (dow - d.getUTCDay() + 7) % 7;
    if (add === 0 && d <= now) add = 7;
    d.setUTCDate(d.getUTCDate() + add);
    return d;
  }

  // ---------- timers ----------
  const seasonStart = new Date(CFG.season.start);
  const seasonEnd = new Date(CFG.season.end);
  $("#season-name").textContent = CFG.season.name;
  $("#season-meta").textContent = `Ends ${fmtDate(seasonEnd)} (your time)`;
  $("#t-shop-local").textContent = "your time " + nextUtcMidnight(new Date()).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

  function tick() {
    const now = new Date();
    const left = split(seasonEnd - now);
    for (const k of ["d", "h", "m", "s"]) {
      document.querySelector(`#season-countdown [data-u="${k}"]`).textContent = k === "d" ? left[k] : pad(left[k]);
    }
    const pct = Math.min(100, Math.max(0, ((now - seasonStart) / (seasonEnd - seasonStart)) * 100));
    $("#season-bar").style.width = pct + "%";

    const mid = nextUtcMidnight(now);
    $("#t-shop").textContent = fmt(mid - now);
    $("#t-daily").textContent = fmt(mid - now);
    $("#t-weekly").textContent = fmt(nextWeekly(now) - now);

    const next = events.find((e) => e.s > now);
    if (next) {
      $("#t-next").textContent = fmt(next.s - now);
      $("#t-next-name").textContent = next.title;
    }
    document.querySelectorAll("[data-count]").forEach((el) => {
      const ms = new Date(el.dataset.count) - now;
      el.textContent = ms > 0 ? fmt(ms) : "Live / done";
    });
  }
  tick();
  setInterval(tick, 1000);

  // ---------- calendar ----------
  const legend = $("#legend");
  legend.innerHTML = Object.entries(TYPES).map(([k, v]) => `<span><i class="c-${k}"></i>${v}</span>`).join("");

  let view = new Date();
  view.setDate(1);

  const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const dayStart = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

  function eventsOn(day) {
    const ds = dayStart(day);
    return events.filter((e) => {
      const s = dayStart(e.s);
      const en = e.e ? dayStart(e.e) : s;
      return ds >= s && ds <= en;
    });
  }

  function renderCal() {
    const y = view.getFullYear(), m = view.getMonth();
    $("#cal-title").textContent = view.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    const first = new Date(y, m, 1);
    const start = new Date(y, m, 1 - first.getDay());
    const today = new Date();
    let html = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => `<div class="dow">${d}</div>`).join("");
    for (let i = 0; i < 42; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const cls = ["day", d.getMonth() !== m ? "other" : "", sameDay(d, today) ? "today" : ""].join(" ");
      const chips = eventsOn(d).map((e) => {
        const idx = events.indexOf(e);
        const cont = !sameDay(d, e.s) ? " cont" : "";
        return `<button class="chip c-${e.type}${cont}" data-i="${idx}" title="${esc(e.title)}">${esc(e.title)}</button>`;
      }).join("");
      html += `<div class="${cls}"><span class="n">${d.getDate()}</span>${chips}</div>`;
    }
    $("#cal-grid").innerHTML = html;
  }
  $("#cal-prev").onclick = () => { view.setMonth(view.getMonth() - 1); renderCal(); };
  $("#cal-next").onclick = () => { view.setMonth(view.getMonth() + 1); renderCal(); };
  $("#cal-grid").addEventListener("click", (ev) => {
    const c = ev.target.closest(".chip");
    if (c) openEvent(events[+c.dataset.i]);
  });
  renderCal();

  function renderUpcoming() {
    const now = new Date();
    const list = events.filter((e) => (e.e || e.s) > now).slice(0, 8);
    $("#upcoming-list").innerHTML = list.map((e) => {
      const live = e.s <= now;
      return `<li data-i="${events.indexOf(e)}"><em>${live ? "LIVE" : `<span data-count="${e.start}"></span>`}</em>
        <b><i class="chip-dot c-${e.type}" style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:6px"></i>${esc(e.title)}</b>
        <span>${fmtDate(e.s)}</span></li>`;
    }).join("") || "<li>No upcoming events — add some in events.js</li>";
    tick();
  }
  $("#upcoming-list").addEventListener("click", (ev) => {
    const li = ev.target.closest("li[data-i]");
    if (li) openEvent(events[+li.dataset.i]);
  });
  renderUpcoming();

  // ---------- modal ----------
  const modal = $("#modal");
  function openModal(html) { $("#modal-body").innerHTML = html; modal.hidden = false; tick(); }
  $("#modal-close").onclick = () => (modal.hidden = true);
  modal.onclick = (e) => { if (e.target === modal) modal.hidden = true; };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") modal.hidden = true; });

  function openEvent(e) {
    const now = new Date();
    const target = e.s > now ? e.start : e.e && e.e > now ? e.end : null;
    openModal(`
      <p class="eyebrow">${TYPES[e.type] || "Event"}</p>
      <h3 style="font-size:2rem">${esc(e.title)}</h3>
      <p class="muted">Starts: ${fmtDate(e.s)}${e.e ? `<br>Ends: ${fmtDate(e.e)}` : ""}</p>
      ${target ? `<p class="muted" style="margin-top:.8rem">${e.s > now ? "Starts in" : "Ends in"}</p><p class="t" data-count="${target}"></p>` : `<p class="muted" style="margin-top:.8rem">This event has ended.</p>`}
      ${e.note ? `<p>${esc(e.note)}</p>` : ""}`);
  }

  // ---------- item shop ----------
  let shopItems = [];
  function entryToItem(en) {
    const br = en.brItems?.[0] || en.tracks?.[0] || en.instruments?.[0] || en.cars?.[0] || en.legoKits?.[0] || {};
    const img =
      en.newDisplayAsset?.renderImages?.[0]?.image ||
      en.bundle?.image ||
      br.images?.featured || br.images?.icon || br.images?.large || br.images?.small || br.albumArt || "";
    return {
      name: en.bundle?.name || br.name || br.title || "Item",
      type: en.bundle ? "Bundle" : br.type?.displayValue || (br.albumArt ? "Jam Track" : ""),
      rarity: br.rarity?.displayValue || "",
      desc: br.description || br.artist || "",
      price: en.finalPrice,
      regular: en.regularPrice,
      img,
      bg: en.colors?.color1 ? `#${en.colors.color1.slice(0, 6)}` : "#2a2a4d",
    };
  }
  function renderShop() {
    const q = $("#shop-search").value.trim().toLowerCase();
    const list = shopItems.filter((i) => !q || i.name.toLowerCase().includes(q) || i.type.toLowerCase().includes(q));
    $("#shop-grid").innerHTML = list.map((i, n) => `
      <div class="item" data-n="${shopItems.indexOf(i)}">
        <div class="img" style="background-color:${i.bg};background-image:url('${esc(i.img)}')"></div>
        <div class="info">
          <div class="name">${esc(i.name)}</div>
          <div class="type">${esc(i.type)}</div>
          <div class="price">${i.price} V-Bucks${i.regular > i.price ? ` <s class="muted">${i.regular}</s>` : ""}</div>
        </div>
      </div>`).join("") || `<p class="muted">No items match.</p>`;
  }
  $("#shop-search").addEventListener("input", renderShop);
  $("#shop-grid").addEventListener("click", (ev) => {
    const el = ev.target.closest(".item");
    if (!el) return;
    const i = shopItems[+el.dataset.n];
    openModal(`${i.img ? `<img src="${esc(i.img)}" alt="" style="background:${i.bg}">` : ""}
      <h3 style="font-size:2rem">${esc(i.name)}</h3>
      <p class="muted">${esc([i.rarity, i.type].filter(Boolean).join(" · "))}</p>
      ${i.desc ? `<p>${esc(i.desc)}</p>` : ""}
      <p class="t" style="font-size:2rem">${i.price} V-Bucks</p>
      <p class="muted">Leaves the shop in <span data-count="${nextUtcMidnight(new Date()).toISOString()}"></span> (unless it stays another day)</p>`);
  });

  fetch(`${API}/v2/shop`)
    .then((r) => r.json())
    .then((j) => {
      const entries = j.data?.entries || [];
      const seen = new Set();
      shopItems = entries.map(entryToItem).filter((i) => {
        const k = i.name + i.price;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
      renderShop();
    })
    .catch(() => ($("#shop-grid").innerHTML = `<p class="muted">Couldn't load the shop right now. Try again later.</p>`));

  // ---------- news ----------
  fetch(`${API}/v2/news/br`)
    .then((r) => r.json())
    .then((j) => {
      const motds = j.data?.motds || [];
      if (!motds.length && j.data?.image) {
        $("#news-grid").innerHTML = `<img src="${esc(j.data.image)}" alt="Fortnite news" style="width:100%;border-radius:14px">`;
        return;
      }
      $("#news-grid").innerHTML = motds.map((n) => `
        <article class="news">
          <img src="${esc(n.tileImage || n.image)}" alt="" loading="lazy">
          <div><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p></div>
        </article>`).join("") || `<p class="muted">No news right now.</p>`;
    })
    .catch(() => ($("#news-grid").innerHTML = `<p class="muted">Couldn't load news right now.</p>`));

  // ---------- map ----------
  fetch(`${API}/v1/map`)
    .then((r) => r.json())
    .then((j) => {
      const img = j.data?.images?.pois || j.data?.images?.blank;
      $("#map-box").innerHTML = img
        ? `<a href="${esc(img)}" target="_blank" rel="noopener"><img src="${esc(img)}" alt="Current Fortnite map with named locations" loading="lazy"></a>`
        : `<p class="muted">Map not available.</p>`;
    })
    .catch(() => ($("#map-box").innerHTML = `<p class="muted">Couldn't load the map right now.</p>`));
})();
