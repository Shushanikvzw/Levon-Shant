/* =========================================================
   Լևոն Շանթի անվան շաբաթօրյա դպրոց — app.js (Supabase edition)
   Handles: language toggle, Supabase auth (sign-up + admin
   approval → admin/smm roles), Postgres CRUD for posts/
   registrations/schedule/staff/site content/yearly events,
   Storage uploads, and the events calendar.

   >>> SETUP REQUIRED: paste your Supabase project URL + anon key
   below. See README.md for step-by-step instructions.
   ========================================================= */

let createClient = null;
try {
  ({ createClient } = await import("https://esm.sh/@supabase/supabase-js@2"));
} catch (err) {
  console.warn("Could not load the Supabase library (network or CDN issue) — running in demo mode.", err);
}

// ---------------------------------------------------------
// 1. SUPABASE CONFIG — replace with your own project's values
//    (Supabase dashboard → Project Settings → API)
// ---------------------------------------------------------
const supabaseConfig = {
  url: "https://bemfluogtfafsfnbvboo.supabase.co",
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJlbWZsdW9ndGZhZnNmbmJ2Ym9vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYyODQxOTIsImV4cCI6MjEwMTg2MDE5Mn0.TA3dZQ8ov9oUu1-ibRpzyl-CC5AZylICw9kGdeDnPHE"
};

const supabaseConfigured = !!createClient && supabaseConfig.url !== "YOUR_SUPABASE_URL";

let supabase;
if (supabaseConfigured) {
  try {
    supabase = createClient(supabaseConfig.url, supabaseConfig.anonKey);
  } catch (err) {
    console.warn("Could not initialize the Supabase client — running in demo mode.", err);
  }
} else {
  console.warn("Supabase is not configured yet — the site is running in demo/preview mode. See README.md.");
}
const SUPABASE_READY = !!supabase;
// Shares this one database connection with the winter wish tree (winter-tree.js)
window.schoolDb = supabase || null;
window.dispatchEvent(new Event("schooldb"));

// ---------------------------------------------------------
// 1b. EMAILJS CONFIG — sends the school an organized email every time
//     someone submits the child or adult registration form, in addition
//     to it being saved for the dashboard. Free, no backend needed.
//     See README.md for the 5-minute setup (emailjs.com).
// ---------------------------------------------------------
const emailjsConfig = {
  publicKey: "gLmr8vXK5hCUYMjqF",
  serviceId: "service_j6yg8vc",
  templateId: "template_626hedm",
  confirmationTemplateId: "template_8i2aiis"
};
const EMAILJS_READY = emailjsConfig.publicKey !== "YOUR_EMAILJS_PUBLIC_KEY" && typeof window.emailjs !== "undefined";
const CONFIRMATION_READY = EMAILJS_READY && emailjsConfig.confirmationTemplateId !== "YOUR_EMAILJS_CONFIRMATION_TEMPLATE_ID";
if (EMAILJS_READY) {
  window.emailjs.init({ publicKey: emailjsConfig.publicKey });
} else {
  console.warn("EmailJS is not configured yet — registration emails to the school won't be sent. See README.md.");
}
if (EMAILJS_READY && !CONFIRMATION_READY){
  console.warn("Confirmation-to-registrant emails aren't configured yet (confirmationTemplateId) — the school still gets notified normally. See README.md.");
}

// ---------------------------------------------------------
// 2. i18n — Armenian (default) / Dutch
// ---------------------------------------------------------
const i18n = {
  hy: {}, // Armenian text already lives in the HTML as the default
  nl: {
    "brand.title": "Levon Shant Zaterdagschool",
    "item.home": "Naar de schoolwebsite",
    "brand.sub": "Hamazkayin-afdeling Mechelen",
    "nav.about": "Onze school",
    "nav.hamazkayin": "Hamazkayin",
    "nav.department": "Onderwijsafdeling",
    "nav.calendar": "Kalender",
    "nav.activities": "Activiteiten",
    "nav.gallery": "Foto's/video's",
    "nav.register": "Inschrijven",
    "nav.contact": "Contact",
    "hero.title": "Welkom bij de Hamazkayin Levon Shant Zaterdagschool",
    "hero.lede": "Op de Hamazkayin Levon Shant Zaterdagschool leren Armeense kinderen en gezinnen de Armeense taal, geschiedenis en cultuur, en nemen ze elke week deel aan culturele en jongerenevenementen in Mechelen.",
    "hero.cta1": "Inschrijven",
    "hero.cta2": "Bekijk activiteiten",
    "hero.factNum1": "1999",
    "hero.fact1": "oprichtingsjaar",
    "hero.factNum2": "Sint-Katelijne-Waver",
    "hero.fact2": "Clemenceaustraat 111",
    "hero.factNum3": "Hamazkayin",
    "hero.fact3": "Armeens onderwijsnetwerk",
    "about.eyebrow": "Onze school",
    "about.title": "Geschiedenis en oprichting",
    "about.p1": "In het schooljaar 1999–2000 werd, op initiatief van de Belgische ARF-partij, de Levon Shant Zaterdagschool opgericht in Mechelen.",
    "about.p2": "De school werd opgericht door Edik Kotanjian en Grigor Voskanian; Voskanian was in die beginjaren ook directeur van de school.",
    "about.p3": "Dankzij hun inzet werd de basis gelegd waarop de school door de jaren heen groeide, uitbreidde en werd wat ze vandaag is: een levendige Armeense gemeenschap in het hart van Mechelen.",
    "about.card1title": "Wat wij aanbieden",
    "about.card1text": "Lessen Armeens (spreek- en schrijftaal), Armeense geschiedenis, zang en dans, en culturele en jongerenevenementen gedurende het hele schooljaar.",
    "about.tlLink": "Bekijk de volledige tijdlijn ↓",
    "hist.eyebrow": "In jaartallen",
    "hist.title": "De geschiedenis van de school, jaar per jaar",
    "hist.lede": "Van de oprichting tot vandaag: de belangrijkste mijlpalen, mensen en verwezenlijkingen die de school hebben gevormd.",
    "hz.eyebrow": "Ons netwerk",
    "hz.title": "Hamazkayin Armeense Educatieve en Culturele Vereniging",
    "hz.p1": "Op 28 mei 1928 richtte een groep van negen Armeense intellectuelen — onder wie schrijver en pedagoog Levon Shant, historicus Nikol Aghbalian, oud-premier Hamo Ohanjanian en regisseur Gaspar Ipekian — in Caïro de \u201CHamazkayin Armeense Educatieve en Culturele Vereniging\u201D op.",
    "hz.p2": "Hamazkayin wilde nieuwe generaties buiten Armenië niet alleen algemene vorming, maar ook een Armeense opvoeding geven, om de nationale identiteit en culturele tradities levend te houden. Vandaag is Hamazkayin een vzw met afdelingen in het Midden-Oosten, Europa, de VS, Canada, Zuid-Amerika en Australië — en de school in Mechelen maakt deel uit van dat netwerk.",
    "hz.cta": "Meer info op hamazkayin.com ↗",
    "dept.eyebrow": "Structuur",
    "dept.title": "Onderwijsafdeling",
    "dept.lede": "De lessen zijn georganiseerd per leeftijdsgroep en vinden elke zaterdagochtend plaats. Neem contact op met de school voor het lerarenteam, het rooster en de feestdagen.",
    "dept.c1t": "Lerarenteam", "dept.c1d": "Maak kennis met de leerkrachten ↓",
    "dept.c2t": "Klassen en groepen", "dept.c2d": "Bekijk de volledige lijst ↓",
    "dept.c3t": "Lesuren", "dept.c3d": "Bekijk het volledige rooster hieronder ↓",
    "dept.c4t": "Kalender", "dept.c4d": "De jaarkalender in één overzicht ↓",
    "staff.eyebrow": "Lerarenteam",
    "staff.title": "Maak kennis met onze leerkrachten",
    "staff.lede": "Ervaren en toegewijde leerkrachten in taal, geschiedenis, kunst en dans.",
    "staff.loading": "Laden…",
    "classes.eyebrow": "Klassen en groepen",
    "classes.title": "Alle vakken in één lijst",
    "classes.lede": "De volledige lijst, per leeftijdsgroep en richting.",
    "cal.eyebrow": "Rooster",
    "cal.title": "Lesrooster en activiteitenkalender",
    "cal.lede": "Bekijk wanneer elke les plaatsvindt, en volg aankomende activiteiten in kalendervorm.",
    "cal.scheduleTitle": "📖 Lesrooster (zaterdag)",
    "cal.loading": "Laden…",
    "cal.legendClass": "Lessen",
    "cal.legendEvent": "Activiteit",
    "yearcal.eyebrow": "Schooljaar",
    "yearcal.title": "De jaarkalender in één overzicht",
    "yearcal.lede": "Vakanties, feestdagen en belangrijke data doorheen het hele schooljaar.",
    "feed.eyebrow": "Laatste nieuws",
    "feed.title": "Culturele en jongerenevenementen & mededelingen",
    "feed.lede": "Dit onderdeel wordt rechtstreeks bijgewerkt door het schoolteam.",
    "feed.all": "Alles", "feed.eventsf": "Evenementen", "feed.newsf": "Mededelingen", "feed.loading": "Laden…",
    "gal.eyebrow": "Spel en kennis",
    "gal.title": "Foto's en video's",
    "gal.lede": "Beelden van lessen en evenementen, gepubliceerd door het schoolteam.",
    "gal.loading": "Laden…",
    "gal.otherPhotos": "Andere foto\u2019s",
    "reg.eyebrow": "INSCHRIJVINGEN",
    "reg.title": "Schrijf u in bij de school",
    "reg.lede": "Vul het formulier in en de schoolverantwoordelijke neemt contact met u op om de inschrijving te bevestigen. Uw gegevens zijn alleen zichtbaar voor de beheerder.",
    "reg.needt": "Wat heb je nodig",
    "reg.need1": "Persoonlijke gegevens (naam, geboortedatum, adres)",
    "reg.need2": "Contactgegevens van de ouders (voor inschrijving van kinderen)",
    "reg.need3": "Gewenste vak(ken)",
    "reg.tabChild": "👶 Inschrijving kind",
    "reg.tabAdult": "🧑 Inschrijving volwassene",
    "reg.submit": "Inschrijving versturen",
    "reg.male": "Man", "reg.female": "Vrouw",
    "reg.courses": "Selecteer de gewenste vak(ken)",
    "reg.consentQ": "Gaat u ermee akkoord dat foto's en video's van schoolactiviteiten en lessen waarop uw kind te zien is, worden geplaatst op de officiële website en sociale media (Facebook e.d.) van de school?",
    "reg.consentQAdult": "Gaat u ermee akkoord dat foto's en video's van schoolactiviteiten waarop u te zien bent, worden geplaatst op de officiële website en sociale media (Facebook e.d.) van de school?",
    "reg.consentYes": "Ja, ik ga akkoord",
    "reg.consentNo": "Nee, ik ga niet akkoord",
    "reg.levelQ": "Wat is uw huidige niveau Armeens?",
    "reg.childN": "Kind",
    "reg.addChild": "➕ Nog een kind toevoegen",
    "reg.removeChild": "✕ Dit kind verwijderen",
    "reg.c.childName": "Voor-, achter- en patroniemnaam van het kind",
    "reg.c.childDob": "Geboortedatum",
    "reg.c.gender": "Geslacht",
    "reg.c.address": "Adres (in Latijnse letters)",
    "reg.c.nationality": "Nationaliteit",
    "reg.c.nativeLang": "Moedertaal",
    "reg.c.email": "E-mailadres",
    "reg.c.mother": "Naam moeder en telefoonnummer",
    "reg.c.father": "Naam vader en telefoonnummer",
    "reg.a.name": "Voor-, achter- en patroniemnaam",
    "reg.a.gender": "Geslacht",
    "reg.a.dob": "Geboortedatum",
    "reg.a.nationality": "Nationaliteit",
    "reg.a.nativeLang": "Moedertaal",
    "reg.a.email": "E-mailadres",
    "reg.a.phone": "Telefoonnummer",
    "reg.a.address": "Adres (in Latijnse letters)",
    "reg.crs.preschool": "Kleuterklas",
    "reg.crs.abc": "Alfabet (beginners)",
    "reg.crs.mayreni": "Moedertaal — taalles",
    "reg.crs.literature": "Literatuur",
    "reg.crs.environment": "Ik en mijn omgeving",
    "reg.crs.homeland": "Vaderlandkunde",
    "reg.crs.history": "Geschiedenis",
    "reg.crs.armForeign": "Armeens voor anderstalige kinderen en volwassenen",
    "reg.crs.folkDance": "Volksdans",
    "reg.crs.tradDance": "Traditionele zang en dans",
    "reg.crs.piano": "Piano",
    "reg.crs.chess": "Schaken",
    "reg.crs.literacy": "Alfabetisering (lezen en schrijven)",
    "reg.crs.armSecond": "Armeens als tweede taal",
    "reg.lvl.beginner": "Beginner — geen voorkennis",
    "reg.lvl.elementary": "Elementair — ik kan lezen en schrijven",
    "reg.lvl.intermediate": "Gemiddeld — ik kan woorden verbinden en eenvoudige zinnen vormen",
    "reg.lvl.advanced": "Gevorderd — ik kan vlot zinnen vormen",
    "reg.lvl.excellent": "Uitstekend — ik kan vloeiend communiceren",
    "contact.eyebrow": "Contactgegevens",
    "contact.title": "Neem contact met ons op",
    "contact.title2": "Contact",
    "contact.addr": "Adres", "contact.email": "E-mail", "contact.phone": "Telefoon",
    "contact.parkingAddr": "Parkeeradres",
    "contact.mapLegend": "A = Parkeerplaats, B = School",
    "contact.navSchool": "Route naar de school",
    "contact.navParking": "Route naar de parkeerplaats",
    "contact.fbGroup": "Facebook-groep van de school ↗",
    "foot.name": "Levon Shant Zaterdagschool",
    "foot.blurb": "Hamazkayin-afdeling Mechelen (België). Armeense taal, geschiedenis en cultuur.",
    "foot.linksTitle": "Snel naar",
    "foot.portal": "👨‍👩‍👧 Toegang voor ouders/leerkrachten",
    "foot.copyright": "Hamazkayin Levon Shant Zaterdagschool",
    "auth.signin": "Personeel aanmelden",
    "auth.signout": "Afmelden",
    "auth.modalTitle": "Personeelsaccount",
    "auth.modalSub": "Voor Admin- en SMM-accounts. Ouders hebben geen account nodig om het inschrijvingsformulier in te vullen.",
    "auth.tabSignin": "Aanmelden",
    "auth.tabSignup": "Registreren als personeel",
    "auth.passwordLabel": "Wachtwoord",
    "auth.submitSignin": "Aanmelden",
    "auth.signupHelper": "Kies uw naam, e-mailadres en wachtwoord. Het account wordt pas actief nadat de beheerder het heeft goedgekeurd en uw rol heeft toegewezen (Admin of SMM).",
    "auth.nameLabel": "Naam",
    "auth.passwordMinLabel": "Wachtwoord (minstens 6 tekens)",
    "auth.submitSignup": "Aanvraag versturen",
    "aria.home": "Startpagina",
    "aria.menu": "Menu",
    "aria.prevMonth": "Vorige maand",
    "aria.nextMonth": "Volgende maand",
    "aria.prevYear": "Vorig schooljaar",
    "aria.nextYear": "Volgend schooljaar",
    "aria.close": "Sluiten",
    "yearcal.imgAlt": "Jaarkalender van het schooljaar"
  },
  en: {
    "brand.title": "Levon Shant Saturday School",
    "item.home": "To the school website",
    "brand.sub": "Hamazkayin Mechelen branch",
    "nav.about": "Our school",
    "nav.hamazkayin": "Hamazkayin",
    "nav.department": "Education department",
    "nav.calendar": "Calendar",
    "nav.activities": "Activities",
    "nav.gallery": "Photos/videos",
    "nav.register": "Register",
    "nav.contact": "Contact",
    "hero.title": "Welcome to the Hamazkayin Levon Shant Saturday School",
    "hero.lede": "At the Hamazkayin Levon Shant Saturday School, Armenian children and families learn the Armenian language, history, and culture, and take part every week in cultural and youth activities in Mechelen.",
    "hero.cta1": "Register",
    "hero.cta2": "See activities",
    "hero.factNum1": "1999",
    "hero.fact1": "founding year",
    "hero.factNum2": "Sint-Katelijne-Waver",
    "hero.fact2": "Clemenceaustraat 111",
    "hero.factNum3": "Hamazkayin",
    "hero.fact3": "Armenian education network",
    "about.eyebrow": "Our school",
    "about.title": "History and founding",
    "about.p1": "In the 1999–2000 school year, on the initiative of the Belgian ARF party, the Levon Shant Saturday School was founded in Mechelen.",
    "about.p2": "The school was founded by Edik Kotanjian and Grigor Voskanian; Voskanian was also director of the school in those early years.",
    "about.p3": "Thanks to their efforts, the foundation was laid on which the school grew, expanded, and became what it is today: a vibrant Armenian community in the heart of Mechelen.",
    "about.card1title": "What we offer",
    "about.card1text": "Armenian language lessons (spoken and written), Armenian history, singing and dance, and cultural and youth activities throughout the school year.",
    "about.tlLink": "See the full timeline ↓",
    "hist.eyebrow": "Year by year",
    "hist.title": "The school's history, year by year",
    "hist.lede": "From founding to today: the key milestones, people, and achievements that shaped the school.",
    "hz.eyebrow": "Our network",
    "hz.title": "Hamazkayin Armenian Educational and Cultural Society",
    "hz.p1": "On May 28, 1928, a group of nine Armenian intellectuals — including writer and educator Levon Shant, historian Nikol Aghbalian, former prime minister Hamo Ohanjanian, and director Gaspar Ipekian — founded the \u201CHamazkayin Armenian Educational and Cultural Society\u201D in Cairo.",
    "hz.p2": "Hamazkayin wanted to give new generations outside Armenia not just a general education, but an Armenian upbringing as well, to keep national identity and cultural traditions alive. Today Hamazkayin is a non-profit with branches across the Middle East, Europe, the US, Canada, South America, and Australia — and the school in Mechelen is part of that network.",
    "hz.cta": "More at hamazkayin.com ↗",
    "dept.eyebrow": "Structure",
    "dept.title": "Education department",
    "dept.lede": "Classes are organized by age group and take place every Saturday morning. Contact the school for the teaching staff, schedule, and holidays.",
    "dept.c1t": "Teaching staff", "dept.c1d": "Meet the teachers ↓",
    "dept.c2t": "Classes and groups", "dept.c2d": "See the full list ↓",
    "dept.c3t": "Class hours", "dept.c3d": "See the full schedule below ↓",
    "dept.c4t": "Calendar", "dept.c4d": "The school year calendar at a glance ↓",
    "staff.eyebrow": "Teaching staff",
    "staff.title": "Meet our teachers",
    "staff.lede": "Experienced and dedicated teachers in language, history, art, and dance.",
    "staff.loading": "Loading…",
    "classes.eyebrow": "Classes and groups",
    "classes.title": "Every class in one list",
    "classes.lede": "The full list, by age group and subject.",
    "cal.eyebrow": "Schedule",
    "cal.title": "Class schedule and activities calendar",
    "cal.lede": "See when each class takes place, and follow upcoming activities in calendar form.",
    "cal.scheduleTitle": "📖 Class schedule (Saturday)",
    "cal.loading": "Loading…",
    "cal.legendClass": "Classes",
    "cal.legendEvent": "Activity",
    "yearcal.eyebrow": "School year",
    "yearcal.title": "The school year calendar at a glance",
    "yearcal.lede": "Holidays, celebrations, and important dates throughout the school year.",
    "feed.eyebrow": "Latest news",
    "feed.title": "Cultural and youth activities & announcements",
    "feed.lede": "This section is updated directly by the school team.",
    "feed.all": "All", "feed.eventsf": "Activities", "feed.newsf": "Announcements", "feed.loading": "Loading…",
    "gal.eyebrow": "Play and knowledge",
    "gal.title": "Photos and videos",
    "gal.lede": "Images from classes and activities, published by the school team.",
    "gal.loading": "Loading…",
    "gal.otherPhotos": "Other photos",
    "reg.eyebrow": "REGISTRATION",
    "reg.title": "Register with the school",
    "reg.lede": "Fill in the form and the school coordinator will contact you to confirm the registration. Your details are only visible to the administrator.",
    "reg.needt": "What you'll need",
    "reg.need1": "Personal details (name, date of birth, address)",
    "reg.need2": "Parents' contact details (for registering children)",
    "reg.need3": "Preferred class(es)",
    "reg.tabChild": "👶 Child registration",
    "reg.tabAdult": "🧑 Adult registration",
    "reg.submit": "Submit registration",
    "reg.male": "Male", "reg.female": "Female",
    "reg.courses": "Select the preferred class(es)",
    "reg.consentQ": "Do you agree that photos and videos from school activities and classes featuring your child may be posted on the school's official website and social media (Facebook, etc.)?",
    "reg.consentQAdult": "Do you agree that photos and videos from school activities featuring you may be posted on the school's official website and social media (Facebook, etc.)?",
    "reg.consentYes": "Yes, I agree",
    "reg.consentNo": "No, I do not agree",
    "reg.levelQ": "What is your current level of Armenian?",
    "reg.childN": "Child",
    "reg.addChild": "➕ Add another child",
    "reg.removeChild": "✕ Remove this child",
    "reg.c.childName": "Child's full name (first, last, patronymic)",
    "reg.c.childDob": "Date of birth",
    "reg.c.gender": "Gender",
    "reg.c.address": "Address (in Latin letters)",
    "reg.c.nationality": "Nationality",
    "reg.c.nativeLang": "Native language",
    "reg.c.email": "Email address",
    "reg.c.mother": "Mother's name and phone number",
    "reg.c.father": "Father's name and phone number",
    "reg.a.name": "Full name (first, last, patronymic)",
    "reg.a.gender": "Gender",
    "reg.a.dob": "Date of birth",
    "reg.a.nationality": "Nationality",
    "reg.a.nativeLang": "Native language",
    "reg.a.email": "Email address",
    "reg.a.phone": "Phone number",
    "reg.a.address": "Address (in Latin letters)",
    "reg.crs.preschool": "Preschool group",
    "reg.crs.abc": "Alphabet (beginners)",
    "reg.crs.mayreni": "Native language class",
    "reg.crs.literature": "Literature",
    "reg.crs.environment": "Me and my surroundings",
    "reg.crs.homeland": "Homeland studies",
    "reg.crs.history": "History",
    "reg.crs.armForeign": "Armenian for non-Armenian-speaking children and adults",
    "reg.crs.folkDance": "Folk dance",
    "reg.crs.tradDance": "Traditional song and dance",
    "reg.crs.piano": "Piano",
    "reg.crs.chess": "Chess",
    "reg.crs.literacy": "Literacy (reading and writing)",
    "reg.crs.armSecond": "Armenian as a second language",
    "reg.lvl.beginner": "Beginner — no prior knowledge",
    "reg.lvl.elementary": "Elementary — I can read and write",
    "reg.lvl.intermediate": "Intermediate — I can connect words and form simple sentences",
    "reg.lvl.advanced": "Advanced — I can form sentences fluently",
    "reg.lvl.excellent": "Excellent — I can communicate fluently",
    "contact.eyebrow": "Contact details",
    "contact.title": "Get in touch",
    "contact.title2": "Contact",
    "contact.addr": "Address", "contact.email": "Email", "contact.phone": "Phone",
    "contact.parkingAddr": "Parking address",
    "contact.mapLegend": "A = Parking, B = School",
    "contact.navSchool": "Directions to the school",
    "contact.navParking": "Directions to parking",
    "contact.fbGroup": "School's Facebook group ↗",
    "foot.name": "Levon Shant Saturday School",
    "foot.blurb": "Hamazkayin Mechelen branch (Belgium). Armenian language, history, and culture.",
    "foot.linksTitle": "Quick links",
    "foot.portal": "👨‍👩‍👧 Parent/teacher login",
    "foot.copyright": "Hamazkayin Levon Shant Saturday School",
    "auth.signin": "Staff sign in",
    "auth.signout": "Sign out",
    "auth.modalTitle": "Staff account",
    "auth.modalSub": "For Admin and SMM accounts. Parents don't need an account to fill in the registration form.",
    "auth.tabSignin": "Sign in",
    "auth.tabSignup": "Register as staff",
    "auth.passwordLabel": "Password",
    "auth.submitSignin": "Sign in",
    "auth.signupHelper": "Choose your name, email, and password. The account will only become active once the administrator has approved it and assigned your role (Admin or SMM).",
    "auth.nameLabel": "Full name",
    "auth.passwordMinLabel": "Password (at least 6 characters)",
    "auth.submitSignup": "Submit request",
    "aria.home": "Home page",
    "aria.menu": "Menu",
    "aria.prevMonth": "Previous month",
    "aria.nextMonth": "Next month",
    "aria.prevYear": "Previous school year",
    "aria.nextYear": "Next school year",
    "aria.close": "Close",
    "yearcal.imgAlt": "School year calendar"
  }
};
let currentLang = "hy";
const SUPPORTED_LANGS = ["hy", "nl", "en"];

