/** Contents parsing: chapter numbers with 零, newest-first lists, navigation noise. */
import assert from 'node:assert/strict'
import { chineseNumber, chapterNumber, parseToc } from '../lib/toc.js'

const results = []
const test = (name, fn) => {
  try {
    fn()
    results.push({ name, ok: true })
  } catch (error) {
    results.push({ name, ok: false, error: error instanceof Error ? error.message : String(error) })
  }
}

test('chineseNumber reads the forms used in chapter numbers', () => {
  assert.equal(chineseNumber('一百零一'), 101)
  assert.equal(chineseNumber('十二'), 12)
  assert.equal(chineseNumber('两百'), 200)
  assert.equal(chineseNumber('一千六百五十四'), 1654)
  assert.equal(chineseNumber('200'), 200)
  assert.equal(chineseNumber('楔子'), null)
})

test('chapterNumber accepts 零 and arabic forms', () => {
  assert.equal(chapterNumber('第一百零一章 大旱'), 101)
  assert.equal(chapterNumber('第784章庆须'), 784)
  assert.equal(chapterNumber('番外 一'), null)
})

const page = (items) => `<html><body><div class="list">${items.join('')}</div></body></html>`
const link = (href, text) => `<a href="${href}">${text}</a>`

test('parseToc sorts a newest-first list and drops navigation', () => {
  const html = page([
    link('/book/1/900.html', '第700章 甲'),
    link('/book/1/899.html', '第七百零九章 乙'),
    link('/book/1/898.html', '第699章 丙'),
    link('/book/1/900.html', '下一章'),
    link('/book/1/0.html', '目录'),
    link('https://other.example.com/book/1/1.html', '第1章 别站'),
  ])
  const list = parseToc(html, 'https://www.example.com/book/1/')
  assert.equal(list.length, 3, JSON.stringify(list.map((x) => x.title)))
  assert.deepEqual(list.map((x) => chapterNumber(x.title)), [699, 700, 709])
  assert.ok(!list.some((x) => x.title.includes('目录') || x.title.includes('下一章')))
})

test('parseToc keeps document order when the list has no numbers', () => {
  const html = page([
    link('/book/1/a.html', '楔子'),
    link('/book/1/b.html', '番外 一'),
  ])
  const list = parseToc(html, 'https://www.example.com/book/1/')
  assert.deepEqual(list.map((x) => x.title), ['楔子', '番外 一'])
})

test('parseToc deduplicates the same chapter linked twice', () => {
  const html = page([
    link('/book/1/1.html', '第一章 起'),
    link('/book/1/1.html', '第一章 起'),
  ])
  assert.equal(parseToc(html, 'https://www.example.com/book/1/').length, 1)
})

const failed = results.filter((row) => !row.ok)
for (const row of results) console.log(`${row.ok ? 'PASS' : 'FAIL'}  ${row.name}${row.ok ? '' : `\n      ${row.error}`}`)
console.log(`\n${results.length - failed.length}/${results.length} passed`)
if (failed.length > 0) process.exitCode = 1
