import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { analyticsAvailable } from '@/lib/analytics'

const OPERATOR = '融合奏'
const CONTACT_FORM =
  'https://docs.google.com/forms/d/e/1FAIpQLSfGUS4z994zRUIwv4dPlEsh3dcijGp8jS5-xT-ywvxebq5_uA/viewform'
const EFFECTIVE_ON = '2026年12月26日'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3 leading-relaxed">
      <h2 className="border-b border-print pb-1 font-bold">{title}</h2>
      {children}
    </section>
  )
}

function List({ items }: { items: string[] }) {
  return <ul className="grid list-disc gap-1 pl-5">{items.map((item) => <li key={item}>{item}</li>)}</ul>
}

/**
 * いまのベータ版の動きに合わせた下書き。
 * Supabase、本物の AI、決済につないだら、預かる情報と渡す相手が変わるので必ず直す。
 */
export function PrivacyPage() {
  return (
    <main className="mx-auto grid w-full max-w-2xl gap-8 px-5 pt-6 pb-[calc(3rem+env(safe-area-inset-bottom))] md:py-10">
      <header>
        <Button asChild variant="ghost" className="-ml-4 text-muted-foreground">
          <Link to="/">
            <ArrowLeft aria-hidden />
            タネノート
          </Link>
        </Button>
        <h1 className="mt-2 text-2xl font-bold">プライバシーポリシー</h1>
      </header>

      <Section title="あなたが書いたもの">
        <p>次の情報は、いま使っているブラウザの中だけに保存します。運営者には送られず、運営者が読むこともできません。</p>
        <List items={['メモ、質問への答え、振り返り文、自己PRの下書き', '表示名とメールアドレス', '画面の明るさなどの設定']} />
        <p>パスワードは保存しません。</p>
        <p>
          「記録を書き出す」でコピーや保存をした内容は、あなたが渡した先のサービスの決まりで扱われます。
        </p>
      </Section>

      <Section title="アプリの配信">
        <p>
          このアプリは Vercel のサーバーから配信しています。画面を開くと、IP アドレスやブラウザの種類など、通信に必要な情報が Vercel に送られます。
        </p>
      </Section>

      {analyticsAvailable && (
        <Section title="使われ方の計測">
          <p>
            どの画面がよく使われ、どこでやめる人が多いかを知ってアプリを良くするために、Google LLC の Google アナリティクスを使います。Cookie を使い、次の情報を Google に送ります。
          </p>
          <List
            items={[
              '開いた画面の種類と、見ていた時間',
              '登録、保存、下書きの作成、書き出しなどの操作と、その種類や件数',
              'どのサイトや動画から来たか',
              'ブラウザや端末の種類、言語、IP アドレスから推定したおおまかな地域',
            ]}
          />
          <p>書いた内容、検索した言葉、表示名、メールアドレスは送りません。広告のためにも使いません。</p>
          <p>
            ログイン後の「設定」にある「使われ方の計測」で、いつでも止められます。Google での扱いは、
            <a
              href="https://policies.google.com/technologies/partner-sites?hl=ja"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-print underline-offset-[6px]"
            >
              Google のサービスを使用するサイトやアプリから収集した情報の Google による使用
            </a>
            で確認できます。
          </p>
        </Section>
      )}

      <Section title="消したいとき">
        <List
          items={[
            'タネと下書きは、「設定」の「データを空にする」で消えます。',
            '表示名とメールアドレスは、ログアウトすると消えます。',
            'Cookie を含めてすべて消すには、ブラウザの設定でこのサイトのデータを消してください。',
          ]}
        />
        <p>消したものは、運営者にも元に戻せません。</p>
      </Section>

      <Section title="変更するとき">
        <p>集める情報や渡す相手が変わるときは、先にこのページを直し、大きな変更はアプリの中でも知らせます。</p>
      </Section>

      <Section title="運営者と問い合わせ先">
        <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1">
          <dt>運営者</dt><dd>{OPERATOR}</dd>
          <dt>問い合わせ先</dt>
          <dd>
            <a href={CONTACT_FORM} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline decoration-print underline-offset-[6px]">
              問い合わせフォーム
            </a>
          </dd>
          <dt>適用を始める日</dt><dd>{EFFECTIVE_ON}</dd>
        </dl>
      </Section>
    </main>
  )
}