let contentOverrides = {}; // filled from site_content, keyed by field key: {hy, nl, en}

// ---------------------------------------------------------
// School history timeline — bilingual, rendered into #historyTimeline
// ---------------------------------------------------------
const TIMELINE = [
  { year:"1999–2000",
    hy:{ title:"Դպրոցի հիմնադրում", body:"Բելգիայի ՀՅԴ կուսակցության որոշմամբ Մեխելենում հիմնադրվեց Լևոն Շանթի անվան դպրոցը՝ Էդիկ Քոթանջյանի և Գրիգոր Ոսկանյանի ջանքերով։ Ոսկանյանը դարձավ նաև դպրոցի առաջին տնօրենը։" },
    nl:{ title:"Oprichting van de school", body:"Op initiatief van de Belgische ARF-partij werd de Levon Shant-school opgericht in Mechelen door Edik Kotanjian en Grigor Voskanian; Voskanian werd meteen ook de eerste directeur." },
    en:{ title:"Founding of the school", body:"On the initiative of the Belgian ARF party, the Levon Shant school was founded in Mechelen by Edik Kotanjian and Grigor Voskanian; Voskanian also became the school's first director." } },
  { year:"2000",
    hy:{ title:"Առաջին ուսուցիչները", body:"Արուսյակ Մովսիսյանը մի քանի ամիս դասավանդեց, ապա տեղափոխվեց Անտվերպենի դպրոց. նրա հետ դասավանդում էր նաև Զարինե Մեջլումյանը՝ դպրոցի առաջին ուսուցիչները։" },
    nl:{ title:"De eerste leerkrachten", body:"Arusyak Movsisyan gaf enkele maanden les voor ze naar de school in Antwerpen verhuisde; samen met Zarine Mejlumyan waren zij de eerste leerkrachten van de school." },
    en:{ title:"The first teachers", body:"Arusyak Movsisyan taught for a few months before moving to the school in Antwerp; together with Zarine Mejlumyan, they were the school's first teachers." } },
  { year:"2006",
    hy:{ title:"Շուշանիկ Մովսիսյանի գալուստը", body:"Հայաստանից ժամանած վաստակավոր մանկավարժ Շուշանիկ Մովսիսյանը միացավ դպրոցին, և նրա գործունեությունը դարձավ բեկումնային դպրոցի կյանքում։" },
    nl:{ title:"Shushanik Movsisyan sluit aan", body:"De ervaren pedagoge Shushanik Movsisyan kwam uit Armenië naar de school — een keerpunt in het bestaan van de school." },
    en:{ title:"Shushanik Movsisyan joins", body:"The experienced educator Shushanik Movsisyan arrived from Armenia to join the school — a turning point in the school's history." } },
  { year:"2009",
    hy:{ title:"Դպրոցը միանում է Համազգայինին", body:"Համազգային Հայ Կրթական և Մշակութային Միությունը վերամիավորվեց Արմեն Արսլանյանի նախագահությամբ, և դպրոցը փոխանցվեց Համազգայինին՝ մշակույթի ու կրթության հարցերով պատասխանատու Սամվել Սարկիսյանի գլխավորությամբ։" },
    nl:{ title:"De school wordt deel van Hamazkayin", body:"Hamazkayin hereenigde zich onder voorzitter Armen Arslanian, en de school werd overgedragen aan Hamazkayin, onder leiding van Samvel Sarkisian voor onderwijs en cultuur." },
    en:{ title:"The school joins Hamazkayin", body:"Hamazkayin reunified under chairman Armen Arslanian, and the school was transferred to Hamazkayin, led by Samvel Sarkisian for education and culture." } },
  { year:"2009–2011",
    hy:{ title:"Տնօրեն՝ Հասմիկ Յագմուրյան", body:"Այս տարիներին դպրոցի տնօրենի պաշտոնը ստանձնեց Հասմիկ Յագմուրյանը։" },
    nl:{ title:"Directeur Hasmik Yagmuryan", body:"In deze jaren was Hasmik Yagmuryan directeur van de school." },
    en:{ title:"Director Hasmik Yagmuryan", body:"In these years, Hasmik Yagmuryan served as director of the school." } },
  { year:"2010",
    hy:{ title:"«Հայ ասպետ» և այց Արցախ", body:"Դպրոցի սաները մասնակցեցին «Հայ ասպետ» հեռուստախաղին և այցելեցին Արցախ՝ ծանոթանալով նրա մշակույթին։" },
    nl:{ title:"'Hay Aspet' en een reis naar Artsach", body:"Leerlingen namen deel aan het tv-programma 'Hay Aspet' en reisden naar Artsach om er kennis te maken met de cultuur." },
    en:{ title:"'Hay Aspet' and a trip to Artsakh", body:"Students took part in the TV show 'Hay Aspet' and traveled to Artsakh to experience its culture firsthand." } },
  { year:"2011",
    hy:{ title:"Լիանա Մելքոնյանը՝ կազմակերպչական պատասխանատու", body:"Լիանա Մելքոնյանը նշանակվեց դպրոցի կազմակերպչական հարցերով պատասխանատու՝ պաշտոն, որը ստանձնեց մինչ օրս։" },
    nl:{ title:"Liana Melkonian wordt verantwoordelijk", body:"Liana Melkonian werd verantwoordelijk voor de organisatie van de school — een rol die ze sindsdien behoudt." },
    en:{ title:"Liana Melkonian becomes responsible", body:"Liana Melkonian was appointed responsible for the school's organizational matters — a role she has held ever since." } },
  { year:"2014",
    hy:{ title:"Բացվում է նախադպրոցական խումբը", body:"Բացվեց նախադպրոցական խումբը՝ իր տեսակով առաջինը Բելգիայում։" },
    nl:{ title:"De kleuterklas gaat open", body:"De kleuterklas opende — de eerste in zijn soort in België." },
    en:{ title:"The preschool group opens", body:"The preschool group opened — the first of its kind in Belgium." } },
  { year:"2024",
    hy:{ title:"Լիանա Մելքոնյանը՝ դպրոցի տնօրեն", body:"Կազմակերպչական պատասխանատվության կողքին, Լիանա Մելքոնյանը ստանձնեց նաև դպրոցի տնօրենի պաշտոնը։" },
    nl:{ title:"Liana Melkonian wordt directeur", body:"Naast haar organisatorische rol werd Liana Melkonian ook directeur van de school." },
    en:{ title:"Liana Melkonian becomes director", body:"Alongside her organizational role, Liana Melkonian also took on the position of school director." } },
  { year:"Այսօր / Vandaag / Today",
    hy:{ title:"Այսօր", body:"Դպրոցում գործում են նկարչության, ասեղնագործության և դաշնամուրի խմբակներ, պարի խմբակները տարիների աշխատանքով վերածվել են պրոֆեսիոնալ պարախմբերի, և կանոնավոր կազմակերպվում են բարեգործական միջոցառումներ ու ծրագրեր։" },
    nl:{ title:"Vandaag", body:"De school heeft clubs voor tekenen, borduren en piano; de dansgroepen zijn na jaren werk uitgegroeid tot professionele ensembles, en er worden regelmatig liefdadigheidsevenementen georganiseerd." },
    en:{ title:"Today", body:"The school runs clubs for drawing, embroidery, and piano; the dance groups have grown, after years of work, into professional ensembles, and charitable events and programs are held regularly." } }
];

function renderTimeline(lang){
  const el = document.getElementById("historyTimeline");
  if (!el) return;
  el.innerHTML = TIMELINE.map(item=>{
    const t = item[lang] || item.hy;
    return `<div class="hist-item">
      <span class="hist-dot" aria-hidden="true"></span>
      <span class="hist-year">${item.year}</span>
      <h3>${escapeHtml(t.title)}</h3>
      <p>${escapeHtml(t.body)}</p>
    </div>`;
  }).join("");
}

const DEFAULT_CLASSES = {
  hy: [
    "Նախադպրոցական խումբ","Այբբենարանի դասարան","Մայրենի 1-ին դասարան","Մայրենի 2-րդ դասարան",
    "Մայրենի 3-րդ դասարան","Մայրենի 4-րդ դասարան","Գրականության դասարան","Ես և շրջակա աշխարհը",
    "Հայրենագիտության դասարան","Պատմության դասարան","Օտարախոս երեխաների և մեծահասակների հայերենի դասարան",
    "Ավանդական երգ ու պարի խումբ","Ժողովրդական պարի խումբ","Դաշնամուրի անհատական դասեր","Շախմատի խմբակ"
  ].join("\n"),
  nl: [
    "Kleutergroep","Alfabetklas","Moedertaal 1","Moedertaal 2","Moedertaal 3","Moedertaal 4",
    "Literatuurklas","Ik en de wereld om mij heen","Vaderlandkunde","Geschiedenis",
    "Armeens voor anderstalige kinderen en volwassenen","Traditionele zang- en dansgroep",
    "Volksdansgroep","Individuele pianolessen","Schaakclub"
  ].join("\n"),
  en: [
    "Preschool group","Alphabet class","Native language 1","Native language 2",
    "Native language 3","Native language 4","Literature class","Me and my surroundings",
    "Homeland studies class","History class","Armenian for non-Armenian-speaking children and adults",
    "Traditional song and dance group","Folk dance group","Individual piano lessons","Chess club"
  ].join("\n")
};

function renderClassesList(lang){
  const el = document.getElementById("classesList");
  if (!el) return;
  const override = contentOverrides["classes.list"];
  const text = (override && override[lang]) || DEFAULT_CLASSES[lang] || DEFAULT_CLASSES.hy;
  const items = text.split("\n").map(s=>s.trim()).filter(Boolean);
  el.innerHTML = items.map(i=>`<li>${escapeHtml(i)}</li>`).join("");
}

function applyLang(lang){
  currentLang = lang;
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach(el=>{
    const key = el.getAttribute("data-i18n");
    const override = contentOverrides[key];
    if (override && override[lang]) { el.textContent = override[lang]; return; }
    if (lang === "hy") {
      if (el.dataset.orig) el.textContent = el.dataset.orig;
      return;
    }
    if (i18n[lang] && i18n[lang][key]) el.textContent = i18n[lang][key];
  });
  document.querySelectorAll("[data-i18n-aria]").forEach(el=>{
    const key = el.getAttribute("data-i18n-aria");
    if (lang === "hy") { if (el.dataset.origAria) el.setAttribute("aria-label", el.dataset.origAria); return; }
    if (i18n[lang] && i18n[lang][key]) el.setAttribute("aria-label", i18n[lang][key]);
  });
  document.querySelectorAll("[data-i18n-alt]").forEach(el=>{
    const key = el.getAttribute("data-i18n-alt");
    if (lang === "hy") { if (el.dataset.origAlt) el.setAttribute("alt", el.dataset.origAlt); return; }
    if (i18n[lang] && i18n[lang][key]) el.setAttribute("alt", i18n[lang][key]);
  });
  document.querySelectorAll(".lang-toggle button").forEach(b=>{
    b.classList.toggle("active", b.dataset.lang === lang);
  });
  const toggleEl = document.getElementById("langToggle");
  if (toggleEl){
    const idx = SUPPORTED_LANGS.indexOf(lang);
    toggleEl.style.setProperty("--lang-idx", idx >= 0 ? idx : 0);
  }
  renderTimeline(lang);
  renderClassesList(lang);
  renderCalendar();
  loadSchedule();
  loadYearCalDisplay();
  loadStaff();
  loadFeed();
  loadGallery();
  loadAlbums();
  loadCustomSections();
  updateHistoryToggleLabel();
  renderRegistrationCourseCheckboxes(lang);
}
document.querySelectorAll("[data-i18n]").forEach(el=> el.dataset.orig = el.textContent);
document.querySelectorAll("[data-i18n-aria]").forEach(el=> el.dataset.origAria = el.getAttribute("aria-label"));
document.querySelectorAll("[data-i18n-alt]").forEach(el=> el.dataset.origAlt = el.getAttribute("alt"));
document.querySelectorAll(".lang-toggle button").forEach(btn=>{
  btn.addEventListener("click", ()=> applyLang(btn.dataset.lang));
});

// History timeline show/hide toggle (bilingual label)
const HISTORY_TOGGLE_LABEL = {
  hy: { closed:"Տեսնել ամբողջ ժամանակագրությունը ↓", open:"Թաքցնել ժամանակագրությունը ↑" },
  nl: { closed:"Bekijk de volledige tijdlijn ↓", open:"Verberg de tijdlijn ↑" },
  en: { closed:"See the full timeline ↓", open:"Hide the timeline ↑" }
};
let historyOpen = false;
function updateHistoryToggleLabel(){
  const btn = document.getElementById("historyToggle");
  if (!btn) return;
  const set = HISTORY_TOGGLE_LABEL[currentLang] || HISTORY_TOGGLE_LABEL.hy;
  btn.textContent = historyOpen ? set.open : set.closed;
  btn.setAttribute("aria-expanded", String(historyOpen));
}
document.getElementById("historyToggle")?.addEventListener("click", ()=>{
  historyOpen = !historyOpen;
  document.getElementById("history").style.display = historyOpen ? "" : "none";
  updateHistoryToggleLabel();
  if (historyOpen) document.getElementById("history").scrollIntoView({ behavior:"smooth", block:"start" });
});

// mobile nav toggle
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
menuToggle?.addEventListener("click", ()=>{
  const open = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", open);
});
document.getElementById("mainNav")?.addEventListener("click", (e)=>{ if (e.target.closest("a")) mainNav?.classList.remove("open"); });

const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ---------------------------------------------------------
// Demo data (shown when Supabase isn't configured yet)
// ---------------------------------------------------------
const demoPosts = [
  { id:"d1", type:"event", title:"2025–2026 ուսումնական տարվա բացում", title_nl:"Opening van het schooljaar 2025–2026", title_en:"Opening of the 2025–2026 school year",
    body:"Հրավիրում ենք բոլոր ընտանիքներին դպրոցի բացման արարողությանը։", body_nl:"We nodigen alle gezinnen uit voor de openingsceremonie van de school.", body_en:"We invite all families to the school's opening ceremony.",
    date:"2025-09-06", media_type:"image", media_url:"https://images.squarespace-cdn.com/content/v1/6990ce3dc5ac547efa5211aa/1771097689632-5S0MPFQDE2YO0RWDIIF4/Schermafbeelding+2025-10-19+112541.png", author_name:"Դպրոց" },
  { id:"d2", type:"news", title:"Գրանցումները բացվեցին", title_nl:"De inschrijvingen zijn geopend", title_en:"Registration is now open",
    body:"2025–2026 ուսումնական տարվա գրանցումներն այժմ բաց են բոլոր տարիքային խմբերի համար։", body_nl:"De inschrijvingen voor het schooljaar 2025–2026 zijn nu open voor alle leeftijdsgroepen.", body_en:"Registration for the 2025–2026 school year is now open for all age groups.",
    date:"2025-08-20", media_type:null, media_url:null, author_name:"Դպրոց" }
];

// ---------------------------------------------------------
// 4. Posts: read (public); publishing/deleting happens in the admin area
// ---------------------------------------------------------
async function fetchPosts(){
  if (!SUPABASE_READY) return demoPosts;
  const { data, error } = await supabase.from("posts").select("*").order("created_at", { ascending:false });
  if (error){ console.warn(error.message); return []; }
  return data || [];
}

function postTitle(p, lang){
  const key = lang === "nl" ? "title_nl" : lang === "en" ? "title_en" : "title";
  return p[key] || p.title || p.title_nl || p.title_en || "";
}
function postBody(p, lang){
  const key = lang === "nl" ? "body_nl" : lang === "en" ? "body_en" : "body";
  return p[key] || p.body || p.body_nl || p.body_en || "";
}

function postCardHTML(p){
  const kindLabel = pickLang({
    hy: p.type === "event" ? "Միջոցառում" : p.type === "gallery" ? "Պատկեր" : "Հայտարարություն",
    nl: p.type === "event" ? "Activiteit" : p.type === "gallery" ? "Foto" : "Mededeling",
    en: p.type === "event" ? "Activity" : p.type === "gallery" ? "Photo" : "Announcement"
  });
  const title = postTitle(p, currentLang);
  const body = postBody(p, currentLang);
  let media = "";
  if (p.media_type === "video") media = `<video src="${p.media_url}" controls></video>`;
  else if (p.media_type === "youtube") {
    const idm = p.media_url.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]+)/);
    const vid = idm ? idm[1] : "";
    media = `<iframe width="100%" height="100%" src="https://www.youtube.com/embed/${vid}" frameborder="0" allowfullscreen></iframe>`;
  } else if (p.media_url) media = `<img src="${p.media_url}" alt="${title}">`;
  else media = `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:var(--ink-soft);font-size:.85rem;">${pickLang({hy:"Առանց պատկերի", nl:"Geen afbeelding", en:"No image"})}</div>`;

  return `<article class="post-card" data-post-id="${p.id}" tabindex="0" role="button" aria-label="${escapeHtml(title)}">
    <div class="post-media">${media}<span class="kind">${kindLabel}</span></div>
    <div class="post-body">
      <span class="post-date">${p.date || ""}</span>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(body)}</p>
      ${p.requires_registration ? `<span class="status-pill" style="align-self:flex-start;">📝 ${pickLang({hy:"Պահանջվում է գրանցում", nl:"Inschrijving vereist", en:"Registration required"})}</span>` : ""}
      ${ticketLink(p) ? `<span class="status-pill" style="align-self:flex-start;">🎟️ ${pickLang({hy:"Տոմսերը վաճառքում են", nl:"Tickets te koop", en:"Tickets on sale"})}</span>` : ""}
      <div class="post-foot" style="justify-content:space-between;">${shareButtonHTML(title)}<span class="post-more">${pickLang({hy:"Ավելին ↗", nl:"Meer info ↗", en:"More info ↗"})}</span></div>
    </div>
  </article>`;
}
function escapeHtml(s){ return (s||"").replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function pickLang(dict){ return dict[currentLang] || dict.hy; }

// ---------------------------------------------------------
// Post/event detail modal — clicking a card opens the full
// title, date, image/video, and description.
// ---------------------------------------------------------
let allKnownPosts = []; // combined feed + gallery cache, used to look up detail by id

async function fetchEventRegistrationCount(postId){
  if (!SUPABASE_READY) return 0;
  try{
    const { data, error } = await supabase.rpc("get_event_registration_count", { p_post_id: postId });
    if (error) throw error;
    return data || 0;
  }catch(err){
    console.warn("Could not check event registration count:", err.message);
    return 0;
  }
}

async function openPostDetail(post){
  const backdrop = document.getElementById("postDetailBackdrop");
  const body = document.getElementById("postDetailBody");
  if (!backdrop || !body || !post) return;
  const title = postTitle(post, currentLang);
  const desc = postBody(post, currentLang);
  let media = "";
  if (post.media_type === "video") media = `<video src="${post.media_url}" controls style="width:100%; border-radius:12px;"></video>`;
  else if (post.media_type === "youtube") {
    const idm = post.media_url.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]+)/);
    const vid = idm ? idm[1] : "";
    media = `<div style="aspect-ratio:16/9;"><iframe width="100%" height="100%" src="https://www.youtube.com/embed/${vid}" frameborder="0" allowfullscreen style="border-radius:12px;"></iframe></div>`;
  } else if (post.media_url) media = `<img src="${post.media_url}" alt="${escapeHtml(title)}" style="width:100%; border-radius:12px; display:block;">`;

  let regBlock = "";
  if (post.requires_registration){
    const limit = post.registration_limit || null;
    const count = limit ? await fetchEventRegistrationCount(post.id) : 0;
    const isFull = limit && count >= limit;
    const spotsLeft = limit ? Math.max(0, limit - count) : null;

    if (isFull){
      regBlock = `
        <div class="event-reg-box" style="margin-top:22px; padding:18px; background:var(--paper-dim); border:1.5px solid var(--pomegranate); border-radius:14px;">
          <h3 style="margin:0 0 6px; color:var(--pomegranate);">${pickLang({hy:"Տեղերը լրացել են", nl:"Volzet", en:"Registration full"})}</h3>
          <p class="helper" style="margin:0;">${pickLang({hy:"Ցավոք, այս միջոցառման տեղերը սպառվել են։", nl:"Helaas, alle plaatsen voor dit evenement zijn volzet.", en:"Sorry, all spots for this event have been taken."})}</p>
        </div>`;
    } else {
      regBlock = `
        <div class="event-reg-box" style="margin-top:22px; padding:18px; background:var(--paper-dim); border:1.5px solid var(--line); border-radius:14px;">
          <h3 style="margin:0 0 6px;">${pickLang({hy:"📝 Գրանցվել այս միջոցառման համար", nl:"📝 Inschrijven voor dit evenement", en:"📝 Register for this event"})}</h3>
          <p class="helper" style="margin-bottom:14px;">${limit
            ? pickLang({hy:`Մնացել է ${spotsLeft} տեղ ${limit}-ից։`, nl:`Nog ${spotsLeft} van ${limit} plaatsen beschikbaar.`, en:`${spotsLeft} of ${limit} spots left.`})
            : pickLang({hy:"Օգնեք մեզ իմանալ, թե քանի հոգի է մասնակցելու։", nl:"Help ons weten hoeveel mensen deelnemen.", en:"Help us know how many people are attending."})}</p>
          <form id="eventRegForm" data-post-id="${post.id}" data-limit="${limit||""}">
            <div class="field" style="margin-bottom:10px;"><input id="er_name" placeholder="${pickLang({hy:"Անուն, ազգանուն", nl:"Volledige naam", en:"Full name"})}" required></div>
            <div class="field" style="margin-bottom:10px;"><input id="er_phone" type="tel" placeholder="${pickLang({hy:"Հեռախոս", nl:"Telefoon", en:"Phone"})}"></div>
            <div class="field" style="margin-bottom:10px;"><input id="er_address" placeholder="${pickLang({hy:"Հասցե", nl:"Adres", en:"Address"})}"></div>
            <div class="field" style="margin-bottom:14px;"><input id="er_email" type="email" placeholder="${pickLang({hy:"Էլ. հասցե", nl:"E-mailadres", en:"Email address"})}"></div>
            <button class="btn apricot" type="submit" style="width:100%; justify-content:center;">${pickLang({hy:"Գրանցվել", nl:"Inschrijven", en:"Register"})}</button>
            <div class="form-msg" id="eventRegMsg"></div>
          </form>
        </div>`;
    }
  }

  body.innerHTML = `
    ${media}
    <div style="padding-top:18px;">
      <span class="post-date">${post.date || ""}</span>
      <h2 style="margin:6px 0 12px;">${escapeHtml(title)}</h2>
      <p style="color:var(--ink-soft); line-height:1.7; white-space:pre-line;">${escapeHtml(desc)}</p>
      <div class="item-actions">
        ${ticketLink(post) ? `<a class="btn apricot ticket-btn" href="${escapeHtml(ticketLink(post))}" target="_blank" rel="noopener">🎟️ ${pickLang({hy:"Գնել տոմս", nl:"Koop tickets", en:"Buy tickets"})}</a>` : ""}
        ${shareButtonHTML(title)}
      </div>
      ${ticketLink(post) ? `<p class="helper" style="margin:8px 0 0;">${pickLang({hy:"Տոմսերը վաճառվում են այստեղ՝", nl:"De tickets worden verkocht op", en:"Tickets are sold on"})} ${escapeHtml(new URL(ticketLink(post)).hostname.replace(/^www\./, ""))}</p>` : ""}
      ${regBlock}
    </div>`;
  body.querySelector("[data-share]")?.addEventListener("click", ()=>sharePost(post));
  backdrop.classList.add("open");
  backdrop.querySelector(".modal").scrollTop = 0;
  setAddress(linkKeyFor(post), post.id);

  document.getElementById("eventRegForm")?.addEventListener("submit", async (e)=>{
    e.preventDefault();
    const msg = document.getElementById("eventRegMsg");
    msg.className = "form-msg"; msg.textContent = "";
    if (!SUPABASE_READY){
      msg.textContent = pickLang({hy:"Կայքը դեռ միացված չէ տվյալների բազային։", nl:"De site is nog niet verbonden met de database.", en:"The site isn't connected to the database yet."});
      msg.classList.add("show","err"); return;
    }
    const postId = e.target.dataset.postId;
    const limit = e.target.dataset.limit ? parseInt(e.target.dataset.limit, 10) : null;
    try{
      // Last-moment capacity re-check to reduce (not fully eliminate) the chance
      // of overbooking if the limit filled up while this form was open.
      if (limit){
        const currentCount = await fetchEventRegistrationCount(postId);
        if (currentCount >= limit){
          msg.textContent = pickLang({hy:"Ցավոք, տեղերը հենց նոր լրացան։", nl:"Helaas, de plaatsen zijn zojuist volzet geraakt.", en:"Sorry, the spots just filled up."});
          msg.classList.add("show","err"); return;
        }
      }
      const { error } = await supabase.from("event_registrations").insert({
        post_id: postId,
        full_name: document.getElementById("er_name").value.trim(),
        phone: document.getElementById("er_phone").value.trim() || null,
        address: document.getElementById("er_address").value.trim() || null,
        email: document.getElementById("er_email").value.trim() || null
      });
      if (error) throw error;
      msg.textContent = pickLang({hy:"Գրանցվեցիք ✔ Կտեսնվենք միջոցառմանը։", nl:"U bent ingeschreven ✔ Tot ziens op het evenement.", en:"You're registered ✔ See you at the event."});
      msg.classList.add("show","ok");
      e.target.reset();
    }catch(err){
      const full = /registration limit reached/i.test(err.message || "");
      msg.textContent = full
        ? pickLang({hy:"Ցավոք, տեղերը հենց նոր լրացան։", nl:"Helaas, de plaatsen zijn zojuist volzet geraakt.", en:"Sorry, the spots just filled up."})
        : pickLang({hy:"Սխալ", nl:"Fout", en:"Error"}) + ": " + err.message;
      msg.classList.add("show","err");
    }
  });
}

