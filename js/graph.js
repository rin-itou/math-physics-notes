// 名詞的依賴關係：全部寫在定義敘述裡用到名詞的地方，這裡只讀取與檢查，不猜測。
// 名詞是 .def 裡的粗體（標題除外），名稱取 <b data-term="…"> 或粗體文字；
// 前提給定後只有一個的加上 data-one，沒寫表示有很多個，或是一種性質。
// 敘述用到名詞 X 時，在那幾個字、那條連結或那個式子上寫 data-dep="種類X"：
//   +X  X 有很多個，要先給定其中一個，名詞才有所指
//   =X  X 只有一個，或已由給定的東西決定，沒得選；用到的是那一個 X 本身
//   ~X  只用到 X 這個概念，或名詞本身就是某種 X
//   -X  提到 X，但不算依賴（只給 tools/terms.js 檢查漏標用）
// X 就是那幾個字，或是連到的定義裡名稱以那幾個字結尾的名詞時，省略 X。
// 一處用到好幾個時用「；」分開。依賴屬於同一個 .def 的所有名詞，只屬於其中幾個時寫「+X→甲、乙」。
window.TERMS = (DOC) => {
  const KIND = { '+': 'give', '=': 'the', '~': 'use' },
    nodes = [],
    warn = [],
    defs = [],
    name = {};
  const add = (n) => {
    if (name[n.name])
      warn.push(`名稱重複：${n.name}（${name[n.name].id}、${n.id}），請加 data-term`);
    else name[n.name] = n;
    nodes.push(n);
  };
  // 沒有在筆記中定義、直接使用的名詞。
  const BASE = {
    la: ['模'],
    dg: ['光滑流形', '子流形', '光滑曲線', '向量場', '座標卡'],
    gr: ['物體', '物質', '時鐘', '星體'],
  };
  for (const note in BASE)
    for (const x of BASE[note])
      add({ id: 'base:' + x, name: x, plain: x, base: true, note, dep: new Map() });
  for (const note in DOC)
    for (const el of DOC[note].querySelectorAll('.def[id]')) {
      const d = { el, note, terms: [], skip: new Set() };
      for (const b of [...el.querySelectorAll('b')].slice(1)) {
        const x = b.dataset.term || b.textContent,
          en = /^（([A-Za-z][^）]*)）/
            .exec(b.nextSibling?.data || '')?.[1]
            .replace(/\\\(|\\\)/g, '');
        let t = d.terms.find((y) => y.name === x);
        if (!t) {
          t = {
            id: el.id + ':' + x,
            name: x,
            plain: b.textContent,
            def: el.id,
            note,
            el,
            one: 'one' in b.dataset,
            dep: new Map(),
          };
          d.terms.push(t);
          add(t);
        }
        t.en ??= en;
      }
      defs.push(d);
    }
  // 省略名稱時，那幾個字指的是哪一個名詞。
  const named = (el) => {
    const text = el.textContent,
      to = (el.getAttribute('href') || '').slice(1),
      hit = nodes.filter((n) => to && n.def === to && n.name.endsWith(text));
    return name[text] || (hit.length === 1 ? hit[0] : null);
  };
  for (const d of defs)
    for (const el of d.el.querySelectorAll('[data-dep]'))
      for (const part of el.dataset.dep.split('；')) {
        const bad = (m) => warn.push(`${d.el.id}：「${el.textContent}」的標記「${part}」${m}`),
          [, k, x, list] = /^([-+=~])([^→]*)(?:→(.+))?$/.exec(part) || [],
          y = x ? name[x] : k && named(el),
          own = list ? list.split('、').map((o) => d.terms.find((t) => t.name === o)) : d.terms;
        if (!k) bad('看不懂，要以 +、=、~ 或 - 開頭');
        else if (!y) bad(x ? '寫的名詞不存在' : '看不出是哪個名詞，請寫出名稱');
        else if (k === '-') d.skip.add(y);
        else if (own.includes(undefined)) bad('的「→」後面有不在這個定義裡的名詞');
        else if (own.includes(y)) bad('讓名詞用到自己，請用「→」寫明是哪個名詞用到它');
        else
          for (const t of own) {
            const old = t.dep.get(y);
            if (old && old.kind !== KIND[k]) bad(`和「${t.name}」的另一個標記種類不同`);
            else t.dep.set(y, { kind: KIND[k] });
          }
      }
  // 「唯一」與依賴的種類要一致：X 唯一時只能用 =，不唯一時不能用 =。
  for (const n of nodes)
    for (const [x, v] of n.dep)
      if (!!x.one !== (v.kind === 'the'))
        warn.push(
          `${n.def}：「${n.name}」對「${x.name}」要用 ${x.one ? '=（它是唯一的）' : '+ 或 ~（它不是唯一的）'}`,
        );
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
  return { nodes, warn, defs, name };
};

// 名詞關係頁：#terms 是全圖，#terms/<名詞> 選定一個名詞。箭頭由前提指向用到它的名詞。
window.TERMS_PAGE = (root, { DOC, tex, num, note }) => {
  const { nodes, warn } = window.TERMS(DOC),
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
      b('note', 'la', '線性代數') +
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
