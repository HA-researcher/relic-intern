/** TikTok などのアプリの中で開かれたブラウザ。記録が Safari や Chrome と別々に保存される */
export const isInAppBrowser = (userAgent: string) =>
  /BytedanceWebview|musical_ly|TikTok|\btrill|Instagram|FBAN|FBAV|\bLine\//i.test(userAgent)
