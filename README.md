# タネノート

日々の経験を1日1問・1分で記録し、本人の言葉を引用した自己PRに育てる就活ジャーナル。

いまは UI のみの段階です。データはブラウザの localStorage に保存し、AI の文章はモックです。

```bash
npm install
```

```bash
npm run dev
```

- [作業分担とサイトマップ](docs/WORK_PLAN.md)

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
| `profiles` | ユーザー、シーズンパスの期限 |
| `seeds` | 経験1つにつき1行。メモ、観点、タイトル、振り返り文、タグ |
| `answers` | 1日1問への回答。STAR のどれか1つに対応し、本人の言葉を原文のまま持つ |
| `pr_drafts` | 自己PR、ガクチカの下書きと作成条件。本文は STAR の段落ごと |
| `pr_draft_seeds` | 下書きに使ったタネ（いまは `pr_drafts.seed_ids` で代用） |

Supabase に接続するときは、`src/data/repository.ts` と同じ形の実装を作って `src/data/index.ts` で差し替えます。AI は `src/ai/index.ts`、認証は `src/app/auth.tsx` が差し替え口です。