document.getElementById("closePostDetail")?.addEventListener("click", closeItem);
document.getElementById("postDetailBackdrop")?.addEventListener("click", (e)=>{
  if (e.target.id === "postDetailBackdrop" && !inItemView()) closeItem();
});

function wireCardClicks(container){
  if (!container) return;
  container.querySelectorAll(".post-card").forEach(card=>{
    const open = ()=>{
      const post = allKnownPosts.find(p=>String(p.id) === card.dataset.postId);
      if (post) openPostDetail(post);
    };
    card.addEventListener("click", (e)=>{
      if (!e.target.closest("[data-share]")) return open();
      const post = allKnownPosts.find(p=>String(p.id) === card.dataset.postId);
      if (post) sharePost(post);
    });
    card.addEventListener("keydown", (e)=>{ if (e.target === card && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); open(); } });
  });
}

// ---------------------------------------------------------
// 3c. Links and sharing. Every event, announcement and album has its own address:
//       ?event=<id>   ?post=<id>   ?album=<id>   (+ &lang=nl / &lang=en)
//     Opening one shows that item straight away; the browser's Back button closes it.
// ---------------------------------------------------------
const SITE_URL = "https://levonshantschool.be/";
const LINK_KEYS = ["event", "post", "album"];
const linkKeyFor = (post)=> post.type === "event" ? "event" : "post";

function itemLink(key, id){
  const here = /^https?:$/.test(location.protocol) ? location.origin + location.pathname.replace(/index\.html$/, "") : SITE_URL;
  const u = new URL(here);
  u.searchParams.set(key, id);
  if (currentLang !== "hy") u.searchParams.set("lang", currentLang);
  return u.href;
}
function currentLinkItem(){
  const q = new URLSearchParams(location.search);
  const key = LINK_KEYS.find(k=>q.get(k));
  return key ? { key, id:q.get(key) } : null;
}
// Puts the opened item in the address bar (or takes it out again)
function setAddress(key, id){
  try{
    const now = currentLinkItem();
    if (key && now?.key === key && now.id === String(id)) return; // opened from this very link
    const u = new URL(location.href);
    LINK_KEYS.forEach(k=>u.searchParams.delete(k));
    if (key){
      u.searchParams.set(key, id);
      if (u.href !== location.href) history.pushState({ item:true }, "", u.href);
    } else if (currentLinkItem()){
      if (history.state?.item) history.back(); else history.replaceState(null, "", u.href);
    }
  }catch(err){ /* previews without a real address: the pop-up still works */ }
}
function hideItemWindows(){
  document.getElementById("postDetailBackdrop")?.classList.remove("open");
  document.getElementById("albumLightbox")?.classList.remove("open");
  // also stops a video that is still playing
  ["postDetailBody", "lightboxMedia"].forEach(id=> document.getElementById(id)?.querySelectorAll("video, iframe").forEach(m=>m.remove()));
  closeShare();
}
const pageTitle = document.title;
// Opened from a shared link: the item fills the screen, without the homepage around it
const inItemView = ()=> document.documentElement.classList.contains("item-view");
function leaveItemView(){
  document.documentElement.classList.remove("item-view");
  document.title = pageTitle;
}
function closeItem(){ hideItemWindows(); leaveItemView(); setAddress(null); }
document.getElementById("itemBarHome")?.addEventListener("click", (e)=>{ e.preventDefault(); closeItem(); });

async function openFromAddress(){
  const link = currentLinkItem();
  if (!link){ hideItemWindows(); leaveItemView(); return; }
  if (link.key === "album"){
    let album = albumsCache.find(a=>String(a.id) === link.id);
    if (!album) album = (await fetchAlbums()).find(a=>String(a.id) === link.id);
    if (album){ if (inItemView()) document.title = albumText(album, "title", currentLang); openAlbumLightbox(album); return; }
  } else {
    let post = allKnownPosts.find(p=>String(p.id) === link.id);
    if (!post) post = (await fetchPosts()).find(p=>String(p.id) === link.id);
    if (post){ if (inItemView()) document.title = postTitle(post, currentLang); openPostDetail(post); return; }
  }
  const body = document.getElementById("postDetailBody");
  if (body) body.innerHTML = `<p style="margin:0; padding-right:40px; font-size:1.05rem;">${pickLang({hy:"Այս էջն այլևս հասանելի չէ։", nl:"Deze pagina is niet meer beschikbaar.", en:"This page is no longer available."})}</p>`;
  document.getElementById("postDetailBackdrop")?.classList.add("open");
}
window.addEventListener("popstate", openFromAddress);

let shareOpener = null;
// share/<item>.html is a small page with the item's own picture and title for WhatsApp, Facebook, …
// It is made automatically (see tools/share_pages.py). Until it exists, the direct link is shared.
async function sharePage(key, id){
  if (!/^https?:$/.test(location.protocol)) return "";
  const lang = currentLang === "hy" ? "" : `-${currentLang}`;
  const url = new URL(`share/${key}-${id}${lang}.html`, location.origin + location.pathname.replace(/[^/]*$/, "")).href;
  try{ const r = await fetch(url, { method:"HEAD", cache:"no-store", signal:AbortSignal.timeout?.(3000) }); return r.ok ? url : ""; }catch(err){ return ""; }
}
// The poster itself, to send along from a phone
async function sharePicture(src, title){
  if (!src || !navigator.canShare) return null;
  try{
    const blob = await (await fetch(src)).blob();
    if (!/^image\/(jpeg|png|webp|gif)$/.test(blob.type) || blob.size > 15e6) return null;
    const file = new File([blob], `levon-shant.${blob.type.split("/")[1].replace("jpeg", "jpg")}`, { type:blob.type });
    return navigator.canShare({ files:[file], text:title }) ? file : null;
  }catch(err){ return null; }
}
// Also used by the Christmas tree (winter-tree.js): page "tree" is tree.html, tree-nl.html or tree-en.html
window.schoolShare = (what)=> openShare(what);
function pageLink(page){
  const base = /^https?:$/.test(location.protocol) ? location.origin + location.pathname.replace(/[^/]*$/, "") : SITE_URL;
  return new URL(`${page}${currentLang === "hy" ? "" : `-${currentLang}`}.html`, base).href;
}
async function openShare({ key, id, page, title, date, image }){
  shareOpener = document.activeElement;
  const preview = page ? pageLink(page) : await sharePage(key, id);
  const url = preview || itemLink(key, id);
  const backdrop = document.getElementById("shareBackdrop");
  const body = document.getElementById("shareBody");
  if (!backdrop || !body) return;
  const text = date ? `${title} (${date})` : title;
  const u = encodeURIComponent(url), x = encodeURIComponent(text), both = encodeURIComponent(`${text}\n${url}`);
  const targets = [
    ["WhatsApp", `https://wa.me/?text=${both}`, "#128C4B"],
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`, "#1565D8"],
    ["Telegram", `https://t.me/share/url?url=${u}&text=${x}`, "#1B7DB5"],
    ["X", `https://twitter.com/intent/tweet?url=${u}&text=${x}`, "#14171A"],
    ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, "#0A5FA8"],
    [pickLang({hy:"Էլ. փոստ", nl:"E-mail", en:"Email"}), `mailto:?subject=${x}&body=${both}`, "#6B4A3A"]
  ];
  body.innerHTML = `
    <h2 id="shareTitle">${pickLang({hy:"Կիսվել", nl:"Delen", en:"Share"})}</h2>
    <p class="share-what">${escapeHtml(text)}</p>
    <div class="share-grid">${targets.map(([n, href, c])=>`<a href="${escapeHtml(href)}" target="_blank" rel="noopener" style="--c:${c}">${escapeHtml(n)}</a>`).join("")}</div>
    <button type="button" class="btn apricot share-more" id="sharePic" hidden>🖼️ ${pickLang({hy:"Ուղարկել նկարով", nl:"Delen met afbeelding", en:"Share with the picture"})}</button>
    ${navigator.share ? `<button type="button" class="btn ghost share-more" id="shareApps">${pickLang({hy:"Այլ հավելվածներ…", nl:"Andere apps…", en:"Other apps…"})}</button>` : ""}
    <label for="shareUrl">${pickLang({hy:"Հղում", nl:"Link", en:"Link"})}</label>
    <div class="share-copy"><input id="shareUrl" readonly value="${escapeHtml(url)}"><button type="button" class="btn blue" id="shareCopy">${pickLang({hy:"Պատճենել", nl:"Kopiëren", en:"Copy"})}</button></div>
    <p class="share-done" role="status"></p>`;
  // Phones: straight into the WhatsApp app. A new tab does nothing in the browsers built into other apps.
  if (matchMedia("(pointer: coarse)").matches) body.querySelector(".share-grid a").addEventListener("click", (e)=>{
    e.preventDefault();
    const web = e.currentTarget.href;
    let left = false;
    const gone = ()=>{ left = true; };
    document.addEventListener("visibilitychange", gone, { once:true });
    window.addEventListener("blur", gone, { once:true });
    location.href = `whatsapp://send?text=${both}`;
    setTimeout(()=>{ if (!left && !document.hidden) location.href = web; }, 1800); // no app: WhatsApp's own web page
  });
  // The link already shows the picture once its page exists; until then the poster can be sent along
  if (!preview) sharePicture(image, title).then(file=>{
    const btn = body.querySelector("#sharePic");
    if (!file || !btn) return;
    btn.hidden = false;
    btn.addEventListener("click", ()=> navigator.share({ files:[file], text:`${text}\n${url}` }).catch(()=>{}));
  });
  body.querySelector("#shareApps")?.addEventListener("click", ()=> navigator.share({ title, text, url }).catch(()=>{}));
  const field = body.querySelector("#shareUrl");
  field.addEventListener("focus", ()=>field.select());
  body.querySelector("#shareCopy").addEventListener("click", async ()=>{
    let ok = false;
    try{ await navigator.clipboard.writeText(url); ok = true; }
    catch(err){ field.focus(); field.select(); try{ ok = document.execCommand("copy"); }catch(e2){} }
    body.querySelector(".share-done").textContent = ok
      ? pickLang({hy:"Հղումը պատճենված է ✔", nl:"Link gekopieerd ✔", en:"Link copied ✔"})
      : pickLang({hy:"Ընտրեք հղումը և պատճենեք այն։", nl:"Selecteer de link en kopieer ze.", en:"Select the link and copy it."});
  });
  backdrop.classList.add("open");
  document.getElementById("closeShare")?.focus();
}
function closeShare(){
  const backdrop = document.getElementById("shareBackdrop");
  if (!backdrop?.classList.contains("open")) return;
  backdrop.classList.remove("open");
  shareOpener?.focus?.();
}
document.getElementById("closeShare")?.addEventListener("click", closeShare);
document.getElementById("shareBackdrop")?.addEventListener("click", (e)=>{ if (e.target.id === "shareBackdrop") closeShare(); });
// Runs before the pop-ups' own key handling, so Escape closes only the share window first
document.addEventListener("keydown", (e)=>{
  if (!document.getElementById("shareBackdrop")?.classList.contains("open")){
    if (e.key === "Escape" && document.getElementById("postDetailBackdrop")?.classList.contains("open")) closeItem();
    return;
  }
  if (e.key === "Escape") closeShare();
  if (["Escape", "ArrowLeft", "ArrowRight"].includes(e.key)) e.stopImmediatePropagation();
}, true);

const sharePost = (post)=> openShare({ key:linkKeyFor(post), id:post.id, title:postTitle(post, currentLang), date:post.type === "event" ? post.date || "" : "", image:!post.media_type || post.media_type === "image" ? post.media_url : "" });
const shareAlbum = (album)=> openShare({ key:"album", id:album.id, title:albumText(album, "title", currentLang), date:album.event_date || "", image:(album.media || []).find(m=>m.type === "image")?.url });
const shareButtonHTML = (label)=> `<button type="button" class="share-btn" data-share aria-label="${escapeHtml(pickLang({hy:"Կիսվել", nl:"Delen", en:"Share"}) + ": " + label)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.600 10.800 15.400 6.900M8.600 13.200l6.800 3.900" stroke="currentColor" stroke-width="2"/><circle cx="6" cy="12" r="3" fill="currentColor"/><circle cx="18" cy="5.500" r="3" fill="currentColor"/><circle cx="18" cy="18.500" r="3" fill="currentColor"/></svg>${pickLang({hy:"Կիսվել", nl:"Delen", en:"Share"})}</button>`;

// Ticket shop of an event or announcement. For an event it disappears once the event is over; the date of
// an announcement is usually the day it was published, so there the button stays until the link is removed.
function ticketLink(post){
  if (!["event", "news"].includes(post.type) || !/^https?:\/\//i.test(post.ticket_url || "")) return "";
  const n = new Date(), today = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
  return post.type === "event" && post.date && post.date < today ? "" : post.ticket_url;
}

let allPostsCache = [];
async function loadFeed(){
  const el = document.getElementById("activitiesFeed");
  if (!el) return;
  try{
    allPostsCache = await fetchPosts();
    allKnownPosts = allPostsCache;
    renderFeed("all");
  }catch(err){
    el.innerHTML = `<div class="empty-state">Չհաջողվեց բեռնել տվյալները։ (${err.message})</div>`;
  }
}
function renderFeed(filter){
  const el = document.getElementById("activitiesFeed");
  const items = allPostsCache.filter(p=> p.type !== "gallery" && (filter==="all" || p.type===filter));
  el.innerHTML = items.length ? items.map(postCardHTML).join("") : `<div class="empty-state">Դեռ հրապարակումներ չկան։</div>`;
  wireCardClicks(el);
}
document.querySelectorAll("#feedFilters .chip").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    document.querySelectorAll("#feedFilters .chip").forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    renderFeed(btn.dataset.filter);
  });
});

async function loadGallery(){
  const el = document.getElementById("galleryFeed");
  if (!el) return;
  try{
    const posts = await fetchPosts();
    allKnownPosts = [...allKnownPosts.filter(p=>!posts.some(np=>np.id===p.id)), ...posts];
    const items = posts.filter(p=> p.type==="gallery" || p.media_url);
    const heading = document.getElementById("galleryFeedHeading");
    if (heading) heading.style.display = items.length ? "" : "none";
    el.innerHTML = items.length ? items.map(postCardHTML).join("") : "";
    wireCardClicks(el);
  }catch(err){
    el.innerHTML = `<div class="empty-state">Չհաջողվեց բեռնել։ (${err.message})</div>`;
  }
}

// ---------------------------------------------------------
// 4b. Event photo/video albums — one card per event, opens a
//     lightbox with every photo/video from that event.
// ---------------------------------------------------------
function albumText(a, field, lang){
  const key = field + (lang === "nl" ? "_nl" : lang === "en" ? "_en" : "");
  return a[key] || a[field] || "";
}

function youtubeId(url){
  const m = (url||"").match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{6,})/);
  return m ? m[1] : "";
}
function youtubeThumb(url){
  const id = youtubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : "";
}

async function fetchAlbums(){
  if (!SUPABASE_READY) return [];
  const { data, error } = await supabase.from("gallery_albums").select("*").order("event_date", { ascending:false });
  if (error){ console.warn(error.message); return []; }
  return data || [];
}

function albumCardHTML(a){
  const media = Array.isArray(a.media) ? a.media : [];
  const cover = media[0];
  const title = albumText(a, "title", currentLang);
  const desc = albumText(a, "description", currentLang);
  const coverHtml = cover
    ? (cover.type === "video"
        ? `<video src="${cover.url}" muted></video>`
        : cover.type === "youtube"
          ? `<img src="${youtubeThumb(cover.url)}" alt="${escapeHtml(title)}"><span class="play-badge">▶</span>`
          : `<img src="${cover.url}" alt="${escapeHtml(title)}">`)
    : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:var(--ink-soft);font-size:.85rem;">${pickLang({hy:"Առանց պատկերի", nl:"Geen afbeelding", en:"No image"})}</div>`;

  return `<article class="album-card" data-album-id="${a.id}" tabindex="0" role="button" aria-label="${escapeHtml(title)}">
    <div class="album-cover">
      ${coverHtml}
      <span class="count-badge">📷 ${media.length}</span>
    </div>
    <div class="album-body">
      <span class="post-date">${a.event_date || ""}</span>
      <h3>${escapeHtml(title)}</h3>
      ${desc ? `<p>${escapeHtml(desc)}</p>` : ""}
      <div class="post-foot" style="justify-content:space-between;">${shareButtonHTML(title)}<span class="album-open-hint">${pickLang({hy:"Դիտել ալբոմը ↗", nl:"Bekijk album ↗", en:"View album ↗"})}</span></div>
    </div>
  </article>`;
}

let albumsCache = [];
async function loadAlbums(){
  const el = document.getElementById("albumsGrid");
  if (!el) return;
  try{
    albumsCache = await fetchAlbums();
    el.innerHTML = albumsCache.length ? albumsCache.map(albumCardHTML).join("") : `<div class="empty-state">${pickLang({hy:"Դեռ ալբոմներ չկան։", nl:"Nog geen albums.", en:"No albums yet."})}</div>`;
    el.querySelectorAll(".album-card").forEach(card=>{
      const open = ()=>{
        const album = albumsCache.find(a=>String(a.id) === card.dataset.albumId);
        if (album) openAlbumLightbox(album);
      };
      card.addEventListener("click", (e)=>{
        if (!e.target.closest("[data-share]")) return open();
        const album = albumsCache.find(a=>String(a.id) === card.dataset.albumId);
        if (album) shareAlbum(album);
      });
      card.addEventListener("keydown", (e)=>{ if (e.target === card && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); open(); } });
    });
  }catch(err){
    el.innerHTML = `<div class="empty-state">Չհաջողվեց բեռնել։ (${err.message})</div>`;
  }
}

let lightboxAlbum = null;
let lightboxIndex = 0;

function renderLightboxMedia(){
  if (!lightboxAlbum) return;
  const media = lightboxAlbum.media || [];
  const item = media[lightboxIndex];
  const stage = document.getElementById("lightboxMedia");
  const counter = document.getElementById("lightboxCounter");
  const thumbs = document.getElementById("lightboxThumbs");
  if (!stage || !item) return;

  stage.innerHTML = item.type === "video"
    ? `<video src="${item.url}" controls autoplay></video>`
    : item.type === "youtube"
      ? `<iframe width="100%" height="100%" src="https://www.youtube.com/embed/${youtubeId(item.url)}?autoplay=1" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>`
      : `<img src="${item.url}" alt="">`;
  counter.textContent = `${lightboxIndex + 1} / ${media.length}`;

  // Photos are already shown as large as the modal allows, but clicking
  // opens the original file in a new tab for examining fine detail (e.g.
  // small text in a slide screenshot) beyond what fits in the lightbox.
  if (item.type !== "video" && item.type !== "youtube"){
    const img = stage.querySelector("img");
    if (img) img.addEventListener("click", ()=> window.open(item.url, "_blank"));
  }

  thumbs.innerHTML = media.map((m, i)=>
    m.type === "video"
      ? `<div class="vid-thumb${i===lightboxIndex ? ' active' : ''}" data-idx="${i}">▶</div>`
      : m.type === "youtube"
        ? `<img src="${youtubeThumb(m.url)}" class="${i===lightboxIndex ? 'active' : ''}" data-idx="${i}">`
        : `<img src="${m.url}" class="${i===lightboxIndex ? 'active' : ''}" data-idx="${i}">`
  ).join("");
  thumbs.querySelectorAll("[data-idx]").forEach(t=>{
    t.addEventListener("click", ()=>{ lightboxIndex = parseInt(t.dataset.idx, 10); renderLightboxMedia(); });
  });

  const prevBtn = document.getElementById("lightboxPrev");
  const nextBtn = document.getElementById("lightboxNext");
  if (prevBtn) prevBtn.style.visibility = media.length > 1 ? "visible" : "hidden";
  if (nextBtn) nextBtn.style.visibility = media.length > 1 ? "visible" : "hidden";
}

function openAlbumLightbox(album){
  lightboxAlbum = album;
  lightboxIndex = 0;
  const head = document.getElementById("albumLightboxHead");
  if (head){
    const title = albumText(album, "title", currentLang);
    const desc = albumText(album, "description", currentLang);
    head.innerHTML = `
      <span class="post-date">${album.event_date || ""}</span>
      <h2>${escapeHtml(title)}</h2>
      ${desc ? `<p>${escapeHtml(desc)}</p>` : ""}
      <div class="item-actions">${shareButtonHTML(title)}</div>`;
    head.querySelector("[data-share]").addEventListener("click", ()=>shareAlbum(album));
  }
  renderLightboxMedia();
  document.getElementById("albumLightbox")?.classList.add("open");
  setAddress("album", album.id);
}

document.getElementById("closeAlbumLightbox")?.addEventListener("click", closeItem);
document.getElementById("albumLightbox")?.addEventListener("click", (e)=>{
  if (e.target.id === "albumLightbox" && !inItemView()) closeItem();
});
document.getElementById("lightboxPrev")?.addEventListener("click", ()=>{
  if (!lightboxAlbum) return;
  const len = (lightboxAlbum.media||[]).length;
  lightboxIndex = (lightboxIndex - 1 + len) % len;
  renderLightboxMedia();
});
document.getElementById("lightboxNext")?.addEventListener("click", ()=>{
  if (!lightboxAlbum) return;
  const len = (lightboxAlbum.media||[]).length;
  lightboxIndex = (lightboxIndex + 1) % len;
  renderLightboxMedia();
});
document.addEventListener("keydown", (e)=>{
  if (!document.getElementById("albumLightbox")?.classList.contains("open")) return;
  if (e.key === "Escape") closeItem();
  if (e.key === "ArrowLeft") document.getElementById("lightboxPrev")?.click();
  if (e.key === "ArrowRight") document.getElementById("lightboxNext")?.click();
});

// ---------------------------------------------------------
// 5. Registrations: public write, admin-only read (viewing happens in admin.js)
// ---------------------------------------------------------
document.querySelectorAll('#regTypeToggle .chip').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('#regTypeToggle .chip').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    const type = btn.dataset.regtype;
    document.getElementById('childRegForm').style.display = type === 'child' ? '' : 'none';
    document.getElementById('adultRegForm').style.display = type === 'adult' ? '' : 'none';
  });
});

