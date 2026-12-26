/** [昼, 夜] の順 */
export type Pair<T> = [day: T, night: T]
export type FlowerType = 'poppy' | 'rose' | 'cosmos' | 'daisy' | 'nemo' | 'sun' | 'butter' | 'snowd'
export type GrassFlower = [type: FlowerType | 'sprig' | 'spike' | 'susuki', color: string, tip?: string]

/** その場の光。植物はすべてこの光で塗り直し、風景になじませる */
export interface Light {
  top: string
  base: string
  rim: string
  rimAlpha: number
  air: string
  airAlpha: number
}

/** 1つの季節の絵の具 */
export interface SeasonTheme {
  /** 空。上から地平線へ */
  sky: Pair<[string, string, string, string]>
  cloud: Pair<[lit: string, shade: string]>
  /** 太陽と月 */
  sun: Pair<string>
  /** 草。奥から手前へ */
  grass: Pair<[string, string, string, string]>
  hill: Pair<string>
  /** 土の断面。上から下へ */
  soil: Pair<[string, string]>
  /** 野の花 */
  field: [GrassFlower, GrassFlower, GrassFlower, GrassFlower, GrassFlower, GrassFlower]
  /** 手前にぼけて見える花。field の番号 */
  front: [number, number, number]
  light: Pair<Light>
  /** 舞うもの。petal は花びらと落ち葉、fluff は綿毛。count は90まで */
  falling: { motion: 'petal' | 'fluff' | 'snow'; colors: string[]; count: number }
  /** 夜空に出すもの。なければ星と月だけ */
  nightSky?: 'milkyway' | 'aurora'
  /** 地面に雪が積もる */
  snowy?: boolean
}

/** 本人の言葉から育つ花。季節が変わっても、色と形はそのまま残る */
export interface Kind {
  type: FlowerType
  color: string
  tip: string
  radius: number
}

/** 花畑の見た目ひとそろい。ビジュアルパック1つが、これ1つに当たる */
export interface MeadowTheme {
  /** 端末に保存するので、公開したら変えない */
  id: string
  name: string
  /** 演出の始まりの地の色。index.css の --background とそろえる */
  paper: Pair<string>
  /** 春、夏、秋、冬 */
  seasons: [SeasonTheme, SeasonTheme, SeasonTheme, SeasonTheme]
  kinds: Kind[]
}
