import type { Light, MeadowTheme } from './types'

const light = (top: string, base: string, rim: string, rimAlpha: number, air: string, airAlpha: number): Light => ({
  top,
  base,
  rim,
  rimAlpha,
  air,
  airAlpha,
})

/** はじめから使える花畑 */
export const classic: MeadowTheme = {
  id: 'classic',
  name: 'いつもの花畑',
  paper: ['#f4f1e4', '#0c1230'],
  seasons: [
    // 春
    {
      sky: [
        ['#58b2cf', '#92d0d8', '#dcebd2', '#fdf0c8'],
        ['#11173f', '#2b3470', '#6a5f9c', '#d99bb0'],
      ],
      cloud: [
        ['#fff6df', '#cfdfd6'],
        ['#8c86c0', '#3f427c'],
      ],
      sun: ['#fff3c4', '#ffe3e6'],
      grass: [
        ['#a9c27a', '#6f9f78', '#3f7f7a', '#1f5a68'],
        ['#5f7fa0', '#3f6488', '#254a6e', '#12294a'],
      ],
      hill: ['#a9cfc4', '#474a86'],
      soil: [
        ['#7d6048', '#4a382f'],
        ['#3f3550', '#1b1a36'],
      ],
      field: [
        ['poppy', '#f7a48e', '#ffd9c4'],
        ['butter', '#f8c33c', '#ffe58a'],
        ['cosmos', '#f7a3b4', '#ffdbe0'],
        ['sprig', '#f0b93a'],
        ['sprig', '#f3a3a8'],
        ['daisy', '#fff8ea', '#f4b942'],
      ],
      front: [0, 2, 1],
      light: [
        light('#fff8ec', '#a9c6b4', '#fff6cf', 0.42, '#f3ecc4', 0.07),
        light('#a197d0', '#434c88', '#f6d6e6', 0.34, '#6a5f9c', 0.15),
      ],
      falling: { motion: 'petal', colors: ['#ffc4d2', '#ffe4ea', '#f79ab4'], count: 34 },
    },
    // 夏
    {
      sky: [
        ['#2286c8', '#55b4e0', '#a8dcea', '#eaf6e4'],
        ['#070f33', '#10306a', '#24708c', '#8fd0b0'],
      ],
      cloud: [
        ['#ffffff', '#a8cfe6'],
        ['#4f78a8', '#183863'],
      ],
      sun: ['#ffffff', '#e6fff2'],
      grass: [
        ['#a3cc5c', '#58a75e', '#26805e', '#0f5550'],
        ['#4f9a94', '#2c7480', '#164f66', '#092c44'],
      ],
      hill: ['#7dbecb', '#1c5478'],
      soil: [
        ['#74583f', '#42322a'],
        ['#2f3a4c', '#101d34'],
      ],
      field: [
        ['sun', '#fbbf24', '#ffe06a'],
        ['daisy', '#ffffff', '#f7bd34'],
        ['nemo', '#5a94ec', '#cfe4ff'],
        ['spike', '#8d78dc'],
        ['sprig', '#ffffff'],
        ['nemo', '#7f86f0', '#e2deff'],
      ],
      front: [0, 2, 1],
      light: [
        light('#fbfdff', '#94c0a4', '#ffffff', 0.42, '#cfeaf0', 0.06),
        light('#a3b4c8', '#2c6074', '#d4fff0', 0.32, '#24708c', 0.17),
      ],
      falling: { motion: 'fluff', colors: ['#ffffff'], count: 10 },
      nightSky: 'milkyway',
    },
    // 秋
    {
      sky: [
        ['#7795bd', '#d5a8ae', '#f9bf86', '#ffe7a8'],
        ['#1b1540', '#4c2a5e', '#9c4d62', '#f0a06a'],
      ],
      cloud: [
        ['#ffe6c0', '#d89aa0'],
        ['#a0608a', '#4a2d62'],
      ],
      sun: ['#fff2b8', '#ffd9a0'],
      grass: [
        ['#dfb760', '#b48a4c', '#80624e', '#4b3a48'],
        ['#a8786e', '#784e62', '#4e3354', '#261c3c'],
      ],
      hill: ['#d8a08c', '#5c3460'],
      soil: [
        ['#7a5442', '#472f2c'],
        ['#472e42', '#201630'],
      ],
      field: [
        ['cosmos', '#e8628c', '#ffc0cf'],
        ['cosmos', '#ffffff', '#ffdbe4'],
        ['susuki', '#fff0cc'],
        ['cosmos', '#b83262', '#f08aa6'],
        ['sprig', '#e87a3a'],
        ['susuki', '#f6dba8'],
      ],
      front: [0, 2, 0],
      light: [
        light('#ffe2c0', '#a87a66', '#fff0b4', 0.5, '#f9c78e', 0.12),
        light('#c08a9c', '#583660', '#ffc79a', 0.38, '#8a4562', 0.16),
      ],
      falling: { motion: 'petal', colors: ['#e8623a', '#f4a640', '#c9423a'], count: 34 },
    },
    // 冬
    {
      sky: [
        ['#8fb2d6', '#b9d0e6', '#dce6ee', '#fbf0e6'],
        ['#070c2b', '#152c62', '#3a62a0', '#a9cbea'],
      ],
      cloud: [
        ['#ffffff', '#bccde0'],
        ['#5c7ab4', '#223a72'],
      ],
      sun: ['#ffffff', '#eef6ff'],
      grass: [
        ['#eef4f8', '#bccfdb', '#7f9fb5', '#3f627d'],
        ['#b9d0f0', '#7d9ed0', '#456aa6', '#1f3a70'],
      ],
      hill: ['#c4d5e4', '#33528e'],
      soil: [
        ['#6d6263', '#403b45'],
        ['#333c60', '#141c40'],
      ],
      field: [
        ['snowd', '#ffffff', '#bfe0c0'],
        ['rose', '#fdeff2', '#e9a8bc'],
        ['sprig', '#d8455a'],
        ['sprig', '#ffffff'],
        ['nemo', '#dfeaff', '#ffffff'],
        ['susuki', '#ffffff'],
      ],
      front: [0, 2, 1],
      light: [
        light('#e8eef8', '#a6bacd', '#ffffff', 0.5, '#dce6ee', 0.16),
        light('#a3aee0', '#3c5698', '#eaf4ff', 0.36, '#3a62a0', 0.17),
      ],
      falling: { motion: 'snow', colors: ['#ffffff', '#e6f0ff'], count: 90 },
      nightSky: 'aurora',
      snowy: true,
    },
  ],
  kinds: [
    { type: 'poppy', color: '#f7a08a', tip: '#ffd8c2', radius: 28 },
    { type: 'cosmos', color: '#f58fae', tip: '#ffd3de', radius: 23 },
    { type: 'nemo', color: '#6f9cf0', tip: '#dcebff', radius: 19 },
    { type: 'butter', color: '#fbc22e', tip: '#ffe682', radius: 15 },
    { type: 'poppy', color: '#ee6a58', tip: '#ffb49c', radius: 25 },
    { type: 'daisy', color: '#fffaf0', tip: '#f5b83a', radius: 19 },
    { type: 'rose', color: '#fbd3dc', tip: '#d8668a', radius: 19 },
  ],
}
