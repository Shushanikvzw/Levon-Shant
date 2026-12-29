/* =========================================================
   winter-tree.js — the interactive wish tree of the winter edition.
   Visitors pick an ornament, write a wish and hang it on the tree.

   Wishes are stored in the Supabase table "tree_wishes"
   (supabase/migrations/0028_tree_wishes.sql). A new wish is hidden from
   everyone else until staff approve it in admin.html → «🎄 Մաղթանքներ».
   The tree turns: "pos_turn" (0031_tree_wishes_turn.sql) stores on which side a wish hangs,
   as degrees around the tree. Without that column every shared wish hangs on the front.
   Until that table exists, a wish is kept only in the visitor's own browser.
   ========================================================= */
/* ---------- Armenian ornaments, drawn around 0,0 with the hook at the top ----------
   The database keeps the original short names, so nothing has to change there:
   pomegranate = pomegranate · ball = bauble with a carpet pattern · star = eternity sign
   bell = khachkar · heart = grapes · snowflake = bird from Armenian manuscripts */
window.WINTER_COLORS = { red: ["#D2344F", "#7D1026", "#FF9AA6"], gold: ["#E9AE36", "#8A5A08", "#FFE9A8"], blue: ["#3E8CC9", "#12446C", "#B5E0FF"], white: ["#EEF1F2", "#94A5AD", "#FFFFFF"], pink: ["#EE7FA6", "#9C3560", "#FFD3E2"] };
window.winterOrnamentDefs = Object.entries(window.WINTER_COLORS).map(([k, c]) => `<radialGradient id="wo-${k}" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="${c[2]}"/><stop offset=".3" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></radialGradient>`).join("") +
  `<linearGradient id="wo-au" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0BC"/><stop offset=".45" stop-color="#E2AE3F"/><stop offset="1" stop-color="#8F5D10"/></linearGradient><radialGradient id="wo-shade" cx=".34" cy=".28" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient><radialGradient id="wo-leaf" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="#9CC56B"/><stop offset="1" stop-color="#2F5F2A"/></radialGradient><clipPath id="wo-clip"><circle r="13"/></clipPath>`;
