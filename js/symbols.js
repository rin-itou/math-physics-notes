// 符號：從原始的 TeX 找出每個符號，並從文中找出宣告它的子句。
window.SYMBOLS = (() => {
  const FONT = /^\\(mathbf|boldsymbol|mathrm|mathfrak|mathcal|mathbb|bar|hat|widetilde)$/;
  const LETTER =
    /^(?:[A-Za-z]|\\(?:alpha|beta|gamma|delta|varepsilon|epsilon|eta|theta|vartheta|iota|kappa|lambda|mu|nu|xi|pi|rho|sigma|tau|phi|varphi|chi|psi|omega|Gamma|Delta|Theta|Lambda|Sigma|Phi|Psi|Omega|nabla|partial|ell|hbar))$/;
  const tok = (s, i) => {
    if (s[i] === '\\') {
      const m = /^\\(?:[A-Za-z]+|[^])/.exec(s.slice(i));
      return i + m[0].length;
    }
    if (s[i] === '{') {
      let d = 0,
        j = i;
      for (; j < s.length; j++) {
        if (s[j] === '\\') j++;
        else if (s[j] === '{') d++;
        else if (s[j] === '}' && !--d) return j + 1;
      }
      return s.length;
    }
    return i + 1;
  };
  const sp = (s, i) => {
    while (/\s/.test(s[i] || '')) i++;
    return i;
  };
  const strip = (x) => {
    x = x.trim();
    while (x[0] === '{' && tok(x, 0) === x.length) x = x.slice(1, -1).trim();
    return x;
  };
  const tidy = (x) =>
    strip(x)
      .replace(/\{\\(mathbf|boldsymbol) ?([^{}]+)\}/g, '\\$1{$2}')
      .replace(/\\(mathbf|boldsymbol) ?(\\?[A-Za-z]+)(?![A-Za-z}])/g, '\\$1{$2}')
      .replace(/\s+/g, '');
  // 在位置 i 讀一個符號（含上下標）；不是符號就回傳 null。
  function atom(s, i) {
    let j = tok(s, i),
      nuc = null;
    const t = s.slice(i, j);
    if (t[0] === '{') {
      const u = strip(t),
        k = u[0] === '\\' ? tok(u, 0) : 0,
        f = u.slice(0, k);
      if (FONT.test(f)) {
        const a = sp(u, k);
        if (tok(u, a) === u.length) nuc = f + '{' + strip(u.slice(a)) + '}';
      }
    } else if (FONT.test(t)) {
      const a = sp(s, j),
        b = tok(s, a);
      nuc = t + '{' + strip(s.slice(a, b)) + '}';
      j = b;
    } else if (LETTER.test(t)) nuc = t;
    if (!nuc) return null;
    const o = { a: i, b: j, nuc, sub: '', sup: '' };
    for (;;) {
      const k = sp(s, j);
      if (s[k] === "'") {
        j = k + 1;
        o.prime = (o.prime || 0) + 1;
        continue;
      }
      if ((s[k] === '_' && !o.subAt) || (s[k] === '^' && !o.supAt)) {
        const n = s[k] === '_' ? 'sub' : 'sup',
          a = sp(s, k + 1),
          b = tok(s, a);
        o[n] = tidy(s.slice(a, b));
        o[n + 'At'] = [a, b];
        j = b;
        continue;
      }
      if (s.startsWith('{}', k) && /[_^]/.test(s[k + 2] || '')) {
        j = k + 2;
        continue;
      }
      break;
    }
    o.end = j;
    return o;
  }
  const INDEX =
    /^(?:[i-lnp]|[i-lnp]_[\dA-Za-z]|\\(?:mu|nu|lambda|sigma|alpha|beta|rho)|\d|\\dots|,)+$/; // 指標或點，例如 g_{ij}、g_p
  const idx = (x) => x !== '' && INDEX.test(x) && !/^\d$/.test(x);
  const loose = (x) => x === '' || idx(x) || /[(]|^\\mathbf/.test(x); // 去掉這種下標後仍是同一個符號
  // 走過一段 TeX，對每個符號呼叫 f；f 回傳標記時，把符號包起來。
  function walk(s, f) {
    let o = '',
      i = 0;
    const arg = ([a, b]) => '{' + walk(strip(s.slice(a, b)), f) + '}';
    while (i < s.length) {
      const raw =
        /^(?:\\(?:begin|end)\{[a-z*]+\}|\\text\{[^{}]*\}|\\\\\[[^\]]*\]|\\(?:left|right|[bB]igg?[lr]?)(?![A-Za-z])\s*(?:\\[A-Za-z]+|\\?[^]))/.exec(
          s.slice(i),
        );
      if (raw) {
        o += raw[0];
        i += raw[0].length;
        continue;
      }
      const x = atom(s, i);
      if (!x) {
        const j = tok(s, i),
          t = s.slice(i, j);
        o += t[0] === '{' ? '{' + walk(t.slice(1, -1), f) + '}' : t;
        i = j;
        continue;
      }
      const m = f(x, s);
      if (!m && x.sub && !loose(x.sub)) {
        o += '{' + s.slice(x.a, x.end) + '}';
        i = x.end;
        continue;
      }
      const nuc = s.slice(x.a, x.b),
        w = (k, t) => `{\\htmlData{s=${k}}{${t}}}`,
        pr = "'".repeat(x.prime || 0);
      if (m?.to) {
        o += w(m.key, s.slice(x.a, m.to));
        i = m.to;
        continue;
      }
      if (m?.sub) {
        o += w(m.key, `${nuc}_{${s.slice(...x.subAt)}}`) + pr + (x.supAt ? `^${arg(x.supAt)}` : '');
      } else if (m?.sup) {
        o += w(m.key, `${nuc}^{${s.slice(...x.supAt)}}`) + pr + (x.subAt ? `_${arg(x.subAt)}` : '');
      } else {
        const gap = s.slice(x.b, x.end).includes('{}');
        o += (m ? w(m.key, nuc) : '{' + nuc + '}') + pr;
        const parts = [x.subAt && ['_', x.subAt], x.supAt && ['^', x.supAt]]
          .filter(Boolean)
          .sort((p, q) => p[1][0] - q[1][0]);
        o += parts.map(([c, r], k) => (k && gap ? '{}' : '') + c + arg(r)).join('');
      }
      i = x.end;
    }
    return o;
  }
  // ---- 宣告
  const ID = (x) =>
    x.nuc === '\\nabla'
      ? [x.nuc, '', '']
      : x.nuc === '\\Gamma'
        ? [x.nuc, '#', '#']
        : [
            x.nuc === '\\boldsymbol{\\gamma}' ? '\\gamma' : x.nuc,
            idx(x.sub) ? '#' : x.sub.replace(/^[+-]$/, '\\pm'),
            idx(x.sup) ? '#' : x.sup,
          ];
  const J = (...a) => a.join('|');
  function flat(el) {
    // 取出文字；數學式換成佔位符，連結另外記下來
    const math = [],
      links = [];
    let out = '';
    const go = (n) => {
      if (n.nodeType === 3) {
        out += n.data;
        return;
      }
      if (n.nodeType !== 1 || n.matches('svg,table,label,input,output,button,.uses,.katex')) return;
      const block = n.matches('p,li,ol,ul,div');
      if (block) out += '\n';
      if (n.matches('a')) {
        links.push(n.getAttribute('href'));
        out += '\u0001' + (links.length - 1) + '\u0002';
        n.childNodes.forEach(go);
        out += '\u0003';
      } else if (n.matches('b')) {
        out += '\u0004';
        n.childNodes.forEach(go);
        out += '\u0005';
      } else n.childNodes.forEach(go);
      if (block) out += '\n';
    };
    go(el);
    out = out.replace(/\\\[([^]*?)\\\]|\\\(([^]*?)\\\)/g, (m, d, i) => {
      math.push({ tex: (d ?? i).trim(), display: d != null });
      return '\u0006' + (math.length - 1) + '\u0007';
    });
    return { out, math, links };
  }
  function declare(el) {
    const { out, math, links } = flat(el),
      dict = {},
      names = {},
      body = out.replace(/^[\s\u0004]*[^\u0005]*\u0005/, (m) =>
        /^\s*\u0004(定義|命題|定理|例|公理)/.test(m) ? '' : m,
      );
    // 子句：以逗號、句號、分號分開，括號內不分。
    const clauses = [];
    let cur = '',
      d = 0,
      own = 1e9;
    const extra = el.dataset.sym
      ? flat(Object.assign(document.createElement('p'), { innerHTML: el.dataset.sym }))
      : null;
    const plus = extra
      ? extra.out.replace(/\u0006(\d+)\u0007/g, (m, i) => `\u0006${+i + math.length}\u0007`)
      : '';
    if (extra) math.push(...extra.math);
    for (const ch of body + '\n' + (plus && '\u0008') + plus) {
      if (ch === '\u0008') {
        clauses.push(cur);
        cur = '';
        d = 0;
        own = clauses.length;
        continue;
      }
      if (/[（［「]/.test(ch)) d++;
      if (/[）］」]/.test(ch)) d--;
      if (ch === '\n') {
        d = 0;
        clauses.push(cur);
        cur = '';
        continue;
      }
      if (!d && /[，。；：]/.test(ch)) {
        clauses.push(cur + ch);
        cur = '';
        continue;
      }
      cur += ch;
    }
    clauses.push(cur);
    clauses.forEach((c, ci) => {
      for (const m of c.matchAll(/\u0006(\d+)\u0007/g)) {
        const { tex, display } = math[m[1]],
          before = c.slice(0, m.index).replace(/[\u0001]\d+\u0002|[\u0003-\u0005]/g, ''),
          after = c.slice(m.index + m[0].length).replace(/[\u0001]\d+\u0002|[\u0003-\u0005]/g, '');
        const bold = /\u0005(（[^）]*）)?\s*為?\s*$/.test(c.slice(0, m.index));
        const named = /^\s*稱為/.test(after);
        const verb =
          (!/^\s*是[^，。]*充分必要條件/.test(after) &&
            /^\s*(?:是|為|定義為|表示|稱為|記為|如|描述)/.test(after)) ||
          /^(?:[、與]\s*\u0006\d+\u0007)+\s*(?:是|為|定義為|表示|稱為|如|的距離)/.test(after);
        const lead =
          /(?:^|[\s、與])(?:設|令|其中|取|對所有|對每個|任意|存在|若|使得)?\s*$/.test(before) ||
          /(?:設|令|其中|取|對|所有|每個|存在|向量場|向量|函數|子流形|集合|曲線|流形|記為|為)\s*$/.test(
            before,
          );
        for (const [si, seg] of (display
          ? tex.split(/\\qquad|\\quad|\\\\(?:\[[^\]]*\])?/)
          : [tex]
        ).entries()) {
          const t = seg
            .trim()
            .replace(/^(?:\\begin\{gathered\}|&)\s*/, '')
            .replace(/^\d+\s*(?:<|\\le(?![a-z]))\s*/, '');
          let cut = 0;
          const REL =
            /^(?:=|\\in(?![a-z])|\\subseteq|:|\\ge|\\le(?![a-z])|>|<|\\mapsto|\\times|\\circ|\\cap|\+|-|\\approx|\\ne(?![a-z])|\\setminus|\/)/;
          while (cut < t.length && !REL.test(t.slice(cut)))
            cut = /[_^]/.test(t[cut]) ? tok(t, sp(t, cut + 1)) : tok(t, cut); // 只在最外層找關係符號
          const H = t.slice(0, cut);
          const tail = t.slice(H.length).trim(),
            rel = tail.match(/^(?:=|\\in|\\subseteq|:|\\ge|\\le|>|<)/)?.[0] || (tail ? '?' : ''),
            list = /\\dots/.test(H);
          const heads = [];
          let bad = false,
            k = 0;
          while (k < H.length) {
            const e = /^(?:[\s(),]|\\(?:\{|\}|dots|,|[bB]ig+[lr]?))/.exec(H.slice(k));
            if (e) {
              k += e[0].length;
              continue;
            }
            const x = atom(H, k);
            if (!x || /\\mathbb/.test(x.nuc)) {
              bad = true;
              break;
            }
            heads.push(x);
            k = x.end;
            if (H[k] === '(') {
              if (heads.length === 1) break;
              bad = true;
              break;
            } // f(x) 只宣告 f
            if (k < H.length && !/^(?:[\s,)]|\\\}|\\dots|\\,)/.test(H.slice(k))) {
              bad = true;
              break;
            }
          }
          const ok =
            !bad &&
            heads.length &&
            rel !== '?' &&
            (rel !== '=' || heads.length === 1 || H.trim()[0] === '(');
          const v = verb && (si === 0 || !display) && !display,
            strong = /(?:設|令|其中|取|所以|則|記)\s*$/.test(before);
          const score = !ok
            ? 0
            : v && named && !rel
              ? 2.2
              : v
                ? rel
                  ? 4.5
                  : 5
                : bold
                  ? 4.8
                  : rel === ':'
                    ? 4
                    : /\\in|\\subseteq/.test(rel) && lead
                      ? 3.6
                      : rel === '=' && (strong || display)
                        ? 3.5
                        : lead && rel
                          ? 3
                          : lead
                            ? 2.5
                            : rel
                              ? 2
                              : 1;
          const weak = !verb && !bold && !/(?:設|令|其中|對|所有|每個)[^，]*$/.test(before),
            boost = ci >= own ? 10 : 0; // weak：只是取值或提到，不算說明意義
          const put = (key, sc, ls, co) => {
            sc += boost;
            if (!dict[key] || sc > dict[key].score)
              dict[key] = {
                score: sc,
                clause: ci,
                list: ls,
                weak: weak && sc <= 3.5 && !co && !boost && !(display && rel === '='),
                seg:
                  display && rel === '=' && !/begin\{/.test(seg) && !co
                    ? t.replace(/\\,$/, '')
                    : null,
              };
          };
          if (ok) {
            const seen = new Set();
            for (const x of heads) {
              if (x.prime) continue;
              const key = J(...(list ? [x.nuc, '', ''] : ID(x)));
              if (!seen.has(key)) {
                seen.add(key);
                put(key, score, list);
              }
            }
            if (
              v &&
              named &&
              heads.length === 1 &&
              !/^則|時/.test(c) &&
              !/時[，]?$/.test(clauses[ci - 1] || '')
            )
              names[J(...ID(heads[0]))] = ci;
          }
          // γ:[a,b]→M 的端點；(x^0,…)=(ct,r,θ,φ) 右邊的座標
          const ends = /:\s*[[(]([^\])]*)[\])]\s*\\to/.exec(seg),
            coords = /^\(x\^.*?\)=\(([^()]*)\)/.exec(t);
          for (const q of [ends, coords])
            if (q)
              for (let n = 0; n < q[1].length;) {
                const x = atom(q[1], n);
                if (x && !/\\mathbb/.test(x.nuc)) {
                  if (x.nuc !== 'c') put(J(...ID(x)), 3.1, false, true);
                  n = x.end;
                } else n = tok(q[1], n);
              }
        }
      }
    });
    // 指標不算符號；g_{ij} 沒有另外說明時，和 g 是同一個符號；次方不算符號的一部分。
    for (const k in dict) {
      const [n, b, p] = k.split('|'),
        base = dict[J(n, '', '')];
      if (
        dict[k].score < 10 &&
        ((/^[i-l]$/.test(n) && (!b || b === '#')) ||
          (/^\d$/.test(p) && !/^(?:[uvxy]|\\mathbf.*)$/.test(n)) ||
          ((b === '#' || p === '#') && dict[k].score < 4 && base?.score >= 2.2))
      )
        delete dict[k];
    }
    const text = (c) =>
      c
        .replace(/\u0006(\d+)\u0007/g, (m, i) =>
          math[i].display ? `\\[${math[i].tex}\\]` : `\\(${math[i].tex}\\)`,
        )
        .replace(/\u0001\d+\u0002|[\u0003-\u0005]/g, '');
    const clean = (c) =>
      text(c)
        .trim()
        .replace(/[，。；：]$/, '')
        .replace(/［[^］]*］/g, '')
        .replace(/^(?:設|令|其中|且|則|並設|也)\s*(?=\\\()/, '');
    for (const k in dict) {
      const c = clauses[dict[k].clause];
      if (names[k] != null && names[k] !== dict[k].clause) dict[k].also = clean(clauses[names[k]]);
      dict[k].text = dict[k].seg ? `\\(${dict[k].seg}\\)` : clean(c);
      dict[k].raw = c
        .replace(/\u0001\d+\u0002[^\u0003]*\u0003/g, '\u0000')
        .replace(/[\u0004\u0005]/g, '')
        .trim();
      dict[k].links = [...c.matchAll(/\u0001(\d+)\u0002/g)].map((m) => links[m[1]]);
    }
    return dict;
  }
  const find = (dict, x) => {
    const [n, b, p] = ID(x),
      has = (k) => dict[k] && dict[k].score >= 2.2 && dict[k];
    let e;
    if (has(J(n, b, p)))
      return { k: J(n, b, p), sub: !!b && b !== '#', sup: !b && !!p && p !== '#' };
    if (b && has(J(n, b, ''))) return { k: J(n, b, ''), sub: b !== '#' };
    if (p && !b && has(J(n, '', p))) return { k: J(n, '', p), sup: p !== '#' };
    if ((e = has(J(n, '', ''))))
      return loose(x.sub) || x.nuc === '\\nabla' || (e.list && /^\d$/.test(x.sub))
        ? { k: J(n, '', '') }
        : null;
    if (b || p)
      for (const k of [J(n, '#', '#'), J(n, '#', ''), J(n, '', '#')])
        if (has(k) && loose(x.sub)) return { k };
    return null;
  };
  // 一個段落的符號表：自己宣告的，加上從它連到的段落借來的（例如「如定義 9.1」、沿用的座標）。
  const cache = new Map();
  function table(el, get, depth = 0) {
    if (cache.has(el)) return cache.get(el);
    const t = declare(el);
    cache.set(el, t);
    if (depth > 3) return t;
    const from = [
      ...new Set(
        [...el.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href').slice(1)),
      ),
    ]
      .map(get)
      .filter((x) => x && x !== el);
    const need = [];
    for (const m of flat(el).math)
      walk(m.tex, (x) => {
        if (!find(t, x) && /^(?:[A-Za-z]|\\)/.test(x.nuc)) need.push(x);
        return null;
      });
    const pick = (x, list) => {
      for (const e of list) {
        const u = table(e, get, depth + 1),
          f = find(u, x);
        if (f && !u[f.k].weak) return { e, k: f.k, d: u[f.k] };
      }
    };
    for (const k in t) {
      const d = t[k],
        [nuc, b, p] = k.split('|'),
        x = { nuc, sub: b === '#' ? 'i' : b, sup: p === '#' ? 'i' : p },
        ls = d.links.map((h) => get(h.slice(1))).filter((y) => y && y !== el);
      const g =
        d.score >= 10
          ? null
          : /如(?:微分幾何)?\u0000|(?:^|取|在|由|設)\u0000\s*(?:的|中)|滿足\u0000/.test(d.raw)
            ? pick(x, ls)
            : d.weak
              ? pick(x, from)
              : null;
      if (g) d.via = g.d.via || { id: g.e.id, text: g.d.text };
    }
    for (const x of need) {
      if (find(t, x)) continue;
      const g = pick(x, from);
      if (g)
        t[g.k] ??= {
          ...g.d,
          score: 3,
          borrowed: true,
          via: g.d.via || { id: g.e.id, text: g.d.text },
        };
    }
    return t;
  }
  return { atom, walk, declare, table, find, ID, J, flat };
})();
