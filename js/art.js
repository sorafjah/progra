/* 絵は全部ここで描く。舞台は 900×520 の座標 */
const Art = (() => {
  const INK = '#22305A', OR = '#F47B34', WH = '#FFFFFF', RED = '#CF3527', TEA = '#8DB63C', TEAL = '#2C8C99';
  const P2 = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ez = t => { t = cl(t); return t * t * (3 - 2 * t); }, seg = (t, a, b) => ez((t - a) / (b - a));
  const mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  let c;
  function rr(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
  function fs(f, lw = 5) { if (f) { c.fillStyle = f; c.fill(); } if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(); } }
  function path(d) { return new Path2D(d); }
  function pf(d, f, lw = 5) { const p = path(d); if (f) { c.fillStyle = f; c.fill(p); } if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(p); } }
  function circ(x, y, r, f, lw = 5) { c.beginPath(); c.arc(x, y, r, 0, P2); fs(f, lw); }
  function ell(x, y, a, b, f, lw = 5) { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, P2); fs(f, lw); }
  function at(x, y, fn, s = 1, rot = 0) { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s, s); fn(); c.restore(); }

  /* ---- 小物（原点＝底の中央。ごはん類は中心） ---- */
  const cup = (fill = 0) => {
    pf('M-34 -72 L34 -72 L26 0 L-26 0 Z', '#F4FBFF');
    if (fill) { pf(fill > 1 ? 'M-34 -72 L34 -72 L26 0 L-26 0 Z' : 'M-31 -52 L31 -52 L26 0 L-26 0 Z', TEA, 0); pf('M-34 -72 L34 -72 L26 0 L-26 0 Z', null); }
  };
  const bottle = (closed, hasCap = 1) => {
    rr(-32, -120, 64, 120, 14); fs('#D8EBBB');
    pf('M-32 -84 H32 V-14 Q32 0 18 0 H-18 Q-32 0 -32 -14 Z', TEA, 0); rr(-32, -120, 64, 120, 14); fs(null);
    rr(-24, -72, 48, 42, 5); fs(WH, 4); pf('M-8 -40 Q-14 -60 8 -62 Q12 -44 -8 -40 Z', TEAL, 3);
    rr(-14, -140, 28, 20, 3); fs('#D8EBBB'); if (closed) { rr(-20, -158, 40, 24, 5); fs(RED); }
  };
  const puddle = (w = 1) => { pf(`M${-95 * w} 0 Q${-90 * w} -16 ${-40 * w} -13 Q0 -24 ${45 * w} -14 Q${100 * w} -14 ${96 * w} 2 Q${70 * w} 18 0 14 Q${-80 * w} 18 ${-95 * w} 0 Z`, TEA, 4); };
  const ume = () => { circ(0, 0, 15, RED, 4); c.beginPath(); c.arc(-4, -4, 5, Math.PI, 4.6); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); };
  const rice = o => { /* ごはん・おにぎり */
    o = o || {};
    if (o.shaped) pf('M0 -58 Q12 -58 20 -44 L56 22 Q64 44 42 46 L-42 46 Q-64 44 -56 22 L-20 -44 Q-12 -58 0 -58 Z', WH);
    else { pf('M-52 18 Q-64 -4 -44 -18 Q-40 -44 -12 -40 Q8 -56 28 -36 Q54 -32 50 -8 Q68 14 46 28 Q20 42 -8 34 Q-40 42 -52 18 Z', WH);
      c.strokeStyle = '#B9C6D8'; c.lineWidth = 3; [[-24, -12], [8, -22], [26, 4], [-6, 14], [-30, 10]].forEach(p => { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 8, p[1] + 3); c.stroke(); }); }
    if (o.nori === 1) { o.shaped ? pf('M-24 6 H24 V46 H-24 Z', '#1F3B35', 4) : pf('M-26 -10 L28 -14 L30 34 L-22 36 Z', '#1F3B35', 4); }
    if (o.nori === 2) pf('M-40 10 L-26 -6 L-14 6 L0 -12 L12 4 L28 -8 L42 12 L30 24 L40 40 L16 36 L2 46 L-12 34 L-32 44 L-28 24 Z', '#1F3B35', 4);
    if (o.ume === 1) at(0, -14, ume, .8);
    if (o.ume === 2) at(0, o.shaped ? -68 : -52, ume, 1.1);
  };
  const nori = () => { rr(-26, -20, 52, 40, 3); fs('#1F3B35', 4); c.strokeStyle = '#4F7A6B'; c.lineWidth = 2; for (let i = -14; i < 20; i += 14) { c.beginPath(); c.moveTo(-18, i - 2); c.lineTo(18, i - 2); c.stroke(); } };
  const plate = () => { ell(0, -8, 84, 17, WH); ell(0, -10, 52, 8, '#DCE8F2', 3); };
  const ohitsu = () => { rr(-62, -72, 124, 72, 12); fs('#D9A766'); c.fillStyle = '#A87436'; c.fillRect(-60, -52, 120, 9); c.fillRect(-60, -20, 120, 9); pf('M-54 -72 Q-46 -108 0 -106 Q46 -108 54 -72 Z', WH); };
  const jar = () => { rr(-36, -58, 72, 58, 10); fs('#F3DCD8'); at(-14, -20, ume, .9); at(14, -20, ume, .9); at(0, -42, ume, .9); rr(-40, -72, 80, 16, 5); fs(TEAL); };
  const box = () => { at(0, -44, nori, 1); rr(-40, -36, 80, 36, 5); fs('#E8B93C'); };
  const sock = () => { pf('M-20 -58 H16 V-20 L42 -8 Q56 2 46 14 Q40 20 30 20 L-6 14 Q-22 8 -20 -10 Z', '#F2F6FF'); c.fillStyle = '#4C7BD9'; c.fillRect(-17, -47, 31, 9); c.fillRect(-17, -30, 31, 9); };
  const shoe = () => { pf('M-26 -26 H14 L24 -8 Q56 -8 56 14 L56 20 H-26 Z', RED); pf('M-28 14 H58 V24 H-28 Z', WH, 4); c.strokeStyle = WH; c.lineWidth = 4; c.beginPath(); c.moveTo(12, -10); c.lineTo(24, -16); c.moveTo(18, 0); c.lineTo(32, -6); c.stroke(); };
  /* 足：はいた順に重ねる */
  function foot(f) {
    const k = f.join();
    c.fillStyle = OR; rr(-15, -80, 26, 70, 6); fs('#AEBBD0');
    if (k === '') { pf('M-20 -16 H14 L30 -4 Q52 2 50 20 H-20 Z', '#D3DCEA'); }
    else if (k === 'sock') sock();
    else if (k === 'shoe') shoe();
    else if (k === 'sock,shoe') { pf('M-19 -56 H15 V-20 H-19 Z', '#F2F6FF'); c.fillStyle = '#4C7BD9'; c.fillRect(-16, -46, 28, 9); shoe(); }
    else { pf('M-26 -62 H20 V-30 L40 -20 Q72 -10 66 16 Q64 28 48 28 L-22 28 Q-38 20 -30 -4 Z', '#F2F6FF'); c.fillStyle = '#4C7BD9'; c.fillRect(-23, -50, 40, 10); c.fillRect(-23, -32, 40, 10); pf('M-14 14 H50', null, 3); }
  }
  /* ---- ロボット（原点＝首の下） ---- */
  function face(m, T, look = 0) {
    rr(-78, -100, 156, 84, 26); fs(INK, 0);
    const G = '#8FF0D2'; c.strokeStyle = c.fillStyle = G; c.lineWidth = 8; c.lineCap = 'round';
    const blink = m === 'ok' && (T % 3.4) < .12;
    if (m === 'happy') [-34, 34].forEach(x => { c.beginPath(); c.arc(x, -54, 14, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); });
    else if (blink) [-34, 34].forEach(x => { c.beginPath(); c.moveTo(x - 12, -60); c.lineTo(x + 12, -60); c.stroke(); });
    else if (m === 'odd') { c.beginPath(); c.arc(-34, -62, 17, 0, P2); c.lineWidth = 6; c.stroke(); c.beginPath(); c.arc(-34, -62, 5, 0, P2); c.fill(); c.beginPath(); c.arc(34, -60, 7, 0, P2); c.fill(); }
    else [-34, 34].forEach(x => { c.beginPath(); c.ellipse(x + look * 8, -62 + Math.abs(look) * 3, 10, 14, 0, 0, P2); c.fill(); });
    c.lineWidth = 6; c.beginPath();
    if (m === 'odd') { c.moveTo(-14, -32); c.quadraticCurveTo(-6, -40, 0, -32); c.quadraticCurveTo(7, -25, 14, -32); }
    else if (m === 'happy') { c.arc(0, -40, 13, .15, Math.PI - .15); }
    else { c.moveTo(-9, -33); c.lineTo(9, -33); }
    c.stroke();
  }
  function head(m, T, look, tilt) {
    at(0, 0, () => {
      pf('M0 -132 V-164', null, 7); at(0, -160, () => { ell(0, -22, 17, 25, '#FFD23F'); });
      rr(-108, -80, 22, 44, 8); fs(OR); rr(86, -80, 22, 44, 8); fs(OR);
      pf('M-94 -12 V-86 Q-94 -132 -44 -132 H44 Q94 -132 94 -86 V-12 Q94 0 80 0 H-80 Q-94 0 -94 -12 Z', WH);
      face(m, T, look);
    }, 1, tilt || 0);
  }
  function arm(s, h, side, nor) {
    const mx = (s[0] + h[0]) / 2 + side * 34, my = Math.max(s[1], h[1]) + 14;
    [[INK, 30], [OR, 20]].forEach(q => { c.beginPath(); c.moveTo(...s); c.quadraticCurveTo(mx, my, ...h); c.strokeStyle = q[0]; c.lineWidth = q[1]; c.lineCap = 'round'; c.stroke(); });
    circ(h[0], h[1], 21, nor ? '#1F3B35' : WH);
  }
  function mark(x, y, T, ch, col) { c.save(); c.translate(x, y + Math.sin(T * 5) * 5); c.font = '700 74px "BIZ UDPGothic",sans-serif'; c.textAlign = 'center'; c.lineWidth = 12; c.lineJoin = 'round'; c.strokeStyle = WH; c.strokeText(ch, 0, 0); c.fillStyle = col; c.fillText(ch, 0, 0); c.restore(); }

  /* ---- 台所 ---- */
  function kitchenBack(L, R) {
    c.fillStyle = '#EEF3F5'; c.fillRect(L, -2400, R - L, 2830);
  }
  function counter(L, R) {
    c.fillStyle = '#FFFFFF'; c.fillRect(L, 396, R - L, 62); c.fillStyle = '#D5DFE4'; c.fillRect(L, 458, R - L, 2600);
    c.strokeStyle = '#9AA9B8'; c.lineWidth = 4; c.beginPath(); c.moveTo(L, 396); c.lineTo(R, 396); c.moveTo(L, 458); c.lineTo(R, 458); c.stroke();
  }
  function kitchen(V) {
    const { sc, from, to, id, t, T, mood, L, R } = V, moving = t < 1 && id, s = moving && t < .72 ? from : to;
    kitchenBack(L, R);
    let RL = [372, 368], RR = [528, 368], look = 0, prop = null, tilt = 0, hold = [450, 352], squeeze = 0;
    const src = { cup: [190, 380], tea: [700, 330], cap: [700, 262], rice: [150, 340], ume: [268, 372], nori: [752, 370] }[id];
    const dst = { cup: [450, 396], tea: [556, 262], cap: [648, 300], rice: hold, ume: [450, 318], nori: hold }[id];
    const single = src && moving; let hp;
    if (single) {
      const left = src[0] < 450, rest = left ? RL : RR;
      hp = t < .32 ? mix(rest, src, seg(t, 0, .32)) : t < .76 ? mix(src, dst, seg(t, .34, .56)) : mix(dst, rest, seg(t, .78, 1));
      if (id === 'tea') hp = t < .3 ? mix(rest, src, seg(t, 0, .3)) : t < .84 ? mix(src, dst, Math.min(seg(t, .3, .46), 1 - seg(t, .74, .84))) : mix(src, rest, seg(t, .84, 1));
      if (left) RL = hp; else RR = hp; look = left ? -1 : 1;
      if (id === 'tea') tilt = -1.95 * Math.min(seg(t, .42, .52), 1 - seg(t, .72, .8));
    }
    if (moving && id === 'nigiru') { squeeze = Math.sin(cl(t / .72) * Math.PI * 6) * 12; RL = [390 + squeeze, 352]; RR = [510 - squeeze, 352]; }
    else if (sc === 'onigiri' && s.hand && !single) { RL = [386, 366]; RR = [514, 366]; }
    if (moving && id === 'plate') { const k = Math.min(seg(t, 0, .5), 1 - seg(t, .76, 1)); hold = mix(hold, [648, 366], k); RL = mix([386, 366], [590, 380], k); RR = mix([514, 366], [706, 380], k); look = 1; }
    /* 体 */
    const sway = moving ? 0 : Math.sin(T * 1.6) * 2;
    rr(372, 262, 156, 190, 30); fs(OR); rr(404, 300, 92, 58, 10); fs(WH, 4);
    c.fillStyle = INK; [318, 332, 346].forEach((y, i) => c.fillRect(416, y - 4, [66, 48, 58][i], 5));
    at(450, 262 + sway, () => head(mood, T, look, mood === 'odd' ? -.1 : 0));
    counter(L, R);
    if (sc === 'tea') {
      if (!s.cup && !(moving && id === 'cup' && t > .32)) at(190, 440, () => cup(0)); else c.globalAlpha = 1;
      if (s.spill) at(450, s.fill ? 446 : 440, () => puddle(s.fill > 1 ? 1 : 1.15));
      if (s.cup) at(450, 440, () => cup(s.fill));
      const bot = moving && id === 'tea' && t > .3 && t < .84;
      if (!bot) at(700, 440, () => bottle(s.closed));
      if (s.hasCap && !s.closed) at(626, 440, () => { rr(-20, -22, 40, 22, 5); fs(RED); });
      if (bot) {
        if (!from.closed && t > .5 && t < .74) { const b = from.cup ? 384 : 440; pf(`M462 252 Q450 262 450 ${b}`, null, 14); c.strokeStyle = TEA; c.lineWidth = 8; c.stroke(path(`M462 252 Q450 262 450 ${b}`)); }
        at(hp[0], hp[1], () => at(0, 62, () => bottle(from.closed)), 1, tilt * .92);
      }
      if (single && id === 'cup' && t > .32 && t < .72) at(hp[0], hp[1] + 44, () => cup(0));
    } else {
      const u = V.use; at(150, 440, ohitsu); if (!u || u.includes('ume')) at(268, 440, jar); if (!u || u.includes('nori')) at(752, 440, box);
      if (s.drop) at(450, 432, ume);
      at(648, 440, plate); if (s.plate) at(648, 384, () => rice(s.plate));
      if (s.hand) at(hold[0], hold[1], () => { c.scale(1 - squeeze / 90, 1 + squeeze / 120); rice(s.hand); });
      if (single && t > .32 && t < .72) at(hp[0], hp[1] - 6, id === 'rice' ? () => rice() : id === 'ume' ? ume : nori);
      if (moving && id === 'ume' && t >= .72 && !from.hand) at(450, lerp(318, 432, cl((t - .72) / .12)), ume);
    }
    arm([384, 300], RL, -1, s.noriHand); arm([516, 300], RR, 1, s.noriHand);
    if (moving && id === 'nigiru' && !from.hand) { c.strokeStyle = INK; c.lineWidth = 5; [-1, 1].forEach(k => { c.beginPath(); c.moveTo(450 + k * 10, 320); c.lineTo(450 + k * 24, 302); c.stroke(); }); }
    if (mood === 'odd') mark(600, 150, T, '？', RED);
  }
  /* ---- 出かける ---- */
  function hallway(V) {
    const { from, to, id, t, T, mood, L, R, thumb } = V, moving = t < 1 && id; let s = moving && t < .7 ? from : to;
    c.fillStyle = '#F1F0F4'; c.fillRect(L, -2400, 600 - L, 3200); c.fillStyle = '#DDF0F8'; c.fillRect(600, -2400, R - 600, 3200);
    c.fillStyle = '#C3DDB5'; c.fillRect(600, 440, R - 600, 2600); c.fillStyle = '#DCD2C6'; c.fillRect(L, 440, 600 - L, 2600);
    c.strokeStyle = '#9AA9B8'; c.lineWidth = 4; c.beginPath(); c.moveTo(L, 440); c.lineTo(R, 440); c.stroke();
    rr(588, -2400, 24, 2490, 0); fs('#B9BCCB', 4);
    const op = moving && id === 'door' ? seg(t, .4, .72) : s.open;
    if (op < .05) { rr(590, 90, 20, 350, 3); fs(TEAL); circ(584, 280, 8, '#FFD23F', 4); }
    else { c.beginPath(); c.moveTo(600, 90); c.lineTo(600 + 96 * op, 112); c.lineTo(600 + 96 * op, 452); c.lineTo(600, 440); c.closePath(); fs(TEAL); circ(600 + 80 * op, 290, 8, '#FFD23F', 4); }
    /* くつ箱 */
    rr(40, 330, 130, 110, 6); fs('#D9A766'); const has = k => s.feet.includes(k);
    if (!has('sock')) { at(74, 306, sock, .8); at(112, 306, sock, .8); }
    if (!has('shoe')) { at(74, 412, shoe, .72); at(124, 412, shoe, .72); }
    let x = s.out && !moving ? 725 : 330, y = 0, look = 0, HL = null, HR = null;
    if (moving && id === 'go') { look = 1; if (from.open && !from.out) x = lerp(330, 725, seg(t, .05, .8)); else if (!from.out) x = 330 + 150 * (t < .55 ? seg(t, .1, .55) : 1 - seg(t, .6, .95)); else x = 725; y = -Math.abs(Math.sin(t * 22)) * 8; }
    else if (moving && from.out) x = 725;
    else if (moving && id === 'door') { x = 330 + 110 * Math.min(seg(t, 0, .35), 1 - seg(t, .75, 1)); HR = [x + 128, 300]; look = 1; }
    else if (moving && (id === 'sock' || id === 'shoe')) { look = -1; const k = Math.min(seg(t, 0, .25), 1 - seg(t, .28, .5)); x = 330 - 90 * k; y = 26 * Math.min(seg(t, .5, .65), 1 - seg(t, .8, .95)); }
    at(x, y, () => {
      const f = s.feet, lift = moving && id === 'go' ? Math.sin(t * 22) * 9 : 0;
      at(-32, 416 - Math.max(0, lift) - y, () => foot(f)); at(38, 416 - Math.max(0, -lift) - y, () => foot(f));
      rr(-66, 206, 132, 142, 26); fs(OR); rr(-38, 236, 76, 48, 8); fs(WH, 4); c.fillStyle = INK; [250, 261, 272].forEach((q, i) => c.fillRect(-28, q - 3, [54, 38, 46][i], 4));
      const wave = mood === 'happy' && !moving ? Math.sin(T * 7) * 12 : 0;
      arm([-56, 236], mood === 'happy' && !moving ? [-126, 176 + wave] : [-92, 318], -1); arm([56, 236], HR ? [HR[0] - x, HR[1]] : [92, 318], 1);
      if (moving && (id === 'sock' || id === 'shoe') && !from.out && t > .27 && t < .7) at(-92, 312, id === 'sock' ? sock : shoe, .8);
      at(0, 208, () => head(mood, T, look, mood === 'odd' ? -.1 : 0), .86);
      if (mood === 'odd') mark(130, 90, T, '？', RED);
      if (moving && id === 'go' && !from.open && t > .52 && t < .8) { c.strokeStyle = RED; c.lineWidth = 7;[-.6, 0, .6].forEach(a => { c.beginPath(); c.moveTo(96 + 8 * Math.cos(a), 130 + 14 * Math.sin(a)); c.lineTo(96 - 26 * Math.cos(a), 130 + 60 * Math.sin(a)); c.stroke(); }); }
    });
    if (thumb) { c.save(); const zx = s.out ? 200 : 740; c.beginPath(); c.arc(zx, 230, 150, 0, P2); c.fillStyle = '#FFF7D6'; c.fill(); c.clip(); at(zx - 30, 270, () => foot(s.feet), 2.1); c.restore(); circ(zx, 230, 150, null, 8); }
  }
  /* ==== 4章分の追加の舞台 ==== */
  const BLUE = '#2F7FD1';
  function dirtyHand(h, s) { if (s.dirt) { c.fillStyle = '#8A5A2B'; [[-7, -5, 5], [6, 3, 6], [-3, 9, 4]].forEach(q => { c.beginPath(); c.arc(h[0] + q[0], h[1] + q[1], q[2], 0, P2); c.fill(); }); }
    if (s.foam) [[-16, -10, 11], [2, -20, 13], [17, -6, 10], [10, 12, 12], [-12, 12, 10]].forEach(q => circ(h[0] + q[0], h[1] + q[1], q[2], '#F2FBFF', 3));
    if (s.wet && !s.foam) [[-16, 16], [14, 20]].forEach(q => at(h[0] + q[0], h[1] + q[1], () => pf('M0 -10 Q8 2 0 7 Q-8 2 0 -10 Z', '#6DB9E8', 2.5))); }
  const tap = on => { pf('M0 0 V-96 Q0 -122 -28 -122 H-128 Q-150 -122 -150 -98 V-88', null, 26); c.strokeStyle = '#C9D5DE'; c.lineWidth = 16; c.stroke(path('M0 0 V-96 Q0 -122 -28 -122 H-128 Q-150 -122 -150 -98 V-88')); rr(-20, -152, 40, 18, 6); fs(on ? '#6DB9E8' : WH, 4); };
  const soapB = () => { rr(-26, -64, 52, 64, 10); fs('#F7C6D4'); rr(-8, -80, 16, 16, 2); fs(WH, 4); pf('M-20 -88 H12 V-80 H-20 Z', WH, 4); circ(0, -30, 9, WH, 3); };
  const towel = d => { pf('M-34 -60 H34 V34 H-34 Z', '#BFE3C8'); if (d) { c.fillStyle = d === 2 ? '#8A5A2B' : '#fff'; [[-14, -20, 9], [12, 4, 11], [-8, 18, 7]].forEach(q => { c.beginPath(); c.arc(q[0], q[1], q[2], 0, P2); c.fill(); if (d === 1) { c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); } }); } };
  const dish = dirty => { ell(0, 0, 66, 13, WH, 4); if (dirty) { c.fillStyle = '#A8672F'; c.beginPath(); c.ellipse(4, -3, 26, 5, 0, 0, P2); c.fill(); } };
  const dishF = dirty => { circ(0, 0, 56, WH); circ(0, 0, 36, '#EEF3F5', 3); if (dirty) { pf('M-24 -8 Q-10 -26 4 -10 Q26 -20 20 6 Q10 24 -6 12 Q-28 16 -24 -8 Z', '#A8672F', 0); } };
  const taiko = () => { pf('M-92 -96 Q-112 -48 -92 0 H92 Q112 -48 92 -96 Z', '#B8452F'); ell(0, -96, 92, 24, '#FFF4DD'); ell(0, -96, 52, 13, null, 3); };
  const note = (k, r) => k === 'don' ? circ(0, 0, r, OR, Math.max(3, r / 7)) : (circ(0, 0, r, WH, Math.max(3, r / 7)), circ(0, 0, r * .5, TEAL, Math.max(2, r / 9)));
  function upper(V, look, tilt) { rr(372, 262, 156, 190, 30); fs(OR); rr(404, 300, 92, 58, 10); fs(WH, 4); c.fillStyle = INK; [318, 332, 346].forEach((y, i) => c.fillRect(416, y - 4, [66, 48, 58][i], 5)); at(450, 262, () => head(V.mood, V.T, look, V.mood === 'odd' ? -.1 : 0)); }
  function busy(t) { c.strokeStyle = INK; c.lineWidth = 5; for (let i = 0; i < 6; i++) { const a = i / 6 * P2 + t * 9; c.beginPath(); c.moveTo(450 + Math.cos(a) * 86, 350 + Math.sin(a) * 46); c.lineTo(450 + Math.cos(a) * 112, 350 + Math.sin(a) * 60); c.stroke(); } }
  function desk(V) {
    const { sc, from, to, id, t, T, L, R } = V, mv = t < 1 && id, s = mv && t < .7 ? from : to, k = mv ? Math.min(seg(t, 0, .3), 1 - seg(t, .76, 1)) : 0;
    kitchenBack(L, R); let RL = [400, 368], RR = [500, 368], look = 0; const wig = mv ? Math.sin(t * 34) * 9 : 0;
    if (mv && id.startsWith('big_')) { RL = [412 + wig, 356]; RR = [488 - wig, 356]; }
    if (sc === 'wash' && mv) {
      if (id === 'soap') { RL = mix(RL, [236, 340], Math.min(seg(t, 0, .25), 1 - seg(t, .4, .6))); look = -1; if (t > .6) { RL = [430 + wig, 368]; RR = [470 - wig, 368]; } }
      if (id === 'water' || id === 'stop') { RR = mix(RR, [620, 256], k); look = 1; }
      if (id === 'rinse') { RL = [440 + wig, 372]; RR = [486 - wig, 372]; }
      if (id === 'towel') { RL = [424 + wig, 366]; RR = [476 - wig, 366]; }
    }
    if (sc === 'dish') { if (mv) { if (id === 'take') { RL = mix(RL, [200, 380], k); look = -1; } if (id === 'put') { RR = mix(RR, [700, 380], k); look = 1; } if (id === 'scrub' || id === 'dish1') RR = [484 + wig, 350 + Math.cos(t * 34) * 12]; } }
    if (sc === 'drum') { RL = [380, 318]; RR = [520, 318]; if (mv && t < .5) { const d = Math.sin(t / .5 * Math.PI) * 52; if (id === 'don') { RL = [426, 300 + d]; RR = [474, 300 + d]; } else { RR = [532, 300 + d * .9]; } } }
    upper(V, look); counter(L, R);
    if (sc === 'wash') { ell(450, 436, 150, 30, '#DCE8F2'); ell(450, 438, 112, 17, '#BFD0DC', 3); if (s.water) { pf('M470 306 V430', null, 24); c.strokeStyle = '#6DB9E8'; c.lineWidth = 16; c.stroke(path('M470 306 V430')); } at(620, 404, () => tap(s.water)); if (!(mv && id === 'soap' && t > .25 && t < .5)) at(236, 440, soapB); else at(RL[0], RL[1] + 40, soapB); if (!(mv && id === 'towel' && t < .8)) at(740, 396, () => towel(s.towel)); }
    if (sc === 'meal') { rr(570, 428, 230, 20, 8); fs('#C98F55'); if (s.food) at(640, 392, () => { rice({ shaped: 1, nori: 1 }); if (s.food === 2) { c.fillStyle = '#8A5A2B'; [[-28, 20, 7], [4, -30, 6], [34, 26, 6]].forEach(q => { c.beginPath(); c.arc(q[0], q[1], q[2], 0, P2); c.fill(); }); } }, .85); if (s.tea) at(746, 432, () => cup(1), .95); if (mv && t < .7) busy(t); }
    if (sc === 'dish') {
      const lf = s.left; for (let i = 0; i < lf; i++) at(190, 440 - i * 19, () => dish(1)); s.done.forEach((x, i) => at(712, 440 - i * 19, () => dish(!x)));
      const one = mv && id === 'dish1'; if (one && t < .7 && from.left) at(450, 350, () => dishF(t < .4)); else if (s.hand) at(mv && id === 'put' ? RR[0] : 450, 350, () => dishF(s.hand === 1));
      if (mv && (id === 'scrub' || one) && t < .7) { at(RR[0], RR[1], () => { rr(-24, -34, 48, 26, 5); fs('#FFD23F', 4); }); }
    }
    if (sc === 'drum') { at(450, 446, taiko); const n = s.seq.length; s.seq.forEach((q, i) => at(450 + (i - (n - 1) / 2) * 62, 480, () => note(q, 21))); if (mv && t < .5 && t > .2) { c.strokeStyle = '#E8B93C'; c.lineWidth = 7; [-1, 0, 1].forEach(a => { c.beginPath(); c.moveTo(450 + a * 130, 316 - (a ? 0 : 0)); c.lineTo(450 + a * 160, 296); c.stroke(); }); } }
    const ns = s.dirt ? 0 : 0; const A = [[384, 300], RL, -1, ns], B = [[516, 300], RR, 1, ns];
    if (sc === 'drum') [RL, RR].forEach((h, i) => { c.save(); c.translate(h[0], h[1]); c.rotate(i ? -.5 : .5); rr(-5, -6, 10, 66, 4); fs('#E8C48D', 4); c.restore(); });
    arm(...A); arm(...B); if (sc === 'wash') { dirtyHand(RL, s); dirtyHand(RR, s); if (mv && id === 'towel' && t < .8) at(450, 372, () => towel(t > .5 ? to.towel : from.towel), .9); }
    if (sc === 'meal') { const d = { dirt: !s.clean }; dirtyHand(RL, d); dirtyHand(RR, d); }
    if (V.mood === 'odd') mark(600, 150, T, '？', RED);
  }
  function bot(x, y, T, mood, o = {}) {
    at(x, y, () => { c.scale(o.sx === undefined ? 1 : (Math.abs(o.sx) < .06 ? .06 : o.sx), 1); const l = o.lift || 0;
      at(-32, 416 - Math.max(0, l), () => foot([])); at(38, 416 - Math.max(0, -l), () => foot([]));
      rr(-66, 206, 132, 142, 26); fs(OR); rr(-38, 236, 76, 48, 8); fs(o.chest || WH, 4); c.fillStyle = INK; [250, 261, 272].forEach((q, i) => c.fillRect(-28, q - 3, [54, 38, 46][i], 4));
      if (o.behind) o.behind();
      at(0, 208, () => head(mood, T, o.look || 0, mood === 'odd' ? -.1 : 0), .86); if (o.over) o.over();
      arm([-56, 236], o.L || [-92, 318], -1); arm([56, 236], o.R || [92, 318], 1); if (mood === 'odd') mark(130, 90, T, '？', RED); }, o.s || 1);
  }
  const person = () => { rr(-24, -74, 20, 76, 6); fs('#4A5876', 4); rr(4, -74, 20, 76, 6); fs('#4A5876', 4); rr(-32, -168, 64, 100, 18); fs(TEAL); circ(0, -204, 36, '#FFE3CC'); pf('M-36 -204 Q-40 -246 0 -246 Q40 -246 36 -204 Q18 -224 -36 -204 Z', '#4A3428', 4); circ(12, -200, 4, INK, 0); };
  function binL(k) { rr(-62, -100, 124, 100, 8); fs(k === 'binCan' ? '#D3DBE3' : k === 'binPet' ? '#CDE8F6' : '#F6D8C8'); at(0, -48, () => trashItem(k === 'binCan' ? 'can' : k === 'binPet' ? 'pet' : 'peel'), .62); }
  function trashItem(k) { if (k === 'can') { rr(-24, -40, 48, 80, 9); fs(RED); rr(-22, -14, 44, 28, 0); fs(WH, 4); } else if (k === 'pet') { pf('M-10 -52 H10 V-36 Q26 -30 26 -14 V40 H-26 V-14 Q-26 -30 -10 -36 Z', '#D9F0FB'); rr(-26, -6, 52, 24, 0); fs(BLUE, 4); rr(-12, -62, 24, 12, 3); fs(WH, 4); } else pf('M0 -44 Q10 -20 8 -8 Q40 0 46 34 Q24 26 10 12 Q6 30 0 40 Q-6 30 -10 12 Q-24 26 -46 34 Q-40 0 -8 -8 Q-10 -20 0 -44 Z', '#FFD94D'); }
  function rules(V) {
    const { sc, id, ev, t, T, mood, L, R } = V, a = id ? seg(t, .42, .62) : 0, inn = ev ? seg(t, 0, .34) : 0, act = id && t > .42;
    const ground = (sky, g) => { c.fillStyle = sky; c.fillRect(L, -2400, R - L, 2840); c.fillStyle = g; c.fillRect(L, 440, R - L, 2600); c.strokeStyle = '#9AA9B8'; c.lineWidth = 4; c.beginPath(); c.moveTo(L, 440); c.lineTo(R, 440); c.stroke(); };
    if (sc === 'door') {
      ground('#EEF3F5', '#DCD2C6'); rr(330, 110, 240, 330, 4); fs('#FFF7DF'); const op = id === 'door' ? a : 0, per = ev === 'person';
      let px = lerp(20, 270, inn); if (per && id === 'door') px = lerp(px, 450, seg(t, .64, .95)); else if (per && id && t > .6) px = 270 + Math.sin(seg(t, .6, .9) * Math.PI) * 50;
      const inside = per && id === 'door' && px > 330; if (inside) at(px, 440, person);
      c.save(); c.beginPath(); c.rect(330, 100, 240, 345); c.clip();[[330 - 108 * op, 1], [450 + 108 * op, -1]].forEach(([x, d]) => { rr(x, 110, 120, 330, 3); fs('rgba(150,205,225,.8)'); rr(x + (d > 0 ? 98 : 12), 250, 10, 60, 4); fs(WH, 3); }); c.restore(); rr(330, 110, 240, 330, 4); fs(null, 7); rr(300, 80, 300, 34, 4); fs(TEAL);
      if (per && !inside) at(px, 440, person); bot(730, 26, T, mood, { L: act ? [-128, 200] : null, look: -1 });
    }
    if (sc === 'sky') {
      const rain = ev === 'rain' && t > .1, sun = ev === 'sun' && t > .1; ground(rain ? '#D5DDE6' : '#E6F4FB', '#C3DDB5'); if (sun) circ(690, 110, 54, '#FFD23F'); const umb = id === 'umb' && act, gl = id === 'glass' && act;
      const drops = (f) => { c.strokeStyle = BLUE; c.lineWidth = 6; for (let i = 0; i < 34; i++) { const x = 130 + (i * 97) % 660, y = ((i * 131 + T * 420) % 520) - 60; if (umb && Math.abs(x - 450) < 215 && y > 60) continue; if (y > 420) continue; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 28); c.stroke(); } };
      if (rain) drops(); bot(450, 26, T, mood, { R: umb ? [76, 214] : null, over: () => { if (gl) { at(0, 208, () => { rr(-66, -78, 56, 38, 12); fs('#F7B92E'); rr(10, -78, 56, 38, 12); fs('#F7B92E'); pf('M-10 -64 H10', null, 7); }, .86); } }, behind: () => { if (umb) { c.lineWidth = 10; pf('M76 236 V20', null, 9); } } });
      if (umb) at(526, 60, () => { pf('M-220 60 Q-200 -70 -40 -84 Q130 -70 150 60 Q105 34 60 60 Q10 34 -35 60 Q-80 34 -128 60 Q-175 34 -220 60 Z', RED); });
      if (rain && id && !umb && t > .6) [[380, 330], [530, 300], [420, 200], [510, 380]].forEach(q => at(q[0], q[1], () => pf('M0 -20 Q16 4 0 14 Q-16 4 0 -20 Z', '#6DB9E8', 3)));
    }
    if (sc === 'signal') {
      ground('#EEF3F5', '#7C8794'); c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) c.fillRect(300 + i * 62, 452, 40, 60); const red = ev === 'red', on = ev && t > .15;
      rr(752, 150, 14, 290, 3); fs('#9AA9B8'); rr(712, 60, 94, 176, 14); fs('#3A4766'); circ(759, 106, 34, on && red ? '#F0422C' : '#6B7690', 4); circ(759, 190, 34, on && !red ? '#1FA8E0' : '#6B7690', 4);
      const go = id === 'walk' ? seg(t, .45, .95) : 0; bot(lerp(200, 600, go), 26, T, mood, { lift: go > 0 && go < 1 ? Math.sin(t * 40) * 9 : 0, look: 1, R: id === 'halt' && act ? [84, 180] : null }); if (red && id === 'walk' && t > .6) mark(lerp(200, 600, go) - 130, 150, T, '！', RED);
    }
    if (sc === 'trash') {
      kitchenBack(L, R); c.fillStyle = '#DCD2C6'; c.fillRect(L, 460, R - L, 2600); const bins = ['binCan', 'binPet', 'binBurn'], bx = id ? 190 + bins.indexOf(id) * 260 : 450; bot(450, -14, T, mood, { s: .85, L: ev ? [-34, 300] : null, R: ev ? [34, 300] : null });
      const ix = lerp(450, bx, a), iy = lerp(236, 360, a) - Math.sin(a * Math.PI) * 60; const dropped = id && t > .62; if (ev && !dropped) at(ix, iy, () => trashItem(ev), .95 * Math.max(.01, inn));
      if (dropped) at(bx, 372, () => trashItem(ev), .8); bins.forEach((b, i) => at(190 + i * 260, 492, () => binL(b), 1.12));
    }
  }
  function dance(V) {
    const { from, to, id, t, T, mood, L, R } = V, mv = id && t < 1, X = s => 450 + (s.x || 0) * 110; c.fillStyle = '#F1F0F4'; c.fillRect(L, -2400, R - L, 2840); c.fillStyle = '#D9D4E6'; c.fillRect(L, 440, R - L, 2600); c.strokeStyle = '#9AA9B8'; c.lineWidth = 4; c.beginPath(); c.moveTo(L, 440); c.lineTo(R, 440); c.stroke();
    let x = X(to), y = 26; const o = {}; if (mv) {
      x = lerp(X(from), X(to), seg(t, 0, .7)); if (id === 'jump') { const j = Math.abs(Math.sin(t * P2)); y -= j * 60; o.L = [-118, 180 + 60 * (1 - j)]; o.R = [118, 180 + 60 * (1 - j)]; }
      if (id === 'spin') o.sx = Math.cos(t * P2 * 2); if (id === 'wave') o.R = [118 + Math.sin(t * 26) * 22, 150]; if (id === 'left' || id === 'right') { o.lift = Math.sin(t * 24) * 9; o.look = id === 'left' ? -1 : 1; y -= Math.abs(Math.sin(t * 12)) * 12; }
      if (id === 'flash') { o.chest = ['#FFD23F', '#8FF0D2', '#F7A6C0'][Math.floor(t * 9) % 3]; o.L = [-122, 170]; o.R = [122, 170]; c.strokeStyle = '#E8B93C'; c.lineWidth = 9; for (let i = 0; i < 14; i++) { const a = i / 14 * P2 + t; c.beginPath(); c.moveTo(x + Math.cos(a) * 210, 240 + Math.sin(a) * 200); c.lineTo(x + Math.cos(a) * 262, 240 + Math.sin(a) * 250); c.stroke(); } }
      if (id === 'don') { const d = Math.abs(Math.sin(t * P2)) * 40; o.L = [-30 - d, 300]; o.R = [30 + d, 300]; }
    }
    bot(x, y, T, mv ? 'happy' : mood, o); if (V.zones) [[96, 150], [292, 40], [420, 90]].forEach(([zy, w]) => { c.setLineDash([12, 10]); ell(450, zy + 26, w + 30, 44, null, 6); c.setLineDash([]); });
  }
  const EXTRA = { wash: desk, meal: desk, dish: desk, drum: desk, door: rules, sky: rules, signal: rules, trash: rules, dance };
  const CELL = { door: [205, 60, 390, 440], sky: [200, -30, 520, 500], signal: [60, 20, 780, 480], trash: [40, 40, 820, 460] };
  /* もし〜なら：場面を横にならべる。cs=[[できごと,カード|null]] */
  function cells(ctx, W, H, sc, cs) { ctx.clearRect(0, 0, W, H); const g = W * .03, w = (W - g * (cs.length - 1)) / cs.length; cs.forEach(([ev, id], i) => { ctx.save(); ctx.translate(i * (w + g), 0); const h = Math.min(H, w * 1.25), y = (H - h) / 2; ctx.translate(0, y); rrc(ctx, w, h); ctx.clip(); const b = sc === 'trash' ? (id ? [190 + ['binCan', 'binPet', 'binBurn'].indexOf(id) * 260 - 120, 240, 240, 270] : [330, 40, 240, 300]) : CELL[sc], k = Math.max(w / b[2], Math.min(w / b[2], h / b[3])); c = ctx; c.save(); c.scale(k, k); const ox = -b[0], oy = (h / k - b[3]) / 2 - b[1]; c.translate(ox, oy); rules({ sc, ev, id, t: 1, T: 1, mood: 'ok', L: b[0] - 5, R: b[0] + w / k + 5 }); c.restore(); rrc(ctx, w, h); ctx.strokeStyle = '#8894A8'; ctx.lineWidth = Math.max(2, W / 160); ctx.stroke(); ctx.restore(); }); }
  function result2(sc, s, line) {
    if (sc === 'wash') { line(206); if (s.water) { pf('M160 20 V206', null, 30); c.strokeStyle = '#6DB9E8'; c.lineWidth = 21; c.stroke(path('M160 20 V206')); } [[100, 1], [220, -1]].forEach(([x, d]) => at(x, 120, () => { c.lineCap = 'round'; [[INK, 34], [OR, 23]].forEach(q => { c.beginPath(); c.moveTo(-d * 60, 90); c.lineTo(0, 0); c.strokeStyle = q[0]; c.lineWidth = q[1]; c.stroke(); }); circ(0, 0, 25, WH); dirtyHand([0, 0], s); }, 1.35)); if (s.towel) at(284, 60, () => towel(s.towel), .8); }
    if (sc === 'meal') { rr(40, 190, 240, 16, 8); fs('#C98F55'); if (s.food) at(118, 128, () => { rice({ shaped: 1, nori: 1 }); if (s.food === 2) { c.fillStyle = '#8A5A2B'; [[-28, 20, 8], [4, -30, 7], [34, 26, 7]].forEach(q => { c.beginPath(); c.arc(q[0], q[1], q[2], 0, P2); c.fill(); }); } }, 1.25); if (s.tea) at(230, 190, () => cup(1), 1.35); }
    if (sc === 'dish') { line(200); for (let i = 0; i < s.left; i++) at(84, 184 - i * 24, () => dish(1)); s.done.forEach((x, i) => at(s.left || s.hand ? 236 : 160, 184 - i * 24, () => dish(!x))); if (s.hand) at(160, 60, () => dishF(s.hand === 1), .8); }
    if (sc === 'drum') { const n = Math.max(s.seq.length, 1), g = Math.min(34, 306 / Math.max(n, s.len || 9)); s.seq.forEach((q, i) => at(160 + (i - (n - 1) / 2) * g, 110, () => note(q, g * .41))); }
    if (sc === 'dance') at(160, 0, () => bot(0, 0, 1, 'happy', { R: [116, 160] }), .5);
  }
  /* 舞台全体。box=[x,y,w,h] に収める */
  function scene(ctx, W, H, o) {
    c = ctx; c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
    const crop = o.thumb ? (o.sc === 'dress' ? [20, 10, 860, 500] : [180, 60, 600, 410]) : [20, 24, 860, 480];
    const k = Math.min(W / crop[2], H / crop[3]); c.scale(k, k);
    const ox = (W / k - crop[2]) / 2 - crop[0], oy = (H / k - crop[3]) / 2 - crop[1]; c.translate(ox, oy);
    const V = Object.assign({ from: o.to, id: null, t: 1, T: 0, mood: 'ok' }, o, { L: -ox - 5, R: W / k - ox + 5 });
    (EXTRA[o.sc] || (o.sc === 'dress' ? hallway : kitchen))(V); c.restore(); return { k, ox, oy };
  }
  /* ---- 結果だけの絵（見本と予想）。ロボットは描かない。320×220 ---- */
  function result(ctx, W, H, sc, s) {
    c = ctx; c.save(); c.clearRect(0, 0, W, H); const k = Math.min(W / 320, H / 220); c.scale(k, k); const L = -(W / k - 320) / 2 - 2, R = 322 - L; c.translate(-L - 2, (H / k - 220) / 2);
    const line = y => { c.strokeStyle = '#9AA9B8'; c.lineWidth = 4; c.beginPath(); c.moveTo(L, y); c.lineTo(R, y); c.stroke(); };
    if (EXTRA[sc]) result2(sc, s, line);
    else if (sc === 'tea') { line(186); if (s.spill) at(160, 186, () => puddle(s.cup ? 1.25 : 1.1)); if (s.cup) at(160, 186, () => cup(s.fill), 1.75); }
    else if (sc === 'onigiri') {
      line(190); const h = s.hand || s.noriHand, px = h ? 236 : 160, S = h ? .8 : 1.35;
      at(px, 196, plate, h ? .85 : 1.35); if (s.plate) at(px, h ? 146 : 120, () => rice(s.plate), S);
      if (h) { if (s.hand) at(84, 104, () => rice(s.hand), 1); [[30, 1], [138, -1]].forEach(([x, d]) => { c.lineCap = 'round'; [[INK, 26], [OR, 17]].forEach(q => { c.beginPath(); c.moveTo(x - d * 22, 214); c.quadraticCurveTo(x - d * 26, 160, x, 128); c.strokeStyle = q[0]; c.lineWidth = q[1]; c.stroke(); }); circ(x, 128, 18, s.noriHand ? '#1F3B35' : WH); }); }
      if (s.drop) at(h ? 160 : 34, 190, ume, 1.1);
    } else {
      if (s.out) { c.fillStyle = '#DDF0F8'; c.fillRect(L, -300, R - L, 488); c.fillStyle = '#C3DDB5'; c.fillRect(L, 188, R - L, 400); } else { c.fillStyle = '#DCD2C6'; c.fillRect(L, 188, R - L, 400); }
      line(188); at(92, 148, () => foot(s.feet), 1.55); at(214, 148, () => foot(s.feet), 1.55);
    }
    c.restore();
  }
  /* ---- カードの絵（100×100） ---- */
  const arrow = (x, y, r) => at(x, y, () => pf('M0 -20 V6 M-10 -4 L0 8 L10 -4', null, 7), 1, r || 0);
  const I = {
    big_tea: () => at(50, 86, () => cup(1), .92), big_wash: () => { at(34, 56, () => { circ(0, 0, 21, WH); dirtyHand([0, 0], { foam: 1 }); }, .95); at(68, 60, () => { circ(0, 0, 21, WH); dirtyHand([0, 0], { foam: 1 }); }, .95); }, big_food: () => at(50, 54, () => rice({ shaped: 1, nori: 1 }), .8),
    water: () => { at(82, 92, () => tap(1), .5); pf('M7 54 V92', null, 15); c.strokeStyle = '#6DB9E8'; c.lineWidth = 9; c.stroke(path('M7 54 V92')); }, stop: () => { at(82, 92, () => tap(0), .5); pf('M34 58 L60 84 M60 58 L34 84', null, 8); c.strokeStyle = RED; c.lineWidth = 6; c.stroke(path('M34 58 L60 84 M60 58 L34 84')); },
    soap: () => at(50, 92, soapB, .92), rinse: () => { pf('M50 6 V46', null, 22); c.strokeStyle = '#6DB9E8'; c.lineWidth = 15; c.stroke(path('M50 6 V46')); at(50, 60, () => { circ(0, 0, 22, WH); dirtyHand([0, 0], { foam: 1 }); }, 1); }, towel: () => at(50, 58, () => towel(0), .9),
    dish1: () => { at(46, 54, () => dishF(0), .72); at(70, 60, () => { rr(-18, -14, 36, 24, 5); fs('#FFD23F', 5); }); }, scrub: () => { at(46, 54, () => dishF(1), .72); at(70, 60, () => { rr(-18, -14, 36, 24, 5); fs('#FFD23F', 5); }); }, take: () => { [0, 1, 2].forEach(i => at(50, 86 - i * 14, () => dish(1), .62)); pf('M50 44 V14 M38 26 L50 12 L62 26', null, 7); }, put: () => { [0, 1, 2].forEach(i => at(50, 88 - i * 14, () => dish(0), .62)); arrow(50, 30); },
    don: () => at(50, 50, () => note('don', 32)), pan: () => at(50, 50, () => note('pan', 32)),
    close: () => { rr(18, 10, 64, 80, 3); fs('#A9DAF2'); pf('M50 10 V90', null, 5); pf('M4 50 H14 M96 50 H86', null, 7); circ(42, 52, 3, INK, 0); circ(58, 52, 3, INK, 0); },
    umb: () => pf('M50 12 Q90 16 92 54 Q80 44 70 54 Q60 44 50 54 Q40 44 30 54 Q20 44 8 54 Q10 16 50 12 Z M50 54 V82 Q50 92 40 90', RED, 5), glass: () => { rr(8, 36, 36, 28, 10); fs('#F7B92E'); rr(56, 36, 36, 28, 10); fs('#F7B92E'); pf('M44 46 H56', null, 6); },
    halt: () => { pf('M36 6 H64 L88 30 V64 L64 90 H36 L12 64 V30 Z', RED); rr(26, 40, 48, 14, 3); fs(WH, 0); }, walk: () => { circ(54, 16, 10, TEAL); pf('M52 30 L48 58 M48 58 L64 88 M48 58 L30 86 M52 36 L74 50 M52 36 L32 52', null, 10); },
    binCan: () => at(50, 94, () => binL('binCan'), .74), binPet: () => at(50, 94, () => binL('binPet'), .74), binBurn: () => at(50, 94, () => binL('binBurn'), .74),
    jump: () => { at(50, 34, () => head('happy', 1, 0), .34); pf('M30 78 V54 M22 62 L30 52 L38 62 M70 78 V54 M62 62 L70 52 L78 62 M16 92 H84', null, 6); }, spin: () => pf('M80 50 A30 30 0 1 1 62 23 M46 14 L64 23 L54 40', null, 10),
    wave: () => { pf('M50 92 V52', null, 24); c.strokeStyle = OR; c.lineWidth = 15; c.stroke(path('M50 92 V52')); circ(50, 40, 20, WH); pf('M18 28 Q10 42 18 56 M82 28 Q90 42 82 56', null, 6); },
    right: () => pf('M12 50 H82 M56 22 L86 50 L56 78', null, 12), left: () => pf('M88 50 H18 M44 22 L14 50 L44 78', null, 12), flash: () => { pf('M50 4 V20 M50 80 V96 M4 50 H20 M80 50 H96 M17 17 L28 28 M72 72 L83 83 M17 83 L28 72 M72 28 L83 17', null, 7); circ(50, 50, 20, '#FFD23F'); },
    person: () => at(50, 94, person, .36), none: () => { c.setLineDash([9, 8]); at(50, 94, () => { rr(-34, -168, 68, 166, 18); fs(null, 12); circ(0, -204, 36, null, 12); }, .36); c.setLineDash([]); }, rain: () => { pf('M24 50 Q6 48 12 32 Q18 18 34 22 Q44 4 62 14 Q74 18 74 28 Q94 30 88 46 Q84 52 74 50 Z', '#D5DDE6'); c.strokeStyle = BLUE; c.lineWidth = 7; c.stroke(path('M28 62 L22 84 M50 62 L44 88 M72 62 L66 84')); }, sun: () => { pf('M50 6 V18 M50 82 V94 M6 50 H18 M82 50 H94 M19 19 L27 27 M73 73 L81 81 M19 81 L27 73 M73 27 L81 19', null, 6); circ(50, 50, 22, '#FFD23F'); },
    red: () => circ(50, 50, 32, '#F0422C'), blue: () => circ(50, 50, 32, '#1FA8E0'), can: () => at(50, 50, () => trashItem('can')), pet: () => at(50, 54, () => trashItem('pet'), .85), peel: () => at(50, 50, () => trashItem('peel')),
    head: () => at(50, 78, () => head('ok', 1, 0), .42), belly: () => { rr(18, 16, 64, 70, 14); fs(OR); rr(32, 32, 36, 24, 5); fs(WH, 4); }, foot: () => at(42, 62, () => foot([]), .9),
    sred: () => circ(50, 50, 32, '#F0422C'), syellow: () => circ(50, 50, 32, '#FFC928'), sblue: () => circ(50, 50, 32, '#1FA8E0'), desk: () => { rr(10, 34, 80, 14, 3); fs('#D9A766'); pf('M20 48 V86 M80 48 V86', null, 8); }, broom: () => { pf('M70 6 L48 52', null, 8); pf('M36 48 L62 60 L46 92 L12 76 Z', '#E8B93C'); },
    hot: () => { pf('M50 6 V18 M50 82 V94 M6 50 H18 M82 50 H94 M19 19 L27 27 M73 73 L81 81 M19 81 L27 73 M73 27 L81 19', null, 6); circ(50, 50, 22, RED); }, cold: () => { c.strokeStyle = BLUE; c.lineWidth = 8; c.lineCap = 'round'; c.stroke(path('M50 10 V90 M15 30 L85 70 M15 70 L85 30 M38 16 L50 26 L62 16 M38 84 L50 74 L62 84')); }, ok: () => { circ(50, 50, 34, '#E3F5EA'); pf('M32 52 L45 66 L70 36', null, 9); },
    vague: () => { pf('M14 20 H86 Q92 20 92 28 V62 Q92 70 86 70 H48 L32 86 V70 H14 Q8 70 8 62 V28 Q8 20 14 20 Z', '#EFE7F6'); c.fillStyle = INK; c.font = '700 40px "BIZ UDPGothic",sans-serif'; c.textAlign = 'center'; c.fillText('〜', 50, 60); },
    cup: () => { at(50, 84, cup, .72); arrow(50, 20); pf('M12 88 H88', null, 5); },
    cap: () => { at(50, 136, () => bottle(0), .66); at(66, 32, () => { rr(-18, -12, 36, 22, 5); fs(RED); }, 1, .4); pf('M30 40 Q22 16 44 12', null, 5); },
    tea: () => { at(38, 90, () => cup(1), .62); at(74, 34, () => at(0, 62, () => bottle(0)), .5, -1.9); pf('M40 34 Q37 38 37 52', null, 9); c.strokeStyle = TEA; c.lineWidth = 5; c.stroke(path('M40 34 Q37 38 37 52')); },
    rice: () => { at(50, 44, () => rice(), .72); hands(); }, ume: () => { at(50, 64, () => rice({}), .72); at(50, 18, ume, 1); arrow(50, 54); },
    nigiru: () => { at(50, 50, () => rice({ shaped: 1 }), .6); pf('M4 50 H18 M12 42 L20 50 L12 58 M96 50 H82 M88 42 L80 50 L88 58', null, 6); },
    nori: () => at(50, 52, () => rice({ shaped: 1, nori: 1 }), .78), plate: () => { at(50, 92, plate, .54); at(50, 58, () => rice({ shaped: 1 }), .52); arrow(50, 18); },
    sock: () => at(40, 66, sock, .95), shoe: () => at(38, 56, shoe, .92),
    door: () => { rr(18, 10, 50, 80, 3); fs('#A9DAF2'); pf('M18 10 L52 20 V98 L18 90 Z', TEAL); circ(44, 58, 4, '#FFD23F', 3); },
    go: () => { rr(8, 12, 40, 76, 3); fs('#A9DAF2'); pf('M30 50 H88 M70 32 L90 50 L70 68', null, 10); },
    coin: () => { circ(50, 50, 32, '#E8B93C'); c.fillStyle = INK; c.font = '700 30px "BIZ UDPGothic",sans-serif'; c.textAlign = 'center'; c.fillText('100', 50, 61); },
    button: () => { rr(16, 48, 68, 34, 8); fs('#DCE8F2'); rr(28, 36, 44, 24, 8); fs(RED); arrow(50, 22); },
    wwater: () => { pf('M50 12 Q78 48 78 62 Q78 88 50 88 Q22 88 22 62 Q22 48 50 12 Z', '#6DB9E8'); },
    wwash: () => { circ(50, 52, 36, '#BFE3F5'); pf('M22 54 Q34 40 46 54 T74 54', null, 6); circ(38, 36, 6, WH, 3); circ(60, 34, 9, WH, 3); },
    wspin: () => { circ(50, 52, 36, '#DCE8F2'); pf('M30 52 A20 20 0 1 1 50 72 M42 64 L50 72 L42 80', null, 7); },
    look: () => { circ(42, 42, 26, '#EAF6FF', 7); pf('M62 62 L86 86', null, 13); },
    wrench: () => { pf('M20 80 L56 44 Q48 22 68 14 L62 30 L72 40 L88 32 Q82 56 62 52 L28 88 Q18 90 20 80 Z', '#E8B93C'); },
    again: () => { pf('M28 34 A30 30 0 1 0 60 22 M72 10 L58 22 L72 36', null, 9); pf('M44 40 L64 52 L44 64 Z', '#17754B', 4); }
  };
  function hands() { pf('M10 62 Q18 88 48 86', null, 13); pf('M90 62 Q82 88 52 86', null, 13); c.strokeStyle = OR; c.lineWidth = 6; c.stroke(path('M10 62 Q18 88 48 86')); c.stroke(path('M90 62 Q82 88 52 86')); }
  function icon(ctx, id, S) { c = ctx; c.save(); c.scale(S / 100, S / 100); I[id](); c.restore(); }
  function device(ctx, W, H, name) {
    c = ctx; c.save(); c.scale(H / 260, H / 260); c.translate(W / (H / 260) / 2, 250);
    if (name === 'vending') { rr(-80, -240, 160, 240, 10); fs('#4C7BD9'); rr(-66, -226, 104, 130, 5); fs('#EAF6FF'); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { rr(-58 + i * 24, -216 + j * 62, 17, 40, 4); fs([RED, TEAL, TEA, '#E8B93C'][(i + j) % 4], 3); circ(-49 + i * 24, -166 + j * 62, 4, WH, 2); } rr(48, -180, 20, 34, 3); fs(INK, 0); rr(-56, -66, 84, 38, 4); fs(INK, 0); }
    else { rr(-88, -220, 176, 220, 12); fs(WH); pf('M-88 -176 H88', null); circ(56, -198, 11, '#E8B93C', 4); rr(-70, -208, 60, 20, 4); fs(INK, 0); circ(0, -88, 62, '#AEBBD0'); circ(0, -88, 46, '#6DB9E8', 4); pf('M-44 -84 Q-22 -104 0 -84 T44 -84', null, 5); circ(-14, -104, 8, WH, 3); circ(12, -112, 6, WH, 3); }
    c.restore();
  }
  /* ---- つかいかた用 ---- */
  function finger(x, y, down) { at(x, y, () => { if (down) { c.globalAlpha = .4; circ(0, 0, 36, '#FFD23F', 0); c.globalAlpha = 1; } pf('M-11 8 Q-11 -8 0 -8 Q11 -8 11 8 V44 L38 52 Q50 56 47 70 L40 104 H-10 L-34 66 Q-38 54 -26 54 L-11 64 Z', '#FFE3CC'); }, down ? .95 : 1.05); }
  function ticket(id, x, y, on, S = 1) { at(x, y, () => { rr(-62, -72, 124, 148, 6); fs(on ? '#FFF1B0' : WH, on ? 8 : 5); c.save(); c.translate(-44, -66); c.scale(.88, .88); I[id](); c.restore(); c.fillStyle = INK; c.font = '700 18px "BIZ UDPGothic",sans-serif'; c.textAlign = 'center'; const w = CARDS[id][1].split(' '); w.length > 1 ? (c.fillText(w[0], 0, 44), c.fillText(w[1], 0, 65)) : c.fillText(w[0], 0, 55); }, S); }
  function rail(x, y, w, n) { rr(x, y, w, 26, 6); fs('#C5D0D6', 0); for (let i = 0; i < n; i++) { const cx = x + w * (i + .5) / n; c.setLineDash([10, 9]); rr(cx - 62, y + 34, 124, 148, 6); fs('#E3EDF1', 3); c.setLineDash([]); } }
  function sub(ctx, x, y, w, h, o) { ctx.save(); ctx.translate(x, y); rrc(ctx, w, h); ctx.save(); ctx.clip(); scene(ctx, w, h, o); ctx.restore(); c = ctx; rr(0, 0, w, h, 10); fs(null); ctx.restore(); c = ctx; }
  function sub2(ctx, x, y, w, h, s) { ctx.save(); ctx.translate(x, y); rrc(ctx, w, h); ctx.fillStyle = WH; ctx.fill(); ctx.clip(); const cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; result(cv.getContext('2d'), w * 2, h * 2, 'tea', s); ctx.drawImage(cv, 0, 0, w, h); ctx.restore(); c = ctx; at(x, y, () => { rr(0, 0, w, h, 10); fs(null, 4); }); }
  function rrc(ctx, w, h) { ctx.beginPath(); ctx.roundRect(0, 0, w, h, 10); }
  function movie(ids, T) { const r = World.run('tea', {}, ids), n = r.steps.length, k = Math.floor(T / 1.7); if (T < 0) return { sc: 'tea', to: r.init, T }; if (k >= n) return { sc: 'tea', to: r.end, T, mood: r.ok ? 'happy' : 'odd' }; const s = r.steps[k], t = cl((T - k * 1.7) / 1.5); return { sc: 'tea', from: s.from, to: s.to, id: s.id, t, T, k, mood: s.odd && t > .72 ? 'odd' : 'ok' }; }
  function howto(ctx, W, H, page, T) {
    c = ctx; c.save(); c.fillStyle = '#F4F7F8'; c.fillRect(0, 0, W, H); const k = Math.min(W / 900, H / 500); c.translate((W - 900 * k) / 2, (H - 500 * k) / 2); c.scale(k, k);
    if (page === 0) { const m = movie(['cup', 'tea'], (T % 6.4) - .6); sub(c, 330, 20, 550, 460, m); [['cup', 0], ['tea', 1]].forEach(([id, i]) => ticket(id, 170, 122 + i * 236, m.k === i, 1.25)); c.fillStyle = INK; pf('M170 226 V254 M158 243 L170 257 L182 243', null, 6); }
    if (page === 1) { const t = T % 5, a = seg(t, .9, 1.5), b = seg(t, 2.6, 3.2); rail(240, 40, 420, 2); ticket('cup', lerp(330, 345, a), lerp(380, 146, a)); ticket('tea', lerp(570, 555, b), lerp(380, 146, b));
      const f = t < 1.5 ? mix([450, 470], [345, 390], seg(t, 0, .7)) : mix([345, 390], [585, 390], seg(t, 1.6, 2.4)); finger(f[0], f[1], (t > .7 && t < 1.1) || (t > 2.4 && t < 2.8)); }
    if (page === 2) { const t = T % 4, on = t > 1.7; const g = World.run('tea', {}, ['cup', 'tea']).end, b = World.run('tea', {}, ['tea', 'cup']).end;
      if (on) { rr(18, 68, 420, 344, 16); fs('#FFD23F'); } sub2(c, 32, 82, 392, 316, g); sub2(c, 476, 82, 392, 316, b); const f = mix([460, 440], [250, 330], seg(t, .4, 1.4)); finger(f[0], f[1], t > 1.6 && t < 2.1); }
    if (page === 3) { const t = T % 6.6, m = movie(['cup', 'tea'], t - 1.6); sub(c, 250, 14, 400, 250, m); ticket('cup', 90, 140, m.k === 0, 1.15); ticket('tea', 810, 140, m.k === 1, 1.15); const d = t > 1 && t < 1.4; rr(270, 310 + (d ? 6 : 0), 360, 100, 20); fs('#17754B', 6); c.fillStyle = WH; c.font = '700 44px "BIZ UDPGothic",sans-serif'; c.textAlign = 'center'; c.fillText('うごかす', 478, 376 + (d ? 6 : 0)); pf(`M306 ${338 + (d ? 6 : 0)} L346 ${360 + (d ? 6 : 0)} L306 ${382 + (d ? 6 : 0)} Z`, WH, 0); if (t < 2) { const f = mix([700, 440], [560, 384], seg(t, 0, .9)); finger(f[0], f[1], d); } }
    if (page === 4) { const t = T % 6, a = seg(t, 2, 2.9), fixed = t > 3.2; const g = World.run('tea', {}, fixed ? ['cup', 'tea'] : ['tea', 'cup']).end; sub(c, 440, 40, 430, 400, { sc: 'tea', to: g, thumb: 1, T: t, mood: fixed ? 'happy' : 'odd' }); rail(20, 100, 380, 2); ticket('tea', lerp(115, 305, a), 206 - Math.sin(a * Math.PI) * 30); ticket('cup', lerp(305, 115, a), 206 + Math.sin(a * Math.PI) * 40); if (t > 1.2 && t < 3.2) finger(lerp(115, 305, a) + 10, 236 - Math.sin(a * Math.PI) * 30, a > 0 && a < 1); }
    c.restore();
  }
  return { scene, result, cells, icon, device, howto };
})();
