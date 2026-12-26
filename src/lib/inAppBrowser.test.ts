import { expect, test } from 'vitest'
import { isInAppBrowser } from './inAppBrowser'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)'

test.each(['musical_ly_36.0.0 BytedanceWebview/d8a21c6', 'trill_360000 JsSdk/2.0', 'Instagram 350.0.0', 'Safari Line/14.0.0'])(
  'アプリの中のブラウザを見分ける: %s',
  (tail) => expect(isInAppBrowser(`${IPHONE} Mobile/15E148 ${tail}`)).toBe(true),
)

test.each([
  `${IPHONE} Version/18.0 Mobile/15E148 Safari/604.1`,
  'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36',
])('ふつうのブラウザには出さない: %s', (ua) => expect(isInAppBrowser(ua)).toBe(false))
