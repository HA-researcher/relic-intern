# タネノート

1日1問、1分。今日の小さな「できた」が、花になる。

「今日なにもしてない」と思う日でも、小さな経験を書くと花畑が育ち、自分の言葉が貯まっていくノートです。貯まった言葉は、自己PRの下書きにも使えます。

いまは UI のみの段階です。データはブラウザの localStorage に保存し、AI の文章はモックです。

```bash
npm install
```

```bash
npm run dev
```

![夜の画面。左から、今日の1問、達成、言葉の記録](docs/images/record.png)
![昼の画面（就活モード）。左から、タネの詳細、下書きを作る、自己PRの下書き](docs/images/pr.png)

## 発表で見せる流れ

1. 「今日の1問」に、思い出した言葉のまま答える
2. 「タネ」で、貯まった経験を見る
3. 「設定」で「就活」モードにし、「自己PR」→「下書きを作る」で「粘り強さ」に○を付け、タネを選ぶ
4. 蛍光ペンの部分が本人の言葉のまま残った、STAR 形式の下書きができる

先に「設定」の「見本の花畑を見る」を押すと、サンプルの記録で試せます。自分の記録は変わりません。「自分の花畑に戻る」を押すと、見本に書いたものは消えます。

## 2つのモード

「設定」の「モード」で切り替えます。記録は共通で、切り替えても変わりません。

| | 自己肯定感（初期値） | 就活 |
|---|---|---|
| 質問 | できたこと、嬉しかったことを、毎日新しく聞く | 前に書いたタネの、空いている STAR を聞く |
| 花の育ち方 | 1つ答えると咲く | STAR が埋まるほど育ち、自己PRに使うと咲く |
| `/pr` | 言葉の記録（自己PRの下書きは切り替えの先） | 自己PRの下書き |

## サイトマップ

| URL | 画面 |
|---|---|
| `/login` `/signup` | ログイン、新規登録（見た目だけ） |
| `/` | 今日の1問 |
| `/memo` | 単語でメモする |
| `/seeds/:id/review` | 文章を確認する |
| `/seeds/:id/planted` | 達成画面 |
| `/privacy` | プライバシーポリシー（問い合わせは Google フォーム） |
| `/seeds` | タネの一覧、カレンダー、検索 |
| `/seeds/:id` | タネの詳細 |
| `/pr` | 言葉の記録、自己PRとガクチカの下書き一覧 |
| `/pr/new` | 下書きを作る |
| `/pr/:id` | 下書きの確認、編集、コピー |
| `/settings` | 設定 |
| `/export` | 記録を Markdown で書き出す（ベータ版は無料） |
| `/import` | 書き出した記録や、AI が整理した記録を取り込む（無料） |
| `/pass` | ベータ版の案内と、製品版の料金の予定（1か月500円の仮説） |

設計の資料: [ビジュアルの方針](docs/DESIGN.md)、[作業分担の記録](docs/WORK_PLAN.md)

## 技術スタック

| 役割 | 採用したもの |
|---|---|
| 画面 | React 19、TypeScript、Vite |
| 見た目 | Tailwind CSS v4、shadcn/ui、lucide-react |
| 画面遷移 | React Router |
| データ取得 | TanStack Query |
| テスト | Vitest |
| バックエンド | Supabase（未接続） |

## データ構造

| テーブル | 内容 |
|---|---|
| `profiles` | ユーザー、1か月パスの期限 |
| `seeds` | 経験1つにつき1行。メモ、観点、タイトル、振り返り文、タグ |
| `answers` | 1日1問への回答。STAR のどれか1つに対応し、本人の言葉を原文のまま持つ |
| `pr_drafts` | 自己PR、ガクチカの下書きと作成条件。本文は STAR の段落ごと |
| `pr_draft_seeds` | 下書きに使ったタネ（いまは `pr_drafts.seed_ids` で代用） |

## ベータ版から製品版へ

- ベータ版のあいだは `src/features/account/pass.ts` の `BETA` を `true` にし、全機能を無料にする
- 記録は公開先の URL ごとにブラウザへ保存される。**ベータ版を終えても、書き出しが終わるまで同じ URL で公開し続ける**
- 製品版は `/export` の形式を取り込めるようにする（`src/features/export/parse.ts`）。自己PRの下書きは含まれない
- 公開先の URL を変えたら、`index.html` の `og:url` と `og:image` も直す（共有したときの画像は `public/ogp.jpg`）

## アクセス解析（Google アナリティクス）

1. GA4 で「ウェブ」のデータストリームを作り、**拡張計測機能をオフ**にする（オンのままだと、検索語の入った URL が自動で送られるおそれがある）
2. Vercel の Environment Variables（Production だけ）に `VITE_GA_ID` として測定 ID（`G-` で始まる）を入れ、デプロイし直す
3. TikTok に貼る URL に、動画ごとの印を付ける（はじめての人には、登録画面ではなく今日の1問が出る）: `/signup?utm_source=tiktok&utm_medium=social&utm_campaign=launch&utm_content=a`

送る内容は `src/lib/analytics.ts` の `Events` と画面の種類だけ。日記の中身、検索語、タネの ID、名前、メールアドレスは送らない。`VITE_GA_ID` がなければ何も読み込まない。`sign_up` は、はじめての人がゲストとして始めたときに送る。見本での操作は送らない。

## Supabase への接続

パスの判定は、いまは画面側だけです。課金を始めるときは、`pass_until` を本人が書き換えられないようにし、サーバー側でも確かめます。

1. 上の表のテーブルを作り、本人の行だけ読み書きできるように RLS を設定する
2. `src/data/repository.ts` と同じ形の実装を作り、`src/data/index.ts` で差し替える
3. `src/app/auth.tsx` の中身を `supabase.auth` に置き換える
4. データの置き場所と渡す相手が変わるので、`src/features/account/PrivacyPage.tsx` を直す
5. AI は、API キーを隠すため Supabase Edge Functions で呼び、`src/ai/index.ts` で差し替える。本人の回答を書き換えない約束（`src/ai/writer.ts`）を守る
