import { Link } from 'react-router'

/** 記録が消えることがある、という注意。書き出しで控えを取るように案内する */
export function DataLossNote() {
  return (
    <p className="text-sm leading-relaxed">
      記録はこのブラウザの中だけにあります。ブラウザのデータを消したり、しばらく開かなかったりすると、消えることがあります。ときどき
      <Link to="/export" className="inline-flex min-h-11 items-center underline decoration-print underline-offset-[6px]">書き出して</Link>
      、控えを残してください。自己PRの下書きは書き出しに入らないので、コピーして残してください。
    </p>
  )
}