window.winterOrnament = (kind, color) => {
  const C = window.WINTER_COLORS, c = C[color] ? color : "red", [a, b, h] = C[c], fill = `url(#wo-${c})`, au = "url(#wo-au)";
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const hook = (y = -13) => `<path d="M0 ${y - 3}v-3.500" stroke="#C9A04A" stroke-width="1" fill="none"/><circle cy="${y - 3.500}" r="1.700" fill="none" stroke="${au}" stroke-width="1"/><path d="M-2.600 ${y + .8}v-3q2.600-1.300 5.200 0v3Z" fill="${au}"/>`;
  // on gold ornaments the pattern is dark, on the others it is gold
  const line = c === "gold" ? "#7A1B2B" : "#F4D27A", soft = c === "white" ? "#A3263B" : "#FFF3D6";
  return ({
    pomegranate: () => `<path d="M0-17v-4" stroke="#C9A04A" stroke-width="1"/><path d="M-4.500-10.500-7.500-18-3.200-14.600-1.500-19 .8-14.800 4.200-18.600 4.400-13.800 7.800-16.500 5-10.300Z" fill="${fill}" stroke="${b}" stroke-width=".5"/><path d="M0-12.200C9-13 13.200-6.500 13 .5 12.800 8 6.500 13 0 13S-12.800 8-13 .5C-13.200-6.500-9-13 0-12.200Z" fill="${fill}"/><path d="M1.500-8C6.500-7.500 9.500-3 9 2.500 8.500 7.500 5 10 2.500 10-.5 6-1.500-2 1.500-8Z" fill="#F6E3C4"/><path d="M2-6.500C5.800-6 8.200-2.500 7.800 2.200 7.400 6.300 4.800 8.500 2.900 8.500 .6 5 0-1.500 2-6.500Z" fill="#6B0C1E"/>${[[3, -4], [5.4, -2.6], [2.4, -.8], [4.800, .3], [6.700, 1], [2.600, 2.500], [4.900, 3.500], [3.500, 5.900], [5.700, 5.400]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.350" ry="1.550" fill="#E0243F"/><circle cx="${x - .4}" cy="${y - .5}" r=".42" fill="#FFD9DC"/>`).join("")}<ellipse cx="-6.500" cy="-5" rx="2.200" ry="3.600" transform="rotate(28 -6.500 -5)" fill="#fff" opacity=".45"/>`,
    ball: () => `${hook()}<circle r="13" fill="${a}"/><g clip-path="url(#wo-clip)"><path d="M-14-9.200H14M-14 9.200H14" stroke="${line}" stroke-width=".8"/><path d="M-14-7.200${rep(9, i => `l1.600-1.500 1.600 1.500`)}M-14 7.200${rep(9, () => `l1.600 1.500 1.600-1.500`)}" stroke="${soft}" stroke-width=".8" fill="none"/><path d="M0-6.500H1.600V-4.900H3.200V-3.300H4.800V-1.700H6.400V1.700H4.800V3.300H3.200V4.900H1.600V6.500H-1.600V4.900H-3.200V3.300H-4.800V1.700H-6.400V-1.700H-4.800V-3.300H-3.200V-4.900H-1.600V-6.500Z" fill="${b}" stroke="${line}" stroke-width=".8"/><path d="M0-3.900 1.100-1.100 3.900 0 1.100 1.100 0 3.900-1.100 1.100-3.900 0-1.100-1.100Z" fill="${soft}"/><circle r=".9" fill="${b}"/>${[-1, 1].map(s => `<path d="M${s * 13.500}-4.800 ${s * 8.600} 0 ${s * 13.500} 4.800Z" fill="${b}" stroke="${line}" stroke-width=".8"/><path d="M${s * 13.500}-2 ${s * 11} 0 ${s * 13.500} 2Z" fill="${soft}"/>`).join("")}<path d="M-14-11.300H14M-14 11.300H14" stroke="${b}" stroke-width="1.800" stroke-dasharray="1.800 1.400"/></g><circle r="13" fill="url(#wo-shade)"/>`,
    star: () => `${hook(-13.500)}<circle r="14" fill="${au}"/><circle r="12.400" fill="${fill}"/>${rep(8, i => `<path transform="rotate(${i * 45})" d="M0 0C3.400-1.600 5.200-5.200 3.600-9.200 2.700-11.200.5-11.600-1.300-10.800 1.200-10 1.900-7.600 1.300-5 1-3.300.6-1.500 0 0Z" fill="${c === "gold" ? "#7D1026" : au}"/>`)}<circle r="1.700" fill="${au}"/><circle r="13.200" fill="none" stroke="#7A4D0A" stroke-width=".4" stroke-dasharray="1.200 1.200"/>`,
    bell: () => `<path d="M0-17v-4" stroke="#C9A04A" stroke-width="1"/><path d="M-9.500 14.500V-9.500Q-9.500-17 0-17T9.500-9.500V14.500Z" fill="${fill}" stroke="${b}" stroke-width=".7"/><path d="M-7.800 12.800V-9Q-7.800-15.300 0-15.300T7.800-9V12.800Z" fill="none" stroke="${line}" stroke-width=".8" stroke-dasharray="1.300 .9"/><path d="M-6.200 5V-8.500Q-6.200-13.500 0-13.500T6.200-8.500V5Z" fill="${b}" opacity=".55"/><g fill="${line}"><path d="M-.6-6.300-1.500-11.800H1.500L.6-6.300 5.600-7.200V-4.200L.6-5.100 1.700 3.600H-1.700L-.6-5.100-5.600-4.200V-7.200Z"/>${[[-1.400, -12.300], [1.400, -12.300], [-6, -7.300], [-6, -4.100], [6, -7.300], [6, -4.100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".95"/>`).join("")}</g><path d="M-1.200 3.800C-3 3.600-4.800 2.600-5.200.8M1.200 3.800C3 3.600 4.800 2.600 5.200.8M-2.400 3.300C-3.400 2.300-3.300 1-2.700.2M2.400 3.300C3.400 2.300 3.300 1 2.700.2" stroke="${line}" stroke-width=".85" fill="none" stroke-linecap="round"/><circle cy="9" r="3.300" fill="none" stroke="${line}" stroke-width=".7"/>${rep(6, i => `<path transform="translate(0 9) rotate(${i * 60})" d="M0 0Q1.700-1.100.5-3" stroke="${line}" stroke-width=".7" fill="none"/>`)}<path d="M-8.800-9Q-8.500-15.500-1-16.300" stroke="#fff" stroke-opacity=".5" stroke-width=".9" fill="none"/>`,
    heart: () => `<path d="M0-13q.5-4-1-8" stroke="#6E4A2A" stroke-width="1.500" fill="none"/><path d="M-1-13Q-7-19-13-14-11.500-12.500-12-9.500-8.500-9.500-7-6.500-4-9-1-8Z" fill="url(#wo-leaf)"/><path d="M0-13Q5-19 11-15.500 10-13.500 11-11 7.500-10.500 6.500-7.500 3-10 0-9Z" fill="url(#wo-leaf)"/><path d="M-1-12.500-9.500-12M0-12.500 8.500-14" stroke="#2F5F2A" stroke-width=".6"/>${[[-7.500, -5], [-2.500, -6], [2.500, -6], [7.500, -5], [-5.200, -.5], [0, -1.200], [5.200, -.5], [-3, 4], [2.800, 4], [-.2, 8.300], [.2, 12.200]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i > 9 ? 2.500 : 3.350}" fill="${fill}" stroke="${b}" stroke-width=".4"/><circle cx="${x - 1.100}" cy="${y - 1.200}" r=".7" fill="#fff" opacity=".85"/>`).join("")}`,
    snowflake: () => `<path d="M1-12v-6" stroke="#C9A04A" stroke-width="1"/><path d="M6.500-1C13-3 16.500.5 15.500 6 13.500 3.500 11.500 4 11.800 7.500 9 5 7.500 6.500 8.500 10 5.500 8.500 3 6 3.500 2Z" fill="${au}" stroke="#7A4D0A" stroke-width=".4"/><path d="M-9.500-8.500C-8.500-13-3-14.500.5-11.500 3.500-9 2.500-5.500 5.500-3 9.500 0 8.500 7.500 2 9-6 10.500-11.500 5-10-1-9.500-3.500-8.500-5-9.500-8.500Z" fill="${fill}" stroke="${au}" stroke-width=".9"/><path d="M-9.800-9.300-14.800-7.800-9.700-6.600Z" fill="${au}"/><circle cx="-5.500" cy="-9.300" r="1.700" fill="#FFF8E6"/><circle cx="-5.700" cy="-9.300" r=".85" fill="#1B1B22"/><path d="M-9-3.300Q-4.500-1.500.8-5.200" stroke="${line}" stroke-width="1" fill="none"/><path d="M-6-.5C-1.500-3.500 5-2.500 9.500 3 5.500 6.500-3.500 7-6-.5Z" fill="${b}" stroke="${line}" stroke-width=".8"/><path d="M-3.500.2Q2 .2 6.500 3.200M-3 2Q1 2.500 4 4.500" stroke="${line}" stroke-width=".8" fill="none"/><circle cx="-3.800" cy=".6" r=".9" fill="${soft}"/><path d="M-1.500 9v4M2 9v4M-3.500 13h3M0 13h3" stroke="${au}" stroke-width="1.100" stroke-linecap="round"/><path d="M-4-13q-2-4 1-5.500 0 2 1.500 2.500Q0-15-1-12.800Z" fill="${au}"/>`
  }[kind] || (() => ""))();
};

window.startWishTree = ({ hero, light, STAR, PIC, seasonStart }) => {
  const T = {
    hy: {
      share: "Հրավիրեք ուրիշներին", shareHint: "Ուղարկեք տոնածառի հղումը, որ հարազատներն ու ընկերներն էլ իրենց խաղալիքը կախեն։", shareText: "Լևոն Շանթ դպրոցի մաղթանքների տոնածառ․ կախեք ձեր խաղալիքն ու մաղթանքը 🎄",
      cta: "Կախել մաղթանք տոնածառին", title: "Մաղթանքների տոնածառ", lede: "Ընտրեք խաղալիք, գրեք Ձեր մաղթանքը և կախեք այն մեր տոնածառին։",
      kind: "Խաղալիք", kinds: ["Նուռ", "Գորգանախշ", "Հավերժություն", "Խաչքար", "Խաղող", "Թռչնագիր"], color: "Գույն", colors: ["Կարմիր", "Ոսկեգույն", "Կապույտ", "Սպիտակ", "Վարդագույն"],
      msg: "Ձեր մաղթանքը", ph: "Օրինակ՝ առողջություն և խաղաղություն բոլորին", name: "Անուն (ըստ ցանկության)",
      hint: "Գրեք միայն անունը՝ առանց ազգանվան, հեռախոսահամարի կամ հասցեի։", spin: "Պտտեք ծառը մատով, մկնիկով կամ սլաքներով՝ ազատ տեղ գտնելու համար։", turns: ["Պտտել ձախ", "Պտտել աջ"], place: "Հպեք ծառին՝ Ձեր խաղալիքի տեղն ընտրելու համար։", hang: "Կախել տոնածառին", busy: "Կախվում է…",
      shared: "Շնորհակալություն։ Ձեր մաղթանքը ծառին է։ Մյուսները կտեսնեն այն դպրոցի հաստատումից հետո։", local: "Ձեր մաղթանքը ծառին է։ Առայժմ այն տեսանելի է միայն այս սարքում։",
      empty: "Նախ գրեք Ձեր մաղթանքը։", err: "Չհաջողվեց պահպանել մաղթանքը։ Խնդրում ենք փորձել մի փոքր ուշ։",
      lights: "Լույսեր", modes: ["Թարթող", "Ալիք", "Մշտական", "Անջատված"], bulbs: "Հպեք լամպին՝ գույնը փոխելու համար։",
      none: "Ծառը սպասում է առաջին մաղթանքին։", read: "Հպեք խաղալիքին՝ մաղթանքը կարդալու համար։", prev: "Նախորդ մաղթանքը", next: "Հաջորդ մաղթանքը",
      pending: "Սպասում է հաստատման", mine: "Տեսանելի է միայն Ձեզ", sample: "Օրինակ՝ նախադիտման համար", ghost: "Ձեր խաղալիքը. տեղափոխեք սլաքներով", wish: "Մաղթանք"
    },
    nl: {
      share: "Nodig anderen uit", shareHint: "Stuur de link van de boom door, zodat familie en vrienden ook een versiering kunnen ophangen.", shareText: "De wensboom van de Levon Shant school: hang ook jouw versiering en wens op 🎄",
      cta: "Hang een wens in de boom", title: "De wensboom", lede: "Kies een versiering, schrijf je wens en hang ze in onze kerstboom.",
      kind: "Versiering", kinds: ["Granaatappel", "Tapijtbal", "Eeuwigheid", "Kruissteen", "Druiven", "Vogel"], color: "Kleur", colors: ["Rood", "Goud", "Blauw", "Wit", "Roze"],
      msg: "Jouw wens", ph: "Bijvoorbeeld: gezondheid en vrede voor iedereen", name: "Voornaam (niet verplicht)",
      hint: "Schrijf alleen je voornaam, zonder achternaam, telefoonnummer of adres.", spin: "Draai de boom met je vinger, de muis of de pijlen om een vrij plekje te vinden.", turns: ["Naar links draaien", "Naar rechts draaien"], place: "Tik op de boom om een plekje te kiezen.", hang: "Hang in de boom", busy: "Even geduld…",
      shared: "Dank je wel! Je wens hangt in de boom. Anderen zien ze zodra de school ze heeft goedgekeurd.", local: "Je wens hangt in de boom. Voorlopig is ze alleen op dit toestel te zien.",
      empty: "Schrijf eerst je wens.", err: "Je wens kon niet worden bewaard. Probeer het straks opnieuw.",
      lights: "Lichtjes", modes: ["Twinkelen", "Golf", "Vast", "Uit"], bulbs: "Tik op een lampje om de kleur te veranderen.",
      none: "De boom wacht op de eerste wens.", read: "Tik op een versiering om de wens te lezen.", prev: "Vorige wens", next: "Volgende wens",
      pending: "Wacht op goedkeuring", mine: "Alleen zichtbaar voor jou", sample: "Voorbeeld in deze preview", ghost: "Jouw versiering, verplaats ze met de pijltjestoetsen", wish: "Wens"
    },
    en: {
      share: "Invite others", shareHint: "Send the link of the tree, so family and friends can hang an ornament too.", shareText: "The wish tree of the Levon Shant school: hang your own ornament and wish 🎄",
      cta: "Hang a wish on the tree", title: "The wish tree", lede: "Choose an ornament, write your wish and hang it on our Christmas tree.",
      kind: "Ornament", kinds: ["Pomegranate", "Carpet ball", "Eternity", "Khachkar", "Grapes", "Bird"], color: "Colour", colors: ["Red", "Gold", "Blue", "White", "Pink"],
      msg: "Your wish", ph: "For example: health and peace for everyone", name: "First name (optional)",
      hint: "Write only a first name, with no surname, phone number or address.", spin: "Turn the tree with your finger, the mouse or the arrows to find a free spot.", turns: ["Turn left", "Turn right"], place: "Tap the tree to choose a spot for your ornament.", hang: "Hang it on the tree", busy: "Hanging it up…",
      shared: "Thank you! Your wish is on the tree. Others will see it once the school has approved it.", local: "Your wish is on the tree. For now it is visible only on this device.",
      empty: "Write your wish first.", err: "Your wish could not be saved. Please try again in a moment.",
      lights: "Lights", modes: ["Twinkle", "Wave", "Steady", "Off"], bulbs: "Tap a bulb to change its colour.",
      none: "The tree is waiting for its first wish.", read: "Tap an ornament to read its wish.", prev: "Previous wish", next: "Next wish",
      pending: "Waiting for approval", mine: "Visible only to you", sample: "Example in this preview", ghost: "Your ornament, move it with the arrow keys", wish: "Wish"
    }
  };
  const KINDS = ["pomegranate", "ball", "star", "bell", "heart", "snowflake"];
  const COLORS = window.WINTER_COLORS;
  const MODES = ["twinkle", "wave", "steady", "off"];
  const t = () => T[document.documentElement.lang] || T.hy;
  const $ = (s, r = document) => r.querySelector(s);
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

  const ornament = window.winterOrnament;

  /* ---------- where an ornament may hang (tree centre line is x=1254) ---------- */
  const CX = 1254, half = y => 2 + 151 * Math.max(0, (y - 236) / 406) ** .95; // same outline as the tree picture
  const clamp = (x, y) => { y = Math.max(262, Math.min(632, +y || 450)); const h = Math.max(4, half(y) - 7); return [Math.round(Math.max(CX - h, Math.min(CX + h, +x || CX))), Math.round(y)]; };
  /* The tree is a cone. "turn" is an ornament's place around it in degrees, "rot" how far the tree
     is turned now. sin(turn + rot) gives left/right, cos(turn + rot) front/back. */
  const RAD = Math.PI / 180, mod = d => (d % 360 + 360) % 360, reach = y => Math.max(4, half(y) - 7);
  const turnOf = (x, y) => Math.asin(Math.max(-1, Math.min(1, (x - CX) / reach(y)))) / RAD;
  const fade = c => Math.max(0, Math.min(1, (c + .1) / .28));
  let rot = 0;
  // The roomiest of many random places. If the front is getting full, the tree turns to a side with more space.
  const suggestSpot = () => {
    const look = front => {
      let best = null, far = -1;
      for (let i = 0; i < 160; i++) {
        const y = 285 + 345 * Math.sqrt(Math.random()), turn = front ? (Math.random() * 2 - 1) * 58 - rot : Math.random() * 360;
        const d = Math.min(70, ...wishes.map(w => { const a = mod(w.turn - turn + 180) - 180; return Math.hypot(a * RAD * reach((y + w.y) / 2), w.y - y); }));
        if (d > far) { far = d; best = { y, turn }; }
      }
      return { ...best, far };
    };
    let p = look(true);
    if (p.far < 34) { const other = look(false); if (other.far > p.far + 4) { p = other; spinTo(-p.turn); move(clamp(CX, p.y)); return; } }
    move(clamp(CX + reach(p.y) * Math.sin((p.turn + rot) * RAD), p.y));
  };

  /* ---------- page parts ---------- */
  const sec = document.createElement("section");
  sec.id = "wishtree"; sec.className = "w-wish";
  sec.innerHTML = `<div class="container">
    <div class="w-stage">
      <div class="w-turner">
        <svg viewBox="1064 160 380 560" aria-hidden="true"><defs><radialGradient id="wtGlow"><stop offset="0" stop-color="#FFDD8F" stop-opacity=".5"/><stop offset="1" stop-color="#FFDD8F" stop-opacity="0"/></radialGradient></defs>
          <ellipse cx="1254" cy="440" rx="190" ry="280" fill="url(#wtGlow)"/><ellipse cx="1254" cy="690" rx="176" ry="22" fill="#DCEBEA"/><ellipse cx="1262" cy="684" rx="120" ry="9" fill="#A9C6CB"/><path d="M1254 240 1380 632Q1254 662 1128 632Z" fill="#0B2A20"/></svg>
        <canvas width="760" height="1120" aria-hidden="true"></canvas>
        <svg class="w-bigtree" viewBox="1064 160 380 560" role="group">
          <path class="w-surface" d="M1254 232 1412 646Q1254 676 1096 646Z" fill="transparent"/><path class="w-wire" fill="none" stroke="#04120E" stroke-opacity=".55" stroke-width="1.3" pointer-events="none"/><g class="w-strings"></g>${STAR}<g class="w-hung"></g><g class="w-ghost" tabindex="0" role="button"></g>
        </svg>
      </div>
      <div class="w-spin"><button type="button" data-spin="-60"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button><p></p><button type="button" data-spin="60"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
      <div class="w-tag" aria-live="polite"><p class="w-tagmsg"></p><p class="w-tagfrom"></p><p class="w-tagnote"></p>
        <div class="w-tagnav"><button type="button" data-step="-1">‹</button><span></span><button type="button" data-step="1">›</button></div></div>
    </div>
    <div class="w-side">
      <h2></h2><p class="w-lede"></p>
      <form class="w-wishform" novalidate>
        <fieldset class="w-kinds"><legend></legend><div>${KINDS.map((k, i) => `<label><input type="radio" name="wKind" value="${k}"${i ? "" : " checked"}><svg viewBox="-19 -22 38 38" aria-hidden="true"></svg><span></span></label>`).join("")}</div></fieldset>
        <fieldset class="w-colors"><legend></legend><div>${Object.entries(COLORS).map(([k, c], i) => `<label style="--sw:${c[0]}"><input type="radio" name="wColor" value="${k}"${i ? "" : " checked"}><i></i></label>`).join("")}</div></fieldset>
        <label class="w-l" for="wMsg"></label><textarea id="wMsg" maxlength="140" rows="3"></textarea><p class="w-count"></p>
        <label class="w-l" for="wName"></label><input id="wName" maxlength="30" autocomplete="off"><p class="w-hint"></p>
        <input class="w-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="w-place"></p><button type="submit" class="btn apricot"></button><p class="w-status" role="status"></p>
      </form>
      <fieldset class="w-modes"><legend></legend><div>${MODES.map(m => `<label><input type="radio" name="wLights" value="${m}"><span></span></label>`).join("")}</div><p></p></fieldset>
      <div class="w-share"><button type="button" class="btn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.600 10.800 15.400 6.900M8.600 13.200l6.800 3.900" stroke="currentColor" stroke-width="2"/><circle cx="6" cy="12" r="3" fill="currentColor"/><circle cx="18" cy="5.500" r="3" fill="currentColor"/><circle cx="18" cy="18.500" r="3" fill="currentColor"/></svg><span></span></button><p></p></div>
    </div></div>`;
  hero.after(sec);
  const cta = document.createElement("a"); cta.className = "btn ghost w-cta"; cta.href = "#wishtree"; $(".hero-cta", hero)?.append(cta);
  $(".w-herotree", hero)?.addEventListener("click", () => sec.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));

  const svg = $(".w-bigtree", sec), hung = $(".w-hung", sec), ghost = $(".w-ghost", sec), form = $("form", sec), msg = $("#wMsg", sec), nameIn = $("#wName", sec), status = $(".w-status", sec), submit = $("[type=submit]", form);
  const picked = n => form.querySelector(`[name=${n}]:checked`).value;
  let wishes = [], current = null, spot = [CX, 470], db = null, shared = false, statusKey = "";

  const clean = w => { const [x, y] = clamp(w.x, w.y), turn = Number.isFinite(w.turn) ? mod(w.turn) : mod(turnOf(x, y)); return { ...w, x, y, turn, kind: KINDS.includes(w.kind) ? w.kind : "ball", color: COLORS[w.color] ? w.color : "red", text: String(w.text || "").slice(0, 140), name: String(w.name || "").slice(0, 30) }; };

  /* ---------- the turning tree ---------- */
  const canvas = $("canvas", sec), cx = canvas.getContext("2d"), still = new Image(), sheet = new Image();
  const STEP = 5, FRAMES = 12; // the picture repeats every 60 degrees
  let sheetReady = false;
  still.onload = () => paintTree(); still.src = PIC("winter-tree.webp");
  // the 12 views of the tree are only downloaded when the visitor comes near this section
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); sheet.onload = () => { sheetReady = true; paintTree(); }; sheet.src = PIC("winter-tree-spin.webp"); } }, { rootMargin: "900px" }).observe(sec);
  const paintTree = () => {
    const f = mod(rot) % 60 / STEP, i = Math.floor(f + 1e-6), part = f - i, view = (k, a) => { k %= FRAMES; cx.globalAlpha = a; cx.drawImage(sheet, k % 4 * 760, Math.floor(k / 4) * 1120, 760, 1120, 0, 0, 760, 1120); };
    cx.globalAlpha = 1; cx.clearRect(0, 0, 760, 1120);
    if (!sheetReady || (f < .01 && still.complete && still.naturalWidth)) { if (still.complete && still.naturalWidth) cx.drawImage(still, 0, 0, 760, 1120); return; }
    view(i, 1); if (part > .02) view(i + 1, part);
  };
  // one long string of lights, wound around the tree eight times
  const winding = a => { const y = 286 + 336 * (a / 2880) ** .9; return { y, r: half(y) * .95, dip: 13 * half(y) / 150 }; };
  const bulbs = []; for (let a = 20, n = 0; a < 2880; n++) { const p = winding(a); bulbs.push({ a, ...p, y: p.y + (n * 37 % 7) - 3 }); a += Math.min(75, 40 / p.r / RAD); }
  const strings = $(".w-strings", sec), wire = $(".w-wire", sec);
  strings.innerHTML = bulbs.map((b, i) => `<g>${light(0, 0, i).replace('r="8"', 'r="4.5"').replace('class="halo"', 'class="halo" pointer-events="none"')}</g>`).join("");
  [...strings.children].forEach((g, i) => g.firstChild.style.setProperty("--w", ((bulbs[i].y - 700) / 190).toFixed(2) + "s"));
  const put = (g, x, y, c) => { const v = fade(c); if (!v) { if (g.style.display !== "none") g.style.display = "none"; return; } g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`); g.style.opacity = v; if (g.style.display) g.style.display = ""; };
  const place = () => {
    [...strings.children].forEach((g, i) => { const b = bulbs[i], a = (b.a + rot) * RAD; put(g, CX + b.r * Math.sin(a), b.y + b.dip * Math.cos(a), Math.cos(a)); });
    let d = "", pen = false;
    for (let k = 0; k <= 2880; k += 12) { const p = winding(k), a = (k + rot) * RAD, c = Math.cos(a); if (c < 0) { pen = false; continue; } d += `${pen ? "L" : "M"}${(CX + p.r * Math.sin(a)).toFixed(1)} ${(p.y + p.dip * c).toFixed(1)}`; pen = true; }
    wire.setAttribute("d", d);
    [...hung.children].forEach((g, i) => { const w = wishes[i], a = (w.turn + rot) * RAD; put(g, CX + reach(w.y) * Math.sin(a), w.y, Math.cos(a)); });
  };
  let calm = 0;
  const setRot = v => { rot = v; paintTree(); place(); if (!calm) sec.classList.add("turning"); clearTimeout(calm); calm = setTimeout(() => { calm = 0; sec.classList.remove("turning"); }, 250); };
  let raf = 0;
  const glide = step => { cancelAnimationFrame(raf); let last = 0; const f = ts => { const dt = last ? Math.min(.05, (ts - last) / 1000) : .016; last = ts; if (step(dt)) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
  // Turn to an angle the short way round, ending exactly on one of the drawn views
  const spinTo = target => {
    target = rot + (mod(target - rot + 180) - 180); target = Math.round(target / STEP) * STEP;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setRot(target); return; }
    glide(dt => { const left = target - rot; if (Math.abs(left) < .25) { setRot(target); return false; } setRot(rot + left * (1 - Math.exp(-dt * 6))); return true; });
  };
  let goal = null;
  $(".w-spin", sec).addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; goal = (goal !== null && Math.abs(goal - rot) < 170 ? goal : rot) + +b.dataset.spin; const g0 = goal; spinTo(goal); setTimeout(() => { if (goal === g0) goal = null; }, 900); });
  // Drag sideways with finger or mouse; a quick swipe keeps turning for a moment
  let drag = null, dragged = false;
  svg.addEventListener("pointerdown", e => { dragged = false; if (e.target.closest(".w-ghost") || e.button) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, rot, t: e.timeStamp, v: 0, lx: e.clientX }; });
  svg.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!dragged) { if (Math.abs(e.clientX - drag.x) < 7) return; dragged = true; cancelAnimationFrame(raf); drag.rot = rot; drag.x = e.clientX; try { svg.setPointerCapture(e.pointerId); } catch {} svg.classList.add("spinning"); }
    const k = 380 / svg.clientWidth / 125 / RAD, dt = Math.max(1, e.timeStamp - drag.t);
    drag.v = .6 * drag.v + .4 * (e.clientX - drag.lx) * k / dt * 1000; drag.t = e.timeStamp; drag.lx = e.clientX;
    setRot(drag.rot + (e.clientX - drag.x) * k);
  });
  const letGo = e => {
    if (!drag || e.pointerId !== drag.id) return; const v = e.timeStamp - drag.t > 90 ? 0 : Math.max(-500, Math.min(500, drag.v)); drag = null; svg.classList.remove("spinning");
    if (dragged) spinTo(rot + Math.max(-170, Math.min(170, v * .32)));
  };
  svg.addEventListener("pointerup", letGo); svg.addEventListener("pointercancel", letGo);
  svg.addEventListener("click", e => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);

  /* ---------- drawing ---------- */
  const drawTree = fresh => {
    const html = wishes.map(w => `<g class="w-orn" data-id="${encodeURIComponent(w.id)}" tabindex="0" role="button"><g class="${w.id === fresh ? "drop" : ""}">${ornament(w.kind, w.color)}</g><circle r="16" fill="transparent"/></g>`).join("");
    hung.innerHTML = html;
    [...hung.children].forEach((g, i) => { g.setAttribute("aria-label", `${t().wish}: ${wishes[i].text}`); g.classList.toggle("on", wishes[i].id === current); });
    place();
    // the small tree in the opening picture shows the front side
    const small = $(".w-herowishes", hero); if (small) small.innerHTML = wishes.filter(w => Math.cos(w.turn * RAD) > .05).map(w => `<g transform="translate(${(CX + reach(w.y) * Math.sin(w.turn * RAD)).toFixed(1)} ${w.y}) scale(.86)">${ornament(w.kind, w.color)}</g>`).join("");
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
    submit.textContent = l.hang; $(".w-place", sec).textContent = l.place; $(".w-spin p", sec).textContent = l.spin; sec.querySelectorAll(".w-spin button").forEach((b, i) => { b.setAttribute("aria-label", l.turns[i]); }); status.textContent = statusKey ? l[statusKey] : "";
    $(".w-share span", sec).textContent = l.share; $(".w-share p", sec).textContent = l.shareHint;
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
  const open = id => {
    current = id; drawTag();
    const w = wishes.find(o => o.id === id); if (w && Math.cos((w.turn + rot) * RAD) < .55) spinTo(-w.turn); // bring it to the front
  };
  hung.addEventListener("click", e => { const g = e.target.closest(".w-orn"); if (g) open(decodeURIComponent(g.dataset.id)); });
  hung.addEventListener("keydown", e => { const g = e.target.closest(".w-orn"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(decodeURIComponent(g.dataset.id)); } });
  $(".w-tagnav", sec).addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const i = wishes.findIndex(w => w.id === current), n = wishes.length;
    open(wishes[i < 0 ? 0 : (i + +b.dataset.step + n) % n].id);
  });

  /* ---------- sharing: tree.html (tree-nl.html, tree-en.html) shows the tree's own picture in WhatsApp, Facebook, … and leads here ---------- */
  $(".w-share button", sec).addEventListener("click", () => window.schoolShare?.({ page: "tree", title: t().shareText }));
  if (/[?&]tree=/.test(location.search)) {
    // Opened from a shared link: go straight to the tree, and stay there while the page above it is still loading
    history.scrollRestoration = "manual";
    let stay = true;
    const go = () => { if (stay) sec.scrollIntoView({ behavior: "instant", block: "start" }); };
    for (const ev of ["wheel", "touchstart", "pointerdown", "keydown"]) addEventListener(ev, () => { stay = false; }, { once: true, passive: true });
    const watch = new ResizeObserver(go); watch.observe(hero); watch.observe(document.querySelector("header.site"));
    go(); addEventListener("load", go); setTimeout(() => { stay = false; watch.disconnect(); }, 4000);
  }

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
      const { data, error } = await client.from("tree_wishes").select("*")
        .eq("approved", true).gte("created_at", seasonStart.toISOString()).order("created_at", { ascending: false }).limit(150);
      if (!error) { db = client; shared = true; wishes = (data || []).map(r => clean({ id: r.id, name: r.name, text: r.message, kind: r.ornament, color: r.color, x: r.pos_x, y: r.pos_y, turn: r.pos_turn ?? undefined })); }
      else console.warn("Wish tree: table tree_wishes is not available, wishes stay on this device.", error.message);
    }
    if (!shared && window.WINTER_SAMPLES) wishes = window.WINTER_SAMPLES.map((w, i) => clean({ ...w, id: "sample" + i, sample: true }));
    const known = new Set(wishes.map(w => w.id)); wishes.push(...mineNow().filter(w => !known.has(w.id)));
    drawTree(); drawTag(); suggestSpot();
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
      const turn = Math.round(mod(turnOf(spot[0], spot[1]) - rot)) % 360;
      const w = clean({ id: newId(), turn, name: nameIn.value.trim(), text, kind: picked("wKind"), color: picked("wColor"), x: CX + reach(spot[1]) * Math.sin(turn * RAD), y: spot[1], at: Date.now(), shared, mine: true });
      if (shared) {
        const row = { id: w.id, name: w.name || null, message: w.text, ornament: w.kind, color: w.color, pos_x: w.x, pos_y: w.y, pos_turn: turn, lang: document.documentElement.lang };
        let { error } = await db.from("tree_wishes").insert(row);
        if (error && /pos_turn/.test(error.message)) { delete row.pos_turn; ({ error } = await db.from("tree_wishes").insert(row)); } // 0031 has not been run yet
        if (error) throw error;
      }
      store.set("winterWishes", [...(store.get("winterWishes") || []), w].slice(-20));
      wishes.push(w); current = w.id; msg.value = ""; count(); say(shared ? "shared" : "local");
      drawTree(w.id); drawTag();
      setTimeout(suggestSpot, 1800); // first let the visitor see the wish hanging
      const r = svg.getBoundingClientRect(); if (r.bottom < 200 || r.top > innerHeight - 200) $(".w-stage", sec).scrollIntoView({ block: "center" });
    } catch (err) { console.warn("Wish not saved:", err.message); say("err", true); }
    submit.disabled = false; submit.textContent = t().hang;
  });

  new MutationObserver(words).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  drawGhost(); count(); words(); place();
};
