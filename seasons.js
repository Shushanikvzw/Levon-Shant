/* =========================================================
   seasons.js — Easter (Զատիկ), Vardavar and back-to-school editions,
   and the quiet page for Armenian Genocide Remembrance Day.
   Works beside winter.js and, like it, switches itself on and off:
     Easter    14 days before Easter Sunday → 7 days after
     Vardavar  14 days before Vardavar Sunday (Easter + 98 days) → 3 days after
     School    20 August → 30 September
   Easter and Vardavar move every year; their dates are calculated.
     Remembrance  23 and 24 April; always goes before Easter, with nothing festive or moving
   Test any time:  index.html?season=easter | vardavar | school | remembrance | off
   ========================================================= */
{
  const DAY = 864e5, now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const easter = y => { // Western (Gregorian) computus, the date the Armenian Church follows
    const a = y % 19, b = y / 100 | 0, c = y % 100, d = (19 * a + b - (b >> 2) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30;
    const e = (32 + 2 * (b % 4) + 2 * (c >> 2) - d - c % 4) % 7, f = d + e - 7 * ((a + 11 * d + 22 * e) / 451 | 0) + 114;
    return Date.UTC(y, (f / 31 | 0) - 1, f % 31 + 1);
  };
  const windows = y => { const e = easter(y); return { remembrance: [Date.UTC(y, 3, 23), Date.UTC(y, 3, 24), Date.UTC(y, 3, 24)], easter: [e - 14 * DAY, e + 7 * DAY, e], vardavar: [e + 84 * DAY, e + 101 * DAY, e + 98 * DAY], school: [Date.UTC(y, 7, 20), Date.UTC(y, 8, 30), Date.UTC(y, 8, 1)] }; };
  const asked = window.SEASON_FORCE || new URLSearchParams(location.search).get("season");
  const y0 = now.getFullYear(), W0 = windows(y0);
  let season = null, main = 0;
  if (W0[asked]) { season = asked; main = (today <= W0[asked][1] ? W0 : windows(y0 + 1))[asked][2]; }
  else if (!asked && !document.documentElement.classList.contains("winter")) {
    season = Object.keys(W0).find(k => today >= W0[k][0] && today <= W0[k][1]) || null;
    if (season) main = W0[season][2];
  }

  const LETTERS = `Ա ա|Արև|zon|sun;Բ բ|Բարև|hallo|hello;Գ գ|Գիրք|boek|book;Դ դ|Դպրոց|school|school;Ե ե|Երեխա|kind|child;Զ զ|Զանգակ|bel|bell;Է է|Էջ|bladzijde|page;Ը ը|Ընկեր|vriend|friend;Թ թ|Թիթեռ|vlinder|butterfly;Ժ ժ|Ժպիտ|glimlach|smile;Ի ի|Իմաստուն|wijs|wise;Լ լ|Լուսին|maan|moon;Խ խ|Խնձոր|appel|apple;Ծ ծ|Ծաղիկ|bloem|flower;Կ կ|Կատու|kat|cat;Հ հ|Հաց|brood|bread;Ձ ձ|Ձուկ|vis|fish;Ղ ղ|Ղեկ|stuur|steering wheel;Ճ ճ|Ճանապարհ|weg|road;Մ մ|Մայր|moeder|mother;Յ յ|Յասաման|sering|lilac;Ն ն|Նուռ|granaatappel|pomegranate;Շ շ|Շուն|hond|dog;Ո ո|Ոսկի|goud|gold;Չ չ|Չիր|gedroogd fruit|dried fruit;Պ պ|Պար|dans|dance;Ջ ջ|Ջուր|water|water;Ռ ռ|Ռետին|gom|eraser;Ս ս|Սար|berg|mountain;Վ վ|Վարդ|roos|rose;Տ տ|Տուն|huis|house;Ր ր|Րոպե|minuut|minute;Ց ց|Ցորեն|tarwe|wheat;Ու ու|Ուսուցիչ|leerkracht|teacher;Փ փ|Փիղ|olifant|elephant;Ք ք|Քար|steen|stone;և|և|en|and;Օ օ|Օր|dag|day;Ֆ ֆ|Ֆուտբոլ|voetbal|football`.split(";").map(s => s.split("|"));

  /* ---------- texts: before = greeting until the day itself, on = from that day ---------- */
  const COMMON = {
    hy: { today: "Այսօր է", past: "Այս տարի արդեն նշել ենք", left: n => n === 1 ? "Վաղը" : `Մնացել է ${n} օր` },
    nl: { today: "Vandaag", past: "Dit jaar al gevierd", left: n => n === 1 ? "Morgen" : `Nog ${n} dagen` },
    en: { today: "Today", past: "Already celebrated this year", left: n => n === 1 ? "Tomorrow" : `${n} days to go` }
  };
  const TEXT = {
    easter: {
      hy: { before: "Սուրբ Զատիկը մոտենում է", on: "Շնորհավոր Սուրբ Զատիկ", cta: "Խաղալ ձվախաղ", stop: "Կանգնեցնել թերթիկները", start: "Թող թերթիկներ թափվեն",
        title: "Զատկական ձվախաղ", lede: "Զատկի սեղանի շուրջ ամեն մեկն ընտրում է իր ձուն և խփում մյուսի ձվին։ Հաղթում է նա, ում ձուն չի կոտրվում։",
        color: "Ընտրեք Ձեր ձվի գույնը", colors: ["Կարմիր", "Ոսկեգույն", "Կապույտ", "Կանաչ", "Մանուշակագույն"], you: "Ձեր ձուն", rival: "Մյուս ձուն", go: "Խփել", again: "Նոր ձվեր", win: "Ձեր ձուն դիմացավ։ Հաղթեցիք։", lose: "Այս անգամ մյուս ձուն ավելի ամուր էր։", score: (a, b) => `Հաղթանակ՝ ${a}, պարտություն՝ ${b}`,
        band: "Զատկից Համբարձում", bandLede: "Գարնան երեք տոն՝ ուռենու ճյուղերով, կարմիր ձվերով և դաշտային ծաղիկներով։",
        cards: [[-7, "Ծաղկազարդ", "Զատկից մեկ շաբաթ առաջ եկեղեցում օրհնում են ուռենու ճյուղեր՝ ի հիշատակ Հիսուսի Երուսաղեմ մտնելու։ Օրը նվիրված է նաև երեխաների օրհնությանը։"], [0, "Սուրբ Զատիկ", "Քրիստոսի Հարության տոնն է։ Ձվերը ներկում են կարմիր՝ սովորաբար սոխի կճեպով, իսկ սեղանին դնում են չամիչով փլավ, ձուկ և կանաչեղեն։", ["Քրիստոս հարյավ ի մեռելոց", "Օրհնյալ է Հարությունը Քրիստոսի"]], [39, "Համբարձում", "Զատկից հետո՝ քառասուներորդ օրը, աղջիկները ծաղիկներ էին հավաքում յոթ աղբյուրի ջրով լի կժի համար և վիճակ հանում «Ջան գյուլում» երգելով։"]] },
      nl: { before: "Pasen komt eraan", on: "Zalig Pasen", cta: "Speel eiertje tik", stop: "Blaadjes stoppen", start: "Laat blaadjes vallen",
        title: "Armeens eiertje tik", lede: "Aan de paastafel kiest iedereen een ei en tikt ermee tegen dat van een ander. Wie een heel ei overhoudt, wint.",
        color: "Kies de kleur van jouw ei", colors: ["Rood", "Goud", "Blauw", "Groen", "Paars"], you: "Jouw ei", rival: "Het andere ei", go: "Tik!", again: "Nieuwe eieren", win: "Jouw ei bleef heel. Gewonnen!", lose: "Deze keer was het andere ei sterker.", score: (a, b) => `Gewonnen: ${a}, verloren: ${b}`,
        band: "Van Palmzondag tot Hemelvaart", bandLede: "Drie lentefeesten met wilgentakken, rode eieren en veldbloemen.",
        cards: [[-7, "Tsaghkazard (Palmzondag)", "Een week voor Pasen worden in de kerk wilgentakken gezegend, ter herinnering aan de intocht van Jezus in Jeruzalem. Op deze dag worden ook de kinderen gezegend."], [0, "Zatik (Pasen)", "Het feest van de verrijzenis van Christus. De eieren worden rood geverfd, meestal met uienschillen, en op tafel staan pilav met rozijnen, vis en verse kruiden.", ["Christus is verrezen uit de doden", "Gezegend is de verrijzenis van Christus"]], [39, "Hambardzum (Hemelvaart)", "Op de veertigste dag van Pasen plukten meisjes bloemen voor een kruik met water uit zeven bronnen en trokken ze een lot, terwijl ze ‘Jan Gyulum’ zongen."]] },
      en: { before: "Easter is coming", on: "Happy Easter", cta: "Play the egg game", stop: "Stop the petals", start: "Let petals fall",
        title: "The Easter egg fight", lede: "Around the Easter table everyone picks an egg and taps it against someone else's. The one whose egg stays whole wins.",
        color: "Choose the colour of your egg", colors: ["Red", "Gold", "Blue", "Green", "Purple"], you: "Your egg", rival: "The other egg", go: "Tap!", again: "New eggs", win: "Your egg held. You win!", lose: "This time the other egg was stronger.", score: (a, b) => `Won: ${a}, lost: ${b}`,
        band: "From Palm Sunday to Ascension", bandLede: "Three spring feasts of willow branches, red eggs and wild flowers.",
        cards: [[-7, "Tsaghkazard (Palm Sunday)", "A week before Easter, willow branches are blessed in church in memory of Jesus entering Jerusalem. Children are blessed on this day too."], [0, "Zatik (Easter)", "The feast of Christ's resurrection. Eggs are dyed red, usually with onion skins, and the table holds pilaf with raisins, fish and fresh herbs.", ["Christ is risen from the dead", "Blessed is the resurrection of Christ"]], [39, "Hambardzum (Ascension)", "On the fortieth day of Easter, girls gathered flowers for a jug filled with water from seven springs and drew fortunes while singing “Jan Gyulum”."]] }
    },
    vardavar: {
      hy: { before: "Վարդավառը մոտենում է", on: "Շնորհավոր Վարդավառ", cta: "Ջրել վարդերը", stop: "Կանգնեցնել կաթիլները", start: "Թող կաթիլներ թափվեն", hint: "Հպեք նկարին՝ ջուր ցողելու համար",
        title: "Ջրեք վարդերը", lede: "Հպեք կոկոններին, ջուր ցողեք դրանց վրա և բացեք բոլոր ինը վարդերը։", bud: "Կոկոն", rose: "Բացված վարդ", count: n => `Բացվել է ${n} վարդ 9-ից`, done: "Բոլոր վարդերը բացվեցին։ Ջրառատ և ուրախ Վարդավառ։", again: "Նորից սկսել",
        band: "Ի՞նչ է Վարդավառը", bandLede: "Ամառվա ամենաուրախ օրը, երբ ոչ ոք չոր չի մնում։",
        cards: [[0, "Տոնի օրը", "Վարդավառը նշում են Զատկից իննսունութ օր հետո՝ կիրակի օրը։ Հայ Առաքելական Եկեղեցին այդ օրը տոնում է Քրիստոսի Պայծառակերպությունը։"], [null, "Ջուրը", "Առավոտից մեծ ու փոքր իրար վրա ջուր են լցնում։ Թրջվելուց չեն նեղանում, որովհետև այդ օրը ջուրը բարի մաղթանք է։", null, "Սովորույթ"], [null, "Վարդը", "Տոնի արմատները նախաքրիստոնեական են։ Այն կապում են սիրո և ջրի աստվածուհի Աստղիկի հետ, որին վարդեր էին նվիրում։", null, "Ավանդություն"]] },
      nl: { before: "Vardavar komt eraan", on: "Vrolijke Vardavar", cta: "Geef de rozen water", stop: "Druppels stoppen", start: "Laat het druppelen", hint: "Tik op de tekening om met water te spatten",
        title: "Geef de rozen water", lede: "Tik op de knoppen, spat er water op en laat alle negen rozen opengaan.", bud: "Rozenknop", rose: "Open roos", count: n => `${n} van de 9 rozen zijn open`, done: "Alle rozen staan open. Een natte en vrolijke Vardavar!", again: "Opnieuw beginnen",
        band: "Wat is Vardavar?", bandLede: "De vrolijkste dag van de zomer, waarop niemand droog blijft.",
        cards: [[0, "De feestdag", "Vardavar valt op zondag, achtennegentig dagen na Pasen. De Armeens-Apostolische Kerk viert dan de gedaanteverandering van Christus."], [null, "Het water", "Vanaf de ochtend gooit jong en oud water over elkaar. Niemand is boos als hij nat wordt, want op deze dag is water een goede wens.", null, "Gebruik"], [null, "De roos", "Het feest heeft voorchristelijke wortels. Het wordt verbonden met Astghik, de godin van liefde en water, aan wie men rozen schonk.", null, "Overlevering"]] },
      en: { before: "Vardavar is coming", on: "Happy Vardavar", cta: "Water the roses", stop: "Stop the drops", start: "Let it drip", hint: "Tap the picture to splash water",
        title: "Water the roses", lede: "Tap the buds, splash them with water and open all nine roses.", bud: "Rosebud", rose: "Open rose", count: n => `${n} of 9 roses are open`, done: "All the roses are open. Have a wet and happy Vardavar!", again: "Start again",
        band: "What is Vardavar?", bandLede: "The merriest day of summer, when nobody stays dry.",
        cards: [[0, "The day", "Vardavar falls on a Sunday, ninety-eight days after Easter. On that day the Armenian Apostolic Church celebrates the Transfiguration of Christ."], [null, "The water", "From the morning on, young and old pour water over each other. Nobody minds getting wet, because on this day water is a good wish.", null, "Custom"], [null, "The rose", "The feast has pre-Christian roots. It is linked to Astghik, the goddess of love and water, to whom people offered roses.", null, "Tradition"]] }
    },
    school: {
      hy: { before: "Բարի վերադարձ դպրոց", on: "Բարի վերադարձ դպրոց", cta: "Բացել այբուբենը", stop: "Կանգնեցնել տերևները", start: "Թող տերևներ թափվեն",
        title: "Հայոց այբուբենը", lede: "Հպեք տառին և սովորեք մեկ նոր բառ։", prev: "Նախորդ տառը", next: "Հաջորդ տառը",
        band: "Աշնան կարևոր օրեր", bandLede: "Գիտելիքի, հայրենիքի և մայրենի լեզվի օրեր՝ ուսումնական տարվա սկզբին։",
        cards: [[0, "Գիտելիքի օր", "Սեպտեմբերի 1-ին Հայաստանում հնչում է առաջին զանգը, և աշակերտները ծաղիկներով դպրոց են գնում։"], [20, "Անկախության օր", "1991 թվականի սեպտեմբերի 21-ին Հայաստանի ժողովուրդը հանրաքվեով ասաց իր «այո»-ն անկախ պետությանը։"], [null, "Թարգմանչաց տոն", "Հոկտեմբերին հիշում ենք այբուբենի ստեղծող Մեսրոպ Մաշտոցին, Սահակ Պարթևին և նրանց աշակերտներին, որոնք հայերեն թարգմանեցին Աստվածաշունչը։", null, "Հոկտեմբեր"]] },
      nl: { before: "Welkom terug op school", on: "Welkom terug op school", cta: "Open het alfabet", stop: "Bladeren stoppen", start: "Laat bladeren vallen",
        title: "Het Armeense alfabet", lede: "Tik op een letter en leer een nieuw woord.", prev: "Vorige letter", next: "Volgende letter",
        band: "Belangrijke dagen in de herfst", bandLede: "Dagen van kennis, vaderland en moedertaal bij het begin van het schooljaar.",
        cards: [[0, "Dag van de Kennis", "Op 1 september gaat in Armenië de eerste schoolbel en trekken leerlingen met bloemen naar school."], [20, "Onafhankelijkheidsdag", "Op 21 september 1991 zei het Armeense volk in een referendum ja tegen een onafhankelijke staat."], [null, "Feest van de Heilige Vertalers", "In oktober gedenken we Mesrop Mashtots, die het alfabet schiep, Sahak Partev en hun leerlingen, die de Bijbel in het Armeens vertaalden.", null, "Oktober"]] },
      en: { before: "Welcome back to school", on: "Welcome back to school", cta: "Open the alphabet", stop: "Stop the leaves", start: "Let leaves fall",
        title: "The Armenian alphabet", lede: "Tap a letter and learn a new word.", prev: "Previous letter", next: "Next letter",
        band: "Important autumn days", bandLede: "Days of knowledge, homeland and mother tongue at the start of the school year.",
        cards: [[0, "Knowledge Day", "On 1 September the first bell rings in Armenia, and pupils go to school carrying flowers."], [20, "Independence Day", "On 21 September 1991 the people of Armenia said yes to an independent state in a referendum."], [null, "Feast of the Holy Translators", "In October we remember Mesrop Mashtots, who created the alphabet, Sahak Partev and their pupils, who translated the Bible into Armenian.", null, "October"]] }
    }
  };
  const YEAR = new Date(main).getUTCFullYear();
  TEXT.remembrance = {
    hy: { before: "Հիշում ենք", on: "Հիշում ենք", sub: `Հայոց ցեղասպանության զոհերի հիշատակի օր, 24\u00a0ապրիլի\u00a0${YEAR}`, cta: "Վառել մոմ",
      title: "Վառեք մոմ", lede: "Մեկ րոպե լռությամբ հիշենք 1915 թվականի զոհերին։", light: "Վառել մոմը", lit: "Ձեր մոմը վառվում է։ Հիշում ենք։",
      band: "Ինչու ենք հիշում", bandLede: "Հիշել նշանակում է պահել նրանց անունները, լեզուն և մշակույթը։",
      cards: [[null, "Ի՞նչ տեղի ունեցավ", "1915 թվականի ապրիլի 24-ին Կոստանդնուպոլսում ձերբակալեցին ավելի քան երկու հարյուր հայ մտավորականների և համայնքի ղեկավարների։ Օսմանյան կայսրությունում իրականացված ցեղասպանությանը զոհ գնաց մոտ մեկուկես միլիոն հայ։", null, "1915"], [null, "Նոր կյանք աշխարհով մեկ", "Վերապրածներն ապաստան գտան տարբեր երկրներում։ Նրանք բացեցին դպրոցներ և եկեղեցիներ ու երեխաներին փոխանցեցին հայոց լեզուն։ Մեր դպրոցը շարունակում է այդ գործը։", null, "Վերապրածները"], [null, "Ինչպե՞ս ենք հիշում", "Ամեն տարի ապրիլի 24-ին ծաղիկներ ենք դնում և լռությամբ հարգում զոհերի հիշատակը։ Անմոռուկը հիշողության խորհրդանիշն է։ Բելգիայի Սենատը ցեղասպանությունը ճանաչել է 1998 թվականին, Ներկայացուցիչների պալատը՝ 2015-ին։", null, "Այսօր"]] },
    nl: { before: "Wij herdenken", on: "Wij herdenken", sub: `Herdenkingsdag van de Armeense Genocide, 24\u00a0april\u00a0${YEAR}`, cta: "Steek een kaars aan",
      title: "Steek een kaars aan", lede: "Laten we met een minuut stilte de slachtoffers van 1915 herdenken.", light: "Kaars aansteken", lit: "Jouw kaars brandt. Wij herdenken.",
      band: "Waarom we herdenken", bandLede: "Herdenken is hun namen, hun taal en hun cultuur bewaren.",
      cards: [[null, "Wat is er gebeurd?", "Op 24 april 1915 werden in Constantinopel meer dan tweehonderd Armeense intellectuelen en gemeenschapsleiders gearresteerd. Bij de genocide in het Ottomaanse Rijk kwamen ongeveer anderhalf miljoen Armeniërs om het leven.", null, "1915"], [null, "Een nieuw leven, overal ter wereld", "De overlevenden vonden een toevlucht in veel landen. Ze openden scholen en kerken en gaven de Armeense taal door aan hun kinderen. Onze school zet dat werk voort.", null, "De overlevenden"], [null, "Hoe herdenken we?", "Elk jaar op 24 april leggen we bloemen neer en eren we de slachtoffers in stilte. Het vergeet-mij-nietje is het symbool van de herinnering. De Belgische Senaat erkende de genocide in 1998, de Kamer van Volksvertegenwoordigers in 2015.", null, "Vandaag"]] },
    en: { before: "We remember", on: "We remember", sub: `Armenian Genocide Remembrance Day, 24\u00a0April\u00a0${YEAR}`, cta: "Light a candle",
      title: "Light a candle", lede: "Let us remember the victims of 1915 with a minute of silence.", light: "Light the candle", lit: "Your candle is burning. We remember.",
      band: "Why we remember", bandLede: "To remember is to keep their names, their language and their culture.",
      cards: [[null, "What happened?", "On 24 April 1915, more than two hundred Armenian intellectuals and community leaders were arrested in Constantinople. About one and a half million Armenians lost their lives in the genocide carried out in the Ottoman Empire.", null, "1915"], [null, "A new life around the world", "The survivors found refuge in many countries. They opened schools and churches and passed the Armenian language on to their children. Our school continues that work.", null, "The survivors"], [null, "How do we remember?", "Every year on 24 April we lay flowers and honour the victims in silence. The forget-me-not is the symbol of remembrance. The Belgian Senate recognised the genocide in 1998, and the Chamber of Representatives in 2015.", null, "Today"]] }
  };
  const MONTHS = { hy: "հունվարի,փետրվարի,մարտի,ապրիլի,մայիսի,հունիսի,հուլիսի,օգոստոսի,սեպտեմբերի,հոկտեմբերի,նոյեմբերի,դեկտեմբերի", nl: "januari,februari,maart,april,mei,juni,juli,augustus,september,oktober,november,december", en: "January,February,March,April,May,June,July,August,September,October,November,December" };

  /* ---------- drawing kit ---------- */
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const egg = (x, y, s, a, b, deco = "") => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-34C16-34 27-8 27 8 27 24 15 34 0 34S-27 24-27 8C-27-8-16-34 0-34Z" fill="${a}"/>${deco}<path d="M6-32C18-26 27-6 27 8 27 24 15 34 0 34 22 20 20-10 6-32Z" fill="${b}"/><ellipse cx="-10" cy="-12" rx="5" ry="9" fill="#fff" opacity=".45" transform="rotate(20 -10 -12)"/></g>`;
  const DECO = [`<path d="M-26 0Q-13 8 0 0T26 0V9Q13 17 0 9T-26 9Z" fill="#fff" opacity=".8"/>`, `<g fill="#fff" opacity=".85"><circle cx="-12" cy="6" r="4"/><circle cx="4" cy="-8" r="4"/><circle cx="8" cy="14" r="4"/><circle cx="-6" cy="22" r="3"/></g>`, ""];
  const tulip = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2 0Q2-24 0-46h4Q6-24 3 0Z" fill="#3F7A35"/><path d="M1-4Q-20-14-18-38 0-26 1-4ZM2-6Q20-16 20-34 6-26 2-6Z" fill="#5B9A48"/><path d="M-12-66Q-6-60 1-70 9-60 16-66 18-44 2-42-15-44-12-66Z" fill="${a}"/><path d="M1-70Q9-60 16-66 18-44 2-42 8-54 1-70Z" fill="${b}"/></g>`;
  const rose = (x, y, s, a = "#E2436B", b = "#A81F48") => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="17" fill="${b}"/><path d="M-17-2C-16-16 2-22 12-12 2-14-8-8-8 2-8 12 4 16 12 11 2 22-16 14-17-2Z" fill="${a}"/><path d="M-4-6C2-12 13-7 12 2 11 10 0 12-4 6 2 8 7 5 7 1 7-4 0-7-4-6Z" fill="#F58BA5"/><circle cx="1" cy="1" r="3.4" fill="${b}"/></g>`;
  const leaf = (x, y, r, s, c, d) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0-16Q12-6 0 16-12-6 0-16Z" fill="${c}"/><path d="M0-16Q12-6 0 16Z" fill="${d}"/></g>`;
  const ararat = (snow, snowShade, top, bottom, id) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient><path d="M560 650Q735 520 806 452 826 432 846 450 890 500 930 520 1010 400 1066 306 1088 270 1112 262 1140 256 1162 284 1230 390 1440 520V650Z" fill="url(#${id})"/><path d="M806 452Q826 432 846 450 860 466 872 480L856 472 842 484 830 468 814 482 800 472 786 480ZM1036 356Q1050 332 1066 306 1088 270 1112 262 1140 256 1162 284 1184 318 1210 348L1190 342 1176 362 1156 336 1138 372 1116 342 1096 376 1078 350 1058 372Z" fill="${snow}"/><path d="M1112 262Q1140 256 1162 284 1184 318 1210 348L1190 342 1176 362 1156 336 1138 372 1136 316Z" fill="${snowShade}"/>`;
  const church = (x, y, s, roof = "#A9563C", roofB = "#7E3B2A") => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-72 0V-90l36-24h72l36 24V0Z" fill="#E0B48C"/><path d="M36-114l36 24V0H36Z" fill="#BC8A64"/><path d="M-80-86l42-30h76l42 30-6 6-40-24h-68l-40 24Z" fill="${roof}"/><path d="M-28-112v-56h56v56Z" fill="#EBC39C"/><path d="M10-168h18v56H10Z" fill="#C39268"/><path d="M-36-166 0-242 36-166Z" fill="${roof}"/><path d="M0-242 36-166H10Z" fill="${roofB}"/><path d="M-2-240v-26h4v26ZM-9-258H9v4H-9Z" fill="#D9A12F"/><path d="M-20-122v-22q5-9 10 0v22ZM-4-122v-22q5-9 10 0v22ZM14-122v-22q4-8 8 0v22Z" fill="#5B4038"/><path d="M-14 0v-42q14-22 28 0V0Z" fill="#5B4038"/><path d="M-50-40v-24q5-8 10 0v24ZM44-40v-24q5-8 10 0v24Z" fill="#5B4038"/></g>`;
  const cloud = (x, y, s, o = 1) => `<path transform="translate(${x} ${y}) scale(${s})" opacity="${o}" d="M-80 20Q-84-4-56-6-50-34-20-28 0-50 26-30 54-34 58-8 86-6 82 20Z" fill="#fff"/>`;
  const svg = (inner, defs = "") => `<svg class="s-scene" viewBox="0 0 1440 760" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><defs>${defs}</defs>${inner}</svg>`;

  const fmn = (x, y, s, stem = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${stem ? `<path d="M0 0Q4 26 0 52" stroke="#3E5A4C" stroke-width="3.5" fill="none"/><path d="M1 36Q18 30 22 16 4 18 1 36Z" fill="#4E6E5C"/>` : ""}${many(5, i => `<g transform="rotate(${i * 72})"><circle cy="-9.5" r="7.6" fill="#A394DC"/><path d="M0-17A7.6 7.6 0 0 1 0-2Q5-9 0-17Z" fill="#7F6EC0"/></g>`)}<circle r="4.6" fill="#F6DF9A"/><circle r="1.8" fill="#4A3F63"/></g>`;
  const flame = `<g class="s-flame"><path d="M0-118Q34-76 46-40 54-4 30 14 0 28-30 14-54-4-44-36-34-52-26-66-20-46-12-44-16-86 0-118Z" fill="#E98A45"/><path d="M2-78Q24-48 28-22 30 4 12 14-6 20-22 10-34-8-22-28-14-20-8-22-10-52 2-78Z" fill="#F7BE62"/><path d="M2-40Q18-18 14 0 6 14-8 8-16-6-6-20-2-28 2-40Z" fill="#FFF1C9"/></g>`;

  /* Tsitsernakaberd, simplified: twelve basalt slabs leaning in over the eternal flame, and the split stele.
     The ring is drawn slightly open at the front so that the flame stays visible. */
  const memorial = (cx, cy, R = 222, Rt = 112, H = 158, T = 26) => {
    const p = (r, a, h) => `${(cx + r * Math.sin(a)).toFixed(1)} ${(cy + r * Math.cos(a) * .2 - h).toFixed(1)}`;
    const quad = (pts, c) => `<path d="M${pts.join("L")}Z" fill="${c}"/>`;
    const slab = deg => {
      const a = deg * Math.PI / 180, w = .165, front = Math.cos(a) > 0, l = a - w, m = a + w;
      const outer = quad([p(R, l, 0), p(R, m, 0), p(Rt, m, H), p(Rt, l, H)], deg < 180 ? "#4A4466" : "#69618A");
      const inner = quad([p(R - T, l, 0), p(R - T, m, 0), p(Rt - T, m, H), p(Rt - T, l, H)], front ? "#8F6F77" : deg < 180 ? "#A98588" : "#BC9790");
      const edge = e => quad([p(R, e, 0), p(R - T, e, 0), p(Rt - T, e, H), p(Rt, e, H)], "#7B6B84");
      const top = quad([p(Rt, l, H), p(Rt, m, H), p(Rt - T, m, H), p(Rt - T, l, H)], "#A39BBB");
      return (front ? inner + edge(deg < 180 ? l : m) + outer : outer + edge(deg < 180 ? m : l) + inner) + top;
    };
    const all = Array.from({ length: 12 }, (_, i) => 38 + i * 284 / 11).sort((a, b) => Math.cos(a * Math.PI / 180) - Math.cos(b * Math.PI / 180));
    const back = all.filter(d => Math.cos(d * Math.PI / 180) <= 0), near = all.filter(d => Math.cos(d * Math.PI / 180) > 0);
    return `<path d="M1306 690 1347 176 1345 690Z" fill="#8A82A6"/><path d="M1331 690 1347 176 1345 690Z" fill="#6A6288"/><path d="M1352 690 1352 330 1378 690Z" fill="#5A5278"/><path d="M1296 690h92v9h-92Z" fill="#514A6B"/>
<ellipse cx="${cx}" cy="${cy + 14}" rx="${R + 46}" ry="${(R + 46) * .2}" fill="#3F395A"/><ellipse cx="${cx}" cy="${cy + 6}" rx="${R + 28}" ry="${(R + 28) * .2}" fill="#6E6787"/><ellipse cx="${cx}" cy="${cy}" rx="${R + 12}" ry="${(R + 12) * .2}" fill="#837B9C"/>
${back.map(slab).join("")}<circle cx="${cx}" cy="${cy - 40}" r="150" fill="url(#rFire)"/><ellipse cx="${cx}" cy="${cy}" rx="92" ry="17" fill="#A38A92"/><ellipse cx="${cx}" cy="${cy - 1}" rx="56" ry="10" fill="#3A3454"/>
<g transform="translate(${cx} ${cy - 11}) scale(.8)">${flame}</g>${many(11, i => { const a = (i - 5) * .27; return fmn(cx + 98 * Math.sin(a), cy + 19 * Math.cos(a) + 1, .46, 0); })}${near.map(slab).join("")}`;
  };

  const SCENES = {
    remembrance: () => svg(`<ellipse cx="1060" cy="560" rx="620" ry="330" fill="url(#rGlow)"/>${ararat("#D9D2E6", "#A9A0C2", "#4B4270", "#6A5A86", "rMt")}
<path d="M0 650Q260 590 560 632T1080 616 1440 610V760H0Z" fill="#2C2A45"/>
${memorial(1046, 662)}
<path d="M0 712Q260 676 560 702T1040 716 1440 694V761H0Z" fill="#1F1D35"/>${many(44, i => fmn(16 + i * 33, 706 + (i * 17) % 26, .5 + (i * 7 % 5) * .11))}`, `<radialGradient id="rGlow"><stop offset="0" stop-color="#C98A8A" stop-opacity=".6"/><stop offset="1" stop-color="#C98A8A" stop-opacity="0"/></radialGradient><radialGradient id="rFire"><stop offset="0" stop-color="#FFD28A" stop-opacity=".65"/><stop offset="1" stop-color="#FFD28A" stop-opacity="0"/></radialGradient>`),
    easter: () => {
      const crown = [[1190, 330, 86], [1290, 290, 100], [1380, 350, 90], [1236, 410, 82], [1330, 420, 96], [1420, 440, 70], [1160, 430, 58]];
      const pets = many(120, i => { const c = crown[i % 7], a = i * 2.4, r = c[2] * Math.sqrt((i * 37 % 100) / 100) * .98; return `<g transform="translate(${(c[0] + Math.cos(a) * r).toFixed(0)} ${(c[1] + Math.sin(a) * r).toFixed(0)}) scale(${.7 + (i % 4) * .14})"><path d="M0-9A4.6 4.6 0 0 1 4-2 4.6 4.6 0 0 1 8 4 4.6 4.6 0 0 1 0 4 4.6 4.6 0 0 1-8 4 4.6 4.6 0 0 1-4-2 4.6 4.6 0 0 1 0-9Z" fill="${["#fff", "#FFE3EA", "#FFF6F0"][i % 3]}"/><circle r="1.9" fill="#D9587A"/></g>`; });
      return svg(`${cloud(900, 150, 1, .9)}${cloud(1130, 90, .7, .8)}${cloud(620, 90, .6, .7)}${ararat("#fff", "#DCE4F2", "#8FA6CC", "#C9CFE4", "eMt")}
<path d="M0 640Q300 540 620 610T1120 580 1440 600V760H0Z" fill="#9CC77B"/>${church(866, 620, .9)}
<path d="M0 676Q240 620 520 660T1000 640 1440 640V760H0Z" fill="#7DB35E"/>
<path d="M1262 700Q1280 600 1262 520 1240 470 1196 430l12-10Q1256 456 1276 494 1282 420 1300 372l14 4Q1300 440 1306 500 1330 460 1376 436l8 12Q1326 490 1316 560 1312 640 1334 700Z" fill="#6B4636"/><path d="M1300 700Q1306 600 1296 520L1306 500Q1316 520 1316 560 1312 640 1334 700Z" fill="#4C2F25"/>
${crown.map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="#F2A3B8"/>`).join("")}${crown.map(c => `<circle cx="${c[0] - 12}" cy="${c[1] - 14}" r="${c[2] * .8}" fill="#F9C3D0"/>`).join("")}${pets}
<path d="M0 716Q260 676 560 704T1040 694 1440 690V761H0Z" fill="#5E9A46"/>
<ellipse cx="1070" cy="724" rx="120" ry="12" fill="#457B33"/>${egg(1016, 654, .95, "#C4304A", "#8E1B30", DECO[0])}${egg(1064, 640, 1.05, "#B3243A", "#7D162A")}${egg(1116, 654, .95, "#E0A32E", "#A87415", DECO[1])}${egg(1090, 662, .9, "#C4304A", "#8E1B30", DECO[1])}${egg(1040, 666, .86, "#4C8FBF", "#2E6690", DECO[0])}
<path d="M968 664h200l-18 58q-6 8-16 8H1002q-10 0-16-8Z" fill="#C58B4A"/><path d="M1110 664h58l-18 58q-6 8-16 8h-46Z" fill="#9C6830"/><path d="M962 656h212v14H962Z" fill="#DDA562"/><path d="M984 690h170M990 708h158" stroke="#8A5A28" stroke-width="3"/>
${[[740, 716, .8], [776, 726, 1], [822, 718, .85], [906, 730, 1.05], [940, 722, .8], [1204, 730, 1], [1240, 738, .85], [1390, 734, 1.05], [1424, 726, .8], [60, 728, .9], [110, 738, 1.05], [330, 730, .8]].map((t, i) => tulip(...t, ...[["#D2344F", "#9B1D35"], ["#F5C242", "#C48E14"], ["#F08FB0", "#C4577C"]][i % 3])).join("")}`);
    },
    vardavar: () => svg(`<circle cx="860" cy="170" r="120" fill="#FFE08A" opacity=".18"/><circle cx="860" cy="170" r="66" fill="#FFD45C"/>${cloud(1060, 110, .8, .85)}${cloud(1330, 170, 1, .8)}${ararat("#EAF7FB", "#BFDDEA", "#4F86AE", "#7FB3CC", "vMt")}
<linearGradient id="vLake" x1="590" x2="800" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2FA3C4" stop-opacity="0"/><stop offset="1" stop-color="#2FA3C4"/></linearGradient><path d="M590 560H1440V700H590Z" fill="url(#vLake)"/><path d="M800 600h90M940 580h70M1240 592h110M1100 614h120M700 626h100" stroke="#A6E3EE" stroke-width="4" stroke-linecap="round"/>
<path d="M680 580Q760 520 860 530 930 540 980 580Z" fill="#6F9A4E"/><path d="M850 530Q930 540 980 580H880Z" fill="#557C3A"/>${church(810, 536, .52, "#8A5A46", "#653E30")}
<path d="M0 664Q260 590 560 640T1060 628 1440 610V760H0Z" fill="#3F7A3C"/><path d="M0 716Q260 672 560 700T1040 690 1440 680V761H0Z" fill="#2F632E"/>
<ellipse cx="1070" cy="722" rx="110" ry="12" fill="#24511F"/><path d="M1030 720V560q0-44 40-44t40 44v160Z" fill="#C9835F"/><path d="M1078 517q32 5 32 43v160h-24V560q0-30-8-43Z" fill="#96573B"/><path d="M1048 600q22-34 44 0v40h-44Z" fill="#7E452E"/><path d="M1004 640h132v20q-10 34-44 34h-44q-34 0-44-34Z" fill="#DDA27E"/><path d="M1090 640h46v20q-10 34-44 34h-16q14-20 14-54Z" fill="#AD6B4B"/><ellipse cx="1070" cy="640" rx="66" ry="11" fill="#8FE0EE"/><path d="M1064 548h12v16h-12Z" fill="#E8B23D"/>
<path d="M1070 640Q1058 596 1070 566 1082 596 1078 640Z" fill="#CFF5FA"/><path d="M1068 560Q1030 500 1000 640M1072 560Q1112 500 1142 640" fill="none" stroke="#BDF0F8" stroke-width="7" stroke-linecap="round"/><path d="M1069 556Q1044 450 960 560M1073 556Q1100 450 1180 560" fill="none" stroke="#DDF9FC" stroke-width="5" stroke-linecap="round" stroke-dasharray="26 14"/>
${many(16, i => `<path transform="translate(${940 + i * 17 + (i % 3) * 5} ${470 + (i * 53) % 130}) scale(${.6 + i % 3 * .25})" d="M0-12Q9 0 0 8-9 0 0-12Z" fill="#DDF9FC"/>`)}
<path d="M1180 716Q1160 610 1240 590 1270 540 1330 560 1400 540 1440 600V716Z" fill="#2E6B34"/><path d="M1320 716Q1380 660 1360 562 1410 556 1440 600V716Z" fill="#1F4F27"/>
${[[1214, 640, 1.2], [1262, 600, 1.35], [1318, 588, 1.2], [1376, 594, 1.35], [1424, 632, 1.2], [1246, 672, 1.35], [1304, 646, 1.5], [1362, 660, 1.3], [1412, 690, 1.3], [1200, 696, 1], [1328, 702, 1.1]].map((r, i) => rose(...r, ...[["#E2436B", "#A81F48"], ["#F06A8A", "#BE3560"], ["#D42B54", "#961A3C"]][i % 3])).join("")}
${[[60, 726, .8], [130, 738, 1], [300, 734, .8], [760, 726, .9], [830, 738, 1], [910, 728, .8]].map(r => `<path d="M${r[0]} ${r[1] + 26}v-24" stroke="#1F4F27" stroke-width="4"/>` + rose(...r)).join("")}`),
    school: () => {
      const tree = (x, y, s, c, d) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 0Q-4-60-8-110H10Q6-60 14 0Z" fill="#6B4636"/><path d="M2-110h8Q6-60 14 0H4Z" fill="#4C2F25"/><circle cx="-34" cy="-130" r="46" fill="${d}"/><circle cx="36" cy="-136" r="48" fill="${d}"/><circle cy="-176" r="58" fill="${c}"/><circle cx="-26" cy="-138" r="40" fill="${c}"/><path d="M14-232A58 58 0 0 1 6-118 84 84 0 0 0 14-232Z" fill="${d}"/></g>`;
      const win = (x, y) => `<path d="M${x} ${y}h44v56h-44Z" fill="#FFF4D6"/><path d="M${x + 4} ${y + 4}h36v48h-36Z" fill="#5D93B8"/><path d="M${x + 4} ${y + 4}h18l-18 26Z" fill="#8FBAD4"/><path d="M${x + 20} ${y + 4}h4v48h-4ZM${x + 4} ${y + 26}h36v4h-36Z" fill="#FFF4D6"/>`;
      return svg(`<circle cx="820" cy="210" r="58" fill="#FFF3CF"/>${cloud(980, 130, .8, .85)}${cloud(1300, 100, .9, .8)}${ararat("#fff", "#F0D9CC", "#C79C94", "#EBC9A8", "sMt")}
<path d="M0 640Q300 560 620 620T1120 600 1440 600V760H0Z" fill="#D9A441"/>${tree(742, 652, .9, "#E0752D", "#B4531B")}${tree(1410, 660, 1.15, "#D9502F", "#A3341C")}
<path d="M812 660V470H1330V660Z" fill="#B8553C"/><path d="M1240 470h90V660h-90Z" fill="#8F3C2A"/><path d="M800 474h542v-14L1318 430H824l-24 30Z" fill="#5A3B35"/><path d="M990 660V420h22v-26h22v-26h22v-26h44v26h22v26h22v26h22V660Z" fill="#CC684B"/><path d="M1122 368v26h22v26h22V660h-26V420l-18-26Z" fill="#9C4632"/><path d="M986 420h30v-7h-30ZM1008 394h30v-7h-30ZM1030 368h30v-7h-30ZM1052 342h52v-8h-52ZM1096 368h30v-7h-30ZM1118 394h30v-7h-30ZM1140 420h30v-7h-30Z" fill="#FFF4D6"/>
<circle cx="1078" cy="412" r="24" fill="#FFF4D6"/><circle cx="1078" cy="412" r="19" fill="#fff"/><path d="M1078 398v14l9 6" stroke="#2A241C" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M1006 456h144v36h-144Z" fill="#1E4E8C"/><text x="1078" y="481" text-anchor="middle" font-family="Noto Serif Armenian,serif" font-weight="700" font-size="22" fill="#fff">ԴՊՐՈՑ</text>
${[840, 906].map(x => win(x, 500)).join("")}${[1190, 1262].map(x => win(x, 500)).join("")}${[840, 906, 1190, 1262].map(x => win(x, 584)).join("")}<path d="M1034 660V566q44-46 88 0v94Z" fill="#FFF4D6"/><path d="M1042 660V570q36-36 72 0v90Z" fill="#1E4E8C"/><path d="M1080 660V544q18 4 34 26v90Z" fill="#163C6C"/><circle cx="1070" cy="614" r="4" fill="#F2A93B"/><circle cx="1088" cy="614" r="4" fill="#F2A93B"/>
<path d="M0 690Q240 640 520 672T1000 656 1440 652V760H0Z" fill="#C4852E"/><path d="M1034 660h88l70 100H960Z" fill="#EBD3A0"/><path d="M0 724Q260 690 560 714T1040 706 1440 700V761H0Z" fill="#9E641F"/>
<ellipse cx="850" cy="736" rx="120" ry="11" fill="#7A4A14"/><path d="M760 736v-20h126v20Z" fill="#1E4E8C"/><path d="M768 716v-18h112v18Z" fill="#B8402E"/><path d="M764 698v-16h118v16Z" fill="#3E8A55"/><path d="M770 720h112v12H770ZM776 702h100v10H776ZM772 686h106v8H772Z" fill="#FFF7E3"/><path d="M806 682q-12-42 16-40 28-2 16 40-16 6-32 0Z" fill="#D2344F"/><path d="M826 642q24 2 12 40-8 4-16 3 12-20 4-43Z" fill="#9B1D35"/><path d="M820 644q0-12 8-16" stroke="#4C2F25" stroke-width="3.5" fill="none"/><path d="M826 634q12-12 20 0-10 8-20 0Z" fill="#5B9A48"/>
<path d="M906 736V676q0-30 34-30t34 30v60Z" fill="#F2A93B"/><path d="M948 647q26 4 26 29v60h-20V676q0-18-6-29Z" fill="#C17C17"/><path d="M924 648q0-18 16-18t16 18h-7q0-10-9-10t-9 10Z" fill="#7A4A14"/><path d="M914 694h52v30h-52Z" fill="#FFD27F"/><path d="M914 694h52v7h-52Z" fill="#7A4A14"/>
<path d="M1206 744l120-22 4 14-120 22Z" fill="#F2A93B"/><path d="M1208 751l120-22 2 7-120 22Z" fill="#C17C17"/><path d="M1206 744l-24 14 28 0Z" fill="#FFE3B5"/><path d="M1190 753l-8 5 9 0Z" fill="#2A241C"/><path d="M1326 722l14-2 4 14-14 2Z" fill="#E98AA0"/>
${many(26, i => leaf(20 + i * 56 % 1420, 716 + (i * 29) % 36, i * 47 % 360, .8, ...[["#E0752D", "#B4531B"], ["#F2C14A", "#C08E1C"], ["#C9402B", "#93281A"]][i % 3]))}`);
    }
  };

  const PICS = {
    remembrance: [fmn(60, 34, 1.5, 0).replace("<g ", `<path d="M60 40Q66 68 60 94" stroke="#6E9A84" stroke-width="5" fill="none"/><path d="M61 78Q86 74 92 52 66 54 61 78Z" fill="#6E9A84"/><g `), `<path d="M8 26q26-12 52 0v58q-26-12-52 0Z" fill="#FFF7E3"/><path d="M112 26q-26-12-52 0v58q26-12 52 0Z" fill="#DDD3C0"/><path d="M58 26h4v58h-4Z" fill="#7F6EC0"/><text x="34" y="64" text-anchor="middle" font-family="Noto Serif Armenian,serif" font-weight="700" font-size="30" fill="#4A3F63">Ա</text><text x="87" y="64" text-anchor="middle" font-family="Noto Serif Armenian,serif" font-weight="700" font-size="30" fill="#4A3F63">Բ</text>`, `<path d="M20 74h80v8q-14 10-40 10T20 82Z" fill="#6E6787"/><ellipse cx="60" cy="74" rx="40" ry="6" fill="#8B84A3"/><g transform="translate(60 66) scale(.52)">${flame.replace(' class="s-flame"', "")}</g>`],
    easter: [`<path d="M58 90Q54 50 40 14M60 90Q66 46 86 18M59 90Q58 50 62 8" stroke="#7A5A34" stroke-width="3.5" fill="none"/>${[[42, 22], [46, 38], [51, 56], [62, 12], [60, 30], [60, 48], [82, 24], [74, 40], [67, 58], [36, 10], [90, 12]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5.5" ry="8" fill="#F4F0DE"/><path d="M${x} ${y - 8}a5.5 8 0 0 1 0 16Z" fill="#CFC8A6"/>`).join("")}<path d="M48 74h24v10H48Z" fill="#D2344F"/>`, `${egg(42, 56, .92, "#C4304A", "#8E1B30", DECO[0])}${egg(82, 60, .84, "#E0A32E", "#A87415", DECO[1])}`, `<path d="M36 44Q24 60 34 78 42 90 60 90T86 78Q96 60 84 44Z" fill="#C9835F"/><path d="M70 44h14q12 16 2 34-8 12-26 12 22-14 10-46Z" fill="#96573B"/><path d="M40 36h40v9H40Z" fill="#DDA27E"/>${[[44, 26, "#F5C242"], [60, 16, "#D2344F"], [76, 26, "#F08FB0"], [54, 32, "#fff"], [68, 32, "#8E6BBF"]].map(([x, y, c]) => `<g fill="${c}">${many(5, i => `<circle cx="${(x + 6 * Math.cos(i * 1.257)).toFixed(1)}" cy="${(y + 6 * Math.sin(i * 1.257)).toFixed(1)}" r="4.4"/>`)}</g><circle cx="${x}" cy="${y}" r="3" fill="#B4791A"/>`).join("")}`],
    vardavar: [`<circle cx="60" cy="46" r="24" fill="#FFD45C"/><g stroke="#FFD45C" stroke-width="5" stroke-linecap="round">${many(12, i => `<path d="M60 14v-8" transform="rotate(${i * 30} 60 46)"/>`)}</g><path d="M66 23a24 24 0 0 1-6 47 34 34 0 0 0 6-47Z" fill="#E5A93A"/>`, `<g transform="rotate(-24 52 52)"><path d="M28 38h52l-7 46H35Z" fill="#E8B23D"/><path d="M64 38h16l-7 46H60Z" fill="#B4791A"/><ellipse cx="54" cy="38" rx="26" ry="7" fill="#8FE0EE"/></g><path d="M66 24Q96 6 112 40 92 28 76 38Z" fill="#8FE0EE"/>${[[104, 54], [92, 48], [112, 66], [98, 70]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0-8Q6 0 0 6-6 0 0-8Z" fill="#DDF9FC"/>`).join("")}`, `<path d="M60 92Q58 70 60 54" stroke="#5B9A48" stroke-width="5" fill="none"/><path d="M60 80Q40 78 36 62 56 62 60 80ZM60 74Q78 72 84 56 64 58 60 74Z" fill="#5B9A48"/>${rose(60, 34, 1.7)}`],
    school: [`<path d="M60 12q24 4 24 36 0 16 10 24H26q10-8 10-24 0-32 24-36Z" fill="#F2A93B"/><path d="M66 13q18 6 18 35 0 16 10 24H72q4-30-6-59Z" fill="#B97711"/><path d="M22 72h76v7H22Z" fill="#FFD27F"/><circle cx="60" cy="86" r="8" fill="#B97711"/><path d="M52 12q0-9 8-9t8 9Z" fill="#FFD27F"/>`, `<path d="M26 8h5v84h-5Z" fill="#E9D3A2"/><path d="M31 12q24-8 40 2t34 0v18q-18 10-34 0t-40-2Z" fill="#D90012"/><path d="M31 30q24-8 40 2t34 0v18q-18 10-34 0t-40-2Z" fill="#2B53B8"/><path d="M31 48q24-8 40 2t34 0v18q-18 10-34 0t-40-2Z" fill="#F2A800"/>`, `<path d="M8 26q26-12 52 0v58q-26-12-52 0Z" fill="#FFF7E3"/><path d="M112 26q-26-12-52 0v58q26-12 52 0Z" fill="#E9D8B4"/><path d="M58 26h4v58h-4Z" fill="#B8402E"/><text x="34" y="64" text-anchor="middle" font-family="Noto Serif Armenian,serif" font-weight="700" font-size="30" fill="#B8402E">Ա</text><text x="87" y="64" text-anchor="middle" font-family="Noto Serif Armenian,serif" font-weight="700" font-size="30" fill="#1E4E8C">Բ</text>`]
  };
  const HANG = {
    easter: x => egg(x, 24, .3, ...[["#D2344F", "#8E1B30"], ["#F5C242", "#C48E14"], ["#6FA8D6", "#3E76A3"], ["#8CBF6A", "#5B8F3C"]][x / 40 % 4 | 0], DECO[x / 40 % 2 | 0]),
    vardavar: x => `<path transform="translate(${x} 22)" d="M0-13Q10 0 0 9-10 0 0-13Z" fill="${["#8FE0EE", "#F06A8A", "#5CC3DC"][x / 40 % 3 | 0]}" stroke="#0B5C86" stroke-width=".8"/>`,
    school: x => `<path d="M${x - 14} 6h28l-14 26Z" fill="${["#D2344F", "#1E4E8C", "#F2A93B", "#3E8A55"][x / 40 % 4 | 0]}"/>`
  };
  const PARTS = { easter: ["#F7B6C6", "#F9D3DC", "#F19DB3"], vardavar: ["#6CCBE0", "#9ADDEB", "#46B4D0"], school: ["#E0752D", "#F0B73C", "#C9402B"] };

  if (season) {
    document.documentElement.classList.add("season", "season-" + season);
    const boot = () => {
      const hero = document.getElementById("hero"), h1 = hero?.querySelector("h1");
      if (!hero || !h1) return;
      const el = (tag, cls, html = "") => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
      const lang = () => TEXT[season][document.documentElement.lang] ? document.documentElement.lang : "hy", t = () => TEXT[season][lang()];
      const painters = [], quiet = season === "remembrance"; // quiet: no garland, nothing falling

      hero.prepend(el("div", "s-sky", SCENES[season]()));
      const greet = el("p", "s-greeting"); h1.before(greet);
      const cta = el("a", "btn s-cta"); cta.href = "#season-play"; hero.querySelector(".hero-cta")?.append(cta);
      const segs = quiet ? 0 : Math.ceil(Math.max(screen.width, innerWidth) / 480) + 1;
      const garland = el("div", "s-garland", many(segs, () => `<svg viewBox="0 0 480 38"><path d="M0 4Q60 12 120 4T240 4 360 4 480 4" fill="none" stroke="currentColor" stroke-width="2.5"/>${many(12, i => HANG[season](i * 40 + 20))}</svg>`));
      garland.setAttribute("aria-hidden", "true"); if (!quiet) document.querySelector("header.site")?.append(garland);

      const play = el("section", "s-play"); play.id = "season-play"; hero.after(play);
      const band = el("section", "s-band", `<div class="container"><h2></h2><p class="s-lede"></p><div class="s-grid">${PICS[season].map(p => `<article><svg viewBox="0 0 120 96" aria-hidden="true">${p}</svg><div><p class="s-date"></p><h3></h3><p class="s-body"></p><p class="s-say" hidden></p><p class="s-left"></p></div></article>`).join("")}</div></div>`);
      play.after(band);
      const foot = document.querySelector("footer.site");
      foot?.prepend(el("div", "s-foot", `<svg viewBox="0 0 1440 110" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${many(30, i => { const x = 24 + i * 49, y = 100 + (i % 3) * 5, s = .75 + (i * 7 % 5) * .1; return season === "remembrance" ? fmn(x, y - 34, s) : season === "easter" ? tulip(x, y, s, ...[["#D2344F", "#9B1D35"], ["#F5C242", "#C48E14"], ["#F08FB0", "#C4577C"]][i % 3]) : season === "vardavar" ? `<path d="M${x} 110V${y - 36}" stroke="#3F7A35" stroke-width="4"/>${rose(x, y - 40, s * .85)}` : leaf(x, 78 + (i * 17) % 24, i * 53 % 360, s * 1.2, ...[["#E0752D", "#B4531B"], ["#F2C14A", "#C08E1C"], ["#C9402B", "#93281A"]][i % 3]); })}<path d="M0 96Q180 78 400 94T840 90 1440 88V111H0Z" fill="var(--blue-deep)"/></svg>`));

      /* ---------- falling petals / drops / leaves over the page, plus water splashes ---------- */
      const cv = el("canvas", "s-fall"); cv.setAttribute("aria-hidden", "true"); if (!quiet) document.body.append(cv);
      const btn = el("button", "s-toggle", `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3Q20 11 12 21 4 11 12 3Z" fill="currentColor"/></svg><span></span>`); btn.type = "button"; if (!quiet) document.body.append(btn);
      const cx = cv.getContext("2d"), M = 20, wrap = (v, m) => ((v + M) % (m + 2 * M) + m + 2 * M) % (m + 2 * M) - M;
      let W = 0, H = 0, bits = [], splash = [], falling = false, raf = 0, last = 0, time = 0, scr = scrollY;
      const shape = new Path2D({ easter: "M0-7Q7-2 4 5 0 8-4 5-7-2 0-7Z", vardavar: "M0-8Q6 1 0 6-6 1 0-8Z", school: "M0-10Q8-3 0 10-8-3 0-10Z" }[season]);
      const size = () => {
        const r = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h || w === W && h === H) return;
        if (!bits.length) bits = Array.from({ length: 70 }, (_, i) => ({ x: Math.random() * w, y: Math.random() * h, z: Math.random(), p: Math.random() * 6.3, s: .4 + Math.random() * .8, a: Math.random() * 6.3, q: (Math.random() - .5) * 1.6, c: PARTS[season][i % 3], d: 1 }));
        else for (const b of bits) { b.x *= w / W; b.y *= h / H; }
        const n = Math.max(18, Math.min(70, w * h / 21000)); bits.forEach((b, i) => { b.on = i < n; });
        W = w; H = h; cv.width = w * r; cv.height = h * r; cx.setTransform(r, 0, 0, r, 0, 0); draw(0);
      };
      const texts = () => [greet.parentElement, ...document.querySelectorAll(".s-play .container, .s-band .container, .card-form")].map(e => e.getBoundingClientRect());
      const draw = dt => {
        cx.clearRect(0, 0, W, H); time += dt;
        const moved = scrollY - scr; scr = scrollY;
        if (falling) {
          const tx = texts(), wind = 14 * Math.sin(time * .2) + 6, drop = season === "vardavar", ease = dt ? 1 - Math.exp(-dt * 5) : 1;
          for (const b of bits) {
            if (!b.on) continue;
            b.y = wrap(b.y + (drop ? 60 + b.z * 80 : 24 + b.z * 34) * dt - moved * (.1 + b.z * .3), H);
            b.x = wrap(b.x + (drop ? 0 : wind * (.5 + b.z) + 26 * Math.sin(time * b.s + b.p)) * dt, W); b.a += b.q * dt;
            b.d += ((tx.some(r => b.x > r.left && b.x < r.right && b.y > r.top && b.y < r.bottom) ? .3 : .9) - b.d) * ease;
            const s = .6 + b.z * .7; cx.save(); cx.translate(b.x, b.y);
            if (!drop) { cx.rotate(b.a); cx.scale(s, s * (.45 + .55 * Math.abs(Math.cos(time * b.s * 1.4 + b.p)))); } else cx.scale(s * .8, s);
            cx.globalAlpha = b.d; cx.fillStyle = b.c; cx.fill(shape); cx.restore();
          }
        }
        splash = splash.filter(s => (s.t += dt) < s.life);
        for (const s of splash) {
          s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt - moved;
          cx.save(); cx.translate(s.x, s.y); cx.rotate(Math.atan2(s.vy, s.vx) - Math.PI / 2 + Math.PI); cx.scale(s.r, s.r); cx.globalAlpha = Math.min(1, (s.life - s.t) * 3); cx.fillStyle = s.c; cx.fill(shape); cx.restore();
        }
      };
      const run = () => { if ((falling || splash.length) && !raf) raf = requestAnimationFrame(ts => { raf = 0; draw(last ? Math.min((ts - last) / 1000, .05) : 0); last = ts; falling || splash.length ? run() : last = 0; }); };
      const throwWater = (x, y, n = 46) => {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.6, v = 160 + Math.random() * 420; splash.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: .5 + Math.random() * 1.3, t: 0, life: .7 + Math.random() * .7, c: ["#DDF9FC", "#8FE0EE", "#BDF0F8"][i % 3] }); }
        if (splash.length > 400) splash.splice(0, splash.length - 400); run();
      };
      const setFall = v => { falling = v; last = 0; btn.querySelector("span").textContent = v ? t().stop : t().start; btn.setAttribute("aria-label", v ? t().stop : t().start); draw(0); run(); };
      let saved = null; try { saved = localStorage.getItem("seasonFall"); } catch {}
      btn.addEventListener("click", () => { setFall(!falling); try { localStorage.setItem("seasonFall", falling ? "on" : "off"); } catch {} });

      /* ---------- one thing to do per season ---------- */
      if (season === "remembrance") {
        const sub = el("p", "s-sub"); greet.after(sub); painters.push(() => { sub.textContent = t().sub; });
        play.innerHTML = `<div class="container s-two"><svg class="s-candle" viewBox="0 0 320 340" aria-hidden="true"><defs><radialGradient id="cGlow"><stop offset="0" stop-color="#FFD28A" stop-opacity=".6"/><stop offset="1" stop-color="#FFD28A" stop-opacity="0"/></radialGradient></defs><circle class="lit" cx="160" cy="120" r="120" fill="url(#cGlow)"/><ellipse cx="160" cy="312" rx="120" ry="16" fill="#17152A"/><path d="M96 296h128v10q-20 12-64 12t-64-12Z" fill="#8B84A3"/><path d="M130 166q14 10 30 2t30 0v130h-60Z" fill="#F4EBDD"/><path d="M174 164q8 2 16 4v130h-20q8-60 4-134Z" fill="#CDBFB2"/><path d="M160 170v-22" stroke="#3A3454" stroke-width="4" stroke-linecap="round"/><g class="lit" transform="translate(160 146) scale(.62)">${flame}</g></svg>
          <div><h2></h2><p class="s-lede"></p><button type="button" class="btn s-go"></button><p class="s-result" role="status"></p></div></div>`;
        const go = play.querySelector(".s-go"), key = "candle" + YEAR; let lit = false; try { lit = localStorage.getItem(key) === "1"; } catch {}
        painters.push(() => { play.classList.toggle("on", lit); go.textContent = t().light; go.hidden = lit; play.querySelector(".s-result").textContent = lit ? t().lit : ""; });
        go.addEventListener("click", () => { lit = true; try { localStorage.setItem(key, "1"); } catch {} painters.at(-1)(); });
      } else if (season === "easter") {
        const COL = [["#C4304A", "#8E1B30"], ["#E0A32E", "#A87415"], ["#4C8FBF", "#2E6690"], ["#6FA64B", "#477A2B"], ["#8E6BBF", "#64458F"]];
        const CRACK = `<path class="crack" d="M-24-6-14 2-8-8 0 4 7-7 13 3 25-5M0 4-5 16 3 26M-14 2-19 13M13 3 17 15" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
        play.innerHTML = `<div class="container s-two"><div class="s-arena"><svg viewBox="0 0 520 300" role="img"><ellipse cx="260" cy="264" rx="230" ry="20" fill="#CFE2B4"/><g class="e1"></g><g class="e2"></g></svg><p class="s-names"><span></span><span></span></p></div>
          <div><h2></h2><p class="s-lede"></p><fieldset><legend></legend><div class="s-sw">${COL.map((c, i) => `<label style="--sw:${c[0]}"><input type="radio" name="sEgg" value="${i}"${i ? "" : " checked"}><i></i></label>`).join("")}</div></fieldset><button type="button" class="btn blue s-go"></button><p class="s-result" role="status"></p><p class="s-score"></p></div></div>`;
        const $ = s => play.querySelector(s), arena = $(".s-arena"); let mine = 0, theirs = 1, done = null, won = 0, lost = 0, busy = false;
        const eggs = () => { $(".e1").innerHTML = `<g class="mv">${egg(130, 168, 2.7, ...COL[mine], DECO[mine % 3])}${done === "lose" ? `<g transform="translate(130 168) scale(2.7)">${CRACK}</g>` : ""}</g>`; $(".e2").innerHTML = `<g class="mv">${egg(390, 168, 2.7, ...COL[theirs], DECO[(theirs + 1) % 3])}${done === "win" ? `<g transform="translate(390 168) scale(2.7)">${CRACK}</g>` : ""}</g>`; };
        const deal = () => { done = null; do theirs = Math.random() * 5 | 0; while (theirs === mine); };
        painters.push(() => { const l = t(); $("legend").textContent = l.color; play.querySelectorAll("input").forEach((e, i) => { e.setAttribute("aria-label", l.colors[i]); }); $(".s-names").children[0].textContent = l.you; $(".s-names").children[1].textContent = l.rival; $(".s-go").textContent = done ? l.again : l.go; $(".s-result").textContent = done ? l[done] : ""; $(".s-score").textContent = l.score(won, lost); eggs(); });
        const paintMine = painters.at(-1);
        play.addEventListener("change", e => { mine = +e.target.value; if (done || mine === theirs) deal(); paintMine(); });
        $(".s-go").addEventListener("click", () => {
          if (busy) return; if (done) { deal(); paintMine(); return; }
          busy = true; arena.classList.add("hit");
          setTimeout(() => { done = Math.random() < .5 ? "win" : "lose"; done === "win" ? won++ : lost++; paintMine(); }, 330);
          setTimeout(() => { arena.classList.remove("hit"); busy = false; }, 800);
        });
      } else if (season === "vardavar") {
        play.innerHTML = `<div class="container"><h2></h2><p class="s-lede"></p><div class="s-roses">${many(9, () => `<button type="button"><svg viewBox="0 0 100 150" aria-hidden="true"><path d="M50 150Q46 110 50 66" stroke="#4E8C46" stroke-width="6" fill="none"/><path d="M49 124Q22 120 16 96 44 98 49 124ZM50 110Q76 106 84 84 56 86 50 110Z" fill="#4E8C46"/><g class="bud"><path d="M38 66Q34 38 50 26 66 38 62 66Q50 76 38 66Z" fill="#E2436B"/><path d="M50 26Q66 38 62 66 56 72 50 71 58 48 50 26Z" fill="#A81F48"/><path d="M36 68Q36 52 44 50L50 64 56 50Q64 52 64 68 50 80 36 68Z" fill="#5FA050"/></g><g class="open">${rose(50, 46, 2.3)}</g></svg></button>`)}</div><p class="s-result" role="status"></p><button type="button" class="btn blue s-go"></button></div>`;
        const bs = [...play.querySelectorAll(".s-roses button")], res = play.querySelector(".s-result"), again = play.querySelector(".s-go");
        const paintRoses = () => { const l = t(), n = bs.filter(b => b.classList.contains("on")).length; bs.forEach((b, i) => { b.setAttribute("aria-label", `${b.classList.contains("on") ? l.rose : l.bud} ${i + 1}`); }); res.textContent = n === 9 ? l.done : l.count(n); again.textContent = l.again; again.hidden = !n; };
        painters.push(paintRoses);
        bs.forEach(b => b.addEventListener("click", () => { const r = b.getBoundingClientRect(); throwWater(r.left + r.width / 2, r.top + r.height * .3, 30); b.classList.add("on"); paintRoses(); }));
        again.addEventListener("click", () => { bs.forEach(b => b.classList.remove("on")); paintRoses(); });
        const hint = el("p", "s-hint"); hero.append(hint); painters.push(() => { hint.textContent = t().hint; });
        hero.addEventListener("click", e => { if (!e.target.closest("a,button")) throwWater(e.clientX, e.clientY); });
      } else {
        play.innerHTML = `<div class="container s-two"><div class="s-card" aria-live="polite"><p class="big"></p><p class="word"></p><p class="mean"></p><div><button type="button" data-s="-1">‹</button><button type="button" data-s="1">›</button></div></div><div><h2></h2><p class="s-lede"></p><div class="s-abc">${LETTERS.map((l, i) => `<button type="button" data-i="${i}">${l[0].split(" ")[0]}</button>`).join("")}</div></div></div>`;
        const $ = s => play.querySelector(s); let cur = 0;
        const show = () => {
          const l = LETTERS[cur], L = lang(); $(".big").textContent = l[0]; $(".word").textContent = l[1]; $(".mean").textContent = L === "nl" ? l[2] : L === "en" ? l[3] : `${l[2]} · ${l[3]}`;
          play.querySelectorAll(".s-abc button").forEach((b, i) => { b.setAttribute("aria-pressed", i === cur); });
          $("[data-s='-1']").setAttribute("aria-label", t().prev); $("[data-s='1']").setAttribute("aria-label", t().next);
        };
        painters.push(show);
        play.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; cur = b.dataset.i ? +b.dataset.i : (cur + +b.dataset.s + LETTERS.length) % LETTERS.length; show(); });
      }

      const paint = () => {
        const l = t(), c = COMMON[lang()], months = MONTHS[lang()].split(",");
        greet.textContent = today >= main ? l.on : l.before; cta.textContent = l.cta;
        play.querySelector("h2").textContent = l.title; play.querySelector(".s-lede").textContent = l.lede;
        band.querySelector("h2").textContent = l.band; band.querySelector(".s-lede").textContent = l.bandLede;
        band.querySelectorAll("article").forEach((a, i) => {
          const [off, head, body, say, label] = l.cards[i], d = off === null ? null : new Date(main + off * DAY), n = d && Math.round((d - today) / DAY);
          a.querySelector(".s-date").textContent = d ? `${d.getUTCDate()} ${months[d.getUTCMonth()]}` : label; a.querySelector("h3").textContent = head; a.querySelector(".s-body").textContent = body;
          const s = a.querySelector(".s-say"); s.hidden = !say; s.replaceChildren(...(say || []).map(x => { const e = document.createElement("span"); e.textContent = "— " + x; return e; }));
          const f = a.querySelector(".s-left"); f.hidden = !d; f.textContent = !d ? "" : n > 0 ? c.left(n) : n === 0 ? c.today : c.past;
        });
        painters.forEach(f => f()); btn.querySelector("span").textContent = falling ? l.stop : l.start; btn.setAttribute("aria-label", falling ? l.stop : l.start);
      };
      new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
      paint(); new ResizeObserver(size).observe(cv); size();
      setFall(quiet ? false : saved ? saved === "on" : !matchMedia("(prefers-reduced-motion: reduce)").matches);
    };
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", boot) : boot();
  }
}