function checkedValues(containerId){
  return Array.from(document.querySelectorAll(`#${containerId} input:checked`)).map(i=>i.value);
}
function radioValue(name){
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : "";
}

// ---------------------------------------------------------
// Child registration: repeatable per-child blocks (name, birth
// date, gender, courses), so a family with several children fills
// the shared fields (address, parents, contact, consent) only
// once and just adds another block per additional child.
// ---------------------------------------------------------
let childBlockCounter = 1; // next index to assign; block 0 already exists in the markup

function renumberChildBlocks(){
  const blocks = document.querySelectorAll("#childBlocksWrap .child-block");
  blocks.forEach((block, i)=>{
    block.querySelector(".child-block-num").textContent = String(i + 1);
    block.querySelector(".remove-child-btn").style.display = blocks.length > 1 ? "" : "none";
  });
}

document.getElementById("addChildBtn")?.addEventListener("click", ()=>{
  const wrap = document.getElementById("childBlocksWrap");
  const firstBlock = wrap.querySelector(".child-block");
  const newBlock = firstBlock.cloneNode(true);
  const idx = childBlockCounter++;
  newBlock.dataset.childblock = idx;
  newBlock.querySelectorAll("input").forEach(input=>{
    if (input.type === "radio") input.name = `c_gender_${idx}`;
    else if (input.type === "checkbox") input.checked = false;
    else input.value = "";
  });
  wrap.appendChild(newBlock);
  renumberChildBlocks();
  newBlock.querySelector(".cf-childName")?.focus();
});

document.getElementById("childBlocksWrap")?.addEventListener("click", (e)=>{
  const btn = e.target.closest(".remove-child-btn");
  if (!btn) return;
  const wrap = document.getElementById("childBlocksWrap");
  if (wrap.querySelectorAll(".child-block").length <= 1) return; // always keep at least one
  btn.closest(".child-block").remove();
  renumberChildBlocks();
});

function toRegistrationRow(p){
  if (p.type === "child"){
    return {
      type: "child", child_name: p.childName, child_dob: p.childDob || null, gender: p.gender,
      address: p.address, nationality: p.nationality, native_lang: p.nativeLang, email: p.email,
      mother: p.mother, father: p.father, courses: p.courses, photo_consent: p.photoConsent
    };
  }
  return {
    type: "adult", name: p.name, gender: p.gender, dob: p.dob || null, nationality: p.nationality,
    native_lang: p.nativeLang, email: p.email, phone: p.phone, address: p.address,
    courses: p.courses, level: p.level, photo_consent: p.photoConsent
  };
}

async function submitRegistration(payload, msgEl, formEl){
  msgEl.className = "form-msg"; msgEl.textContent = "";
  if (!SUPABASE_READY){
    msgEl.textContent = "Կայքը դեռ միացված չէ տվյալների բազային. տես README.md։";
    msgEl.classList.add("show","err"); return;
  }
  try{
    const { error } = await supabase.from("registrations").insert(toRegistrationRow(payload));
    if (error) throw error;
    msgEl.textContent = "Շնորհակալություն, ձեր դիմումն ուղարկվեց ✔";
    msgEl.classList.add("show","ok");
    formEl.reset();
    sendRegistrationEmail(payload); // best-effort; never blocks the confirmation above
    sendConfirmationEmail(payload); // best-effort email back to the family, independent of the one above
    openRegConfirmModal(buildAdultConfirmationHtml(payload));
  }catch(err){
    msgEl.textContent = "Սխալ՝ " + err.message;
    msgEl.classList.add("show","err");
  }
}

// Builds a clearly organized, labeled summary and emails it to the school
// (levon.shant.dproc@gmail.com — set as the fixed "To" address in the
// EmailJS template itself, not passed from the browser). Silently does
// nothing if EmailJS hasn't been configured yet — the database is still
// the source of truth either way, visible in the dashboard's "Գրանցումներ" tab.
function buildRegistrationEmail(payload){
  const today = new Date().toLocaleDateString("hy-AM");
  const greeting = [`Բարև Ձեզ,`, ``, `Համազգայինի Լևոն Շանթի անվան շաբաթօրյա դպրոցի կայքի միջոցով նոր գրանցում է ստացվել։`, ``];
  const closing = [``, `Գրանցումն արդեն հասանելի է նաև կայքի կառավարման վահանակում՝ «📋 Գրանցումներ» բաժնում։`, ``, `Հարգանքով,`, `Կայքի ավտոմատ ծանուցումների համակարգ`];

  if (payload.type === "child"){
    const lines = [
      ...greeting,
      `Նոր գրանցում՝ ԵՐԵԽԱ  (ուղարկվել է ${today})`,
      "—".repeat(32),
      `Երեխայի անուն, ազգանուն, հայրանուն.  ${payload.childName || "—"}`,
      `Ծննդյան տարեթիվ.  ${payload.childDob || "—"}`,
      `Սեռ.  ${payload.gender || "—"}`,
      `Հասցե.  ${payload.address || "—"}`,
      `Ազգություն.  ${payload.nationality || "—"}`,
      `Մայրենի լեզու.  ${payload.nativeLang || "—"}`,
      `Էլ. հասցե.  ${payload.email || "—"}`,
      "",
      `Մայր (անուն, հեռախոս).  ${payload.mother || "—"}`,
      `Հայր (անուն, հեռախոս).  ${payload.father || "—"}`,
      "",
      `Ընտրված դասընթացներ.`,
      ...(payload.courses && payload.courses.length ? payload.courses.map(c=>`  • ${c}`) : ["  —"]),
      "",
      `Համաձայնություն նկար/տեսանյութի հրապարակմանը.  ${payload.photoConsent || "—"}`,
      ...closing
    ];
    return { subject: `Նոր գրանցում ստացվել է — ${payload.childName || "անանուն"}`, message: lines.join("\n"), replyTo: payload.email || "" };
  }
  const lines = [
    ...greeting,
    `Նոր գրանցում՝ ՄԵԾԱՀԱՍԱԿ  (ուղարկվել է ${today})`,
    "—".repeat(32),
    `Անուն, ազգանուն, հայրանուն.  ${payload.name || "—"}`,
    `Սեռ.  ${payload.gender || "—"}`,
    `Ծննդյան տարեթիվ.  ${payload.dob || "—"}`,
    `Ազգություն.  ${payload.nationality || "—"}`,
    `Մայրենի լեզու.  ${payload.nativeLang || "—"}`,
    `Էլ. հասցե.  ${payload.email || "—"}`,
    `Հեռախոսահամար.  ${payload.phone || "—"}`,
    `Հասցե.  ${payload.address || "—"}`,
    "",
    `Ընտրված դասընթացներ.`,
    ...(payload.courses && payload.courses.length ? payload.courses.map(c=>`  • ${c}`) : ["  —"]),
    "",
    `Հայերենի ներկայիս մակարդակ.  ${payload.level || "—"}`,
    `Համաձայնություն նկար/տեսանյութի հրապարակմանը.  ${payload.photoConsent || "—"}`,
    ...closing
  ];
  return { subject: `Նոր գրանցում ստացվել է — ${payload.name || "անանուն"}`, message: lines.join("\n"), replyTo: payload.email || "" };
}

async function sendRegistrationEmail(payload){
  if (!EMAILJS_READY) return;
  const { subject, message, replyTo } = buildRegistrationEmail(payload);
  try{
    await window.emailjs.send(emailjsConfig.serviceId, emailjsConfig.templateId, {
      subject, message, reply_to: replyTo
    });
  }catch(err){
    console.warn("Registration email could not be sent (saved regardless):", err.message || err);
  }
}

// Confirmation sent back to the family that just registered, so they have
// something in their inbox confirming it went through — separate from the
// notification email sent to the school above.
function buildConfirmationEmail(payload){
  const isChild = payload.type === "child";
  const name = isChild ? payload.childName : payload.name;
  const coursesList = (payload.courses && payload.courses.length) ? payload.courses.join(", ") : "—";

  const subject = `Ձեր գրանցումը ստացվել է ✔ — Համազգայինի Լևոն Շանթի անվան շաբաթօրյա դպրոց`;

  const recap = [
    `Ստորև՝ Ձեր լրացրած տվյալների ամփոփումը՝`, "",
    `Անուն, ազգանուն.  ${name || "—"}`,
    `Սեռ.  ${payload.gender || "—"}`,
    `Ծննդյան տարեթիվ.  ${payload.dob || "—"}`,
    `Ազգություն.  ${payload.nationality || "—"}`,
    `Մայրենի լեզու.  ${payload.nativeLang || "—"}`,
    payload.level ? `Հայերենի մակարդակ.  ${payload.level}` : null,
    `Հասցե.  ${payload.address || "—"}`,
    `Էլ. հասցե.  ${payload.email || "—"}`,
    payload.phone ? `Հեռախոս.  ${payload.phone}` : null,
    `Ընտրված դասընթաց(ներ).  ${coursesList}`,
    `Համաձայնություն նկար/տեսանյութի հրապարակմանը.  ${payload.photoConsent || "—"}`
  ].filter(l=>l !== null);

  const lines = [
    `Հարգելի՛ ${name || ""},`,
    ``,
    `Շնորհակալություն, որ գրանցվեցիք Համազգայինի Լևոն Շանթի անվան շաբաթօրյա դպրոցում։ Ձեր ${isChild ? "երեխայի" : "Ձեր"} գրանցումը հաջողությամբ ստացվել է և արդեն գտնվում է մեր համակարգում։`,
    ``,
    ...recap,
    ``,
    `Դպրոցի պատասխանատուն շուտով կկապվի Ձեզ հետ՝ գրանցումը հաստատելու և հետագա մանրամասները փոխանցելու համար։`,
    ``,
    `Հարցերի դեպքում կարող եք պատասխանել այս նամակին կամ գրել մեզ՝ levon.shant.dproc@gmail.com հասցեով, կամ զանգահարել +32 487 53 40 61 հեռախոսահամարով։`,
    ``,
    `Անհամբեր սպասում ենք Ձեզ դպրոցում տեսնելու։`,
    ``,
    `Ջերմությամբ,`,
    `Համազգայինի Լևոն Շանթի անվան շաբաթօրյա դպրոց`,
    `Մեխելեն, Բելգիա`
  ];
  return { subject, message: lines.join("\n"), toEmail: payload.email || "" };
}

async function sendConfirmationEmail(payload){
  if (!CONFIRMATION_READY || !payload.email) return;
  const { subject, message, toEmail } = buildConfirmationEmail(payload);
  try{
    await window.emailjs.send(emailjsConfig.serviceId, emailjsConfig.confirmationTemplateId, {
      subject, message, to_email: toEmail
    });
  }catch(err){
    console.warn("Confirmation email to registrant could not be sent (registration saved regardless):", err.message || err);
  }
}

// ---------------------------------------------------------
// Registering several children in one submission: one combined
// email either way (school notification + family confirmation),
// listing every child, rather than firing off several separate
// emails for what the family experiences as a single submission.
// ---------------------------------------------------------
function buildMultiChildRegistrationEmail(payloads){
  const today = new Date().toLocaleDateString("hy-AM");
  const first = payloads[0];
  const lines = [
    `Բարև Ձեզ,`, ``,
    `Համազգայինի Լևոն Շանթի անվան շաբաթօրյա դպրոցի կայքի միջոցով նոր գրանցում է ստացվել՝ ${payloads.length} երեխայի համար  (ուղարկվել է ${today})`,
    "—".repeat(32),
    `Հասցե.  ${first.address || "—"}`,
    `Ազգություն.  ${first.nationality || "—"}`,
    `Մայրենի լեզու.  ${first.nativeLang || "—"}`,
    `Էլ. հասցե.  ${first.email || "—"}`,
    `Մայր (անուն, հեռախոս).  ${first.mother || "—"}`,
    `Հայր (անուն, հեռախոս).  ${first.father || "—"}`,
    `Համաձայնություն նկար/տեսանյութի հրապարակմանը.  ${first.photoConsent || "—"}`,
  ];
  payloads.forEach((p, i)=>{
    lines.push("", `Երեխա ${i+1}`, "—".repeat(16),
      `Անուն, ազգանուն, հայրանուն.  ${p.childName || "—"}`,
      `Ծննդյան տարեթիվ.  ${p.childDob || "—"}`,
      `Սեռ.  ${p.gender || "—"}`,
      `Ընտրված դասընթացներ.`,
      ...(p.courses && p.courses.length ? p.courses.map(c=>`  • ${c}`) : ["  —"])
    );
  });
  lines.push("", `Գրանցումն արդեն հասանելի է նաև կայքի կառավարման վահանակում՝ «📋 Գրանցումներ» բաժնում։`, ``, `Հարգանքով,`, `Կայքի ավտոմատ ծանուցումների համակարգ`);
  return { subject: `Նոր գրանցում ստացվել է — ${payloads.length} երեխա`, message: lines.join("\n"), replyTo: first.email || "" };
}

function buildMultiChildConfirmationEmail(payloads){
  const first = payloads[0];
  const subject = `Ձեր գրանցումը ստացվել է ✔ — Համազգայինի Լևոն Շանթի անվան շաբաթօրյա դպրոց`;
  const lines = [
    `Հարգելի՛ ծնող,`, ``,
    `Շնորհակալություն, որ գրանցեցիք Ձեր ${payloads.length} երեխաներին Համազգայինի Լևոն Շանթի անվան շաբաթօրյա դպրոցում։ Գրանցումները հաջողությամբ ստացվել են և արդեն գտնվում են մեր համակարգում.`, "",
    `Ընտանիքի տվյալներ`, "—".repeat(16),
    `Հասցե.  ${first.address || "—"}`,
    `Ազգություն.  ${first.nationality || "—"}`,
    `Մայրենի լեզու.  ${first.nativeLang || "—"}`,
    `Էլ. հասցե.  ${first.email || "—"}`,
    `Մայր.  ${first.mother || "—"}`,
    `Հայր.  ${first.father || "—"}`,
    `Համաձայնություն նկար/տեսանյութի հրապարակմանը.  ${first.photoConsent || "—"}`
  ];
  payloads.forEach((p, i)=>{
    const coursesList = (p.courses && p.courses.length) ? p.courses.join(", ") : "—";
    lines.push("", `Երեխա ${i+1}`, "—".repeat(16),
      `Անուն, ազգանուն.  ${p.childName || "—"}`,
      `Ծննդյան տարեթիվ.  ${p.childDob || "—"}`,
      `Սեռ.  ${p.gender || "—"}`,
      `Ընտրված դասընթաց(ներ).  ${coursesList}`
    );
  });
  lines.push(
    ``, `Դպրոցի պատասխանատուն շուտով կկապվի Ձեզ հետ՝ գրանցումները հաստատելու և հետագա մանրամասները փոխանցելու համար։`, ``,
    `Հարցերի դեպքում կարող եք պատասխանել այս նամակին կամ գրել մեզ՝ levon.shant.dproc@gmail.com հասցեով, կամ զանգահարել +32 487 53 40 61 հեռախոսահամարով։`, ``,
    `Անհամբեր սպասում ենք Ձեզ դպրոցում տեսնելու։`, ``, `Ջերմությամբ,`, `Համազգայինի Լևոն Շանթի անվան շաբաթօրյա դպրոց`, `Մեխելեն, Բելգիա`
  );
  return { subject, message: lines.join("\n"), toEmail: first.email || "" };
}

// ---------------------------------------------------------
// On-screen registration confirmation: a full recap of exactly
// what was submitted (shared family info + every child/adult's
// own details and chosen courses), shown right after a successful
// submission — doesn't depend on email deliverability, and lets
// the family immediately double-check everything is correct.
// ---------------------------------------------------------
function openRegConfirmModal(html){
  const backdrop = document.getElementById("regConfirmBackdrop");
  const body = document.getElementById("regConfirmBody");
  if (!backdrop || !body) return;
  body.innerHTML = html;
  backdrop.classList.add("open");
}
document.getElementById("closeRegConfirm")?.addEventListener("click", ()=>{
  document.getElementById("regConfirmBackdrop")?.classList.remove("open");
});
document.getElementById("regConfirmBackdrop")?.addEventListener("click", (e)=>{
  if (e.target.id === "regConfirmBackdrop") e.target.classList.remove("open");
});

function regConfirmRow(label, value){
  return value ? `<div style="display:flex; justify-content:space-between; gap:14px; padding:7px 0; border-bottom:1px dashed var(--line);"><span class="helper" style="flex:none;">${escapeHtml(label)}</span><span style="text-align:right;">${escapeHtml(value)}</span></div>` : "";
}

function buildChildConfirmationHtml(payloads){
  const first = payloads[0];
  const sharedHtml = `
    <div style="background:var(--paper-dim); border-radius:12px; padding:16px 18px; margin-bottom:18px;">
      <h3 style="margin:0 0 10px;">👪 Ընտանիքի տվյալներ</h3>
      ${regConfirmRow("Հասցե", first.address)}
      ${regConfirmRow("Ազգություն", first.nationality)}
      ${regConfirmRow("Մայրենի լեզու", first.nativeLang)}
      ${regConfirmRow("Էլ. հասցե", first.email)}
      ${regConfirmRow("Մայր", first.mother)}
      ${regConfirmRow("Հայր", first.father)}
      ${regConfirmRow("Համաձայնություն նկար/տեսանյութի հրապարակմանը", first.photoConsent)}
    </div>`;
  const childrenHtml = payloads.map((p, i)=>`
    <div style="border:1px solid var(--line); border-radius:12px; padding:16px 18px; margin-bottom:14px;">
      <h3 style="margin:0 0 10px;">👶 ${escapeHtml(p.childName || `Երեխա ${i+1}`)}</h3>
      ${regConfirmRow("Ծննդյան տարեթիվ", p.childDob)}
      ${regConfirmRow("Սեռ", p.gender)}
      <div style="padding-top:8px;">
        <span class="helper">Ընտրված դասընթացներ՝</span>
        <div style="margin-top:6px; display:flex; flex-wrap:wrap; gap:6px;">
          ${(p.courses && p.courses.length) ? p.courses.map(c=>`<span class="status-pill">${escapeHtml(c)}</span>`).join("") : `<span class="helper">—</span>`}
        </div>
      </div>
    </div>`).join("");
  return `
    <h2 style="margin-bottom:4px;">✅ Ձեր գրանցումը հաստատված է</h2>
    <p class="helper" style="margin-bottom:20px;">${payloads.length > 1 ? `${payloads.length} երեխաների` : "Ձեր երեխայի"} գրանցումն ընդունվեց։ Ստուգեք ստորև, որ ամեն ինչ ճիշտ է լրացված։ Կրկնօրինակ ուղարկվել է Ձեր էլ. փոստին (եթե նշված է)։</p>
    ${sharedHtml}
    ${childrenHtml}`;
}

function buildAdultConfirmationHtml(payload){
  return `
    <h2 style="margin-bottom:4px;">✅ Ձեր գրանցումը հաստատված է</h2>
    <p class="helper" style="margin-bottom:20px;">Ձեր գրանցումն ընդունվեց։ Ստուգեք ստորև, որ ամեն ինչ ճիշտ է լրացված։ Կրկնօրինակ ուղարկվել է Ձեր էլ. փոստին (եթե նշված է)։</p>
    <div style="border:1px solid var(--line); border-radius:12px; padding:16px 18px;">
      <h3 style="margin:0 0 10px;">🧑 ${escapeHtml(payload.name || "")}</h3>
      ${regConfirmRow("Ծննդյան տարեթիվ", payload.dob)}
      ${regConfirmRow("Սեռ", payload.gender)}
      ${regConfirmRow("Ազգություն", payload.nationality)}
      ${regConfirmRow("Մայրենի լեզու", payload.nativeLang)}
      ${regConfirmRow("Հայերենի մակարդակ", payload.level)}
      ${regConfirmRow("Հասցե", payload.address)}
      ${regConfirmRow("Էլ. հասցե", payload.email)}
      ${regConfirmRow("Հեռախոս", payload.phone)}
      ${regConfirmRow("Համաձայնություն նկար/տեսանյութի հրապարակմանը", payload.photoConsent)}
      <div style="padding-top:8px;">
        <span class="helper">Ընտրված դասընթացներ՝</span>
        <div style="margin-top:6px; display:flex; flex-wrap:wrap; gap:6px;">
          ${(payload.courses && payload.courses.length) ? payload.courses.map(c=>`<span class="status-pill">${escapeHtml(c)}</span>`).join("") : `<span class="helper">—</span>`}
        </div>
      </div>
    </div>`;
}

async function submitMultipleChildRegistrations(payloads, msgEl, formEl){
  msgEl.className = "form-msg"; msgEl.textContent = "";
  if (!SUPABASE_READY){
    msgEl.textContent = "Կայքը դեռ միացված չէ տվյալների բազային. տես README.md։";
    msgEl.classList.add("show","err"); return;
  }
  try{
    const { error } = await supabase.from("registrations").insert(payloads.map(toRegistrationRow));
    if (error) throw error;
    msgEl.textContent = payloads.length > 1
      ? `Շնորհակալություն, ${payloads.length} երեխաների գրանցումներն ուղարկվեցին ✔`
      : "Շնորհակալություն, ձեր դիմումն ուղարկվեց ✔";
    msgEl.classList.add("show","ok");
    formEl.reset();
    // Collapse back down to a single empty child block after a successful submit.
    const wrap = document.getElementById("childBlocksWrap");
    wrap.querySelectorAll(".child-block").forEach((block, i)=>{ if (i > 0) block.remove(); });
    renumberChildBlocks();

    if (payloads.length > 1){
      const { subject, message, replyTo } = buildMultiChildRegistrationEmail(payloads);
      if (EMAILJS_READY){
        window.emailjs.send(emailjsConfig.serviceId, emailjsConfig.templateId, { subject, message, reply_to: replyTo })
          .catch(err=>console.warn("Registration email could not be sent (saved regardless):", err.message || err));
      }
      if (CONFIRMATION_READY && payloads[0].email){
        const { subject: cSubject, message: cMessage, toEmail } = buildMultiChildConfirmationEmail(payloads);
        window.emailjs.send(emailjsConfig.serviceId, emailjsConfig.confirmationTemplateId, { subject: cSubject, message: cMessage, to_email: toEmail })
          .catch(err=>console.warn("Confirmation email could not be sent (saved regardless):", err.message || err));
      }
    } else {
      sendRegistrationEmail(payloads[0]);
      sendConfirmationEmail(payloads[0]);
    }

    openRegConfirmModal(buildChildConfirmationHtml(payloads));
  }catch(err){
    msgEl.textContent = "Սխալ՝ " + err.message;
    msgEl.classList.add("show","err");
  }
}

document.getElementById("childRegForm")?.addEventListener("submit", async (e)=>{
  e.preventDefault();
  const shared = {
    address: document.getElementById("c_address").value.trim(),
    nationality: document.getElementById("c_nationality").value.trim(),
    nativeLang: document.getElementById("c_nativeLang").value.trim(),
    email: document.getElementById("c_email").value.trim(),
    mother: document.getElementById("c_mother").value.trim(),
    father: document.getElementById("c_father").value.trim(),
    photoConsent: radioValue("c_consent")
  };
  const payloads = Array.from(document.querySelectorAll("#childBlocksWrap .child-block")).map(block=>({
    type: "child",
    ...shared,
    childName: block.querySelector(".cf-childName").value.trim(),
    childDob: block.querySelector(".cf-childDob").value,
    gender: block.querySelector('input[type="radio"]:checked')?.value || "",
    courses: Array.from(block.querySelectorAll(".cf-courses input:checked")).map(i=>i.value)
  }));
  await submitMultipleChildRegistrations(payloads, document.getElementById("childRegMsg"), e.target);
});

document.getElementById("adultRegForm")?.addEventListener("submit", async (e)=>{
  e.preventDefault();
  const payload = {
    type: "adult",
    name: document.getElementById("a_name").value.trim(),
    gender: radioValue("a_gender"),
    dob: document.getElementById("a_dob").value,
    nationality: document.getElementById("a_nationality").value.trim(),
    nativeLang: document.getElementById("a_nativeLang").value.trim(),
    email: document.getElementById("a_email").value.trim(),
    phone: document.getElementById("a_phone").value.trim(),
    address: document.getElementById("a_address").value.trim(),
    courses: checkedValues("a_courses"),
    level: radioValue("a_level"),
    photoConsent: radioValue("a_consent")
  };
  await submitRegistration(payload, document.getElementById("adultRegMsg"), e.target);
});

