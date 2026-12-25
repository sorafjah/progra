const CARDS = {
  vague: ['いい{感|かん}じに して', 'いいかんじに して'], cup: ['コップを {置|お}く', 'コップを おく'],
  cap: ['ふたを {開|あ}ける', 'ふたを あける'], tea: ['お{茶|ちゃ}を {入|い}れる', 'おちゃを いれる'],
  rice: ['ごはんを {持|も}つ', 'ごはんを もつ'], ume: ['{梅|うめ}ぼしを {入|い}れる', 'うめぼしを いれる'],
  nigiru: ['にぎる', 'にぎる'], nori: ['のりを まく', 'のりを まく'], plate: ['お{皿|さら}に のせる', 'おさらに のせる'],
  sock: ['くつ{下|した}を はく', 'くつしたを はく'], shoe: ['くつを はく', 'くつを はく'],
  door: ['ドアを {開|あ}ける', 'ドアを あける'], go: ['{外|そと}に {出|で}る', 'そとに でる']
};
/* answer: 見本の並べ方 / start: 最初から並んでいる / extra: いらないカード / hard: チャレンジで増えるカード */
const CHAPTERS = [
  { id: 'meet', name: 'ロボットに {会|あ}う', lead: 'たのんだ とおりに {動|うご}く ロボットです', problems: [
    { scene: 'tea', title: 'お{茶|ちゃ}を {出|だ}して もらおう', hint: 'カードは もう ならんでいます。まず「{動|うご}かす」を おしてみよう。', answer: ['cup', 'tea'], start: ['tea', 'cup'] },
    { scene: 'tea', title: 'ロボットに {分|わ}かる ことばで たのもう', hint: 'ロボットに {分|わ}かる カードは どれかな。ためしても いいよ。', answer: ['cup', 'tea'], extra: ['vague'], noPrefill: 1 },
    { scene: 'tea', title: 'ふたの ある お{茶|ちゃ}を {入|い}れてもらおう', hint: 'ボトルに ふたが ついています。', opts: { cap: 1 }, answer: ['cup', 'cap', 'tea'], hard: ['vague'], more: 1 }
  ] },
  { id: 'order', name: 'じゅんばん', lead: 'カードを ならべて、{仕事|しごと}を たのもう', problems: [
    { scene: 'onigiri', title: '{塩|しお}むすびを {作|つく}ろう', hint: '{見本|みほん}と {同|おな}じに なるように、カードを ならべよう。', opts: { goal: { ume: 0, nori: 0 } }, answer: ['rice', 'nigiru', 'plate'], hard: ['nori'] },
    { scene: 'onigiri', title: '{梅|うめ}ぼしの おにぎりを {作|つく}ろう', hint: '{梅|うめ}ぼしは、いつ {入|い}れるかな。', opts: { goal: { ume: 1, nori: 0 } }, answer: ['rice', 'ume', 'nigiru', 'plate'], hard: ['nori'] },
    { scene: 'dress', title: 'くつを はいて {出|で}かけよう', hint: 'ロボットは、{言|い}われていない ことは しません。', answer: ['sock', 'shoe', 'door', 'go'], more: 1 },
    { scene: 'onigiri', title: 'のりも まこう', hint: 'カードは 5まい。{小|ちい}さく {分|わ}けて {考|かんが}えよう。', opts: { goal: { ume: 1, nori: 1 } }, answer: ['rice', 'ume', 'nigiru', 'nori', 'plate'] },
    { scene: 'onigiri', title: '「{梅|うめ}ぼし なしで」と たのまれた', hint: 'つかわない カードが あります。{見本|みほん}を よく {見|み}よう。', opts: { goal: { ume: 0, nori: 1 } }, answer: ['rice', 'nigiru', 'nori', 'plate'], extra: ['ume'], noPrefill: 1 }
  ] },
  { id: 'fix', name: '{直|なお}す', lead: 'うまく いかない ところを {見|み}つけて {直|なお}そう', fix: 1, problems: [
    { scene: 'dress', title: '{足|あし}が へんだよ', hint: 'まず {動|うご}かして、よく {見|み}よう。', answer: ['sock', 'shoe', 'door', 'go'], start: ['shoe', 'sock', 'door', 'go'], more: 1 },
    { scene: 'tea', title: 'お{茶|ちゃ}が あふれるよ', hint: 'カードを {全部|ぜんぶ} つかわなくても いいよ。', opts: { cap: 1 }, answer: ['cup', 'cap', 'tea', 'tea'], start: ['cup', 'cap', 'tea', 'tea'] },
    { scene: 'onigiri', title: '{三角|さんかく}に ならないよ', hint: 'たりない カードが あるかもしれません。', opts: { goal: { ume: 1, nori: 0 } }, answer: ['rice', 'ume', 'nigiru', 'plate'], start: ['rice', 'ume', 'plate', null], startEasy: ['rice', 'ume', null, 'plate'] },
    { scene: 'onigiri', title: 'のりが {手|て}に ついちゃう', hint: 'カードは、{指|ゆび}で {動|うご}かして {入|い}れかえる ことも できます。', opts: { goal: { ume: 1, nori: 1 } }, answer: ['rice', 'ume', 'nigiru', 'nori', 'plate'], start: ['nori', 'rice', 'ume', 'nigiru', 'plate'], startHard: ['nori', 'rice', 'nigiru', 'ume', 'plate'] }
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
    steps: [['water', '{水|みず}を {入|い}れる'], ['wash', 'あらう'], ['spin', 'まわして しぼる']],
    ask: 'あなたの {朝|あさ}の したくは、どんな {順番|じゅんばん}かな？' },
  fix: { head: 'プログラムを {直|なお}すことを「デバッグ」と いいます',
    body: 'プログラムを {作|つく}る {仕事|しごと}の {人|ひと}も、{何度|なんど}も デバッグを しています。',
    where: 'うまく いかない ときの、{三|みっ}つの {順番|じゅんばん}', pic: null,
    steps: [['look', 'どこで へんに なったか {見|み}る'], ['wrench', '{一|ひと}つだけ {直|なお}す'], ['again', 'もう{一回|いっかい} やってみる']],
    ask: '{最近|さいきん}、やりなおして うまく いった ことは あるかな？' }
};
