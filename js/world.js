/* ロボットの世界。カードのとおりに動いた結果を計算する（正解・不正解ではなく、起きることを決める） */
const World = (() => {
  const copy = o => JSON.parse(JSON.stringify(o));
  const S = {
    tea: {
      init: o => ({ cup: 0, closed: !!(o && o.cap), hasCap: !!(o && o.cap), fill: 0, spill: 0 }),
      act(s, id) {
        if (id === 'big_tea') return ['「お{茶|ちゃ}を {出|だ}す」の やりかたが {分|わ}かりません。', 1];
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
    ,wash: {
      init: () => ({ water: 0, foam: 0, dirt: 1, wet: 0, towel: 0 }),
      act(s, id, ev, o) {
        if (id === 'big_wash') return ['「{手|て}を {洗|あら}う」の やりかたが {分|わ}かりません。', 1];
        if (id === 'water') { s.water = 1; return ['{水|みず}を {出|だ}しました。', 0]; }
        if (id === 'stop') { const w = s.water; s.water = 0; return [w ? '{水|みず}を {止|と}めました。' : '{水|みず}は {出|で}ていません。', 0]; }
        if (id === 'soap') { s.foam = 1; return ['せっけんを つけました。', 0]; }
        if (id === 'rinse') {
          if (!s.water && !o.auto) return ['{水|みず}が {出|で}ていません。', 1];
          s.wet = 1; if (s.foam) { s.foam = 0; s.dirt = 0; return ['あわと よごれが ながれました。', 0]; }
          return s.dirt ? ['{水|みず}だけでは、よごれが {落|お}ちません。', 1] : ['もう きれいです。', 0];
        }
        if (id === 'towel') {
          if (s.foam) { s.towel = 1; return ['あわが ついたまま、タオルで ふきました。', 1]; }
          if (s.dirt) { s.towel = 2; s.wet = 0; return ['タオルが よごれました。', 1]; }
          s.wet = 0; return ['{手|て}を ふきました。', 0];
        }
      },
      ok: s => !s.water && !s.foam && !s.dirt && !s.wet && !s.towel,
      unfinished: s => s.water ? '{水|みず}が {出|で}たままです。' : s.foam ? 'まだ あわが ついています。' : s.dirt ? 'まだ {手|て}が よごれています。' : s.wet ? 'まだ {手|て}が ぬれています。' : 'タオルが よごれています。'
    },
    meal: {
      init: () => ({ clean: 0, food: 0, tea: 0 }),
      act(s, id) {
        if (id === 'big_wash') { s.clean = 1; return ['{手|て}を {洗|あら}いました。', 0]; }
        if (id === 'big_tea') { s.tea = 1; return ['お{茶|ちゃ}を {出|だ}しました。', 0]; }
        if (id === 'big_food') { s.food = s.clean ? 1 : 2; return s.clean ? ['おにぎりを {作|つく}りました。', 0] : ['よごれた {手|て}で {作|つく}りました。', 1]; }
      },
      ok: s => s.clean && s.food === 1 && s.tea,
      unfinished: s => !s.food ? 'まだ おにぎりが ありません。' : 'まだ お{茶|ちゃ}が ありません。'
    },
    dish: {
      init: o => ({ left: o.n, hand: 0, done: [] }),
      act(s, id) {
        if (id === 'dish1') { if (!s.left) return ['もう お{皿|さら}が ありません。', 1]; s.left--; s.done.push(1); return ['{1|いち}まい {洗|あら}いました。', 0]; }
        if (id === 'take') { if (s.hand) return ['もう {持|も}っています。', 1]; if (!s.left) return ['もう お{皿|さら}が ありません。', 1]; s.left--; s.hand = 1; return ['お{皿|さら}を {取|と}りました。', 0]; }
        if (id === 'scrub') { if (!s.hand) return ['お{皿|さら}を {持|も}っていません。', 1]; s.hand = 2; return ['お{皿|さら}を {洗|あら}いました。', 0]; }
        if (id === 'put') { const h = s.hand; if (!h) return ['お{皿|さら}を {持|も}っていません。', 1]; s.hand = 0; s.done.push(h - 1); return h === 2 ? ['お{皿|さら}を {置|お}きました。', 0] : ['よごれたまま {置|お}きました。', 1]; }
      },
      ok: s => !s.left && !s.hand && s.done.every(x => x),
      unfinished: s => s.hand ? 'まだ お{皿|さら}を {持|も}っています。' : 'まだ お{皿|さら}が {残|のこ}っています。'
    },
    drum: {
      init: o => ({ seq: [], len: o.seq.length }),
      act(s, id, ev, o) { s.seq.push(id); const w = o.seq[s.seq.length - 1]; return !w ? ['{音|おと}が {多|おお}すぎます。', 1] : w !== id ? ['{見本|みほん}と ちがう {音|おと}です。', 1] : ['', 0]; },
      ok: (s, g, o) => s.seq.join() === o.seq.join(), unfinished: () => '{音|おと}が たりません。'
    },
    dance: { init: () => ({ x: 0 }), act(s, id) { if (id === 'right') s.x = Math.min(2, s.x + 1); if (id === 'left') s.x = Math.max(-2, s.x - 1); return ['', 0]; }, ok: () => true, unfinished: () => '' }
  };
  /* もし〜なら：できごと(ev)ごとに、えらんだカードを実行する */
  const NG = {
    door: { person: { close: 'ドアが {開|あ}かないので、ぶつかりました。' }, none: { door: 'だれも いないのに、ドアが {開|ひら}きました。' } },
    sky: { rain: { glass: '{雨|あめ}に ぬれました。' }, sun: { umb: '{雨|あめ}は ふっていません。' } },
    signal: { red: { walk: 'あぶない！ {赤|あか}で わたりました。' }, blue: { halt: '{青|あお}なのに {止|と}まっています。' } },
    trash: {}
  };
  const YES = { person: 'door', none: 'close', rain: 'umb', sun: 'glass', red: 'halt', blue: 'walk', can: 'binCan', pet: 'binPet', peel: 'binBurn' };
  Object.keys(NG).forEach(k => S[k] = {
    init: () => ({ log: {}, last: null }),
    act(s, id, ev) { s.log[ev] = id; s.last = ev; return !id ? ['カードが ないので、{動|うご}けません。', 1] : id === YES[ev] ? ['', 0] : [NG[k][ev] && NG[k][ev][id] || (k === 'trash' ? 'ちがう {箱|はこ}に {入|い}れました。' : 'それでは うまく いきません。'), 1]; },
    ok: s => Object.keys(s.log).every(e => s.log[e] === YES[e]), unfinished: () => ''
  });
  const look = { tea: s => [s.cup, s.fill, s.spill], onigiri: s => [s.hand, s.noriHand, s.drop, s.plate], dress: s => [s.feet, s.out], wash: s => [s.water, s.foam, s.dirt, s.wet, s.towel], meal: s => [s.food, s.tea], dish: s => [s.left, s.hand, s.done], drum: s => s.seq, dance: s => s.x };
  ['door', 'sky', 'signal', 'trash'].forEach(k => look[k] = s => Object.keys(s.log).sort().map(e => e + s.log[e]));
  function run(scene, opts, ids) {
    const w = S[scene]; let s = w.init(opts); const steps = [];
    ids.forEach(q => { const [id, ev] = Array.isArray(q) ? q : [q]; const from = copy(s); const r = w.act(s, id, ev, opts || {}); steps.push({ id, ev, from, to: copy(s), say: r[0], odd: !!r[1] }); });
    return { init: w.init(opts), steps, end: copy(s), ok: !!w.ok(s, opts && opts.goal || {}, opts || {}), oddAt: steps.findIndex(x => x.odd),
      key: JSON.stringify(look[scene](s)), unfinished: w.unfinished(s) };
  }
  return { YES, run, init: (sc, o) => S[sc].init(o) };
})();
