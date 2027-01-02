{
  const $ = (i) => document.getElementById(i);
  // 每份筆記的內容寫在 chapters/<id>.js，在 index.html 載入，並在這裡加一行。每個 <section id> 是一章，各自一頁；
  // <section class="part"> 是篇名，章內的 <h3 id> 是小節。第一個沒有 id 的 section 放在筆記的首頁，後面接自動產生的章節列表。
  const NOTES = [
    { id: 'la', name: '線性代數', en: 'Linear algebra' },
    { id: 'dg', name: '微分幾何', en: 'Differential geometry' },
    { id: 'gr', name: '廣義相對論', en: 'General relativity' },
  ];
  const CH = window.CHAPTERS || {};
  // 自動編號：原始檔不寫編號。章的標題、data-toc 與段落標題裡的 {#} 依出現順序換成編號；
  // 連結文字裡的 {##} 換成目標的種類與編號（例如「命題 3.9」），{#} 只換成編號。
  const NUM = {},
    PAGES = NOTES.map((n) => {
      const d = document.createElement('div');
      d.innerHTML = CH[n.id].html;
      return [n.id, d];
    });
  for (const [, d] of PAGES) {
    let sec = 0,
      item = 0,
      axiom = 0;
    for (const e of d.querySelectorAll('section,[data-toc]')) {
      const head = e.matches('section') ? e.querySelector('h2') : e.querySelector('b'),
        toc = e.dataset.toc;
      if (toc?.includes('{#}')) {
        const kind = toc.split(' ')[0],
          no = kind === '公理' ? `${++axiom}` : `${sec}.${++item}`;
        NUM[e.id] = { no, full: kind + ' ' + no };
        e.dataset.toc = toc.replace('{#}', no);
        head.innerHTML = head.innerHTML.replace('{#}', no);
      } else if (!toc && head?.innerHTML.includes('{#}')) {
        sec++;
        item = 0;
        NUM[e.id] = { no: `${sec}`, full: `第 ${sec} 章` };
        head.innerHTML = head.innerHTML.replace('{#}', sec);
      }
    }
  }
  for (const [, d] of PAGES) {
    for (const a of d.querySelectorAll('a[href^="#"]'))
      if (/\{##?\}/.test(a.innerHTML)) {
        const h = a.getAttribute('href').slice(1),
          t = PAGES.find(([k]) => h.startsWith(k + '-'))?.[1].querySelector('#' + CSS.escape(h)),
          x = NUM[h] || NUM[t?.closest('[data-toc]')?.id];
        if (!x) console.error('連結的目標沒有編號：#' + h);
        a.innerHTML = a.innerHTML.replace('{##}', x?.full ?? '？').replace('{#}', x?.no ?? '？');
      }
  }
  const DOC = Object.fromEntries(PAGES);
  // 搬到別處的段落：舊網址對應到新的位置。
  const MOVED = {
    'dg-tensor-1': 'la-tensor',
    'dg-def-tensor': 'la-def-tensor',
    'dg-tensor-examples': 'la-tensor-examples',
    'dg-ex-det': 'la-ex-det',
  };
  const noteOf = (h) => NOTES.find((n) => h === n.id || h.startsWith(n.id + '-'));
  const at = (h) => {
    const n = noteOf(h);
    return n && h !== n.id ? DOC[n.id].querySelector('#' + CSS.escape(h)) : null;
  };
  // 網址對應到哪一頁：章，或筆記的首頁（回傳筆記的 id）。
  const pageOf = (h) => at(h)?.closest('section[id]:not(.part)')?.id || noteOf(h)?.id;
  const chapters = (n) => [...DOC[n].querySelectorAll('section[id]:not(.part)')];
  const title = (s) => s.querySelector('h2').innerHTML;
  const tex = (el) =>
    window.renderMathInElement?.(el, {
      throwOnError: false,
      delimiters: [
        { left: '\\[', right: '\\]', display: true },
        { left: '\\(', right: '\\)', display: false },
      ],
    });
  // 交換圖：<div class="cd" data-cd="甲|上|乙|斜|丙|直">，甲在左上、乙在右上、丙在右下，其餘是甲→乙、甲→丙、乙→丙
  // 的名稱（TeX，可以空白）。乙→丙畫成虛線，class 加上 solid 時畫成實線。先放進節點與名稱，排版後再依節點的位置畫箭頭。
  const cdSize = new ResizeObserver((es) => {
    for (const d of new Set(es.map((e) => e.target.closest('.cd')))) if (d) arrows(d);
  });
  function diagrams(root) {
    for (const d of root.querySelectorAll('.cd[data-cd]')) {
      const [a, top, b, slant, c, down] = d.dataset.cd.split('|'),
        box = (k, t) => `<span class="${k}">${t && `\\(${t}\\)`}</span>`;
      d.setAttribute('role', 'group');
      d.setAttribute('aria-label', '交換圖');
      d.innerHTML =
        '<svg aria-hidden="true"></svg>' +
        box('a', a) +
        box('top', top) +
        box('b', b) +
        box('slant', slant) +
        box('c', c) +
        box('down', down);
      for (const e of d.querySelectorAll('span')) cdSize.observe(e);
    }
  }
  function arrows(d) {
    const at = (k) => {
        const e = d.querySelector('.' + k);
        return {
          e,
          x: e.offsetLeft + e.offsetWidth / 2,
          y: e.offsetTop + e.offsetHeight / 2,
          w: e.offsetWidth / 2,
          h: e.offsetHeight / 2,
        };
      },
      [A, B, C] = ['a', 'b', 'c'].map(at);
    if (!A.w) return;
    const arrow = (p, q, dash) => {
      const t = Math.atan2(q[1] - p[1], q[0] - p[0]),
        h = [2.6, -2.6].map(
          (k) => `L${q[0] + 9 * Math.cos(t + k)},${q[1] + 9 * Math.sin(t + k)}M${q}`,
        );
      return `<path d="M${p}L${q}"${dash ? ' stroke-dasharray="6 4"' : ''}/><path d="M${q}${h.join('')}"/>`;
    };
    // 斜的箭頭從甲的下緣到丙的左緣
    const p = [A.x + Math.min(A.w, 14), A.y + A.h + 2],
      q = [C.x - C.w - 6, C.y - 4];
    d.querySelector('svg').innerHTML =
      arrow([A.x + A.w + 6, A.y], [B.x - B.w - 6, B.y]) +
      arrow([B.x, B.y + B.h + 2], [C.x, C.y - C.h - 2], !d.classList.contains('solid')) +
      arrow(p, q);
    const put = (k, x, y) => {
      const { e, h } = at(k);
      e.style.left = x(e) + 'px';
      e.style.top = y - h + 'px';
    };
    put('down', () => B.x + 8, (B.y + C.y) / 2);
    put('slant', (e) => (p[0] + q[0]) / 2 - e.offsetWidth - 8, (p[1] + q[1]) / 2 + 10);
  }
  $('subjects').innerHTML = NOTES.map(
    (n) =>
      `<section><h2><a href="#${n.id}">${n.name}</a> <small lang="en">${n.en}</small></h2><ul>${[...DOC[n.id].querySelectorAll('section[id]:not([id$=refs])')].map((s) => (s.matches('.part') ? `<li class="part">${title(s)}</li>` : `<li><a href="#${s.id}">${title(s)}</a></li>`)).join('')}</ul></section>`,
  ).join('');
  tex($('subjects'));
  $('nav').innerHTML =
    NOTES.map((n) => `<a href="#${n.id}">${n.name}</a>`).join('') + '<a href="#terms">名詞</a>';
  // 每章最後的「與其他筆記的關聯」：掃描所有筆記的站內連結，自動列出引用本章與本章引用的其他筆記。
  function related(id, key) {
    const row = (title, groups) => {
      const g = Object.values(groups);
      return g.length
        ? `<h3>${title}</h3><ul>${g.map((x) => `<li><a href="#${x.to}">${x.label}</a>：${[...x.terms].map(([h, t]) => `<a href="${h}">${t}</a>`).join('、')}</li>`).join('')}</ul>`
        : '';
    };
    const inn = {},
      out = {};
    for (const n of NOTES)
      for (const a of DOC[n.id].querySelectorAll('a[href^="#"]')) {
        const h = a.getAttribute('href'),
          t = NOTES.find((x) => h.startsWith('#' + x.id + '-'));
        if (!t || t.id === n.id) continue;
        const src = a.closest('section'),
          dst = DOC[t.id].querySelector(h)?.closest('section');
        if (!dst?.querySelector('h2') || !src.querySelector('h2')) continue;
        const add = (o, note, sec) => {
          const k = sec.id,
            x = (o[k] ??= {
              to: k,
              label: note.name + ' ' + sec.querySelector('h2').innerHTML,
              terms: new Map(),
            });
          if (!x.terms.has(h)) x.terms.set(h, a.innerHTML);
        };
        if (dst.id === key) add(inn, n, src);
        if (src.id === key) add(out, t, dst);
      }
    const s = row('引用本章的段落', inn) + row('本章引用的段落', out);
    return s && `<section id="${key}-related"><h2>與其他筆記的關聯</h2>${s}</section>`;
  }
  // 被引用：每個定義、定理、公理、例子的最下面，列出用到它的段落。由站內連結自動算出，不用手動維護。
  const ITEM = '.def[id],.thm[id],.ax[id],.ex[id]';
  const itemOf = (id) => at(id)?.closest(ITEM);
  const USES = {};
  for (const n of NOTES)
    for (const a of DOC[n.id].querySelectorAll('a[href^="#"]')) {
      const to = itemOf(a.getAttribute('href').slice(1)),
        box = a.closest('[data-toc][id]') || a.closest('section[id]');
      if (!to || !box || box.contains(to) || (!box.dataset.toc && !box.querySelector('h2')))
        continue;
      ((USES[to.id] ??= {})[n.id] ??= new Map()).set(
        box.id,
        box.dataset.toc || box.querySelector('h2').innerHTML,
      );
    }
  function addUses(id) {
    for (const e of $('chapter').querySelectorAll(ITEM)) {
      const u = USES[e.id];
      if (!u) continue;
      const row = (n) =>
        u[n.id]
          ? `<ul${n.id === id ? '' : ` aria-label="${n.name}"`}>${[...u[n.id]].map(([h, t]) => `<li><a href="#${h}" data-uses="${e.id}">${n.id === id ? '' : n.name + ' '}${t}</a></li>`).join('')}</ul>`
          : '';
      const count = Object.values(u).reduce((k, m) => k + m.size, 0),
        d = document.createElement('details');
      d.className = 'uses';
      d.innerHTML =
        `<summary>被 ${count} 處引用</summary>` +
        [...NOTES]
          .sort((x, y) => (y.id === id) - (x.id === id))
          .map(row)
          .join('');
      e.append(d);
    }
  }
  // 目錄：列出所有的篇與章，並展開目前這一章的小節與帶有 data-toc 的段落；寬螢幕固定在側邊，窄螢幕是頂端可展開的一列。
  const toc = $('toc'),
    list = toc.querySelector('nav'),
    wide = matchMedia('(min-width:1100px)');
  function buildToc(id, key) {
    const sub = (s) => {
      let o = '',
        open = false;
      for (const e of s.querySelectorAll('h3[id],[data-toc]')) {
        if (e.matches('h3')) {
          o +=
            (open ? '</ul></li>' : '') +
            `<li class="sub"><a href="#${e.id}">${e.innerHTML}</a><ul>`;
          open = true;
        } else o += `<li><a href="#${e.id}">${e.dataset.toc}</a></li>`;
      }
      return o && `<ul>${o}${open ? '</ul></li>' : ''}</ul>`;
    };
    list.innerHTML =
      `<ul><li><a href="#${id}">${NOTES.find((n) => n.id === id).name}</a></li>` +
      [...DOC[id].querySelectorAll('section[id]')]
        .map((s) =>
          s.matches('.part')
            ? `<li class="part">${title(s)}</li>`
            : `<li${s.id === key ? ' class="now"' : ''}><a href="#${s.id}">${s.querySelector('h2').textContent}</a>${s.id === key ? sub(s) : ''}</li>`,
        )
        .join('') +
      '</ul>';
  }
  const fold = () => {
    toc.open = wide.matches;
  };
  function mark() {
    if (toc.hidden) return;
    const here = [...list.querySelectorAll('a')].filter((a) => $(a.getAttribute('href').slice(1)));
    let now = here[0] || list.querySelector('a');
    for (const a of here) {
      const t = $(a.getAttribute('href').slice(1));
      if (t && t.getBoundingClientRect().top < 90) now = a;
    }
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2)
      now = here.at(-1) || now;
    const old = list.querySelector('[aria-current]');
    if (old === now) return;
    old?.removeAttribute('aria-current');
    now?.setAttribute('aria-current', 'location');
    $('toc-now').textContent = now ? now.textContent : '';
    if (now && toc.open) {
      const a = now.getBoundingClientRect(),
        b = list.getBoundingClientRect();
      if (a.top < b.top || a.bottom > b.bottom) list.scrollTop += a.top - b.top - b.height / 3;
    }
  }
  wide.addEventListener('change', fold);
  addEventListener('scroll', mark, { passive: true });
  toc.addEventListener('toggle', () => {
    if (toc.open) {
      const n = list.querySelector('[aria-current]');
      if (n)
        list.scrollTop +=
          n.getBoundingClientRect().top - list.getBoundingClientRect().top - list.clientHeight / 3;
    }
  });
  document.addEventListener('click', (e) => {
    if (!wide.matches && toc.open && (!toc.contains(e.target) || e.target.closest('#toc a')))
      toc.open = false;
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !wide.matches) toc.open = false;
  });
  // 一頁的內容：章（標題前有所屬的篇），或筆記的首頁（前言、符號與章節列表）。最後是上一章與下一章。
  function build(id, key) {
    const name = NOTES.find((n) => n.id === id).name,
      all = chapters(id),
      i = all.findIndex((s) => s.id === key),
      s = all[i];
    const go = (t, label) =>
      t
        ? `<a href="#${t.id || id}"><small>${label}</small>${t.id ? title(t) : name}</a>`
        : '<span></span>';
    const turn = `<nav class="turn" aria-label="前後章">${go(s && (all[i - 1] || {}), '上一頁')}${go(all[i + 1], '下一頁')}</nav>`;
    if (!s) {
      const list = [...DOC[id].querySelectorAll('section[id]')]
        .map((x) => {
          if (x.matches('.part')) return `<h2>${title(x)}</h2>`;
          const sub = [...x.querySelectorAll('h3')]
            .map((h) => `<a href="#${h.id}">${h.innerHTML}</a>`)
            .join('、');
          return `<p class="entry"><a href="#${x.id}">${title(x)}</a>${sub && `<small>${sub}</small>`}</p>`;
        })
        .join('');
      return (
        DOC[id].querySelector('section:not([id])').outerHTML +
        `<section class="contents">${list}</section>` +
        turn
      );
    }
    let part = s;
    while (part && !part.matches('.part')) part = part.previousElementSibling;
    // 章的標題在自己的頁面上是 h1，小節是 h2。
    const body = s.outerHTML.replace(/<(\/?)h2/g, '<$1h1').replace(/<(\/?)h3/g, '<$1h2');
    return (
      `<p class="crumb"><a href="#${id}">${name}</a>${part && !/-refs$/.test(key) ? '　' + title(part) : ''}</p>` +
      body +
      related(id, key) +
      turn
    );
  }
  // graph：名詞關係頁（js/graph.js），第一次打開時才建立。
  let graph = null,
    onTerms = false;
  let open = null,
    page = null;
  function route() {
    const raw = decodeURIComponent(location.hash.slice(1));
    if (MOVED[raw]) history.replaceState(history.state, '', '#' + MOVED[raw]);
    const h = MOVED[raw] || raw,
      id = noteOf(h)?.id,
      key = id && pageOf(h);
    const terms = /^terms(?:\/|$)/.test(h);
    $('home').hidden = !!id || terms;
    $('terms').hidden = !terms;
    $('chapter').hidden = !id;
    if (id && page !== key) {
      open = id;
      page = key;
      $('chapter').innerHTML = build(id, key);
      addUses(id);
      cdSize.disconnect();
      diagrams($('chapter'));
      tex($('chapter'));
      watch($('chapter'));
      CH[id].init?.($('chapter'));
      buildToc(id, key);
      fold();
    }
    toc.hidden = !id;
    if (terms) {
      graph ??= window.TERMS_PAGE($('terms'), {
        DOC,
        tex,
        num: (x) => NUM[x]?.full || '',
        note: (x) => NOTES.find((n) => n.id === x).name,
      });
      graph.show(h.slice(6));
    }
    document.title =
      (id ? $('chapter').querySelector('h1').textContent + '｜' : terms ? '名詞的依賴關係｜' : '') +
      '數學與物理筆記';
    for (const a of $('nav').children)
      a.getAttribute('href') === '#' + (terms ? 'terms' : id)
        ? a.setAttribute('aria-current', 'page')
        : a.removeAttribute('aria-current');
    const stay = terms && onTerms; // 在關係圖裡換名詞時不捲動
    onTerms = terms;
    if (stay) return;
    const t = h && h !== 'home' && h !== key && $(h);
    t ? t.scrollIntoView() : scrollTo(0, 0);
    mark();
  }
  addEventListener('hashchange', () => {
    hide();
    unlight();
    route();
  });

  // 預覽：滑鼠停在或鍵盤聚焦於站內連結時顯示目標段落；觸控則點一下顯示，再點「前往」跳過去。
  const pop = document.createElement('div');
  pop.id = 'pop';
  pop.hidden = true;
  document.body.append(pop);
  let timer,
    cur = null,
    touch = false;
  const target = (a) => {
    const t = at(a.getAttribute('href').slice(1));
    return t && !t.matches('section,h3') ? t.cloneNode(true) : null;
  };
  function hide() {
    clearTimeout(timer);
    pop.hidden = true;
    cur?.removeAttribute('aria-describedby');
    cur = null;
  }
  function preview(a) {
    const t = target(a);
    if (!t) return;
    hide();
    cur = a;
    a.setAttribute('aria-describedby', 'pop');
    t.removeAttribute('id');
    t.querySelectorAll('svg,label,input,table').forEach((e) => e.remove());
    t.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
    // 從「被引用」清單開的預覽：標出用到的地方。
    if (a.dataset.uses)
      for (const x of t.querySelectorAll('a[href^="#"]'))
        if (itemOf(x.getAttribute('href').slice(1))?.id === a.dataset.uses) x.className = 'hit';
    const box = document.createElement(t.tagName === 'LI' ? 'div' : t.tagName);
    box.className = t.className;
    box.innerHTML = t.innerHTML;
    pop.replaceChildren(box);
    if (touch) {
      const g = document.createElement('a');
      g.className = 'go';
      g.href = a.getAttribute('href');
      g.textContent = '前往';
      pop.append(g);
    }
    diagrams(pop);
    tex(pop);
    pop.hidden = false;
    pop.scrollTop = 0;
    pop.style.maxHeight = '';
    const r = a.getClientRects()[0],
      W = document.documentElement.clientWidth,
      h = pop.offsetHeight,
      up = r.top - 14,
      down = innerHeight - r.bottom - 14;
    pop.style.left = Math.max(12, Math.min(r.left, W - pop.offsetWidth - 12)) + 'px';
    // 預設往上開，不擋住接著要讀的內容；上方放不下、下方又比較寬時才往下。
    const above = h <= up || up >= 180 || up >= down;
    pop.style.maxHeight = Math.min(h, above ? up : down) + 'px';
    pop.style.top = (above ? r.top - 6 - pop.offsetHeight : r.bottom + 6) + 'px';
    // 「被引用」清單右邊夠寬時開在右邊，不擋住清單。
    const side =
      a.closest('.uses') &&
      Math.max(
        ...[...a.closest('.uses').querySelectorAll('a')].map(
          (x) => x.getBoundingClientRect().right,
        ),
      ) + 16;
    if (side && side + pop.offsetWidth + 12 <= W) {
      pop.style.maxHeight = '';
      pop.style.left = side + 'px';
      pop.style.top =
        Math.max(12, Math.min(r.top - 20, innerHeight - pop.offsetHeight - 12)) + 'px';
    }
    const hit = pop.querySelector('.hit');
    if (hit) {
      const y = hit.getBoundingClientRect().bottom - pop.getBoundingClientRect().top;
      if (y > pop.clientHeight - 50) pop.scrollTop = y - pop.clientHeight / 2;
    }
  }
  const link = (e) => e.target.closest?.('#chapter a[href^="#"]');
  addEventListener(
    'pointerdown',
    (e) => {
      touch = e.pointerType !== 'mouse';
      if (!pop.hidden && !pop.contains(e.target) && !link(e)) hide();
    },
    true,
  );
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    touch = false;
    const a = link(e);
    if ((a === cur && a) || pop.contains(e.target)) {
      clearTimeout(timer);
      return;
    }
    clearTimeout(timer);
    if (a) timer = setTimeout(() => preview(a), 150);
    else if (cur) timer = setTimeout(hide, 250);
  });
  document.addEventListener('focusin', (e) => {
    const a = link(e);
    if (a && a.matches(':focus-visible') && !touch) preview(a);
    else if (cur && !pop.contains(e.target) && !a) hide();
  });
  document.addEventListener('click', (e) => {
    const a = link(e);
    if (a && touch && target(a)) {
      e.preventDefault();
      cur === a ? hide() : preview(a);
    } else if (e.target.closest?.('#pop a[href^="#"]')) setTimeout(hide);
  });
  addEventListener('keydown', (e) => {
    touch = false;
    if (e.key === 'Escape') hide();
  });
  addEventListener(
    'scroll',
    () => {
      if (cur && !pop.matches(':hover')) hide();
    },
    { passive: true },
  );
  addEventListener('resize', hide);

  // 符號：滑鼠停在符號上，標出同一段落內所有相同的符號，並顯示它的意義；符號表中的符號直接連到符號表。
  const Y = window.SYMBOLS,
    scopeOf = (id) => {
      const e = at(id)?.closest('[data-toc]');
      return e && !/-symbols$/.test(e.id) ? e : null;
    };
  // 整份筆記中意義固定的符號；回傳它在符號表中的位置。
  function fixed(x, s, note) {
    const rest = s.slice(x.end).trimStart();
    if (x.nuc === 'T' && x.sub && /^(?:[MNS]|\\widetilde)/.test(rest))
      return {
        key: '#dg-sym-tangent',
        to:
          x.end +
          s.slice(x.end).search(/\S/) +
          (rest[0] === '\\' ? rest.match(/^\\widetilde\s*\S/)[0].length : 1),
      };
    if (
      (x.nuc === 'C' && x.sup === '\\infty') ||
      (x.nuc === '\\Omega' && x.sup === '1' && rest[0] === '(')
    )
      return { key: '#dg-sym-fields', sup: true };
    if (x.nuc === '\\mathfrak{X}') return { key: '#dg-sym-fields' };
    if (x.nuc === '\\boldsymbol{\\partial}' || x.nuc === '\\partial')
      return { key: '#dg-sym-chart' };
    if (x.nuc === '\\delta' && /^[a-l]/.test(x.sub))
      return { key: note === 'la' ? '#la-sym-delta' : '#dg-sym-delta' };
    if (note === 'gr' && !x.sub && (x.nuc === 'c' || x.nuc === 'G'))
      return { key: '#gr-sym-' + x.nuc };
    if (note === 'gr' && x.nuc === '\\mu' && x.sub === '0') return { key: '#gr-sym-mu0' };
  }
  const chars = (root) => {
    const o = [],
      w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (w.nextNode())
      [...w.currentNode.data].forEach((c) => c !== '\u200b' && o.push([w.currentNode, c]));
    return o;
  };
  function symbols(k) {
    // k：一個 .katex 元素
    if (k.closest('a,h1,h2,summary,#pop,#sym')) return;
    const box = k.closest('[data-toc]'),
      e = box && scopeOf(box.id),
      table = e ? Y.table(e, scopeOf) : {},
      keys = [],
      own = /-symbols$/.test(box?.id || '');
    const src = k.querySelector('annotation').textContent,
      put = (m, key) => ({ ...m, key: keys.push(key) - 1 });
    const out = Y.walk(src, (x, s) => {
      const g = !own && fixed(x, s, open);
      if (g) return put(g, g.key);
      const m = Y.find(table, x);
      return m && put(m, m.k);
    });
    if (!keys.length) return;
    // 另外排一份有標記的，再把標記搬回畫面上的那一份，所以排版完全不變。
    const t = document.createElement('div');
    try {
      t.innerHTML = katex.renderToString(out, {
        displayMode: !!k.closest('.katex-display'),
        trust: true,
        strict: false,
        output: 'html',
      });
    } catch (err) {
      console.warn('符號標記失敗：' + src, err.message);
      return;
    }
    const A = chars(k.querySelector('.katex-html')),
      B = chars(t);
    if (A.length !== B.length || A.some((a, i) => a[1] !== B[i][1])) {
      console.warn('符號標記對不上：' + src);
      return;
    }
    const runs = new Map();
    A.forEach(([n, c], i) => {
      const d = B[i][0].parentElement.closest('[data-s]')?.dataset.s,
        key = d == null ? null : keys[d],
        r = runs.get(n) || runs.set(n, []).get(n),
        l = r.at(-1);
      l && l[0] === key ? (l[1] += c) : r.push([key, c]);
    });
    for (const [n, r] of runs) {
      if (r.every((x) => x[0] == null)) continue;
      n.replaceWith(
        ...r.map(([key, c]) => {
          if (key == null) return c;
          const g = key[0] === '#',
            x = document.createElement(g ? 'a' : 'span');
          if (g) {
            x.href = key;
            x.tabIndex = -1;
          }
          x.className = 'sy';
          x.dataset.k = key;
          x.textContent = c;
          return x;
        }),
      );
    }
  }
  const near = new IntersectionObserver(
    (es) => {
      for (const e of es)
        if (e.isIntersecting) {
          near.unobserve(e.target);
          symbols(e.target);
        }
    },
    { rootMargin: '800px' },
  );
  const watch = (root) => {
    near.disconnect();
    if (Y && window.katex) root.querySelectorAll('.katex').forEach((k) => near.observe(k));
  };
  const note = document.createElement('aside');
  note.id = 'sym';
  note.hidden = true;
  document.body.append(note);
  let lit = null,
    noteTimer;
  function unlight() {
    clearTimeout(noteTimer);
    if (lit) {
      lit.all.forEach((e) => e.classList.remove('on'));
      lit = null;
    }
    note.hidden = true;
  }
  function light(x) {
    const box = x.closest('[data-toc]') || x.closest('p,ul');
    if (lit?.key === x.dataset.k && lit.box === box) {
      lit.at = x;
      return;
    }
    unlight();
    const key = x.dataset.k,
      all = [...box.querySelectorAll('.sy')].filter((e) => e.dataset.k === key);
    all.forEach((e) => e.classList.add('on'));
    lit = { key, box, all, at: x };
    if (key[0] !== '#') noteTimer = setTimeout(explain, touch ? 0 : 150);
  }
  function explain() {
    const d = Y.table(scopeOf(lit.box.id), scopeOf)[lit.key];
    if (!d) return;
    const lines = [];
    if (!d.borrowed && !(d.via && (d.weak || /如(?:微分幾何)?\u0000/.test(d.raw))))
      lines.push(d.text);
    if (d.also) lines.push(d.also);
    if (d.via)
      lines.push(d.via.text + `　<small>${scopeOf(d.via.id).dataset.toc.split('　')[0]}</small>`);
    note.innerHTML = lines
      .map((l) => `<p>${l.replace(/&/g, '&amp;').replace(/<(?!\/?small)/g, '&lt;')}</p>`)
      .join('');
    tex(note);
    note.hidden = false;
    const r = lit.at.getBoundingClientRect(),
      c = $('chapter').getBoundingClientRect(),
      W = document.documentElement.clientWidth,
      side = matchMedia('(min-width:1400px)').matches;
    note.style.left =
      (side ? c.right + 4 : Math.max(12, Math.min(r.left, W - note.offsetWidth - 12))) + 'px';
    const h = note.offsetHeight;
    note.style.top =
      (side
        ? Math.max(12, Math.min(r.top - 10, innerHeight - h - 12))
        : r.top - h - 8 >= (wide.matches ? 4 : 48)
          ? r.top - h - 8
          : r.bottom + 8) + 'px';
  }
  const glyph = (e) => e.target.closest?.('#chapter .sy');
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const x = glyph(e);
    if (x) light(x);
    else if (lit) unlight();
  });
  document.addEventListener('click', (e) => {
    if (!touch) return;
    const x = glyph(e);
    if (x && !x.href) {
      const same = lit?.at === x;
      unlight();
      if (!same) light(x);
    } else unlight();
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') unlight();
  });
  addEventListener('scroll', unlight, { passive: true });
  addEventListener('resize', unlight);
  const boot = (d) => {
    window.LAB = Object.assign(window.LAB || {}, d?.lab);
    route();
    if (d?.y != null) scrollTo(0, d.y);
  };
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ lab: window.LAB, y: scrollY }));
  hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
