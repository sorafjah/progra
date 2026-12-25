/* ロボットの世界。カードのとおりに動いた結果を計算する（正解・不正解ではなく、起きることを決める） */
const World = (() => {
  const copy = o => JSON.parse(JSON.stringify(o));
  const S = {
    tea: {
      init: o => ({ cup: 0, closed: !!(o && o.cap), hasCap: !!(o && o.cap), fill: 0, spill: 0 }),
      act(s, id) {
        if (id === 'vague') return ['「いい{感|かん}じ」って、なに？ {分|わ}かりません。', 1];
        if (id === 'cup') {
          if (s.cup) return ['コップは もう あります。', 0];
          s.cup = 1;
          return [s.spill ? 'コップを {置|お}きました。でも、お{茶|ちゃ}は こぼれた あとです。' : 'コップを {置|お}きました。', 0];
        }
        if (id === 'cap') { s.closed = false; return ['ふたを {開|あ}けました。', 0]; }
        if (id === 'tea') {
          if (s.closed) return ['お{茶|ちゃ}が {出|で}ません。ふたが {閉|し}まっています。', 1];
          if (!s.cup) { s.spill = 1; return ['コップが ないので、つくえに こぼれました。', 1]; }
          if (!s.fill) { s.fill = 1; return ['お{茶|ちゃ}が {入|はい}りました。', 0]; }
          s.spill = 1; s.fill = 2; return ['いっぱいなのに また {入|い}れたので、あふれました。', 1];
        }
      },
      ok: s => s.cup && s.fill === 1 && !s.spill,
      unfinished: s => !s.cup ? 'まだ コップが ありません。' : 'まだ お{茶|ちゃ}が {入|はい}っていません。'
    },
    onigiri: {
      init: () => ({ hand: null, noriHand: 0, drop: 0, plate: null }),
      act(s, id) {
        const h = s.hand;
        if (id === 'rice') {
          if (h) return ['もう {持|も}っています。', 0];
          s.hand = { ume: 0, shaped: 0, nori: 0 };
          return ['ごはんを {持|も}ちました。', 0];
        }
        if (id === 'ume') {
          if (!h) { s.drop = 1; return ['ごはんを {持|も}っていないので、つくえに {落|お}ちました。', 1]; }
          if (h.shaped || h.nori) { h.ume = 2; return ['にぎった あとなので、{上|うえ}に のっただけです。', 1]; }
          h.ume = 1; return ['ごはんの {中|なか}に {入|い}れました。', 0];
        }
        if (id === 'nigiru') {
          if (!h) return ['なにも {持|も}っていないので、{空気|くうき}を にぎりました。', 1];
          h.shaped = 1;
          if (h.nori) { h.nori = 2; return ['のりが くしゃくしゃに なりました。', 1]; }
          return ['{三角|さんかく}に にぎりました。', 0];
        }
        if (id === 'nori') {
          if (!h) { s.noriHand = 1; return ['ごはんが ないので、{自分|じぶん}の {手|て}に まきました。', 1]; }
          h.nori = 1; return ['のりを まきました。', 0];
        }
        if (id === 'plate') {
          if (!h) return [s.plate ? 'もう のっています。' : 'なにも {持|も}っていないので、お{皿|さら}は からっぽです。', s.plate ? 0 : 1];
          s.plate = h; s.hand = null;
          return [h.shaped ? 'お{皿|さら}に のせました。' : 'にぎっていない ごはんが のりました。', h.shaped ? 0 : 1];
        }
      },
      ok: (s, g) => !!s.plate && s.plate.shaped === 1 && s.plate.ume === g.ume && s.plate.nori === g.nori && !s.hand && !s.drop && !s.noriHand,
      unfinished: s => !s.plate ? 'まだ お{皿|さら}に のっていません。' : '{見本|みほん}と ちがう おにぎりです。'
    },
    dress: {
      init: () => ({ feet: [], open: 0, out: 0, bonk: 0 }),
      act(s, id) {
        const f = s.feet;
        if (id === 'sock') {
          if (s.out) return ['{外|そと}には くつ{下|した}が ありません。', 1];
          f.push('sock');
          return f[0] === 'shoe' ? ['くつの {上|うえ}から くつ{下|した}を はきました。', 1] : ['くつ{下|した}を はきました。', 0];
        }
        if (id === 'shoe') {
          if (s.out) return ['{外|そと}には くつが ありません。', 1];
          f.push('shoe'); return ['くつを はきました。', 0];
        }
        if (id === 'door') { s.open = 1; return ['ドアを {開|あ}けました。', 0]; }
        if (id === 'go') {
          if (s.out) return ['もう {外|そと}に います。', 0];
          if (!s.open) { s.bonk = 1; return ['ごつん！ ドアが {閉|し}まっています。', 1]; }
          s.out = 1;
          if (!f.length) return ['はだしで {外|そと}に {出|で}ました。', 1];
          if (f.length === 1) return [f[0] === 'sock' ? 'くつを はかないで {外|そと}に {出|で}ました。' : 'くつ{下|した}を はかないで {外|そと}に {出|で}ました。', 1];
          return ['{外|そと}に {出|で}ました。', 0];
        }
      },
      ok: s => s.out && s.feet.join() === 'sock,shoe' && !s.bonk,
      unfinished: s => 'まだ {外|そと}に {出|で}ていません。'
    }
  };
  const look = { tea: s => [s.cup, s.fill, s.spill], onigiri: s => [s.hand, s.noriHand, s.drop, s.plate], dress: s => [s.feet, s.out] };
  function run(scene, opts, ids) {
    const w = S[scene]; let s = w.init(opts); const steps = [];
    ids.forEach(id => { const from = copy(s); const r = w.act(s, id); steps.push({ id, from, to: copy(s), say: r[0], odd: !!r[1] }); });
    return { init: w.init(opts), steps, end: copy(s), ok: !!w.ok(s, opts && opts.goal || {}), oddAt: steps.findIndex(x => x.odd),
      key: JSON.stringify(look[scene](s)), unfinished: w.unfinished(s) };
  }
  return { run, init: (sc, o) => S[sc].init(o) };
})();