// ---------------------------------------------------------
// 7. Site content editor (admin-only editing happens in admin.js;
//    this file only reads the saved values to display them)
// ---------------------------------------------------------

async function loadSiteContent(){
  if (!SUPABASE_READY) return;
  try{
    const { data, error } = await supabase.from("site_content").select("*");
    if (error) throw error;
    contentOverrides = {};
    (data || []).forEach(row=>{ contentOverrides[row.key] = { hy: row.value_hy, nl: row.value_nl, en: row.value_en }; });
  }catch(err){
    console.warn("Could not load site content overrides:", err.message);
    return;
  }
  // Each of these is independent — if one throws, the others still run.
  try{ applyLang(currentLang); }catch(err){ console.warn("applyLang failed:", err); }
  try{
    if (contentOverrides.yearCalImage && contentOverrides.yearCalImage.hy){
      const img = document.getElementById("yearCalImg");
      if (img) img.src = contentOverrides.yearCalImage.hy;
    }
  }catch(err){ console.warn("Applying yearly calendar image failed:", err); }
  try{
    if (contentOverrides.logoUrl && contentOverrides.logoUrl.hy){
      applyLogo(contentOverrides.logoUrl.hy);
    }
  }catch(err){ console.warn("Applying logo failed:", err); }
  try{ applyContactInfo(); }catch(err){ console.warn("Applying contact info failed:", err); }
}

// ---------------------------------------------------------
// 7b. Contact details (address/email/phone) — single value each,
//     same across all three languages, admin-only.
// ---------------------------------------------------------
function applyContactInfo(){
  const addr = contentOverrides.contactAddress?.hy;
  const parkingAddr = contentOverrides.contactParkingAddress?.hy;
  const email = contentOverrides.contactEmail?.hy;
  const phone = contentOverrides.contactPhone?.hy;
  const fb = contentOverrides.contactFacebook?.hy;
  const ig = contentOverrides.contactInstagram?.hy;
  const blog = contentOverrides.contactBlog?.hy;

  const addressesAreDistinct = addr && parkingAddr && addr.trim().toLowerCase() !== parkingAddr.trim().toLowerCase();

  if (addr){
    document.getElementById("contactAddressVal")?.replaceChildren(document.createTextNode(addr));
    document.getElementById("footerAddressVal")?.replaceChildren(document.createTextNode(addr));
    const schoolNavLink = document.getElementById("navToSchoolLink");
    if (schoolNavLink) schoolNavLink.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(addr)}`;
  }
  const parkingItem = document.getElementById("contactParkingItem");
  const parkingNavLink = document.getElementById("navToParkingLink");
  if (addressesAreDistinct){
    document.getElementById("contactParkingVal")?.replaceChildren(document.createTextNode(parkingAddr));
    if (parkingItem) parkingItem.style.display = "";
    if (parkingNavLink){
      parkingNavLink.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(parkingAddr)}`;
      parkingNavLink.style.display = "";
    }
  } else {
    // No parking address set, or it's the same as the school's own address —
    // either way there's nothing distinct to show, so hide the parking line
    // and button rather than display a redundant duplicate of the school address.
    if (parkingItem) parkingItem.style.display = "none";
    if (parkingNavLink) parkingNavLink.style.display = "none";
  }
  // One map showing both points: when a *distinct* parking address is set, use
  // Google's free directions embed (start=parking, end=school) — no API key
  // needed, and it plots both locations with a route between them on a single
  // map. Two identical addresses would make Google fail to compute a route and
  // fall back to a broken, zoomed-out world view, so that case is excluded.
  const mapFrame = document.getElementById("contactMapFrame");
  const legendBadge = document.getElementById("mapLegendBadge");
  if (mapFrame && addr){
    if (addressesAreDistinct){
      mapFrame.src = `https://maps.google.com/maps?saddr=${encodeURIComponent(parkingAddr)}&daddr=${encodeURIComponent(addr)}&z=15&output=embed`;
      if (legendBadge) legendBadge.style.display = "";
    } else {
      mapFrame.src = `https://maps.google.com/maps?q=${encodeURIComponent(addr)}&z=15&output=embed`;
      if (legendBadge) legendBadge.style.display = "none";
    }
  }
  if (email){
    [document.getElementById("contactEmailLink"), document.getElementById("footerEmailLink")].forEach(el=>{
      if (el){ el.textContent = email; el.href = "mailto:" + email; }
    });
  }
  if (phone){
    [document.getElementById("contactPhoneLink"), document.getElementById("footerPhoneLink")].forEach(el=>{
      if (el){ el.textContent = phone; el.href = "tel:" + phone.replace(/[^\d+]/g, ""); }
    });
  }
  if (fb){
    [document.getElementById("contactFbLink"), document.getElementById("footerFbLink")].forEach(el=>{ if (el) el.href = fb; });
  }
  if (ig){
    [document.getElementById("contactIgLink"), document.getElementById("footerIgLink")].forEach(el=>{ if (el) el.href = ig; });
  }
  if (blog){
    [document.getElementById("contactBlogLink"), document.getElementById("footerBlogLink")].forEach(el=>{ if (el) el.href = blog; });
  }
}

// ---------------------------------------------------------
// 8. Weekly lesson schedule ("Դասացուցակ") — shared, staff-editable.
// ---------------------------------------------------------
const demoSchedule = [
  { id:"s1",  start:"08:00", end:"09:00", course:"Հայերեն՝ օտարախոս մեծահասակների համար", courseNl:"Armeens voor anderstalige volwassenen", courseEn:"Armenian for non-Armenian-speaking adults", teacher:"Արփինե Հովհաննիսյան", teacherLatin:"Arpine Hovhannisyan" },
  { id:"s2",  start:"09:00", end:"10:00", course:"Հայերեն՝ մեծահասակների համար", courseNl:"Armeens voor volwassenen", courseEn:"Armenian for adults", teacher:"Արփինե Հովհաննիսյան", teacherLatin:"Arpine Hovhannisyan" },
  { id:"s3",  start:"09:00", end:"12:00", course:"Նախադպրոցական խումբ", courseNl:"Kleutergroep", courseEn:"Preschool group", teacher:"Գայանե Մովսիսյան, Քրիստինե Կիրակոսյան, Անուշ Ասատրյան", teacherLatin:"Gayane Movsisyan, Kristine Kirakosyan, Anush Asatryan" },
  { id:"s4",  start:"09:00", end:"09:45", course:"Ժողովրդական պար (նոր խումբ)", courseNl:"Volksdans (nieuwe groep)", courseEn:"Folk dance (new group)", teacher:"Մերի Կարապետյան", teacherLatin:"Meri Karapetyan" },
  { id:"s5",  start:"09:15", end:"10:30", course:"Գրականություն", courseNl:"Literatuur", courseEn:"Literature", teacher:"Գայանե Գրիգորյան", teacherLatin:"Gayane Grigoryan" },
  { id:"s6",  start:"09:45", end:"10:45", course:"Ժողովրդական պար (փոքրիկներ)", courseNl:"Volksdans (kleintjes)", courseEn:"Folk dance (little ones)", teacher:"Մերի Կարապետյան", teacherLatin:"Meri Karapetyan" },
  { id:"s7",  start:"10:00", end:"11:00", course:"Դասապատրաստում", courseNl:"Lesvoorbereiding", courseEn:"Lesson preparation", teacher:"Արփինե Հովհաննիսյան", teacherLatin:"Arpine Hovhannisyan" },
  { id:"s8",  start:"10:15", end:"11:15", course:"Այբբենարան", courseNl:"Alfabetklas", courseEn:"Alphabet class", teacher:"Անահիտ Աղաբաբյան", teacherLatin:"Anahit Aghababyan" },
  { id:"s9",  start:"10:45", end:"12:00", course:"Ժողովրդական պար (միջին խումբ)", courseNl:"Volksdans (middengroep)", courseEn:"Folk dance (middle group)", teacher:"Մերի Կարապետյան", teacherLatin:"Meri Karapetyan" },
  { id:"s10", start:"11:00", end:"12:00", course:"Ես և շրջակա միջավայրը", courseNl:"Ik en mijn omgeving", courseEn:"Me and my surroundings", teacher:"Անուշ Ասատրյան", teacherLatin:"Anush Asatryan" },
  { id:"s11", start:"11:00", end:"12:00", course:"Մայրենի 4", courseNl:"Moedertaal 4", courseEn:"Native language 4", teacher:"Գայանե Գրիգորյան", teacherLatin:"Gayane Grigoryan" },
  { id:"s12", start:"11:00", end:"12:00", course:"Այբբենարան", courseNl:"Alfabetklas", courseEn:"Alphabet class", teacher:"Արփինե Հովհաննիսյան", teacherLatin:"Arpine Hovhannisyan" },
  { id:"s13", start:"11:15", end:"12:15", course:"Մայրենի 1", courseNl:"Moedertaal 1", courseEn:"Native language 1", teacher:"Անահիտ Աղաբաբյան", teacherLatin:"Anahit Aghababyan" },
  { id:"s14", start:"12:00", end:"13:30", course:"Ժողովրդական պար (մեծերի խումբ)", courseNl:"Volksdans (grote groep)", courseEn:"Folk dance (senior group)", teacher:"Մերի Կարապետյան", teacherLatin:"Meri Karapetyan" },
  { id:"s15", start:"12:10", end:"13:10", course:"Պատմություն", courseNl:"Geschiedenis", courseEn:"History", teacher:"Գայանե Գրիգորյան", teacherLatin:"Gayane Grigoryan" },
  { id:"s16", start:"12:15", end:"13:15", course:"Ես և շրջակա միջավայրը", courseNl:"Ik en mijn omgeving", courseEn:"Me and my surroundings", teacher:"Անուշ Ասատրյան", teacherLatin:"Anush Asatryan" },
  { id:"s17", start:"12:15", end:"13:15", course:"Հայերեն՝ մեծահասակների համար", courseNl:"Armeens voor volwassenen", courseEn:"Armenian for adults", teacher:"Արփինե Հովհաննիսյան", teacherLatin:"Arpine Hovhannisyan" },
  { id:"s18", start:"13:30", end:"14:30", course:"Ավանդական պար (փոքրիկներ)", courseNl:"Traditionele dans (kleintjes)", courseEn:"Traditional dance (little ones)", teacher:"Լիանա Եղունյան", teacherLatin:"Liana Yeghunyan" },
  { id:"s19", start:"13:45", end:"15:00", course:"Ժողովրդական պար", courseNl:"Volksdans", courseEn:"Folk dance", teacher:"Մոնիկա Թովմասյան", teacherLatin:"Monika Tovmasyan" },
  { id:"s20", start:"14:30", end:"16:00", course:"Ավանդական պար (միջին խումբ)", courseNl:"Traditionele dans (middengroep)", courseEn:"Traditional dance (middle group)", teacher:"Լիանա Եղունյան", teacherLatin:"Liana Yeghunyan" },
  { id:"s21", start:"16:00", end:"18:00", course:"Ավանդական պար (մեծերի խումբ)", courseNl:"Traditionele dans (grote groep)", courseEn:"Traditional dance (senior group)", teacher:"Լիանա Եղունյան", teacherLatin:"Liana Yeghunyan" },
  { id:"s22", start:"", end:"", course:"Ավանդական երգ", courseNl:"Traditionele zang", courseEn:"Traditional singing", teacher:"Անուշ Տերտերյան", teacherLatin:"Anush Terteryan" },
  { id:"s23", start:"", end:"", course:"Դաշնամուր", courseNl:"Piano", courseEn:"Piano", teacher:"Անահիտ Փանոսյան", teacherLatin:"Anahit Panosyan" }
];

function timeLabel(t){ return t || ""; }
function registrantDisplayName(r){
  return r.type === "child" ? (r.child_name || "") : (r.name || "");
}
function registrantContact(r){
  return r.type === "child"
    ? [r.mother, r.father].filter(Boolean).join(" / ")
    : [r.phone, r.email].filter(Boolean).join(" / ");
}
function activeOnly(rows){ return rows.filter(r => r.active !== false); }
function scheduleCourse(r, lang){
  const key = lang === "nl" ? "courseNl" : lang === "en" ? "courseEn" : "course";
  return r[key] || r.course || r.courseNl || r.courseEn || "";
}
function scheduleTeacher(r, lang){
  return (lang !== "hy" && r.teacherLatin) ? r.teacherLatin : (r.teacher || r.teacherLatin || "");
}

// ---------------------------------------------------------
// Registration form course checklist — admin-managed (previously
// hardcoded), fetched once and rendered into whichever containers
// are on the page. Re-rendering on a language switch preserves
// whatever was already checked, since the stored value is always
// the Armenian name regardless of display language.
// ---------------------------------------------------------
let registrationCoursesCache = [];

async function fetchRegistrationCourses(){
  if (!SUPABASE_READY) return [];
  const { data, error } = await supabase.from("registration_courses").select("*").order("sort_order");
  if (error){ console.warn("Could not load registration courses:", error.message); return []; }
  return data || [];
}

function courseLabelForLang(course, lang){
  if (lang === "nl") return course.name_nl || course.name_hy;
  if (lang === "en") return course.name_en || course.name_hy;
  return course.name_hy;
}

function renderRegistrationCourseCheckboxes(lang){
  document.querySelectorAll("[data-courses-for]").forEach(container=>{
    const forType = container.dataset.coursesFor; // "child" or "adult"
    const previouslyChecked = new Set(Array.from(container.querySelectorAll("input:checked")).map(i=>i.value));
    const courses = registrationCoursesCache.filter(c=>c.applies_to === forType || c.applies_to === "both");
    container.innerHTML = courses.length ? courses.map(c=>{
      const label = courseLabelForLang(c, lang);
      const checked = previouslyChecked.has(c.name_hy) ? "checked" : "";
      return `<label class="choice-item"><input type="checkbox" value="${escapeHtml(c.name_hy)}" ${checked}> <span>${escapeHtml(label)}</span></label>`;
    }).join("") : `<p class="helper">${pickLang({hy:"Առայժմ դասընթացներ նշված չեն։", nl:"Nog geen cursussen ingesteld.", en:"No courses set yet."})}</p>`;
  });
}

async function loadRegistrationCourses(){
  registrationCoursesCache = await fetchRegistrationCourses();
  renderRegistrationCourseCheckboxes(currentLang);
}

async function fetchSchedule(){
  if (!SUPABASE_READY) return demoSchedule;
  const { data, error } = await supabase.from("schedule").select("*").order("start_time");
  if (error){ console.warn(error.message); return []; }
  return (data || []).map(r=>({ id:r.id, dayOfWeek: r.day_of_week ?? 6, start:r.start_time, end:r.end_time, course:r.course, courseNl:r.course_nl, courseEn:r.course_en, teacher:r.teacher, teacherLatin:r.teacher_latin, active:r.active }));
}

// Saturdays admin has marked as "no classes" (holiday, break, etc.)
async function fetchCancellations(){
  if (!SUPABASE_READY) return {};
  const { data, error } = await supabase.from("schedule_cancellations").select("*");
  if (error){ console.warn(error.message); return {}; }
  const map = {};
  (data || []).forEach(r=>{
    if (!map[r.cancel_date]) map[r.cancel_date] = { all: null, bySchedule: {} };
    const reason = { hy:r.reason_hy, nl:r.reason_nl, en:r.reason_en };
    if (r.schedule_id) map[r.cancel_date].bySchedule[r.schedule_id] = reason;
    else map[r.cancel_date].all = reason;
  });
  return map;
}

async function loadSchedule(){
  // The standalone weekly-schedule list next to the calendar was removed as a
  // duplicate — the schedule now only appears when a Saturday is clicked in
  // the calendar itself (see renderCalendar). Kept as a harmless no-op.
  const el = document.getElementById("scheduleList");
  if (!el) return;
  try{
    const rows = activeOnly(await fetchSchedule());
    el.innerHTML = rows.length ? rows.map(r=>`
      <div class="schedule-row">
        <span class="schedule-time">${timeLabel(r.start)}–${timeLabel(r.end)}</span>
        <div>
          <div class="schedule-course">${escapeHtml(scheduleCourse(r, currentLang))}</div>
          ${r.teacher ? `<div class="schedule-teacher">${escapeHtml(scheduleTeacher(r, currentLang))}</div>` : ""}
        </div>
      </div>`).join("") : `<div class="empty-state">${pickLang({hy:"Դասացուցակը դեռ լրացված չէ։", nl:"Het lesrooster is nog niet ingevuld.", en:"The schedule hasn't been filled in yet."})}</div>`;
  }catch(err){
    el.innerHTML = `<div class="empty-state">Չհաջողվեց բեռնել։ (${err.message})</div>`;
  }
}

// ---------------------------------------------------------
// 9. Events calendar — month grid, synchronized with the yearly
//    overview raster via a single shared events source (see fetchAllEvents).
// ---------------------------------------------------------
const CAL_WEEKDAYS = { hy:["Երկ","Երք","Չրք","Հնգ","Ուրբ","Շբթ","Կիր"], nl:["Ma","Di","Wo","Do","Vr","Za","Zo"], en:["Mo","Tu","We","Th","Fr","Sa","Su"] };
const CAL_MONTHS = {
  hy:["Հունվար","Փետրվար","Մարտ","Ապրիլ","Մայիս","Հունիս","Հուլիս","Օգոստոս","Սեպտեմբեր","Հոկտեմբեր","Նոյեմբեր","Դեկտեմբեր"],
  nl:["januari","februari","maart","april","mei","juni","juli","augustus","september","oktober","november","december"],
  en:["January","February","March","April","May","June","July","August","September","October","November","December"]
};
let calViewDate = new Date();
let calSelectedDate = null;

function pad2(n){ return String(n).padStart(2,"0"); }
function isoDate(y,m,d){ return `${y}-${pad2(m+1)}-${pad2(d)}`; }

async function fetchCalendarEvents(){
  const posts = await fetchPosts();
  return posts.filter(p=> p.type === "event" && p.date);
}

// Unified event source: published "event" posts + the yearly holiday/important-date
// list, normalized into one shape so both the monthly calendar and the yearly month
// raster always show the same thing, however an entry was added.
async function fetchAllEvents(){
  const posts = (await fetchCalendarEvents()).map(p=>({
    start:p.date, end:p.date,
    labelHy:p.title, labelNl:p.title_nl || p.title, labelEn:p.title_en || p.title,
    notesHy:p.body, notesNl:p.body_nl || p.body, notesEn:p.body_en || p.body,
    source:"post", id:p.id
  }));
  const holidays = (await fetchYearCalEntries()).map(e=>({ ...e, source:"holiday" }));
  return [...posts, ...holidays];
}

function expandDateRange(start, end){
  const days = [];
  if (!start) return days;
  const last = new Date((end || start) + "T00:00:00");
  let cur = new Date(start + "T00:00:00");
  let guard = 0;
  while (cur <= last && guard < 366){
    days.push(isoDate(cur.getFullYear(), cur.getMonth(), cur.getDate()));
    cur.setDate(cur.getDate() + 1);
    guard++;
  }
  return days;
}

async function renderCalendar(){
  const grid = document.getElementById("calGrid");
  const weekdaysEl = document.getElementById("calWeekdays");
  const label = document.getElementById("calMonthLabel");
  const listEl = document.getElementById("calEventsList");
  if (!grid) return;

  weekdaysEl.innerHTML = CAL_WEEKDAYS[currentLang].map(d=>`<span>${d}</span>`).join("");

  const year = calViewDate.getFullYear();
  const month = calViewDate.getMonth();
  label.textContent = `${CAL_MONTHS[currentLang][month]} ${year}`;

  let events = [];
  try{ events = await fetchAllEvents(); }catch(err){ console.warn(err.message); }
  const eventsByDate = {};
  events.forEach(ev=>{
    expandDateRange(ev.start, ev.end).forEach(d=>{ (eventsByDate[d] ||= []).push(ev); });
  });

  let scheduleRows = [];
  try{ scheduleRows = activeOnly(await fetchSchedule()); }catch(err){ console.warn(err.message); }

  let cancellations = {};
  try{ cancellations = await fetchCancellations(); }catch(err){ console.warn(err.message); }

  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7; // Monday-first offset
  const daysInMonth = new Date(year, month+1, 0).getDate();
  const todayIso = isoDate(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());

  let cells = "";
  for (let i=0;i<firstDay;i++) cells += `<div class="cal-day empty"></div>`;
  for (let d=1; d<=daysInMonth; d++){
    const iso = isoDate(year, month, d);
    const dow = new Date(year, month, d).getDay();
    const isClassDay = scheduleRows.some(r=>(r.dayOfWeek ?? 6) === dow) && !cancellations[iso]?.all;
    const hasEvents = !!eventsByDate[iso];
    const classes = ["cal-day"];
    if (iso === todayIso) classes.push("today");
    if (iso === calSelectedDate) classes.push("selected");
    const dots = `${isClassDay ? '<span class="dot dot-class"></span>' : ''}${hasEvents ? '<span class="dot"></span>' : ''}`;
    cells += `<div class="${classes.join(' ')}" data-date="${iso}">${d}${dots ? `<span class="dots-wrap">${dots}</span>` : ''}</div>`;
  }
  grid.innerHTML = cells;

  grid.querySelectorAll(".cal-day:not(.empty)").forEach(cell=>{
    cell.addEventListener("click", ()=>{
      calSelectedDate = calSelectedDate === cell.dataset.date ? null : cell.dataset.date;
      renderCalendar();
    });
  });

  const monthPrefix = `${year}-${pad2(month+1)}`;
  let html = "";

  if (calSelectedDate){
    const [sy,sm,sd] = calSelectedDate.split("-").map(Number);
    const dow = new Date(sy, sm-1, sd).getDay();
    const todaysSchedule = scheduleRows.filter(r=>(r.dayOfWeek ?? 6) === dow);
    const dayCancellation = cancellations[calSelectedDate];
    if (todaysSchedule.length && dayCancellation?.all){
      const reason = (currentLang === "nl" ? dayCancellation.all.nl : currentLang === "en" ? dayCancellation.all.en : dayCancellation.all.hy) || dayCancellation.all.hy;
      html += `<div class="cal-event-item" style="border-color:var(--pomegranate);">
        <span class="cal-event-date" style="color:var(--pomegranate);">${pickLang({hy:"Դասեր չկան", nl:"Geen les", en:"No class"})}</span>
        <div><h4>${pickLang({hy:"Այս oրը դասեր չեն անցկացվում", nl:"Op deze dag zijn er geen lessen", en:"No classes this day"})}</h4>${reason ? `<p>${escapeHtml(reason)}</p>` : ""}</div>
      </div>`;
    } else if (todaysSchedule.length){
      html += todaysSchedule.map(r=>{
        const cancelledCourse = dayCancellation?.bySchedule?.[r.id];
        if (cancelledCourse){
          const reason = (currentLang === "nl" ? cancelledCourse.nl : currentLang === "en" ? cancelledCourse.en : cancelledCourse.hy) || cancelledCourse.hy;
          return `<div class="cal-event-item" style="border-color:var(--pomegranate); opacity:.75;">
            <span class="cal-event-date schedule-time" style="text-decoration:line-through;">${timeLabel(r.start)}${r.end ? "–"+timeLabel(r.end) : ""}</span>
            <div>
              <h4 style="text-decoration:line-through;">${escapeHtml(scheduleCourse(r, currentLang))}</h4>
              <p style="color:var(--pomegranate); font-weight:600;">❌ ${pickLang({hy:"Չեղարկված", nl:"Geannuleerd", en:"Cancelled"})}${reason ? " — " + escapeHtml(reason) : ""}</p>
            </div>
          </div>`;
        }
        return `
        <div class="cal-event-item">
          <span class="cal-event-date schedule-time">${timeLabel(r.start)}${r.end ? "–"+timeLabel(r.end) : ""}</span>
          <div><h4>${escapeHtml(scheduleCourse(r, currentLang))}</h4>${r.teacher ? `<p>${escapeHtml(scheduleTeacher(r, currentLang))}</p>` : ""}</div>
        </div>`;
      }).join("");
    }
    const dayEvents = eventsByDate[calSelectedDate] || [];
    html += dayEvents.map(ev=>`
      <div class="cal-event-item${ev.source === 'post' ? ' clickable' : ''}" ${ev.source === 'post' ? `data-post-id="${ev.id}"` : ''}>
        <span class="cal-event-date">${formatDateRange(ev.start, ev.end)}</span>
        <div><h4>${escapeHtml(yearCalLabel(ev, currentLang))}</h4>${yearCalNotes(ev, currentLang) ? `<p>${escapeHtml(yearCalNotes(ev, currentLang))}</p>` : ""}</div>
      </div>`).join("");

    if (!html){
      html = `<div class="empty-state">${pickLang({hy:"Այս օրը ոչինչ պլանավորված չէ։", nl:"Geen activiteit op deze dag.", en:"Nothing planned on this day."})}</div>`;
    }
  } else {
    const monthEvents = events
      .filter(ev => expandDateRange(ev.start, ev.end).some(d => d.startsWith(monthPrefix)))
      .sort((a,b)=>a.start.localeCompare(b.start));
    html = monthEvents.length ? monthEvents.map(ev=>`
      <div class="cal-event-item${ev.source === 'post' ? ' clickable' : ''}" ${ev.source === 'post' ? `data-post-id="${ev.id}"` : ''}>
        <span class="cal-event-date">${formatDateRange(ev.start, ev.end)}</span>
        <div><h4>${escapeHtml(yearCalLabel(ev, currentLang))}</h4>${yearCalNotes(ev, currentLang) ? `<p>${escapeHtml(yearCalNotes(ev, currentLang))}</p>` : ""}</div>
      </div>`).join("") : `<div class="empty-state">${pickLang({
        hy:"Այս ամսում այլ միջոցառում չկա։ Սեղմեք շաբաթ օրվա վրա՝ դասացուցակը տեսնելու համար։",
        nl:"Geen activiteit deze maand. Klik op een zaterdag voor het lesrooster.",
        en:"No other activities this month. Click a Saturday to see the class schedule."
      })}</div>`;
  }

  listEl.innerHTML = html;
  listEl.querySelectorAll(".cal-event-item.clickable").forEach(item=>{
    item.addEventListener("click", async ()=>{
      if (!allKnownPosts.length) allKnownPosts = await fetchPosts();
      const post = allKnownPosts.find(p=>String(p.id) === item.dataset.postId);
      if (post) openPostDetail(post);
    });
  });
}

