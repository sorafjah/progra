# ロボットにおねがい（progra）
プログラミングを知らない人のための学習アプリ。カードを ならべる → 予想する → 動かす → 直す。
https://sorafjah.github.io/progra/

- `js/world.js` ロボットの世界の計算 / `js/data.js` 問題と文章 / `js/art.js` 絵 / `js/app.js` 画面
- データの送信なし。記録は端末の中（localStorage）だけ。
- `voice/` 読み上げの音声（mio / yamato / oneesan / sasayaki、初期設定は声なし）。chibi-tts で作成。`js/voice.js` が文と音声の対応表

## クレジット
© 2026 sorafjah

- chibi-tts / chibi-runtime：Copyright 2026 Sakasegawa、simulacra-inc、Apache License 2.0（`voice/LICENSE.txt`）
- BIZ UDPGothic：Copyright 2022 The BIZ UDGothic Project Authors、SIL Open Font License 1.1（`fonts/OFL.txt`）
- くわしくは `THIRD-PARTY-NOTICES.txt`
