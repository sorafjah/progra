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
    c.fillStyle = '#EEF3F5'; c.fillRect(L, -400, R - L, 830);
  }
  function counter(L, R) {
    c.fillStyle = '#FFFFFF'; c.fillRect(L, 396, R - L, 62); c.fillStyle = '#D5DFE4'; c.fillRect(L, 458, R - L, 500);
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
    c.fillStyle = '#F1F0F4'; c.fillRect(L, -400, 600 - L, 1200); c.fillStyle = '#DDF0F8'; c.fillRect(600, -400, R - 600, 1200);
    c.fillStyle = '#C3DDB5'; c.fillRect(600, 440, R - 600, 600); c.fillStyle = '#DCD2C6'; c.fillRect(L, 440, 600 - L, 600);
    c.strokeStyle = '#9AA9B8'; c.lineWidth = 4; c.beginPath(); c.moveTo(L, 440); c.lineTo(R, 440); c.stroke();
    rr(588, -400, 24, 490, 0); fs('#B9BCCB', 4);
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
  /* 舞台全体。box=[x,y,w,h] に収める */
  function scene(ctx, W, H, o) {
    c = ctx; c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
    const crop = o.thumb ? (o.sc === 'dress' ? [20, 10, 860, 500] : [180, 60, 600, 410]) : [20, 24, 860, 480];
    const k = Math.min(W / crop[2], H / crop[3]); c.scale(k, k);
    const ox = (W / k - crop[2]) / 2 - crop[0], oy = (H / k - crop[3]) / 2 - crop[1]; c.translate(ox, oy);
    const V = Object.assign({ from: o.to, id: null, t: 1, T: 0, mood: 'ok' }, o, { L: -ox - 5, R: W / k - ox + 5 });
    (o.sc === 'dress' ? hallway : kitchen)(V); c.restore();
  }
  /* ---- 結果だけの絵（見本と予想）。ロボットは描かない。320×220 ---- */
  function result(ctx, W, H, sc, s) {
    c = ctx; c.save(); c.clearRect(0, 0, W, H); const k = Math.min(W / 320, H / 220); c.scale(k, k); const L = -(W / k - 320) / 2 - 2, R = 322 - L; c.translate(-L - 2, (H / k - 220) / 2);
    const line = y => { c.strokeStyle = '#9AA9B8'; c.lineWidth = 4; c.beginPath(); c.moveTo(L, y); c.lineTo(R, y); c.stroke(); };
    if (sc === 'tea') { line(186); if (s.spill) at(160, 186, () => puddle(s.cup ? 1.25 : 1.1)); if (s.cup) at(160, 186, () => cup(s.fill), 1.75); }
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
    can: () => { rr(30, 16, 40, 70, 9); fs(TEAL); rr(32, 38, 36, 24, 0); fs(WH, 4); },
    water: () => { pf('M50 12 Q78 48 78 62 Q78 88 50 88 Q22 88 22 62 Q22 48 50 12 Z', '#6DB9E8'); },
    wash: () => { circ(50, 52, 36, '#BFE3F5'); pf('M22 54 Q34 40 46 54 T74 54', null, 6); circ(38, 36, 6, WH, 3); circ(60, 34, 9, WH, 3); },
    spin: () => { circ(50, 52, 36, '#DCE8F2'); pf('M30 52 A20 20 0 1 1 50 72 M42 64 L50 72 L42 80', null, 7); },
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
  return { scene, result, icon, device, howto };
})();
