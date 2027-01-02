// 列出每個名詞的依賴（+ 要先給定一個，= 用到特定的那一個，~ 只用到概念，* 經由定理），並檢查名稱重複、循環定義與寫錯的更正。
// 用法：node tools/terms.js [定義的 id ……]
const fs = require('fs'),
  path = require('path'),
  { chromium } = require('playwright');
const root = path.join(__dirname, '..'),
  only = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch(),
    page = await browser.newPage();
  page.on('pageerror', (e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
  for (const f of [
    ...fs
      .readdirSync(path.join(root, 'chapters'))
      .filter((f) => f.endsWith('.js'))
      .map((f) => 'chapters/' + f),
    'js/symbols.js',
    'js/graph.js',
  ])
    await page.addScriptTag({ content: fs.readFileSync(path.join(root, f), 'utf8') });
  const { warn, rows } = await page.evaluate(() => {
    const DOC = {};
    for (const id in window.CHAPTERS) {
      DOC[id] = document.createElement('div');
      DOC[id].innerHTML = window.CHAPTERS[id].html;
    }
    const g = window.TERMS(DOC, window.SYMBOLS),
      list = (n, k) =>
        [...n.dep]
          .filter(([, v]) => v.kind === k)
          .map(([x, v]) => x.name + (v.ref ? '*' : ''))
          .join('、') || '無';
    return {
      warn: g.warn,
      rows: g.nodes
        .filter((n) => !n.base)
        .map((n) => ({
          def: n.def,
          text: `${n.name}${n.one ? '（只有一個）' : ''}\n  + ${list(n, 'give')}\n  = ${list(n, 'the')}\n  ~ ${list(n, 'use')}`,
        })),
    };
  });
  let last;
  for (const r of rows) {
    if (only.length && !only.includes(r.def)) continue;
    if (r.def !== last) console.log('\n# ' + r.def);
    last = r.def;
    console.log(r.text);
  }
  for (const w of warn) console.error('錯誤：' + w);
  if (warn.length) process.exitCode = 1;
  else console.log(`\n${rows.length} 個名詞，沒有錯誤`);
  await browser.close();
})();
