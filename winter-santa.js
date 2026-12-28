/* Santa Claus (Ձմեռ Պապ) and his reindeer, flying around the screen in the winter edition.
   They drift along when the page scrolls and then catch up. Started by winter.js:
   window.startSanta() returns a function: call it with true to fly, false to stop. */
window.startSanta = () => {
  const deer = (step, lead) => {
    // two-part legs: [hip x, hip y, phase]
    const leg = (x, y, ph, far) => {
      const a = Math.sin(step + ph) * .85, b = a + (x > 60 ? -.5 : .55) - Math.cos(step + ph) * .45;
      const kx = x + Math.sin(a) * 17, ky = y + Math.cos(a) * 17, fx = kx + Math.sin(b) * 17, fy = ky + Math.cos(b) * 17;
      return `<path d="M${x} ${y}L${kx} ${ky}L${fx} ${fy}" stroke="${far ? "#6E4527" : "#935F37"}" stroke-width="5.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${fx}" cy="${fy}" r="3.400" fill="#3A2416"/>`;
    };
    const antler = (dx, c) => `<path d="M${96 + dx} 27C${90 + dx} 19 ${88 + dx} 12 ${91 + dx} 3M${91.500 + dx} 19C${86 + dx} 17 ${82 + dx} 13 ${81 + dx} 7M${89.500 + dx} 11C${94 + dx} 10 ${97 + dx} 7 ${98 + dx} 3" stroke="${c}" stroke-width="2.800" fill="none" stroke-linecap="round"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="420" viewBox="0 0 128 112">
      <defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B98050"/><stop offset=".62" stop-color="#A06A3F"/><stop offset="1" stop-color="#DDBB92"/></linearGradient>
      <radialGradient id="n"><stop offset="0" stop-color="#FF5A48" stop-opacity=".85"/><stop offset="1" stop-color="#FF5A48" stop-opacity="0"/></radialGradient></defs>
      ${leg(38, 68, 2.6, 1)}${leg(76, 68, .5, 1)}${antler(5, "#8A6A45")}
      <path d="M27 54C19 49 17 43 21 40C27 41 31 46 32 51Z" fill="#F4E6D2"/>
      <path d="M27 58C27 47 38 45 50 47C60 48 69 47 75 41C80 35 84 27 91 25C98 23 104 27 108 33L117 39C120 42 118 47 113 47L101 47C96 49 93 54 91 60C89 71 80 75 70 74L42 74C32 74 27 68 27 58Z" fill="url(#b)"/>
      <path d="M76 46C82 50 88 50 92 48C91 55 89 62 85 66C78 62 75 54 76 46Z" fill="#E9D3B4" opacity=".75"/>
      <path d="M92 28C86 25 82 26 80 29C84 33 89 33 93 31Z" fill="#8A5833"/>
      <circle cx="103" cy="34" r="2.200" fill="#22140B"/><circle cx="103.700" cy="33.300" r=".7" fill="#fff"/>
      ${lead ? `<circle cx="117.500" cy="41" r="10" fill="url(#n)"/><circle cx="117.500" cy="41" r="4.200" fill="#E3281C"/><circle cx="116.300" cy="39.600" r="1.200" fill="#fff" opacity=".8"/>` : `<circle cx="117.300" cy="41" r="2.800" fill="#2B1A10"/>`}
      ${antler(0, "#C9A26B")}
      <path d="M78 41C82 46 88 49 94 49" stroke="#B3202C" stroke-width="5" fill="none"/><circle cx="86.500" cy="50" r="3" fill="#F5C445"/>
      <path d="M57 47C59 56 59 66 57 74" stroke="#B3202C" stroke-width="4.500" fill="none"/><circle cx="58.500" cy="55" r="2.200" fill="#F5C445"/>
      ${leg(33, 68, 3.4)}${leg(81, 68, 0)}</svg>`;
  };
  const ray = Array.from({ length: 8 }, (_, i) => `<path d="M0 0C3 -3 3 -7 0 -9.500" transform="rotate(${i * 45})" stroke="#F5C445" stroke-width="1.900" fill="none" stroke-linecap="round"/>`).join("");
  const sleigh = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="560" viewBox="0 0 160 140">
    <defs><linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D93240"/><stop offset="1" stop-color="#8E1522"/></linearGradient>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B98A4E"/><stop offset="1" stop-color="#7A5227"/></linearGradient></defs>
    <path d="M14 66C4 46 16 26 37 28C35 23 37 19 43 19C49 19 51 23 48 28C64 34 70 52 62 72Z" fill="url(#g)"/>
    <path d="M36 28C40 31 45 31 49 28" stroke="#F5C445" stroke-width="3.500" fill="none" stroke-linecap="round"/>
    <rect x="50" y="44" width="17" height="24" rx="2" fill="#1F6B57"/><path d="M58.500 44V68M50 52H67" stroke="#F5C445" stroke-width="3"/>
    <path d="M70 86C67 64 74 48 88 47C103 47 110 62 109 86Z" fill="#CF2B38"/>
    <path d="M85 49C83 62 83 74 85 86" stroke="#fff" stroke-width="6.500" opacity=".96"/>
    <path d="M71 74H109V80H71Z" fill="#26190F"/><rect x="85" y="73" width="9" height="8" rx="1.500" fill="none" stroke="#F5C445" stroke-width="2.200"/>
    <path d="M85 57C93 65 102 66 113 62" stroke="#B5222F" stroke-width="11.500" fill="none" stroke-linecap="round"/><path d="M112 57L114 67" stroke="#fff" stroke-width="5.500" stroke-linecap="round"/><circle cx="119" cy="61" r="5.500" fill="#26392F"/>
    <circle cx="93" cy="35" r="12.500" fill="#F3C5A2"/>
    <path d="M80 37C78 53 88 62 98 60C107 57 109 48 106 40C101 44 97 42 95 39C89 43 84 41 80 37Z" fill="#fff"/><path d="M95 41C99 38 104 39 107 41C104 45 98 45 95 41Z" fill="#F1F3F3"/>
    <circle cx="105.500" cy="36" r="3.200" fill="#E79B7C"/><circle cx="100" cy="32" r="1.700" fill="#22140B"/><path d="M97 28.500C99 27 101 27 103 28" stroke="#fff" stroke-width="2.200" fill="none" stroke-linecap="round"/>
    <path d="M80 27C80 13 93 7 102 17L105 26Z" fill="#CF2B38"/><path d="M92 11C82 4 71 8 66 18C73 15 79 17 82 23Z" fill="#B5222F"/>
    <path d="M79 27.500C88 22.500 98 22.500 106 26.500" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="66" cy="20" r="5.500" fill="#fff"/>
    <path d="M7 52C5 46 11 42 16 46C24 52 24 64 38 67C62 71 92 72 112 70C126 69 130 60 141 60C149 60 152 68 146 72C143 86 134 100 116 102H40C20 102 11 80 7 52Z" fill="url(#r)"/>
    <path d="M7 52C5 46 11 42 16 46C24 52 24 64 38 67C62 71 92 72 112 70C126 69 130 60 141 60C149 60 152 68 146 72" stroke="#F5C445" stroke-width="3.600" fill="none" stroke-linecap="round"/>
    <path d="M27 92C50 97 100 97 126 90" stroke="#F5C445" stroke-width="2" fill="none" opacity=".8"/>
    <g transform="translate(74 84)">${ray}</g>
    <path d="M44 102L40 117M104 102L108 117" stroke="#C99430" stroke-width="4"/><path d="M18 117H124C142 117 150 106 147 96" stroke="#F0BC48" stroke-width="4.600" fill="none" stroke-linecap="round"/></svg>`;

  const canvas = document.createElement("canvas"); canvas.className = "w-santa"; canvas.setAttribute("aria-hidden", "true"); document.body.append(canvas);
  const g = canvas.getContext("2d"), STEPS = 10, TAU = Math.PI * 2;
  const load = svg => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = "data:image/svg+xml," + encodeURIComponent(svg); });
  let W, H, dpr, size, team, art = null, sprites = null, parts, trail, goal, side = 1, dir = 0;
  let on = false, raf = 0, last = 0, time = 0, shade = 1, lastY = scrollY; const stars = [];

  const sprite = (img, w, h) => { const c = document.createElement("canvas"); c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); return c; };
  function measure() {
    const w = innerWidth, h = innerHeight; if (w === W && h === H) return;
    // phones resize while scrolling (address bar): keep flying, only adapt the drawing area
    const fresh = w !== W; W = w; H = h; dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    if (!fresh) return;
    size = W < 640 ? .5 : W < 1100 ? .68 : .82; team = W < 640 ? 2 : 3;
    sprites = null; if (art) cut();
    reset();
  }
  function cut() { sprites = { sleigh: sprite(art[0], 160 * size, 140 * size), deer: art.slice(1).map(i => sprite(i, 128 * size, 112 * size)) }; }
  function reset() {
    // starts just outside the left edge
    trail = []; for (let i = 0; i < 260; i++) trail.push([-20 - i * 4, H * .3]);
    parts = Array.from({ length: team + 1 }, () => ({ face: 1 })); side = 1; dir = 0; aim();
  }
  // Goals alternate between the sides, mostly high or low, so the middle stays free for reading
  // and always below the menu bar.
  const room = () => { const t = Math.max(0, document.querySelector("header.site")?.getBoundingClientRect().bottom || 0) + 78 * size; return [t, Math.max(t + 60, H - 70 * size)]; };
  function aim() { const [t, b] = room(); goal = [W * (side > 0 ? .9 : .1), t + (b - t) * (Math.random() < .5 ? Math.random() * .16 : .78 + Math.random() * .2)]; }

  function fly(dt) {
    const s = scrollY, dy = Math.max(-H, Math.min(H, s - lastY)); lastY = s;
    if (dy) for (const p of trail) p[1] -= dy * .4; // left behind by the scrolling page…
    const p = trail[0];
    const [top, bottom] = room(), off = Math.max(0, top - p[1], p[1] - bottom);
    if (off > H * .35) { const d = (p[1] < 0 ? -1 : 1) * (off - H * .35); for (const q of trail) q[1] -= d; }
    const gx = goal[0] - p[0], gy = goal[1] - p[1];
    if (gx * side < 30) { side = -side; aim(); }
    let turn = Math.atan2(gy / .55, gx) - dir; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    dir += Math.max(-1.5 * dt, Math.min(1.5 * dt, turn));
    const v = (W < 640 ? 62 : 105) + off * .9;     // …and then they hurry to catch up
    let nx = p[0] + Math.cos(dir) * v * dt, ny = p[1] + (Math.sin(dir) * .55 * v + (off ? (p[1] < H / 2 ? 1 : -1) * (30 + off * 2) : 0)) * dt;
    ny = Math.min(Math.max(ny, -H), H * 2);
    const step = Math.hypot(nx - trail[1][0], ny - trail[1][1]);
    if (step > 4) { trail.unshift([nx, ny]); if (trail.length > 420) trail.pop(); } else { p[0] = nx; p[1] = ny; }
  }
  function at(dist) { // point and direction this far behind the front reindeer
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1], b = trail[i], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (d >= dist && d) { const k = dist / d, c = trail[Math.min(i + 7, trail.length - 1)], f = trail[Math.max(i - 7, 0)]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, f[0] - c[0], f[1] - c[1]]; }
      dist -= d;
    }
    const e = trail[trail.length - 1]; return [e[0], e[1], 1, 0];
  }
  function draw(dt) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    // less visible while somebody is filling in a form
    const busy = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
    shade += ((busy ? .12 : 1) - shade) * Math.min(1, dt * 4); canvas.style.opacity = shade.toFixed(2);
    const gap = 98 * size, spots = parts.map((q, i) => {
      const [x, y, dx, dy] = at(i * gap + (i === team ? 26 * size : 0));
      if (Math.abs(dx) > 4) q.face += (Math.sign(dx) - q.face) * Math.min(1, dt * 5);
      const tilt = Math.max(-.32, Math.min(.32, Math.atan2(dy, Math.abs(dx) + 12) * .7));
      return { x, y: y + Math.sin(time * 2.4 - i * .9) * 5 * size, face: Math.abs(q.face) < .14 ? .14 * (Math.sign(q.face) || 1) : q.face, tilt };
    });
    const point = (s, x, y) => { const X = x * size, Y = y * size, c = Math.cos(s.tilt), n = Math.sin(s.tilt); return [s.x + (X * c - Y * n) * s.face, s.y + X * n + Y * c]; };
    // glittering trail behind the sleigh
    const tail = spots[team];
    if (tail.x > -80 && tail.x < W + 80 && stars.length < 70 && Math.random() < dt * 26) { const [x, y] = point(tail, -62, 44); stars.push({ x, y, vx: (Math.random() - .5) * 16, vy: 8 + Math.random() * 18, t: 0, r: (1.4 + Math.random() * 2.2) * (size + .3), c: Math.random() < .6 ? "#F5C445" : "#E8F4FF" }); }
    for (let i = stars.length; i--;) {
      const p = stars[i]; p.t += dt / 1.7; if (p.t >= 1) { stars.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; const r = p.r * (1 - p.t * .5) * (.75 + .25 * Math.sin(p.t * 22));
      g.globalAlpha = 1 - p.t; g.fillStyle = p.c; g.beginPath(); g.moveTo(p.x, p.y - r * 2); g.quadraticCurveTo(p.x, p.y, p.x + r * 2, p.y); g.quadraticCurveTo(p.x, p.y, p.x, p.y + r * 2); g.quadraticCurveTo(p.x, p.y, p.x - r * 2, p.y); g.quadraticCurveTo(p.x, p.y, p.x, p.y - r * 2); g.fill();
    }
    g.globalAlpha = 1;
    for (let i = team; i >= 0; i--) {
      const s = spots[i], pic = i === team ? sprites.sleigh : sprites.deer[(i ? 0 : STEPS) + ((Math.floor(time * 13 - i * 3) % STEPS) + STEPS) % STEPS];
      const w = (i === team ? 160 : 128) * size, h = (i === team ? 140 : 112) * size;
      g.save(); g.translate(s.x, s.y); g.scale(s.face, 1); g.rotate(s.tilt); g.drawImage(pic, -w / 2, -h / 2, w, h); g.restore();
    }
    // reins: from Santa's hand along every reindeer
    g.strokeStyle = "#8E1522"; g.lineWidth = Math.max(1.2, 2 * size); g.lineCap = "round"; g.beginPath();
    let a = point(tail, 39, -9);
    for (let i = team - 1; i >= 0; i--) { const s = spots[i], b = point(s, -6, 0), c = point(s, 20, -9); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 9 * size, ...b); g.lineTo(...c); a = c; }
    g.stroke();
  }
  function tick(now) {
    raf = 0; if (!on || document.hidden) { last = 0; return; }
    const dt = last ? Math.min((now - last) / 1000, .05) : .016; last = now; time += dt;
    fly(dt); draw(dt); raf = requestAnimationFrame(tick);
  }
  const go = () => { if (on && sprites && !raf && !document.hidden) { last = 0; lastY = scrollY; raf = requestAnimationFrame(tick); } };
  addEventListener("resize", measure); document.addEventListener("visibilitychange", go);
  measure();
  Promise.all([load(sleigh), ...[0, 1].flatMap(l => Array.from({ length: STEPS }, (_, i) => load(deer(i / STEPS * TAU, l))))]).then(a => { if (a.every(Boolean)) { art = a; cut(); go(); } });
  return v => { on = v; canvas.hidden = !v; if (v) go(); };
};
