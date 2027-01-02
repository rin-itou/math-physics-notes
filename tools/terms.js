// 列出並檢查名詞的依賴標記（格式見 js/graph.js 與 README）。
// 用法：node tools/terms.js [定義的 id ……]
// 標記寫錯、漏標、前後不一致、名稱重複或循環定義時會失敗。
const fs = require('fs'),
  path = require('path'),
  { chromium } = require('playwright');
const root = path.join(__dirname, '..'),
  only = process.argv.slice(2);

// 在頁面裡執行：找出定義的原文提到、但沒有標成依賴的名詞。
function check() {
  const DOC = {};
  for (const id in window.CHAPTERS) {
    DOC[id] = document.createElement('div');
    DOC[id].innerHTML = window.CHAPTERS[id].html;
  }
  const { nodes, warn, defs } = window.TERMS(DOC),
    byDef = Object.fromEntries(defs.map((d) => [d.el.id, d.terms])),
    words = nodes.filter((n) => n.name.length > 1).sort((a, b) => b.name.length - a.name.length);
  for (const { el, terms, skip } of defs) {
    const deps = terms.flatMap((t) => [...t.dep.keys()]),
      // 度規等都已經帶著它所在的流形，所以有別的依賴時不必再標光滑流形。
      implied = deps.length ? nodes.filter((n) => n.name === '光滑流形') : [],
      known = new Set([...terms, ...skip, ...deps, ...implied]),
      miss = (x) =>
        warn.push(`${el.id}：原文提到「${x}」，但沒有標記；不算依賴時標 data-dep="-${x}"`),
      copy = el.cloneNode(true);
    copy.querySelectorAll('b, [data-dep]').forEach((b) => b.replaceWith('\n'));
    for (const a of copy.querySelectorAll('a[href^="#"]')) {
      const to = byDef[a.getAttribute('href').slice(1)];
      if (!to) continue;
      // 一個定義有好幾個名詞時，看連結的文字是哪一個；看不出來時，標了其中一個就好。
      const text = a.textContent,
        hit = to.filter((t) => text.includes(t.plain)),
        best = hit.filter((t) => !hit.some((u) => u !== t && u.plain.includes(t.plain)));
      if (best.length) best.filter((t) => !known.has(t)).forEach((t) => miss(t.name));
      else if (!to.some((t) => known.has(t))) miss(to.map((t) => t.name).join('」或「'));
      a.replaceWith('\n');
    }
    // 式子裡的 𝔛(M) 是向量場的集合。
    const field = nodes.find((n) => n.name === '向量場');
    if (copy.textContent.includes('\\mathfrak X') && !known.has(field)) miss(field.name);
    // 沒有連結的名詞用文字找，長的優先。
    let rest = copy.textContent.replace(/\\\[[^]*?\\\]|\\\([^]*?\\\)/g, '');
    for (const n of words)
      if (rest.includes(n.name)) {
        rest = rest.split(n.name).join('\n');
        if (!known.has(n)) miss(n.name);
      }
  }
  const list = (n, k) =>
    [...n.dep]
      .filter(([, v]) => v.kind === k)
      .map(([x]) => x.name)
      .join('、') || '無';
  return {
    warn: [...new Set(warn)],
    rows: nodes
      .filter((n) => !n.base)
      .map((n) => ({
        def: n.def,
        text: `${n.name}${n.one ? '（唯一）' : ''}\n  + ${list(n, 'give')}\n  = ${list(n, 'the')}\n  ~ ${list(n, 'use')}`,
      })),
  };
}

(async () => {
  const browser = await chromium.launch(),
    page = await browser.newPage();
  page.on('pageerror', (e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
  const chapters = fs.readdirSync(path.join(root, 'chapters')).filter((f) => f.endsWith('.js'));
  for (const f of [...chapters.map((f) => 'chapters/' + f), 'js/graph.js'])
    await page.addScriptTag({ content: fs.readFileSync(path.join(root, f), 'utf8') });
  const { warn, rows } = await page.evaluate(check);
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
