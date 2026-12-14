/**
 * Table-of-contents parsing.
 *
 * The agent finds a book's contents page and hands the URL to the download tool;
 * this module turns that page into an ordered chapter list. It exists because the
 * same three mistakes kept happening by hand: chapter numbers written with 零
 * ("第一百零一章") being dropped, newest-first lists staying reversed, and a
 * chapter's pages being mistaken for more chapters.
 */

/** One Chinese numeral, including the forms used in chapter numbers. */
const DIGITS = {
  零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 兩: 2, 三: 3, 四: 4, 五: 5,
  六: 6, 七: 7, 八: 8, 九: 9,
}
const UNITS = { 十: 10, 百: 100, 千: 1000, 万: 10000, 萬: 10000 }

/**
 * Convert a Chinese numeral such as 一百零一 / 十二 / 200 into an integer.
 * @returns {number|null} null when the text is not a numeral
 */
export function chineseNumber(text) {
  const source = String(text).trim()
  if (source === '') return null
  if (/^\d+$/.test(source)) return Number(source)
  let total = 0
  let section = 0
  let digit = 0
  let seen = false
  for (const char of source) {
    if (char in DIGITS) {
      digit = DIGITS[char]
      seen = true
      continue
    }
    if (char in UNITS) {
      const unit = UNITS[char]
      if (unit === 10000) {
        total = (total + section + digit) * unit
        section = 0
        digit = 0
      } else {
        section += (digit === 0 ? 1 : digit) * unit
        digit = 0
      }
      seen = true
      continue
    }
    return null
  }
  if (!seen) return null
  return total + section + digit
}

/** The chapter number a heading announces, or null. */
export function chapterNumber(title) {
  const match = /第\s*([0-9零〇一二三四五六七八九十百千万两兩]{1,12})\s*[章回节節]/.exec(String(title))
  if (match === null) return null
  return chineseNumber(match[1])
}

/** Navigation chrome that sits next to real chapter links. */
const NOISE = /^(上一[章页頁]|下一[章页頁]|上一章|下一章|目录|目錄|返回|首页|首頁|加入书签|投推荐票|查看全部)$/

const HEADING = /^(第\s*[0-9零〇一二三四五六七八九十百千万两兩]{1,12}\s*[章回节節]|序章|序言|楔子|前言|引子|尾声|後記|后记|番外|Chapter\s*\d{1,4})/

const clean = (value) => String(value ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()

/**
 * Parse a contents page into an ordered chapter list.
 *
 * @param {string} html - the contents page
 * @param {string} pageUrl - its URL, used to resolve and to filter foreign links
 * @returns {{ title: string, url: string }[]}
 */
export function parseToc(html, pageUrl) {
  const source = String(html ?? '')
  let origin = ''
  try {
    origin = new URL(pageUrl).origin
  } catch {
    origin = ''
  }

  const seenUrl = new Set()
  const entries = []
  const anchor = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi
  let match
  while ((match = anchor.exec(source)) !== null) {
    const attrs = match[1]
    const href = (/href\s*=\s*"([^"]+)"/i.exec(attrs) ?? /href\s*=\s*'([^']+)'/i.exec(attrs))?.[1]
    if (href === undefined) continue
    if (/^(javascript:|#|mailto:)/i.test(href)) continue

    let url
    try {
      url = new URL(href, pageUrl).href
    } catch {
      continue
    }
    if (origin !== '' && new URL(url).origin !== origin) continue

    const titleAttr = (/title\s*=\s*"([^"]*)"/i.exec(attrs) ?? [])[1]
    const text = clean(match[2])
    const candidates = [text, clean(titleAttr)]
    const title = candidates.find((value) => value !== '' && HEADING.test(value)) ?? ''
    if (title === '') continue
    if (NOISE.test(title)) continue
    if (seenUrl.has(url)) continue
    seenUrl.add(url)
    entries.push({ title, url })
  }

  // Newest-first contents pages are common; order by the announced number when
  // the list carries them, otherwise leave the document order alone.
  const numbered = entries.map((entry) => chapterNumber(entry.title))
  const known = numbered.filter((value) => value !== null)
  if (known.length >= Math.max(3, Math.floor(entries.length / 2))) {
    const sorted = entries
      .map((entry, index) => ({ entry, number: numbered[index], index }))
      .sort((left, right) => {
        const a = left.number ?? Number.MAX_SAFE_INTEGER
        const b = right.number ?? Number.MAX_SAFE_INTEGER
        return a === b ? left.index - right.index : a - b
      })
    return sorted.map((row) => row.entry)
  }
  return entries
}
