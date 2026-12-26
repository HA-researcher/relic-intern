# タネノート

就活生が日々の経験を1日1問・1分で記録し、本人の言葉を引用した自己PRに育てる Web アプリ。いまは UI のみ（データは localStorage、AI はモック）。

画面を作る前に `docs/DESIGN.md`（ビジュアルの方針）を読むこと。

作業を始める前に `docs/WORK_PLAN.md` を読み、自分の担当と「触ってよいファイル」を確認すること。

## コマンド
- `npm run dev` / `npm run build`（型チェック込み） / `npm run lint` / `npm test`

## 守ること
- **本人の言葉を書き換えない。** `answers.body` は原文のまま保存し、自己PRでも原文のまま引用する。AI が足すのは、つなぎの言葉と構成だけ
- 画面からのデータの読み書きは `src/data/hooks.ts`、AI は `src/ai/index.ts` の `aiWriter` を通す。画面から localStorage を直接触らない（後で Supabase に差し替えるため）
- 計測は `src/lib/analytics.ts` の `track` を通す。日記の中身、検索語、ID、名前、メールアドレスは送らない
- 型は `src/types/index.ts`（DB の列と同じ snake_case）。日付は `src/lib/date.ts` を使う。「今日」は `journalToday()`（朝4時までは前日扱い）
- 色は `src/index.css` の変数（`bg-card` `text-muted-foreground` など）だけを使い、直書きしない。例外は花畑の絵の具で、`src/components/meadow/` の中だけに置く。夜テーマが初期値で、昼テーマでも読めること
- 本人の言葉と日記の文章は `font-note`（鉛筆の字）、それ以外は標準フォント（印刷の字）
- スマホ幅 390px を先に作る。押せるものは高さ 44px 以上、入力欄の文字は 16px 以上、主なボタンは画面の下寄り
- 日本語入力の変換確定の Enter で送信しない（`e.nativeEvent.isComposing` を確認）
- `src/components/ui` は shadcn/ui。足りない部品は `https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/new-york-v4/ui/` から取得し、`"cn"` の import を `@/lib/utils` に直す（ui.shadcn.com はクラウド環境から接続できない）