document.getElementById("calPrev")?.addEventListener("click", ()=>{
  calViewDate = new Date(calViewDate.getFullYear(), calViewDate.getMonth()-1, 1);
  calSelectedDate = null;
  renderCalendar();
});
document.getElementById("calNext")?.addEventListener("click", ()=>{
  calViewDate = new Date(calViewDate.getFullYear(), calViewDate.getMonth()+1, 1);
  calSelectedDate = null;
  renderCalendar();
});

// ---------------------------------------------------------
// 10. Teaching staff ("Ուսուցչական կազմ") — shared, staff-editable.
// ---------------------------------------------------------
const demoStaff = [
  { id:"t1", name:"Լիանա Մելքոնյան", nameLatin:"Liana Melkonyan", role:"Դպրոցի տնօրեն և կազմակերպչական հարցերով պատասխանատու", roleNl:"Directeur van de school en verantwoordelijke voor de organisatie", roleEn:"School director and organizational coordinator", photoUrl:"https://images.squarespace-cdn.com/content/v1/6990ce3dc5ac547efa5211aa/1771097697864-NL580EKUOR71WL9QFDHJ/Afbeelding+van+WhatsApp+op+2025-11-16+om+21.17.07_2f78111a.jpg" },
  { id:"t2", name:"Գայանե Մովսիսյան", nameLatin:"Gayane Movsisyan", role:"Նախադպրոցական խմբի ուսուցչուհի", roleNl:"Lerares kleutergroep", roleEn:"Preschool group teacher", photoUrl:"https://images.squarespace-cdn.com/content/v1/6990ce3dc5ac547efa5211aa/1771097697890-9UIVKPYZ7LJERK48ALZB/WhatsApp+Image+2026-01-31+at+19.41.56.jpeg" },
  { id:"t3", name:"Քրիստինե Կիրակոսյան", nameLatin:"Kristine Kirakosyan", role:"Նախադպրոցական խմբի ուսուցչուհի", roleNl:"Lerares kleutergroep", roleEn:"Preschool group teacher", photoUrl:"https://images.squarespace-cdn.com/content/v1/6990ce3dc5ac547efa5211aa/1771097697923-A2GNKUOU23OZBLCVATLC/Afbeelding+van+WhatsApp+op+2025-11-16+om+21.17.38_7e8fbe21.jpg" },
  { id:"t4", name:"Անահիտ Աղաբաբյան", nameLatin:"Anahit Aghababyan", role:"Այբբենարանի ուսուցչուհի", roleNl:"Lerares alfabetklas", roleEn:"Alphabet class teacher", photoUrl:"https://images.squarespace-cdn.com/content/v1/6990ce3dc5ac547efa5211aa/1771097697873-TJ4SE0Y18Y8CES6WCKEP/Afbeelding+van+WhatsApp+op+2025-11-16+om+21.17.52_8be250e0.jpg" },
  { id:"t5", name:"Գայանե Գրիգորյան", nameLatin:"Gayane Grigoryan", role:"Մայրենի լեզվի, գրականության և պատմության ուսուցչուհի", roleNl:"Lerares moedertaal, literatuur en geschiedenis", roleEn:"Native language, literature, and history teacher", photoUrl:"https://images.squarespace-cdn.com/content/v1/6990ce3dc5ac547efa5211aa/1771097697898-299S4Y0XIP1X86E636UZ/Afbeelding+van+WhatsApp+op+2025-11-16+om+21.15.48_341f1355.jpg" },
  { id:"t6", name:"Անուշ Ասատրյան", nameLatin:"Anush Asatryan", role:"Մենթոր վերապատրաստող և «Ես և շրջակա միջավայրը» ուսուցչուհի", roleNl:"Mentor-opleider en lerares 'Ik en mijn omgeving'", roleEn:"Mentor trainer and 'Me and my surroundings' teacher", photoUrl:"https://images.squarespace-cdn.com/content/v1/6990ce3dc5ac547efa5211aa/1771097697931-OCKZQ4VFOW6RBFLOVA93/Afbeelding+van+WhatsApp+op+2025-11-16+om+21.21.18_b63d236e.jpg" },
  { id:"t7", name:"Արփինե Հովհաննիսյան", nameLatin:"Arpine Hovhannisyan", role:"Հայերենի ուսուցում օտարախոսների համար և այբբենարանի ուսուցչուհի", roleNl:"Armeens voor anderstaligen en lerares alfabetklas", roleEn:"Armenian for non-Armenian-speakers and alphabet class teacher", photoUrl:"https://images.squarespace-cdn.com/content/v1/6990ce3dc5ac547efa5211aa/1771097697907-VTTURBSFGTAOJWBIZ6OV/Afbeelding+van+WhatsApp+op+2025-11-16+om+21.25.30_11aef00b.jpg" },
  { id:"t8", name:"Անահիտ Փանոսյան", nameLatin:"Anahit Panosyan", role:"Դաշնամուրի ուսուցչուհի", roleNl:"Pianolerares", roleEn:"Piano teacher", photoUrl:"https://images.squarespace-cdn.com/content/v1/6990ce3dc5ac547efa5211aa/1771097697915-24CLQUD0WYK0K793UZL0/Afbeelding+van+WhatsApp+op+2025-11-16+om+21.18.09_ec4ec8b4.jpg" },
  { id:"t9", name:"Նարեկ Առաքելյան", nameLatin:"Narek Arakelyan", role:"Շախմատի ուսուցիչ", roleNl:"Schaakleraar", roleEn:"Chess teacher", photoUrl:"https://images.squarespace-cdn.com/content/v1/6990ce3dc5ac547efa5211aa/e580ecdd-a091-423a-884c-0edd8163c728/WhatsApp+Image+2026-02-22+at+12.24.47.jpeg" },
  { id:"t10", name:"Մերի Կարապետյան", nameLatin:"Meri Karapetyan", role:"Ժողովրդական պարի պարուսույց", roleNl:"Volksdanslerares", roleEn:"Folk dance instructor", photoUrl:"https://images.squarespace-cdn.com/content/v1/6990ce3dc5ac547efa5211aa/1771097697856-NF18MICA3QZR7HPEYBSD/WhatsApp+Image+2026-02-07+at+20.11.42.jpeg" },
  { id:"t11", name:"Լիանա Եղունյան", nameLatin:"Liana Yeghunyan", role:"Ավանդական պարի պարուսույց", roleNl:"Lerares traditionele dans", roleEn:"Traditional dance instructor", photoUrl:"https://images.squarespace-cdn.com/content/v1/6990ce3dc5ac547efa5211aa/1771097697882-KVST7B75VF2ZWKAKS81G/WhatsApp+Image+2026-01-31+at+19.43.50.jpeg" }
];

async function fetchStaff(){
  if (!SUPABASE_READY) return demoStaff;
  const { data, error } = await supabase.from("staff").select("*").order("created_at");
  if (error){ console.warn(error.message); return []; }
  return (data || []).map(t=>({ id:t.id, name:t.name, nameLatin:t.name_latin, role:t.role, roleNl:t.role_nl, roleEn:t.role_en, photoUrl:t.photo_url,
    since:t.teaching_since, bioHy:t.bio_hy, bioNl:t.bio_nl, bioEn:t.bio_en, careerHy:t.career_hy, careerNl:t.career_nl, careerEn:t.career_en,
    certificates: Array.isArray(t.certificates) ? t.certificates : [] }));
}

function staffRole(t, lang){
  const key = lang === "nl" ? "roleNl" : lang === "en" ? "roleEn" : "role";
  return t[key] || t.role || t.roleNl || t.roleEn || "";
}

// Armenian-script names aren't readable to most Dutch/English visitors, so
// non-Armenian languages show the Latin transliteration when one is set.
function staffName(t, lang){
  return (lang !== "hy" && t.nameLatin) ? t.nameLatin : (t.name || t.nameLatin || "");
}

function staffInitials(name){
  return (name||"?").trim().split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase();
}

// Biography / career in the visitor's language, or the first language that is filled in.
// Returns the text together with its language, so screen readers pronounce it correctly.
function staffText(t, kind, lang){
  const order = [lang, "hy", "nl", "en"];
  for (const l of order){
    const text = (t[kind + l[0].toUpperCase() + l.slice(1)] || "").trim();
    if (text) return { text, lang:l };
  }
  return null;
}
function staffSince(t, lang){
  if (!t.since) return "";
  return lang === "nl" ? `Geeft les sinds ${t.since}` : lang === "en" ? `Teaching since ${t.since}` : `Դասավանդում է ${t.since} թվականից`;
}

function staffCertificates(t){
  return (t.certificates || []).filter(c=>c && /^https?:\/\//i.test(c.url || ""));
}
function certificatesHTML(t){
  const list = staffCertificates(t);
  if (!list.length) return "";
  const open = pickLang({hy:"Բացել նոր պատուհանում", nl:"Openen in een nieuw venster", en:"Open in a new window"});
  return `<h3>${pickLang({hy:"Վկայականներ", nl:"Certificaten", en:"Certificates"})}</h3><ul class="staff-certs">${list.map(c=>{
    const title = c["title_" + currentLang] || c.title_hy || c.title_nl || c.title_en || pickLang({hy:"Վկայական", nl:"Certificaat", en:"Certificate"});
    return `<li><a href="${escapeHtml(c.url)}" target="_blank" rel="noopener" title="${open}">
      <span class="cert-pic">${c.kind === "pdf" ? `<b>PDF</b>` : `<img src="${escapeHtml(c.url)}" alt="" loading="lazy">`}</span>
      <span class="cert-title">${escapeHtml(title)}</span>${c.year ? `<span class="cert-year">${escapeHtml(String(c.year))}</span>` : ""}</a></li>`;
  }).join("")}</ul>`;
}

let staffRows = [];
let staffOpener = null;
function openStaffDetail(t, opener){
  const backdrop = document.getElementById("staffDetailBackdrop");
  const body = document.getElementById("staffDetailBody");
  if (!backdrop || !body || !t) return;
  const name = staffName(t, currentLang), since = staffSince(t, currentLang);
  const bio = staffText(t, "bio", currentLang), career = staffText(t, "career", currentLang);
  // One career step per line. "1998–2005: Teacher at …" shows the years in front.
  const steps = career ? career.text.split(/\n+/).map(l=>l.trim()).filter(Boolean).map(l=>{
    const m = l.match(/^(\d{4}(?:\s*[–—-]\s*(?:\d{4}|[^\s:|]{1,14}))?)\s*[:|]\s*(.+)$/);
    return m ? `<li><strong>${escapeHtml(m[1])}</strong><span>${escapeHtml(m[2])}</span></li>` : `<li><span>${escapeHtml(l)}</span></li>`;
  }).join("") : "";
  body.innerHTML = `
    <div class="staff-detail-head">
      <div class="staff-photo${t.photoUrl ? "" : " placeholder"}">${t.photoUrl ? `<img src="${escapeHtml(t.photoUrl)}" alt="${escapeHtml(name)}">` : escapeHtml(staffInitials(name))}</div>
      <div>
        <h2 id="staffDetailName">${escapeHtml(name)}</h2>
        <p class="staff-detail-role">${escapeHtml(staffRole(t, currentLang))}</p>
        ${since ? `<p class="staff-since">${since}</p>` : ""}
      </div>
    </div>
    ${bio ? `<h3>${pickLang({hy:"Կենսագրություն", nl:"Biografie", en:"Biography"})}</h3><div lang="${bio.lang}">${bio.text.split(/\n+/).map(p=>`<p>${escapeHtml(p)}</p>`).join("")}</div>` : ""}
    ${steps ? `<h3>${pickLang({hy:"Մասնագիտական ուղի", nl:"Loopbaan", en:"Professional career"})}</h3><ol class="staff-career" lang="${career.lang}">${steps}</ol>` : ""}
    ${certificatesHTML(t)}`;
  staffOpener = opener || null;
  backdrop.classList.add("open");
  backdrop.querySelector(".modal").scrollTop = 0;
  document.getElementById("closeStaffDetail")?.focus();
}
function closeStaffDetail(){
  const backdrop = document.getElementById("staffDetailBackdrop");
  if (!backdrop?.classList.contains("open")) return;
  backdrop.classList.remove("open");
  staffOpener?.focus();
}
document.getElementById("closeStaffDetail")?.addEventListener("click", closeStaffDetail);
document.getElementById("staffDetailBackdrop")?.addEventListener("click", (e)=>{ if (e.target.id === "staffDetailBackdrop") closeStaffDetail(); });
document.addEventListener("keydown", (e)=>{ if (e.key === "Escape") closeStaffDetail(); });
document.getElementById("staffGrid")?.addEventListener("click", (e)=>{
  const card = e.target.closest(".staff-card.has-profile");
  if (card) openStaffDetail(staffRows.find(t=>String(t.id) === card.dataset.staff), card.querySelector(".staff-more"));
});

async function loadStaff(){
  const el = document.getElementById("staffGrid");
  if (!el) return;
  try{
    const rows = await fetchStaff();
    staffRows = rows;
    el.innerHTML = rows.length ? rows.map(t=>{
      const displayName = staffName(t, currentLang);
      const since = staffSince(t, currentLang);
      const hasProfile = !!(staffText(t, "bio", currentLang) || staffText(t, "career", currentLang) || staffCertificates(t).length);
      return `
      <div class="staff-card${hasProfile ? " has-profile" : ""}" data-staff="${escapeHtml(String(t.id))}">
        <div class="staff-photo${t.photoUrl ? "" : " placeholder"}">
          ${t.photoUrl ? `<img src="${t.photoUrl}" alt="${escapeHtml(displayName)}">` : staffInitials(displayName)}
        </div>
        <div class="staff-body">
          <h3>${escapeHtml(displayName)}</h3>
          <p>${escapeHtml(staffRole(t, currentLang))}</p>
          ${since ? `<p class="staff-since">${since}</p>` : ""}
          ${hasProfile ? `<button type="button" class="btn ghost small staff-more" aria-label="${escapeHtml(pickLang({hy:"Կենսագրություն", nl:"Biografie", en:"Biography"}) + ": " + displayName)}">${pickLang({hy:"Կենսագրություն", nl:"Biografie", en:"Biography"})}</button>` : ""}
        </div>
      </div>`;
    }).join("") : `<div class="empty-state">${pickLang({hy:"Անձնակազմի տվյալները դեռ լրացված չեն։", nl:"De personeelsgegevens zijn nog niet ingevuld.", en:"Staff details haven't been filled in yet."})}</div>`;
  }catch(err){
    el.innerHTML = `<div class="empty-state">Չհաջողվեց բեռնել։ (${err.message})</div>`;
  }
}


// ---------------------------------------------------------
// 11. Yearly academic calendar — dynamic, staff-editable, bilingual
//     month raster. Seeded with the school's real 2025–2026 calendar.
// ---------------------------------------------------------
function formatDateRange(start, end){
  if (!start) return "";
  if (!end || end === start) return start;
  return `${start} → ${end}`;
}

const demoYearCal = [
  { start:"2025-09-05", end:"2025-09-05", labelHy:"ARMO Get Together միջոցառում", labelNl:"ARMO Get Together-evenement", labelEn:"ARMO Get Together event" },
  { start:"2025-09-06", end:"2025-09-06", labelHy:"Վերապատրաստման դասընթաց ուսուցիչների համար", labelNl:"Bijscholing voor leerkrachten", labelEn:"Training course for teachers" },
  { start:"2025-09-13", end:"2025-09-13", labelHy:"Նոր ուսումնական տարվա առաջին օր", labelNl:"Eerste dag van het nieuwe schooljaar", labelEn:"First day of the new school year" },
  { start:"2025-09-21", end:"2025-09-21", labelHy:"ՀՀ անկախության օր", labelNl:"Onafhankelijkheidsdag van Armenië", labelEn:"Independence Day of Armenia" },
  { start:"2025-10-05", end:"2025-10-05", labelHy:"Ուսուցչի տոն", labelNl:"Dag van de leerkracht", labelEn:"Teacher's Day" },
  { start:"2025-10-11", end:"2025-10-11", labelHy:"Երևանի օր", labelNl:"Dag van Jerevan", labelEn:"Yerevan Day" },
  { start:"2025-10-13", end:"2025-10-13", labelHy:"Թարգմանչաց տոն", labelNl:"Feest van de Heilige Vertalers", labelEn:"Feast of the Holy Translators" },
  { start:"2025-10-26", end:"2025-10-26", labelHy:"«Հոգու մեղեդի» միջոցառում", labelNl:"Evenement 'Hogu Meghedi' (Melodie van de ziel)", labelEn:"'Hogu Meghedi' event (Melody of the Soul)" },
  { start:"2025-11-16", end:"2025-11-16", labelHy:"Հանդուրժողականության միջազգային օր", labelNl:"Internationale Dag van de Verdraagzaamheid", labelEn:"International Day of Tolerance" },
  { start:"2025-11-22", end:"2025-11-22", labelHy:"«Երեք խորհրդանիշները» ներկայացում՝ նախադպրոցական խմբի համար", labelNl:"Voorstelling 'Drie symbolen' voor de kleutergroep", labelEn:"'Three Symbols' performance for the preschool group" },
  { start:"2025-12-14", end:"2025-12-14", labelHy:"Բաց դասընթաց ծնողների համար", labelNl:"Open les voor ouders", labelEn:"Open class for parents" },
  { start:"2025-12-20", end:"2025-12-20", labelHy:"Ամանորյա հանդես (նախադպրոցական և այբբենարանի դասարանների համար)", labelNl:"Nieuwjaarsfeest (voor de kleutergroep en de alfabetklas)", labelEn:"New Year celebration (for the preschool group and alphabet class)" },
  { start:"2025-12-27", end:"2025-12-27", labelHy:"Տարեվերջյան վերջին դասը", labelNl:"Laatste les van het jaar", labelEn:"Last class of the year" },
  { start:"2026-01-01", end:"2026-01-01", labelHy:"Նոր տարի", labelNl:"Nieuwjaar", labelEn:"New Year" },
  { start:"2026-01-03", end:"2026-01-03", labelHy:"Հանգստյան օր", labelNl:"Vrije dag", labelEn:"No class" },
  { start:"2026-01-06", end:"2026-01-06", labelHy:"Սուրբ Ծնունդ", labelNl:"Kerstmis (Armeens-Apostolisch)", labelEn:"Christmas (Armenian Apostolic)" },
  { start:"2026-01-10", end:"2026-01-10", labelHy:"Սահադաշտ (ուսումնական այց)", labelNl:"Schaatsbaan (uitstap)", labelEn:"Ice rink (school outing)" },
  { start:"2026-01-27", end:"2026-01-27", labelHy:"44-օրյա պատերազմի զոհերի հիշատակի օր", labelNl:"Herdenkingsdag slachtoffers van de 44-daagse oorlog", labelEn:"Remembrance Day for the 44-Day War victims" },
  { start:"2026-01-28", end:"2026-01-28", labelHy:"Բանակի օր", labelNl:"Legerdag", labelEn:"Army Day" },
  { start:"2026-02-19", end:"2026-02-19", labelHy:"Գիրք նվիրելու օր", labelNl:"Dag van het boeken cadeau geven", labelEn:"Book Gifting Day" },
  { start:"2026-02-21", end:"2026-02-21", labelHy:"Մայրենի լեզվի միջազգային օր", labelNl:"Internationale Moedertaaldag", labelEn:"International Mother Language Day" },
  { start:"2026-03-08", end:"2026-03-08", labelHy:"Կանանց և աղջիկների տոն", labelNl:"Dag van de Vrouw en het Meisje", labelEn:"Women's and Girls' Day" },
  { start:"2026-04-04", end:"2026-04-04", labelHy:"Զատիկ", labelNl:"Pasen", labelEn:"Easter" },
  { start:"2026-04-07", end:"2026-04-07", labelHy:"Մայրության և գեղեցկության օր", labelNl:"Dag van het Moederschap en de Schoonheid", labelEn:"Motherhood and Beauty Day" },
  { start:"2026-04-11", end:"2026-04-11", labelHy:"Հանգստյան օր", labelNl:"Vrije dag", labelEn:"No class" },
  { start:"2026-04-24", end:"2026-04-24", labelHy:"Հայոց ցեղասպանության զոհերի հիշատակի օր", labelNl:"Herdenkingsdag Armeense Genocide", labelEn:"Armenian Genocide Remembrance Day" },
  { start:"2026-05-15", end:"2026-05-15", labelHy:"Ավանդական երգ ու պարի համույթի ելույթ", labelNl:"Optreden van de traditionele zang- en dansgroep", labelEn:"Traditional song and dance ensemble performance" },
  { start:"2026-05-16", end:"2026-05-16", labelHy:"«Տիեզերքից մինչև իմ հայրենի աշխարհը» դաս-միջոցառում", labelNl:"Les-evenement 'Van het heelal tot mijn thuisland'", labelEn:"'From the universe to my homeland' class event" },
  { start:"2026-05-23", end:"2026-05-23", labelHy:"«Փոքրիկ հայրենասեր» ինտելեկտուալ խաղ", labelNl:"Intellectueel spel 'Kleine vaderlander'", labelEn:"'Little Patriot' quiz game" },
  { start:"2026-06-01", end:"2026-06-01", labelHy:"Երեխաների պաշտպանության միջազգային օր", labelNl:"Internationale Dag van het Kind", labelEn:"International Children's Day" },
  { start:"2026-06-06", end:"2026-06-06", labelHy:"Այբբենարանի ավարտական հանդես", labelNl:"Eindfeest van de alfabetklas", labelEn:"Alphabet class graduation celebration" },
  { start:"2026-07-01", end:"2026-07-01", labelHy:"Ամառային արձակուրդի սկիզբ", labelNl:"Start van de zomervakantie", labelEn:"Start of summer break" },
  { start:"2026-08-31", end:"2026-08-31", labelHy:"Ամառային արձակուրդի ավարտ", labelNl:"Einde van de zomervakantie", labelEn:"End of summer break" }
];

async function fetchYearCalEntries(){
  if (!SUPABASE_READY) return demoYearCal;
  const { data, error } = await supabase.from("yearly_events").select("*").order("start_date");
  if (error){ console.warn(error.message); return []; }
  return (data || []).map(e=>({
    id:e.id, start:e.start_date, end:e.end_date || e.start_date,
    labelHy:e.label_hy, labelNl:e.label_nl, labelEn:e.label_en,
    notesHy:e.notes_hy, notesNl:e.notes_nl, notesEn:e.notes_en
  }));
}

function yearCalLabel(e, lang){
  const key = lang === "nl" ? "labelNl" : lang === "en" ? "labelEn" : "labelHy";
  return e[key] || e.labelHy || e.labelNl || e.labelEn || "";
}
function yearCalNotes(e, lang){
  const key = lang === "nl" ? "notesNl" : lang === "en" ? "notesEn" : "notesHy";
  return e[key] || "";
}

const YEAR_CAL_MONTH_COLORS = [
  "var(--blue)", "var(--pomegranate)", "var(--apricot-deep)", "var(--blue-deep)",
  "var(--pomegranate)", "var(--blue)", "var(--apricot-deep)", "var(--blue-deep)",
  "var(--pomegranate)", "var(--blue)", "var(--apricot-deep)", "var(--blue-deep)"
];
const ACADEMIC_MONTH_ORDER = [8,9,10,11,0,1,2,3,4,5,6,7];
const MONTH_NAME = {
  hy: ["Հունվար","Փետրվար","Մարտ","Ապրիլ","Մայիս","Հունիս","Հուլիս","Օգոստոս","Սեպտեմբեր","Հոկտեմբեր","Նոյեմբեր","Դեկտեմբեր"],
  nl: ["januari","februari","maart","april","mei","juni","juli","augustus","september","oktober","november","december"],
  en: ["January","February","March","April","May","June","July","August","September","October","November","December"]
};

function dayNum(iso){ return iso ? parseInt(iso.split("-")[2], 10) : ""; }

// Academic year runs September→August. Computed purely from each entry's date,
// so admin never has to tag anything by year — adding a date in Sept 2026 or
// later automatically lands in the "2026–2027" year.
function academicStartYearOf(iso){
  const [y, m] = iso.split("-").map(Number);
  return m >= 9 ? y : y - 1;
}
function academicYearLabel(startYear){ return `${startYear}–${startYear + 1}`; }
function defaultAcademicStartYear(){
  const now = new Date();
  return now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
}
let yearCalViewStartYear = defaultAcademicStartYear();

document.getElementById("yearCalPrev")?.addEventListener("click", ()=>{
  yearCalViewStartYear--;
  loadYearCalDisplay();
});
document.getElementById("yearCalNext")?.addEventListener("click", ()=>{
  yearCalViewStartYear++;
  loadYearCalDisplay();
});

const YEAR_CAL_VISIBLE = 5; // titles per month before "Show more"
async function loadYearCalDisplay(){
  const listEl = document.getElementById("yearCalList");
  const imgWrap = document.getElementById("yearCalImageWrap");
  const yearLabelEl = document.getElementById("yearCalYearLabel");
  if (!listEl || !imgWrap) return;
  if (yearLabelEl) yearLabelEl.textContent = academicYearLabel(yearCalViewStartYear);
  try{
    const allEntries = await fetchAllEvents();
    if (allEntries.length){
      const entries = allEntries.filter(e => e.start && academicStartYearOf(e.start) === yearCalViewStartYear);
      const byMonth = {};
      entries.forEach(e=>{
        if (!e.start) return;
        const m = parseInt(e.start.split("-")[1], 10) - 1;
        (byMonth[m] ||= []).push(e);
      });
      Object.values(byMonth).forEach(list => list.sort((a,b)=> a.start.localeCompare(b.start)));

      listEl.innerHTML = ACADEMIC_MONTH_ORDER.map(m=>{
        const list = byMonth[m] || [];
        const monthLabel = MONTH_NAME[currentLang][m];
        const bg = YEAR_CAL_MONTH_COLORS[m];
        const body = list.length
          ? list.map((e, i)=>{
              // Only the title: an event opens its own window, a holiday unfolds its explanation
              const notes = e.source === "post" ? "" : yearCalNotes(e, currentLang);
              const attrs = e.source === "post" ? `data-post-id="${escapeHtml(String(e.id))}" aria-haspopup="dialog"` : notes ? `aria-expanded="false"` : "disabled";
              return `<button type="button" class="year-cal-entry${i >= YEAR_CAL_VISIBLE ? " more" : ""}" ${attrs}>
                <span class="year-cal-day">${dayNum(e.start)}${e.end && e.end !== e.start ? "–"+dayNum(e.end) : ""}</span>
                <span class="year-cal-entry-text"><strong>${escapeHtml(yearCalLabel(e, currentLang))}</strong>${notes ? `<span class="year-cal-notes" hidden>${escapeHtml(notes)}</span>` : ""}</span>
              </button>`;
            }).join("") + (list.length > YEAR_CAL_VISIBLE ? `<button type="button" class="year-cal-more">${pickLang({hy:`Ցույց տալ ևս ${list.length - YEAR_CAL_VISIBLE}-ը`, nl:`Nog ${list.length - YEAR_CAL_VISIBLE} tonen`, en:`Show ${list.length - YEAR_CAL_VISIBLE} more`})}</button>` : "")
          : `<div class="year-cal-month-empty">${pickLang({hy:"Դեռ ոչինչ", nl:"Geen items", en:"Nothing yet"})}</div>`;
        return `<div class="year-cal-month">
          <div class="year-cal-month-head" style="background:${bg};">${monthLabel}</div>
          <div class="year-cal-month-body">${body}</div>
        </div>`;
      }).join("");

      listEl.querySelectorAll(".year-cal-entry").forEach(item=>{
        item.addEventListener("click", async ()=>{
          const notes = item.querySelector(".year-cal-notes");
          if (notes){
            notes.hidden = !notes.hidden;
            item.setAttribute("aria-expanded", String(!notes.hidden));
            return;
          }
          if (!allKnownPosts.length) allKnownPosts = await fetchPosts();
          const post = allKnownPosts.find(p=>String(p.id) === item.dataset.postId);
          if (post) openPostDetail(post);
        });
      });
      listEl.querySelectorAll(".year-cal-more").forEach(btn=>{
        btn.addEventListener("click", ()=>{
          const month = btn.parentElement;
          month.classList.add("all");
          btn.remove();
          month.querySelector(".year-cal-entry.more")?.focus();
        });
      });

      listEl.style.display = "grid";
      imgWrap.style.display = "none";
    } else {
      listEl.style.display = "none";
      imgWrap.style.display = "";
    }
  }catch(err){
    console.warn("Could not load yearly calendar entries:", err.message);
  }
}


// ---------------------------------------------------------
// 12. Yearly calendar overview image — falls back to the school's
//     original graphic; editable from the admin area (admin.html).
// ---------------------------------------------------------
const DEFAULT_YEAR_CAL_URL = document.getElementById("yearCalImg")?.getAttribute("src") || "";

// ---------------------------------------------------------
// 13. School logo — editable from the admin area (admin.html).
// ---------------------------------------------------------
// ---------------------------------------------------------
// Custom sections — whole new content blocks admin can add,
// shown between Activities and Registration.
// ---------------------------------------------------------
async function fetchCustomSections(){
  if (!SUPABASE_READY) return [];
  const { data, error } = await supabase.from("custom_sections").select("*").eq("is_visible", true).order("sort_order");
  if (error){ console.warn(error.message); return []; }
  return data || [];
}

function customSectionText(s, field, lang){
  const key = field + (lang === "nl" ? "_nl" : lang === "en" ? "_en" : "_hy");
  return s[key] || s[field + "_hy"] || "";
}

const VALID_ANCHORS = ["hero","about","hamazkayin","department","staff","classes","calendar","yearcalendar","activities","gallery","register","contact"];

async function loadCustomSections(){
  // Remove any sections inserted by a previous run (language switch, etc.)
  // before inserting fresh ones, so they don't pile up.
  document.querySelectorAll(".js-custom-section").forEach(el=>el.remove());
  try{
    const sections = await fetchCustomSections();

    // Group by anchor, preserving each group's sort_order (then insertion order).
    const byAnchor = {};
    sections.forEach(s=>{
      const anchor = VALID_ANCHORS.includes(s.position_after) ? s.position_after : "activities";
      (byAnchor[anchor] ||= []).push(s);
    });
    Object.values(byAnchor).forEach(list => list.sort((a,b)=> (a.sort_order||0) - (b.sort_order||0)));

    Object.entries(byAnchor).forEach(([anchor, list])=>{
      const anchorEl = document.getElementById(anchor);
      if (!anchorEl) return;
      const html = list.map((s, i)=>{
        const title = customSectionText(s, "title", currentLang);
        const body = customSectionText(s, "body", currentLang);
        const imgHtml = s.image_url ? `<img src="${s.image_url}" alt="${escapeHtml(title)}" style="width:100%; border-radius:16px; box-shadow:var(--shadow); margin-bottom:24px;">` : "";
        return `<section id="custom-section-${s.id}" class="js-custom-section ${i % 2 === 0 ? '' : 'alt ruled'}">
          <div class="container" style="max-width:760px;">
            ${imgHtml}
            <h2>${escapeHtml(title)}</h2>
            ${body ? `<p style="white-space:pre-line; color:var(--ink-soft); line-height:1.7;">${escapeHtml(body)}</p>` : ""}
          </div>
        </section>`;
      }).join("");
      anchorEl.insertAdjacentHTML("afterend", html);
    });

    const navWrap = document.getElementById("dynNavLinks");
    if (navWrap){
      const navSections = sections.filter(s=>s.show_in_nav);
      navWrap.innerHTML = navSections.map(s=>{
        const label = (currentLang === "nl" ? s.nav_label_nl : currentLang === "en" ? s.nav_label_en : s.nav_label_hy)
          || s.nav_label_hy || customSectionText(s, "title", currentLang);
        return `<a href="#custom-section-${s.id}">${escapeHtml(label)}</a>`;
      }).join("");
    }
  }catch(err){
    console.warn("Could not load custom sections:", err.message);
  }
}

function applyLogo(url){
  const box = document.getElementById("crestBox");
  if (!box) return;
  if (url){
    box.innerHTML = `<img src="${url}" alt="Դպրոցի լոգո">`;
  } else {
    box.innerHTML = `<span id="crestInitials">ԼՇ</span>`;
  }
}

// ---------------------------------------------------------
// Parent / teacher portal (modal, no separate page). Reuses the
// same Supabase client as the rest of the public site. Currently
// signed-in admin/SMM/pending accounts are never valid here —
// only 'teacher' and 'parent' roles proceed past sign-in, exactly
// mirroring how admin.html refuses teacher/parent accounts.
// ---------------------------------------------------------
let portalUser = null;
let portalRole = null;
let portalUserName = null;

// Sign-up stores the name as "[Ուսուցիչ] Actual Name" / "[Ծնող] Actual Name" so
// admin can see the self-selected role hint in the Accounts list — strip that
// bracketed prefix before showing the name to anyone else (e.g. on an
// announcement), since parents shouldn't see internal signup metadata.
function portalCleanName(name){
  return (name || "").replace(/^\[.*?\]\s*/, "").trim();
}
let portalSignupIdMode = "email";

function portalNormalizeIdentifier(value, forcedMode){
  const trimmed = (value || "").trim();
  const isPhoneMode = forcedMode === "phone" || (!forcedMode && !trimmed.includes("@"));
  if (isPhoneMode){
    const digits = trimmed.replace(/[^0-9]/g, "");
    return digits ? `${digits}@parent.local` : trimmed.toLowerCase();
  }
  return trimmed.toLowerCase();
}

// Password visibility toggle — lets someone confirm they typed their
// password correctly instead of guessing behind masked dots.
document.querySelectorAll(".password-toggle-btn").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    const input = document.getElementById(btn.dataset.toggletarget);
    if (!input) return;
    const showing = input.type === "text";
    input.type = showing ? "password" : "text";
    btn.textContent = showing ? "👁️" : "🙈";
  });
});

