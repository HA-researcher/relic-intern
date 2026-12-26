/** 分担作業用の仮ページ。全ページができたらこのファイルごと消す */
export function PageStub({ title, owner }: { title: string; owner: string }) {
  return (
    <>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-muted-foreground">この画面は担当{owner}が作ります。</p>
    </>
  )
}
