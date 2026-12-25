(() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const app = $('#app'), over = $('#over');
  const R = s => s.replace(/\{([^|]+)\|([^}]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>');
  const kana = s => s.replace(/\{([^|]+)\|([^}]+)\}/g, '$2');
  const plain = s => s.replace(/\{([^|]+)\|([^}]+)\}/g, '$1');
  /* ---- 設定と記録（この端末の中だけ） ---- */
  const KEY = 'robot-onegai-1';
  let st = { level: 1, predict: true, read: false, sound: true, slow: false, seen: false, done: {} };
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } };
  /* ---- 声と音 ---- */
  function speak(s) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(kana(s)); u.lang = 'ja-JP'; u.rate = .9; speechSynthesis.speak(u); } catch (e) { } }
  const hush = () => { try { speechSynthesis.cancel(); } catch (e) { } };
  const auto = s => { if (st.read) speak(s); };
  let ac;
  function tone(list) { if (!st.sound) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); list.forEach(([f, at, d, ty]) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = ty || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02); }); } catch (e) { } }
  const SFX = { put: () => tone([[520, 0, .09]]), off: () => tone([[330, 0, .09]]), step: () => tone([[440, 0, .1], [660, .07, .1]]), odd: () => tone([[300, 0, .16, 'sine'], [225, .15, .3, 'sine']]), ok: () => tone([[523, 0, .16], [659, .13, .16], [784, .26, .16], [1047, .39, .45]]) };
  /* ---- 描画 ---- */
  let live = []; /* 動いている絵 */
  function fit(cv) { const b = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), w = Math.round(b.width * d), h = Math.round(b.height * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); return [x, w, h]; }
  const t0 = performance.now(); let last = t0;
  function loop(now) { const dt = Math.min((now - last) / 1000, 1 / 30); last = now; live = live.filter(l => l.cv.isConnected); live.forEach(l => { const [x, w, h] = fit(l.cv); if (w && h) l.draw(x, w, h, (now - t0) / 1000, dt); }); requestAnimationFrame(loop); }
  const still = (cv, fn) => { const [x, w, h] = fit(cv); if (w && h) fn(x, w, h); };
  function icons(root) { $$('canvas[data-icon]', root).forEach(cv => still(cv, (x, w) => { x.clearRect(0, 0, w, w); Art.icon(x, cv.dataset.icon, w); })); $$('canvas[data-dev]', root).forEach(cv => still(cv, (x, w, h) => { x.clearRect(0, 0, w, h); Art.device(x, w, h, cv.dataset.dev); })); }
  let stills = []; /* 大きさが変わったら描き直す */
  addEventListener('resize', () => { icons(document); stills.forEach(f => f()); });
  const say = s => `<button class="say" data-say="${plain(s) && s.replace(/"/g, '')}" aria-label="読み上げる"><svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8.5q3 3.500 0 7M18.500 5.500q6 6.500 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>`;
  document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) speak(b.dataset.say); });
  const show = h => { hush(); live = []; stills = []; app.innerHTML = h; icons(app); scrollTo(0, 0); };
  const on = (q, f, r = document) => $$(q, r).forEach(e => e.addEventListener('click', ev => f(e, ev)));

  /* ---- 表紙 ---- */
  function title() {
    show(`<main class="title"><canvas class="hero" aria-hidden="true"></canvas><div class="tbox"><h1>ロボットに<br>おねがい</h1><p>${R('はじめての プログラミング')}</p>
      <button class="go" id="start">はじめる</button><button class="sub" id="how">${R('つかいかたを {見|み}る')}</button></div><button class="mini" id="teach">${R('{先生|せんせい}へ')}</button></main>`);
    const seq = World.run('onigiri', { goal: {} }, ['rice', 'ume', 'nigiru', 'nori', 'plate']);
    live.push({ cv: $('.hero'), draw: (x, w, h, T) => { const a = T % 13, k = Math.floor(a / 2.1), s = seq.steps[k]; Art.scene(x, w, h, s ? { sc: 'onigiri', from: s.from, to: s.to, id: s.id, t: Math.min(1, (a - k * 2.1) / 1.7), T } : { sc: 'onigiri', to: seq.end, T, mood: 'happy' }); } });
    on('#start', () => { SFX.put(); st.seen ? home() : howto(home); }); on('#how', () => howto(title)); on('#teach', teacher);
  }

  /* ---- つかいかた ---- */
  const HOW = [
    ['ロボットの「ジュンボ」です', 'カードに {書|か}いてある とおりに、{動|うご}きます。'],
    ['ならべる', '{下|した}の カードを タップします。{上|うえ}に {順番|じゅんばん}に ならびます。'],
    ['{予想|よそう}する', '{動|うご}かすと、どうなるかな？ {絵|え}を {一|ひと}つ えらびます。'],
    ['{動|うご}かす', 'カードが {順番|じゅんばん}に {光|ひか}って、ロボットが {動|うご}きます。'],
    ['{直|なお}す', 'へんに なっても だいじょうぶ。カードを {動|うご}かして、もう{一回|いっかい}。']
  ];
  function howto(back) {
    let p = 0;
    over.innerHTML = `<div class="veil"><section class="how" role="dialog" aria-modal="true" aria-label="つかいかた"><header><ol class="tabs">${HOW.map((h, i) => `<li><button data-p="${i}">${i ? `<b>${i}</b>` : ''}<span>${R(i ? h[0] : 'ロボット')}</span></button></li>`).join('')}</ol></header><canvas></canvas><div class="htext"></div><footer><button class="sub" id="hprev">もどる</button><button class="go" id="hnext"></button></footer></section></div>`;
    let base = 0, nowT = 0; const end = () => { hush(); over.innerHTML = ''; st.seen = true; save(); back && back(); };
    const draw = () => { base = nowT; $('.htext').innerHTML = `<h2>${R(HOW[p][0])}</h2><p>${R(HOW[p][1])}</p>${say(HOW[p][0] + '。' + HOW[p][1])}`; $$('.tabs button').forEach((b, i) => { b.classList.toggle('on', i === p); b.setAttribute('aria-current', i === p ? 'step' : 'false'); }); $('#hprev').innerHTML = p ? 'もどる' : 'とじる'; $('#hnext').innerHTML = p === HOW.length - 1 ? 'やってみる' : 'つぎへ'; auto(HOW[p][0] + '。' + HOW[p][1]); };
    draw(); live.push({ cv: $('.how canvas'), draw: (x, w, h, T) => { nowT = T; if (!base) base = T; Art.howto(x, w, h, p, Math.max(0, T - base)); } });
    on('.tabs button', b => { p = +b.dataset.p; draw(); }); on('#hprev', () => { if (p) { p--; draw(); } else end(); }); on('#hnext', () => { SFX.put(); if (p < HOW.length - 1) { p++; draw(); } else end(); });
  }

  /* ---- えらぶ画面 ---- */
  const LV = ['かんたん', 'ふつう', 'チャレンジ'];
  const isDone = (ci, pi) => st.done[CHAPTERS[ci].id + pi];
  function home() {
    show(`<header class="bar"><button class="back" id="b">もどる</button><h1>どれを やる？</h1><button class="sub sm" id="how">つかいかた</button></header>
    <main class="home"><div class="lv" role="group" aria-label="むずかしさ">${LV.map((l, i) => `<button data-l="${i}" aria-pressed="${st.level === i}">${l}</button>`).join('')}</div>
    <div class="chs">${CHAPTERS.map((c, ci) => `<section class="ch"><canvas data-ch="${ci}"></canvas><h2><b>${ci + 1}</b><span>${R(c.name)}</span></h2><p>${R(c.lead)}</p><div class="ps">${c.problems.map((p, pi) => `<button data-go="${ci},${pi}" class="${isDone(ci, pi) ? 'done' : ''}" aria-label="${ci + 1}の${pi + 1}${isDone(ci, pi) ? ' できた' : ''}">${pi + 1}${isDone(ci, pi) ? '<i></i>' : ''}</button>`).join('')}<button class="end" data-br="${ci}">まとめ</button></div></section>`).join('')}</div></main>`);
    const pics = [['tea', {}, ['tea', 'cup']], ['onigiri', { goal: {} }, ['rice', 'ume', 'nigiru', 'nori', 'plate']], ['dress', {}, ['shoe', 'sock']]];
    const dr = () => $$('[data-ch]').forEach(cv => still(cv, (x, w, h) => { const [sc, o, ids] = pics[cv.dataset.ch]; Art.scene(x, w, h, { sc, to: World.run(sc, o, ids).end, thumb: 1, T: 1, mood: cv.dataset.ch === '1' ? 'happy' : 'odd' }); })); dr(); stills.push(dr);
    on('#b', title); on('#how', () => howto()); on('[data-l]', b => { st.level = +b.dataset.l; save(); $$('[data-l]').forEach(x => x.setAttribute('aria-pressed', x === b)); SFX.put(); });
    on('[data-go]', b => { const [c, p] = b.dataset.go.split(',').map(Number); SFX.put(); play(c, p); }); on('[data-br]', b => bridge(+b.dataset.br));
  }

  /* ---- 問題 ---- */
  let G = null;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
  function setup(ci, pi) {
    const p = CHAPTERS[ci].problems[pi], lv = st.level; let start, extra = [...(p.extra || [])];
    if (lv === 2) extra.push(...(p.hard || []));
    if (p.start) start = [...(lv === 0 && p.startEasy || lv === 2 && p.startHard || p.start)];
    else { const pre = lv === 0 && !p.noPrefill ? Math.max(0, p.answer.length - 2) : 0; start = p.answer.map((x, i) => i < pre ? x : null); }
    const all = [...p.answer, ...extra], cards = []; let n = 0; const rail = start.map(() => null);
    all.forEach(id => cards.push({ k: n++, id }));
    start.forEach((id, i) => { if (id) { const c = cards.find(c => c.id === id && !rail.includes(c.k)); rail[i] = c.k; } });
    const inRail = new Set(rail);
    const tray = shuffle(cards.filter(c => !inRail.has(c.k)).map(c => c.k));
    if (tray.length > 1 && tray.every((k, i) => cards[k].id === all.filter((_, j) => !inRail.has(j))[i])) tray.reverse();
    return { ci, pi, p, cards, rail, tray: [...tray, ...cards.filter(c => inRail.has(c.k)).map(c => c.k)], home0: inRail, mode: 'edit', res: null, at: -1, t: 1, pred: null, fixes: 0, runs: 0, flag: -1, found: false };
  }
  const cardHTML = (c, cls = '', at = '') => `<button class="card ${cls}" data-k="${c.k}" ${at}><canvas data-icon="${c.id}"></canvas><span>${CARDS[c.id][0].split(' ').map(w => `<em>${R(w)}</em>`).join(' ')}</span></button>`;
  function play(ci, pi) {
    G = setup(ci, pi); const ch = CHAPTERS[ci], p = G.p;
    show(`<div class="play"><header class="bar"><button class="back" id="b">もどる</button><h1>${R(p.title)}</h1><span class="cnt">${pi + 1} / ${ch.problems.length}</span><button class="q" id="how" aria-label="つかいかた">？</button></header>
    <div class="stage"><canvas id="stage"></canvas></div><aside><figure><canvas id="goal"></canvas><figcaption>${R('{見本|みほん}')}</figcaption></figure><div class="msg" id="msg" aria-live="polite"></div></aside>
    <div class="rail" id="rail"></div><div class="ctl" id="ctl"></div></div>`);
    const goal = () => still($('#goal'), (x, w, h) => Art.scene(x, w, h, { sc: p.scene, to: goalRes().end, thumb: 1, T: 1, mood: 'happy' })); goal(); stills.push(goal);
    live.push({ cv: $('#stage'), draw: drawStage });
    on('#b', home); on('#how', () => { if (G.mode !== 'run') howto(); });
    message(p.hint); draw(); auto(p.hint);
  }
  const OK = { tea: ['cup', 'cap', 'tea'] };
  function goalRes() { const p = G.p, a = p.scene === 'tea' ? OK.tea.filter(x => x !== 'cap' || p.opts && p.opts.cap) : p.answer; return World.run(p.scene, p.opts, a); }
  function message(s, cls = '') { G.msg = s; $('#msg').className = 'msg ' + cls; $('#msg').innerHTML = `<p>${R(s)}</p>${say(s)}`; }
  function drawStage(x, w, h, T, dt) {
    const o = { sc: G.p.scene, T };
    if (G.at < 0 || !G.res) { o.to = World.init(G.p.scene, G.p.opts); }
    else {
      const s = G.res.steps[G.at]; if (G.t < 1) { G.t = Math.min(1, G.t + dt / (st.slow ? 2.6 : 1.7) * (G.fast || 1)); if (s.odd && !G.snd && G.t > .72) { G.snd = 1; SFX.odd(); } if (G.t >= 1) setTimeout(landed); }
      Object.assign(o, { from: s.from, to: s.to, id: s.id, t: G.t }); o.mood = s.odd && G.t > .72 ? 'odd' : 'ok';
      if (G.t >= 1 && G.at === G.res.steps.length - 1 && G.mode !== 'run') o.mood = G.res.ok ? 'happy' : s.odd ? 'odd' : 'ok';
    }
    Art.scene(x, w, h, o);
  }
  const railIdx = () => G.rail.map((k, i) => k === null ? -1 : i).filter(i => i >= 0);
  function draw() {
    const cur = G.at >= 0 && G.res ? railIdx()[G.at] : -1, ed = G.mode === 'edit';
    $('#rail').innerHTML = G.rail.map((k, i) => `<div class="slot" data-i="${i}"><b>${i + 1}</b>${k === null ? '<div class="hole"></div>' : cardHTML(G.cards[k], (i === cur ? 'on ' : '') + (i === G.flag ? 'flag' : ''), `data-r="${i}"`)}</div>`).join('');
    const c = $('#ctl');
    if (ed) c.innerHTML = `<div class="tray">${G.tray.filter(k => !G.home0.has(k) || !G.rail.includes(k)).map(k => G.rail.includes(k) ? '<div class="gone"></div>' : cardHTML(G.cards[k], '', 'data-t="1"')).join('')}</div><button class="go run" id="run" ${railIdx().length ? '' : 'disabled'}>${R('{動|うご}かす')}</button>`;
    else if (G.mode === 'run') c.innerHTML = `<p class="wait">${R('ロボットを よく {見|み}よう')}</p>`;
    else {
      const n = G.res.steps.length, nav = `<div class="nav"><button class="sub" id="pv" ${G.at < 0 ? 'disabled' : ''}>◀ ${R('{一|ひと}つ {前|まえ}')}</button><button class="sub" id="nx" ${G.at >= n - 1 ? 'disabled' : ''}>${R('{一|ひと}つ {先|さき}')} ▶</button></div>`;
      c.innerHTML = G.mode === 'clear' ? `${nav}<button class="sub" id="again">${R(G.p.more ? 'ほかの {順番|じゅんばん}も ためす' : 'もう{一回|いっかい}')}</button><button class="go" id="next">つぎへ</button>` : `${nav}<button class="go fixb" id="fix">${R('{直|なお}す')}</button>`;
    }
    icons($('#rail')); icons(c); $('.play').dataset.mode = G.mode;
    on('#run', () => { hush(); SFX.put(); st.predict ? predict() : start(); }); on('#pv', () => goStep(G.at - 1)); on('#nx', () => goStep(G.at + 1));
    on('#fix', () => { G.mode = 'edit'; G.at = -1; G.res = null; G.fixes++; message(G.flag >= 0 ? '「？」の カードの まわりを {見|み}てみよう。{一|ひと}つ {直|なお}したら、{動|うご}かして たしかめよう。' : 'カードを {直|なお}したら、{動|うご}かして たしかめよう。'); draw(); auto(G.msg); });
    on('#again', () => { const a = G.ci, b = G.pi; play(a, b); }); on('#next', () => { SFX.put(); G.pi + 1 < CHAPTERS[G.ci].problems.length ? play(G.ci, G.pi + 1) : bridge(G.ci); });
    bind();
  }
  function goStep(i) { G.at = Math.max(-1, i); G.t = i < 0 ? 1 : 0; G.snd = 0; draw(); if (i >= 0) { const s = G.res.steps[i]; message(s.say, s.odd ? 'odd' : ''); auto(s.say); } else message('{動|うご}かす {前|まえ}です。'); }
  /* カードの操作：タップでもドラッグでもよい */
  function bind() {
    $$('.play .card').forEach(el => {
      const k = +el.dataset.k; let sx, sy, ghost = null, dragged = false;
      el.addEventListener('click', () => { if (dragged) { dragged = false; return; } tap(el, k); });
      if (G.mode !== 'edit') return;
      const drop = () => { ghost && ghost.remove(); ghost = null; el.classList.remove('lift'); $$('.slot.into').forEach(s => s.classList.remove('into')); };
      const slotAt = e => { const x = document.elementFromPoint(e.clientX, e.clientY); return x && x.closest('.slot'); };
      el.addEventListener('pointerdown', e => { dragged = false; sx = e.clientX; sy = e.clientY; try { el.setPointerCapture(e.pointerId); } catch (_) { } });
      el.addEventListener('pointermove', e => {
        if (sx === undefined || !e.buttons) return;
        if (!ghost && Math.hypot(e.clientX - sx, e.clientY - sy) > 12) { dragged = true; const b = el.getBoundingClientRect(); ghost = el.cloneNode(true); ghost.classList.add('ghost'); ghost.style.width = b.width + 'px'; ghost.style.height = b.height + 'px'; document.body.append(ghost); const c0 = $('canvas', el), c1 = $('canvas', ghost); c1.width = c0.width; c1.height = c0.height; c1.getContext('2d').drawImage(c0, 0, 0); el.classList.add('lift'); }
        if (ghost) { ghost.style.left = e.clientX - ghost.offsetWidth / 2 + 'px'; ghost.style.top = e.clientY - ghost.offsetHeight / 2 + 'px'; const s = slotAt(e); $$('.slot').forEach(x => x.classList.toggle('into', x === s)); }
      });
      el.addEventListener('pointerup', e => { sx = undefined; if (!ghost) return; const s = slotAt(e), from = G.rail.indexOf(k); drop(); if (s) place(k, +s.dataset.i, from); else if (from >= 0) G.rail[from] = null; else return; G.flag = -1; SFX.put(); draw(); setTimeout(() => dragged = false); });
      el.addEventListener('pointercancel', () => { sx = undefined; drop(); });
    });
  }
  function place(k, i, from) {
    const r = G.rail;
    if (from >= 0) { r.splice(from, 1); r.splice(i, 0, k); return; }
    if (r[i] === null) { r[i] = k; return; }
    let h = -1; r.forEach((x, j) => { if (x === null && (h < 0 || Math.abs(j - i) < Math.abs(h - i))) h = j; });
    if (h < 0) r[i] = k; else { r.splice(h, 1); r.splice(i, 0, k); }
  }
  function tap(el, k) {
    const from = G.rail.indexOf(k);
    if (G.mode === 'edit') {
      if (from >= 0) { G.rail[from] = null; SFX.off(); } else { const h = G.rail.indexOf(null); if (h < 0) { message('{上|うえ}が いっぱいです。{上|うえ}の カードを タップすると、はずせます。'); return; } G.rail[h] = k; SFX.put(); }
      G.flag = -1; draw(); return;
    }
    if (from < 0 || G.mode === 'run') return;
    const n = railIdx().indexOf(from);
    if (G.mode === 'find') {
      const s = G.res.steps[n]; G.at = n; G.t = 0; G.snd = 0;
      if (n === G.res.oddAt) { G.found = true; G.flag = from; G.mode = 'review'; draw(); message('{見|み}つけた！ ' + s.say, 'good'); auto(G.msg); SFX.ok(); }
      else { draw(); message(n < G.res.oddAt ? 'ここは まだ だいじょうぶ。もう{少|すこ}し {先|さき}を {見|み}よう。' : 'もっと {前|まえ}で へんに なっているよ。'); auto(G.msg); }
      return;
    }
    goStep(n);
  }
  /* ---- 予想：本当の結果と、ほかの起こりうる結果を絵で見せる ---- */
  const usedIds = () => railIdx().map(i => G.cards[G.rail[i]].id);
  function predict() {
    const ids = usedIds(), p = G.p, real = World.run(p.scene, p.opts, ids), opts = [real], keys = new Set([real.key]); const goal = goalRes();
    const add = r => { if (!keys.has(r.key)) { keys.add(r.key); opts.push(r); } }; add(goal);
    for (let i = 0; i < 60 && opts.length < (st.level === 0 ? 2 : 3); i++) add(World.run(p.scene, p.opts, shuffle([...ids]).slice(0, Math.max(1, ids.length - (i > 20 ? 1 : 0)))));
    shuffle(opts); const q = 'このまま {動|うご}かすと、{最後|さいご}は どうなる？';
    over.innerHTML = `<div class="veil"><section class="pred" role="dialog" aria-modal="true" aria-label="予想"><h2><span>${R(q)}</span>${say(q)}</h2><div class="opts n${opts.length}">${opts.map((o, i) => `<button data-o="${i}" aria-label="絵 ${i + 1}"><canvas></canvas></button>`).join('')}</div><footer><button class="sub" id="px">もどる</button><button class="sub" id="ps">${R('{分|わ}からない。{見|み}てみたい')}</button></footer></section></div>`;
    const dr = () => $$('.opts canvas').forEach((cv, i) => still(cv, (x, w, h) => Art.scene(x, w, h, { sc: p.scene, to: opts[i].end, thumb: 1, T: 1, mood: 'ok' }))); dr(); stills.push(dr);
    auto(q); on('[data-o]', b => { over.innerHTML = ''; G.pred = opts[b.dataset.o].key; SFX.put(); start(); }); on('#ps', () => { over.innerHTML = ''; G.pred = null; start(); }); on('#px', () => { over.innerHTML = ''; hush(); });
  }
  /* ---- 実行 ---- */
  function start() { hush(); G.res = World.run(G.p.scene, G.p.opts, usedIds()); G.mode = 'run'; G.runs++; G.flag = -1; G.found = false; stepTo(0); }
  function stepTo(i) { G.at = i; G.t = 0; G.snd = 0; draw(); const c = CARDS[G.res.steps[i].id][0]; message('「' + c + '」'); SFX.step(); auto(c); }
  function landed() {
    if (G.mode !== 'run') return; const g = G, s = G.res.steps[G.at]; message(s.say, s.odd ? 'odd' : ''); if (s.odd) auto(s.say);
    setTimeout(() => { if (G !== g || g.mode !== 'run' || !$('#stage')) return; g.at + 1 < g.res.steps.length ? stepTo(g.at + 1) : finish(); }, (s.odd ? 1500 : 650) * (st.slow ? 1.5 : 1) / (G.fast || 1));
  }
  function finish() {
    const r = G.res, hit = G.pred === null ? '' : G.pred === r.key ? '{予想|よそう}どおり！ ' : '{予想|よそう}と ちがったね。 '; let m;
    if (r.ok) { G.mode = 'clear'; st.done[CHAPTERS[G.ci].id + G.pi] = 1; save(); m = hit + (G.fixes ? `${G.fixes}{回|かい} {直|なお}して、できました！` : '{見本|みほん}と {同|おな}じに できました！'); if (r.oddAt >= 0) { G.flag = railIdx()[r.oddAt]; m += ' 「？」の カードは、なくても できるかな？'; } draw(); message(m, 'good'); SFX.ok(); }
    else if (r.oddAt >= 0) {
      const show = !CHAPTERS[G.ci].fix || st.level === 0;
      if (show) { G.mode = 'review'; G.flag = railIdx()[r.oddAt]; m = hit + 'カードの とおりに {動|うご}いたら、「？」で へんに なったよ。'; }
      else { G.mode = 'find'; m = hit + 'どの カードで へんに なった？ {上|うえ}の カードを タップしよう。'; }
      draw(); message(m);
    } else { G.mode = 'review'; m = hit + 'カードの とおりに {動|うご}きました。' + r.unfinished; draw(); message(m); }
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
  /* ---- 先生へ ---- */
  function teacher() {
    const sw = (k, a, d) => `<label class="sw"><input type="checkbox" data-s="${k}" ${st[k] ? 'checked' : ''}><i></i><span><b>${a}</b>${d}</span></label>`;
    show(`<header class="bar"><button class="back" id="b">もどる</button><h1>先生へ</h1></header><main class="teach">
    <section><h2>設定</h2>${sw('predict', '動かす前に予想する', '結果の絵を選んでから動かします。急ぐときや負担が大きいときは切ってください。')}${sw('read', '自動で読み上げる', '切っていても、スピーカーのボタンで読み上げます。')}${sw('slow', 'ロボットをゆっくり動かす', '')}${sw('sound', '効果音', '')}
    <p><b>難しさ</b>は、問題を選ぶ画面で切りかえます。「かんたん」は途中までカードが並び、へんになった所をアプリが示します。「チャレンジ」はいらないカードや、直す所が増えます。</p><button class="sub" id="reset">「できた」の印を全部消す</button></section>
    <section><h2>ねらいと問いかけ</h2><dl><dt>1　ロボットに会う</dt><dd>機械は、人が決めたとおりに動くと気づく。あいまいな言葉では伝わらないと知る。<br>「ロボットがまちがえたのかな。カードがまちがえたのかな。」</dd><dt>2　じゅんばん</dt><dd>仕事を小さく分け、見通しを持って順番を決める。<br>「次はどうなると思う？」「ほかの順番でもできる？」</dd><dt>3　直す</dt><dd>失敗の場所を見つけ、一つずつ直して確かめる。<br>「どこまではうまくいっていた？」「一つだけ変えるなら、どれ？」</dd></dl></section>
    <section><h2>授業で使うとき</h2><p>わざと失敗する並べ方も、どんどん試せます。失敗しても減点や「×」は出ません。動かしたあとに「一つ前」「一つ先」で、1手ずつ見返せます。</p><p>アプリの中でできたことが、そのまま生活につながるとはかぎりません。「まとめ」の「話してみよう」で、身のまわりのことと結びつける時間をとってください。</p><p>名前の入力はなく、記録（できた印と設定）はこの端末の中にだけ残ります。外には送りません。</p></section></main>`);
    on('#b', title); $$('[data-s]').forEach(i => i.addEventListener('change', () => { st[i.dataset.s] = i.checked; save(); }));
    let armed = 0; on('#reset', b => { if (!armed) { armed = 1; b.textContent = 'もう一度おすと消えます'; return; } st.done = {}; save(); armed = 0; b.textContent = '消しました'; });
  }
  window.__G = { get g() { return G; }, st, play, home, title, bridge, teacher, setup, draw: () => draw(), howto };
  title(); requestAnimationFrame(loop);
  document.fonts && document.fonts.ready.then(() => icons(document));
})();