// Shares a piece of text via the device's native share sheet (lets the
// person pick WhatsApp, Messages, email, etc. themselves) where supported,
// falling back to opening a WhatsApp share link directly otherwise — this
// covers desktop browsers that don't implement the Web Share API.
async function shareTextViaAppOrWhatsApp(text){
  if (navigator.share){
    try{ await navigator.share({ text }); return; }
    catch(err){ /* person cancelled the share sheet — do nothing further */ return; }
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
}

function openPortalModal(){
  document.getElementById("portalBackdrop")?.classList.add("open");
}
function closePortalModal(){
  document.getElementById("portalBackdrop")?.classList.remove("open");
}
document.getElementById("openPortalBtn")?.addEventListener("click", openPortalModal);
document.getElementById("openPortalLink")?.addEventListener("click", (e)=>{ e.preventDefault(); openPortalModal(); });
document.getElementById("closePortal")?.addEventListener("click", closePortalModal);
document.getElementById("portalBackdrop")?.addEventListener("click", (e)=>{
  if (e.target.id === "portalBackdrop") closePortalModal();
});

document.querySelectorAll('#portalAuthScreen .tabs button[data-authtab]').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('#portalAuthScreen .tabs button[data-authtab]').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    const tab = btn.dataset.authtab;
    document.getElementById('portalLoginForm').style.display = tab === 'signin' ? '' : 'none';
    document.getElementById('portalSignupForm').style.display = tab === 'signup' ? '' : 'none';
  });
});

document.querySelectorAll('#portalSignupForm .id-toggle button[data-idmode]').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('#portalSignupForm .id-toggle button[data-idmode]').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    portalSignupIdMode = btn.dataset.idmode;
    const input = document.getElementById('portalSignupId');
    input.placeholder = portalSignupIdMode === 'phone' ? '04XX XX XX XX' : 'you@example.com';
    input.type = portalSignupIdMode === 'phone' ? 'tel' : 'email';
  });
});

function showPortalAuthScreen(message){
  const authEl = document.getElementById("portalAuthScreen");
  const mainEl = document.getElementById("portalMainScreen");
  if (authEl) authEl.style.display = "";
  if (mainEl) mainEl.style.display = "none";
  if (message){
    const el = document.getElementById("portalAuthNotice");
    if (el){ el.textContent = message; el.className = "form-msg"; el.classList.add("show","err"); }
  }
}
function showPortalMainScreen(){
  const authEl = document.getElementById("portalAuthScreen");
  const mainEl = document.getElementById("portalMainScreen");
  if (authEl) authEl.style.display = "none";
  if (mainEl) mainEl.style.display = "";
}

document.getElementById("portalLoginForm")?.addEventListener("submit", async (e)=>{
  e.preventDefault();
  const msg = document.getElementById("portalLoginMsg");
  msg.className = "form-msg"; msg.textContent = "";
  if (!SUPABASE_READY){
    msg.textContent = "Կայքը դեռ միացված չէ Supabase-ին։";
    msg.classList.add("show","err"); return;
  }
  const email = portalNormalizeIdentifier(document.getElementById("portalLoginId").value);
  const pass = document.getElementById("portalLoginPass").value;
  const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
  if (error){
    msg.textContent = "Մուտքը ձախողվեց՝ " + error.message;
    msg.classList.add("show","err"); return;
  }
  // onAuthStateChange (below) picks this up and renders the right screen
});

document.getElementById("portalSignupForm")?.addEventListener("submit", async (e)=>{
  e.preventDefault();
  const msg = document.getElementById("portalSignupMsg");
  msg.className = "form-msg"; msg.textContent = "";
  if (!SUPABASE_READY){
    msg.textContent = "Կայքը դեռ միացված չէ Supabase-ին։";
    msg.classList.add("show","err"); return;
  }
  const roleHint = document.querySelector('input[name="portalSignupRole"]:checked').value;
  const roleLabel = roleHint === "teacher" ? "Ուսուցիչ" : "Ծնող";
  const name = document.getElementById("portalSignupName").value.trim();
  const email = portalNormalizeIdentifier(document.getElementById("portalSignupId").value, portalSignupIdMode);
  const pass = document.getElementById("portalSignupPass").value;
  const { error } = await supabase.auth.signUp({
    email, password: pass,
    options: { data: { name: `[${roleLabel}] ${name}` } }
  });
  if (error){
    msg.textContent = "Սխալ՝ " + error.message;
    msg.classList.add("show","err"); return;
  }
  msg.textContent = "Հայտն ուղարկվեց ✔ Սպասեք ադմինիստրատորի հաստատմանը, ապա մուտք գործեք «Մուտք» ներդիրից։";
  msg.classList.add("show","ok");
  e.target.reset();
});

document.getElementById("portalSignOutBtn")?.addEventListener("click", ()=> supabase.auth.signOut());

async function handlePortalAuthChange(session){
  if (!session){
    portalUser = null; portalRole = null; portalUserName = null;
    showPortalAuthScreen();
    return;
  }
  let role = null;
  let queryError = null;
  const { data: profile, error: profileErr } = await supabase.from("profiles").select("role, name").eq("id", session.user.id).single();
  if (profileErr){
    queryError = profileErr;
  } else {
    role = profile ? profile.role : null;
    portalUserName = profile ? portalCleanName(profile.name) : null;
  }

  if (queryError){
    // A real database/network error, not just "no role assigned yet" —
    // show it plainly instead of masking it as a pending-approval message,
    // which would send someone chasing the wrong problem.
    portalUser = null; portalRole = null; portalUserName = null;
    await supabase.auth.signOut();
    showPortalAuthScreen("Սխալ՝ " + queryError.message);
    return;
  }
  if (!role){
    portalUser = null; portalRole = null; portalUserName = null;
    await supabase.auth.signOut();
    showPortalAuthScreen("Ձեր հաշիվը դեռ սպասում է ադմինիստրատորի հաստատմանը։");
    return;
  }
  if (role !== "teacher" && role !== "parent"){
    portalUser = null; portalRole = null; portalUserName = null;
    await supabase.auth.signOut();
    showPortalAuthScreen("Այս հաշիվն անձնակազմի հաշիվ է։ Խնդրում ենք օգտագործել «🔐 Անձնակազմի մուտք» կոճակը։");
    return;
  }

  portalUser = session.user;
  portalRole = role;
  showPortalMainScreen();
  if (portalRole === "teacher") renderPortalTeacherView();
  else renderPortalParentView();
}

if (SUPABASE_READY){
  supabase.auth.onAuthStateChange((_event, session) => { handlePortalAuthChange(session); });
}

async function renderPortalParentView(){
  document.getElementById("portalMainHeading").textContent = "👨‍👩‍👧 Իմ երեխան և հայտարարությունները";
  const content = document.getElementById("portalMainContent");
  content.innerHTML = `<p class="helper">Բեռնվում է…</p>`;
  try{
    const { data: links, error: linksErr } = await supabase.from("parent_links").select("*, registrations(*)").eq("parent_user_id", portalUser.id);
    if (linksErr) throw linksErr;
    if (!links || !links.length){
      content.innerHTML = `<div class="portal-empty-note">Ձեր հաշիվը դեռ կապակցված չէ երեխայի գրանցման հետ։ Դիմեք դպրոցի ադմինիստրատորին։</div>`;
      return;
    }
    const registrationIds = links.map(l=>l.registration_id);
    const { data: assignments, error: caErr } = await supabase
      .from("class_assignments")
      .select("*, schedule(*)")
      .in("registration_id", registrationIds);
    if (caErr) throw caErr;

    const assignmentsByReg = {};
    (assignments || []).forEach(a=>{ (assignmentsByReg[a.registration_id] ||= []).push(a); });

    // A clear summary per child first: their name, and exactly which
    // course(s) (with hours) they're actually placed in, or a plain
    // notice if they aren't placed in anything yet.
    const childSummaryHtml = links.map(l=>{
      const child = l.registrations;
      if (!child) return "";
      const childAssignments = assignmentsByReg[l.registration_id] || [];
      const coursesHtml = childAssignments.length
        ? childAssignments.map(a=> a.schedule
            ? `<span class="status-pill" style="margin:2px 6px 2px 0;">📚 ${escapeHtml(a.schedule.course||"")} · ${timeLabel(a.schedule.start_time)}–${timeLabel(a.schedule.end_time)}</span>`
            : "").join("")
        : `<span class="helper">Դեռ նշանակված չէ որևէ դասի</span>`;
      return `
        <div style="background:var(--card); border:1px solid var(--line); border-radius:12px; padding:14px 18px; margin-bottom:12px;">
          <strong>👶 ${escapeHtml(registrantDisplayName(child))}</strong>
          <div style="margin-top:8px;">${coursesHtml}</div>
        </div>`;
    }).join("");

    const allAssignments = Object.values(assignmentsByReg).flat();
    if (!allAssignments.length){
      content.innerHTML = childSummaryHtml + `<div class="portal-empty-note">Դեռ նշանակված չէ որևէ դասի։ Դիմեք դպրոցի ադմինիստրատորին։</div>`;
      return;
    }

    const scheduleIds = [...new Set(allAssignments.map(a=>a.schedule_id))];
    const { data: announcements, error: annErr } = await supabase
      .from("course_announcements")
      .select("*")
      .in("schedule_id", scheduleIds)
      .order("created_at", { ascending:false });
    if (annErr) throw annErr;

    const votingAnnouncementIds = (announcements || []).filter(a=>a.requires_vote).map(a=>a.id);
    let myVotes = {};
    if (votingAnnouncementIds.length){
      const { data: myVoteRows, error: myVotesErr } = await supabase
        .from("announcement_votes")
        .select("*")
        .eq("parent_user_id", portalUser.id)
        .in("announcement_id", votingAnnouncementIds);
      if (myVotesErr) throw myVotesErr;
      (myVoteRows || []).forEach(v=>{ myVotes[v.announcement_id] = v.vote; });
    }

    const scheduleById = {};
    allAssignments.forEach(a=>{ if (a.schedule) scheduleById[a.schedule_id] = a.schedule; });

    // Which teacher(s) teach each of these classes, and whether they've
    // chosen to share contact details. teacher_assignments.teacher_user_id
    // references auth.users, not public.profiles directly, so fetch the
    // profile separately rather than trying to auto-embed it.
    const { data: teacherAssigns, error: taAssignErr } = await supabase.from("teacher_assignments").select("*").in("schedule_id", scheduleIds);
    if (taAssignErr) console.warn("Could not load teacher_assignments for parent view (likely an RLS/migration issue):", taAssignErr.message);
    const teacherUserIds = [...new Set((teacherAssigns || []).map(t=>t.teacher_user_id))];
    let teacherProfilesById = {};
    let teacherContactById = {};
    if (teacherUserIds.length){
      const { data: profs, error: profsErr } = await supabase.from("profiles").select("*").in("id", teacherUserIds);
      if (profsErr) console.warn("Could not load teacher profiles for parent view (likely an RLS/migration issue):", profsErr.message);
      (profs || []).forEach(p=>{ teacherProfilesById[p.id] = p; });
      // RLS already only returns a row here if that teacher has switched
      // sharing on AND actually teaches one of this parent's own children's
      // classes — nothing further to check client-side.
      const { data: contacts, error: contactsErr } = await supabase.from("teacher_contact_prefs").select("*").in("teacher_user_id", teacherUserIds);
      if (contactsErr) console.warn("Could not load teacher_contact_prefs for parent view:", contactsErr.message);
      (contacts || []).forEach(c=>{ teacherContactById[c.teacher_user_id] = c; });
    }
    const teachersBySchedule = {};
    (teacherAssigns || []).forEach(t=>{ (teachersBySchedule[t.schedule_id] ||= []).push(t.teacher_user_id); });

    const announcementGroupsHtml = scheduleIds.map(sid=>{
      const sched = scheduleById[sid];
      if (!sched) return "";
      const teacherIds = teachersBySchedule[sid] || [];
      const teacherHtml = teacherIds.length ? teacherIds.map(tid=>{
        const prof = teacherProfilesById[tid];
        const name = portalCleanName(prof?.name) || prof?.email || "Ուսուցիչ";
        return `<button type="button" class="btn small" data-toggleteacher="${sid}-${tid}" style="padding:3px 10px; font-size:.8rem; margin-left:6px; background:rgba(255,255,255,.15); color:#fff; border:1px solid rgba(255,255,255,.35);">🧑‍🏫 ${escapeHtml(name)} ▾</button>`;
      }).join("") : "";
      const teacherDetailsHtml = teacherIds.map(tid=>{
        const contact = teacherContactById[tid];
        const detailLines = contact ? [
          contact.contact_phone ? `📞 ${escapeHtml(contact.contact_phone)}` : "",
          contact.contact_email ? `✉️ ${escapeHtml(contact.contact_email)}` : ""
        ].filter(Boolean) : [];
        return `<div data-teacherdetails="${sid}-${tid}" style="display:none; padding:14px 18px; background:var(--paper-dim); font-size:.85rem; border-bottom:1px dashed var(--line);">
          ${detailLines.length ? detailLines.join("<br>") : `<span class="helper">Ուսուցիչը դեռ չի կիսվել կոնտակտային տվյալներով։</span>`}
        </div>`;
      }).join("");
      const items = (announcements || []).filter(a=>a.schedule_id === sid);
      const body = items.length
        ? items.map(a=>{
            const myVote = myVotes[a.id];
            const voteUi = a.requires_vote ? `
              <div style="margin-top:10px; padding-top:10px; border-top:1px dashed var(--line);">
                <span class="helper" style="font-weight:600; display:block; margin-bottom:8px;">🗳️ Ուսուցիչը խնդրում է Ձեր պատասխանը՝</span>
                <div style="display:flex; gap:8px;" data-votegroup="${a.id}">
                  <button type="button" class="btn ${myVote === "yes" ? "apricot" : "ghost"} small" data-vote="yes" data-annid="${a.id}">✅ Այո</button>
                  <button type="button" class="btn ${myVote === "no" ? "apricot" : "ghost"} small" data-vote="no" data-annid="${a.id}">❌ Ոչ</button>
                </div>
                <div class="form-msg" data-votemsg="${a.id}"></div>
              </div>` : "";
            return `
            <div class="portal-announcement">
              <span class="a-date">${new Date(a.created_at).toLocaleDateString("hy-AM")}</span>
              <h3>${escapeHtml(a.title)}</h3>
              ${a.body ? `<p>${escapeHtml(a.body)}</p>` : ""}
              ${a.teacher_name ? `<div class="a-teacher">— ${escapeHtml(a.teacher_name)}</div>` : ""}
              ${voteUi}
            </div>`;
          }).join("")
        : `<div class="portal-announcement"><p class="helper">Դեռ հայտարարություններ չկան այս դասի համար։</p></div>`;
      return `
        <div class="course-group">
          <div class="course-group-head">📚 ${escapeHtml(sched.course||"")} <span style="font-weight:400; opacity:.85; font-size:.82rem;">(${timeLabel(sched.start_time)}–${timeLabel(sched.end_time)})</span>${teacherHtml}</div>
          <div class="course-group-body">${teacherDetailsHtml}${body}</div>
        </div>`;
    }).join("");

    content.innerHTML = childSummaryHtml + `<h3 style="margin:22px 0 14px;">📢 Հայտարարություններ</h3>` + announcementGroupsHtml;

    content.querySelectorAll("[data-toggleteacher]").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        const panel = content.querySelector(`[data-teacherdetails="${btn.dataset.toggleteacher}"]`);
        if (panel) panel.style.display = panel.style.display === "none" ? "" : "none";
      });
    });

    content.querySelectorAll("[data-vote]").forEach(btn=>{
      btn.addEventListener("click", async ()=>{
        const annId = btn.dataset.annid;
        const vote = btn.dataset.vote;
        const msgEl = content.querySelector(`[data-votemsg="${annId}"]`);
        msgEl.className = "form-msg"; msgEl.textContent = "";
        try{
          const { error } = await supabase.from("announcement_votes")
            .upsert({ announcement_id: annId, parent_user_id: portalUser.id, vote, voted_at: new Date().toISOString() }, { onConflict: "announcement_id,parent_user_id" });
          if (error) throw error;
          content.querySelectorAll(`[data-votegroup="${annId}"] [data-vote]`).forEach(b=>{
            b.classList.toggle("apricot", b.dataset.vote === vote);
            b.classList.toggle("ghost", b.dataset.vote !== vote);
          });
          msgEl.textContent = "Ձեր պատասխանն ընդունվեց ✔"; msgEl.classList.add("show","ok");
        }catch(err){
          msgEl.textContent = "Սխալ՝ " + err.message; msgEl.classList.add("show","err");
        }
      });
    });

    // Mark every announcement just shown as read by this parent, so the
    // teacher can see who has (and hasn't) viewed it. Re-marking on every
    // view just refreshes "last seen" — harmless and simpler than tracking
    // whether it was already marked.
    const announcementIds = (announcements || []).map(a=>a.id);
    if (announcementIds.length){
      supabase.from("announcement_reads")
        .upsert(announcementIds.map(id=>({ announcement_id: id, parent_user_id: portalUser.id })), { onConflict: "announcement_id,parent_user_id" })
        .then(({ error })=>{ if (error) console.warn("Could not mark announcements as read:", error.message); });
    }
  }catch(err){
    content.innerHTML = `<div class="portal-empty-note">Սխալ՝ ${err.message}</div>`;
  }
}

