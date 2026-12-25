(() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const app = $('#app'), over = $('#over');
  const R = s => s.replace(/\{([^|]+)\|([^}]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>');
  const kana = s => s.replace(/\{([^|]+)\|([^}]+)\}/g, '$2');
  const plain = s => s.replace(/\{([^|]+)\|([^}]+)\}/g, '$1');
  /* ---- 設定と記録（この端末の中だけ） ---- */
  const KEY = 'robot-onegai-1';
  let st = { level: 1, predict: true, voice: 'none', autoRead: true, sound: true, slow: false, seen: false, done: {} };
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
  const VOICES = [['none', 'なし'], ['mio', 'みお'], ['yamato', 'やまと'], ['oneesan', 'おねえさん'], ['sasayaki', 'ささやき']];
  if (!VOICES.some(v => v[0] === st.voice)) st.voice = 'none';
  const voiceUI = () => document.body.classList.toggle('novoice', st.voice === 'none'); voiceUI();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } };
  /* ---- 声と音 ---- */
  const vEl = new Audio(); let vTok = 0, vLock = true; const miss = new Set();
  const VBASE = 'voice/';
  /* iPad・iPhone は、最初のタップの中で一度鳴らしておかないと、あとから鳴らせない */
  addEventListener('pointerup', () => { if (!vLock) return; vLock = false; if (!vEl.src) { vEl.src = VBASE + 'silent.mp3'; vEl.play().catch(() => { vLock = true; }); } }, true);
  const sentences = s => (plain(s).match(/(?:「[^」]*」|[^。！？])+[。！？]?/g) || []).map(x => x.trim()).filter(Boolean);
  function clip(n) { return new Promise(ok => { const done = () => { clearTimeout(tm); if (vEl.onended === done) vEl.onended = vEl.onerror = null; ok(); }; const tm = setTimeout(done, 9000); vEl.onended = vEl.onerror = done; vEl.src = VBASE + st.voice + '/' + n + '.mp3'; vEl.play().catch(done); }); }
  async function speak(s) { hush(); if (st.voice === 'none') return; const tk = ++vTok; for (const x of sentences(s)) { if (tk !== vTok) return; const n = VOICE[x]; if (n) await clip(n); else miss.add(x); } }
  const hush = () => { vTok++; try { vEl.pause(); } catch (e) { } };
  const auto = s => st.voice !== 'none' && st.autoRead ? speak(s) : Promise.resolve();
  let ac;
  function tone(list) { if (!st.sound) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); list.forEach(([f, at, d, ty]) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = ty || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02); }); } catch (e) { } }
  const SFX = { put: () => tone([[520, 0, .09]]), off: () => tone([[330, 0, .09]]), step: () => tone([[440, 0, .1], [660, .07, .1]]), odd: () => tone([[300, 0, .16, 'sine'], [225, .15, .3, 'sine']]), don: () => tone([[110, 0, .3, 'sine'], [82, .02, .35]]), pan: () => tone([[1250, 0, .06, 'square'], [900, .01, .09]]), jump: () => tone([[392, 0, .12], [784, .1, .2]]), spin: () => tone([[523, 0, .1], [659, .1, .1], [784, .2, .1], [659, .3, .15]]), wave: () => tone([[659, 0, .15], [587, .18, .15], [659, .36, .2]]), right: () => tone([[440, 0, .1], [494, .16, .1], [523, .32, .12]]), left: () => tone([[523, 0, .1], [494, .16, .1], [440, .32, .12]]), flash: () => tone([[1047, 0, .12], [1319, .1, .12], [1568, .2, .3]]), ok: () => tone([[523, 0, .16], [659, .13, .16], [784, .26, .16], [1047, .39, .45]]) };
  /* ---- 描画 ---- */
  let live = []; /* 動いている絵 */
  function fit(cv) { const b = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), w = Math.round(b.width * d), h = Math.round(b.height * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); return [x, w, h]; }
  const t0 = performance.now(); let last = t0;
  function loop(now) { const dt = Math.min((now - last) / 1000, 1 / 30); last = now; live = live.filter(l => l.cv.isConnected); live.forEach(l => { const [x, w, h] = fit(l.cv); if (w && h) l.draw(x, w, h, (now - t0) / 1000, dt); }); requestAnimationFrame(loop); }
  const still = (cv, fn) => { const [x, w, h] = fit(cv); if (w && h) fn(x, w, h); };
  function icons(root) { $$('canvas[data-icon]', root).forEach(cv => still(cv, (x, w) => { x.clearRect(0, 0, w, w); Art.icon(x, cv.dataset.icon, w); })); $$('canvas[data-dev]', root).forEach(cv => still(cv, (x, w, h) => { x.clearRect(0, 0, w, h); Art.device(x, w, h, cv.dataset.dev); })); }
  let stills = []; /* 大きさが変わったら描き直す */
  addEventListener('resize', () => { icons(document); stills.forEach(f => f()); });
  const say = s => `<button class="say" data-say="${s.replace(/"/g, '')}" aria-label="読み上げる"><svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8.5q3 3.500 0 7M18.500 5.500q6 6.500 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>`;
  document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) speak(b.dataset.say); });
  const show = h => { hush(); live = []; stills = []; app.innerHTML = h; icons(app); scrollTo(0, 0); };
  const on = (q, f, r = document) => $$(q, r).forEach(e => e.addEventListener('click', ev => f(e, ev)));

  /* ---- 表紙 ---- */
  function title() {
    show(`<main class="title"><canvas class="hero" aria-hidden="true"></canvas><div class="tbox"><h1>ロボットに<br>おねがい</h1><p>${R('はじめての プログラミング')}</p>
      <button class="go" id="start">はじめる</button><button class="sub" id="how">${R('つかいかたを {見|み}る')}</button><button class="sub" id="vo"></button></div><div class="foot"><button id="cred">クレジット</button><button id="teach">${R('{先生|せんせい}へ')}</button></div></main>`);
    const seq = World.run('onigiri', { goal: {} }, ['rice', 'ume', 'nigiru', 'nori', 'plate']);
    live.push({ cv: $('.hero'), draw: (x, w, h, T) => { const a = T % 13, k = Math.floor(a / 2.1), s = seq.steps[k]; Art.scene(x, w, h, s ? { sc: 'onigiri', from: s.from, to: s.to, id: s.id, t: Math.min(1, (a - k * 2.1) / 1.7), T } : { sc: 'onigiri', to: seq.end, T, mood: 'happy' }); } });
    on('#start', () => { SFX.put(); st.seen ? home() : howto(home); }); on('#how', () => howto(title)); on('#teach', teacher); on('#cred', () => credits(title)); const lab = () => { if ($('#vo')) $('#vo').innerHTML = R('{声|こえ}：') + VOICES.find(v => v[0] === st.voice)[1]; }; lab(); on('#vo', () => voices(lab));
  }

  /* ---- つかいかた ---- */
  const HOW = [
    ['ロボットの「ロボタ」です', 'カードに {書|か}いてある とおりに、{動|うご}きます。'],
    ['ならべる', '{下|した}の カードを タップします。{上|うえ}に {順番|じゅんばん}に ならびます。'],
    ['{予想|よそう}する', '{動|うご}かすと、どうなるかな？ {絵|え}を {一|ひと}つ えらびます。'],
    ['{動|うご}かす', 'カードが {順番|じゅんばん}に {光|ひか}って、ロボットが {動|うご}きます。'],
    ['{直|なお}す', 'へんに なっても だいじょうぶ。カードを {動|うご}かして、もう{一回|いっかい}。']
  ];
  function howto(back) {
    let p = 0;
    over.innerHTML = `<div class="veil"><section class="how" role="dialog" aria-modal="true" aria-label="つかいかた"><header><ol class="tabs">${HOW.map((h, i) => `<li><button data-p="${i}" aria-label="${plain(h[0])}"></button></li>`).join('')}</ol></header><canvas></canvas><div class="htext"></div><footer><button class="sub" id="hprev">もどる</button><button class="go" id="hnext"></button></footer></section></div>`;
    let base = 0, nowT = 0; const end = () => { hush(); over.innerHTML = ''; st.seen = true; save(); back && back(); };
    const draw = () => { base = nowT; $('.htext').innerHTML = `<h2>${R(HOW[p][0])}</h2><p>${R(HOW[p][1])}</p>${say(HOW[p][0] + '。' + HOW[p][1])}`; $$('.tabs button').forEach((b, i) => { b.classList.toggle('on', i === p); b.setAttribute('aria-current', i === p ? 'step' : 'false'); }); $('#hprev').innerHTML = p ? 'もどる' : 'とじる'; $('#hnext').innerHTML = p === HOW.length - 1 ? 'やってみる' : 'つぎへ'; auto(HOW[p][0] + '。' + HOW[p][1]); };
    draw(); live.push({ cv: $('.how canvas'), draw: (x, w, h, T) => { nowT = T; if (!base) base = T; Art.howto(x, w, h, p, Math.max(0, T - base)); } });
    on('.tabs button', b => { p = +b.dataset.p; draw(); }); on('#hprev', () => { if (p) { p--; draw(); } else end(); }); on('#hnext', () => { SFX.put(); if (p < HOW.length - 1) { p++; draw(); } else end(); });
  }

  /* ---- えらぶ画面 ---- */
  const LV = ['かんたん', 'ふつう', 'チャレンジ'];
  const isDone = (ci, pi) => st.done[CHAPTERS[ci].id + pi];
  const firstUndone = ci => Math.max(0, CHAPTERS[ci].problems.findIndex((_, pi) => !isDone(ci, pi)));
  const PICS = [['tea', {}, ['tea', 'cup']], ['onigiri', {}, ['rice', 'ume', 'nigiru', 'nori', 'plate']], ['wash', {}, ['soap']], ['dress', {}, ['shoe', 'sock']], ['dish', { n: 6 }, ['dish1', 'dish1', 'dish1']], 'if', ['dance', {}, []]];
  function home() {
    show(`<header class="bar"><button class="back" id="b">もどる</button><h1>どれを やる？</h1><button class="sub sm" id="how">つかいかた</button></header>
    <main class="home"><div class="lv" role="group" aria-label="むずかしさ">${LV.map((l, i) => `<button data-l="${i}" aria-pressed="${st.level === i}">${l}</button>`).join('')}</div>
    <div class="chs">${CHAPTERS.map((c, ci) => `<button class="ch" data-go="${ci}"><canvas data-ch="${ci}"></canvas><span class="nm"><b>${ci + 1}</b><span>${R(c.name)}</span></span><span class="cnt" role="img" aria-label="${c.problems.length}の うち ${c.problems.filter((_, i) => isDone(ci, i)).length} できた">${c.problems.map((_, pi) => `<i class="${isDone(ci, pi) ? 'dn' : ''}"></i>`).join('')}</span></button>`).join('')}</div></main>`);
    const nx = CHAPTERS.findIndex((c, ci) => c.problems.some((_, pi) => !isDone(ci, pi))); if (nx >= 0) $$('[data-go]')[nx].classList.add('next');
    const dr = () => $$('[data-ch]').forEach(cv => still(cv, (x, w, h) => { const q = PICS[cv.dataset.ch]; q === 'if' ? Art.cells(x, w, h, 'sky', [['rain', 'umb'], ['sun', 'glass']]) : Art.result(x, w, h, q[0], World.run(...q).end); })); dr(); stills.push(dr);
    on('#b', title); on('#how', () => howto()); on('[data-l]', b => { st.level = +b.dataset.l; save(); $$('[data-l]').forEach(x => x.setAttribute('aria-pressed', x === b)); SFX.put(); });
    on('[data-go]', b => { const c = +b.dataset.go; SFX.put(); play(c, firstUndone(c)); });
  }

  /* ---- 問題 ---- */
  let G = null;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const MAXN = 9;
  function setup(ci, pi) {
    const p = CHAPTERS[ci].problems[pi], lv = st.level, extra = [...(p.extra || [])]; if (lv === 2) extra.push(...(p.hard || []));
    let start; const n = p.slots || (p.start || p.answer).length;
    if (p.free) start = (st.work && st.work[p.free] || []).concat(Array(n).fill(null)).slice(0, n);
    else if (p.start) start = [...(lv === 0 && p.startEasy || lv === 2 && p.startHard || p.start)];
    else { const pre = lv === 0 && !p.noPrefill ? Math.max(0, n - 2) : 0; start = p.answer.map((x, i) => i < pre ? x : null); }
    const cards = []; let k = 0; const rail = start.map(() => null); let tray, home0 = new Set();
    if (p.palette) { start.forEach((id, i) => { if (id) { cards.push({ k, id }); rail[i] = k++; } }); tray = null; }
    else {
      const all = [...p.answer, ...extra]; all.forEach(id => cards.push({ k: k++, id }));
      start.forEach((id, i) => { if (id) rail[i] = cards.find(c => c.id === id && !rail.includes(c.k)).k; });
      home0 = new Set(rail); const out = cards.filter(c => !home0.has(c.k)).map(c => c.k); tray = shuffle([...out]); if (out.length > 1 && tray.join() === out.join()) tray.reverse();
      tray = [...tray, ...cards.filter(c => home0.has(c.k)).map(c => c.k)];
    }
    const g = { ci, pi, p, cards, rail, tray, home0, N: p.loop ? (p.free && st.work && st.work.danceN || 1) : 0, mode: 'edit', res: null, at: -1, t: 1, pred: null, fixes: 0, flag: -1 };
    if (p.big) { g.saved = g.rail; g.savedTray = g.tray; cards.push({ k, id: p.big }); g.rail = [k]; g.tray = []; g.home0 = new Set([...g.home0, k]); g.closed = true; }
    return g;
  }
  const cardIn = id => `<canvas data-icon="${id}"></canvas><span>${CARDS[id][0].split(' ').map(w => `<em>${R(w)}</em>`).join(' ')}</span>`;
  const cardHTML = (c, cls = '', at = '') => `<button class="card ${cls} ${c.id.startsWith('big_') ? 'bigc' : ''}" data-k="${c.k}" ${at}>${cardIn(c.id)}</button>`;
  function play(ci, pi) {
    G = setup(ci, pi); const ch = CHAPTERS[ci], p = G.p;
    show(`<div class="play n${G.saved ? G.saved.length : G.rail.length} ${p.conds ? 'rules' : ''} ${p.loop ? 'looped' : ''}" data-mode="edit"><header class="bar"><button class="back" id="b">もどる</button><nav class="cnt">${ch.problems.map((_, i) => `<button data-jump="${i}" class="${i === pi ? 'on' : ''}" aria-label="${i + 1}ばん"></button>`).join('')}</nav><button class="q" id="how" aria-label="つかいかた">？</button></header>
    <div class="stage"><canvas id="stage"></canvas><figure><figcaption>${p.free || p.conds ? '' : R('{見本|みほん}')}</figcaption><canvas id="goal"></canvas></figure></div><div class="msg" id="msg" aria-live="polite"></div>
    <div class="rail" id="rail"></div><div class="ctl" id="ctl"></div></div>`);
    G.goal = () => $('#goal') && still($('#goal'), (x, w, h) => { if (p.free === 'touch') { x.fillStyle = '#F1F0F4'; x.fillRect(0, 0, w, h); Art.scene(x, w, h, { sc: 'dance', to: { x: 0 }, T: 1, mood: 'happy', zones: 1 }); } else if (p.conds) Art.cells(x, w, h, p.scene, p.conds.map(c => [c, null])); else Art.result(x, w, h, p.scene, goalRes().end); }); stills.push(() => G.goal());
    live.push({ cv: $('#stage'), draw: drawStage });
    on('#b', home); on('#how', () => { if (G.mode !== 'run') howto(); }); on('[data-jump]', b => { SFX.put(); play(ci, +b.dataset.jump); });
    $('#stage').addEventListener('pointerdown', touchBot);
    message(p.title); draw(); auto(p.title);
  }
  const OK = ['cup', 'cap', 'tea'];
  const times = (a, n) => [].concat(...Array(n).fill(a));
  function goalRes() { const p = G.p; return World.run(p.scene, p.opts, p.scene === 'tea' ? OK.filter(x => x !== 'cap' || p.opts && p.opts.cap) : times(p.answer, p.loop || 1)); }
  function message(s, cls = '') { G.msg = s; $('#msg').className = 'msg ' + cls; $('#msg').innerHTML = s ? `<p>${R(s)}</p>${say(s)}` : ''; }
  /* 1手の速さ：くりかえしの2回目からは速くする */
  const stepSec = () => (st.slow ? 1.5 : 1) * (G.p.free || G.p.scene === 'drum' ? .85 : G.p.loop && G.at >= G.rail.filter(k => k !== null).length ? .8 : G.p.slots === 4 && G.at > 0 ? 1 : 1.7);
  function drawStage(x, w, h, T, dt) {
    if (G.mode === 'edit') return; const o = { sc: G.p.scene, T, use: G.cards.map(c => c.id) };
    if (G.mode === 'touch') { G.t = Math.min(1, G.t + dt / 1); Object.assign(o, { from: { x: 0 }, to: { x: 0 }, id: G.act, t: G.act ? G.t : 1, mood: G.act && G.t < 1 ? 'happy' : 'ok', zones: !G.act || G.t >= 1 }); G.map = Art.scene(x, w, h, o); return; }
    if (G.at < 0 || !G.res) o.to = World.init(G.p.scene, G.p.opts);
    else {
      const s = G.res.steps[G.at]; if (G.t < 1) { G.t = Math.min(1, G.t + dt / stepSec() * (G.fast || 1)); if (s.odd && !G.snd && G.t > .72) { G.snd = 1; SFX.odd(); } if (G.t >= 1) setTimeout(landed); }
      Object.assign(o, { from: s.from, to: s.to, id: s.id, ev: s.ev, t: G.t }); o.mood = s.odd && G.t > .72 ? 'odd' : 'ok';
      if (G.t >= 1 && G.at === G.res.steps.length - 1 && G.mode !== 'run') o.mood = G.res.ok ? 'happy' : s.odd ? 'odd' : 'ok';
    }
    Art.scene(x, w, h, o);
  }
  function touchBot(e) {
    if (G.mode !== 'touch' || G.act && G.t < 1) return; const cv = $('#stage'), b = cv.getBoundingClientRect(), m = G.map, d = cv.width / b.width, y = (e.clientY - b.top) * d / m.k - m.oy, x = (e.clientX - b.left) * d / m.k - m.ox;
    if (x < 270 || x > 630) return; const i = y < 235 ? 0 : y < 372 ? 1 : 2, k = G.rail[i], id = G.cards.find(c => c.k === k).id; G.act = id; G.t = 0; (SFX[id] || SFX.put)(); $$('.rail .card').forEach((c, j) => c.classList.toggle('on', j === i));
  }
  const railIdx = () => G.rail.map((k, i) => k === null ? -1 : i).filter(i => i >= 0);
  /* n番目の手が、どの場所のカードか */
  const slotOf = n => G.p.conds ? G.p.conds.indexOf(G.res.steps[n].ev) : railIdx()[n % railIdx().length];
  const ready = () => G.p.conds ? G.rail.every(k => k !== null) : railIdx().length > 0;
  function draw() {
    const cur = G.at >= 0 && G.res && G.mode === 'run' ? slotOf(G.at) : -1, ed = G.mode === 'edit', hole = ed ? G.rail.indexOf(null) : -1, p = G.p; $('.play').dataset.mode = G.mode;
    const lap = G.N && G.mode === 'run' ? Math.floor(G.at / railIdx().length) + 1 : 0;
    const loop = G.N ? `<div class="loop">${ed ? `<button id="nm" aria-label="{回数|かいすう}を へらす" ${G.N <= 1 ? 'disabled' : ''}>−</button>` : ''}<span><b>${lap || G.N}</b>${R('{回|かい}')}${lap ? `<small> / ${G.N}</small>` : ''}</span>${ed ? `<button id="np" aria-label="ふやす" ${G.N >= MAXN ? 'disabled' : ''}>＋</button>` : ''}<em>くりかえす</em></div>`.replace(/\{([^|]+)\|[^}]+\}/g, '$1') : '';
    $('#rail').innerHTML = loop + `<div class="slots">` + G.rail.map((k, i) => `<div class="slot" data-i="${i}">${p.conds ? `<div class="cond"><canvas data-icon="${p.conds[i]}"></canvas><span>${CONDS[p.conds[i]].split(' ').map(w => `<em>${R(w)}</em>`).join(' ')}</span></div>` : ''}${k === null ? `<div class="hole ${i === hole ? 'nexth' : ''}"></div>` : cardHTML(G.cards.find(c => c.k === k), (i === cur ? 'on ' : '') + (i === G.flag ? 'flag' : ''), `data-r="${i}"`)}</div>`).join('') + '</div>';
    const c = $('#ctl');
    if (ed) c.innerHTML = `<div class="tray">${p.palette ? p.palette.map(id => `<button class="card" data-new="${id}">${cardIn(id)}</button>`).join('') : G.tray.filter(k => !G.home0.has(k) || !G.rail.includes(k)).map(k => G.rail.includes(k) ? '<div class="gone"></div>' : cardHTML(G.cards.find(c => c.k === k), '', 'data-t="1"')).join('')}</div><button class="go run" id="run" ${ready() ? '' : 'disabled'}>${R('{動|うご}かす')}</button>`;
    else if (G.mode === 'run') c.innerHTML = '';
    else if (G.mode === 'free' || G.mode === 'touch') c.innerHTML = `${G.mode === 'free' ? `<button class="sub" id="re">もう${R('{一回|いっかい}')} ${R('{見|み}る')}</button>` : ''}<button class="sub" id="fix">カードを かえる</button><button class="go" id="next">できあがり</button>`;
    else if (G.mode === 'open') c.innerHTML = `<button class="go" id="split">${R('{小|ちい}さく {分|わ}ける')}</button>`;
    else c.innerHTML = G.mode === 'clear' ? `<button class="sub" id="again">${R(p.more ? 'ほかの {順番|じゅんばん}も ためす' : 'もう{一回|いっかい}')}</button><button class="go" id="next">つぎへ</button>` : G.mode === 'find' ? '' : `<button class="go" id="fix">${R('{直|なお}す')}</button>`;
    icons($('#rail')); icons(c); G.goal();
    on('#run', () => { hush(); SFX.put(); st.predict && !p.free && !G.closed && !p.conds ? predict() : start(); }); on('#re', start);
    on('#nm', () => { G.N--; SFX.off(); draw(); }); on('#np', () => { G.N++; SFX.put(); draw(); });
    on('#split', () => { SFX.ok(); G.closed = false; G.rail = G.saved; G.tray = G.savedTray; G.home0 = new Set(G.rail.filter(k => k !== null)); G.at = -1; G.res = null; G.flag = -1; G.mode = 'edit'; message(MSG.split); draw(); auto(G.msg); });
    on('#fix', () => { G.mode = 'edit'; G.at = -1; G.res = null; G.act = null; G.fixes++; message(p.free ? p.title : p.hint); draw(); auto(G.msg); });
    on('#again', () => play(G.ci, G.pi)); on('#next', () => { SFX.put(); if (p.free) { st.done[CHAPTERS[G.ci].id + G.pi] = 1; save(); } G.pi + 1 < CHAPTERS[G.ci].problems.length ? play(G.ci, G.pi + 1) : bridge(G.ci); });
    $$('[data-new]').forEach(el => dragging(el, () => fresh(el.dataset.new), () => { const h = G.rail.indexOf(null); if (h < 0) { message(MSG.full); auto(MSG.full); return; } G.rail[h] = fresh(el.dataset.new); SFX.put(); edited(); }));
    bind();
  }
  function fresh(id) { const k = Math.max(-1, ...G.cards.map(c => c.k)) + 1; G.cards.push({ k, id }); return k; }
  function edited() { G.flag = -1; if (G.p.free) { st.work = st.work || {}; st.work[G.p.free] = G.rail.map(k => k === null ? null : G.cards.find(c => c.k === k).id); } save(); draw(); }
  function goStep(i) { G.at = i; G.t = 0; G.snd = 0; draw(); const s = G.res.steps[i]; if (s.say) { message(s.say, s.odd ? 'odd' : ''); auto(s.say); } }
  /* カードの操作：タップでもドラッグでもよい */
  function dragging(el, getK, onTap) {
    let sx, sy, ghost = null, dragged = false;
    el.addEventListener('click', () => { if (dragged) { dragged = false; return; } onTap(); }); if (G.mode !== 'edit') return;
    const drop = () => { ghost && ghost.remove(); ghost = null; el.classList.remove('lift'); $$('.slot.into').forEach(s => s.classList.remove('into')); };
    const slotAt = e => { const x = document.elementFromPoint(e.clientX, e.clientY); return x && x.closest('.slot'); };
    el.addEventListener('pointerdown', e => { dragged = false; sx = e.clientX; sy = e.clientY; try { el.setPointerCapture(e.pointerId); } catch (_) { } });
    el.addEventListener('pointermove', e => {
      if (sx === undefined || !e.buttons) return;
      if (!ghost && Math.hypot(e.clientX - sx, e.clientY - sy) > 12) { dragged = true; const b = el.getBoundingClientRect(); ghost = el.cloneNode(true); ghost.classList.add('ghost'); ghost.style.width = b.width + 'px'; ghost.style.height = b.height + 'px'; document.body.append(ghost); const c0 = $('canvas', el), c1 = $('canvas', ghost); c1.width = c0.width; c1.height = c0.height; c1.getContext('2d').drawImage(c0, 0, 0); el.classList.add('lift'); }
      if (ghost) { ghost.style.left = e.clientX - ghost.offsetWidth / 2 + 'px'; ghost.style.top = e.clientY - ghost.offsetHeight / 2 + 'px'; const s = slotAt(e); $$('.slot').forEach(x => x.classList.toggle('into', x === s)); }
    });
    el.addEventListener('pointerup', e => { sx = undefined; if (!ghost) return; const s = slotAt(e), old = el.dataset.k === undefined ? -1 : G.rail.indexOf(+el.dataset.k); drop(); if (s) place(getK(), +s.dataset.i, old); else if (old >= 0) G.rail[old] = null; else return; SFX.put(); edited(); });
    el.addEventListener('pointercancel', () => { sx = undefined; drop(); });
  }
  function bind() { $$('.play .card[data-k]').forEach(el => { const k = +el.dataset.k; dragging(el, () => k, () => tap(k)); }); }
  function place(k, i, from) {
    const r = G.rail; if (G.closed) return;
    if (G.p.conds) { if (from >= 0) [r[from], r[i]] = [r[i], r[from]]; else r[i] = k; return; }
    if (from >= 0) { r.splice(from, 1); r.splice(i, 0, k); return; }
    if (r[i] === null) { r[i] = k; return; }
    let h = -1; r.forEach((x, j) => { if (x === null && (h < 0 || Math.abs(j - i) < Math.abs(h - i))) h = j; });
    if (h < 0) r[i] = k; else { r.splice(h, 1); r.splice(i, 0, k); }
  }
  function tap(k) {
    const from = G.rail.indexOf(k);
    if (G.mode === 'edit') {
      if (G.closed) return;
      if (from >= 0) { G.rail[from] = null; SFX.off(); } else { const h = G.rail.indexOf(null); if (h < 0) { message(MSG.full); auto(MSG.full); return; } G.rail[h] = k; SFX.put(); }
      edited(); return;
    }
    if (from < 0 || !['find', 'review', 'clear'].includes(G.mode)) return;
    const n = G.res.steps.findIndex((_, i) => slotOf(i) === from); if (n < 0) return;
    if (G.mode === 'find') {
      const s = G.res.steps[n]; G.at = n; G.t = 0; G.snd = 0;
      if (n === G.res.oddAt) { G.flag = from; G.mode = 'review'; draw(); message(MSG.found + ' ' + s.say, 'good'); auto(G.msg); SFX.ok(); }
      else { draw(); message(n < G.res.oddAt ? MSG.early + MSG.later : MSG.before); auto(G.msg); }
      return;
    }
    goStep(n);
  }
  /* ---- 予想：本当の結果と、ほかの起こりうる結果を絵で見せる ---- */
  const usedIds = () => { const id = i => G.rail[i] === null ? null : G.cards.find(c => c.k === G.rail[i]).id; return G.p.conds ? G.p.events.map(e => [id(G.p.conds.indexOf(e)), e]) : times(railIdx().map(id), G.N || 1); };
  function predict() {
    const ids = usedIds(), p = G.p, real = World.run(p.scene, p.opts, ids), opts = [real], keys = new Set([real.key]), body = railIdx().length, want = st.level === 0 ? 2 : 3;
    const add = r => { if (opts.length < want && !keys.has(r.key)) { keys.add(r.key); opts.push(r); } }; add(goalRes());
    if (p.loop || p.slots) { const b = ids.slice(0, body); [G.N + 1, G.N - 1, G.N + 2, 1].forEach(n => n > 0 && add(World.run(p.scene, p.opts, times(b, n)))); if (!p.loop) [1, 2, 3].forEach(n => add(World.run(p.scene, p.opts, ids.slice(0, n)))); }
    else for (let i = 0; i < 60 && opts.length < want; i++) add(World.run(p.scene, p.opts, shuffle([...ids]).slice(0, Math.max(1, ids.length - (i > 20 ? 1 : 0)))));
    if (opts.length < 2) { G.pred = null; start(); return; }
    shuffle(opts); const q = MSG.pred;
    over.innerHTML = `<div class="veil"><section class="pred" role="dialog" aria-modal="true" aria-label="予想"><h2><span>${R(q)}</span>${say(q)}</h2><div class="opts n${opts.length}">${opts.map((o, i) => `<button data-o="${i}" aria-label="絵 ${i + 1}"><canvas></canvas></button>`).join('')}</div><footer><button class="sub" id="px">もどる</button><button class="sub" id="ps">${R('{分|わ}からない')}</button></footer></section></div>`;
    const dr = () => $$('.opts canvas').forEach((cv, i) => still(cv, (x, w, h) => Art.result(x, w, h, p.scene, opts[i].end))); dr(); stills.push(dr);
    auto(q); on('[data-o]', b => { over.innerHTML = ''; G.pred = opts[b.dataset.o].key; SFX.put(); start(); }); on('#ps', () => { over.innerHTML = ''; G.pred = null; start(); }); on('#px', () => { over.innerHTML = ''; hush(); });
  }
  /* ---- 実行 ---- */
  function start() {
    hush(); if (G.p.free) { st.work = st.work || {}; if (G.N) st.work.danceN = G.N; save(); }
    if (G.p.free === 'touch') { G.mode = 'touch'; G.act = null; G.t = 1; draw(); message(MSG.touch); auto(MSG.touch); return; }
    G.res = World.run(G.p.scene, G.p.opts, usedIds()); G.mode = 'run'; G.flag = -1; stepTo(0);
  }
  function stepTo(i) {
    G.at = i; G.t = 0; G.snd = 0; draw(); const s = G.res.steps[i], first = !G.N || i < railIdx().length;
    if (SFX[s.id]) SFX[s.id](); else SFX.step(); if (G.p.scene === 'drum' || G.p.free) { if (!i) message(''); return; }
    if (G.p.slots === 4 && i) return;
    const c = s.ev ? CONDS[s.ev] + (s.id ? ' ' + CARDS[s.id][0] : '') : CARDS[s.id][0]; if (first) { message(c); auto(c); }
  }
  function landed() {
    if (G.mode !== 'run') return; const g = G, s = G.res.steps[G.at]; let talk = null; if (s.odd) { message(s.say, 'odd'); talk = auto(s.say); } else if (s.say && !G.N && G.p.slots !== 4) message(s.say);
    const next = () => { if (G !== g || g.mode !== 'run' || !$('#stage')) return; g.at + 1 < g.res.steps.length && !(g.closed && s.odd) ? stepTo(g.at + 1) : finish(); };
    const wait = (s.odd ? (st.voice === 'none' ? 2200 : 1300) : G.p.scene === 'drum' || G.p.free ? 30 : G.N && G.at >= railIdx().length ? 80 : G.p.slots === 4 ? 120 : 650) * (st.slow ? 1.5 : 1) / (G.fast || 1);
    const w = new Promise(ok => setTimeout(ok, wait)); (G.fast || !talk ? w : Promise.all([w, talk])).then(next);
  }
  function finish() {
    const r = G.res, p = G.p, hit = G.pred === null ? '' : (G.pred === r.key ? MSG.hit : MSG.miss) + ' '; let m;
    if (p.free) { G.mode = 'free'; draw(); message(MSG.dance, 'good'); auto(MSG.dance); SFX.ok(); return; }
    if (G.closed) { G.mode = 'open'; draw(); return; }
    if (r.ok && !(G.N && r.oddAt >= 0)) {
      G.mode = 'clear'; st.done[CHAPTERS[G.ci].id + G.pi] = 1; save(); m = hit + (p.big ? MSG.learned : G.fixes ? MSG['fix' + (G.fixes > 3 ? 'N' : G.fixes)] : p.conds ? MSG.good : MSG.same);
      if (r.oddAt >= 0) { G.flag = slotOf(r.oddAt); m += ' ' + MSG.need; } draw(); message(m, 'good'); SFX.ok();
    } else if (r.oddAt >= 0) {
      const bodyBad = !G.N || r.oddAt < railIdx().length;
      if (!bodyBad) { G.mode = 'review'; m = hit + r.steps[r.oddAt].say; }
      else if (!CHAPTERS[G.ci].fix || st.level === 0) { G.mode = 'review'; G.flag = slotOf(r.oddAt); m = hit + MSG.here; }
      else { G.mode = 'find'; m = MSG.find; }
      draw(); message(m);
    } else { G.mode = 'review'; m = hit + r.unfinished; draw(); message(m); }
    auto(m);
  }
  /* ---- まとめ ---- */
  function bridge(ci) {
    const c = CHAPTERS[ci], b = BRIDGE[c.id], nx = CHAPTERS[ci + 1];
    show(`<header class="bar"><button class="back" id="b">もどる</button><h1>まとめ</h1></header><main class="bridge"><section class="def"><h2>${R(b.head)}</h2><p>${R(b.body)}</p>${say(b.head + '。' + b.body)}</section>
    <section class="real ${b.pic ? '' : 'nop'}"><h3>${R(b.where)}</h3>${b.pic ? `<canvas class="dev" data-dev="${b.pic}"></canvas>` : ''}<ol>${b.steps.map((s, i) => `<li><b>${i + 1}</b><canvas data-icon="${s[0]}"></canvas><span>${R(s[1])}</span></li>`).join('')}</ol></section>
    <section class="ask"><h3>${R('{話|はな}してみよう')}</h3><p>${R(b.ask)}</p>${say(b.ask)}</section><button class="go" id="n">${nx ? `${ci + 2}　${R(nx.name)}へ` : R('えらぶ {画面|がめん}へ')}</button></main>`);
    on('#b', home); on('#n', () => nx ? play(ci + 1, 0) : home()); auto(b.head);
  }
  /* ---- 声をえらぶ ---- */
  function voices(done) {
    over.innerHTML = `<div class="veil"><section class="vsel" role="dialog" aria-modal="true" aria-label="声をえらぶ"><h2>${R('{声|こえ}を えらぶ')}</h2><div role="group">${VOICES.map(v => `<button data-v="${v[0]}" aria-pressed="${v[0] === st.voice}">${v[1]}</button>`).join('')}</div><button class="go" id="vok">きめる</button></section></div>`;
    on('[data-v]', b => { hush(); st.voice = b.dataset.v; voiceUI(); save(); $$('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); speak(HOW[0][0] + '。'); });
    on('#vok', () => { hush(); over.innerHTML = ''; done && done(); });
  }
  /* ---- クレジット ---- */
  function credits(back) {
    const a = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
    show(`<header class="bar"><button class="back" id="b">もどる</button><h1>クレジット</h1></header><main class="teach cred">
    <section><h2>このアプリ</h2><p><b>ロボットにおねがい</b><br>© 2026 sorafjah</p><p>プログラム、絵、効果音は、Claude（Anthropic）を使って制作しました。</p></section>
    <section><h2>声</h2><p>読み上げは、AIによる合成音声です。</p><dl>
      <dt>${a('https://github.com/simulacra-inc/chibi-tts', 'chibi-tts')}（音声合成モデル）／ ${a('https://github.com/simulacra-inc/chibi-runtime', 'chibi-runtime')}（実行環境）</dt><dd>Copyright 2026 Sakasegawa、simulacra-inc<br>Apache License 2.0</dd>
      <dt>chibi-yomi（読みとアクセントの推定）</dt><dd>simulacra-inc<br>Apache License 2.0</dd>
      <dt>「みお」「やまと」の声</dt><dd>chibi-tts に入っている、説明文から設計された声です。実在の人物の声ではありません。</dd>
      <dt>「おねえさん」「ささやき」の声</dt><dd>chibi-tts の声の追加機能で学習したモデル<br>Copyright 2026 Sakasegawa<br>Apache License 2.0</dd>
      <dt>${a('https://huggingface.co/Aratako/Irodori-TTS-v4.1-Small', 'Irodori-TTS')}（chibi-tts の学習に使われた音声合成モデル）</dt><dd>Aratako<br>MIT License</dd></dl>
      <p>上のモデルで作った音声を、音量をそろえて MP3 に変換し、このアプリに入れています。</p></section>
    <section><h2>文字</h2><dl><dt>${a('https://github.com/googlefonts/morisawa-biz-ud-gothic', 'BIZ UDPGothic')}</dt><dd>Copyright 2022 The BIZ UDGothic Project Authors<br>SIL Open Font License 1.1</dd></dl><p>このアプリで使う文字だけを取り出して入れています。</p></section>
    <section><h2>ライセンスの全文</h2><p>${a('voice/LICENSE.txt', 'Apache License 2.0')}<br>${a('fonts/OFL.txt', 'SIL Open Font License 1.1')}<br>${a('THIRD-PARTY-NOTICES.txt', '利用した素材の一覧（THIRD-PARTY NOTICES）')}</p></section></main>`);
    on('#b', back);
  }
  /* ---- 先生へ ---- */
  function teacher() {
    const sw = (k, a, d) => `<label class="sw"><input type="checkbox" data-s="${k}" ${st[k] ? 'checked' : ''}><i></i><span><b>${a}</b>${d}</span></label>`;
    show(`<header class="bar"><button class="back" id="b">もどる</button><h1>先生へ</h1></header><main class="teach">
    <section><h2>設定</h2>${sw('predict', '動かす前に予想する', '結果の絵を選んでから動かします。急ぐときや負担が大きいときは切ってください。')}${sw('autoRead', '自動で読み上げる', '声を選んだときだけ働きます。切ると、スピーカーのボタンを押したときだけ読みます。')}${sw('slow', 'ロボットをゆっくり動かす', '')}${sw('sound', '効果音', '')}
    <p><b>難しさ</b>は、問題を選ぶ画面で切りかえます。「かんたん」は途中までカードが並び、へんになった所をアプリが示します。「チャレンジ」はいらないカードや、直す所が増えます。</p><button class="sub" id="reset">「できた」の印を全部消す</button></section>
    <section><h2>ねらいと問いかけ</h2><dl><dt>1　ロボットに会う</dt><dd>機械は、人が決めたとおりに動くと気づく。あいまいな言葉では伝わらないと知る。<br>「ロボットがまちがえたのかな。カードがまちがえたのかな。」</dd><dt>2　じゅんばん</dt><dd>仕事を小さく分け、見通しを持って順番を決める。<br>「次はどうなると思う？」「ほかの順番でもできる？」</dd><dt>3　小さく分ける</dt><dd>大きな仕事を、相手ができる大きさの手順に分ける。<br>「ロボタが分からないのは、どうしてかな。」「あなたは、最初に何をしている？」</dd><dt>4　直す</dt><dd>失敗の場所を見つけ、一つずつ直して確かめる。<br>「どこまではうまくいっていた？」「一つだけ変えるなら、どれ？」</dd><dt>5　くりかえし</dt><dd>同じことの並びを見つけ、まとめる。<br>「同じところはどこ？」「何回やれば終わる？」</dd><dt>6　もし〜なら</dt><dd>ようすに合わせて、する事を選ぶ。<br>「もし、反対のカードを入れたらどうなる？」</dd><dt>7　自分で作る</dt><dd>ダンスと、さわると動くロボットを自由に作る。正解はありません。作ったものは、この端末に残ります。<br>「どんなロボットにしたい？」「友だちに見せるとしたら？」</dd></dl></section>
    <section><h2>授業で使うとき</h2><p>わざと失敗する並べ方も、どんどん試せます。失敗しても減点や「×」は出ません。動かしたあとに上のカードをタップすると、その1手だけを見返せます。</p><p>アプリの中でできたことが、そのまま生活につながるとはかぎりません。「まとめ」の「話してみよう」で、身のまわりのことと結びつける時間をとってください。</p><p>名前の入力はなく、記録（できた印と設定）はこの端末の中にだけ残ります。外には送りません。</p></section><section><h2>声とクレジット</h2><p>声は、最初は「なし」です。表紙の「声」で、4種類から選べます。選んだ声は、この端末に残ります。</p><button class="sub" id="tc">クレジットを見る</button></section></main>`);
    on('#b', title); on('#tc', () => credits(teacher)); $$('[data-s]').forEach(i => i.addEventListener('change', () => { st[i.dataset.s] = i.checked; save(); }));
    let armed = 0; on('#reset', b => { if (!armed) { armed = 1; b.textContent = 'もう一度おすと消えます'; return; } st.done = {}; save(); armed = 0; b.textContent = '消しました'; });
  }
  window.__G = { miss, sentences, voices, credits, get g() { return G; }, st, play, home, title, bridge, teacher, setup, draw: () => draw(), howto };
  title(); requestAnimationFrame(loop);
  document.fonts && document.fonts.ready.then(() => icons(document));
})();
