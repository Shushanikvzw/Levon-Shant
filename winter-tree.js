/* =========================================================
   winter-tree.js — the interactive wish tree of the winter edition.
   Visitors pick an ornament, write a wish and hang it on the tree.

   Wishes are stored in the Supabase table "tree_wishes"
   (supabase/migrations/0028_tree_wishes.sql). A new wish is hidden from
   everyone else until staff approve it in admin.html → «🎄 Մաղթանքներ».
   Until that table exists, a wish is kept only in the visitor's own browser.
   ========================================================= */
window.startWishTree = ({ hero, TREE, LIGHTS, STAR, seasonStart }) => {
  const T = {
    hy: {
      cta: "Կախել մաղթանք տոնածառին", title: "Մաղթանքների տոնածառ", lede: "Ընտրեք խաղալիք, գրեք Ձեր մաղթանքը և կախեք այն մեր տոնածառին։",
      kind: "Խաղալիք", kinds: ["Նուռ", "Գնդիկ", "Աստղ", "Զանգակ", "Սիրտ", "Փաթիլ"], color: "Գույն", colors: ["Կարմիր", "Ոսկեգույն", "Կապույտ", "Սպիտակ", "Վարդագույն"],
      msg: "Ձեր մաղթանքը", ph: "Օրինակ՝ առողջություն և խաղաղություն բոլորին", name: "Անուն (ըստ ցանկության)",
      hint: "Գրեք միայն անունը՝ առանց ազգանվան, հեռախոսահամարի կամ հասցեի։", place: "Հպեք ծառին՝ Ձեր խաղալիքի տեղն ընտրելու համար։", hang: "Կախել տոնածառին", busy: "Կախվում է…",
      shared: "Շնորհակալություն։ Ձեր մաղթանքը ծառին է։ Մյուսները կտեսնեն այն դպրոցի հաստատումից հետո։", local: "Ձեր մաղթանքը ծառին է։ Առայժմ այն տեսանելի է միայն այս սարքում։",
      empty: "Նախ գրեք Ձեր մաղթանքը։", err: "Չհաջողվեց պահպանել մաղթանքը։ Խնդրում ենք փորձել մի փոքր ուշ։",
      lights: "Լույսեր", modes: ["Թարթող", "Ալիք", "Մշտական", "Անջատված"], bulbs: "Հպեք լամպին՝ գույնը փոխելու համար։",
      none: "Ծառը սպասում է առաջին մաղթանքին։", read: "Հպեք խաղալիքին՝ մաղթանքը կարդալու համար։", prev: "Նախորդ մաղթանքը", next: "Հաջորդ մաղթանքը",
      pending: "Սպասում է հաստատման", mine: "Տեսանելի է միայն Ձեզ", sample: "Օրինակ՝ նախադիտման համար", ghost: "Ձեր խաղալիքը. տեղափոխեք սլաքներով", wish: "Մաղթանք"
    },
    nl: {
      cta: "Hang een wens in de boom", title: "De wensboom", lede: "Kies een versiering, schrijf je wens en hang ze in onze kerstboom.",
      kind: "Versiering", kinds: ["Granaatappel", "Kerstbal", "Ster", "Belletje", "Hart", "Sneeuwvlok"], color: "Kleur", colors: ["Rood", "Goud", "Blauw", "Wit", "Roze"],
      msg: "Jouw wens", ph: "Bijvoorbeeld: gezondheid en vrede voor iedereen", name: "Voornaam (niet verplicht)",
      hint: "Schrijf alleen je voornaam, zonder achternaam, telefoonnummer of adres.", place: "Tik op de boom om een plekje te kiezen.", hang: "Hang in de boom", busy: "Even geduld…",
      shared: "Dank je wel! Je wens hangt in de boom. Anderen zien ze zodra de school ze heeft goedgekeurd.", local: "Je wens hangt in de boom. Voorlopig is ze alleen op dit toestel te zien.",
      empty: "Schrijf eerst je wens.", err: "Je wens kon niet worden bewaard. Probeer het straks opnieuw.",
      lights: "Lichtjes", modes: ["Twinkelen", "Golf", "Vast", "Uit"], bulbs: "Tik op een lampje om de kleur te veranderen.",
      none: "De boom wacht op de eerste wens.", read: "Tik op een versiering om de wens te lezen.", prev: "Vorige wens", next: "Volgende wens",
      pending: "Wacht op goedkeuring", mine: "Alleen zichtbaar voor jou", sample: "Voorbeeld in deze preview", ghost: "Jouw versiering, verplaats ze met de pijltjestoetsen", wish: "Wens"
    },
    en: {
      cta: "Hang a wish on the tree", title: "The wish tree", lede: "Choose an ornament, write your wish and hang it on our Christmas tree.",
      kind: "Ornament", kinds: ["Pomegranate", "Bauble", "Star", "Bell", "Heart", "Snowflake"], color: "Colour", colors: ["Red", "Gold", "Blue", "White", "Pink"],
      msg: "Your wish", ph: "For example: health and peace for everyone", name: "First name (optional)",
      hint: "Write only a first name, with no surname, phone number or address.", place: "Tap the tree to choose a spot for your ornament.", hang: "Hang it on the tree", busy: "Hanging it up…",
      shared: "Thank you! Your wish is on the tree. Others will see it once the school has approved it.", local: "Your wish is on the tree. For now it is visible only on this device.",
      empty: "Write your wish first.", err: "Your wish could not be saved. Please try again in a moment.",
      lights: "Lights", modes: ["Twinkle", "Wave", "Steady", "Off"], bulbs: "Tap a bulb to change its colour.",
      none: "The tree is waiting for its first wish.", read: "Tap an ornament to read its wish.", prev: "Previous wish", next: "Next wish",
      pending: "Waiting for approval", mine: "Visible only to you", sample: "Example in this preview", ghost: "Your ornament, move it with the arrow keys", wish: "Wish"
    }
  };
  const KINDS = ["pomegranate", "ball", "star", "bell", "heart", "snowflake"];
  const COLORS = { red: ["#D2344F", "#8E1B30"], gold: ["#F0BC4E", "#B0760F"], blue: ["#4C9FD8", "#235F8E"], white: ["#FFFFFF", "#B4CDD1"], pink: ["#F48FB1", "#B94C74"] };
  const MODES = ["twinkle", "wave", "steady", "off"];
  const t = () => T[document.documentElement.lang] || T.hy;
  const $ = (s, r = document) => r.querySelector(s);
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

  /* ---------- ornaments, drawn around 0,0 with the hook at the top ---------- */
  const ornament = (kind, color) => {
    const [a, b] = COLORS[color] || COLORS.red, cap = `<path d="M-3-13h6v-4h-6Z" fill="#C2913C"/>`;
    return {
      pomegranate: `<path d="M-5-10-7-18-2-14 0-19 2-14 7-18 5-10Z" fill="${b}"/><circle r="12.5" fill="${a}"/><path d="M4-12A12.6 12.6 0 0 1-3 12.3 17 17 0 0 0 4-12Z" fill="${b}"/><circle cx="-5" cy="-4" r="2.8" fill="#fff" opacity=".6"/>`,
      ball: `${cap}<circle r="13" fill="${a}"/><path d="M4-12.4A13 13 0 0 1-4 12.4 18 18 0 0 0 4-12.4Z" fill="${b}"/><path d="M-12.6-2Q0 4 12.6-2V3Q0 9-12.6 3Z" fill="#fff" opacity=".75"/><circle cx="-5" cy="-6" r="2.6" fill="#fff" opacity=".8"/>`,
      star: `<path d="M0-16 4.4-5.6 15.6-4.8 7 2.6 9.8 13.6 0 7.6-9.8 13.6-7 2.6-15.6-4.8-4.4-5.6Z" fill="${a}" stroke="${b}" stroke-width="1"/><path d="M0-16 4.4-5.6 15.6-4.8 7 2.6 9.8 13.6 0 7.6Z" fill="${b}" opacity=".55"/>`,
      bell: `<circle cy="11" r="3.6" fill="${b}"/><path d="M0-15Q9-14 9-3 9 4 14 9H-14Q-9 4-9-3-9-14 0-15Z" fill="${a}"/><path d="M0-15Q9-14 9-3 9 4 14 9H5Q3-4 0-15Z" fill="${b}" opacity=".6"/><path d="M-2-15h4v-3h-4Z" fill="#C2913C"/>`,
      heart: `<path d="M0 13Q-15 3-14-6-12-14-5-13-1-12 0-8 1-12 5-13 12-14 14-6 15 3 0 13Z" fill="${a}"/><path d="M0 13Q9 4 8-13 13-12 14-6 15 3 0 13Z" fill="${b}" opacity=".7"/><circle cx="-7" cy="-7" r="2.6" fill="#fff" opacity=".7"/>`,
      snowflake: `<circle r="13" fill="${b}"/><g stroke="${color === "white" ? "#fff" : a}" stroke-width="2.4" stroke-linecap="round" fill="none">${[0, 60, 120].map(d => `<path transform="rotate(${d})" d="M0-10V10M-3-8 0-5 3-8M-3 8 0 5 3 8"/>`).join("")}</g>`
    }[kind] || "";
  };

  /* ---------- where an ornament may hang (tree centre line is x=1254) ---------- */
  const CX = 1254, TIERS = [[236, 338, 5, 42], [338, 436, 28, 78], [436, 540, 48, 112], [540, 634, 74, 136]];
  const half = y => { const [y0, y1, a, b] = TIERS.find(q => y <= q[1]) || TIERS[3]; const k = Math.max(0, Math.min(1, (y - y0) / (y1 - y0))); return a + (b - a) * k ** 1.5; };
  const clamp = (x, y) => { y = Math.max(262, Math.min(632, +y || 450)); const h = Math.max(4, half(y) - 7); return [Math.round(Math.max(CX - h, Math.min(CX + h, +x || CX))), Math.round(y)]; };
  const freeSpot = () => { // the roomiest of a set of random places
    let best = [CX, 470], far = -1;
    for (let i = 0; i < 90; i++) {
      const y = 280 + 350 * Math.sqrt(Math.random()), p = clamp(CX + (Math.random() * 2 - 1) * half(y), y);
      const d = Math.min(60, ...wishes.map(w => Math.hypot(w.x - p[0], w.y - p[1])));
      if (d > far) { far = d; best = p; }
    }
    return best;
  };

  /* ---------- page parts ---------- */
  const sec = document.createElement("section");
  sec.id = "wishtree"; sec.className = "w-wish";
  sec.innerHTML = `<div class="container">
    <div class="w-stage">
      <svg class="w-bigtree" viewBox="1064 160 380 560" role="group">
        <defs><radialGradient id="wtGlow"><stop offset="0" stop-color="#FFDD8F" stop-opacity=".5"/><stop offset="1" stop-color="#FFDD8F" stop-opacity="0"/></radialGradient></defs>
        <ellipse cx="1254" cy="440" rx="190" ry="280" fill="url(#wtGlow)"/>
        <ellipse cx="1254" cy="690" rx="176" ry="22" fill="#DCEBEA"/><ellipse cx="1262" cy="684" rx="120" ry="9" fill="#A9C6CB"/>
        <g class="w-surface">${TREE}</g>${LIGHTS}${STAR}<g class="w-hung"></g><g class="w-ghost" tabindex="0" role="button"></g>
      </svg>
      <div class="w-tag" aria-live="polite"><p class="w-tagmsg"></p><p class="w-tagfrom"></p><p class="w-tagnote"></p>
        <div class="w-tagnav"><button type="button" data-step="-1">‹</button><span></span><button type="button" data-step="1">›</button></div></div>
    </div>
    <div class="w-side">
      <h2></h2><p class="w-lede"></p>
      <form class="w-wishform" novalidate>
        <fieldset class="w-kinds"><legend></legend><div>${KINDS.map((k, i) => `<label><input type="radio" name="wKind" value="${k}"${i ? "" : " checked"}><svg viewBox="-20 -21 40 40" aria-hidden="true"></svg><span></span></label>`).join("")}</div></fieldset>
        <fieldset class="w-colors"><legend></legend><div>${Object.entries(COLORS).map(([k, c], i) => `<label style="--sw:${c[0]}"><input type="radio" name="wColor" value="${k}"${i ? "" : " checked"}><i></i></label>`).join("")}</div></fieldset>
        <label class="w-l" for="wMsg"></label><textarea id="wMsg" maxlength="140" rows="3"></textarea><p class="w-count"></p>
        <label class="w-l" for="wName"></label><input id="wName" maxlength="30" autocomplete="off"><p class="w-hint"></p>
        <input class="w-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="w-place"></p><button type="submit" class="btn apricot"></button><p class="w-status" role="status"></p>
      </form>
      <fieldset class="w-modes"><legend></legend><div>${MODES.map(m => `<label><input type="radio" name="wLights" value="${m}"><span></span></label>`).join("")}</div><p></p></fieldset>
    </div></div>`;
  hero.after(sec);
  const cta = document.createElement("a"); cta.className = "btn ghost w-cta"; cta.href = "#wishtree"; $(".hero-cta", hero)?.append(cta);
  $(".w-herotree", hero)?.addEventListener("click", () => sec.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));

  const svg = $(".w-bigtree", sec), hung = $(".w-hung", sec), ghost = $(".w-ghost", sec), form = $("form", sec), msg = $("#wMsg", sec), nameIn = $("#wName", sec), status = $(".w-status", sec), submit = $("[type=submit]", form);
  const picked = n => form.querySelector(`[name=${n}]:checked`).value;
  let wishes = [], current = null, spot = [CX, 470], db = null, shared = false, statusKey = "";

  const clean = w => { const [x, y] = clamp(w.x, w.y); return { ...w, x, y, kind: KINDS.includes(w.kind) ? w.kind : "ball", color: COLORS[w.color] ? w.color : "red", text: String(w.text || "").slice(0, 140), name: String(w.name || "").slice(0, 30) }; };

  /* ---------- drawing ---------- */
  const drawTree = fresh => {
    const html = wishes.map(w => `<g class="w-orn" data-id="${encodeURIComponent(w.id)}" tabindex="0" role="button" transform="translate(${w.x} ${w.y})"><g class="${w.id === fresh ? "drop" : ""}">${ornament(w.kind, w.color)}</g><circle r="16" fill="transparent"/></g>`).join("");
    hung.innerHTML = html;
    [...hung.children].forEach((g, i) => { g.setAttribute("aria-label", `${t().wish}: ${wishes[i].text}`); g.classList.toggle("on", wishes[i].id === current); });
    const small = $(".w-herowishes", hero); if (small) small.innerHTML = wishes.map(w => `<g transform="translate(${w.x} ${w.y}) scale(.8)">${ornament(w.kind, w.color)}</g>`).join("");
  };
  const drawGhost = () => {
    ghost.setAttribute("transform", `translate(${spot[0]} ${spot[1]})`);
    ghost.innerHTML = `<circle class="ring" r="20"/>${ornament(picked("wKind"), picked("wColor"))}<circle r="20" fill="transparent"/>`;
    sec.querySelectorAll(".w-kinds svg").forEach((s, i) => { s.innerHTML = ornament(KINDS[i], picked("wColor")); });
  };
  const drawTag = () => {
    const l = t(), i = wishes.findIndex(w => w.id === current), w = wishes[i], tag = $(".w-tag", sec);
    tag.classList.toggle("open", !!w);
    $(".w-tagmsg", tag).textContent = w ? w.text : wishes.length ? l.read : l.none;
    $(".w-tagfrom", tag).textContent = w?.name || "";
    $(".w-tagnote", tag).textContent = w?.sample ? l.sample : w?.mine ? (w.shared ? l.pending : l.mine) : "";
    $(".w-tagnav", tag).hidden = wishes.length < 2;
    $(".w-tagnav span", tag).textContent = w ? `${i + 1} / ${wishes.length}` : wishes.length;
    [...hung.children].forEach((g, k) => g.classList.toggle("on", wishes[k].id === current));
  };
  const count = () => { $(".w-count", sec).textContent = `${msg.value.length} / 140`; };
  const words = () => {
    const l = t();
    cta.textContent = l.cta; $("h2", sec).textContent = l.title; $(".w-lede", sec).textContent = l.lede; svg.setAttribute("aria-label", l.title);
    $(".w-kinds legend", sec).textContent = l.kind; sec.querySelectorAll(".w-kinds span").forEach((e, i) => { e.textContent = l.kinds[i]; });
    $(".w-colors legend", sec).textContent = l.color; sec.querySelectorAll(".w-colors input").forEach((e, i) => { e.setAttribute("aria-label", l.colors[i]); e.parentElement.title = l.colors[i]; });
    $("[for=wMsg]", sec).textContent = l.msg; msg.placeholder = l.ph; $("[for=wName]", sec).textContent = l.name; $(".w-hint", sec).textContent = l.hint;
    submit.textContent = l.hang; $(".w-place", sec).textContent = l.place; status.textContent = statusKey ? l[statusKey] : "";
    $(".w-modes legend", sec).textContent = l.lights; sec.querySelectorAll(".w-modes span").forEach((e, i) => { e.textContent = l.modes[i]; }); $(".w-modes p", sec).textContent = l.bulbs;
    $("[data-step='-1']", sec).setAttribute("aria-label", l.prev); $("[data-step='1']", sec).setAttribute("aria-label", l.next); ghost.setAttribute("aria-label", l.ghost);
    drawTree(); drawTag();
  };
  const say = (key, bad) => { statusKey = key; status.textContent = t()[key]; status.classList.toggle("bad", !!bad); };

  /* ---------- choosing a spot: tap, drag or arrow keys ---------- */
  const point = e => { const m = svg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return clamp(p.x, p.y); };
  const move = p => { spot = p; ghost.setAttribute("transform", `translate(${p[0]} ${p[1]})`); };
  $(".w-surface", sec).addEventListener("click", e => move(point(e)));
  ghost.addEventListener("pointerdown", e => { ghost.setPointerCapture(e.pointerId); ghost.classList.add("drag"); });
  ghost.addEventListener("pointermove", e => { if (ghost.hasPointerCapture(e.pointerId)) move(point(e)); });
  for (const ev of ["pointerup", "pointercancel"]) ghost.addEventListener(ev, () => ghost.classList.remove("drag"));
  ghost.addEventListener("keydown", e => { const d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]; if (d) { e.preventDefault(); move(clamp(spot[0] + d[0], spot[1] + d[1])); } });

  /* ---------- reading wishes ---------- */
  const open = id => { current = id; drawTag(); };
  hung.addEventListener("click", e => { const g = e.target.closest(".w-orn"); if (g) open(decodeURIComponent(g.dataset.id)); });
  hung.addEventListener("keydown", e => { const g = e.target.closest(".w-orn"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(decodeURIComponent(g.dataset.id)); } });
  $(".w-tagnav", sec).addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const i = wishes.findIndex(w => w.id === current), n = wishes.length;
    open(wishes[i < 0 ? 0 : (i + +b.dataset.step + n) % n].id);
  });

  /* ---------- lights ---------- */
  const setLights = m => { document.documentElement.dataset.lights = m; $(`[name=wLights][value=${m}]`, sec).checked = true; };
  const savedMode = store.get("winterLights");
  setLights(MODES.includes(savedMode) ? savedMode : "twinkle");
  $(".w-modes", sec).addEventListener("change", e => { setLights(e.target.value); store.set("winterLights", e.target.value); });

  /* ---------- storage ---------- */
  const mineNow = () => (store.get("winterWishes") || []).filter(w => w && w.at >= +seasonStart).map(w => clean({ ...w, mine: true }));
  const ready = new Promise(res => {
    if ("schoolDb" in window) return res(window.schoolDb);
    addEventListener("schooldb", () => res(window.schoolDb), { once: true }); setTimeout(() => res(window.schoolDb || null), 8000);
  }).then(async client => {
    if (client) {
      const { data, error } = await client.from("tree_wishes").select("id,name,message,ornament,color,pos_x,pos_y")
        .eq("approved", true).gte("created_at", seasonStart.toISOString()).order("created_at", { ascending: false }).limit(60);
      if (!error) { db = client; shared = true; wishes = (data || []).map(r => clean({ id: r.id, name: r.name, text: r.message, kind: r.ornament, color: r.color, x: r.pos_x, y: r.pos_y })); }
      else console.warn("Wish tree: table tree_wishes is not available, wishes stay on this device.", error.message);
    }
    if (!shared && window.WINTER_SAMPLES) wishes = window.WINTER_SAMPLES.map((w, i) => clean({ ...w, id: "sample" + i, sample: true }));
    const known = new Set(wishes.map(w => w.id)); wishes.push(...mineNow().filter(w => !known.has(w.id)));
    move(freeSpot()); drawTree(); drawTag();
  }).catch(err => console.warn("Wish tree:", err.message));

  const newId = () => crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
  form.addEventListener("change", drawGhost);
  msg.addEventListener("input", count);
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const text = msg.value.trim().replace(/\s+/g, " ");
    if (!text) { say("empty", true); msg.focus(); return; }
    if ($(".w-hp", form).value) return; // filled in only by spam robots
    submit.disabled = true; submit.textContent = t().busy;
    try {
      await ready;
      const w = clean({ id: newId(), name: nameIn.value.trim(), text, kind: picked("wKind"), color: picked("wColor"), x: spot[0], y: spot[1], at: Date.now(), shared, mine: true });
      if (shared) {
        const { error } = await db.from("tree_wishes").insert({ id: w.id, name: w.name || null, message: w.text, ornament: w.kind, color: w.color, pos_x: w.x, pos_y: w.y, lang: document.documentElement.lang });
        if (error) throw error;
      }
      store.set("winterWishes", [...(store.get("winterWishes") || []), w].slice(-20));
      wishes.push(w); current = w.id; msg.value = ""; count(); say(shared ? "shared" : "local");
      drawTree(w.id); drawTag(); move(freeSpot());
      const r = svg.getBoundingClientRect(); if (r.bottom < 200 || r.top > innerHeight - 200) $(".w-stage", sec).scrollIntoView({ block: "center" });
    } catch (err) { console.warn("Wish not saved:", err.message); say("err", true); }
    submit.disabled = false; submit.textContent = t().hang;
  });

  new MutationObserver(words).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  drawGhost(); count(); words();
};