async function renderPortalTeacherView(){
  document.getElementById("portalMainHeading").textContent = "🧑‍🏫 Իմ դասերի հայտարարությունները";
  const content = document.getElementById("portalMainContent");
  content.innerHTML = `<p class="helper">Բեռնվում է…</p>`;
  try{
    const { data: myPrefs } = await supabase.from("teacher_contact_prefs").select("*").eq("teacher_user_id", portalUser.id).maybeSingle();
    const contactSettingsHtml = `
      <div class="portal-announcement" style="background:var(--paper-dim); margin-bottom:22px;">
        <h3 style="margin-top:0;">📞 Իմ կոնտակտային տվյալները ծնողների համար</h3>
        <p class="helper" style="margin-bottom:12px;">Ընտրովի է։ Եթե միացնեք, ծնողները կկարողանան տեսնել Ձեր լրացրած հեռախոսահամարը և/կամ էլ. հասցեն՝ սեղմելով Ձեր անվան կամ դասընթացի վրա։ Անջատած վիճակում ոչինչ չի ցուցադրվի։</p>
        <form id="teacherContactForm">
          <label style="display:flex; align-items:center; gap:8px; margin-bottom:12px; cursor:pointer;">
            <input type="checkbox" id="tc_share" style="width:auto;" ${myPrefs?.share_contact ? "checked" : ""}>
            <span>Կիսվել իմ կոնտակտային տվյալներով ծնողների հետ</span>
          </label>
          <div class="field-row">
            <div class="field"><label for="tc_phone">Հեռախոսահամար</label><input id="tc_phone" type="tel" value="${escapeHtml(myPrefs?.contact_phone || "")}"></div>
            <div class="field"><label for="tc_email">Էլ. հասցե</label><input id="tc_email" type="email" value="${escapeHtml(myPrefs?.contact_email || "")}"></div>
          </div>
          <button class="btn blue small" type="submit" style="margin-top:10px;">Պահպանել</button>
          <div class="form-msg" id="teacherContactMsg"></div>
        </form>
      </div>`;

    function wireTeacherContactForm(){
      document.getElementById("teacherContactForm")?.addEventListener("submit", async (e)=>{
        e.preventDefault();
        const msg = document.getElementById("teacherContactMsg");
        msg.className = "form-msg"; msg.textContent = "";
        try{
          const { error } = await supabase.from("teacher_contact_prefs").upsert({
            teacher_user_id: portalUser.id,
            share_contact: document.getElementById("tc_share").checked,
            contact_phone: document.getElementById("tc_phone").value.trim() || null,
            contact_email: document.getElementById("tc_email").value.trim() || null,
            updated_at: new Date().toISOString()
          }, { onConflict: "teacher_user_id" });
          if (error) throw error;
          msg.textContent = "Պահպանվեց ✔"; msg.classList.add("show","ok");
        }catch(err){
          msg.textContent = "Սխալ՝ " + err.message; msg.classList.add("show","err");
        }
      });
    }

    const { data: assigns, error: taErr } = await supabase
      .from("teacher_assignments")
      .select("*, schedule(*)")
      .eq("teacher_user_id", portalUser.id);
    if (taErr) throw taErr;
    if (!assigns || !assigns.length){
      content.innerHTML = contactSettingsHtml + `<div class="portal-empty-note">Ձեր հաշիվը դեռ կապակցված չէ որևէ դասի հետ։ Դիմեք դպրոցի ադմինիստրատորին։</div>`;
      wireTeacherContactForm();
      return;
    }

    const scheduleIds = assigns.map(a=>a.schedule_id);
    const { data: announcements, error: annErr } = await supabase
      .from("course_announcements")
      .select("*")
      .in("schedule_id", scheduleIds)
      .order("created_at", { ascending:false });
    if (annErr) throw annErr;

    const { data: classNotes, error: notesErr } = await supabase
      .from("class_notes")
      .select("*")
      .in("schedule_id", scheduleIds)
      .order("note_date", { ascending:false });
    if (notesErr) throw notesErr;

    // Roster: which students (with their registration info) are in each of
    // this teacher's classes, and which parent is connected to each one.
    const { data: rosters, error: rosterErr } = await supabase
      .from("class_assignments")
      .select("*, registrations(*)")
      .in("schedule_id", scheduleIds);
    if (rosterErr) throw rosterErr;

    const registrationIds = [...new Set((rosters || []).map(r=>r.registration_id))];
    let parentLinksData = [];
    let profilesById = {};
    if (registrationIds.length){
      const { data: pl, error: plErr } = await supabase
        .from("parent_links")
        .select("*")
        .in("registration_id", registrationIds);
      if (plErr) throw plErr;
      parentLinksData = pl || [];

      // parent_links.parent_user_id references auth.users, not public.profiles
      // directly — PostgREST can't auto-join across that, even though
      // profiles.id is the same value, so fetch profiles separately instead.
      const parentUserIds = [...new Set(parentLinksData.map(l=>l.parent_user_id))];
      if (parentUserIds.length){
        const { data: profs, error: profErr } = await supabase.from("profiles").select("*").in("id", parentUserIds);
        if (profErr) throw profErr;
        (profs || []).forEach(p=>{ profilesById[p.id] = p; });
      }
    }
    const parentsByReg = {};
    parentLinksData.forEach(l=>{
      const p = profilesById[l.parent_user_id];
      if (p) (parentsByReg[l.registration_id] ||= []).push(p);
    });

    // Read receipts: which connected parents have viewed each announcement.
    const announcementIds = (announcements || []).map(a=>a.id);
    let readsByAnnouncement = {};
    let votesByAnnouncement = {};
    if (announcementIds.length){
      const { data: reads, error: readsErr } = await supabase
        .from("announcement_reads")
        .select("*")
        .in("announcement_id", announcementIds);
      if (readsErr) throw readsErr;
      (reads || []).forEach(r=>{ (readsByAnnouncement[r.announcement_id] ||= new Set()).add(r.parent_user_id); });

      const { data: votes, error: votesErr } = await supabase
        .from("announcement_votes")
        .select("*")
        .in("announcement_id", announcementIds);
      if (votesErr) throw votesErr;
      (votes || []).forEach(v=>{ (votesByAnnouncement[v.announcement_id] ||= {})[v.parent_user_id] = v.vote; });
    }

    content.innerHTML = contactSettingsHtml + assigns.map(a=>{
      const sched = a.schedule;
      if (!sched) return "";
      const classRosterForParents = (rosters || []).filter(r=>r.schedule_id === a.schedule_id);
      // Every unique parent connected to a student in this specific class —
      // used to show a per-announcement "seen by" checklist below.
      const classParents = [];
      const seenParentIds = new Set();
      classRosterForParents.forEach(r=>{
        (parentsByReg[r.registration_id] || []).forEach(p=>{
          if (!seenParentIds.has(p.id)){ seenParentIds.add(p.id); classParents.push(p); }
        });
      });

      const items = (announcements || []).filter(x=>x.schedule_id === a.schedule_id);
      const list = items.length ? items.map(x=>{
        const readIds = readsByAnnouncement[x.id] || new Set();
        const seenHtml = classParents.length ? `
          <div style="margin-top:10px; padding-top:10px; border-top:1px dashed var(--line);">
            <span class="helper" style="font-weight:600;">👁️ Ովքեր են տեսել (${classParents.filter(p=>readIds.has(p.id)).length}/${classParents.length})՝</span>
            <div style="margin-top:6px; display:flex; flex-wrap:wrap; gap:6px;">
              ${classParents.map(p=>{
                const seen = readIds.has(p.id);
                return `<span class="status-pill" style="${seen ? "" : "background:var(--paper-dim); color:var(--ink-soft);"}">${seen ? "✅" : "⏳"} ${escapeHtml(portalCleanName(p.name) || p.email || "")}</span>`;
              }).join("")}
            </div>
          </div>` : `<p class="helper" style="margin-top:8px;">Դեռ ոչ մի ծնողի հաշիվ կապակցված չէ այս դասի ուսանողներին։</p>`;
        const votes = votesByAnnouncement[x.id] || {};
        const yesCount = classParents.filter(p=>votes[p.id] === "yes").length;
        const noCount = classParents.filter(p=>votes[p.id] === "no").length;
        const voteHtml = x.requires_vote ? `
          <div style="margin-top:10px; padding-top:10px; border-top:1px dashed var(--line);">
            <span class="helper" style="font-weight:600;">🗳️ Քվեարկություն՝ ✅ Այո ${yesCount} · ❌ Ոչ ${noCount} · ⏳ դեռ ${classParents.length - yesCount - noCount}</span>
            ${classParents.length ? `<div style="margin-top:6px; display:flex; flex-wrap:wrap; gap:6px;">
              ${classParents.map(p=>{
                const v = votes[p.id];
                const label = v === "yes" ? "✅ Այո" : v === "no" ? "❌ Ոչ" : "⏳ դեռ չի քվեարկել";
                return `<span class="status-pill" style="${v ? "" : "background:var(--paper-dim); color:var(--ink-soft);"}">${escapeHtml(portalCleanName(p.name) || p.email || "")} — ${label}</span>`;
              }).join("")}
            </div>` : ""}
          </div>` : "";
        return `
        <div class="portal-announcement">
          <span class="a-date">${new Date(x.created_at).toLocaleDateString("hy-AM")}</span>
          <h3>${escapeHtml(x.title)}</h3>
          ${x.body ? `<p>${escapeHtml(x.body)}</p>` : ""}
          <div class="a-actions">
            <button class="btn ghost small" data-editann="${x.id}">Խմբագրել</button>
            <button class="btn danger small" data-delann="${x.id}">Ջնջել</button>
            <button class="btn blue small" data-shareann="${x.id}" data-sharecourse="${escapeHtml(sched.course||"")}" data-sharetitle="${escapeHtml(x.title||"")}" data-sharebody="${escapeHtml(x.body||"")}">📤 Կիսվել</button>
          </div>
          ${seenHtml}
          ${voteHtml}
        </div>`;
      }).join("") : `<div class="portal-announcement"><p class="helper">Դեռ հայտարարություններ չկան։</p></div>`;

      const classRoster = (rosters || []).filter(r=>r.schedule_id === a.schedule_id);
      const rosterRows = classRoster.length ? classRoster.map(r=>{
        const student = r.registrations;
        if (!student) return "";
        const parents = parentsByReg[r.registration_id] || [];
        const parentText = parents.length
          ? parents.map(p=>`<button type="button" class="btn ghost small" data-toggleparent="${r.registration_id}" style="padding:4px 10px; font-size:.82rem;">${escapeHtml(portalCleanName(p.name) || p.email || "")} ▾</button>`).join(" ")
          : `<span class="helper">Ծնողի հաշիվ դեռ կապակցված չէ</span>`;
        const detailsHtml = parents.length ? `
          <div data-parentdetails="${r.registration_id}" style="display:none; grid-column:1 / -1; margin-top:8px; padding:10px 12px; background:var(--paper-dim); border-radius:10px; font-size:.85rem;">
            <div style="font-weight:600; margin-bottom:6px;">📞 Կապի տվյալներ</div>
            ${parents.map(p=>`<div>${escapeHtml(portalCleanName(p.name) || "Ծնող")} — ${p.email ? escapeHtml(p.email) : "—"}</div>`).join("")}
            ${student.mother ? `<div style="margin-top:4px;">Մայր՝ ${escapeHtml(student.mother)}</div>` : ""}
            ${student.father ? `<div>Հայր՝ ${escapeHtml(student.father)}</div>` : ""}
          </div>` : "";
        return `<div class="roster-row-grid">
          <span><strong>${escapeHtml(registrantDisplayName(student))}</strong></span>
          <span style="text-align:right;">${parentText}</span>
          ${detailsHtml}
        </div>`;
      }).join("") : `<p class="helper">Դեռ ուսանողներ նշանակված չեն այս դասին։</p>`;

      const myNotes = (classNotes || []).filter(n=>n.schedule_id === a.schedule_id);
      const notesListHtml = myNotes.length ? myNotes.map(n=>{
        const dateLabel = new Date(n.note_date + "T00:00:00").toLocaleDateString("hy-AM");
        const shareText = `📚 ${sched.course||""} (${dateLabel})\n\n${n.content}`;
        return `<div class="portal-announcement">
          <span class="a-date">${dateLabel}</span>
          <p style="white-space:pre-line;">${escapeHtml(n.content)}</p>
          <div class="a-actions">
            <button class="btn ghost small" data-editnote="${n.id}">Խմբագրել</button>
            <button class="btn danger small" data-delnote="${n.id}">Ջնջել</button>
            <button class="btn blue small" data-sharenote data-sharetext="${escapeHtml(shareText)}">📤 Կիսվել փոխարինող ուսուցչի հետ</button>
          </div>
        </div>`;
      }).join("") : `<div class="portal-announcement"><p class="helper">Դեռ նշումներ չկան։</p></div>`;

      return `
        <div class="course-group">
          <div class="course-group-head">📚 ${escapeHtml(sched.course||"")} <span style="font-weight:400; opacity:.85; font-size:.82rem;">(${timeLabel(sched.start_time)}–${timeLabel(sched.end_time)})</span></div>
          <div class="course-group-body">
            <div class="portal-announcement">
              <h3 style="margin-top:0;">👨‍👩‍👧 Ուսանողներ և ծնողներ (${classRoster.length})</h3>
              ${rosterRows}
            </div>
            <div class="portal-announcement" style="background:var(--paper-dim);">
              <form data-postform="${a.schedule_id}">
                <div class="field"><label>Վերնագիր</label><input data-field="title" required></div>
                <div class="field" style="margin-top:10px;"><label>Տեքստ</label><textarea data-field="body" rows="3"></textarea></div>
                <label style="display:flex; align-items:center; gap:8px; margin-top:10px; cursor:pointer;">
                  <input type="checkbox" data-field="requiresVote" style="width:auto;">
                  <span class="helper" style="margin:0;">🗳️ Այս հայտարարությունը պահանջում է Այո/Ոչ քվեարկություն ծնողներից</span>
                </label>
                <button class="btn apricot small" type="submit" style="margin-top:10px;">Հրապարակել</button>
                <div class="form-msg" data-postmsg></div>
              </form>
            </div>
            ${list}
            <h3 style="margin:22px 0 4px;">📝 Դասի նշումներ (ուսուցչի համար, ծնողները չեն տեսնում)</h3>
            <p class="helper" style="margin-bottom:14px;">Գրեք, թե ինչ եք անցել այս դասին։ Եթե բացակայեք հաջորդ դասից, կարող եք կիսվել այս նշումով փոխարինող ուսուցչի հետ՝ WhatsApp-ով կամ որևէ այլ եղանակով։</p>
            <div class="portal-announcement" style="background:var(--paper-dim);">
              <form data-noteform="${a.schedule_id}">
                <div class="field"><label>Ամսաթիվ</label><input type="date" data-field="date" value="${new Date().toISOString().slice(0,10)}" required></div>
                <div class="field" style="margin-top:10px;"><label>Ինչ եք անցել այս դասին</label><textarea data-field="content" rows="3" required></textarea></div>
                <button class="btn apricot small" type="submit" style="margin-top:10px;">Պահպանել</button>
                <div class="form-msg" data-notemsg></div>
              </form>
            </div>
            ${notesListHtml}
          </div>
        </div>`;
    }).join("");

    wireTeacherContactForm();

    content.querySelectorAll("[data-toggleparent]").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        const panel = content.querySelector(`[data-parentdetails="${btn.dataset.toggleparent}"]`);
        if (panel) panel.style.display = panel.style.display === "none" ? "" : "none";
      });
    });

    content.querySelectorAll("[data-postform]").forEach(form=>{
      form.addEventListener("submit", async (e)=>{
        e.preventDefault();
        const scheduleId = form.dataset.postform;
        const msgEl = form.querySelector("[data-postmsg]");
        msgEl.className = "form-msg"; msgEl.textContent = "";
        const title = form.querySelector('[data-field="title"]').value.trim();
        const body = form.querySelector('[data-field="body"]').value.trim();
        const requiresVote = form.querySelector('[data-field="requiresVote"]').checked;
        try{
          const { error } = await supabase.from("course_announcements").insert({
            schedule_id: scheduleId, title, body: body || null, requires_vote: requiresVote,
            teacher_user_id: portalUser.id, teacher_name: portalUserName || portalUser.email
          });
          if (error) throw error;
          renderPortalTeacherView();
        }catch(err){
          msgEl.textContent = "Սխալ՝ " + err.message; msgEl.classList.add("show","err");
        }
      });
    });
    content.querySelectorAll("[data-delann]").forEach(b=>{
      b.addEventListener("click", async ()=>{
        if (!confirm("Ջնջե՞լ այս հայտարարությունը։")) return;
        await supabase.from("course_announcements").delete().eq("id", b.dataset.delann);
        renderPortalTeacherView();
      });
    });
    content.querySelectorAll("[data-shareann]").forEach(b=>{
      b.addEventListener("click", ()=>{
        const text = `📚 ${b.dataset.sharecourse}\n\n${b.dataset.sharetitle}${b.dataset.sharebody ? "\n" + b.dataset.sharebody : ""}`;
        shareTextViaAppOrWhatsApp(text);
      });
    });

    content.querySelectorAll("[data-editann]").forEach(b=>{
      b.addEventListener("click", async ()=>{
        const newTitle = prompt("Նոր վերնագիր.");
        if (newTitle === null) return;
        const newBody = prompt("Նոր տեքստ.");
        if (newBody === null) return;
        await supabase.from("course_announcements").update({
          title: newTitle.trim(), body: newBody.trim() || null, updated_at: new Date().toISOString(),
          teacher_name: portalUserName || portalUser.email
        }).eq("id", b.dataset.editann);
        renderPortalTeacherView();
      });
    });

    content.querySelectorAll("[data-noteform]").forEach(form=>{
      form.addEventListener("submit", async (e)=>{
        e.preventDefault();
        const scheduleId = form.dataset.noteform;
        const msgEl = form.querySelector("[data-notemsg]");
        msgEl.className = "form-msg"; msgEl.textContent = "";
        const date = form.querySelector('[data-field="date"]').value;
        const content_ = form.querySelector('[data-field="content"]').value.trim();
        try{
          const { error } = await supabase.from("class_notes").insert({
            schedule_id: scheduleId, note_date: date, content: content_, teacher_user_id: portalUser.id
          });
          if (error) throw error;
          renderPortalTeacherView();
        }catch(err){
          msgEl.textContent = "Սխալ՝ " + err.message; msgEl.classList.add("show","err");
        }
      });
    });
    content.querySelectorAll("[data-delnote]").forEach(b=>{
      b.addEventListener("click", async ()=>{
        if (!confirm("Ջնջե՞լ այս նշումը։")) return;
        await supabase.from("class_notes").delete().eq("id", b.dataset.delnote);
        renderPortalTeacherView();
      });
    });
    content.querySelectorAll("[data-editnote]").forEach(b=>{
      b.addEventListener("click", async ()=>{
        const newContent = prompt("Նոր տեքստ.");
        if (newContent === null || !newContent.trim()) return;
        await supabase.from("class_notes").update({
          content: newContent.trim(), updated_at: new Date().toISOString()
        }).eq("id", b.dataset.editnote);
        renderPortalTeacherView();
      });
    });
    content.querySelectorAll("[data-sharenote]").forEach(b=>{
      b.addEventListener("click", ()=> shareTextViaAppOrWhatsApp(b.dataset.sharetext));
    });
  }catch(err){
    content.innerHTML = `<div class="portal-empty-note">Սխալ՝ ${err.message}</div>`;
  }
}

// initial load
renderTimeline("hy");
renderClassesList("hy");
updateHistoryToggleLabel();
const linkedLang = new URLSearchParams(location.search).get("lang");
if (linkedLang !== "hy" && SUPPORTED_LANGS.includes(linkedLang)) applyLang(linkedLang); // a shared link opens in the sender's language
if (currentLinkItem()) openFromAddress(); else leaveItemView();
loadFeed();
loadGallery();
loadAlbums();
loadCustomSections();
loadSiteContent();
loadSchedule();
loadStaff();
loadYearCalDisplay();
renderCalendar();
loadRegistrationCourses();
