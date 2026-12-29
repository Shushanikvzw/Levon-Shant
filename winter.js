/* =========================================================
   winter.js — Christmas / New Year / winter edition of the public site.
   Purely additive: nothing in app.js, admin.js or the database changes.

   ON automatically every year from 1 December to the end of February,
   OFF the rest of the year (the normal design returns by itself).
   Test any time with  index.html?winter=on  or  ?winter=off
   To remove it for good: delete the two winter lines in index.html.
   ========================================================= */
{
  const SEASON_START = [12, 1];   // month, day — first day of the winter look
  const SEASON_END   = [2, 29];   // last day of the winter look

  const now = new Date();
  const md = (now.getMonth() + 1) * 100 + now.getDate();
  const asked = new URLSearchParams(location.search).get("winter");
  const inSeason = md >= SEASON_START[0] * 100 + SEASON_START[1] || md <= SEASON_END[0] * 100 + SEASON_END[1];
  const other = window.SEASON_FORCE || new URLSearchParams(location.search).get("season"); // another edition is being tested
  const on = !other && (asked === "on" || (asked !== "off" && (window.WINTER_FORCE || inSeason)));

  // The year of the 1 January this winter contains
  const newYear = now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear();
  // Greeting follows the date: New Year + Christmas → New Year → winter
  const phase = md >= 1201 || md <= 106 ? "feast" : md <= 114 ? "newyear" : "winter";

  const TEXT = {
    hy: {
      feast: "Շնորհավոր Ամանոր\nև Սուրբ Ծնունդ", newyear: "Շնորհավոր Նոր Տարի", winter: "Ձմեռը մեր դպրոցում",
      title: "Հայկական ձմեռային տոներ", lede: "Նոր տարվա սեղանից մինչև Տրնդեզի խարույկը՝ չորս տոն, որոնցով հայ ընտանիքները սերնդեսերունդ լուսավորում են ձմեռը։",
      today: "Այսօր է", past: "Այս ձմեռ արդեն նշել ենք", left: n => n === 1 ? "Վաղը" : `Մնացել է ${n} օր`,
      stop: "Կանգնեցնել ձյունը", start: "Թող ձյուն գա", stopAll: "Դադարեցնել շարժումը", startAll: "Միացնել շարժումը",
      days: [
        ["1 հունվարի", "Նոր Տարի", "Տարեմուտին ամբողջ ընտանիքը հավաքվում է տոնական սեղանի շուրջ։ Սեղանին գաթա է, չրեր, ընկույզ և նուռ՝ առատության խորհրդանիշը, իսկ երեխաներն անհամբեր սպասում են Ձմեռ Պապին և Ձյունանուշին։"],
        ["6 հունվարի", "Սուրբ Ծնունդ և Աստվածահայտնություն", "Հայ Առաքելական Եկեղեցին նույն օրն է տոնում Հիսուս Քրիստոսի Ծնունդն ու Մկրտությունը։ Պատարագից հետո կատարվում է Ջրօրհնեքի արարողությունը, և մարդիկ միմյանց ողջունում են տոնի ավետիսով։", ["Քրիստոս ծնավ և հայտնեցավ", "Ձեզ և մեզ մեծ ավետիս"]],
        ["14 հունվարի", "Հին Նոր տարի", "Հին՝ հուլյան օրացույցով, որը Հայաստանում գործում էր մինչև 1918 թվականը, տարին սկսվում է տասներեք օր ուշ։ Հունվարի 13\u2060-\u2060ի երեկոյան շատ ընտանիքներ կրկին հավաքվում են սեղանի շուրջ և երկրորդ անգամ դիմավորում Նոր տարին։ Իսկ հնագույն հայկական Նոր տարին՝ Նավասարդը, նշում էին օգոստոսին։"],
        ["14 փետրվարի", "Տյառնընդառաջ (Տրնդեզ)", "Ծնունդից քառասուն օր անց եկեղեցին հիշում է մանուկ Հիսուսի ընծայումը տաճարին։ Տոնի նախօրեին՝ փետրվարի 13\u2060-\u2060ի երեկոյան, խարույկ են վառում, և նորապսակները ձեռք ձեռքի տված ցատկում են կրակի վրայով։"]
      ]
    },
    nl: {
      feast: "Gelukkig Nieuwjaar en Zalig Kerstfeest", newyear: "Gelukkig Nieuwjaar", winter: "Winter op onze school",
      title: "Armeense winterfeesten", lede: "Van de nieuwjaarstafel tot het vuur van Trndez: vier feesten waarmee Armeense families al generaties lang licht brengen in de winter.",
      today: "Vandaag", past: "Deze winter al gevierd", left: n => n === 1 ? "Morgen" : `Nog ${n} dagen`,
      stop: "Sneeuw stoppen", start: "Laat het sneeuwen", stopAll: "Animatie stoppen", startAll: "Animatie starten",
      days: [
        ["1 januari", "Nieuwjaar", "De hele familie komt samen rond de feesttafel, met gata, gedroogd fruit, noten en granaatappel, het symbool van overvloed. De kinderen kijken uit naar Dzmer Pap (Grootvader Winter) en Dzyunanush, het Sneeuwmeisje."],
        ["6 januari", "Kerstmis en Openbaring", "De Armeens-Apostolische Kerk viert de geboorte en de doop van Jezus Christus op dezelfde dag. Na de liturgie volgt de waterwijding, en mensen begroeten elkaar met de blijde boodschap van het feest.", ["Christus is geboren en geopenbaard", "Een blijde boodschap voor u en voor ons"]],
        ["14 januari", "Oud Nieuwjaar", "Volgens de oude juliaanse kalender, die in Armenië tot 1918 gold, begint het jaar dertien dagen later. Op de avond van 13 januari komen veel families opnieuw aan tafel en luiden ze het nieuwe jaar een tweede keer in. Het nog oudere Armeense Nieuwjaar, Navasard, werd in augustus gevierd."],
        ["14 februari", "Tyarnendaraj (Trndez)", "Veertig dagen na Kerstmis herdenkt de kerk hoe het kind Jezus naar de tempel werd gebracht. Op de vooravond, 13 februari, wordt een vuur aangestoken en springen pasgetrouwden er hand in hand overheen."]
      ]
    },
    en: {
      feast: "Happy New Year and Merry Christmas", newyear: "Happy New Year", winter: "Winter at our school",
      title: "Armenian winter holidays", lede: "From the New Year table to the Trndez bonfire: four holidays that have lit up the winter for Armenian families for generations.",
      today: "Today", past: "Already celebrated this winter", left: n => n === 1 ? "Tomorrow" : `${n} days to go`,
      stop: "Stop the snow", start: "Let it snow", stopAll: "Stop the animation", startAll: "Start the animation",
      days: [
        ["1 January", "New Year", "The whole family gathers around the festive table, set with gata, dried fruit, nuts and pomegranate, the symbol of abundance. Children wait eagerly for Dzmer Pap (Grandfather Winter) and Dzyunanush, the Snow Maiden."],
        ["6 January", "Christmas and Theophany", "The Armenian Apostolic Church celebrates the birth and the baptism of Jesus Christ on the same day. After the liturgy comes the Blessing of Water, and people greet one another with the good news of the feast.", ["Christ is born and revealed", "Good tidings to you and to us"]],
        ["14 January", "Old New Year", "By the old Julian calendar, used in Armenia until 1918, the year begins thirteen days later. On the evening of 13 January many families gather around the table again and welcome the New Year a second time. The far older Armenian New Year, Navasard, was celebrated in August."],
        ["14 February", "Tyarnendaraj (Trndez)", "Forty days after Christmas, the church remembers the presentation of the infant Jesus at the Temple. On the eve, 13 February, a bonfire is lit and newlyweds jump over the flames hand in hand."]
      ]
    }
  };
  const DATES = [[0, 1], [0, 6], [0, 14], [1, 14]];

  /* ---------- drawings ---------- */
  const pom = (x, y, r = 13) => `<g transform="translate(${x} ${y}) scale(${r / 13})"><path d="M-5-11-7-19-2-15 0-20 2-15 7-19 5-11Z" fill="#8E1B30"/><circle r="13" fill="#C4304A"/><path d="M4-12A13 13 0 0 1-3 13 17 17 0 0 0 4-12Z" fill="#8E1B30"/><circle cx="-5" cy="-4" r="3" fill="#F08A93"/></g>`;
  const BULBS = ["#FFD56B", "#FF6B6B", "#FFF3D1", "#6FE0B5", "#7CC4FF", "#FF9CCB"];
  /* A fairy light: soft glow, coloured glass and a bright filament. --g points to the glow gradient of its colour. */
  const bulbStyle = c => `--c:${BULBS[c]};--g:url(#wb${c})`;
  const light = (x, y, i) => `<g class="w-bulb" data-c="${i % 6}" style="${bulbStyle(i % 6)};--d:${(-i * .37).toFixed(2)}s;--w:${((y - 700) / 190).toFixed(2)}s"><circle class="halo" cx="${x}" cy="${y}" r="${15 + i % 3 * 2}"/><circle class="core" cx="${x}" cy="${y}" r="2.9"/><circle class="hot" cx="${x}" cy="${y}" r="1.5"/><circle cx="${x}" cy="${y}" r="8" fill="transparent"/></g>`;
  const GLOWS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${BULBS.map((c, i) => `<radialGradient id="wb${i}"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".14" stop-color="${c}" stop-opacity=".85"/><stop offset=".42" stop-color="${c}" stop-opacity=".28"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join("")}${window.winterOrnamentDefs || ""}<radialGradient id="wStar"><stop offset="0" stop-color="#FFF1C2" stop-opacity=".9"/><stop offset=".35" stop-color="#FFD56B" stop-opacity=".35"/><stop offset="1" stop-color="#FFD56B" stop-opacity="0"/></radialGradient></defs></svg>`;
  const fir = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5-14h10V4H-5Z" fill="#3A2A25"/><path d="M0-150Q14-112 34-98 22-96 18-96 30-68 50-52 36-48 26-50 40-26 62-12 0 4-62-12-40-26-26-50-36-48-50-52-30-68-18-96-22-96-34-98-14-112 0-150Z" fill="${a}"/><path d="M0-150Q-14-112-34-98-20-98-8-108-4-128 0-150ZM-18-96Q-30-68-50-52-28-52-12-66-14-82-18-96ZM-26-50Q-40-26-62-12-34-10-14-24-20-38-26-50Z" fill="${b}"/></g>`;
  const gable = (x, w, h, fill, side) => { // Flemish stepped-gable house, base at y=650
    const s = w / 8, t = 650 - h; let d = `M${x} 650V${t}`, snow = "";
    for (let i = 0; i < 3; i++) { d += `h${s}v${-s * 1.5}`; snow += `M${x + i * s - 1} ${t - i * s * 1.5}h${s + 1}v-5h${-s - 1}Z`; }
    d += `h${2 * s}`; snow += `M${x + 3 * s - 1} ${t - 4.5 * s}h${2 * s + 2}v-6h${-2 * s - 2}Z`;
    for (let i = 0; i < 3; i++) { d += `v${s * 1.5}h${s}`; snow += `M${x + w - i * s + 1} ${t - i * s * 1.5}h${-s - 1}v-5h${s + 1}Z`; }
    let win = "";
    for (let yy = t + 14; yy < 612; yy += 34) for (const k of [.2, .56]) win += `<path d="M${x + w * k} ${yy + 18}v-13q${w * .12}-9 ${w * .24} 0v13Z" fill="${(yy + x + k * 10 | 0) % 4 ? "#FFCB66" : "#274A52"}"/>`;
    return `<path d="${d}V650Z" fill="${fill}"/><path d="M${x + w * .84} 650V${t}h${w * .16}V650Z" fill="${side}"/><path d="${snow}" fill="#F3F8F7"/>${win}`;
  };

  const tower = () => { // St Rumbold's, Mechelen: massive, buttressed, flat-topped
    let w = "";
    for (const [y, h] of [[418, 66], [508, 56]]) for (const x of [738, 768]) w += `<path d="M${x} ${y + h}V${y + 12}q9-20 18 0V${y + h}Z" fill="#FFCB66"/><path d="M${x + 8} ${y + 2}h2v${h - 2}h-2Z" fill="#47545A"/>`;
    return `<path d="M712 650V480h6V400h8v-14h72v14h8v80h6V650Z" fill="#5D6A6E"/><path d="M786 650V386h12v14h8v80h6V650Z" fill="#435056"/><path d="M712 480h100v6H712ZM718 400h88v5h-88Z" fill="#F3F8F7"/><path d="M724 386v-18h5v18ZM744 386v-13h4v13ZM775 386v-13h4v13ZM794 386v-18h5v18Z" fill="#5D6A6E"/><path d="M722 386h78v-5h-78Z" fill="#F3F8F7"/><circle cx="762" cy="494" r="11" fill="#FFE9B0"/><path d="M762 487v7l5 3" stroke="#47545A" stroke-width="2" fill="none"/>${w}`;
  };
  const church = () => // Armenian church: drum and faceted conical dome
    `<path d="M978 650V560l36-24h72l36 24v90Z" fill="#B0694F"/><path d="M1086 536l36 24v90h-36Z" fill="#87483A"/><path d="M972 562l40-28h76l40 28-6 4-38-24h-68l-38 24Z" fill="#F3F8F7"/>
     <path d="M1022 536v-54h56v54Z" fill="#BD7558"/><path d="M1060 482h18v54h-18Z" fill="#8F4E3E"/><path d="M1014 484 1050 408 1086 484Z" fill="#E9F1F1"/><path d="M1050 408 1086 484H1060Z" fill="#A9C2C6"/><path d="M1048 408v-24h4v24ZM1042 390h16v4h-16Z" fill="#F0BC4E"/>
     <path d="M1030 526v-20q5-9 10 0v20ZM1046 526v-20q5-9 10 0v20ZM1064 526v-20q4-8 8 0v20Z" fill="#FFCB66"/><path d="M1036 650v-42q14-22 28 0v42Z" fill="#FFCB66"/><path d="M1000 610v-24q5-8 10 0v24ZM1096 610v-24q5-8 10 0v24Z" fill="#FFCB66"/>`;

  /* The same tree is drawn in the opening picture and in the wish tree section. */
  /* The fir itself is a picture, winter-tree.webp. The dark shape under it is the clickable area,
     and what visitors still see if the picture cannot load. */
  const PIC = name => window.WINTER_IMG?.[name] || name, IMG = PIC("winter-tree.webp");
  const halfAt = y => 2 + 151 * Math.max(0, (y - 236) / 406) ** .95; // half the tree's width at height y
  const TREE = `<path d="M1240 610h28l6 78h-40Z" fill="#3A2A22"/><path d="M1254 240 1380 632Q1254 662 1128 632Z" fill="#0B2A20"/><image href="${IMG}" x="1064" y="160" width="380" height="560"/><path d="M1254 232 1412 646Q1254 676 1096 646Z" fill="transparent"/>`;
  const STAR = (() => {
    const pt = (a, q) => [1254 + q * Math.sin(a), 212 - q * Math.cos(a)].map(v => v.toFixed(1)).join(" ");
    let f = ""; // ten facets, alternately in light and shadow
    for (let k = 0; k < 5; k++) { const a = k * 1.2566, o = pt(a, 34), l = pt(a - .6283, 14), n = pt(a + .6283, 14); f += `<path d="M1254 212 ${l} ${o}Z" fill="${["#FFE9A8", "#FFE08A", "#E9B545", "#F3C557", "#FFF0BF"][k]}"/><path d="M1254 212 ${n} ${o}Z" fill="${["#E0A636", "#C98B22", "#A96F16", "#C98B22", "#E8B344"][k]}"/>`; }
    return `<g pointer-events="none"><circle class="w-starglow" cx="1254" cy="212" r="74" fill="url(#wStar)"/>${f}<circle cx="1254" cy="212" r="3" fill="#FFF8E0"/></g>`;
  })();
  /* Strings of lights wound around the tree: each turn hangs a little and slopes to one side */
  const LIGHTS = (() => {
    let wire = "", bulbs = "", n = 0;
    [284, 326, 372, 420, 470, 522, 574, 622].forEach((y, k) => {
      const w = halfAt(y) * .93, y1 = y - 7, y2 = y + 9, sag = 10 + w * .12;
      wire += `M${(1254 - w).toFixed(1)} ${y1}Q1254 ${(y + sag * 2).toFixed(1)} ${(1254 + w).toFixed(1)} ${y2}`;
      const m = Math.max(2, Math.round(w * 2 / 34));
      for (let i = 0; i < m; i++) {
        const t = (i + .5 + (k % 2 ? .18 : -.18)) / m, u = 1 - t, jx = (n * 53 % 7) - 3, jy = (n * 37 % 9) - 4;
        bulbs += light(+(u * u * (1254 - w) + 2 * u * t * 1254 + t * t * (1254 + w) + jx).toFixed(1), +(u * u * y1 + 2 * u * t * (y + sag * 2) + t * t * y2 + jy).toFixed(1), n++);
      }
    });
    return `<path d="${wire}" fill="none" stroke="#04120E" stroke-opacity=".55" stroke-width="1.3" pointer-events="none"/>${bulbs}`;
  })();

  const scene = () => {
    let stars = "";
    for (let i = 0; i < 70; i++) stars += `<circle cx="${(i * 397) % 1440}" cy="${(i * 151) % 390}" r="${.8 + (i % 3) * .5}" opacity="${.35 + (i % 4) * .15}"/>`;
    const P = [[1254, 382], [1222, 408], [1302, 452], [1226, 480], [1172, 500], [1300, 530], [1236, 552], [1184, 604], [1322, 612], [1256, 622]];
    return `<svg class="w-scene" viewBox="0 0 1440 760" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
<defs>
 <radialGradient id="wGlow" cx=".72" cy=".78" r=".5"><stop offset="0" stop-color="#F2A58A"/><stop offset=".45" stop-color="#B5677A" stop-opacity=".6"/><stop offset="1" stop-color="#1B4A57" stop-opacity="0"/></radialGradient>
 <linearGradient id="wMt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7F8FA8"/><stop offset="1" stop-color="#B98591"/></linearGradient>
 <linearGradient id="wSnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D3E4E5"/></linearGradient>
</defs>
<rect width="1440" height="760" fill="url(#wGlow)"/><g class="w-stars" fill="#fff">${stars}</g>
<path d="M620 650Q735 520 806 452 826 432 846 450 890 500 930 520 1010 400 1066 306 1088 270 1112 262 1140 256 1162 284 1230 390 1440 520V650Z" fill="url(#wMt)"/>
<path d="M806 452Q826 432 846 450 868 476 884 494L864 486 850 502 834 480 814 498 800 482 778 498 764 494ZM1010 400Q1040 352 1066 306 1088 270 1112 262 1140 256 1162 284 1200 344 1256 396L1226 388 1206 414 1178 372 1156 420 1130 380 1104 428 1080 390 1052 424 1036 398 996 428Z" fill="#FFF4EE"/>
<path d="M1112 262Q1140 256 1162 284 1200 344 1256 396L1226 388 1206 414 1178 372 1156 420 1140 330ZM826 440Q838 440 846 450 868 476 884 494L864 486 850 502 838 470Z" fill="#CBB9CB"/>
<path d="M0 640Q260 560 560 612T1100 590 1440 600V760H0Z" fill="#23505A"/>
${tower()}${gable(820, 58, 104, "#B4443F", "#86302F")}${gable(880, 50, 80, "#D9A25A", "#A97538")}${gable(932, 44, 96, "#4F7F78", "#355D58")}${church()}
${fir(1400, 670, 1, "#153F43", "#DCEBEA")}
<path d="M0 690Q200 640 420 668T860 646 1440 652V760H0Z" fill="#BBD3D6"/>
<ellipse cx="1262" cy="684" rx="170" ry="16" fill="#8FB0B6"/>
<g class="w-herotree">${TREE}${P.map(([x, y], i) => window.winterOrnament ? `<g transform="translate(${x} ${y}) scale(.86)">${window.winterOrnament(["pomegranate", "star", "ball", "heart", "bell"][i % 5], ["red", "blue", "red", "gold", "white", "red", "gold", "pink", "red", "blue"][i % 10])}</g>` : pom(x, y)).join("")}${LIGHTS}${STAR}<g class="w-herowishes"></g></g>
<path d="M1130 668h52v36h-52Z" fill="#C4304A"/><path d="M1168 668h14v36h-14Z" fill="#8E1B30"/><path d="M1148 668h8v36h-8Z" fill="#FFE3A3"/><path d="M1152 668q-20-20-18-4 6 6 18 4 20-20 20-4-8 6-20 4Z" fill="#FFE3A3"/>
<path d="M1320 660h40v46h-40Z" fill="#E5A93A"/><path d="M1348 660h12v46h-12Z" fill="#B97F22"/><path d="M1320 678h40v7h-40Z" fill="#1C5C50"/>
<path d="M0 726Q240 672 520 706T1000 700 1440 694V761H0Z" fill="url(#wSnow)"/>
<g><ellipse cx="1000" cy="722" rx="52" ry="8" fill="#B4CDD1"/><circle cx="998" cy="692" r="31" fill="#fff"/><path d="M1012 664A31 31 0 0 1 998 723 42 42 0 0 0 1012 664Z" fill="#C6DADD"/><circle cx="998" cy="644" r="21" fill="#fff"/><path d="M1007 625A21 21 0 0 1 998 665 30 30 0 0 0 1007 625Z" fill="#C6DADD"/><path d="M978 657q20 12 40 0v9q-20 12-40 0ZM984 666h11v28h-11Z" fill="#C4304A"/><path d="M984 678h11v4h-11ZM984 686h11v3h-11Z" fill="#FFD56B"/><path d="M980 632q18-10 37 0l-3-22q-16-8-31 0Z" fill="#17494D"/><path d="M978 632q20-10 41 0v5q-21-10-41 0Z" fill="#F0BC4E"/><circle cx="991" cy="643" r="2.3" fill="#14272C"/><circle cx="1005" cy="643" r="2.3" fill="#14272C"/><path d="M997 648l-18 5 18 2Z" fill="#E8763A"/><path d="M968 688l-24-20M952 675l-10 1M1028 688l22-22M1042 673l9 2" stroke="#4A2F28" stroke-width="3" stroke-linecap="round"/></g>
</svg>`;
  };

  const PICS = [
    `<svg viewBox="0 0 120 96" aria-hidden="true"><ellipse cx="60" cy="86" rx="46" ry="6" fill="#0A2229"/><path d="M36 26 32 8l12 9 6-12 6 12 12-9-4 18Z" fill="#8E1B30"/><circle cx="50" cy="54" r="32" fill="#C4304A"/><path d="M60 24A32 32 0 0 1 42 85 44 44 0 0 0 60 24Z" fill="#8E1B30"/><circle cx="36" cy="44" r="6" fill="#F08A93"/><path d="M66 84a24 24 0 1 1 42-18Q92 86 66 84Z" fill="#F7D9C4"/><g fill="#D93A55"><circle cx="76" cy="58" r="5"/><circle cx="87" cy="53" r="5"/><circle cx="98" cy="60" r="5"/><circle cx="72" cy="69" r="5"/><circle cx="83" cy="66" r="5"/><circle cx="93" cy="70" r="5"/><circle cx="80" cy="77" r="4.5"/></g></svg>`,
    `<svg viewBox="0 0 120 96" aria-hidden="true"><ellipse cx="60" cy="87" rx="48" ry="6" fill="#0A2229"/><path d="M22 86V60l20-14h36l20 14v26Z" fill="#BD7558"/><path d="M78 46l20 14v26H78Z" fill="#87483A"/><path d="M18 61l23-17h38l23 17-3 3-22-14H43L21 64Z" fill="#F3F8F7"/><path d="M46 46V30h28v16Z" fill="#C98263"/><path d="M64 30h10v16H64Z" fill="#8F4E3E"/><path d="M41 31 60 8l19 23Z" fill="#fff"/><path d="M60 8l19 23H66Z" fill="#A9C2C6"/><path d="M59 0h2v9h-2ZM56 3h8v2h-8Z" fill="#F0BC4E"/><path d="M52 86V70q8-12 16 0v16ZM32 78V68q4-6 8 0v10ZM82 78V68q4-6 8 0v10ZM52 43v-7q3-5 6 0v7Z" fill="#FFD56B"/></svg>`,
    `<svg viewBox="0 0 120 96" aria-hidden="true"><ellipse cx="60" cy="88" rx="44" ry="6" fill="#0A2229"/><path d="M36 82l-6 8M84 82l6 8" stroke="#96610F" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="50" r="38" fill="#C2913C"/><path d="M76 16A38 38 0 0 1 60 88 46 46 0 0 0 76 16Z" fill="#96610F"/><circle cx="60" cy="50" r="30" fill="#FFF7E3"/><path d="M60 24v5M60 71v5M34 50h5M81 50h5M41.6 31.6l3 3M75.4 65.4l3 3M78.4 31.6l-3 3M44.6 65.4l-3 3" stroke="#14272C" stroke-width="2.5" stroke-linecap="round"/><path d="M60 50V31" stroke="#B3243A" stroke-width="4" stroke-linecap="round"/><path d="M60 50l-5-14" stroke="#14272C" stroke-width="4.5" stroke-linecap="round"/><circle cx="60" cy="50" r="4" fill="#14272C"/><path d="M27 31Q38 10 60 10T93 31Q86 26 80 29 72 20 62 25 52 18 44 28 34 24 27 31Z" fill="#fff"/></svg>`,
    `<svg viewBox="0 0 120 96" aria-hidden="true"><ellipse cx="60" cy="87" rx="48" ry="6" fill="#0A2229"/><path d="M60 4Q66 24 82 38 94 54 84 72 74 84 60 84 40 84 34 68 30 52 44 40 46 50 52 50 46 24 60 4Z" fill="#E8602C"/><path d="M62 30Q64 44 74 54 80 66 72 76 66 82 58 81 46 80 46 66 48 56 56 54 58 42 62 30Z" fill="#FFB03A"/><path d="M61 54q10 10 5 20-6 8-12 0-3-8 7-20Z" fill="#FFF0B8"/><path d="M26 78l62 8-1 7-62-8Z" fill="#7A4A36"/><path d="M94 77l-62 9 1 7 62-9Z" fill="#5A342A"/></svg>`
  ];

  if (on) {
    document.documentElement.classList.add("winter");
    const boot = () => {
      const hero = document.getElementById("hero"), h1 = hero?.querySelector("h1");
      if (!hero || !h1) return;
      const el = (tag, cls, html = "") => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };

      document.body.insertAdjacentHTML("afterbegin", GLOWS);
      hero.prepend(el("div", "w-sky", scene()));
      const cv = document.createElement("canvas"); cv.className = "w-snow"; cv.setAttribute("aria-hidden", "true"); document.body.append(cv);
      const greet = el("p", "w-greeting"); h1.before(greet);
      const btn = el("button", "w-toggle"); btn.type = "button"; btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span></span>`; document.body.append(btn);
      const segs = Math.ceil(Math.max(screen.width, innerWidth) / 240) + 1;
      const garland = el("div", "w-garland", Array.from({ length: segs }, (_, g) => `<svg viewBox="0 0 240 44"><path d="M0 1Q60 27 120 1 180 27 240 1" fill="none" stroke="#1F3B33" stroke-width="2"/><path d="M0 0Q60 26 120 0 180 26 240 0" fill="none" stroke="#5E8A78" stroke-width=".8"/>${[[24, 8, 9], [60, 13, 0], [96, 8, -9], [144, 8, 9], [180, 13, 0], [216, 8, -9]].map(([x, y, a], i) => { const n = g * 6 + i, c = n % 6; return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-2.6-1.5h5.2v6.5h-5.2Z" fill="#22352E"/><path d="M-2.6 1h5.2M-2.6 3h5.2" stroke="#4F6B5F" stroke-width=".6"/><g class="w-bulb" data-c="${c}" style="${bulbStyle(c)};--d:${(-n * .37).toFixed(2)}s;--w:${(-n * .16).toFixed(2)}s"><circle class="halo" cy="12" r="17"/><path class="core" d="M-2.6 5Q-5.6 10-4 15-2 20.500 0 22 2 20.500 4 15 5.600 10 2.600 5Z"/><ellipse class="hot" cy="12.500" rx="1.700" ry="4"/><path d="M-3.200 9Q-3.900 12-2.800 15" stroke="#fff" stroke-opacity=".7" stroke-width=".9" fill="none" stroke-linecap="round"/><circle cy="12" r="13" fill="transparent"/></g></g>`; }).join("")}</svg>`).join(""));
      garland.setAttribute("aria-hidden", "true");
      document.querySelector("header.site")?.append(garland);
      // Click or tap any bulb, in the garland or on the tree, to change its colour
      document.addEventListener("click", e => {
        const b = e.target.closest?.(".w-bulb"); if (!b || b.closest(".w-herotree")) return;
        const c = (+b.dataset.c + 1) % BULBS.length; b.dataset.c = c; b.style.setProperty("--c", BULBS[c]); b.style.setProperty("--g", `url(#wb${c})`);
      });

      const band = el("section", "w-days", `<div class="container"><h2></h2><p class="w-lede"></p><div class="w-grid">${PICS.map(p => `<article>${p}<div><p class="w-date"></p><h3></h3><p class="w-body"></p><p class="w-say" hidden><span></span><span></span></p><p class="w-left"></p></div></article>`).join("")}</div></div>`);
      band.id = "winter"; hero.after(band);

      window.startWishTree?.({ hero, light, STAR, PIC, seasonStart: new Date(newYear - 1, 11, 1) });

      const foot = document.querySelector("footer.site");
      foot?.prepend(el("div", "w-foot", `<svg viewBox="0 0 1440 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${[40, 130, 205, 330, 470, 560, 720, 800, 930, 1090, 1170, 1290, 1390].map((x, i) => fir(x, 138, .55 + (i * 7 % 5) * .08, "#17494D", "#C9DEDF")).join("")}<path d="M0 128Q180 96 400 122T840 118 1440 112V151H0Z" fill="#0C2A33"/></svg>`));

      let snowing = false;
      // Santa and his reindeer fly from 1 December to 13 January (and whenever the edition is tested in another month)
      const m = now.getMonth(), santa = m > 0 && m < 11 || m === 11 || now.getDate() <= 13 ? window.startSanta?.() : null;
      const paint = () => {
        const t = TEXT[document.documentElement.lang] || TEXT.hy;
        greet.textContent = t[phase];
        band.querySelector("h2").textContent = t.title;
        band.querySelector(".w-lede").textContent = t.lede;
        const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
        band.querySelectorAll("article").forEach((a, i) => {
          const n = Math.round((Date.UTC(newYear, ...DATES[i]) - today) / 864e5);
          a.querySelector(".w-date").textContent = t.days[i][0];
          a.querySelector("h3").textContent = t.days[i][1];
          a.querySelector(".w-body").textContent = t.days[i][2];
          const say = a.querySelector(".w-say"), lines = t.days[i][3];
          say.hidden = !lines;
          if (lines) say.querySelectorAll("span").forEach((e, k) => { e.textContent = "— " + lines[k]; });
          a.querySelector(".w-left").textContent = n > 0 ? t.left(n) : n === 0 ? t.today : t.past;
          a.classList.toggle("past", n < 0);
        });
        const label = santa ? (snowing ? t.stopAll : t.startAll) : (snowing ? t.stop : t.start);
        btn.querySelector("span").textContent = label;
        btn.setAttribute("aria-label", label);
      };

      /* ---------- snowfall over the whole page (off for reduced motion) ----------
         One screen-sized canvas that never blocks clicks. Every flake has a depth z:
         far ones are small, slow and pale, near ones larger, faster and softer. They
         share a slowly changing breeze and each sways at its own rhythm. A flake that
         leaves one edge returns at the opposite one, so the density never changes.
         Tone fades gently between white (dark areas) and ice blue (light sections). */
      const cx = cv.getContext("2d");
      const darkAreas = [hero, document.getElementById("wishtree"), band, foot].filter(Boolean);
      const texts = [greet.parentElement, band.querySelector("h2"), band.querySelector(".w-lede"), ...band.querySelectorAll("article > div"), ...document.querySelectorAll(".w-side, .w-tag")];
      /* Flakes are drawn once and reused: 0-1 far away (a soft speck), 2-5 fluffy clumps of
         crystals, 6-13 single six-armed crystals, each grown with different side branches. */
      const pen = rgb => {
        const make = paint => { const c = document.createElement("canvas"); c.width = c.height = 96; const g = c.getContext("2d"); g.translate(48, 48); g.lineCap = "round"; paint(g); return c; };
        const puff = (g, x, y, r, a) => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${rgb},${a})`); f.addColorStop(.45, `rgba(${rgb},${a * .7})`); f.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = f; g.fillRect(-48, -48, 96, 96); };
        let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; // the same shapes in both colours
        const specks = [.95, .7].map(a => make(g => puff(g, 0, 0, 46, a)));
        const clumps = Array.from({ length: 4 }, () => make(g => {
          puff(g, 0, 0, 34, .55);
          for (let k = 0; k < 9; k++) { const a = rnd() * 6.283, d = 6 + rnd() * 20; puff(g, Math.cos(a) * d, Math.sin(a) * d, 9 + rnd() * 10, .75); }
          g.strokeStyle = `rgba(${rgb},.55)`; g.lineWidth = 2.4;
          for (let k = 0; k < 8; k++) { const a = rnd() * 6.283, d = 14 + rnd() * 14, b = a + 1 + rnd(); g.beginPath(); g.moveTo(Math.cos(a) * d, Math.sin(a) * d); g.lineTo(Math.cos(a) * d + Math.cos(b) * 13, Math.sin(a) * d + Math.sin(b) * 13); g.stroke(); }
        }));
        const crystals = Array.from({ length: 8 }, (_, n) => make(g => {
          puff(g, 0, 0, 44, .2);
          const twigs = Array.from({ length: 3 + n % 3 }, (_, k, all = 3 + n % 3) => { const at = 11 + (k + rnd() * .5) * 30 / all; return [at, Math.min(16, (43 - at) * (.42 + rnd() * .4) + 2)]; });
          const plate = 5 + rnd() * 7, tip = n % 2;
          g.strokeStyle = `rgb(${rgb})`;
          for (let arm = 0; arm < 6; arm++) {
            g.lineWidth = 3.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -43); g.stroke();
            g.lineWidth = 2.5; g.beginPath();
            for (const [at, len] of twigs) for (const side of [-1, 1]) { g.moveTo(0, -at); g.lineTo(side * len * .866, -at - len * .5); }
            if (tip) { g.moveTo(-4, -44); g.lineTo(0, -39); g.lineTo(4, -44); }
            g.stroke(); g.rotate(Math.PI / 3);
          }
          g.lineWidth = 2; g.fillStyle = `rgba(${rgb},.45)`; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.lineTo(Math.cos(a) * plate, Math.sin(a) * plate); } g.closePath(); g.fill(); g.stroke();
        }));
        return [...specks, ...clumps, ...crystals];
      };
      const WHITE = pen("255,255,255"), ICE = pen("116,163,186");
      const M = 18; // margin outside the screen where flakes wrap around
      const wrap = (v, max) => ((v + M) % (max + 2 * M) + max + 2 * M) % (max + 2 * M) - M;
      let R = 1; // pixels per CSS pixel
      let W = 0, H = 0, flakes = [], raf = 0, last = 0, time = 0, lastScroll = scrollY;
      const size = () => {
        R = Math.min(devicePixelRatio || 1, 2); const w = cv.clientWidth, h = cv.clientHeight;
        if (!w || !h || (w === W && h === H)) return;
        const n = Math.round(Math.max(55, Math.min(210, w * h / 7600)));
        if (!flakes.length) flakes = Array.from({ length: 210 }, (_, i) => {
          const z = Math.random() ** 1.7; // many far flakes, few near ones
          const near = (z - .66) / .34, kind = z < .4 ? i % 2 : z < .66 ? 2 + i % 4 : 6 + i % 8;
          return { x: Math.random() * w, y: Math.random() * h, z, kind, r: z < .4 ? 1.7 + z * 3.4 : z < .66 ? 3.4 + z * 3.4 : 5.4 + near * 6.6,
            // single crystals are light and drift down more slowly than their size suggests
            v: (z < .66 ? 22 + z * 58 : 50 + near * 20) + Math.random() * 12, a: z < .4 ? .55 + z * .6 : z < .66 ? .85 : .95 - near * .2,
            turn: Math.random() * 6.3, spin: (Math.random() - .5) * 1.3, tilt: Math.random() * 6.3, roll: .5 + Math.random() * 1.1,
            s1: .5 + Math.random() * .7, s2: 1.3 + Math.random() * 1.1, p1: Math.random() * 6.3, p2: Math.random() * 6.3, w: 7 + Math.random() * 15, white: 1, dim: 1 };
        });
        else if (w !== W || h !== H) for (const f of flakes) { f.x *= w / W; f.y *= h / H; }
        flakes.forEach((f, i) => { f.on = i < n; });
        W = w; H = h; cv.width = W * R; cv.height = H * R; cx.setTransform(R, 0, 0, R, 0, 0);
        draw(0);
      };
      const draw = dt => {
        cx.clearRect(0, 0, W, H);
        if (!snowing) return;
        time += dt;
        const dark = darkAreas.map(e => e.getBoundingClientRect()), tx = texts.map(e => e.getBoundingClientRect());
        const breeze = 11 * Math.sin(time * .16) + 7 * Math.sin(time * .37 + 1.7) + 4;
        const scrolled = scrollY - lastScroll; lastScroll = scrollY;
        const ease = dt ? 1 - Math.exp(-dt * 5) : 1;
        for (const f of flakes) {
          if (!f.on) continue;
          const sway = f.w * (Math.sin(time * f.s1 + f.p1) + .4 * Math.sin(time * f.s2 + f.p2));
          f.y = wrap(f.y + f.v * (1 + .1 * Math.sin(time * f.s2 + f.p1)) * dt - scrolled * (.1 + f.z * .3), H);
          f.x = wrap(f.x + (breeze * (.5 + f.z) + sway) * dt, W);
          const onDark = dark.some(d => f.y >= d.top && f.y < d.bottom), onText = tx.some(t => f.x > t.left && f.x < t.right && f.y > t.top && f.y < t.bottom);
          f.white += ((onDark ? 1 : 0) - f.white) * ease; f.dim += ((onText ? .4 : 1) - f.dim) * ease;
          // clumps and crystals tumble: they rotate and tip over, so they look narrower now and then
          const r = f.r; let flat = 1;
          if (f.kind > 1) {
            f.turn += f.spin * dt; f.tilt += f.roll * dt;
            flat = f.kind > 5 ? .42 + .58 * Math.abs(Math.cos(f.tilt)) : .8 + .2 * Math.cos(f.tilt);
            const c = Math.cos(f.turn), n = Math.sin(f.turn);
            cx.setTransform(R * c, R * n, -R * n * flat, R * c * flat, R * f.x, R * f.y);
          } else cx.setTransform(R, 0, 0, R, R * f.x, R * f.y);
          const d = r * 2, a = f.a * f.dim;
          if (f.white > .02) { cx.globalAlpha = a * f.white; cx.drawImage(WHITE[f.kind], -r, -r, d, d); }
          if (f.white < .98) { cx.globalAlpha = a * (1 - f.white) * (f.kind < 2 ? .75 : 1); cx.drawImage(ICE[f.kind], -r, -r, d, d); }
        }
        cx.setTransform(R, 0, 0, R, 0, 0); cx.globalAlpha = 1;
      };
      const tick = ts => { raf = 0; draw(last ? Math.min((ts - last) / 1000, .1) : 0); last = ts; run(); };
      const run = () => { if (snowing && !raf) raf = requestAnimationFrame(tick); };
      const setSnow = v => { snowing = v; last = 0; santa?.(v); hero.classList.toggle("w-still", !v); paint(); draw(0); run(); };
      let saved = null; try { saved = localStorage.getItem("winterSnow"); } catch {}
      btn.addEventListener("click", () => { setSnow(!snowing); try { localStorage.setItem("winterSnow", snowing ? "on" : "off"); } catch {} });
      new ResizeObserver(size).observe(cv); size();
      new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
      setSnow(saved ? saved === "on" : !matchMedia("(prefers-reduced-motion: reduce)").matches);
    };
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", boot) : boot();
  }
}
