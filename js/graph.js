// 名詞的依賴關係：直接從定義的原文算出，沒有另外維護的資料。
// 節點：每個 .def 裡的粗體名詞（標題除外）。名稱取 <b data-term="…"> 或粗體文字。
// 依賴分三種：
//   give  X 有很多個，要先給定其中一個，名詞才有所指（「設 g 為度規」→ g 的列維-奇維塔聯絡）
//   the   X 只有一個，或已由給定的東西決定，沒得選；用到的是那一個 X 本身（愛因斯坦場方程式 → 能量動量張量）
//   use   只用到 X 這個概念（「定義為……的張量場」；或名詞本身就是某種 X，例如勞侖茲度規是一種度規）
// 名詞在前提給定後是否只有一個，記在 one；指向它的依賴一律是 the。判斷不對時加 data-one="名詞、-名詞"。
// 判斷不對時，在 .def 加 data-dep="名詞：+給定的名詞、~用到的名詞、-不算依賴的名詞；名詞：……"。
window.TERMS = (DOC, Y) => {
  const nodes = [],
    byDef = {},
    warn = [];
  // 沒有在筆記中定義的名詞。光滑流形、曲線等是數學的背景；物體、時鐘等是物理的未定義名詞。
  const BASE = [
    ['光滑流形', /光滑流形/],
    ['子流形', /子流形/],
    ['光滑曲線', /光滑曲線|曲線/],
    ['向量場', /向量場/],
    ['座標卡', /座標卡/],
    ['物體', /物體/],
    ['物質', /物質/],
    ['時鐘', /時鐘/],
    ['星體', /星體/],
  ];
  for (const [name] of BASE)
    nodes.push({
      id: 'base:' + name,
      name,
      plain: name,
      base: true,
      note: /物|時鐘|星/.test(name) ? 'gr' : 'dg',
      dep: new Map(),
    });
  const clean = (s) => s.replace(/[\u0001]\d+\u0002|[\u0003-\u0005]/g, '');
  const defs = [];
  for (const note in DOC)
    for (const el of DOC[note].querySelectorAll('.def[id]')) {
      const bs = [...el.querySelectorAll('b')],
        title = bs[0].textContent.replace(/^[^（]*（|）$/g, ''),
        d = { el, note, title, terms: [] };
      bs.slice(1).forEach((b, i) => {
        const name = b.dataset.term || b.textContent;
        let t = d.terms.find((x) => x.name === name);
        if (!t) {
          t = {
            id: el.id + (d.terms.length ? ':' + d.terms.length : ''),
            name,
            plain: b.textContent,
            def: el.id,
            note,
            el,
            at: [],
            dep: new Map(),
          };
          d.terms.push(t);
          nodes.push(t);
        }
        t.at.push(i + 1);
        const en = /^（([A-Za-z][^）]*)）/.exec(b.nextSibling?.data || '');
        if (en) t.en = en[1].replace(/\\\(|\\\)/g, '');
      });
      byDef[el.id] = d.terms;
      defs.push(d);
    }
  const seen = {};
  for (const n of nodes) {
    if (seen[n.name])
      warn.push(`名稱重複：${n.name}（${seen[n.name].id}、${n.id}），請加 data-term`);
    else seen[n.name] = n;
  }
  // 沒有連結的名詞用文字比對，長的優先；一個字的只認連結。
  const words = [];
  for (const n of nodes) if (!n.base) if (n.name.length > 1) words.push([n.name, n]);
  words.sort((a, b) => b[0].length - a[0].length);
  // 一段文字裡提到的名詞：[名詞, 開始, 結束]
  function mentions(s, links, self) {
    const o = [],
      mask = [...s];
    for (const m of s.matchAll(/\u0001(\d+)\u0002([^\u0003]*)\u0003/g)) {
      const h = links[m[1]].slice(1),
        txt = clean(m[2]),
        ts = byDef[h];
      if (ts) {
        let hit = ts.filter((t) => txt.includes(t.plain) || txt.includes(t.name));
        hit = hit.filter(
          (t) =>
            !hit.some(
              (u) =>
                u !== t &&
                u.plain.length > t.plain.length &&
                u.plain.includes(t.plain) &&
                txt.split(u.plain).join('').indexOf(t.plain) < 0,
            ),
        );
        for (const t of hit.length
          ? hit
          : /\{#/.test(txt)
            ? /如\s*$/.test(s.slice(0, m.index))
              ? ts.filter((t) => t.el.querySelector('b').textContent.includes(t.plain)).slice(0, 1)
              : []
            : ts.slice(0, 1))
          o.push([t, m.index, m.index + m[0].length]);
      } else if (h) o.push([{ ref: h }, m.index, m.index + m[0].length]);
      if (ts) for (let i = m.index; i < m.index + m[0].length; i++) mask[i] = '\u0000';
    }
    let r = mask.join('');
    for (const [w, t] of words)
      for (let i = r.indexOf(w); i >= 0; i = r.indexOf(w, i + 1)) {
        o.push([t, i, i + w.length]);
        r = r.slice(0, i) + '\u0000'.repeat(w.length) + r.slice(i + w.length);
      }
    for (const [name, re] of BASE) {
      const g = new RegExp(re, 'g');
      for (const m of r.matchAll(g)) {
        if (name === '光滑曲線' && /[時光空]$/.test(r.slice(0, m.index))) continue;
        o.push([seen[name], m.index, m.index + m[0].length]);
      }
    }
    return o.filter((x) => x[0] !== self).sort((a, b) => a[1] - b[1]);
  }
  // 句子：以句號與段落分開，括號內不分；清單的每一項只看得到清單之前的句子。
  function sentences(el) {
    const { out, math, links } = Y.flat(el),
      o = [];
    let cur = '',
      d = 0,
      b = 0;
    const push = () => {
      if (cur.trim()) o.push({ s: cur.trim() });
      cur = '';
    };
    for (const ch of out) {
      if (/[（「]/.test(ch)) d++;
      if (/[）」]/.test(ch)) d--;
      if (ch === '\n') {
        d = 0;
        push();
        continue;
      }
      cur += ch;
      if (ch === '。' && !d) push();
    }
    push();
    for (const x of o) {
      x.bold = [...x.s].filter((c) => c === '\u0004').map(() => b++);
      x.syms = new Set();
      x.math = [...x.s.matchAll(/\u0006(\d+)\u0007/g)].map((m) => math[m[1]].tex);
      for (const t of x.math) syms(t).forEach((k) => x.syms.add(k));
    }
    return { list: o, links, math };
  }
  const syms = (t) => {
    const o = new Set();
    Y.walk(t, (x) => {
      if (
        /^(?:[A-Za-z]|\\)/.test(x.nuc) &&
        !/\\mathbb|^\\(?:partial|boldsymbol\{\\partial|mathfrak|mathrm)|^[i-l]$|^\\(?:mu|nu)$/.test(
          x.nuc,
        )
      )
        o.add(
          x.nuc.replace(/^\\boldsymbol\{(\\gamma)\}$/, '$1') +
            (x.sub && !/^(?:[i-l]|\\[a-z]+|[pq]|[\d ]+|.*[ij\\].*)$/.test(x.sub)
              ? '_' + x.sub
              : ''),
        );
      return null;
    });
    return o;
  };
  // 定義以外的段落（定理、命題）提到的名詞，用於「定理 4.6 的聯絡稱為……」。
  const refs = {};
  function inside(h) {
    if (refs[h]) return refs[h];
    let el;
    for (const n in DOC) el ??= DOC[n].querySelector('#' + CSS.escape(h));
    const box = el?.closest('.thm');
    if (!box) return (refs[h] = []);
    const { out, links } = Y.flat(box),
      body = out
        .replace(/\u0004[^\u0005]*\u0005/, '')
        .split(/(?<=。)|\n/)
        .filter((x) => !/^\s*設/.test(x))
        .join('\n');
    return (refs[h] = [
      ...new Set(
        mentions(body, links)
          .map((m) => m[0])
          .filter((t) => !t.ref),
      ),
    ]);
  }
  for (const d of defs) {
    const { list, links, math } = sentences(d.el);
    if (list[0])
      list[0].s = list[0].s.replace(/^\s*\u0004[^\u0005]*\u0005/, (m) => ' '.repeat(m.length));
    const bound = {}; // 在這個定義裡命名的符號，例如「S 稱為純量曲率」
    const own = (m, x) =>
      x.s.slice(0, m[1]).lastIndexOf('\u0004') > x.s.slice(0, m[1]).lastIndexOf('\u0005'); // 名詞自己的粗體，不算提到
    let prev;
    for (const t of d.terms) {
      const add = (x, kind, why) => {
        if (x === t) return;
        const o = t.dep.get(x);
        if (!o || (o.kind === 'use' && kind === 'give')) t.dep.set(x, { kind, why });
      };
      for (const at of t.at) {
        const i = list.findIndex((x) => x.bold.includes(at)),
          main = list[i];
        if (!main) continue;
        // 一句定義好幾個名詞時，只看這個名詞自己的那一段。
        const bs = [...main.s.matchAll(/\u0004/g)].map((m) => m.index),
          own1 = main.bold.filter((b) => b),
          k = own1.indexOf(at),
          cut = (n) => Math.max(...['，', '；', '。'].map((c) => main.s.lastIndexOf(c, bs[n]))) + 1;
        let from = k ? cut(k) : 0;
        const to = k + 1 < bs.length ? cut(k + 1) : main.s.length,
          pos = bs[k];
        if (to <= from || (k && cut(k) <= bs[k - 1])) from = 0;
        const seg = main.s.slice(from, Math.max(to, pos + 1)),
          symsIn = (q) => {
            const o = new Set();
            for (const m of q.matchAll(/\u0006(\d+)\u0007/g))
              syms(math[m[1]].tex).forEach((x) => o.add(x));
            return o;
          };
        if (!/\u0006/.test(seg) || /^(?:它|其)/.test(clean(seg).trim())) from = 0;
        // 名詞用來描述的對象（「g 稱為勞侖茲度規」「稱 ∇ 無撓」）：名詞是它的一種，不是要另外給定它。
        const head = main.s.slice(from, pos).replace(/\u0001\d+\u0002|\u0003/g, ''),
          sub =
            /稱\s*\u0006(\d+)\u0007\s*(?:為|滿足|沿\s*\u0006\d+\u0007|與\s*\u0006\d+\u0007)?\s*$/.exec(
              head,
            ) || /\u0006(\d+)\u0007\s*稱為(?:它的|其)?\s*$/.exec(head);
        // 前提給定後是否只有一個：「g 的 X」「觀察者量得的 X」，以及寫明的方程式。
        if (/方程式$/.test(t.name) || (!sub && /(?<![上中])的\s*$/.test(head))) t.one = true;
        let subject = sub ? symsIn(sub[0]) : new Set();
        if (sub && /與\s*\u0006\d+\u0007\s*$/.test(head)) subject = syms(math[sub[1]].tex);
        if (!sub && k && /^[^\u0005]*時稱為|則稱\s*$/.test(head) && prev) subject = prev;
        prev = subject;
        const after = /^[^\u0005]*\u0005(?:（[^）]*）)?\s*\u0006(\d+)\u0007/.exec(
          main.s.slice(pos),
        );
        const intro = new Set(list.slice(0, i).flatMap((x) => [...x.syms]));
        for (const q of [
          ...subject,
          ...(after ? syms(math[after[1]].tex.split(/=|\\in(?![a-z])|:/)[0]) : []),
        ])
          if (!intro.has(q)) bound[q] ??= t;
        // 由符號往回找：用到的符號在哪一句引入，那一句就是名詞的前提。
        const need = new Set([i]),
          queue = [...symsIn(main.s.slice(from, Math.max(to, pos + 1)))],
          done = new Set();
        while (queue.length) {
          const q = queue.pop();
          if (done.has(q)) continue;
          done.add(q);
          if (bound[q]) {
            if (bound[q] !== t)
              add(bound[q], new RegExp('\u0007\\s*的\\s*$').test(head) ? 'give' : 'use', main);
            continue;
          }
          const j = list.findIndex((x, n) => n < i && x.syms.has(q));
          if (j >= 0 && !need.has(j)) {
            need.add(j);
            queue.push(...list[j].syms);
          }
        }
        // 「方程式稱為 A，T 稱為它的 B」：B 屬於 A。「A 為 a 的 B 定義為……」：A 是 B 的參數。
        if (/稱為它的\s*$/.test(head)) {
          const o = d.terms.find(
            (x) =>
              x.at.some((n) => main.bold.includes(n)) ||
              (own1.length === 1 && x !== t && list[i - 1]?.bold.some((n) => x.at.includes(n))),
          );
          if (o) add(o, 'give', main);
        }
        const par =
          /^\u0004[^\u0005]*\u0005(?:（[^）]*）)?\s*為\s*\u0006\d+\u0007\s*的\s*\u0004/.test(
            main.s.slice(pos),
          ) && d.terms.find((x) => x.at.includes(own1[k + 1]));
        if (par) add(par, 'give', main);
        for (const j of [...need].sort((a, b) => a - b)) {
          const x = list[j],
            ms = mentions(x.s, links, t);
          for (const m of ms) {
            const [y, a, b] = m;
            if ((j === i && (a < from || a >= Math.max(to, pos + 1))) || own(m, x)) continue;
            const pre = x.s.slice(0, a),
              post = x.s.slice(b),
              clause = clean(
                pre.slice(
                  Math.max(pre.lastIndexOf('，'), pre.lastIndexOf('。'), pre.lastIndexOf('；')) + 1,
                ),
              );
            if (y.ref) {
              if (/見\s*$/.test(pre) || (j !== i && !/如\s*$/.test(pre))) continue;
              for (const z of inside(y.ref))
                if (z !== t && !z.base && !d.terms.includes(z) && !t.dep.has(z))
                  t.dep.set(z, { kind: 'use', why: x, ref: y.ref });
              continue;
            }
            if (
              (y.plain === '分量' && /^矩陣/.test(post)) ||
              d.terms.indexOf(y) > d.terms.indexOf(t)
            )
              continue;
            // 前提中的「設 X 為 <名詞>」是給定；「X 為其 <名詞>」「X 為 g 的 <名詞>」由別的東西決定，只是用到概念。
            const setup = /^\s*(?:設|令)/.test(clean(x.s)) && !(j === i && a > pos);
            const named =
              /(?:^|設|令|、)\s*(?:\u0006\d+\u0007\s*(?:與|、)?\s*)+(?:分別)?為[^\u0006]*(?:\u0006\d+\u0007[^\u0006]*)*$/.test(
                clause,
              ) || /設[^為]*$/.test(clause);
            const derived =
                /(?:其|\u0007\s*的|\u0003\s*的|給出)\s*(?:\u0001\d+\u0002)?$/.test(pre) &&
                !/為\s*\u0006\d+\u0007(?:、\u0006\d+\u0007)*\s*的\s*(?:\u0001\d+\u0002)?$/.test(
                  pre,
                ),
              like = setup && /如\s*$/.test(pre) && /\{##?\}/.test(x.s.slice(a, b));
            const last = /^\s*(?:\u0003)?\s*(?:$|[，。、]|\u0006|中|上|通過|的|在)/.test(post);
            const lhs = /\u0006(\d+)\u0007/.exec(clause),
              isSub = lhs && [...syms(math[lhs[1]].tex)].some((q) => subject.has(q));
            const before =
              j === i &&
              b <= pos &&
              /^\s*(?:\u0006\d+\u0007\s*)?的\s*$/.test(clean(x.s.slice(b, pos))) &&
              !isSub;
            const first =
                setup && /^\s*設?\s*$/.test(clause) && !/^\s*(?:\u0006|為)/.test(clean(post)),
              chosen = setup && /取定一個\s*(?:\u0001\d+\u0002)?$/.test(pre);
            add(
              y,
              (first && !isSub) ||
                chosen ||
                like ||
                (y.name === '觀察者' &&
                  j === i &&
                  b <= pos &&
                  /^\s*(?:在|量得)/.test(clean(post))) ||
                (setup && named && !derived && last && !isSub) ||
                before
                ? 'give'
                : 'use',
              x,
            );
          }
        }
      }
    }
    // 度規等都已經帶著它所在的流形，只有沒有別的前提時才列出。
    const mfd = seen['光滑流形'];
    for (const t of d.terms)
      if (
        (t.dep.size > 1 &&
          t.dep.get(mfd)?.kind !== 'use' &&
          [...t.dep].some(([x, v]) => v.kind === 'give' && x !== mfd)) ||
        ([...t.dep].some(([x]) => x !== mfd) &&
          t.dep.get(mfd)?.kind === 'use' &&
          !/光滑流形/.test(
            clean(t.dep.get(mfd).why.s)
              .split('稱為')[0]
              .replace(/^設[^，]*，/, '')
              .split('定義為')[1] || '',
          ))
      )
        t.dep.delete(mfd);
    // 手動更正
    for (const part of (d.el.dataset.dep || '').split('；').filter(Boolean)) {
      const [n, l] = part.split('：'),
        ts = n === '*' ? d.terms : d.terms.filter((t) => t.name === n);
      if (!ts.length || !l) {
        warn.push(`data-dep 找不到名詞：${d.el.id} ${part}`);
        continue;
      }
      for (const w of l.split('、')) {
        const y = seen[w.slice(1)];
        if (!y || !/[-+~]/.test(w[0])) {
          warn.push(`data-dep 看不懂：${d.el.id} ${w}`);
          continue;
        }
        for (const t of ts)
          if (t !== y) {
            if (w[0] === '-') {
              if (!t.dep.has(y)) warn.push(`data-dep 多餘：${d.el.id} ${t.name} ${w}`);
              t.dep.delete(y);
            } else t.dep.set(y, { kind: w[0] === '+' ? 'give' : 'use', fixed: true });
          }
      }
    }
  }
  for (const d of defs)
    for (const w of (d.el.dataset.one || '').split('、').filter(Boolean)) {
      const no = w[0] === '-',
        t = d.terms.find((x) => x.name === (no ? w.slice(1) : w));
      if (!t || !!t.one === !no) warn.push(`data-one 找不到名詞或多餘：${d.el.id} ${w}`);
      else t.one = !no;
    }
  // X 只有一個時沒得選，用到的就是那一個 X 本身。
  for (const n of nodes) for (const [x, v] of n.dep) if (x.one) n.dep.set(x, { ...v, kind: 'the' });
  // 循環：名詞直接或間接用到自己，代表定義或判斷有錯。
  const state = new Map(),
    walk = (n, path) => {
      if (state.get(n) === 2) return;
      if (state.get(n) === 1) {
        warn.push(
          '循環定義：' + [...path.slice(path.indexOf(n)), n].map((x) => x.name).join(' ← '),
        );
        return;
      }
      state.set(n, 1);
      for (const [x] of n.dep) walk(x, [...path, n]);
      state.set(n, 2);
    };
  for (const n of nodes) walk(n, []);
  return { nodes, warn, byDef };
};

// 名詞關係頁：#terms 是全圖，#terms/<名詞> 選定一個名詞。箭頭由前提指向用到它的名詞。
window.TERMS_PAGE = (root, { DOC, Y, tex, num, note }) => {
  const { nodes, warn } = window.TERMS(DOC, Y),
    name = Object.fromEntries(nodes.map((n) => [n.name, n]));
  for (const w of warn) console.error(w);
  for (const n of nodes) n.out = new Map();
  for (const n of nodes) for (const [x, v] of n.dep) x.out.set(n, v);
  const KINDS = [
    [
      'give',
      '要先給定一個',
      '有很多個可選，例如先給定一個度規，才有它的列維-奇維塔聯絡',
      '給定它才能定義',
    ],
    [
      'the',
      '用到特定的那一個',
      '只有一個，沒得選，例如能量動量張量是愛因斯坦場方程式裡的 T',
      '用到它本身',
    ],
    ['use', '只用到概念', '例如定義張量場時，用到張量的概念', '用到它的概念'],
  ];
  const S = { mode: 'all', note: 'all', give: true, the: true, use: true, brief: true, fit: false },
    esc = (s) =>
      s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const url = (n) => '#terms/' + encodeURIComponent(n.name),
    used = nodes.filter((n) => !n.base || n.out.size);
  const count = nodes.filter((n) => !n.base).length;
  root.innerHTML = `<h1>名詞的依賴關係</h1>
<p>收錄筆記中定義的 ${count} 個名詞，箭頭由前提指向需要它的名詞。</p>
<form class="find" role="search"><label for="term-find">名詞</label><input id="term-find" list="term-list" autocomplete="off" spellcheck="false"><datalist id="term-list">${used.map((n) => `<option value="${esc(n.name)}">${n.en || ''}</option>`).join('')}</datalist></form>
<div class="kinds">${KINDS.map(([k, t, eg]) => `<label><input type="checkbox" data-kind="${k}" checked><svg viewBox="0 0 44 12" aria-hidden="true"><path class="e ${k}" d="M1 6H34"/><path class="h ${k}" d="M34 1.5 43 6 34 10.5z"/></svg><span><b>${t}</b>　${eg}</span></label>`).join('\n')}
<label><input type="checkbox" data-kind="brief" checked><span><b>省略可以推得的箭頭</b>　已經能沿其他箭頭走到時不畫，選到名詞才顯示</span></label></div>
<div class="seg" role="group" aria-label="範圍"></div><div class="map" tabindex="0" role="group" aria-label="關係圖"></div><p class="key"><small>底色深的是微分幾何的名詞，只有外框的是廣義相對論的名詞，虛線外框的是筆記中沒有定義、直接使用的名詞。兩端是圓的表示前提給定後只有一個，方的表示有很多個。<span class="lonely"></span></small></p><div class="term" aria-live="polite"></div>`;
  const map = root.querySelector('.map'),
    seg = root.querySelector('.seg'),
    info = root.querySelector('.term'),
    find = root.querySelector('#term-find'),
    lonely = root.querySelector('.lonely');
  let cur = null;
  const shown = (v) => S[v.kind],
    deps = (n) => [...n.dep].filter(([, v]) => shown(v)),
    outs = (n) => [...n.out].filter(([, v]) => shown(v));
  const closure = (n) => {
    const o = new Set([n]);
    for (const x of o) for (const [y] of deps(x)) o.add(y);
    return o;
  };
  function pick() {
    if (cur && S.mode === 'near')
      return {
        set: new Set([cur, ...deps(cur).map((x) => x[0]), ...outs(cur).map((x) => x[0])]),
        star: true,
      };
    if (cur && S.mode === 'up') return { set: closure(cur) };
    let set = new Set(used);
    if (S.note !== 'all') set = new Set(used.filter((n) => n.note === S.note));
    // 目前顯示的箭頭都沒有連到的名詞不畫，只寫出數目。
    const linked = new Set(edges(set).flatMap(([a, b]) => [a, b]));
    return { set: linked, alone: set.size - linked.size };
  }
  const width = (n) => [...n.name].reduce((s, c) => s + (c.charCodeAt(0) < 256 ? 8 : 14), 0) + 18;
  const edges = (set) => {
    const E = [];
    for (const n of set) for (const [x, v] of deps(n)) if (set.has(x)) E.push([x, n, v.kind]);
    return E;
  };
  // 可以推得的箭頭：已經有別的路徑從 a 走到 b，而且推得出同一種依賴。
  // the 要整條都是 the；give 要第一段是 give，之後沒有 use（給定 a 之後，後面的都由它決定或繼續給定）。
  function implied(E) {
    const next = new Map();
    for (const e of E) next.set(e[0], [...(next.get(e[0]) || []), e]);
    return new Set(
      E.filter(([a, b, k]) => {
        const seen = new Set([a]);
        for (const x of seen)
          for (const [, y, kind] of next.get(x) || []) {
            if (x === a && y === b) continue;
            if (k === 'the' && kind !== 'the') continue;
            if (k === 'give' && (kind === 'use' || (x === a && kind !== 'give'))) continue;
            if (y === b) return true;
            seen.add(y);
          }
        return false;
      }),
    );
  }
  const curve = (p, q) => {
    const x1 = p.x + p.w,
      x2 = q.x - 8,
      d = Math.max(24, Math.abs(x2 - x1) / 2),
      f = (v) => v.toFixed(1);
    return {
      line: `M${f(x1)} ${f(p.y)}C${f(x1 + d)} ${f(p.y)} ${f(x2 - d)} ${f(q.y)} ${f(x2)} ${f(q.y)}`,
      head: `M${f(x2)} ${f(q.y - 4)}l8 4-8 4z`,
    };
  };
  // 排圖用 Graphviz 的 dot：先分層，讓箭頭的總長度最小，再減少交叉，最後讓線繞過名詞。
  // 第一次需要時才載入；載入失敗就改用下面的 layout。
  let engine = null;
  const loadEngine = () =>
    (engine ??= new Promise((ok, fail) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@viz-js/viz@3.32.0/dist/viz-global.js';
      s.onload = () => window.Viz.instance().then(ok, fail);
      s.onerror = fail;
      document.head.append(s);
    }));
  const cache = new Map();
  function dot(viz, set) {
    const all = edges(set),
      skip = S.brief ? implied(all) : new Set(),
      E = all.filter((e) => !skip.has(e)),
      list = [...set],
      id = new Map(list.map((n, i) => [n, 'n' + i]));
    const res = viz.renderJSON(
      {
        directed: true,
        graphAttributes: {
          rankdir: 'LR',
          nodesep: 0.09,
          ranksep: 0.6,
          mclimit: 8,
          searchsize: 200,
        },
        nodeAttributes: { shape: 'box', fixedsize: true, height: 24 / 72, label: '' },
        edgeAttributes: { arrowsize: 0.8 },
        nodes: list.map((n) => ({ name: id.get(n), attributes: { width: width(n) / 72 } })),
        edges: E.map(([a, b], i) => ({
          tail: id.get(a),
          head: id.get(b),
          attributes: { class: 'e' + i },
        })),
      },
      { engine: 'dot' },
    );
    const [, , W, T] = res.bb.split(',').map(Number),
      M = 8,
      pos = new Map(),
      at = (t) => t.split(',').map((v, i) => (i ? T - v : +v) + M),
      f = (q) => q.map((v) => v.toFixed(1)).join(' ');
    for (const o of res.objects) {
      const n = list[+o.name.slice(1)],
        [x, y] = at(o.pos);
      pos.set(n, { x: x - width(n) / 2, y, w: width(n) });
    }
    const path = [];
    for (const e of res.edges || []) {
      const parts = e.pos.split(' ').filter(Boolean),
        tip = at(parts.find((t) => t[0] === 'e').slice(2)),
        pts = parts.filter((t) => !/^[es]/.test(t)).map(at),
        [x, y] = pts.at(-1),
        k = 4 / (Math.hypot(tip[0] - x, tip[1] - y) || 1),
        dx = (tip[1] - y) * k,
        dy = (x - tip[0]) * k;
      path[+e.class.slice(1)] = {
        line: `M${f(pts[0])}C${pts.slice(1).map(f).join(' ')}`,
        head: `M${f([x + dx, y + dy])}L${f(tip)}L${f([x - dx, y - dy])}z`,
      };
    }
    // 省略的箭頭平常不畫，選到它連接的名詞時才出現。
    const extra = [...skip];
    return {
      E: [...E, ...extra],
      skipped: extra.length,
      pos,
      path: [...path, ...extra.map(([a, b]) => curve(pos.get(a), pos.get(b)))],
      W: Math.ceil(W + 2 * M),
      T: Math.ceil(T + 2 * M),
    };
  }
  // 分層：每個名詞排在它所有前提的右邊，再反覆依相鄰名詞的平均位置排序，減少交叉。
  function layout(set, star) {
    const E = [];
    for (const n of set)
      for (const [x, v] of deps(n))
        if (set.has(x) && (!star || x === cur || n === cur)) E.push([x, n, v.kind]);
    const inn = new Map([...set].map((n) => [n, []])),
      out = new Map([...set].map((n) => [n, []]));
    for (const [a, b] of E) {
      inn.get(b).push(a);
      out.get(a).push(b);
    }
    const rank = new Map(),
      busy = new Set(),
      go = (n) => {
        if (rank.has(n)) return rank.get(n);
        if (busy.has(n)) return 0;
        busy.add(n);
        const r = Math.max(-1, ...inn.get(n).map(go)) + 1;
        rank.set(n, r);
        return r;
      };
    if (star)
      for (const n of set)
        rank.set(n, n === cur ? 1 : cur.dep.has(n) && S[cur.dep.get(n).kind] ? 0 : 2);
    else {
      for (const n of set) go(n);
      // 沒有前提的名詞移到最早用到它的名詞旁邊
      for (const n of set)
        if (!inn.get(n).length && out.get(n).length)
          rank.set(n, Math.min(...out.get(n).map((x) => rank.get(x))) - 1);
    }
    const L = [];
    for (const n of set) (L[rank.get(n)] ??= []).push(n);
    const cols = L.filter(Boolean),
      H = 30,
      w = width,
      y = new Map();
    if (star)
      for (const c of cols)
        c.sort((a, b) =>
          (cur.dep.get(a) || cur.out.get(a))?.kind.localeCompare(
            (cur.dep.get(b) || cur.out.get(b))?.kind,
          ),
        );
    for (const c of cols) c.forEach((n, i) => y.set(n, (i - (c.length - 1) / 2) * H));
    const near = (n) => [...inn.get(n), ...out.get(n)];
    if (!star)
      for (let it = 0; it < 60; it++)
        for (const c of it % 2 ? [...cols].reverse() : cols) {
          const want = new Map(
            c.map((n) => {
              const a = near(n).map((x) => y.get(x));
              return [n, a.length ? a.reduce((s, v) => s + v, 0) / a.length : y.get(n)];
            }),
          );
          c.sort((a, b) => want.get(a) - want.get(b));
          // 保持順序與間距，盡量靠近想要的位置
          const B = [];
          c.forEach((n, i) => {
            B.push({ v: want.get(n) - i * H, k: 1, ns: [n] });
            while (B.length > 1 && B.at(-2).v > B.at(-1).v) {
              const q = B.pop(),
                p = B.at(-1);
              p.v = (p.v * p.k + q.v * q.k) / (p.k + q.k);
              p.k += q.k;
              p.ns.push(...q.ns);
            }
          });
          let i = 0;
          for (const b of B) for (const n of b.ns) y.set(n, b.v + H * i++);
        }
    let X = 8;
    const narrow = map.clientWidth < 600,
      gap = star ? (narrow ? 30 : 70) : cols.length > 8 ? 64 : 56,
      pos = new Map();
    for (const c of cols) {
      const m = Math.max(...c.map(w));
      for (const n of c) pos.set(n, { x: X, w: w(n) });
      X += m + gap;
    }
    const top = Math.min(...y.values()) - H / 2 - 4;
    for (const [n, p] of pos) p.y = y.get(n) - top;
    const path = E.map(([a, b]) => curve(pos.get(a), pos.get(b)));
    return {
      E,
      skipped: 0,
      pos,
      path,
      W: X - gap + 8,
      T: Math.max(...y.values()) - top + H / 2 + 4,
    };
  }
  let turn = 0,
    drawn = '';
  async function draw() {
    const { set, star, alone } = pick(),
      me = ++turn;
    lonely.textContent = alone ? `另外有 ${alone} 個名詞沒有這種箭頭，不在圖中。` : '';
    if (star || !set.size) return paint(set, star, layout(set, star), '');
    const key = JSON.stringify([
      S.mode,
      S.mode === 'up' ? cur.name : S.note,
      S.give,
      S.the,
      S.use,
      S.brief,
    ]);
    if (!cache.has(key)) {
      map.innerHTML = '<p class="wait">正在排列…</p>';
      let L;
      try {
        L = dot(await loadEngine(), set);
      } catch (err) {
        console.warn('Graphviz 無法使用，改用簡單的排列', err);
        engine = null;
        L = null;
      }
      if (L) cache.set(key, L);
      if (me !== turn) return;
      if (!L) return paint(set, star, layout(set, star), '');
    }
    paint(set, star, cache.get(key), key);
  }
  function paint(set, star, { E, skipped, pos, path, W, T }, key) {
    const keep = key && key === drawn ? [map.scrollLeft, map.scrollTop] : null;
    drawn = key;
    const edge = ([, , k], i) =>
      `<g class="edge ${k}${i >= E.length - skipped ? ' skip' : ''}" data-i="${i}"><path class="e ${k}" d="${path[i].line}"/><path class="h ${k}" d="${path[i].head}"/></g>`;
    map.innerHTML = set.size
      ? `<svg class="${S.mode === 'all' ? 'many' : ''}" viewBox="0 0 ${W} ${T.toFixed(0)}" width="${W}" height="${T.toFixed(0)}" role="img" aria-label="${cur && S.mode !== 'all' ? esc(cur.name) + '的' : ''}依賴關係圖">${E.map(edge).join('')}${[...pos].map(([n, p]) => `<a href="${url(n)}" data-n="${esc(n.name)}" class="n ${n.note}${n.base ? ' base' : ''}${n === cur ? ' cur' : ''}"><rect x="${p.x}" y="${p.y - 12}" width="${p.w}" height="24" rx="${n.one ? 12 : 2}"/><text x="${p.x + p.w / 2}" y="${p.y + 5}" text-anchor="middle">${esc(n.name)}</text></a>`).join('')}</svg>`
      : '';
    const svg = map.firstChild;
    if (!svg) return;
    if (
      W > map.clientWidth &&
      ((S.fit && !star) || W < map.clientWidth * (S.mode === 'near' ? 1.5 : 1.35))
    ) {
      svg.setAttribute('width', '100%');
      svg.removeAttribute('height');
    }
    const els = [...svg.querySelectorAll('.edge')],
      lab = Object.fromEntries([...svg.querySelectorAll('.n')].map((a) => [a.dataset.n, a]));
    // 標出一個名詞直接相連的箭頭與名詞
    const hi = (n) => {
      svg.classList.toggle('dim', !!n);
      for (const a of svg.querySelectorAll('.on')) a.classList.remove('on');
      if (!n) return;
      lab[n.name]?.classList.add('on');
      E.forEach(([a, b], i) => {
        if (a === n || b === n) {
          els[i].classList.add('on');
          lab[a.name].classList.add('on');
          lab[b.name].classList.add('on');
        }
      });
    };
    const rest = () => hi(star || !cur || !set.has(cur) || S.mode === 'up' ? null : cur);
    rest();
    svg.onpointerover = (e) => {
      if (e.pointerType !== 'mouse') return;
      const a = e.target.closest('.n');
      a ? hi(name[a.dataset.n]) : rest();
    };
    svg.onpointerleave = rest;
    svg.addEventListener('focusin', (e) => {
      const a = e.target.closest('.n');
      if (a?.matches(':focus-visible')) hi(name[a.dataset.n]);
    });
    svg.addEventListener('focusout', rest);
    // 在同一張圖裡換名詞時留在原處；名詞不在畫面內才捲過去。
    const c = cur && pos.get(cur);
    if (keep) [map.scrollLeft, map.scrollTop] = keep;
    const box = map.getBoundingClientRect(),
      r = c && lab[cur.name].getBoundingClientRect();
    if (
      c &&
      !(r.left > box.left && r.right < box.right && r.top > box.top && r.bottom < box.bottom)
    ) {
      map.scrollLeft += r.left + r.width / 2 - box.left - box.width / 2;
      map.scrollTop += r.top + r.height / 2 - box.top - box.height / 2;
    } else if (!c && !keep) map.scrollTop = (map.scrollHeight - map.clientHeight) / 2;
  }
  function controls() {
    const b = (k, v, t) =>
      `<button type="button" data-${k}="${v}" aria-pressed="${k === 'mode' ? S.mode === v : S.mode === 'all' && S.note === v}">${t}</button>`;
    seg.innerHTML =
      (cur ? b('mode', 'near', '直接相關') + b('mode', 'up', '所有前提') : '') +
      b('note', 'all', '全部名詞') +
      b('note', 'dg', '微分幾何') +
      b('note', 'gr', '廣義相對論') +
      (cur && S.mode === 'near'
        ? ''
        : `<button type="button" data-fit aria-pressed="${S.fit}">縮小到看得到整張</button>`);
  }
  function detail() {
    if (!cur) {
      info.innerHTML = '';
      return;
    }
    const row = (t, l) =>
        l.length
          ? `<dt>${t}</dt><dd>${l.map((n) => `<a href="${url(n)}">${esc(n.name)}</a>`).join('、')}</dd>`
          : '',
      by = (m, k) => [...m].filter(([, v]) => v.kind === k).map((x) => x[0]);
    info.innerHTML = `<h2>${esc(cur.name)}${cur.en ? ` <small lang="en">${cur.en}</small>` : ''}</h2><p>${cur.base ? '筆記中沒有定義，直接使用的名詞。' : cur.one ? (by(cur.dep, 'give').length ? '前提給定後只有一個。' : '只有一個。') : by(cur.dep, 'give').length ? '前提給定後仍有很多個可選，或是一種性質。' : '有很多個可選，或是一種性質。'}</p><dl>${KINDS.map(([k, t]) => row(t, by(cur.dep, k))).join('')}${KINDS.map(([k, , , t]) => row(t, by(cur.out, k))).join('')}</dl>`;
    if (cur.def) {
      const h = document.createElement('h3');
      h.innerHTML = `<a href="#${cur.def}">${note(cur.note)} ${num(cur.def)}</a>`;
      const d = cur.el.cloneNode(true);
      d.removeAttribute('id');
      d.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
      info.append(h, d);
      tex(info);
    }
  }
  function render() {
    controls();
    draw();
    detail();
    find.value = cur?.name || '';
  }
  seg.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if ('fit' in b.dataset) S.fit = !S.fit;
    else if (b.dataset.mode) S.mode = b.dataset.mode;
    else {
      S.mode = 'all';
      S.note = b.dataset.note;
    }
    controls();
    draw();
    const [k, v] = Object.entries(b.dataset)[0];
    seg.querySelector(`[data-${k}="${v}"]`)?.focus();
  });
  root.querySelector('.kinds').addEventListener('change', (e) => {
    S[e.target.dataset.kind] = e.target.checked;
    draw();
  });
  const jump = () => {
    const q = find.value.trim().toLowerCase(),
      n =
        name[find.value.trim()] ||
        (q &&
          (used.find((x) => x.en?.toLowerCase() === q) ||
            used.find((x) => x.name.includes(q) || x.en?.toLowerCase().includes(q))));
    if (n && n !== cur) {
      S.mode = 'near';
      location.hash = url(n);
    }
  };
  find.addEventListener('input', () => {
    if (name[find.value.trim()]) jump();
  });
  root.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    jump();
  });
  // 從別處直接打開一個名詞時，先看直接相關的部分；在全圖裡點選則留在全圖。
  let opened = false,
    mapWidth = 0;
  new ResizeObserver(() => {
    if (opened && map.clientWidth !== mapWidth) {
      mapWidth = map.clientWidth;
      draw();
    }
  }).observe(map);
  return {
    nodes,
    warn,
    show(h) {
      const n = name[h] || null;
      if (!opened && n) S.mode = 'near';
      if (!n && S.mode !== 'all') S.mode = 'all';
      cur = n;
      opened = true;
      mapWidth = map.clientWidth;
      render();
    },
  };
};
