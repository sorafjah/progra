const CARDS = {
  vague: ['いい{感|かん}じに して', 'いいかんじに して'], cup: ['コップを {置|お}く', 'コップを おく'],
  cap: ['ふたを {開|あ}ける', 'ふたを あける'], tea: ['お{茶|ちゃ}を {入|い}れる', 'おちゃを いれる'],
  rice: ['ごはんを {持|も}つ', 'ごはんを もつ'], ume: ['{梅|うめ}ぼしを {入|い}れる', 'うめぼしを いれる'],
  nigiru: ['にぎる', 'にぎる'], nori: ['のりを まく', 'のりを まく'], plate: ['お{皿|さら}に のせる', 'おさらに のせる'],
  sock: ['くつ{下|した}を はく', 'くつしたを はく'], shoe: ['くつを はく', 'くつを はく'],
  door: ['ドアを {開|あ}ける', 'ドアを あける'],
  big_tea: ['お{茶|ちゃ}を {出|だ}す'], big_wash: ['{手|て}を {洗|あら}う'], big_food: ['おにぎりを {作|つく}る'],
  water: ['{水|みず}を {出|だ}す'], stop: ['{水|みず}を {止|と}める'], soap: ['せっけんを つける'], rinse: ['あわを ながす'], towel: ['タオルで ふく'],
  dish1: ['お{皿|さら}を {洗|あら}う'], take: ['お{皿|さら}を {取|と}る'], scrub: ['お{皿|さら}を {洗|あら}う'], put: ['お{皿|さら}を {置|お}く'],
  don: ['どん'], pan: ['ぱん'], close: ['ドアを {閉|し}める'], umb: ['かさを さす'], glass: ['サングラスを かける'], halt: ['{止|と}まる'], walk: ['わたる'],
  binCan: ['カンの {箱|はこ}へ'], binPet: ['ペットボトルの {箱|はこ}へ'], binBurn: ['もえるゴミの {箱|はこ}へ'],
  jump: ['ジャンプ'], spin: ['{回|まわ}る'], wave: ['{手|て}を ふる'], right: ['{右|みぎ}へ'], left: ['{左|ひだり}へ'], flash: ['{光|ひか}る'],
  go: ['{外|そと}に {出|で}る', 'そとに でる']
};
const CONDS = {
  person: '{人|ひと}が {来|き}たら', none: 'だれも いないなら', rain: '{雨|あめ}なら', sun: 'はれなら', red: '{赤|あか}なら', blue: '{青|あお}なら',
  can: 'カンなら', pet: 'ペットボトルなら', peel: 'バナナの {皮|かわ}なら', head: '{頭|あたま}を さわったら', belly: 'おなかを さわったら', foot: '{足|あし}を さわったら'
};
/* 決まった言葉（音声もここから作る） */
const MSG = {
  hit: '{予想|よそう}どおり！', miss: '{予想|よそう}と ちがったね。', here: 'この カードで、へんに なったよ。', same: '{見本|みほん}と {同|おな}じに できました！', good: 'うまく {動|うご}きました！',
  need: '{赤|あか}い カードは、なくても できるかな？', find: 'どの カードで へんに なった？', found: '{見|み}つけた！', early: 'ここは だいじょうぶ。', later: 'もっと {後|あと}の カードだよ。', before: 'もっと {前|まえ}の カードだよ。',
  full: '{上|うえ}が いっぱいです。', pred: '{動|うご}かすと、どうなる？', split: '{小|ちい}さい カードに {分|わ}けて、{教|おし}えよう。', learned: 'ロボタは、やりかたを おぼえました！',
  fix1: '{1|いっ}{回|かい} {直|なお}して、できました！', fix2: '{2|に}{回|かい} {直|なお}して、できました！', fix3: '{3|さん}{回|かい} {直|なお}して、できました！', fixN: '{何度|なんど}も {直|なお}して、できました！',
  count: '{回数|かいすう}を かえてみよう。', touch: 'ロボタを さわってみよう！', dance: 'あなたの プログラムです！', all: '{全部|ぜんぶ}の {場所|ばしょ}に カードを {入|い}れよう。'
};
/* answer: 見本の並べ方 / start: 最初から並んでいる / extra: いらないカード / hard: チャレンジで増えるカード */
const CHAPTERS = [
  { id: 'meet', name: 'ロボットに {会|あ}う', lead: 'たのんだ とおりに {動|うご}く ロボットです', problems: [
    { scene: 'tea', title: '「{動|うご}かす」を おしてみよう', hint: 'カードの {順番|じゅんばん}を かえてみよう。', answer: ['cup', 'tea'], start: ['tea', 'cup'] },
    { scene: 'tea', title: 'ロボットに {分|わ}かる ことばで たのもう', hint: 'ロボットに {分|わ}かる カードは どれかな。', answer: ['cup', 'tea'], extra: ['vague'], noPrefill: 1 },
    { scene: 'tea', title: 'ふたの ある お{茶|ちゃ}を {入|い}れてもらおう', hint: 'ボトルに ふたが ついています。', opts: { cap: 1 }, answer: ['cup', 'cap', 'tea'], hard: ['vague'], more: 1 }
  ] },
  { id: 'order', name: 'じゅんばん', lead: 'カードを ならべて、{仕事|しごと}を たのもう', problems: [
    { scene: 'onigiri', title: '{塩|しお}むすびを {作|つく}ろう', hint: '{見本|みほん}を よく {見|み}よう。', opts: { goal: { ume: 0, nori: 0 } }, answer: ['rice', 'nigiru', 'plate'], hard: ['nori'] },
    { scene: 'onigiri', title: '{梅|うめ}ぼしの おにぎりを {作|つく}ろう', hint: '{梅|うめ}ぼしは、いつ {入|い}れるかな。', opts: { goal: { ume: 1, nori: 0 } }, answer: ['rice', 'ume', 'nigiru', 'plate'], hard: ['nori'] },
    { scene: 'dress', title: 'くつを はいて {出|で}かけよう', hint: 'ロボットは、{言|い}われていない ことは しません。', answer: ['sock', 'shoe', 'door', 'go'], more: 1 },
    { scene: 'onigiri', title: 'のりも まこう', hint: '{一|ひと}つずつ {考|かんが}えよう。', opts: { goal: { ume: 1, nori: 1 } }, answer: ['rice', 'ume', 'nigiru', 'nori', 'plate'] },
    { scene: 'onigiri', title: '「{梅|うめ}ぼし なしで」と たのまれた', hint: 'つかわない カードが あります。', opts: { goal: { ume: 0, nori: 1 } }, answer: ['rice', 'nigiru', 'nori', 'plate'], extra: ['ume'], noPrefill: 1 }
  ] },
  { id: 'split', name: '{小|ちい}さく {分|わ}ける', problems: [
    { scene: 'tea', title: 'お{茶|ちゃ}を {出|だ}して もらおう', hint: 'さいしょに {置|お}く ものは どれかな。', big: 'big_tea', answer: ['cup', 'tea'] },
    { scene: 'wash', title: '{手|て}を {洗|あら}って もらおう', hint: '{自分|じぶん}は どう しているかな。', big: 'big_wash', opts: { auto: 1 }, answer: ['soap', 'rinse', 'towel'] },
    { scene: 'wash', title: 'もっと {小|ちい}さく {分|わ}けよう', hint: '{水|みず}も わすれずに。', big: 'big_wash', answer: ['water', 'soap', 'rinse', 'stop', 'towel'], more: 1 },
    { scene: 'meal', title: 'おぼえた カードを つかおう', hint: 'おにぎりを {作|つく}る {前|まえ}に、する ことは？', answer: ['big_wash', 'big_food', 'big_tea'], noPrefill: 1, more: 1 }
  ] },
  { id: 'fix', name: '{直|なお}す', lead: 'うまく いかない ところを {見|み}つけて {直|なお}そう', fix: 1, problems: [
    { scene: 'dress', title: '{足|あし}が へんだよ', hint: '{順番|じゅんばん}を かえてみよう。', answer: ['sock', 'shoe', 'door', 'go'], start: ['shoe', 'sock', 'door', 'go'], more: 1 },
    { scene: 'tea', title: 'お{茶|ちゃ}が あふれるよ', hint: 'カードを へらしても いいよ。', opts: { cap: 1 }, answer: ['cup', 'cap', 'tea', 'tea'], start: ['cup', 'cap', 'tea', 'tea'] },
    { scene: 'onigiri', title: '{三角|さんかく}に ならないよ', hint: 'たりない カードは どれかな。', opts: { goal: { ume: 1, nori: 0 } }, answer: ['rice', 'ume', 'nigiru', 'plate'], start: ['rice', 'ume', 'plate', null], startEasy: ['rice', 'ume', null, 'plate'] },
    { scene: 'onigiri', title: 'のりが {手|て}に ついちゃう', hint: 'カードは、{指|ゆび}で {動|うご}かして {入|い}れかえられます。', opts: { goal: { ume: 1, nori: 1 } }, answer: ['rice', 'ume', 'nigiru', 'nori', 'plate'], start: ['nori', 'rice', 'ume', 'nigiru', 'plate'], startHard: ['nori', 'rice', 'nigiru', 'ume', 'plate'] }
  ] },
  { id: 'loop', name: 'くりかえし', problems: [
    { scene: 'dish', title: 'お{皿|さら}を ぜんぶ {洗|あら}おう', hint: 'お{皿|さら}は {何|なん}まい あるかな。', opts: { n: 4 }, palette: ['dish1'], slots: 4, answer: ['dish1', 'dish1', 'dish1', 'dish1'] },
    { scene: 'dish', title: '{1|いち}まいの カードで {洗|あら}おう', hint: 'お{皿|さら}は {何|なん}まい あるかな。', opts: { n: 4 }, loop: 4, answer: ['dish1'], start: ['dish1'] },
    { scene: 'dish', title: '{3|さん}まいの カードで {洗|あら}おう', hint: 'まず、{1|いち}まいの お{皿|さら}を {洗|あら}う {順番|じゅんばん}を {考|かんが}えよう。', opts: { n: 3 }, loop: 3, answer: ['take', 'scrub', 'put'] },
    { scene: 'drum', title: 'たいこの きまりを {見|み}つけよう', hint: '{同|おな}じ ならびが、{何回|なんかい} あるかな。', opts: { seq: ['don', 'don', 'pan', 'don', 'don', 'pan', 'don', 'don', 'pan'] }, loop: 3, palette: ['don', 'pan'], slots: 3, answer: ['don', 'don', 'pan'] }
  ] },
  { id: 'if', name: 'もし〜なら', problems: [
    { scene: 'door', title: '{自動|じどう}ドアを {作|つく}ろう', hint: '{人|ひと}が {来|き}たら、ドアは どうなると いいかな。', conds: ['person', 'none'], events: ['person', 'none', 'person'], answer: ['door', 'close'] },
    { scene: 'sky', title: '{天気|てんき}に {合|あ}わせよう', hint: '{雨|あめ}の {日|ひ}に いる ものは？', conds: ['rain', 'sun'], events: ['rain', 'sun', 'rain'], answer: ['umb', 'glass'] },
    { scene: 'signal', title: '{安全|あんぜん}に わたろう', hint: '{赤|あか}の ときは、どうする？', conds: ['red', 'blue'], events: ['red', 'blue'], answer: ['halt', 'walk'] },
    { scene: 'trash', title: 'ゴミを {分|わ}けよう', hint: '{箱|はこ}の {絵|え}を よく {見|み}よう。', conds: ['can', 'pet', 'peel'], events: ['pet', 'can', 'peel', 'can'], answer: ['binCan', 'binPet', 'binBurn'] }
  ] },
  { id: 'make', name: '{自分|じぶん}で {作|つく}る', problems: [
    { scene: 'dance', title: 'ロボタの ダンスを {作|つく}ろう', hint: 'すきな カードを ならべよう。', free: 'dance', loop: 2, palette: ['jump', 'spin', 'wave', 'right', 'left', 'flash'], slots: 4, answer: [] },
    { scene: 'dance', title: 'さわると {動|うご}く ロボットを {作|つく}ろう', hint: 'すきな カードを ならべよう。', free: 'touch', conds: ['head', 'belly', 'foot'], palette: ['jump', 'spin', 'wave', 'flash', 'don'], slots: 3, answer: [] }
  ] }
];
const BRIDGE = {
  meet: { head: '{順番|じゅんばん}に {書|か}いた お{願|ねが}いを「プログラム」と いいます',
    body: 'プログラムを {作|つく}ることを「プログラミング」と いいます。いま、あなたは それを しました。',
    where: '{自動販売機|じどうはんばいき}の {中|なか}にも、プログラムが あります', pic: 'vending',
    steps: [['coin', 'お{金|かね}が {入|はい}る'], ['button', 'ボタンが おされる'], ['can', 'のみものを {出|だ}す']],
    ask: 'ほかに、{順番|じゅんばん}どおりに {動|うご}く {機械|きかい}は あるかな？' },
  order: { head: '{機械|きかい}は、{人|ひと}が {決|き}めた {順番|じゅんばん}で {動|うご}きます',
    body: '{順番|じゅんばん}が ちがうと、{同|おな}じ カードでも ちがう ことが {起|お}きました。',
    where: 'せんたく{機|き}の {中|なか}にも、プログラムが あります', pic: 'washer',
    steps: [['wwater', '{水|みず}を {入|い}れる'], ['wwash', 'あらう'], ['wspin', 'まわして しぼる']],
    ask: 'あなたの {朝|あさ}の したくは、どんな {順番|じゅんばん}かな？' },
  split: { head: '{大|おお}きな {仕事|しごと}は、{小|ちい}さく {分|わ}けると できます', body: '{小|ちい}さく {分|わ}けると、つぎに する ことが {分|わ}かります。', where: 'そうじも {小|ちい}さく {分|わ}けられます', pic: null,
    steps: [['desk', 'つくえを はこぶ'], ['broom', 'ほうきで はく'], ['desk', 'つくえを もどす']], ask: '{大変|たいへん}な ことを、{三|みっ}つに {分|わ}けると どうなる？' },
  loop: { head: 'くりかえしは、{機械|きかい}の とくいな ことです', body: '{人|ひと}は つかれます。{機械|きかい}は、{何回|なんかい}でも {同|おな}じ ことを します。', where: '{信号|しんごう}も くりかえしています', pic: null,
    steps: [['sblue', '{青|あお}に なる'], ['syellow', '{黄色|きいろ}に なる'], ['sred', '{赤|あか}に なる']], ask: '{毎日|まいにち} くりかえして いる ことは あるかな？' },
  if: { head: '「もし〜なら」で、{動|うご}きを えらべます', body: '{機械|きかい}は、まわりの ようすを {調|しら}べて、{動|うご}きを かえます。', where: 'エアコンの {中|なか}にも「もし〜なら」が あります', pic: null,
    steps: [['hot', 'もし {暑|あつ}いなら ひやす'], ['cold', 'もし {寒|さむ}いなら あたためる'], ['ok', 'ちょうど いいなら そのまま']], ask: '{雨|あめ}の {日|ひ}と はれの {日|ひ}で、{何|なに}を かえているかな？' },
  make: { head: 'あなたは、プログラムを {作|つく}りました', body: 'ならべて、{動|うご}かして、{直|なお}す。これが プログラミングです。', where: 'つかった {力|ちから}は、{三|みっ}つ あります', pic: null,
    steps: [['big_food', '{小|ちい}さく {分|わ}ける'], ['look', '{先|さき}を {予想|よそう}する'], ['wrench', '{見|み}つけて {直|なお}す']], ask: 'ロボットに、つぎは {何|なに}を たのみたい？' },
  fix: { head: 'プログラムを {直|なお}すことを「デバッグ」と いいます',
    body: 'プログラムを {作|つく}る {仕事|しごと}の {人|ひと}も、{何度|なんど}も デバッグを しています。',
    where: 'うまく いかない ときの、{三|みっ}つの {順番|じゅんばん}', pic: null,
    steps: [['look', 'どこで へんに なったか {見|み}る'], ['wrench', '{一|ひと}つだけ {直|なお}す'], ['again', 'もう{一回|いっかい} やってみる']],
    ask: '{最近|さいきん}、やりなおして うまく いった ことは あるかな？' }
};
