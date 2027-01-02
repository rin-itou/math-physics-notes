// 極座標例題的圖：圓 r=3/2 上的座標向量場（k=0 為 ∂/∂r，k=1 為 ∂/∂φ）與它在 p 沿 ∂/∂φ 的共變導數
const polarFig = (k) => {
  const u = 60,
    r = 1.5,
    f = (n) => n.toFixed(1),
    xy = (x, y) => [170 + u * x, 170 - u * y];
  const arrow = (x, y, a, b, c, w) => {
    const A = xy(x, y),
      B = xy(x + a, y + b),
      d = Math.atan2(-b, a);
    return `<path d="M${A.map(f)}L${B.map(f)}${[2.6, -2.6].map((t) => `M${B.map(f)}L${f(B[0] + 9 * Math.cos(d + t))},${f(B[1] + 9 * Math.sin(d + t))}`).join('')}" fill="none" stroke="var(--${c})" stroke-width="${w}" stroke-linecap="round"/>`;
  };
  let o = `<path d="M0,170H340M170,0V340" stroke="var(--line)"/><circle cx="170" cy="170" r="${u * r}" fill="none" stroke="var(--soft)"/>`;
  for (let i = 7; i >= 0; i--) {
    const t = ((30 + 45 * i) * Math.PI) / 180,
      c = Math.cos(t),
      s = Math.sin(t),
      x = r * c,
      y = r * s;
    o += k
      ? arrow(x, y, -r * s, r * c, 'blue', i ? 1.8 : 3)
      : arrow(x, y, c, s, 'blue', i ? 1.8 : 3);
    if (!i) {
      const [X, Y] = xy(x, y);
      o +=
        (k ? arrow(x, y, -r * c, -r * s, 'red', 3) : arrow(x, y, -s, c, 'red', 3)) +
        `<circle cx="${f(X)}" cy="${f(Y)}" r="4.5" fill="var(--ink)"/><text x="${f(X + 8)}" y="${f(Y + 18)}" fill="var(--ink)" font-style="italic">p</text>`;
    }
  }
  return `<svg viewBox="0 0 340 340" role="img" aria-label="圓上的座標向量場 ∂/∂${k ? 'φ' : 'r'} 與它在點 p 沿 ∂/∂φ 的共變導數">${o}</svg>`;
};
// 球面測地線例題的圖：單位球面的赤道（藍）、θ=π/4 的緯圈與緯圈上的共變導數（紅）；背面的線較淡
const geodesicFig = () => {
  const P = Math.PI,
    az = (35 * P) / 180,
    el = (28 * P) / 180,
    sa = Math.sin(az),
    ca = Math.cos(az),
    se = Math.sin(el),
    ce = Math.cos(el),
    r = 145,
    f = (n) => n.toFixed(1);
  const pos = (t, p) => [Math.sin(t) * Math.cos(p), Math.sin(t) * Math.sin(p), Math.cos(t)];
  const pr = (v) => [
    170 + r * (ca * v[1] - sa * v[0]),
    170 + r * (se * ca * v[0] + se * sa * v[1] - ce * v[2]),
    ce * ca * v[0] + ce * sa * v[1] + se * v[2],
  ];
  const seg = (d, c, w, z) =>
    `<path d="${d}" fill="none" stroke="var(--${c})" stroke-width="${w}"${z < 0 ? ' opacity=".3"' : ' stroke-linecap="round"'}/>`;
  const curve = (fn, c, w) => {
    let o = '',
      q = pr(fn(0));
    for (let i = 1; i <= 72; i++) {
      const z = pr(fn((i * P) / 36));
      o += seg(`M${f(q[0])},${f(q[1])}L${f(z[0])},${f(z[1])}`, c, w, z[2]);
      q = z;
    }
    return o;
  };
  let o = `<circle cx="170" cy="170" r="${r}" fill="var(--sun2)" stroke="var(--line)"/>`;
  for (let i = 0; i < 6; i++) o += curve((a) => pos(a, (i * P) / 6), 'line', 1);
  o += curve((a) => pos(P / 2, a), 'blue', 3) + curve((a) => pos(P / 4, a), 'ink', 2);
  for (let i = 0; i < 8; i++) {
    const a = ((i * 45 + 12) * P) / 180,
      x = pos(P / 4, a),
      e = [Math.cos(P / 4) * Math.cos(a), Math.cos(P / 4) * Math.sin(a), -Math.sin(P / 4)],
      A = pr(x),
      B = pr(x.map((n, k) => n - 0.5 * e[k])),
      d = Math.atan2(B[1] - A[1], B[0] - A[0]);
    o += seg(
      `M${f(A[0])},${f(A[1])}L${f(B[0])},${f(B[1])}` +
        [2.6, -2.6]
          .map(
            (t) =>
              `M${f(B[0])},${f(B[1])}L${f(B[0] + 8 * Math.cos(d + t))},${f(B[1] + 8 * Math.sin(d + t))}`,
          )
          .join(''),
      'red',
      2.5,
      A[2],
    );
  }
  return `<svg viewBox="0 0 340 340" role="img" aria-label="球面上的赤道、緯圈，以及緯圈切向量場沿緯圈的共變導數">${o}</svg>`;
};
// 度規例題的圖：座標平面上各點的 {v : g_p(v,v)=±1 或 0}。點 p 可以拖曳，html 先畫好初始狀態，init 再接上拖曳。
// x、y：座標範圍；lim：p 的範圍；at：淺色曲線的位置；g：p ↦ [g11, g12, g22]；X：到 R³（或平面）的嵌入
const PI = Math.PI,
  range = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, i) => a + i * d),
  grid = (xs, ys) => xs.flatMap((x) => ys.map((y) => [x, y])),
  plane = {
    x: [-2.5, 2.5],
    y: [-2.5, 2.5],
    u: 62,
    at: grid([-1.5, 0, 1.5], [-1.5, 0, 1.5]),
    p: [0, 0],
  },
  // 有無界曲線的圖，點要排得比較開
  sparse = { ...plane, at: grid([-1.25, 1.25], [-1.25, 1.25]), p: [1.25, 1.25] },
  hill = (a, b) => 2 * Math.exp(-(a * a + b * b) / 2);
const METRIC = {
  euclid: { ...plane, g: () => [1, 0, 1], label: '歐氏平面' },
  polar: {
    x: [0, 4],
    y: [0, 2 * PI],
    lim: [0.2, 3.95, 0.02, 6.26],
    u: 54,
    at: grid([1, 2.5], range(PI / 4, 2 * PI, PI / 2)),
    p: [2.5, PI / 4],
    g: (r) => [1, 0, r * r],
    names: ['r', 'φ'],
    X: (r, t) => [r * Math.cos(t), r * Math.sin(t), 0],
    flat: 36,
    lines: [range(1, 4, 1), range(0, 2 * PI - 0.1, PI / 6)],
    label: '極座標下的歐氏平面',
  },
  graph: {
    ...plane,
    p: [1.5, 1.5],
    g: (a, b) => {
      const f = hill(a, b);
      return [1 + a * a * f * f, a * b * f * f, 1 + b * b * f * f];
    },
    X: (a, b) => [a, b, hill(a, b) - 0.7],
    scale: 41,
    lines: [range(-2.5, 2.5, 0.5), range(-2.5, 2.5, 0.5)],
    label: '函數圖形',
  },
  half: {
    x: [-2.5, 2.5],
    y: [0, 3.2],
    lim: [-2.5, 2.5, 0.12, 3.2],
    u: 62,
    at: [...range(-2.25, 2.25, 0.45).map((x) => [x, 0.3]), [-2.5, 1.7], [0, 1.7], [2.5, 1.7]],
    p: [0, 1.7],
    g: (x, y) => [1 / (y * y), 0, 1 / (y * y)],
    label: '上半平面',
  },
  minus: { ...sparse, g: () => [-1, 0, 1], label: '對角線上有負數的度規' },
  zero: { ...sparse, g: () => [0, 1, 0], label: '對角線上都是零的度規' },
  turn: {
    ...sparse,
    g: (x) => [-Math.cos(x), Math.sin(x), Math.cos(x)],
    label: '由矩陣值函數給出的度規',
  },
  rank1: { ...sparse, dir: 0.6, g: () => [1, 0, 0], sym: 'A', label: '在每一點都退化的張量場' },
  skew: { ...plane, at: [], p: [1, 0.5], sym: 'A', axes: ['w¹', 'w²'], label: '不對稱的張量場' },
  line: {
    ...plane,
    at: [],
    p: [1, 0],
    sym: 'A',
    axes: ['x¹', 'v¹'],
    label: '只在一點退化的張量場',
  },
};
const metricFig = (key, [px, py] = METRIC[key].p, dir = METRIC[key].dir ?? 1.1) => {
  const F = METRIC[key],
    u = F.u,
    K = 0.7, // 向量的縮小倍數
    [m, top, b] = [36, 20, 26],
    w = (F.x[1] - F.x[0]) * u,
    h = (F.y[1] - F.y[0]) * u,
    f = (n) => n.toFixed(1),
    sx = (x) => (x - F.x[0]) * u,
    sy = (y) => (F.y[1] - y) * u,
    line = (d, c, s, x = '') =>
      `<path d="${d}" fill="none" stroke="var(--${c})" stroke-width="${s}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`,
    seg = (A, B) => `M${A.map(f)}L${B.map(f)}`,
    text = (x, y, s, a = 'middle') =>
      `<text x="${f(x)}" y="${f(y)}" text-anchor="${a}" fill="var(--ink)" font-size="14" font-style="${/[a-zφθ]/.test(s) ? 'italic' : 'normal'}">${s}</text>`,
    arrow = (A, B, c = 'green') => {
      const d = Math.atan2(B[1] - A[1], B[0] - A[0]),
        l = Math.min(8, Math.hypot(B[0] - A[0], B[1] - A[1]) / 2);
      return line(
        seg(A, B) +
          [2.6, -2.6]
            .map((t) => seg(B, [B[0] + l * Math.cos(d + t), B[1] + l * Math.sin(d + t)]))
            .join(''),
        c,
        2.6,
      );
    };
  // 二次型 a v1² + 2b v1 v2 + c v2² = s 的點；正定時整條畫出，否則只畫長度不超過 cap 的部分
  const curves = ([a, b, c], s, cap, N) => {
    const out = [];
    let q = [];
    const far = a * c - b * b > 1e-9 ? Infinity : cap;
    for (let i = 0; i <= N; i++) {
      const t = (2 * PI * i) / N,
        C = Math.cos(t),
        S = Math.sin(t),
        Q = (a * C * C + 2 * b * C * S + c * S * S) * s,
        r = Q > 0 ? 1 / Math.sqrt(Q) : Infinity;
      if (r < far) q.push([r * C, r * S]);
      else if (q.length) q = (out.push(q), []);
    }
    if (q.length) out.push(q);
    return out;
  };
  const nulls = ([a, b, c]) => {
    const R = Math.hypot((a - c) / 2, b),
      z = -(a + c) / 2 / R;
    if (!(Math.abs(z) <= 1)) return [];
    const o = Math.atan2(b, (a - c) / 2),
      t = Math.acos(z);
    return t % PI < 1e-6 || t > PI - 1e-6 ? [(o + t) / 2] : [(o + t) / 2, (o - t) / 2];
  };
  const shape = (G, pt, cap, N, main) => {
    const d = (s) =>
      curves(G, s, cap, N)
        .map((q) => 'M' + q.map((v) => pt(v).map(f)).join('L'))
        .join('');
    const n = nulls(G)
      .map((t) =>
        seg(
          pt([cap * Math.cos(t), cap * Math.sin(t)]),
          pt([-cap * Math.cos(t), -cap * Math.sin(t)]),
        ),
      )
      .join('');
    const o = main ? '' : 'opacity=".4"',
      [P, M] = [d(1), d(-1)];
    return (
      (n && line(n, 'soft', main ? 1.8 : 1, `stroke-dasharray="4 5" ${o}`)) +
      (P && line(P, 'blue', main ? 3 : 1.4, o)) +
      (M && line(M, 'red', main ? 3 : 1.4, o))
    );
  };
  // 方向為 dir 的向量 v，使 g_p(v,v) 為 1 或 -1；曲線在該方向太遠時改取最近的 g_p(v,v)=0 的方向
  const unit = (G) => {
    const Q =
        G[0] * Math.cos(dir) ** 2 +
        2 * G[1] * Math.cos(dir) * Math.sin(dir) +
        G[2] * Math.sin(dir) ** 2,
      len = 1 / Math.sqrt(Math.abs(Q));
    if (G[0] * G[2] - G[1] ** 2 > 1e-9 || len <= 1.75)
      return [[len * Math.cos(dir), len * Math.sin(dir)], Math.sign(Q)];
    const t = nulls(G)
      .flatMap((n) => [n, n + PI])
      .sort((a, b) => Math.cos(b - dir) - Math.cos(a - dir))[0];
    return [[1.4 * Math.cos(t), 1.4 * Math.sin(t)], 0];
  };
  // 可拖曳的點 A（名稱 s 寫在離 B 較遠的一側）
  const knob = (A, B, s, c, k, R) => {
    const d = Math.atan2(A[1] - B[1], A[0] - B[0]),
      q = A.map((n, i) => n + 15 * (i ? Math.sin(d) : Math.cos(d)));
    return `<g class="h" data-h="${k}"><circle cx="${f(A[0])}" cy="${f(A[1])}" r="${R}" fill="transparent"/><circle cx="${f(A[0])}" cy="${f(A[1])}" r="4.5" fill="var(--${c})"/><text x="${f(q[0])}" y="${f(q[1] + 5)}" text-anchor="middle" fill="var(--${c})" font-size="16" ${k === 'v' ? 'font-weight="700"' : 'font-style="italic"'}>${s}</text></g>`;
  };
  const at = (x, y) => (v) => [sx(x + K * v[0]), sy(y + K * v[1])];
  let o = '',
    info,
    v,
    val,
    tip;
  const P = [sx(px), sy(py)],
    num = (n) => (Math.abs(n) < 0.005 ? 0 : n).toFixed(2);
  const [N1, N2] = F.names ?? F.axes ?? ['x¹', 'x²'];
  // 座標格線、刻度與軸的名稱
  const ints = ([a, b]) =>
      range(Math.ceil(a), Math.floor(b), 1).map((n) => [`${n}`.replace('-', '−'), n]),
    angles = [
      ['0', 0],
      ['π/2', PI / 2],
      ['π', PI],
      ['3π/2', (3 * PI) / 2],
      ['2π', 2 * PI],
    ],
    tx = ints(F.x),
    ty = F.names ? angles : ints(F.y);
  for (const [s, n] of tx) o += line(seg([sx(n), 0], [sx(n), h]), 'line', s === '0' ? 1.4 : 0.6);
  for (const [s, n] of ty) o += line(seg([0, sy(n)], [w, sy(n)]), 'line', s === '0' ? 1.4 : 0.6);
  const marks =
    tx.map(([s, n]) => text(m + sx(n), top + h + 17, s)).join('') +
    ty.map(([s, n]) => text(m - 6, top + sy(n) + 5, s, 'end')).join('') +
    text(m + w + 4, top + h + 5, N1, 'start') +
    text(m, 13, N2);
  if (key === 'skew') {
    // A(v,w)=1 與 A(w,v)=1 的 w：兩條平行於 v 的直線
    const n = px * px + py * py;
    if (n > 1e-4)
      for (const [s, c] of [
        [1, 'blue'],
        [-1, 'red'],
      ]) {
        const A = [(-py * s) / n, (px * s) / n],
          l = 9 / Math.sqrt(n);
        o += line(
          seg([sx(A[0] - l * px), sy(A[1] - l * py)], [sx(A[0] + l * px), sy(A[1] + l * py)]),
          c,
          3,
        );
      }
    o += arrow([sx(0), sy(0)], P);
    info = `{\\mathbf v}=\\begin{pmatrix}${num(px)}\\\\${num(py)}\\end{pmatrix}`;
  } else if (key === 'line') {
    for (const [s, c] of [
      [1, 'blue'],
      [-1, 'red'],
    ])
      for (const t of [1, -1])
        o += line(
          'M' +
            range(0.1, 2.5, 0.05)
              .map((x) => [sx(s * x), sy(t / Math.sqrt(x))].map(f))
              .join('L'),
          c,
          1.6,
          'opacity=".5"',
        );
    o += line(seg([P[0], 0], [P[0], h]), 'soft', 1.8);
    if (Math.abs(px) > 1e-9)
      for (const t of [1, -1])
        o += `<circle cx="${f(P[0])}" cy="${f(sy(t / Math.sqrt(Math.abs(px))))}" r="5" fill="var(--${px > 0 ? 'blue' : 'red'})"/>`;
    info = `\\big(A_{ij}(p)\\big)=\\begin{pmatrix}${num(px)}\\end{pmatrix}`;
  } else {
    for (const [x, y] of F.at)
      if (x !== px || y !== py) o += shape(F.g(x, y), at(x, y), 1.75, 480, 0);
    const G = F.g(px, py);
    o += shape(G, at(px, py), 1.75, 1440, 1);
    [v, val] = unit(G);
    tip = at(px, py)(v);
    o += arrow(P, tip);
    const s = F.sym ?? 'g';
    info = `\\begin{aligned}\\big(${s}_{ij}(p)\\big)&=\\begin{pmatrix}${num(G[0])}&${num(G[1])}\\\\${num(G[1])}&${num(G[2])}\\end{pmatrix}\\\\[4pt](v^1,v^2)&=(${num(v[0])},\\ ${num(v[1])})\\\\[4pt]${s}_p({\\mathbf v},{\\mathbf v})&=${val}\\end{aligned}`;
  }
  if (key === 'skew') o += knob(P, [sx(0), sy(0)], 'v', 'green', 'p', 22);
  else if (key === 'line') o += knob(P, [P[0] + 1, P[1] - 1], 'p', 'ink', 'p', 22);
  else o += knob(P, tip, 'p', 'ink', 'p', 22) + knob(tip, P, 'v', 'green', 'v', 20);
  const W = w + m + 24,
    H = h + top + b;
  let out = `<svg class="chart" tabindex="0" role="img" aria-label="${F.label}，可用方向鍵移動點 p，按住 Shift 轉動向量 v" viewBox="0 0 ${f(W)} ${f(H)}" style="max-width:${Math.round(W)}px"><svg x="${m}" y="${top}" width="${f(w)}" height="${f(h)}">${o}</svg><rect x="${m}" y="${top}" width="${f(w)}" height="${f(h)}" fill="none" stroke="var(--line)"/>${marks}</svg>`;
  if (F.X) {
    // 同一組曲線畫在 R³（或平面）中的切平面上
    const Z = 300,
      az = 35 * (PI / 180),
      el = (key === 'graph' ? 38 : 28) * (PI / 180),
      [sa, ca, se, ce] = [Math.sin(az), Math.cos(az), Math.sin(el), Math.cos(el)],
      r = F.flat ?? F.ball ?? F.scale,
      pr = F.flat
        ? (v) => [150 + r * v[0], 150 - r * v[1], 1]
        : (v) => [
            150 + r * (ca * v[1] - sa * v[0]),
            150 - r * (ce * v[2] - se * ca * v[0] - se * sa * v[1]),
            F.ball ? ce * ca * v[0] + ce * sa * v[1] + se * v[2] : 1,
          ],
      e = 1e-4,
      dX = (x, y) => {
        const A = F.X(x, y),
          B = F.X(x + e, y),
          C = F.X(x, y + e);
        return [A, A.map((n, i) => (B[i] - n) / e), A.map((n, i) => (C[i] - n) / e)];
      },
      tan = (x, y) => {
        const [A, B, C] = dX(x, y);
        return (v) => pr(A.map((n, i) => n + K * (v[0] * B[i] + v[1] * C[i])));
      },
      back = (x, y) => pr(F.X(x, y))[2] < 0,
      run = (q) => {
        let s = '';
        for (const z of [0, 1]) {
          let d = '',
            on = false;
          for (const a of q) {
            const c = pr(F.X(...a)),
              k = c[2] < 0 === !!z;
            d += k ? (on ? 'L' : 'M') + c.slice(0, 2).map(f) : '';
            on = k;
          }
          s += line(d, 'line', 1, z ? 'opacity=".45"' : '');
        }
        return s;
      };
    let q = F.ball ? `<circle cx="150" cy="150" r="${r}" fill="none" stroke="var(--soft)"/>` : '';
    for (const x of F.lines[0])
      q += run(range(F.y[0], F.y[1], (F.y[1] - F.y[0]) / 72).map((y) => [x, y]));
    for (const y of F.lines[1])
      q += run(range(F.x[0], F.x[1], (F.x[1] - F.x[0]) / 48).map((x) => [x, y]));
    const part = (x, y, main) => {
      const s = shape(F.g(x, y), (v) => tan(x, y)(v).slice(0, 2), 1.4, main ? 180 : 60, main);
      return back(x, y) ? `<g opacity=".35">${s}</g>` : s;
    };
    for (const [x, y] of F.at) if (x !== px || y !== py) q += part(x, y, 0);
    q += part(px, py, 1);
    const T = tan(px, py),
      O = T([0, 0]);
    q += `<g${back(px, py) ? ' opacity=".35"' : ''}>${arrow(O.slice(0, 2), T(v).slice(0, 2))}<circle cx="${f(O[0])}" cy="${f(O[1])}" r="5" fill="var(--ink)"/></g>`;
    out += `<svg role="img" aria-label="${F.label}與各點切平面上的曲線" viewBox="0 0 ${Z} ${Z}" style="max-width:${Z}px">${q}</svg>`;
  }
  return { out, info };
};
const metricBox = (key) => {
  const { out, info } = metricFig(key);
  return `<div class="metric" data-metric="${key}">${out}<div class="read">\\(${info}\\)</div></div>`;
};
// 拖曳（或用方向鍵移動）點 p
const metricDrag = (box) => {
  const key = box.dataset.metric,
    F = METRIC[key],
    lim = F.lim ?? [...F.x, ...F.y];
  let p = [...F.p],
    dir,
    on = '',
    moved = false;
  const svg = box.querySelector('.chart'),
    read = box.querySelector('.read'),
    clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const move = (x, y) => {
    p = [clamp(x, lim[0], lim[1]), key === 'line' ? 0 : clamp(y, lim[2], lim[3])];
    const { out, info } = metricFig(key, p, dir),
      t = document.createElement('div');
    t.innerHTML = out;
    box
      .querySelectorAll(':scope > svg')
      .forEach((s, i) => s.replaceChildren(...t.children[i].childNodes));
    window.katex?.render(info, read);
  };
  const to = (e, k) => {
    const r = svg.getBoundingClientRect(),
      s = svg.viewBox.baseVal.width / r.width,
      x = F.x[0] + ((e.clientX - r.left) * s - 36) / F.u,
      y = F.y[1] - ((e.clientY - r.top) * s - 20) / F.u;
    if (k === 'v') dir = Math.atan2(y - p[1], x - p[0]);
    k === 'v' ? move(...p) : move(x, y);
  };
  svg.addEventListener('pointerdown', (e) => {
    // 兩個可拖曳的點靠得很近時，取離指標較近的
    const near = (h) => {
      const c = h.lastElementChild.previousElementSibling.getBoundingClientRect();
      return Math.hypot(e.clientX - c.x - c.width / 2, e.clientY - c.y - c.height / 2);
    };
    on = e.target.closest('.h')
      ? [...svg.querySelectorAll('.h')].sort((a, b) => near(a) - near(b))[0].dataset.h
      : '';
    moved = false;
    if (!on) return;
    svg.setPointerCapture(e.pointerId);
    e.preventDefault();
    svg.focus({ preventScroll: true });
  });
  svg.addEventListener('pointermove', (e) => {
    if (!on) return;
    moved = true;
    to(e, on);
  });
  for (const n of ['pointerup', 'pointercancel'])
    svg.addEventListener(n, () => {
      moved ||= !!on;
      on = '';
    });
  svg.addEventListener('click', (e) => moved || to(e));
  svg.addEventListener('keydown', (e) => {
    const d = {
      ArrowLeft: [-0.1, 0],
      ArrowRight: [0.1, 0],
      ArrowUp: [0, 0.1],
      ArrowDown: [0, -0.1],
    }[e.key];
    if (!d) return;
    e.preventDefault();
    if (e.shiftKey) dir = (dir ?? F.dir ?? 1.1) - d[0] + d[1];
    e.shiftKey ? move(...p) : move(p[0] + d[0], p[1] + d[1]);
  });
};
// 球面例題的圖：第一張是球面，小人與路徑都用 R³ 中的點記錄，與座標無關；第二張是它們在選定座標下的樣子。
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  sub3 = (a, b) => a.map((n, i) => n - b[i]),
  lin3 = (a, x, b, y) => a.map((n, i) => n * x + b[i] * y),
  norm3 = (a) => a.map((n) => n / Math.hypot(...a)),
  cross3 = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ],
  onBall = (t, f) => [Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)];
// 小人：切平面上的四邊形，細分成小格；兩手在 (±0.28, 0)
const MAN = [
  [[-0.28, -0.04], [0.28, -0.04], [0.28, 0.04], [-0.28, 0.04], 14, 2],
  [[-0.09, -0.2], [0.09, -0.2], [0.09, -0.04], [-0.09, -0.04], 4, 4],
  [[-0.15, -0.44], [-0.05, -0.44], [0, -0.2], [-0.09, -0.2], 2, 6],
  [[0.05, -0.44], [0.15, -0.44], [0.09, -0.2], [0, -0.2], 2, 6],
]
  .flatMap(([a, b, c, d, n, m]) => {
    const at = (x, y) =>
      a.map((_, i) => (1 - y) * ((1 - x) * a[i] + x * b[i]) + y * ((1 - x) * d[i] + x * c[i]));
    return grid(range(0, n - 1, 1), range(0, m - 1, 1)).map(([i, j]) => [
      at(i / n, j / m),
      at((i + 1) / n, j / m),
      at((i + 1) / n, (j + 1) / m),
      at(i / n, (j + 1) / m),
    ]);
  })
  .concat(
    grid([0, 1, 2], range(0, 15, 1)).map(([i, k]) => {
      const at = (r, t) => [(0.1 * r * Math.cos(t)) / 3, 0.15 + (0.11 * r * Math.sin(t)) / 3];
      const [a, b] = [(k * PI) / 8, ((k + 1) * PI) / 8];
      return [at(i, a), at(i + 1, a), at(i + 1, b), at(i, b)];
    }),
  );
// 座標：to 把球面上的點送到座標，g 是分量 [g11, g22]，view 把座標放到圖上（寬 2π、高 π），lines 是球面上的座標線
const spherical = (e1, e2, e3, names) => ({
  to: (v) => [
    Math.acos(Math.max(-1, Math.min(1, dot3(v, e3)))),
    (Math.atan2(dot3(v, e2), dot3(v, e1)) + 2 * PI) % (2 * PI),
  ],
  g: ([t]) => [1, Math.sin(t) ** 2],
  turn: true,
  view: ([t, f]) => [f, t],
  ticks: names,
  lines: [
    ...range(0, 11, 1).map((i) => range(0.001, PI, PI / 48).map((t) => [t, (i * PI) / 6])),
    ...range(1, 5, 1).map((i) => range(0, 2 * PI + 0.01, PI / 48).map((f) => [(i * PI) / 6, f])),
  ],
  from: ([t, f]) =>
    lin3(lin3(e1, Math.sin(t) * Math.cos(f), e2, Math.sin(t) * Math.sin(f)), 1, e3, Math.cos(t)),
});
const AXIS = onBall(1.45, 1.9),
  AXIS1 = norm3(cross3(cross3(AXIS, [0, 0, 1]), AXIS)).map((n) => -n);
const CHARTS = {
  ball: { name: '球座標', ...spherical([1, 0, 0], [0, 1, 0], [0, 0, 1], ['φ', 'θ']) },
  tilt: { name: '換軸的球座標', ...spherical(AXIS1, cross3(AXIS, AXIS1), AXIS, ['φ′', 'θ′']) },
  stereo: {
    name: '球極投影',
    to: (v) => [v[0] / (1 + v[2]), v[1] / (1 + v[2])],
    from: ([a, b]) => [2 * a, 2 * b, 1 - a * a - b * b].map((n) => n / (1 + a * a + b * b)),
    g: ([a, b]) => [4 / (1 + a * a + b * b) ** 2, 4 / (1 + a * a + b * b) ** 2],
    view: ([a, b]) => [PI + (a * PI) / 3, PI / 2 - (b * PI) / 3],
    ticks: ['x¹', 'x²'],
    lines: range(-2.5, 2.5, 0.5).flatMap((c) => {
      const s = range(-1.3, 1.3, 1 / 40).map((t) => Math.tan(t));
      return [s.map((t) => [c, t]), s.map((t) => [t, c])];
    }),
  },
};
const globe = {
  start: () => ({
    mode: 'walk',
    chart: 'ball',
    // 小人的位置與朝右、朝上的單位切向量
    man: [onBall(0.62, PI), [0, -1, 0], lin3([0, 0, 1], Math.sin(0.62), [1, 0, 0], Math.cos(0.62))],
    path: range(-1.2, 1.2, 0.05).map((f) => onBall(0.9, PI + f)),
    lon: PI,
  }),
  el: 0.55,
  r: 138,
  // 小人身上的點：從 p 出發的測地線的終點
  exp([p, x, y], [a, b]) {
    const d = Math.hypot(a, b),
      k = d < 1e-9 ? 1 : Math.sin(d) / d;
    return p.map((n, i) => Math.cos(d) * n + k * (a * x[i] + b * y[i]));
  },
  // 沿大圓短弧平行移動小人到 q
  carry([p, x, y], q) {
    const c = 1 + dot3(p, q),
      go = (v) => {
        const k = dot3(v, q) / c;
        return v.map((n, i) => n - k * (p[i] + q[i]));
      };
    return [q, norm3(go(x)), norm3(go(y))];
  },
  mix(a, b, u) {
    const d = 2 * Math.asin(Math.min(1, Math.hypot(...sub3(a, b)) / 2));
    return d < 1e-9 ? a : norm3(lin3(a, Math.sin((1 - u) * d), b, Math.sin(u * d)));
  },
  shortest: (a, b) =>
    dot3(a, b) < -0.999999 ? [a, b] : range(0, 1, 1 / 90).map((u) => globe.mix(a, b, u)),
  // 曲線在座標 C 下的長度：[把座標當成平面直角座標, 用分量 g_ij 計算]
  lengths(C, q) {
    let a = 0,
      b = 0;
    const step = (A, B, n) => {
      const s = C.to(A),
        t = C.to(B),
        M = globe.mix(A, B, 0.5),
        d = [t[0] - s[0], t[1] - s[1]];
      if (C.turn) d[1] -= 2 * PI * Math.round(d[1] / (2 * PI));
      if (n < 14 && Math.hypot(...d) > 0.03 * (C.turn ? 1 : 1 + Math.hypot(...s)))
        return (step(A, M, n + 1), step(M, B, n + 1));
      const G = C.g(C.to(M));
      a += Math.hypot(...d);
      b += Math.sqrt(G[0] * d[0] ** 2 + G[1] * d[1] ** 2);
    };
    for (let i = 1; i < q.length; i++) step(q[i - 1], q[i], 0);
    return [a, b];
  },
  // 球面上的點 ↔ 第一張圖上的位置
  axes(lon) {
    const out = onBall(PI / 2 - globe.el, lon),
      right = [-Math.sin(lon), Math.cos(lon), 0];
    return [right, cross3(out, right), out];
  },
  draw(st, math) {
    const f = (n) => n.toFixed(1),
      C = CHARTS[st.chart],
      [X, Y, Z] = globe.axes(st.lon),
      pr = (v) => [150 + globe.r * dot3(v, X), 150 - globe.r * dot3(v, Y)],
      line = (d, c, s, x = '') =>
        `<path d="${d}" fill="none" stroke="var(--${c})" stroke-width="${s}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`,
      dots = (q) =>
        q.map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="5" fill="var(--ink)"/>`).join(''),
      fill = (d, x = '') =>
        `<path d="${d}" fill="var(--blue)" stroke="var(--blue)" stroke-width=".7" ${x}/>`,
      cell = (q) => 'M' + q.map((a) => a.map(f)).join('L') + 'Z';
    const run = (q, c, k, dim) => {
      const out = ['', ''];
      let was = null;
      for (const v of q) {
        const z = dot3(v, Z) < 0 ? 1 : 0,
          P = pr(v).map(f);
        if (was !== null && was !== z) out[was] += 'L' + P;
        out[z] += (was === z ? 'L' : 'M') + P;
        was = z;
      }
      return (out[1] && line(out[1], c, k, `opacity="${dim}"`)) + (out[0] && line(out[0], c, k));
    };
    const red = globe.shortest(st.path[0], st.path.at(-1)),
      ends = [st.path[0], st.path.at(-1)],
      body = MAN.map((q) => q.map((v) => globe.exp(st.man, v))),
      walk = st.mode === 'walk';
    // 球面
    let b = `<circle cx="150" cy="150" r="${globe.r}" fill="transparent" stroke="var(--soft)"/>`;
    for (const q of C.lines) b += run(q.map(C.from), 'line', 1, 0.35);
    b += walk
      ? fill(
          body.map((q) => cell(q.map(pr))).join(''),
          dot3(st.man[0], Z) < 0 ? 'opacity=".25"' : '',
        )
      : run(red, 'red', 3, 0.3) + run(st.path, 'blue', 3, 0.3) + dots(ends.map(pr));
    // 座標平面
    const u = 62,
      [w, h] = [2 * PI * u, PI * u],
      [m, top] = [30, 8],
      at = (c) => C.view(c).map((n) => n * u);
    // 一條曲線的座標；跨過 φ=0 時斷開
    const trace = (q, c) => {
      let d = '',
        old = null;
      for (let i = 1; i < q.length; i++) {
        const n = Math.max(1, Math.ceil(Math.hypot(...sub3(q[i], q[i - 1])) / 0.02));
        for (let k = i > 1 ? 1 : 0; k <= n; k++) {
          const a = C.to(globe.mix(q[i - 1], q[i], k / n));
          const far = Math.hypot(...a) > 40;
          d += far
            ? ''
            : (old && Math.abs(a[1] - old[1]) < (C.turn ? PI : 9) ? 'L' : 'M') + at(a).map(f);
          old = far ? null : a;
        }
      }
      return line(d, c, 3);
    };
    let o = '';
    for (const q of C.lines)
      o += line(
        'M' +
          q
            .filter((a) => Math.hypot(...a) < 40)
            .map((a) => at(a).map(f))
            .join('L'),
        'line',
        0.8,
      );
    if (walk) {
      let d = '';
      for (const q of body) {
        const c = q.map(C.to);
        if (C.turn) {
          for (const a of c) a[1] -= 2 * PI * Math.round((a[1] - c[0][1]) / (2 * PI));
          const s = c.map((a) => a[1]);
          // 含有極點的小格沒有合理的像
          if (Math.max(...s) - Math.min(...s) > 1.6) continue;
          for (const k of [-1, 1])
            if (k > 0 ? Math.min(...s) < 0 : Math.max(...s) > 2 * PI)
              d += cell(c.map((a) => at([a[0], a[1] + k * 2 * PI])));
        } else if (c.some((a) => Math.hypot(...a) > 40)) continue;
        d += cell(c.map(at));
      }
      o += fill(d);
    } else o += trace(red, 'red') + trace(st.path, 'blue') + dots(ends.map((v) => at(C.to(v))));
    const text = (x, y, s, a = 'middle') =>
      `<text x="${f(x)}" y="${f(y)}" text-anchor="${a}" fill="var(--ink)" font-size="14">${s}</text>`;
    const plan =
      `<svg x="${m}" y="${top}" width="${f(w)}" height="${f(h)}">${o}</svg><rect x="${m}" y="${top}" width="${f(w)}" height="${f(h)}" fill="none" stroke="var(--soft)"/>` +
      text(m + w / 2, top + h + 18, C.ticks[0]) +
      text(m - 7, top + h / 2 + 5, C.ticks[1], 'end') +
      (C.turn
        ? text(m, top + h + 18, '0') +
          text(m + w, top + h + 18, '2π') +
          text(m - 7, top + 10, '0', 'end') +
          text(m - 7, top + h, 'π', 'end')
        : text(m, top + h + 18, '−3') +
          text(m + w, top + h + 18, '3') +
          text(m - 4, top + 10, '1.5', 'end') +
          text(m - 4, top + h, '−1.5', 'end'));
    // 每種座標一列，用 g 量的那幾欄應該都相同
    const n = (x) => (x > 999 ? '很大' : x.toFixed(2)),
      rows = (fn) =>
        Object.entries(CHARTS)
          .map(
            ([k, c]) => `<tr${k === st.chart ? ' class="on"' : ''}><th>${c.name}</th>${fn(c)}</tr>`,
          )
          .join(''),
      pair = (c, q) => {
        const [a, d] = globe.lengths(c, q);
        return `<td>${n(a)}</td><td class="same">${n(d)}</td>`;
      };
    let read;
    if (walk) {
      const hands = range(-0.28, 0.28, 0.02).map((x) => globe.exp(st.man, [x, 0]));
      read =
        '<tr><th rowspan="2"></th><td rowspan="2">分量矩陣</td><td colspan="2">兩手的距離</td></tr><tr><td>在圖上量</td><td>用 g 量</td></tr>' +
        rows((c) => {
          const G = c.g(c.to(st.man[0]));
          return `<td>${math(`\\begin{pmatrix}${G[0].toFixed(2)}&0\\\\0&${G[1].toFixed(2)}\\end{pmatrix}`)}</td>${pair(c, hands)}`;
        });
    } else
      read =
        '<tr><th rowspan="2"></th><td colspan="2" style="color:var(--blue)">畫出的路徑</td><td colspan="2" style="color:var(--red)">最短路徑</td></tr><tr><td>在圖上量</td><td>用 g 量</td><td>在圖上量</td><td>用 g 量</td></tr>' +
        rows((c) => pair(c, st.path) + pair(c, red));
    return { ball: b, plan, read: `<tbody>${read}</tbody>`, size: [w + m + 14, h + top + 24] };
  },
  html() {
    const d = globe.draw(globe.start(), (s) => `\\(${s}\\)`),
      [W, H] = d.size.map((n) => n.toFixed(0)),
      seg = (key, label, q) =>
        `<div class="seg" role="group" aria-label="${label}">${q.map(([v, t], i) => `<button type="button" data-${key}="${v}" aria-pressed="${!i}">${t}</button>`).join('')}</div>`;
    return `<div class="globe">${seg('mode', '操作方式', [
      ['walk', '移動小人'],
      ['path', '畫路徑'],
    ])}<div class="metric"><figure><svg class="ball" tabindex="0" role="img" aria-label="球面，可拖曳小人或畫路徑" viewBox="0 0 300 300" style="max-width:300px">${d.ball}</svg><input class="spin" type="range" min="0" max="6.28" step="0.01" value="3.14" aria-label="轉動球面"><figcaption>球面（拖曳操作，滑桿轉動球面）</figcaption></figure><figure>${seg(
      'chart',
      '座標',
      Object.entries(CHARTS).map(([k, c]) => [k, c.name]),
    )}<svg class="plan" role="img" aria-label="在選定座標下的樣子" viewBox="0 0 ${W} ${H}" style="max-width:${W}px">${d.plan}</svg><figcaption>同樣的東西在選定座標下的樣子</figcaption></figure></div><table>${d.read}</table></div>`;
  },
  init(box) {
    const st = globe.start(),
      $ = (s) => box.querySelector(s),
      ball = $('.ball'),
      math = (s) => window.katex?.renderToString(s) ?? '';
    const draw = () => {
      const d = globe.draw(st, math);
      ball.innerHTML = d.ball;
      $('.plan').innerHTML = d.plan;
      $('table').innerHTML = d.read;
      for (const k of ['mode', 'chart'])
        for (const b of box.querySelectorAll(`[data-${k}]`))
          b.setAttribute('aria-pressed', b.dataset[k] === st[k]);
    };
    // 圖上的位置所對應的、面向觀看者的點；在球面外時取邊緣上最近的點
    const where = (e) => {
      const r = ball.getBoundingClientRect(),
        k = 300 / r.width;
      let x = ((e.clientX - r.left) * k - 150) / globe.r,
        y = (150 - (e.clientY - r.top) * k) / globe.r;
      const d = Math.hypot(x, y) / 0.995;
      if (d > 1) [x, y] = [x / d, y / d];
      const [X, Y, Z] = globe.axes(st.lon);
      return norm3(lin3(lin3(X, x, Y, y), 1, Z, Math.sqrt(Math.max(0, 1 - x * x - y * y))));
    };
    for (const k of ['mode', 'chart'])
      for (const b of box.querySelectorAll(`[data-${k}]`))
        b.addEventListener('click', () => {
          st[k] = b.dataset[k];
          draw();
        });
    $('.spin').addEventListener('input', (e) => {
      st.lon = +e.target.value;
      draw();
    });
    let on = false,
      old = null;
    ball.addEventListener('pointerdown', (e) => {
      on = true;
      ball.setPointerCapture(e.pointerId);
      e.preventDefault();
      const q = where(e);
      if (st.mode === 'walk') st.man = globe.carry(st.man, q);
      else {
        old = st.path;
        st.path = [q];
      }
      draw();
    });
    ball.addEventListener('pointermove', (e) => {
      if (!on) return;
      const q = where(e);
      if (st.mode === 'walk') st.man = globe.carry(st.man, q);
      else if (Math.hypot(...sub3(q, st.path.at(-1))) > 0.03) st.path.push(q);
      draw();
    });
    for (const n of ['pointerup', 'pointercancel'])
      ball.addEventListener(n, () => {
        if (on && st.mode === 'path' && st.path.length < 2) st.path = old; // 只點一下不算畫路徑
        on = false;
        draw();
      });
    ball.addEventListener('keydown', (e) => {
      const d = {
        ArrowLeft: [-0.1, 0],
        ArrowRight: [0.1, 0],
        ArrowUp: [0, 0.1],
        ArrowDown: [0, -0.1],
      }[e.key];
      if (!d || st.mode !== 'walk') return;
      e.preventDefault();
      const [X, Y] = globe.axes(st.lon);
      st.man = globe.carry(st.man, norm3(lin3(st.man[0], 1, lin3(X, d[0], Y, d[1]), 1)));
      draw();
    });
  },
};
(window.CHAPTERS ??= {}).dg = {
  html: String.raw`
<section><h1>微分幾何</h1>
<p>只有下列符號在整份筆記中意義固定；其他符號都只在宣告它的定義、命題、例或段落內有效。</p>
<ul id="dg-symbols" data-toc="符號">
<li id="dg-sym-tangent">對光滑流形 \(M\) 與點 \(p\in M\)，\(T_pM\) 是 \(M\) 在 \(p\) 的切空間，\(T_p^*M\) 是其對偶空間。</li>
<li id="dg-sym-fields">對光滑流形 \(M\)，\(C^\infty(M)\) 是光滑函數 \(M\to\mathbb R\) 的全體，\(\mathfrak X(M)\) 是光滑向量場 \({\mathbf X}:p\mapsto {\mathbf X}_p\in T_pM\) 的全體，\(\Omega^1(M)\) 是光滑餘向量場 \(\alpha:p\mapsto\alpha_p\in T_p^*M\) 的全體。對 \(f\in C^\infty(M)\) 與 \({\mathbf X}\in\mathfrak X(M)\)，\(f{\mathbf X}\in\mathfrak X(M)\) 是向量場 \(p\mapsto f(p)\,{\mathbf X}_p\)，\({\mathbf X}(f)\in C^\infty(M)\) 是函數 \(p\mapsto\)「\(f\) 在 \(p\) 沿 \({\mathbf X}_p\) 的方向導數」。</li>
<li id="dg-sym-chart">對 \(n\) 維光滑流形的座標卡 \((U,(x^1,\dots,x^n))\)，\(\frac{\boldsymbol\partial}{\boldsymbol\partial x^i}\in\mathfrak X(U)\) 是座標向量場，\(dx^i\in\Omega^1(U)\) 是座標函數 \(x^i\) 的微分；對 \(f\in C^\infty(U)\)，\(\frac{\partial f}{\partial x^i}=\frac{\boldsymbol\partial}{\boldsymbol\partial x^i}(f)\)。</li>
<li id="dg-sym-delta">\(\delta_{ij}\) 與 \(\delta^i{}_j\) 在 \(i=j\) 時為 \(1\)，否則為 \(0\)。</li>
<li>向量與向量場用粗體，純量與分量用一般字體。</li></ul></section>

<section class="part" id="dg-part-1"><h2>第一篇　半黎曼幾何</h2></section>

<section id="dg-tensor"><h2>{#}　張量</h2>

<h3 id="dg-tensor-1">一點上的張量</h3>
<div class="def" id="dg-def-tensor" data-toc="定義 {#}　張量"><p><b>定義 {#}（張量）</b>　設 \(R\) 為交換環，\(V\) 為 \(R\)-模，\(V^*=\mathrm{Hom}_R(V,R)\)，\(r,s\ge0\) 為整數。\(V\) 上的 \((r,s)\)-<b>張量</b>（tensor）定義為 \(R\)-多重線性映射 \(A:(V^*)^r\times V^s\to R\)。</p>
<p>設 \(V\) 有基底 \(\{{\mathbf b}_1,\dots,{\mathbf b}_n\}\)。<span data-dep="+張量→張量的分量">\(A\)</span> 在這個基底下的<b data-one data-term="張量的分量">分量</b>定義為 \[ A^{i_1\dots i_r}{}_{j_1\dots j_s}=A({\mathbf b}^{i_1},\dots,{\mathbf b}^{i_r},{\mathbf b}_{j_1},\dots,{\mathbf b}_{j_s})\in R \] 其中 \(\{{\mathbf b}^1,\dots,{\mathbf b}^n\}\) 是對偶基底。</p></div>
<div class="ex" id="dg-tensor-examples" data-toc="例 {#}　各類型張量" data-sym="\(\alpha\in V^*\)；\(n\) 為 \(V\) 的維數；\(m\) 為正整數"><p><b>例 {#}（各類型張量的範例）</b>　以下都是 \(V=\mathbb R^n\) 上的<a href="#dg-def-tensor">張量</a>，\(\{{\mathbf e}_1,\dots,{\mathbf e}_n\}\) 為標準基底，\({\mathbf u}=\sum_{i=1}^nu^i{\mathbf e}_i\)、\({\mathbf v}=\sum_{i=1}^nv^i{\mathbf e}_i\)。</p><ul>
<li>向量 \({\mathbf v}\in V\) 給出的映射 \(V^*\to\mathbb R,\ \alpha\mapsto\alpha({\mathbf v})\) 是 \((1,0)\)-張量，分量為 \(v^i\)。</li>
<li>設 \(a_1,\dots,a_n\in\mathbb R\)，線性泛函 \(V\to\mathbb R,\ {\mathbf v}\mapsto\sum_{i=1}^na_iv^i\) 是 \((0,1)\)-張量，分量為 \(a_i\)。</li>
<li>映射 \(V^*\times V\to\mathbb R,\ (\alpha,{\mathbf v})\mapsto\alpha({\mathbf v})\) 是 \((1,1)\)-張量，在任何基底下分量都是 \(\delta^i{}_j\)。</li>
<li>內積 \(V\times V\to\mathbb R,\ ({\mathbf u},{\mathbf v})\mapsto\sum_{i=1}^nu^iv^i\) 是 \((0,2)\)-張量，分量為 \(\delta_{ij}\)。</li>
<li>雙線性乘法 \(\mu:V\times V\to V\) 給出的映射 \(V^*\times V\times V\to\mathbb R,\ (\alpha,{\mathbf u},{\mathbf v})\mapsto\alpha(\mu({\mathbf u},{\mathbf v}))\) 是 \((1,2)\)-張量，分量是滿足 \(\mu({\mathbf e}_i,{\mathbf e}_j)=\sum_{k=1}^nc^k{}_{ij}\,{\mathbf e}_k\) 的 \(c^k{}_{ij}\in\mathbb R\)，例如 \(\mathbb R^3\) 的外積（cross product），以及 \(m\times m\) 實矩陣空間 \(\mathrm{Mat}_m(\mathbb R)\cong\mathbb R^{m^2}\) 上的矩陣乘法。</li>
<li id="dg-ex-det">\(n=3\) 時，行列式 \(\det:V\times V\times V\to\mathbb R\) 是 \((0,3)\)-張量，分量 \(\varepsilon_{ijk}=\det({\mathbf e}_i,{\mathbf e}_j,{\mathbf e}_k)\) 在 \((i,j,k)\) 是 \((1,2,3)\) 的排列時是該排列的正負號，否則為 \(0\)。</li></ul></div>

<h3 id="dg-tensor-2">張量場</h3>
<div class="def" id="dg-def-tensor-field" data-toc="定義 {#}　張量場"><p><b>定義 {#}（張量場）</b>　令 \(M\) 為 \(n\) 維<span data-dep="+">光滑流形</span>，\(r,s\ge0\) 為整數。\(C^\infty(M)\)-模 <span data-dep="~向量場">\(\mathfrak X(M)\)</span> 的對偶是 <a href="#dg-sym-fields">\(\Omega^1(M)\)</a>。\(M\) 上的 \((r,s)\)-<b>張量場</b>（tensor field）定義為 \(C^\infty(M)\)-模 \(\mathfrak X(M)\) 上的 \((r,s)\)-<a href="#dg-def-tensor" data-dep="~">張量</a>，即 \(C^\infty(M)\)-多重線性映射 <a href="#dg-sym-fields">\(A:\Omega^1(M)^r\times\mathfrak X(M)^s\to C^\infty(M)\)</a>。</p></div>
<div class="thm" id="dg-prop-value" data-toc="命題 {#}　張量場在一點的值"><p><b>命題 {#}（張量場在一點的值）</b>　設 \(A\) 為 \(n\) 維光滑流形 \(M\) 上的 \((r,s)\)-<a href="#dg-def-tensor-field">張量場</a>，\(p\in M\)。存在唯一的 \(T_pM\) 上的 \((r,s)\)-<a href="#dg-def-tensor">張量</a> \(A_p\)，使得對所有 \(\alpha^1,\dots,\alpha^r\in\Omega^1(M)\) 與 \({\mathbf X}_1,\dots,{\mathbf X}_s\in\mathfrak X(M)\)， \[ A(\alpha^1,\dots,\alpha^r,{\mathbf X}_1,\dots,{\mathbf X}_s)(p)=A_p\big(\alpha^1_p,\dots,\alpha^r_p,({\mathbf X}_1)_p,\dots,({\mathbf X}_s)_p\big) \] ［<a href="#dg-ref-2">2</a>，Rem. 1.147］</p></div>
<div class="def" id="dg-def-components" data-toc="定義 {#}　張量場的值與分量" data-sym="\(p\in U\)"><p><b>定義 {#}（張量場的值與分量）</b>　設 \(A\) 為 \(n\) 維光滑流形 \(M\) 上的 \((r,s)\)-<span data-dep="+">張量場</span>。<a href="#dg-prop-value" data-dep="~張量→張量場的值">{##}</a> 的 \(A_p\) 稱為 \(A\) 在 \(p\) 的<b data-one data-term="張量場的值">值</b>。\(A\) 在<a href="#dg-sym-chart" data-dep="+→張量場的分量">座標卡</a> \((U,(x^1,\dots,x^n))\) 中的<b data-one data-term="張量場的分量">分量</b>，在每一點 \(p\in U\) 定義為 <span data-dep="=張量場的值→張量場的分量">\(A_p\)</span> 在基底 \(\left\{\frac{\boldsymbol\partial}{\boldsymbol\partial x^1}\big|_p,\dots,\frac{\boldsymbol\partial}{\boldsymbol\partial x^n}\big|_p\right\}\) 下的<span data-dep="=張量的分量→張量場的分量">分量</span>。</p></div>
<div class="thm" id="dg-prop-change" data-toc="命題 {#}　座標變換"><p><b>命題 {#}（座標變換）</b>　設 \(A\) 為 \(n\) 維光滑流形 \(M\) 上的 \((r,s)\)-<a href="#dg-def-tensor-field">張量場</a>，\((U,(x^1,\dots,x^n))\) 與 \((U,(y^1,\dots,y^n))\) 為<a href="#dg-sym-chart">座標卡</a>。設 \(A\) 在兩者中的<a href="#dg-def-components">分量</a>依序是 \(A^{i_1\dots i_r}{}_{j_1\dots j_s}\) 與 \(\widetilde A^{k_1\dots k_r}{}_{l_1\dots l_s}\)，則 \[ \widetilde A^{k_1\dots k_r}{}_{l_1\dots l_s}=\sum_{i_1,\dots,i_r=1}^n\ \sum_{j_1,\dots,j_s=1}^n\frac{\partial y^{k_1}}{\partial x^{i_1}}\cdots\frac{\partial y^{k_r}}{\partial x^{i_r}}\,\frac{\partial x^{j_1}}{\partial y^{l_1}}\cdots\frac{\partial x^{j_s}}{\partial y^{l_s}}\,A^{i_1\dots i_r}{}_{j_1\dots j_s} \] \(A\) 是 \((0,2)\)-張量場時， \[ \widetilde A_{kl}=\sum_{i=1}^n\sum_{j=1}^n\frac{\partial x^i}{\partial y^k}\,\frac{\partial x^j}{\partial y^l}\,A_{ij} \]</p></div>
<div class="ex" id="dg-ex-fields" data-toc="例 {#}　張量場" data-sym="\({\mathbf X}\in\mathfrak X(M)\)"><p><b>例 {#}（張量場的範例）</b>　設 \(M\) 為 \(n\) 維光滑流形，以下都是 \(M\) 上的<a href="#dg-def-tensor-field">張量場</a>。</p><ul>
<li>函數 <a href="#dg-sym-fields">\(f\in C^\infty(M)\)</a> 的微分 \(df:\mathfrak X(M)\to C^\infty(M),\ {\mathbf X}\mapsto {\mathbf X}(f)\) 是 \((0,1)\)-張量場，在<a href="#dg-sym-chart">座標卡</a> \((U,(x^1,\dots,x^n))\) 中分量為 \(\frac{\partial f}{\partial x^i}\)。</li>
<li>\(M\) 上的<a href="#dg-def-metric">度規</a> \(g:\mathfrak X(M)\times\mathfrak X(M)\to C^\infty(M)\) 是 \((0,2)\)-張量場。</li></ul></div>

<h3 id="dg-tensor-3">李括號</h3>
<div class="def" id="dg-def-bracket" data-toc="定義 {#}　李括號"><p><b>定義 {#}（李括號）</b>　設 \(M\) 為<span data-dep="+">光滑流形</span>，<a href="#dg-sym-fields">\({\mathbf X},{\mathbf Y}\in\mathfrak X(M)\)</a>。\({\mathbf X}\) 與 \({\mathbf Y}\) 的<b data-one>李括號</b>（Lie bracket）\([{\mathbf X},{\mathbf Y}]\in\mathfrak X(M)\) 定義為滿足下式的<span data-dep="~">向量場</span>：對所有 \(h\in C^\infty(M)\)， \[ [{\mathbf X},{\mathbf Y}](h)={\mathbf X}({\mathbf Y}(h))-{\mathbf Y}({\mathbf X}(h)) \]</p></div>
<div class="ex" id="dg-ex-bracket" data-toc="例 {#}　李括號不是張量場"><p><b>例 {#}（李括號不是張量場）</b>　設 \(M\) 為光滑流形。<a href="#dg-def-bracket">李括號</a>給出的映射 \(\Omega^1(M)\times\mathfrak X(M)^2\to C^\infty(M),\ (\alpha,{\mathbf X},{\mathbf Y})\mapsto\alpha([{\mathbf X},{\mathbf Y}])\) 不是<a href="#dg-def-tensor-field">張量場</a>：對 \(f\in C^\infty(M)\)， \[ \alpha([f{\mathbf X},{\mathbf Y}])=f\,\alpha([{\mathbf X},{\mathbf Y}])-{\mathbf Y}(f)\,\alpha({\mathbf X}) \] 所以它對 \({\mathbf X}\) 不是 \(C^\infty(M)\)-線性。</p></div></section>

<section id="dg-metric"><h2>{#}　度規</h2>

<h3 id="dg-metric-1">度規與號差</h3>
<div class="def" id="dg-def-metric" data-toc="定義 {#}　度規"><p><b>定義 {#}（度規）</b>　設 \(M\) 為 \(n\) 維<span data-dep="+">光滑流形</span>。\(M\) 上的<b>度規</b>（metric）定義為 \((0,2)\)-<a href="#dg-def-tensor-field" data-dep="~">張量場</a> \(g\)，使得對每一點 \(p\in M\)，雙線性形式 \(g_p:T_pM\times T_pM\to\mathbb R\) 滿足下列兩個條件。</p><ol>
<li>對稱：對所有 \({\mathbf v},{\mathbf w}\in T_pM\)，\(g_p({\mathbf v},{\mathbf w})=g_p({\mathbf w},{\mathbf v})\)。</li>
<li>非退化：設 \({\mathbf v}\in T_pM\)。若對所有 \({\mathbf w}\in T_pM\)，\(g_p({\mathbf v},{\mathbf w})=0\)，則 \({\mathbf v}=0\)。</li></ol><p>\(g\) 在<a href="#dg-sym-chart" data-dep="-">座標卡</a> \((U,(x^1,\dots,x^n))\) 中的分量為 \(g_{ij}:U\to\mathbb R,\ g_{ij}(p)=g_p\!\left(\frac{\boldsymbol\partial}{\boldsymbol\partial x^i}\big|_p,\frac{\boldsymbol\partial}{\boldsymbol\partial x^j}\big|_p\right)\)。</p></div>
<div class="ex" id="dg-ex-metric" data-toc="例 {#}　各種流形上的度規" data-sym="\(M\) 為光滑流形；\(n\) 為 \(M\) 的維數；\(x^1,\dots,x^n\) 為該項座標卡的座標函數"><p><b>例 {#}（各種流形上的度規）</b>　以下各項的 \(g\) 都是光滑流形 \(M\) 上的<a href="#dg-def-metric">度規</a>，其中 \(p\in M\)，\({\mathbf v},{\mathbf w}\in T_pM\)。在<a href="#dg-sym-chart">座標卡</a> \((U,(x^1,\dots,x^n))\) 中，\(v^i\) 與 \(w^i\) 是滿足 \({\mathbf v}=\sum_{i=1}^nv^i\frac{\boldsymbol\partial}{\boldsymbol\partial x^i}\big|_p\) 與 \({\mathbf w}=\sum_{i=1}^nw^i\frac{\boldsymbol\partial}{\boldsymbol\partial x^i}\big|_p\) 的實數，\((g_{ij})\) 是 \(g\) 的分量排成的矩陣。</p><p>球面的圖在該項說明。其他各項都附一張座標平面的圖。綠色箭頭是一個向量 \({\mathbf v}\in T_pM\)，從點 \(p\) 出發，位移是 \(0.7\,(v^1,v^2)\)。拖曳箭頭的末端會改變 \({\mathbf v}\) 的方向，拖曳 \(p\) 會移到其他點。</p>
<p>藍色曲線由滿足 \(g_p({\mathbf v},{\mathbf v})=1\) 的所有 \({\mathbf v}\) 的末端組成。在歐氏空間中，\(g_p({\mathbf v},{\mathbf v})\) 是 \({\mathbf v}\) 的長度的平方，所以藍色曲線由長度為 \(1\) 的所有向量的末端組成，形狀是圓。藍色曲線在某個方向上離 \(p\) 越近，在該方向上畫得一樣長的箭頭的 \(g_p({\mathbf v},{\mathbf v})\) 就越大。</p>
<p>紅色曲線由滿足 \(g_p({\mathbf v},{\mathbf v})=-1\) 的所有 \({\mathbf v}\) 的末端組成，虛線由滿足 \(g_p({\mathbf v},{\mathbf v})=0\) 的所有 \({\mathbf v}\) 的末端組成。無界的曲線只畫出一段。較淡的曲線是在其他點畫出的同樣曲線。</p><ul>
<li>歐氏空間：\(M=\mathbb R^n\)，\((x^1,\dots,x^n)\) 為標準座標， \[ g_p({\mathbf v},{\mathbf w})=\sum_{i=1}^nv^iw^i, \] \[ (g_{ij})=\begin{pmatrix}1&0&\cdots&0\\0&1&\cdots&0\\\vdots&\vdots&\ddots&\vdots\\0&0&\cdots&1\end{pmatrix} \]<p>圖中 \(n=2\)。</p>${metricBox('euclid')}</li>
<li>極座標下的歐氏平面：\(M=\mathbb R^2\)，\(g\) 與前一項 \(n=2\) 時相同。在極座標 \((x^1,x^2)=(r,\varphi)\)、\(r>0\)、\(0\lt\varphi\lt2\pi\) 中， \[ (g_{ij})=\begin{pmatrix}1&0\\0&r^2\end{pmatrix} \]<p>第二張圖把同一個 \({\mathbf v}\) 與同樣的曲線畫在標準座標中，藍色曲線都成為同樣大小的圓。</p>${metricBox('polar')}</li>
<li>半徑 \(R>0\) 的球面：\(M=\{{\mathbf x}\in\mathbb R^3:|{\mathbf x}|=R\}\)，\(g_p({\mathbf v},{\mathbf w})\) 是 \({\mathbf v},{\mathbf w}\in T_pM\subset\mathbb R^3\) 的歐氏內積。在球座標 \((x^1,x^2)=(\theta,\varphi)\)、\(0\lt\theta\lt\pi\)、\(0\lt\varphi\lt2\pi\) 中， \[ (g_{ij})=\begin{pmatrix}R^2&0\\0&R^2\sin^2\theta\end{pmatrix} \]<p>\(g_p({\mathbf v},{\mathbf w})\) 是 \(\mathbb R^3\) 的內積，它的定義沒有用到 \(M\) 的座標。下面的圖取 \(R=1\)，比較同一個 \(g\) 在三種座標下的分量矩陣。</p><ul>
<li>球座標 \((\theta,\varphi)\)。</li>
<li>換軸的球座標 \((\theta',\varphi')\)：以另一條通過球心的軸所取的球座標。</li>
<li>球極投影 \((x^1,x^2)=\left(\frac{y^1}{1+y^3},\frac{y^2}{1+y^3}\right)\)，其中 \((y^1,y^2,y^3)\) 是 \(\mathbb R^3\) 的標準座標，分量矩陣是 \(\frac4{(1+(x^1)^2+(x^2)^2)^2}\begin{pmatrix}1&0\\0&1\end{pmatrix}\)。</li></ul>
<p>在球面上拖曳小人，或畫一條路徑 \(\gamma:[0,1]\to M\)。換一種座標時，球面上的小人與路徑不變，它們在座標平面上的形狀與分量矩陣會改變。用 \(g\) 量的長度是 \(\int_0^1\sqrt{g_{\gamma(t)}({\boldsymbol\gamma}'(t),{\boldsymbol\gamma}'(t))}\,dt\)，它與座標無關，也與 \(\gamma\) 的參數化無關。球面上連接兩端的最短路徑（紅色）只由 \(g\) 與兩端決定，所以也與座標無關。</p>${globe.html()}</li>
<li>函數圖形：\(f\in C^\infty(\mathbb R^2)\)，\(M=\{(a,b,f(a,b)):a,b\in\mathbb R\}\)，\(g_p({\mathbf v},{\mathbf w})\) 是 \({\mathbf v},{\mathbf w}\in T_pM\subset\mathbb R^3\) 的歐氏內積。在座標 \((x^1,x^2)=(a,b)\) 中， \[ (g_{ij})=\begin{pmatrix}1+\left(\frac{\partial f}{\partial x^1}\right)^2&\frac{\partial f}{\partial x^1}\frac{\partial f}{\partial x^2}\\\frac{\partial f}{\partial x^1}\frac{\partial f}{\partial x^2}&1+\left(\frac{\partial f}{\partial x^2}\right)^2\end{pmatrix}, \] \[ \det(g_{ij})=1+\left(\frac{\partial f}{\partial x^1}\right)^2+\left(\frac{\partial f}{\partial x^2}\right)^2 \]<p>圖中 \(f(a,b)=2e^{-(a^2+b^2)/2}\)。第二張圖是 \(\mathbb R^3\) 中的 \(M\)，同一個 \({\mathbf v}\) 與同樣的曲線畫在切平面上，藍色曲線都成為同樣大小的圓。</p>${metricBox('graph')}</li>
<li>上半平面：\(M=\{(x^1,x^2)\in\mathbb R^2:x^2>0\}\)，\((x^1,x^2)\) 為標準座標， \[ g_p({\mathbf v},{\mathbf w})=\frac{v^1w^1+v^2w^2}{x^2(p)^2}, \] \[ (g_{ij})=\begin{pmatrix}\frac1{(x^2)^2}&0\\0&\frac1{(x^2)^2}\end{pmatrix} \]${metricBox('half')}</li>
<li>對角線上有負數的度規：\(M=\mathbb R^2\)，\((x^1,x^2)\) 為標準座標， \[ g_p({\mathbf v},{\mathbf w})=-v^1w^1+v^2w^2, \] \[ (g_{ij})=\begin{pmatrix}-1&0\\0&1\end{pmatrix} \]${metricBox('minus')}</li>
<li>對角線上都是零的度規：\(M=\mathbb R^2\)，\((x^1,x^2)\) 為標準座標， \[ g_p({\mathbf v},{\mathbf w})=v^1w^2+v^2w^1, \] \[ (g_{ij})=\begin{pmatrix}0&1\\1&0\end{pmatrix} \] 取 \({\mathbf v}=\frac{\boldsymbol\partial}{\boldsymbol\partial x^1}\big|_p\) 與 \({\mathbf w}=\frac{\boldsymbol\partial}{\boldsymbol\partial x^2}\big|_p\)，則 \(g_p({\mathbf v},{\mathbf v})=0\)，而 \(g_p({\mathbf v},{\mathbf w})=1\)。${metricBox('zero')}</li>
<li>由矩陣值函數給出的度規：\(M\subseteq\mathbb R^n\) 為開集，\((x^1,\dots,x^n)\) 為標準座標，函數 \(a_{ij}\in C^\infty(M)\) 使矩陣 \((a_{ij}(p))\) 在每一點 \(p\in M\) 都對稱且可逆， \[ g_p({\mathbf v},{\mathbf w})=\sum_{i=1}^n\sum_{j=1}^na_{ij}(p)\,v^iw^j, \] \[ g_{ij}=a_{ij} \]<p>圖中 \(M=\mathbb R^2\)， \[ (a_{ij})=\begin{pmatrix}-\cos x^1&\sin x^1\\\sin x^1&\cos x^1\end{pmatrix}, \] \[ \det(a_{ij})=-1 \]</p>${metricBox('turn')}</li></ul></div>
<div class="ex" id="dg-ex-not-metric" data-toc="例 {#}　不是度規的張量場" data-sym="\(M\) 為光滑流形"><p><b>例 {#}（不是度規的張量場）</b>　以下各項的 \(A\) 都是光滑流形 \(M\) 上的 \((0,2)\)-<a href="#dg-def-tensor-field">張量場</a>，但不是<a href="#dg-def-metric">度規</a>。座標都是標準座標，\(p\in M\)，\({\mathbf v},{\mathbf w}\in T_pM\)，\(v^i\) 與 \(w^i\) 是 \({\mathbf v}\) 與 \({\mathbf w}\) 在座標向量場下的分量。</p><ul>
<li>非退化但不對稱：\(M=\mathbb R^2\)，\(A_p({\mathbf v},{\mathbf w})=v^1w^2-v^2w^1\)，分量矩陣為 \(\begin{pmatrix}0&1\\-1&0\end{pmatrix}\)。<p>圖是 \(T_pM\)，綠色箭頭是 \({\mathbf v}\)，它的末端可以拖曳。藍色直線由滿足 \(A_p({\mathbf v},{\mathbf w})=1\) 的 \({\mathbf w}\) 組成，紅色直線由滿足 \(A_p({\mathbf w},{\mathbf v})=1\) 的 \({\mathbf w}\) 組成。</p>${metricBox('skew')}</li>
<li>對稱但在每一點都退化：\(M=\mathbb R^2\)，\(A_p({\mathbf v},{\mathbf w})=v^1w^1\)，分量矩陣為 \(\begin{pmatrix}1&0\\0&0\end{pmatrix}\)。\({\mathbf v}=\frac{\boldsymbol\partial}{\boldsymbol\partial x^2}\big|_p\ne0\) 對所有 \({\mathbf w}\in T_pM\) 滿足 \(A_p({\mathbf v},{\mathbf w})=0\)。<p>圖的畫法與<a href="#dg-ex-metric">{##}</a> 相同，\(g\) 換成 \(A\)。</p>${metricBox('rank1')}</li>
<li>對稱但只在一點退化：\(M=\mathbb R\)，\(A_p({\mathbf v},{\mathbf w})=x^1(p)\,v^1w^1\)，分量矩陣為 \(\begin{pmatrix}x^1\end{pmatrix}\)。\(A_p\) 在 \(x^1(p)=0\) 時恆為零，在其他點非退化。<p>圖的橫軸是 \(x^1\)，縱軸是 \(v^1\)，點 \(p\) 可以拖曳，直線是 \(T_pM\)。藍色曲線由滿足 \(A_p({\mathbf v},{\mathbf v})=1\) 的 \({\mathbf v}\) 組成，紅色曲線由滿足 \(A_p({\mathbf v},{\mathbf v})=-1\) 的 \({\mathbf v}\) 組成。</p>${metricBox('line')}</li></ul></div>
<div class="thm" id="dg-prop-sylvester" data-toc="命題 {#}　慣性定理"><p><b>命題 {#}（慣性定理）</b>　設 \(g\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-metric">度規</a>，\(p\in M\)。存在 \(T_pM\) 的基底 \(\{{\mathbf b}_1,\dots,{\mathbf b}_n\}\) 與整數 \(0\le\nu\le n\)，使得 \[ g_p({\mathbf b}_i,{\mathbf b}_j)=\begin{cases}-1,&i=j\le\nu\\+1,&i=j>\nu\\0,&i\ne j\end{cases} \] 且 \(\nu\) 與基底的選擇無關［<a href="#dg-ref-1">1</a>，Prop. 1.1.14］。</p></div>
<div class="def" id="dg-def-signature" data-toc="定義 {#}　號差與指標"><p><b>定義 {#}（號差與指標）</b>　設 \(g\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-metric" data-dep="+">度規</a>，\(p\in M\)，\(\nu\) 為<a href="#dg-prop-sylvester">{##}</a> 的整數。\(\nu\) 稱為 \(g_p\) 的<b data-one>指標</b>（index），正負號組 \((\underbrace{-,\dots,-}_{\nu},\underbrace{+,\dots,+}_{n-\nu})\) 稱為 \(g_p\) 的<b data-one>號差</b>（signature）。</p></div>
<div class="thm" id="dg-prop-constant-signature" data-toc="命題 {#}　連通流形上號差為常數"><p><b>命題 {#}（連通流形上號差為常數）</b>　設 \(g\) 為連通光滑流形 \(M\) 上的度規。在<a href="#dg-sym-chart">座標卡</a>中，\(g\) 的分量矩陣 \((g_{ij}(p))\) 對 \(p\) 連續且可逆，特徵值不會越過零，所以 \(g_p\) 的<a href="#dg-def-signature">號差</a>與 \(p\in M\) 無關。</p></div>
<div class="def" id="dg-def-lorentz" data-toc="定義 {#}　黎曼度規與勞侖茲度規"><p><b>定義 {#}（黎曼度規與勞侖茲度規）</b>　設 \(g\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-metric" data-dep="~">度規</a>，在每一點的<a href="#dg-def-signature" data-dep="=">指標</a>都是 \(\nu\)。\(\nu=0\) 時 \(g\) 稱為<b>黎曼度規</b>（Riemannian metric）；\(n\ge2\) 且 \(\nu=1\) 時稱為<b>勞侖茲度規</b>（Lorentzian metric）；一般的 \(\nu\) 則稱<b>半黎曼度規</b>（semi-Riemannian metric）。</p></div>

<h3 id="dg-lorentz-1">類時、類光與類空</h3>
<div class="def" id="dg-causal" data-toc="定義 {#}　類時、類光、類空"><p><b>定義 {#}（類時、類光、類空）</b>　設 \(g\) 為光滑流形 \(M\) 上的<a href="#dg-def-metric" data-dep="+">度規</a>，\(p\in M\)。非零向量 \({\mathbf v}\in T_pM\) 在 \(g_p({\mathbf v},{\mathbf v})<0\) 時稱為<b>類時</b>（timelike），在 \(g_p({\mathbf v},{\mathbf v})=0\) 時稱為<b>類光</b>（null），在 \(g_p({\mathbf v},{\mathbf v})>0\) 時稱為<b>類空</b>（spacelike）。\(T_pM\) 中<span data-dep="~→光錐">類光</span>向量的全體稱為<b data-one>光錐</b>（light cone）。\(M\) 中的<span data-dep="~→封閉類時曲線">光滑曲線</span>若每一點的切向量都<span data-dep="~→封閉類時曲線">類時</span>（類光、類空），則稱為類時（類光、類空）曲線。類時曲線 \(\gamma:[a,b]\to M\) 若滿足 \(\gamma(a)=\gamma(b)\)，且 \(\boldsymbol\gamma'(b)\) 是 \(\boldsymbol\gamma'(a)\) 的正數倍，則稱為<b>封閉類時曲線</b>（closed timelike curve）。</p></div>

<h3 id="dg-metric-3">等距</h3>
<div class="def" id="dg-def-isometry" data-toc="定義 {#}　等距"><p><b>定義 {#}（等距）</b>　設 \(g\) 與 \(h\) 分別為光滑流形 \(M\) 與 \(N\) 上的<a href="#dg-def-metric" data-dep="+">度規</a>。<b>等距</b>（isometry）定義為微分同胚 \(\phi:M\to N\)，使得對所有 \(p\in M\) 與 \({\mathbf v},{\mathbf w}\in T_pM\)， \[ h_{\phi(p)}\big(d\phi_p({\mathbf v}),d\phi_p({\mathbf w})\big)=g_p({\mathbf v},{\mathbf w}) \] 其中 \(d\phi_p:T_pM\to T_{\phi(p)}N\) 是 \(\phi\) 在 \(p\) 的微分。這樣的 \(\phi\) 存在時，稱 \((M,g)\) 與 \((N,h)\) 等距。</p></div>

<h3 id="dg-metric-4">體積與積分</h3>
<div class="thm" id="dg-prop-volume" data-toc="命題 {#}　體積測度的存在唯一性"><p><b>命題 {#}（體積測度的存在唯一性）</b>　設 \(g\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-metric">度規</a>。存在唯一的博雷爾測度（Borel measure）\(\mu_g\)，使得對每個<a href="#dg-sym-chart">座標卡</a> \((U,(x^1,\dots,x^n))\) 與每個博雷爾集 \(B\subseteq U\)， \[ \mu_g(B)=\int_{x(B)}\sqrt{|\det(g_{ij})|}\;dx^1\cdots dx^n \] 其中 \(g_{ij}\) 為 \(g\) 的分量，\(x(B)\subseteq\mathbb R^n\) 為 \(B\) 在座標下的像。由<a href="#dg-prop-change">{##}</a> 與重積分的變數變換公式，右邊與座標卡的選擇無關。</p></div>
<div class="def" id="dg-def-volume" data-toc="定義 {#}　體積、面積與積分"><p><b>定義 {#}（體積、面積與積分）</b>　設 \(g\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-metric" data-dep="+">度規</a>。<a href="#dg-prop-volume">{##}</a> 的 \(\mu_g\) 稱為 \(g\) 的<b data-one>體積測度</b>（volume measure）。博雷爾集 \(B\subseteq M\) 的<b data-one>體積</b>（volume）定義為 <span data-dep="=體積測度→體積">\(\mu_g(B)\)</span>，<span data-dep="=體積→面積">\(n=2\)</span> 時也稱為<b data-one>面積</b>（area）。函數 \(f:B\to\mathbb R\) 在 \(B\) 上的<b data-one>積分</b>（integral）定義為它對 <span data-dep="=體積測度→積分">\(\mu_g\)</span> 的勒貝格積分（Lebesgue integral）\(\int_Bf\,d\mu_g\)。</p></div></section>

<section id="dg-orthogonal"><h2>{#}　正交性</h2>

<h3 id="dg-lorentz-2">正交補與正交標架</h3>
<div class="def" id="dg-def-perp" data-toc="定義 {#}　正交補" data-sym="\({\mathbf w}\in T_pM\)"><p><b>定義 {#}（正交補）</b>　設 \(g\) 為光滑流形 \(M\) 上的<a href="#dg-def-metric" data-dep="+">度規</a>，\(p\in M\)，\(W\subseteq T_pM\) 為子空間。\(W\) 的<b data-one>正交補</b>（orthogonal complement）定義為 \[ W^\perp=\{{\mathbf w}\in T_pM\mid g_p({\mathbf v},{\mathbf w})=0\ \text{對所有}\ {\mathbf v}\in W\} \] 對 \({\mathbf u}\in T_pM\)，\({\mathbf u}^\perp\) 定義為 \((\mathbb R{\mathbf u})^\perp\)。</p></div>
<div class="thm" id="dg-prop-perp" data-toc="命題 {#}　正交分解"><p><b>命題 {#}（正交分解）</b>　設 \(g\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-metric">度規</a>，\(p\in M\)，\(W\subseteq T_pM\) 為子空間，\(W^\perp\) 為其<a href="#dg-def-perp">正交補</a>。</p><ol>
<li>\(\dim W+\dim W^\perp=n\)，且 \((W^\perp)^\perp=W\)。</li>
<li>\(T_pM=W\oplus W^\perp\) 的充分必要條件是 \(g_p\) 限制在 \(W\) 上非退化。這時 \(g_p\) 限制在 \(W^\perp\) 上也非退化，而且 \(g_p\) 的<a href="#dg-def-signature">指標</a>等於它限制在 \(W\) 與 \(W^\perp\) 上的指標之和。</li>
<li>設 \(g\) 為<a href="#dg-def-lorentz">勞侖茲度規</a>，\({\mathbf u}\in T_pM\) <a href="#dg-causal">類時</a>，則 \(T_pM=\mathbb R{\mathbf u}\oplus{\mathbf u}^\perp\)，且 \(g_p\) 限制在 \({\mathbf u}^\perp\) 上正定［<a href="#dg-ref-3">3</a>，Prop. 1.6、Cor. 1.7、Thm. 1.9］。</li></ol></div>
<div class="def" id="dg-def-frame" data-toc="定義 {#}　正交標架"><p><b>定義 {#}（正交標架）</b>　設 \(g\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-metric" data-dep="+">度規</a>，\(U\subseteq M\) 為開集。\(U\) 上的<b>正交標架</b>（orthonormal frame）定義為<span data-dep="~">向量場</span>的集合 \(\{{\mathbf b}_1,\dots,{\mathbf b}_n\}\subseteq\mathfrak X(U)\)，使得在 \(U\) 的每一點，\(i\ne j\) 時 \(g({\mathbf b}_i,{\mathbf b}_j)=0\)，而 \(g({\mathbf b}_i,{\mathbf b}_i)\) 等於 \(1\) 或 \(-1\)。</p></div>
<div class="thm" id="dg-prop-frame" data-toc="命題 {#}　正交標架的局部存在性"><p><b>命題 {#}（正交標架的局部存在性）</b>　設 \(g\) 為光滑流形 \(M\) 上的<a href="#dg-def-metric">度規</a>。每個 \(p\in M\) 都有開鄰域 \(U\)，使得 \(U\) 上存在<a href="#dg-def-frame">正交標架</a>。</p></div>
<div class="ex" id="dg-ex-frame" data-toc="例 {#}　沒有整體正交標架的球面"><p><b>例 {#}（沒有整體正交標架的球面）</b>　設 \(g\) 為二維球面 \(S^2\) 上的<a href="#dg-def-metric">度規</a>。\(S^2\) 上的每個連續向量場都在某一點為零，而<a href="#dg-def-frame">正交標架</a>中的向量場處處不為零，所以整個 \(S^2\) 上沒有正交標架。</p></div>

<h3 id="dg-orthogonal-2">跡</h3>
<div class="def" id="dg-def-trace" data-toc="定義 {#}　跡與長度平方"><p><b>定義 {#}（跡與長度平方）</b>　設 \(g\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-metric" data-dep="+">度規</a>，\(A\) 為 \(M\) 上的 \((0,2)\)-<a href="#dg-def-tensor-field" data-dep="+">張量場</a>。對 \(p\in M\)，設 \(\{{\mathbf b}_1,\dots,{\mathbf b}_n\}\) 為<a href="#dg-prop-sylvester">{##}</a> 的基底。\(A\) 對 \(g\) 的<b data-one>跡</b>（trace）\(\mathrm{tr}A\) 與<b data-one>長度平方</b> \(|A|^2\) 定義為 \(M\) 上的函數 \[ (\mathrm{tr}A)(p)=\sum_{i=1}^ng_p({\mathbf b}_i,{\mathbf b}_i)\,A_p({\mathbf b}_i,{\mathbf b}_i) \] \[ |A|^2(p)=\sum_{i=1}^n\sum_{j=1}^ng_p({\mathbf b}_i,{\mathbf b}_i)\,g_p({\mathbf b}_j,{\mathbf b}_j)\,A_p({\mathbf b}_i,{\mathbf b}_j)^2 \]</p></div>
<div class="thm" id="dg-prop-trace" data-toc="命題 {#}　跡與長度平方的分量表示式"><p><b>命題 {#}（跡與長度平方的分量表示式）</b>　設 \(g,A\) 如<a href="#dg-def-trace">{##}</a>。\(\mathrm{tr}A\) 與 \(|A|^2\) 與基底的選擇無關。在<a href="#dg-sym-chart">座標卡</a> \((U,(x^1,\dots,x^n))\) 中，設 \(A_{ij}\) 為 \(A\) 的分量，\((g^{ij})\) 為 \(g\) 的分量矩陣的逆矩陣，則 \[ \mathrm{tr}A=\sum_{i=1}^n\sum_{j=1}^ng^{ij}A_{ij},\qquad|A|^2=\sum_{i,j,k,l=1}^ng^{ik}g^{jl}A_{ij}A_{kl} \]</p></div>

<h3 id="dg-metric-2">子流形上的限制</h3>
<div class="def" id="dg-def-restriction" data-toc="定義 {#}　度規在子流形上的限制"><p><b>定義 {#}（度規在子流形上的限制）</b>　設 \(g\) 為光滑流形 \(M\) 上的<a href="#dg-def-metric" data-dep="+">度規</a>，\(N\subseteq M\) 為<span data-dep="+">子流形</span>。\(g\) 在 \(N\) 上的<b data-one data-term="度規的限制">限制</b>（restriction）定義為映射 \(p\mapsto g_p|_{T_pN\times T_pN}\)，其中 \(p\in N\)。</p></div>
<div class="thm" id="dg-prop-restriction" data-toc="命題 {#}　限制是度規的條件"><p><b>命題 {#}（限制是度規的條件）</b>　設 \(g\) 為光滑流形 \(M\) 上的<a href="#dg-def-metric">度規</a>，\(N\subseteq M\) 為子流形。</p><ol><li>\(g\) 在 \(N\) 上的<a href="#dg-def-restriction">限制</a>是 \(N\) 上的度規的充分必要條件是：對每個 \(p\in N\)，\(T_pN\cap(T_pN)^\perp=\{0\}\)，其中 \((T_pN)^\perp\) 是<a href="#dg-def-perp">正交補</a>。</li><li>\(g\) 為<a href="#dg-def-lorentz">黎曼度規</a>時，限制也是黎曼度規。</li></ol></div>
<div class="ex" id="dg-ex-null" data-toc="例 {#}　度規限制到子流形後退化"><p><b>例 {#}（度規限制到子流形後退化的範例）</b>　設 \((x^1,x^2)\) 為 \(\mathbb R^2\) 的標準座標，\(g\) 為 \(\mathbb R^2\) 上的<a href="#dg-def-lorentz">勞侖茲度規</a>，分量矩陣是 \[ (g_{ij})=\begin{pmatrix}-1&0\\0&1\end{pmatrix} \] 設 \(N=\{(x^1,x^2)\in\mathbb R^2\mid x^1=x^2\}\)。對 \(p\in N\)，\(T_pN\) 由 \({\mathbf v}=\frac{\boldsymbol\partial}{\boldsymbol\partial x^1}\big|_p+\frac{\boldsymbol\partial}{\boldsymbol\partial x^2}\big|_p\) 張成，而 \(g_p({\mathbf v},{\mathbf v})=-1+1=0\)，所以 \(g\) 在 \(N\) 上的<a href="#dg-def-restriction">限制</a>恆為零，不是 \(N\) 上的度規。</p></div></section>

<section id="dg-connection"><h2>{#}　聯絡</h2>

<h3 id="dg-connection-1">聯絡與共變導數</h3>
<div class="def" id="dg-def-connection" data-toc="定義 {#}　聯絡與克氏符號" data-sym="\((U,(x^1,\dots,x^n))\) 為座標卡；\(\Gamma^k_{ij}\) 為克氏符號"><p><b>定義 {#}（聯絡與克氏符號）</b>　設 \(M\) 為 \(n\) 維<span data-dep="+→聯絡">光滑流形</span>。\(M\) 上的<b>聯絡</b>（connection）定義為 \(\mathbb R\)-雙線性映射 <a href="#dg-sym-fields" data-dep="~向量場">\(\nabla:\mathfrak X(M)\times\mathfrak X(M)\to\mathfrak X(M),\ ({\mathbf X},{\mathbf Y})\mapsto\nabla_{\mathbf X}{\mathbf Y}\)</a>，使得對所有 \(f\in C^\infty(M)\) 與 \({\mathbf X},{\mathbf Y}\in\mathfrak X(M)\)， \[ \begin{gathered}\nabla_{f{\mathbf X}}{\mathbf Y}=f\,\nabla_{\mathbf X}{\mathbf Y}\\\nabla_{\mathbf X}(f{\mathbf Y})={\mathbf X}(f)\,{\mathbf Y}+f\,\nabla_{\mathbf X}{\mathbf Y}\end{gathered} \] <span data-dep="+聯絡→克氏符號">它</span>在<a href="#dg-sym-chart" data-dep="+→克氏符號">座標卡</a> \((U,(x^1,\dots,x^n))\) 中的<b data-one>克氏符號</b>（Christoffel symbols）定義為滿足 \[\nabla_{\frac{\boldsymbol\partial}{\boldsymbol\partial x^i}}\frac{\boldsymbol\partial}{\boldsymbol\partial x^j}=\sum_{k=1}^n\Gamma^k_{ij}\,\frac{\boldsymbol\partial}{\boldsymbol\partial x^k} \] 的函數 \(\Gamma^k_{ij}\in C^\infty(U)\)。</p></div>
<div class="thm" id="dg-prop-nabla" data-toc="命題 {#}　聯絡的座標表示式" data-sym="\(X^i\) 為 \({\mathbf X}\) 的分量；\(Y^j\) 為 \({\mathbf Y}\) 的分量"><p><b>命題 {#}（聯絡的座標表示式）</b>　設 \(\nabla\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-connection">聯絡</a>，\(\Gamma^k_{ij}\) 為其在<a href="#dg-sym-chart">座標卡</a> \((U,(x^1,\dots,x^n))\) 中的克氏符號。在 \(U\) 上設 \({\mathbf X}=\sum_{i=1}^nX^i\,\frac{\boldsymbol\partial}{\boldsymbol\partial x^i}\)、\({\mathbf Y}=\sum_{j=1}^nY^j\,\frac{\boldsymbol\partial}{\boldsymbol\partial x^j}\)，則 \[ \nabla_{\mathbf X}{\mathbf Y}=\sum_{k=1}^n\left(\sum_{i=1}^nX^i\,\frac{\partial Y^k}{\partial x^i}+\sum_{i=1}^n\sum_{j=1}^n\Gamma^k_{ij}X^iY^j\right)\frac{\boldsymbol\partial}{\boldsymbol\partial x^k} \]</p></div>
<div class="def" id="dg-def-nabla-tensor" data-toc="定義 {#}　張量場的共變導數" data-sym="\(a,b\) 為求和的指標；\({\mathbf Y}_1,\dots,{\mathbf Y}_s\in\mathfrak X(M)\)；\(\alpha^1,\dots,\alpha^r\in\Omega^1(M)\)"><p><b>定義 {#}（張量場的共變導數）</b>　設 \(\nabla\) 為光滑流形 \(M\) 上的<a href="#dg-def-connection" data-dep="+">聯絡</a>，<span data-dep="~向量場">\({\mathbf X}\in\mathfrak X(M)\)</span>。\(\alpha\in\Omega^1(M)\) 沿 \({\mathbf X}\) 的共變導數 \(\nabla_{\mathbf X}\alpha\in\Omega^1(M)\) 定義為：對所有 \({\mathbf Y}\in\mathfrak X(M)\)， \[ (\nabla_{\mathbf X}\alpha)({\mathbf Y})={\mathbf X}(\alpha({\mathbf Y}))-\alpha(\nabla_{\mathbf X}{\mathbf Y}) \] 設 \(A\) 為 \(M\) 上的 \((r,s)\)-<a href="#dg-def-tensor-field" data-dep="+">張量場</a>。\(A\) 的<b data-one data-term="張量場的共變導數">共變導數</b>（covariant derivative）\(\nabla A\) 定義為映射 \(\Omega^1(M)^r\times\mathfrak X(M)^{s+1}\to C^\infty(M)\)， \[ \begin{aligned}&(\nabla A)(\alpha^1,\dots,\alpha^r,{\mathbf X},{\mathbf Y}_1,\dots,{\mathbf Y}_s)\\&={\mathbf X}\big(A(\alpha^1,\dots,\alpha^r,{\mathbf Y}_1,\dots,{\mathbf Y}_s)\big)\\&\quad-\sum_{a=1}^rA(\alpha^1,\dots,\nabla_{\mathbf X}\alpha^a,\dots,\alpha^r,{\mathbf Y}_1,\dots,{\mathbf Y}_s)\\&\quad-\sum_{b=1}^sA(\alpha^1,\dots,\alpha^r,{\mathbf Y}_1,\dots,\nabla_{\mathbf X}{\mathbf Y}_b,\dots,{\mathbf Y}_s)\end{aligned} \]</p></div>
<div class="thm" id="dg-prop-nabla-tensor" data-toc="命題 {#}　張量場的共變導數的性質"><p><b>命題 {#}（張量場的共變導數的性質）</b>　設 \(\nabla\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-connection">聯絡</a>，\(A\) 為 \(M\) 上的 \((r,s)\)-<a href="#dg-def-tensor-field">張量場</a>。</p><ol><li><a href="#dg-def-nabla-tensor">共變導數</a> \(\nabla A\) 是 \((r,s+1)\)-張量場。</li><li>\(A\) 是 \((0,2)\)-張量場時，在<a href="#dg-sym-chart">座標卡</a> \((U,(x^1,\dots,x^n))\) 中，設 \(A_{ij}\) 為 \(A\) 的分量，\(\Gamma^k_{ij}\) 為 \(\nabla\) 的<a href="#dg-def-connection">克氏符號</a>，則 \[ (\nabla A)_{kij}=\frac{\partial A_{ij}}{\partial x^k}-\sum_{l=1}^n\Gamma^l_{ki}A_{lj}-\sum_{l=1}^n\Gamma^l_{kj}A_{il} \]</li></ol></div>

<h3 id="dg-connection-2">由度規決定的聯絡</h3>
<div class="def" id="dg-def-compatible" data-toc="定義 {#}　無撓與度規相容"><p><b>定義 {#}（無撓與度規相容）</b>　設 \(\nabla\) 為光滑流形 \(M\) 上的<a href="#dg-def-connection" data-dep="~">聯絡</a>。</p><ol><li>對所有 <a href="#dg-sym-fields" data-dep="~向量場→無撓">\({\mathbf X},{\mathbf Y}\in\mathfrak X(M)\)</a>，\(\nabla_{\mathbf X}{\mathbf Y}-\nabla_{\mathbf Y}{\mathbf X}=[{\mathbf X},{\mathbf Y}]\) 時，稱 \(\nabla\) <b>無撓</b>（torsion-free），其中 \([{\mathbf X},{\mathbf Y}]\) 是<a href="#dg-def-bracket" data-dep="=→無撓">李括號</a>。</li><li>設 \(g\) 為 \(M\) 上的<a href="#dg-def-metric" data-dep="+→相容">度規</a>。<a href="#dg-def-nabla-tensor" data-dep="=張量場的共變導數→相容">\(\nabla g\)</a> 為零時，稱 \(\nabla\) 與 \(g\) <b>相容</b>（metric）。</li></ol></div>
<div class="thm" id="dg-thm-levi-civita" data-toc="定理 {#}　無撓且與度規相容的聯絡"><p><b>定理 {#}（無撓且與度規相容的聯絡）</b>　設 \(g\) 為光滑流形 \(M\) 上任意<a href="#dg-def-signature">號差</a>的<a href="#dg-def-metric">度規</a>。存在唯一<a href="#dg-def-compatible">無撓且與 \(g\) 相容</a>的<a href="#dg-def-connection">聯絡</a>［<a href="#dg-ref-1">1</a>，Thm. 1.3.4］。</p></div>
<div class="def" id="dg-def-levi-civita" data-toc="定義 {#}　列維-奇維塔聯絡"><p><b>定義 {#}（列維-奇維塔聯絡）</b>　設 \(g\) 為光滑流形 \(M\) 上的<a href="#dg-def-metric" data-dep="+">度規</a>。<a href="#dg-thm-levi-civita" data-dep="~無撓；~相容；~聯絡">{##}</a> 的聯絡稱為 \(g\) 的<b data-one>列維-奇維塔聯絡</b>（Levi-Civita connection）。</p></div>
<div class="thm" id="dg-christoffel" data-toc="命題 {#}　克氏符號的公式"><p><b>命題 {#}（克氏符號的公式）</b>　設 \(g\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-metric">度規</a>，\(\nabla\) 為其<a href="#dg-def-levi-civita">列維-奇維塔聯絡</a>。在<a href="#dg-sym-chart">座標卡</a> \((U,(x^1,\dots,x^n))\) 中，\(g_{ij}\) 為 \(g\) 的分量，\((g^{ij})\) 為矩陣 \((g_{ij})\) 的逆矩陣，則 \(\nabla\) 的<a href="#dg-def-connection">克氏符號</a>為［<a href="#dg-ref-1">1</a>，Prop. 1.3.9］\[ \Gamma^k_{ij}=\frac12\sum_{l=1}^ng^{kl}\left(\frac{\partial g_{jl}}{\partial x^i}+\frac{\partial g_{il}}{\partial x^j}-\frac{\partial g_{ij}}{\partial x^l}\right) \]</p></div>
<div class="ex" id="dg-ex-polar" data-toc="例 {#}　歐氏平面在極座標下的克氏符號" data-sym="\(p\) 為平面上的點"><p><b>例 {#}（歐氏平面在極座標下的克氏符號）</b>　設 \(g\) 為 \(\mathbb R^2\) 的歐氏度規，\(g_{ij}\) 為其分量，\(\Gamma^k_{ij}\) 為其列維-奇維塔聯絡的<a href="#dg-christoffel">克氏符號</a>。在標準座標下 \(g_{ij}=\delta_{ij}\)，所有 \(\Gamma^k_{ij}=0\)。在極座標 \((x^1,x^2)=(r,\varphi)\) 下，由<a href="#dg-prop-change">{##}</a>，同一個度規的分量矩陣是 \[ (g_{ij})=\begin{pmatrix}1&0\\0&r^2\end{pmatrix} \] 非零的克氏符號為 \[ \Gamma^1_{22}=-r,\qquad\Gamma^2_{12}=\Gamma^2_{21}=\frac1r \] 張量場的分量若在一個座標下全為零，則張量場本身為零，在任何座標下的分量也都為零，故 \(\Gamma^k_{ij}\) 不是張量場的分量。</p>
<p>圖中的圓是 \(r=\frac32\)，藍色是座標向量場在圓上各點的值，紅色是它在點 \(p\) 沿 \(\frac{\boldsymbol\partial}{\boldsymbol\partial \varphi}\) 的共變導數；在 \(\mathbb R^2\) 的標準座標下 \(\Gamma^k_{ij}=0\)，所以紅色向量的標準座標分量，就是藍色向量的標準座標分量對 \(\varphi\) 的導數。</p>
<div class="figs"><figure>${polarFig(0)}<figcaption>藍色 \(\frac{\boldsymbol\partial}{\boldsymbol\partial r}\)，紅色 \(\nabla_{\frac{\boldsymbol\partial}{\boldsymbol\partial \varphi}}\frac{\boldsymbol\partial}{\boldsymbol\partial r}=\frac1r\,\frac{\boldsymbol\partial}{\boldsymbol\partial \varphi}\)</figcaption></figure><figure>${polarFig(1)}<figcaption>藍色 \(\frac{\boldsymbol\partial}{\boldsymbol\partial \varphi}\)，紅色 \(\nabla_{\frac{\boldsymbol\partial}{\boldsymbol\partial \varphi}}\frac{\boldsymbol\partial}{\boldsymbol\partial \varphi}=-r\,\frac{\boldsymbol\partial}{\boldsymbol\partial r}\)</figcaption></figure></div></div>

<h3 id="dg-connection-3">散度</h3>
<div class="def" id="dg-def-divergence" data-toc="定義 {#}　散度"><p><b>定義 {#}（散度）</b>　設 \(g\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-metric" data-dep="+">度規</a>，\(\nabla\) 為其<a href="#dg-def-levi-civita" data-dep="=">列維-奇維塔聯絡</a>。</p><ol><li>設 \(k\ge1\) 為整數，\(A\) 為 \(M\) 上的 \((0,k)\)-<a href="#dg-def-tensor-field" data-dep="+">張量場</a>。\(A\) 的<b data-one>散度</b>（divergence）\(\mathrm{div}A\) 定義為 \((0,k-1)\)-張量場，它在 \(p\in M\) 的值是 \[ \begin{aligned}&(\mathrm{div}A)_p({\mathbf v}_2,\dots,{\mathbf v}_k)\\&=\sum_{i=1}^ng_p({\mathbf b}_i,{\mathbf b}_i)\,(\nabla A)_p({\mathbf b}_i,{\mathbf b}_i,{\mathbf v}_2,\dots,{\mathbf v}_k)\end{aligned} \] 其中 \({\mathbf v}_2,\dots,{\mathbf v}_k\in T_pM\)，\(\nabla A\) 是<a href="#dg-def-nabla-tensor" data-dep="=">共變導數</a>，\(\{{\mathbf b}_1,\dots,{\mathbf b}_n\}\) 是<a href="#dg-prop-sylvester">{##}</a> 的基底。</li><li id="dg-def-div-vector">設 <span data-dep="+向量場">\({\mathbf X}\in\mathfrak X(M)\)</span>。\({\mathbf X}\) 的<b>散度</b> \(\mathrm{div}{\mathbf X}\in C^\infty(M)\) 定義為函數 \(p\mapsto\)「線性映射 \(T_pM\to T_pM,\ {\mathbf v}\mapsto\nabla_{\mathbf v}{\mathbf X}\) 的跡」。</li></ol></div>
<div class="thm" id="dg-prop-divergence" data-toc="命題 {#}　散度的分量表示式"><p><b>命題 {#}（散度的分量表示式）</b>　設 \(g,\nabla\) 如<a href="#dg-def-divergence">{##}</a>。</p><ol><li><a href="#dg-def-divergence">散度</a>與基底的選擇無關。</li><li>設 \(A\) 為 \((0,2)\)-<a href="#dg-def-tensor-field">張量場</a>。在<a href="#dg-sym-chart">座標卡</a> \((U,(x^1,\dots,x^n))\) 中，設 \(A_{ij}\) 為 \(A\) 的分量，\((g^{ij})\) 為 \(g\) 的分量矩陣的逆矩陣，\(\Gamma^k_{ij}\) 為<a href="#dg-christoffel">克氏符號</a>，則 \[ (\mathrm{div}A)_j=\sum_{i=1}^n\sum_{k=1}^ng^{ik}\left(\frac{\partial A_{ij}}{\partial x^k}-\sum_{l=1}^n\Gamma^l_{ki}A_{lj}-\sum_{l=1}^n\Gamma^l_{kj}A_{il}\right) \]</li><li>設 \({\mathbf X}\in\mathfrak X(M)\)，\(\alpha\in\Omega^1(M)\) 對所有 \({\mathbf Y}\in\mathfrak X(M)\) 滿足 \(\alpha({\mathbf Y})=g({\mathbf X},{\mathbf Y})\)，則 \(\mathrm{div}{\mathbf X}=\mathrm{div}\,\alpha\)。</li></ol></div></section>

<section id="dg-transport"><h2>{#}　平行移動</h2>

<h3 id="dg-transport-1">沿曲線的共變導數</h3>
<div class="def" id="dg-parallel" data-toc="定義 {#}　沿曲線的共變導數與平行" data-sym="\(t\in I\)；\(Y^k\) 為 \({\mathbf Y}\) 的分量"><p><b>定義 {#}（沿曲線的共變導數與平行）</b>　設 \(\nabla\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-connection" data-dep="+">聯絡</a>，\(I\subseteq\mathbb R\) 為區間，\(\gamma:I\to M\) 為<span data-dep="+">光滑曲線</span>，\(\boldsymbol\gamma'(t)\in T_{\gamma(t)}M\) 為其切向量，\({\mathbf Y}\) 為沿 \(\gamma\) 的光滑<span data-dep="+向量場→沿曲線的共變導數；~向量場→平行">向量場</span>，即 \({\mathbf Y}(t)\in T_{\gamma(t)}M\)。在<a href="#dg-sym-chart" data-dep="~→沿曲線的共變導數">座標卡</a> \((U,(x^1,\dots,x^n))\) 中，\(\Gamma^k_{ij}\) 為 \(\nabla\) 的<a href="#dg-def-connection" data-dep="=→沿曲線的共變導數">克氏符號</a>，記 \(\gamma^i=x^i\circ\gamma\)、\({\mathbf Y}(t)=\sum_{k=1}^nY^k(t)\,\frac{\boldsymbol\partial}{\boldsymbol\partial x^k}\big|_{\gamma(t)}\)，\({\mathbf Y}\) 沿 \(\gamma\) 的<b data-one data-term="沿曲線的共變導數">共變導數</b>（covariant derivative）定義為 \[ (\nabla_{\boldsymbol\gamma'}{\mathbf Y})(t)=\sum_{k=1}^n\left(\frac{dY^k}{dt}(t)+\sum_{i=1}^n\sum_{j=1}^n\Gamma^k_{ij}(\gamma(t))\,\frac{d\gamma^i}{dt}(t)\,Y^j(t)\right)\frac{\boldsymbol\partial}{\boldsymbol\partial x^k}\Big|_{\gamma(t)} \] 對所有 \(t\in I\) 有 <span data-dep="=沿曲線的共變導數→平行">\((\nabla_{\boldsymbol\gamma'}{\mathbf Y})(t)=0\)</span> 時，稱 \({\mathbf Y}\) 沿 \(\gamma\) <b>平行</b>（parallel）。</p></div>
<div class="thm" id="dg-prop-parallel-field" data-toc="命題 {#}　平行向量場的存在唯一性"><p><b>命題 {#}（平行向量場的存在唯一性）</b>　設 \(\nabla\) 為光滑流形 \(M\) 上的<a href="#dg-def-connection">聯絡</a>，\(I\subseteq\mathbb R\) 為區間，\(\gamma:I\to M\) 為光滑曲線，\(a,b\in I\)。對每個 \({\mathbf v}\in T_{\gamma(a)}M\)，存在唯一沿 \(\gamma\) <a href="#dg-parallel">平行</a>的向量場 \({\mathbf Y}\) 滿足 \({\mathbf Y}(a)={\mathbf v}\)［<a href="#dg-ref-11">11</a>，Thm. 15.11 的證明］。</p></div>

<h3 id="dg-sphere">沿曲線移動向量</h3>
<div class="def" id="dg-def-transport" data-toc="定義 {#}　平行移動"><p><b>定義 {#}（平行移動）</b>　設 \(\nabla\) 為光滑流形 \(M\) 上的<a href="#dg-def-connection" data-dep="+">聯絡</a>，\(I\subseteq\mathbb R\) 為區間，\(\gamma:I\to M\) 為<span data-dep="+">光滑曲線</span>，\(a,b\in I\)。沿 \(\gamma\) 從 \(\gamma(a)\) 到 \(\gamma(b)\) 的<b data-one>平行移動</b>（parallel transport）定義為映射 \(T_{\gamma(a)}M\to T_{\gamma(b)}M,\ {\mathbf v}\mapsto{\mathbf Y}(b)\)，其中 \({\mathbf Y}\) 是<a href="#dg-prop-parallel-field" data-dep="~平行">{##}</a> 中由 \({\mathbf v}\) 決定的<span data-dep="~">向量場</span>。</p></div>
<div class="thm" id="dg-prop-transport" data-toc="命題 {#}　平行移動的性質"><p><b>命題 {#}（平行移動的性質）</b>　設 \(\nabla\) 為光滑流形 \(M\) 上的<a href="#dg-def-connection">聯絡</a>，\(I\subseteq\mathbb R\) 為區間，\(\gamma:I\to M\) 為光滑曲線，\(a,b\in I\)，\(\tau:T_{\gamma(a)}M\to T_{\gamma(b)}M\) 為沿 \(\gamma\) 從 \(\gamma(a)\) 到 \(\gamma(b)\) 的<a href="#dg-def-transport">平行移動</a>。</p><ol><li>\(\tau\) 是線性同構［<a href="#dg-ref-11">11</a>，Thm. 15.11 的證明］。</li><li>設 \(\nabla\) 與 \(M\) 上的<a href="#dg-def-metric">度規</a> \(g\) <a href="#dg-def-compatible">相容</a>，則對所有 \({\mathbf v},{\mathbf w}\in T_{\gamma(a)}M\)，\(g_{\gamma(b)}(\tau({\mathbf v}),\tau({\mathbf w}))=g_{\gamma(a)}({\mathbf v},{\mathbf w})\)［<a href="#dg-ref-11">11</a>，Prop. 15.13］。</li></ol></div>
<div class="ex" id="dg-ex-5-1" data-toc="例 {#}　沿球面緯圈的平行移動" data-sym="\(\Gamma^k_{ij}\) 為 \(g\) 的列維-奇維塔聯絡的克氏符號；\(t\) 為 \(\gamma\) 的參數；\((\theta,\varphi)\) 為球座標；\(\theta_0\) 為常數，滿足 \(0&lt;\theta_0&lt;\pi\)；\({\mathbf Y}\) 為沿 \(\gamma\) 平行的向量場"><p><b>例 {#}（沿球面緯圈的平行移動）</b>　設 \(g\) 為 \(\mathbb R^3\) 的歐氏度規在單位球面 \(S^2\) 上的限制。在球座標 \((x^1,x^2)=(\theta,\varphi)\) 下的分量矩陣是 \[ (g_{ij})=\begin{pmatrix}1&0\\0&\sin^2\theta\end{pmatrix} \] 其列維-奇維塔聯絡非零的<a href="#dg-christoffel">克氏符號</a>為 \(\Gamma^1_{22}=-\sin\theta\cos\theta\)、\(\Gamma^2_{12}=\Gamma^2_{21}=\frac{\cos\theta}{\sin\theta}\)。設 \(0<\theta_0<\pi\)，\(\gamma:[0,2\pi]\to S^2\) 為緯圈 \(\theta(\gamma(t))=\theta_0\)、\(\varphi(\gamma(t))=t\)。沿 \(\gamma\) <a href="#dg-parallel">平行</a>且 \({\mathbf Y}(0)=\frac{\boldsymbol\partial}{\boldsymbol\partial \theta}\big|_{\gamma(0)}\) 的向量場為 \[ {\mathbf Y}(t)=\cos(t\cos\theta_0)\,\frac{\boldsymbol\partial}{\boldsymbol\partial \theta}\Big|_{\gamma(t)}-\frac{\sin(t\cos\theta_0)}{\sin\theta_0}\,\frac{\boldsymbol\partial}{\boldsymbol\partial \varphi}\Big|_{\gamma(t)} \] 繞一圈後，從 \({\mathbf Y}(0)\) 到 \({\mathbf Y}(2\pi)\) 的轉角為 \(2\pi(1-\cos\theta_0)\)（模 \(2\pi\)），等於 \(\gamma\) 所圍球冠 \(\{\theta\le\theta_0\}\) 的<a href="#dg-def-volume">面積</a>。紅色是 \({\mathbf Y}(0)\)，藍色是 \({\mathbf Y}(t)\)。</p>
<div class="fig"><svg id="sp" role="img" aria-label="球面緯圈上平行移動的向量"></svg><div>
<label for="th"><span>\(\theta_0\)</span><output id="oth"></output></label><input type="range" id="th" min="5" max="90" step="1">
<label for="ph"><span>\(t\)</span><output id="oph"></output></label><input type="range" id="ph" min="0" max="360" step="1">
<table><tbody><tr><th>從 \(\frac{\boldsymbol\partial}{\boldsymbol\partial \theta}\big|_{\gamma(t)}\) 到 \({\mathbf Y}(t)\) 的轉角 \(-t\cos\theta_0\)</th><td id="rot"></td></tr><tr><th>從 \({\mathbf Y}(0)\) 到 \({\mathbf Y}(2\pi)\) 的轉角 \(2\pi(1-\cos\theta_0)\)</th><td id="hol"></td></tr></tbody></table></div></div></div></section>

<section id="dg-geodesics"><h2>{#}　測地線</h2>

<h3 id="dg-geodesics-2">測地線方程式</h3>
<div class="def" id="dg-geodesic" data-toc="定義 {#}　測地線"><p><b>定義 {#}（測地線）</b>　設 \(\nabla\) 為光滑流形 \(M\) 上的<a href="#dg-def-connection" data-dep="+">聯絡</a>，\(I\subseteq\mathbb R\) 為區間。\(\nabla\) 的<b>測地線</b>（geodesic）定義為切<span data-dep="~">向量場</span> \(\boldsymbol\gamma'\) 沿 \(\gamma\) <a href="#dg-parallel" data-dep="~">平行</a>的<span data-dep="~">光滑曲線</span> \(\gamma:I\to M\)，即 \(\nabla_{\boldsymbol\gamma'}\boldsymbol\gamma'=0\)。設 \(g\) 為 \(M\) 上的<a href="#dg-def-metric" data-dep="-">度規</a>，\((M,g)\) 的測地線定義為 \(g\) 的<a href="#dg-def-levi-civita" data-dep="-">列維-奇維塔聯絡</a>的測地線。</p></div>
<div class="thm" id="dg-prop-geodesic-eq" data-toc="命題 {#}　測地線方程式"><p><b>命題 {#}（測地線方程式）</b>　設 \(\nabla\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-connection">聯絡</a>，\(I\subseteq\mathbb R\) 為區間，\(\gamma:I\to M\) 為光滑曲線。\(\gamma\) 是 \(\nabla\) 的<a href="#dg-geodesic">測地線</a>的充分必要條件是：在每個<a href="#dg-sym-chart">座標卡</a> \((U,(x^1,\dots,x^n))\) 中，記 \(\gamma^i=x^i\circ\gamma\)，\(\Gamma^k_{ij}\) 為<a href="#dg-def-connection">克氏符號</a>，對 \(k=1,\dots,n\) 與所有使 \(\gamma(t)\in U\) 的 \(t\in I\)， \[ \frac{d^2\gamma^k}{dt^2}(t)+\sum_{i=1}^n\sum_{j=1}^n\Gamma^k_{ij}(\gamma(t))\,\frac{d\gamma^i}{dt}(t)\,\frac{d\gamma^j}{dt}(t)=0 \]</p></div>
<div class="thm" id="dg-thm-geodesic" data-toc="定理 {#}　測地線的存在唯一性"><p><b>定理 {#}（測地線的存在唯一性）</b>　設 \(\nabla\) 為光滑流形 \(M\) 上的<a href="#dg-def-connection">聯絡</a>。</p>
<ol><li>對每個 \(p\in M\) 與 \({\mathbf v}\in T_pM\)，存在唯一的 \(\nabla\) 的<a href="#dg-geodesic">測地線</a> \(\gamma:I\to M\)，\(0\in I\)，滿足 \(\gamma(0)=p\)、\(\boldsymbol\gamma'(0)={\mathbf v}\)，且定義域 \(I\) 最大［<a href="#dg-ref-11">11</a>，Thm. 16.5］。</li>
<li>設 \(\nabla\) 與 \(M\) 上的<a href="#dg-def-metric">度規</a> \(g\) <a href="#dg-def-compatible">相容</a>，\(\gamma:I\to M\) 為測地線，則函數 \(t\mapsto g_{\gamma(t)}(\boldsymbol\gamma'(t),\boldsymbol\gamma'(t))\) 為常數［<a href="#dg-ref-11">11</a>，Prop. 15.12］。</li>
<li>設 \(\gamma:I\to M\) 為非常數的測地線，\(J\subseteq\mathbb R\) 為區間，\(h:J\to I\) 光滑。\(\gamma\circ h\) 是測地線的充分必要條件是存在 \(a,b\in\mathbb R\)，使得對所有 \(t\in J\)，\(h(t)=at+b\)［<a href="#dg-ref-11">11</a>，Exercise 16.2］。</li></ol></div>
<div class="thm" id="dg-prop-causal-geodesic" data-toc="命題 {#}　測地線的類型"><p><b>命題 {#}（測地線的類型）</b>　設 \(g\) 為光滑流形 \(M\) 上的<a href="#dg-def-metric">度規</a>。\((M,g)\) 的非常數<a href="#dg-geodesic">測地線</a>是<a href="#dg-causal">類時、類光、類空</a>曲線其中之一［<a href="#dg-ref-1">1</a>，§2.1］。</p></div>
<div class="def" id="dg-def-geodesic-complete" data-toc="定義 {#}　完備與不完備的測地線"><p><b>定義 {#}（完備與不完備的測地線）</b>　設 \(\nabla\) 為光滑流形 \(M\) 上的<a href="#dg-def-connection" data-dep="+">聯絡</a>，\(\gamma:I\to M\) 為 \(\nabla\) 的<a href="#dg-geodesic" data-dep="~">測地線</a>，定義域 \(I\) 最大，意義如<a href="#dg-thm-geodesic">{##}</a>。\(I=\mathbb R\) 時，\(\gamma\) 稱為<b>完備</b>（complete）；\(I\ne\mathbb R\) 時，\(\gamma\) 稱為<b>不完備</b>（incomplete）。</p></div>
<div class="ex" id="dg-ex-geodesic" data-toc="例 {#}　歐氏空間與球面的測地線" data-sym="\(n\) 為正整數；\(t\) 為 \(\gamma\) 的參數；\((\theta,\varphi)\) 為球座標；\(\theta_0\) 為常數，滿足 \(0&lt;\theta_0&lt;\pi\)；\(\gamma\) 為測地線；\(\nabla\) 為 \(g\) 的列維-奇維塔聯絡"><p><b>例 {#}（歐氏空間與球面的測地線）</b></p><ul>
<li>\(\mathbb R^n\) 的歐氏度規在標準座標下所有<a href="#dg-christoffel">克氏符號</a>為零，所以<a href="#dg-geodesic">測地線</a>是 \(\gamma(t)=p+t{\mathbf v}\)，\(p,{\mathbf v}\in\mathbb R^n\)。</li>
<li>設 \(g\) 為 \(\mathbb R^3\) 的歐氏度規在單位球面 \(S^2\) 上的限制。\(p\in S^2\)、\({\mathbf v}\in T_pS^2\) 且 \(g_p({\mathbf v},{\mathbf v})=1\) 時，滿足 \(\gamma(0)=p\)、\(\boldsymbol\gamma'(0)={\mathbf v}\) 的測地線是大圓 \(\gamma(t)=\cos(t)\,p+\sin(t)\,{\mathbf v}\)。在球座標 \((x^1,x^2)=(\theta,\varphi)\) 下，\(0<\theta_0<\pi\) 的緯圈 \(\theta(\gamma(t))=\theta_0\)、\(\varphi(\gamma(t))=t\) 滿足 \[ \nabla_{\boldsymbol\gamma'}\boldsymbol\gamma'=-\sin\theta_0\cos\theta_0\,\frac{\boldsymbol\partial}{\boldsymbol\partial\theta} \] 所以它是測地線的充分必要條件是 \(\theta_0=\frac\pi2\)，此時它是赤道。圖中藍色是赤道，較小的圓是 \(\theta_0=\frac\pi4\) 的緯圈，紅色是緯圈上的 \(\nabla_{\boldsymbol\gamma'}\boldsymbol\gamma'\)。</li></ul>
<div class="figs">${geodesicFig()}</div></div>

<h3 id="dg-geodesics-3">對稱性與守恆量</h3>
<div class="def" id="dg-def-killing" data-toc="定義 {#}　基靈向量場"><p><b>定義 {#}（基靈向量場）</b>　設 \(g\) 為光滑流形 \(M\) 上的<a href="#dg-def-metric" data-dep="+">度規</a>，\(\nabla\) 為其<a href="#dg-def-levi-civita" data-dep="=">列維-奇維塔聯絡</a>。\(g\) 的<b>基靈向量場</b>（Killing vector field）定義為滿足下式的 <span data-dep="~向量場">\({\mathbf X}\in\mathfrak X(M)\)</span>：對所有 \({\mathbf Y},{\mathbf Z}\in\mathfrak X(M)\)， \[ g(\nabla_{\mathbf Y}{\mathbf X},{\mathbf Z})+g({\mathbf Y},\nabla_{\mathbf Z}{\mathbf X})=0 \]</p></div>
<div class="thm" id="dg-prop-conserved" data-toc="命題 {#}　測地線的守恆量"><p><b>命題 {#}（測地線的守恆量）</b>　設 \(g\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-metric">度規</a>。</p><ol><li>設 \({\mathbf X}\) 為 \(g\) 的<a href="#dg-def-killing">基靈向量場</a>，\(\gamma\) 為 \((M,g)\) 的<a href="#dg-geodesic">測地線</a>，則函數 \(t\mapsto g_{\gamma(t)}({\mathbf X}_{\gamma(t)},\boldsymbol\gamma'(t))\) 為常數，因為在定義中取 \({\mathbf Y}={\mathbf Z}=\boldsymbol\gamma'\) 得 \(g(\nabla_{\boldsymbol\gamma'}{\mathbf X},\boldsymbol\gamma')=0\)。</li><li>設 \(g_{ij}\) 為 \(g\) 在<a href="#dg-sym-chart">座標卡</a> \((U,(x^1,\dots,x^n))\) 中的分量，\(k\in\{1,\dots,n\}\)。\(\frac{\boldsymbol\partial}{\boldsymbol\partial x^k}\) 是 \(g\) 在 \(U\) 上的基靈向量場的充分必要條件是：對所有 \(i,j\)，\(\frac{\partial g_{ij}}{\partial x^k}=0\)［<a href="#dg-ref-4">4</a>，Ch. 5］。</li></ol></div></section>

<section id="dg-curv"><h2>{#}　曲率</h2>

<h3 id="dg-curv-1">曲率張量</h3>
<div class="def" id="dg-curvature" data-toc="定義 {#}　曲率" data-sym="\({\mathbf X},{\mathbf Y},{\mathbf Z}\in\mathfrak X(M)\)"><p><b>定義 {#}（曲率）</b>　設 \(\nabla\) 為光滑流形 \(M\) 上的<a href="#dg-def-connection" data-dep="+">聯絡</a>，\([\cdot,\cdot]\) 為<a href="#dg-def-bracket" data-dep="=">李括號</a>。\(\nabla\) 的<b data-one>曲率</b>（curvature）定義為映射 <a href="#dg-sym-fields" data-dep="~向量場">\(R:\mathfrak X(M)^3\to\mathfrak X(M)\)</a>， \[ R({\mathbf X},{\mathbf Y}){\mathbf Z}=\nabla_{\mathbf X}(\nabla_{\mathbf Y}{\mathbf Z})-\nabla_{\mathbf Y}(\nabla_{\mathbf X}{\mathbf Z})-\nabla_{[{\mathbf X},{\mathbf Y}]}{\mathbf Z} \]</p></div>
<div class="thm" id="dg-prop-curvature-tensor" data-toc="命題 {#}　曲率是張量場" data-sym="\({\mathbf X},{\mathbf Y},{\mathbf Z}\in\mathfrak X(M)\)；\(\alpha\in\Omega^1(M)\)"><p><b>命題 {#}（曲率是張量場）</b>　設 \(R\) 為光滑流形 \(M\) 上<a href="#dg-def-connection">聯絡</a>的<a href="#dg-curvature">曲率</a>。映射 \(\Omega^1(M)\times\mathfrak X(M)^3\to C^\infty(M),\ (\alpha,{\mathbf X},{\mathbf Y},{\mathbf Z})\mapsto\alpha(R({\mathbf X},{\mathbf Y}){\mathbf Z})\) 是 \((1,3)\)-<a href="#dg-def-tensor-field">張量場</a>，所以對 \(p\in M\)，\((R({\mathbf X},{\mathbf Y}){\mathbf Z})_p\) 只由 \({\mathbf X}_p,{\mathbf Y}_p,{\mathbf Z}_p\in T_pM\) 決定。</p></div>
<div class="def" id="dg-def-curvature-value" data-toc="定義 {#}　曲率在一點的值" data-sym="\({\mathbf u},{\mathbf v},{\mathbf w}\in T_pM\)"><p><b>定義 {#}（曲率在一點的值）</b>　設 \(R\) 為光滑流形 \(M\) 上<a href="#dg-def-connection" data-dep="+">聯絡</a>的<a href="#dg-curvature" data-dep="=">曲率</a>，\(p\in M\)。\(R\) 在 \(p\) 的<b data-one data-term="曲率的值">值</b>定義為映射 \(R_p:(T_pM)^3\to T_pM\)，\(R_p({\mathbf u},{\mathbf v}){\mathbf w}=(R({\mathbf X},{\mathbf Y}){\mathbf Z})_p\)，其中 <span data-dep="~向量場">\({\mathbf X},{\mathbf Y},{\mathbf Z}\in\mathfrak X(M)\)</span> 滿足 \({\mathbf X}_p={\mathbf u}\)、\({\mathbf Y}_p={\mathbf v}\)、\({\mathbf Z}_p={\mathbf w}\)。</p></div>

<h3 id="dg-curv-2">里奇曲率與純量曲率</h3>
<div class="def" id="dg-def-ricci" data-toc="定義 {#}　里奇曲率與純量曲率" data-sym="\({\mathbf x}\in T_pM\)；\(S\) 為 \(g\) 的純量曲率"><p><b>定義 {#}（里奇曲率與純量曲率）</b>　設 \(\nabla\) 為光滑流形 \(M\) 上的<a href="#dg-def-connection" data-dep="+→里奇曲率">聯絡</a>，\(R\) 為其<a href="#dg-curvature" data-dep="=→里奇曲率">曲率</a>。\(\nabla\) 的<b data-one>里奇曲率</b>（Ricci curvature）定義為 \((0,2)\)-<a href="#dg-def-tensor-field" data-dep="~→里奇曲率">張量場</a> \(\mathrm{Ric}\)，它在 \(p\in M\) 的值 \(\mathrm{Ric}_p({\mathbf v},{\mathbf w})\)（\({\mathbf v},{\mathbf w}\in T_pM\)）定義為線性映射 <span data-dep="=曲率的值→里奇曲率">\(T_pM\to T_pM,\ {\mathbf x}\mapsto R_p({\mathbf x},{\mathbf v}){\mathbf w}\)</span> 的跡。</p><p>設 \(g\) 為 \(M\) 上的<a href="#dg-def-metric" data-dep="+→純量曲率">度規</a>。\(g\) 的<span data-dep="=→純量曲率">里奇曲率</span>定義為其<a href="#dg-def-levi-civita" data-dep="=→純量曲率">列維-奇維塔聯絡</a>的里奇曲率，\(g\) 的<b data-one>純量曲率</b>（scalar curvature）定義為 \(S=\mathrm{tr}\,\mathrm{Ric}\)，其中 \(\mathrm{tr}\) 是對 \(g\) 的<a href="#dg-def-trace" data-dep="=→純量曲率">跡</a>。</p></div>
<div class="thm" id="dg-prop-ricci" data-toc="命題 {#}　里奇曲率的計算"><p><b>命題 {#}（里奇曲率的計算）</b>　設 \(\nabla\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-connection">聯絡</a>，\(\mathrm{Ric}\) 為其<a href="#dg-def-ricci">里奇曲率</a>。</p><ol><li>在<a href="#dg-sym-chart">座標卡</a> \((U,(x^1,\dots,x^n))\) 中，設 \(R_{ij}\) 為 \(\mathrm{Ric}\) 的分量，\(\Gamma^k_{ij}\) 為 \(\nabla\) 的<a href="#dg-def-connection">克氏符號</a>，則 \[ R_{ij}=\sum_{k=1}^n\left(\frac{\partial\Gamma^k_{ij}}{\partial x^k}-\frac{\partial\Gamma^k_{kj}}{\partial x^i}\right)+\sum_{k=1}^n\sum_{l=1}^n\left(\Gamma^k_{kl}\Gamma^l_{ij}-\Gamma^k_{il}\Gamma^l_{kj}\right) \]</li><li>\(\nabla\) 是<a href="#dg-def-metric">度規</a>的<a href="#dg-def-levi-civita">列維-奇維塔聯絡</a>時，\(\mathrm{Ric}\) 對稱［<a href="#dg-ref-4">4</a>，Ch. 3］。</li></ol></div>
<div class="thm" id="dg-prop-conformal" data-toc="命題 {#}　度規乘上函數後的純量曲率" data-sym="\(S_g\) 為 \(g\) 的純量曲率；\(S_h\) 為 \(h\) 的純量曲率"><p><b>命題 {#}（度規乘上函數後的純量曲率）</b>　設 \(n\ge3\)，\(g\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-metric">度規</a>，\(\psi:M\to(0,\infty)\) 光滑，\(h=\psi^{4/(n-2)}g\)。設 \(S_g,S_h\) 為 \(g,h\) 的<a href="#dg-def-ricci">純量曲率</a>，\(\mathrm{div}(d\psi)\) 為 \(d\psi\) 對 \(g\) 的<a href="#dg-def-divergence">散度</a>，則 \[ S_h=\psi^{-\frac{n+2}{n-2}}\left(S_g\,\psi-\frac{4(n-1)}{n-2}\,\mathrm{div}(d\psi)\right) \] \(M\) 是 \(\mathbb R^3\) 的開子集，\(g\) 是標準內積給出的度規時， \[ S_h=-\frac8{\psi^5}\sum_{i=1}^3\frac{\partial^2\psi}{(\partial x^i)^2} \]</p></div>

<h3 id="dg-tools">測地線偏離</h3>
<div class="thm" id="dg-thm-deviation" data-toc="定理 {#}　測地線偏離" data-sym="\(t\in I\)；\(s\in(-\varepsilon,\varepsilon)\)"><p><b>定理 {#}（測地線偏離）</b>　設 \(\nabla\) 為光滑流形 \(M\) 上<a href="#dg-def-compatible">無撓</a>的<a href="#dg-def-connection">聯絡</a>，\(R\) 為 \(\nabla\) 的<a href="#dg-curvature">曲率</a>，\(I\subseteq\mathbb R\) 為區間，\(\varepsilon>0\)，\(F:(-\varepsilon,\varepsilon)\times I\to M\) 光滑，且對每個 \(s\)，\(t\mapsto F(s,t)\) 是 \(\nabla\) 的<a href="#dg-geodesic">測地線</a>。令 \(\gamma(t)=F(0,t)\)，\({\mathbf J}(t)=\frac{\partial F}{\partial s}(0,t)\in T_{\gamma(t)}M\)，則沿 \(\gamma\) 的<a href="#dg-parallel">共變導數</a>滿足［<a href="#dg-ref-4">4</a>，Ch. 3］ \[ \nabla_{\boldsymbol\gamma'}(\nabla_{\boldsymbol\gamma'}{\mathbf J})=R(\boldsymbol\gamma',{\mathbf J})\boldsymbol\gamma' \] \({\mathbf J}\) 描述鄰近的測地線相對於 \(\gamma\) 的位置。</p></div>

<h3 id="dg-curv-4">愛因斯坦張量</h3>
<div class="def" id="dg-def-einstein" data-toc="定義 {#}　愛因斯坦張量"><p><b>定義 {#}（愛因斯坦張量）</b>　設 \(g\) 為光滑流形 \(M\) 上的<a href="#dg-def-metric" data-dep="+">度規</a>，\(\mathrm{Ric},S\) 為其<a href="#dg-def-ricci" data-dep="=里奇曲率；=純量曲率">里奇曲率與純量曲率</a>。\(g\) 的<b data-one>愛因斯坦張量</b>（Einstein tensor）定義為<span data-dep="~">張量場</span> \(\mathrm{Ric}-\frac12S\,g\)。</p></div>
<div class="thm" id="dg-thm-einstein" data-toc="定理 {#}　愛因斯坦張量的散度為零"><p><b>定理 {#}（愛因斯坦張量的散度為零）</b>　設 \(g\) 為光滑流形 \(M\) 上的<a href="#dg-def-metric">度規</a>，\(\mathrm{Ric},S\) 為其<a href="#dg-def-ricci">里奇曲率與純量曲率</a>。<a href="#dg-def-einstein">愛因斯坦張量</a>與 \(g\) 的<a href="#dg-def-divergence">散度</a>都是零［<a href="#dg-ref-4">4</a>，Ch. 3］： \[ \mathrm{div}\left(\mathrm{Ric}-\tfrac12S\,g\right)=0,\qquad\mathrm{div}\,g=0 \]</p></div></section>

<section id="dg-submanifold"><h2>{#}　子流形的曲率</h2>

<h3 id="dg-initial-1">第二基本形式</h3>
<div class="def" id="dg-def-second" data-toc="定義 {#}　第二基本形式" data-sym="\({\mathbf w}\in T_pN\)"><p><b>定義 {#}（第二基本形式）</b>　設 \(g\) 為光滑流形 \(M\) 上的<a href="#dg-def-metric" data-dep="+">度規</a>，\(\nabla\) 為其<a href="#dg-def-levi-civita" data-dep="=">列維-奇維塔聯絡</a>。設 \(N\subseteq M\) 為餘維數 \(1\) 的<span data-dep="+">子流形</span>，\(g\) 在 \(N\) 上的<a href="#dg-def-restriction" data-dep="=">限制</a> \(h\) 是 \(N\) 上的度規。設 \(\varepsilon\in\{1,-1\}\)，\({\mathbf n}\) 為沿 \(N\) 的光滑<span data-dep="+">向量場</span>，對每個 \(p\in N\)，<span data-dep="=正交補">\({\mathbf n}_p\in(T_pN)^\perp\)</span> 且 \(g_p({\mathbf n}_p,{\mathbf n}_p)=\varepsilon\)。\(N\) 對 \({\mathbf n}\) 的<b data-one>第二基本形式</b>（second fundamental form）\(K\) 定義為 \[ K_p({\mathbf v},{\mathbf w})=g_p(\nabla_{\mathbf v}{\mathbf n},{\mathbf w}),\qquad p\in N,\ {\mathbf v},{\mathbf w}\in T_pN \] 其中 \(\nabla_{\mathbf v}{\mathbf n}\) 是 \({\mathbf n}\) 沿 \(N\) 中一條在 \(p\) 的切向量為 \({\mathbf v}\) 的<span data-dep="~光滑曲線">曲線</span>的<a href="#dg-parallel" data-dep="=">共變導數</a>。</p></div>
<div class="thm" id="dg-thm-gauss" data-toc="定理 {#}　高斯-科達齊方程式"><p><b>定理 {#}（高斯-科達齊方程式）</b>　設 \(M,g,N,h,\varepsilon,{\mathbf n},K\) 如<a href="#dg-def-second">{##}</a>，\(\mathrm{Ric},S\) 為 \(g\) 的<a href="#dg-def-ricci">里奇曲率與純量曲率</a>，\(S_h\) 為 \(h\) 的純量曲率。\(K\) 是 \(N\) 上的對稱 \((0,2)\)-<a href="#dg-def-tensor-field">張量場</a>。令 \(\mathrm{div}K\) 為它對 \(h\) 的<a href="#dg-def-divergence">散度</a>，\(\mathrm{tr}K\) 與 \(|K|^2\) 為它對 \(h\) 的<a href="#dg-def-trace">跡與長度平方</a>，\(A=\mathrm{Ric}-\frac12S\,g\)，則對所有 \(p\in N\) 與 \({\mathbf v}\in T_pN\)［<a href="#dg-ref-8">8</a>，§5］， \[ \begin{gathered}A_p({\mathbf n}_p,{\mathbf n}_p)=\tfrac12\bigl(-\varepsilon S_h-|K|^2+(\mathrm{tr}K)^2\bigr)(p)\\ A_p({\mathbf n}_p,{\mathbf v})=(\mathrm{div}K)_p({\mathbf v})-d(\mathrm{tr}K)_p({\mathbf v})\end{gathered} \]</p></div>

<h3 id="dg-singular-2">膨脹率</h3>
<div class="def" id="dg-def-expansion" data-toc="定義 {#}　膨脹率"><p><b>定義 {#}（膨脹率）</b>　設 \(g\) 為光滑流形 \(M\) 上的<a href="#dg-def-metric" data-dep="+">度規</a>，\(\nabla\) 為其<a href="#dg-def-levi-civita" data-dep="=">列維-奇維塔聯絡</a>。設 \(N\subseteq M\) 為 \(k\) 維<span data-dep="+">子流形</span>，\(g\) 在 \(N\) 上的<a href="#dg-def-restriction" data-dep="=">限制</a> \(h\) 是 \(N\) 上的度規，\({\mathbf m}\) 為沿 \(N\) 的光滑<span data-dep="+">向量場</span>，對每個 \(p\in N\)，<span data-dep="=正交補">\({\mathbf m}_p\in(T_pN)^\perp\)</span>。\({\mathbf m}\) 在 \(p\) 的<b data-one>膨脹率</b>（expansion）定義為 \[ \Theta_{\mathbf m}(p)=\sum_{i=1}^kh_p({\mathbf b}_i,{\mathbf b}_i)\,g_p(\nabla_{{\mathbf b}_i}{\mathbf m},{\mathbf b}_i) \] 其中 \(\{{\mathbf b}_1,\dots,{\mathbf b}_k\}\) 是對 \(h\) 應用<a href="#dg-prop-sylvester">{##}</a> 所得的 \(T_pN\) 的基底，\(\nabla_{{\mathbf b}_i}{\mathbf m}\) 是 \({\mathbf m}\) 沿 \(N\) 中一條在 \(p\) 的切向量為 \({\mathbf b}_i\) 的<span data-dep="~光滑曲線">曲線</span>的<a href="#dg-parallel" data-dep="=">共變導數</a>。</p></div>
<div class="thm" id="dg-prop-expansion" data-toc="命題 {#}　膨脹率的性質" data-sym="\(\Theta_{\mathbf m}\) 為 \({\mathbf m}\) 的膨脹率；\(\Theta_{f{\mathbf m}}\) 為 \(f{\mathbf m}\) 的膨脹率"><p><b>命題 {#}（膨脹率的性質）</b>　設 \(N,{\mathbf m},p\) 如<a href="#dg-def-expansion">{##}</a>。</p><ol><li>\(\Theta_{\mathbf m}(p)\) 與曲線、基底的選擇無關。</li><li>對光滑函數 \(f:N\to\mathbb R\)，\(\Theta_{f{\mathbf m}}(p)=f(p)\,\Theta_{\mathbf m}(p)\)。</li><li>\(N\) 的餘維數是 \(1\)，且 \({\mathbf m}\) 是<a href="#dg-def-second">{##}</a> 的 \({\mathbf n}\) 時，\(\Theta_{\mathbf m}=\mathrm{tr}K\)，其中 \(K\) 是 \(N\) 對 \({\mathbf n}\) 的第二基本形式，\(\mathrm{tr}\) 是對 \(h\) 的<a href="#dg-def-trace">跡</a>。</li></ol></div></section>

<section id="dg-forms"><h2>{#}　微分形式</h2>

<h3 id="dg-forms-1">微分形式與外微分</h3>
<div class="def" id="dg-def-form" data-toc="定義 {#}　微分形式"><p><b>定義 {#}（微分形式）</b>　設 \(M\) 為 \(n\) 維<span data-dep="+">光滑流形</span>。\(M\) 上的 \(0\)-<b data-term="微分形式">形式</b>定義為 \(C^\infty(M)\) 的元素。對整數 \(k\ge1\)，\(M\) 上的 \(k\)-<b data-term="微分形式">形式</b>（differential \(k\)-form）定義為滿足下列條件的 \((0,k)\)-<a href="#dg-def-tensor-field" data-dep="~">張量場</a> \(A\)：若 <a href="#dg-sym-fields" data-dep="~向量場">\({\mathbf X}_1,\dots,{\mathbf X}_k\in\mathfrak X(M)\)</a> 中有兩個相同，則 \(A({\mathbf X}_1,\dots,{\mathbf X}_k)=0\)。</p></div>
<div class="def" id="dg-def-d" data-toc="定義 {#}　外微分" data-sym="\(s\) 為求和的指標"><p><b>定義 {#}（外微分）</b>　設 \(A\) 為 \(n\) 維光滑流形 \(M\) 上的 \(k\)-<a href="#dg-def-form" data-dep="+">形式</a>。在<a href="#dg-sym-chart" data-dep="~">座標卡</a> \((U,(x^1,\dots,x^n))\) 中，\(A_{i_1\dots i_k}\) 為 \(A\) 的<a href="#dg-def-components" data-dep="=">分量</a>。\(A\) 在 \(U\) 上的<b data-one>外微分</b>（exterior derivative）\(dA\) 定義為分量如下的 \((0,k+1)\)-<span data-dep="~">張量場</span>： \[ (dA)_{i_0i_1\dots i_k}=\sum_{s=0}^k(-1)^s\,\frac{\partial A_{i_0\dots i_{s-1}i_{s+1}\dots i_k}}{\partial x^{i_s}} \]</p></div>
<div class="thm" id="dg-prop-d" data-toc="命題 {#}　外微分的性質"><p><b>命題 {#}（外微分的性質）</b>　設 \(M\) 為 \(n\) 維光滑流形。</p><ol>
<li>在兩個座標卡的交集上，由兩者算出的<a href="#dg-def-d">外微分</a>相同，所以 \(M\) 上的 \(k\)-<a href="#dg-def-form">形式</a>的外微分是 \(M\) 上的 \((k+1)\)-形式。［<a href="#dg-ref-10">10</a>，Ch. 3 §5］</li>
<li>\(\alpha\) 為 \(1\)-形式時， \[ (d\alpha)_{ij}=\frac{\partial\alpha_j}{\partial x^i}-\frac{\partial\alpha_i}{\partial x^j} \]</li>
<li>\(A\) 為 \(2\)-形式時， \[ (dA)_{ijk}=\frac{\partial A_{jk}}{\partial x^i}+\frac{\partial A_{ki}}{\partial x^j}+\frac{\partial A_{ij}}{\partial x^k} \]</li></ol></div>

<h3 id="dg-forms-2">散度與旋度</h3>
<div class="thm" id="dg-prop-div-form" data-toc="命題 {#}　向量場與微分形式的散度"><p><b>命題 {#}（向量場與微分形式的散度）</b>　設 \(g\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-metric">度規</a>。在<a href="#dg-sym-chart">座標卡</a> \((U,(x^1,\dots,x^n))\) 中，\((g_{ij})\) 為 \(g\) 的分量矩陣，\((g^{ij})\) 為其逆矩陣，\(D=|\det(g_{ij})|\)。</p><ol>
<li>設 \({\mathbf X}=\sum_{i=1}^nX^i\frac{\boldsymbol\partial}{\boldsymbol\partial x^i}\in\mathfrak X(U)\)，則它的<a href="#dg-def-div-vector">散度</a>是［<a href="#dg-ref-4">4</a>，Ch. 3］ \[ \mathrm{div}{\mathbf X}=\frac1{\sqrt D}\sum_{i=1}^n\frac{\partial(\sqrt D\,X^i)}{\partial x^i} \]</li>
<li>設 \(k\ge1\)，\(A\) 為 \(M\) 上的 \(k\)-<a href="#dg-def-form">形式</a>。對任何 \((0,s)\)-張量場 \(B\)，令 \(B^{i_1\dots i_s}=\sum_{j_1,\dots,j_s=1}^ng^{i_1j_1}\cdots g^{i_sj_s}B_{j_1\dots j_s}\)。則 \(\mathrm{div}A\) 是 \((k-1)\)-形式，且 \[ (\mathrm{div}A)^{i_2\dots i_k}=\frac1{\sqrt D}\sum_{i=1}^n\frac{\partial(\sqrt D\,A^{ii_2\dots i_k})}{\partial x^i} \]</li>
<li>設 \(k\ge2\)，\(A\) 為 \(M\) 上的 \(k\)-形式，則 \(\mathrm{div}(\mathrm{div}A)=0\)。特別地，\(k=2\) 且向量場 \({\mathbf Y}\in\mathfrak X(M)\) 對所有 \({\mathbf Z}\in\mathfrak X(M)\) 滿足 \(g({\mathbf Y},{\mathbf Z})=(\mathrm{div}A)({\mathbf Z})\) 時，\(\mathrm{div}{\mathbf Y}=0\)。</li></ol></div>
<div class="def" id="dg-def-curl" data-toc="定義 {#}　旋度"><p><b>定義 {#}（旋度）</b>　設 \(g\) 為三維光滑流形 \(M\) 上的<a href="#dg-def-metric" data-dep="+">度規</a>，\(\omega\) 為 \(M\) 上的 \(3\)-<a href="#dg-def-form" data-dep="+">形式</a>，使得對每個 \(p\in M\) 與<a href="#dg-prop-sylvester">{##}</a> 的基底 \(\{{\mathbf b}_1,{\mathbf b}_2,{\mathbf b}_3\}\)，\(|\omega_p({\mathbf b}_1,{\mathbf b}_2,{\mathbf b}_3)|=1\)。設 \({\mathbf X}\in\mathfrak X(M)\)，\(\alpha\) 為 \(1\)-形式 \({\mathbf Y}\mapsto g({\mathbf X},{\mathbf Y})\)。\({\mathbf X}\) 對 \(g\) 與 \(\omega\) 的<b data-one>旋度</b>（curl）\(\mathrm{curl}\,{\mathbf X}\in\mathfrak X(M)\) 定義為滿足下式的<span data-dep="+">向量場</span>：對所有 \({\mathbf Y},{\mathbf Z}\in\mathfrak X(M)\)， \[ (d\alpha)({\mathbf Y},{\mathbf Z})=\omega(\mathrm{curl}\,{\mathbf X},{\mathbf Y},{\mathbf Z}) \] 其中 \(d\alpha\) 是<a href="#dg-def-d" data-dep="=">外微分</a>。</p></div>
<div class="thm" id="dg-prop-curl" data-toc="命題 {#}　旋度的存在唯一性與分量" data-sym="\((x^1,x^2,x^3)\) 為標準座標"><p><b>命題 {#}（旋度的存在唯一性與分量）</b>　設 \(M,g,\omega,{\mathbf X}\) 如<a href="#dg-def-curl">{##}</a>。</p><ol><li>存在唯一的向量場滿足<a href="#dg-def-curl">旋度</a>的條件。</li><li>\(M\) 是 \(\mathbb R^3\) 的開子集，\(g\) 是標準內積給出的度規，\(\omega=\det\)，\({\mathbf X}=\sum_{i=1}^3X^i\frac{\boldsymbol\partial}{\boldsymbol\partial x^i}\) 時， \[ \begin{aligned}\mathrm{curl}\,{\mathbf X}&=\left(\frac{\partial X^3}{\partial x^2}-\frac{\partial X^2}{\partial x^3}\right)\frac{\boldsymbol\partial}{\boldsymbol\partial x^1}\\&\quad+\left(\frac{\partial X^1}{\partial x^3}-\frac{\partial X^3}{\partial x^1}\right)\frac{\boldsymbol\partial}{\boldsymbol\partial x^2}\\&\quad+\left(\frac{\partial X^2}{\partial x^1}-\frac{\partial X^1}{\partial x^2}\right)\frac{\boldsymbol\partial}{\boldsymbol\partial x^3}\end{aligned} \]</li></ol></div>
<div class="ex" id="dg-ex-forms" data-toc="例 {#}　三維空間的外微分、旋度與散度" data-sym="\({\mathbf X}\) 為 \(\mathbb R^3\) 上的光滑向量場；\({\mathbf Y},{\mathbf Z}\in\mathfrak X(\mathbb R^3)\)；\(C^i\) 為 \(\mathrm{curl}\,{\mathbf X}\) 的分量"><p><b>例 {#}（三維空間的外微分、旋度與散度）</b>　設 \(g\) 為 \(\mathbb R^3\) 的標準內積給出的<a href="#dg-def-metric">度規</a>，\({\mathbf X}=\sum_{i=1}^3X^i\frac{\boldsymbol\partial}{\boldsymbol\partial x^i}\) 為 \(\mathbb R^3\) 上的光滑向量場，\(\mathrm{curl}\,{\mathbf X}=\sum_{i=1}^3C^i\frac{\boldsymbol\partial}{\boldsymbol\partial x^i}\) 為它對 \(g\) 與 \(\det\) 的<a href="#dg-def-curl">旋度</a>。</p><ul>
<li>\(1\)-形式 \(\alpha:{\mathbf Y}\mapsto g({\mathbf X},{\mathbf Y})\) 的<a href="#dg-def-d">外微分</a>的分量矩陣是 \[ \big((d\alpha)_{ij}\big)=\begin{pmatrix}0&C^3&-C^2\\-C^3&0&C^1\\C^2&-C^1&0\end{pmatrix} \]</li>
<li>\(2\)-形式 \(A:({\mathbf Y},{\mathbf Z})\mapsto\det({\mathbf X},{\mathbf Y},{\mathbf Z})\) 的外微分滿足 \((dA)_{123}=\mathrm{div}{\mathbf X}=\frac{\partial X^1}{\partial x^1}+\frac{\partial X^2}{\partial x^2}+\frac{\partial X^3}{\partial x^3}\)。</li></ul></div></section>

<section class="part" id="dg-part-2"><h2>第二篇　勞侖茲幾何</h2></section>

<section id="dg-lorentz"><h2>{#}　因果結構</h2>

<h3 id="dg-lorentz-3">時間定向</h3>
<div class="def" id="dg-def-future" data-toc="定義 {#}　時間定向與因果未來"><p><b>定義 {#}（時間定向與因果未來）</b>　設 \(g\) 為光滑流形 \(M\) 上的<a href="#dg-def-lorentz" data-dep="+">勞侖茲度規</a>，\({\mathbf Z}\) 為 \(M\) 上處處<a href="#dg-causal" data-dep="~→未來指向、時間定向">類時</a>的光滑<span data-dep="+向量場→未來指向；~向量場→時間定向">向量場</span>。\({\mathbf v}\in T_pM\) 類時或<span data-dep="~→未來指向">類光</span>，且 \(g_p({\mathbf Z}_p,{\mathbf v})<0\) 時，稱 \({\mathbf v}\) 為<b>未來指向</b>（future-directed）。兩個這樣的向量場若給出相同的<span data-dep="~→時間定向">未來指向</span>向量，就視為同一個<b>時間定向</b>（time orientation）。\(p\) 的<b data-one>因果未來</b>（causal future）\(J^+(p)\) 定義為 \(p\) 與下列的點 \(q\) 組成的集合：存在從 \(p\) 到 \(q\) 的分段<span data-dep="~→因果未來">光滑曲線</span>，它的切向量都是<span data-dep="+時間定向→因果未來；~未來指向→因果未來">未來指向</span>。</p></div>

<h3 id="dg-lorentz-4">非時序集合與柯西曲面</h3>
<div class="def" id="dg-def-achronal" data-toc="定義 {#}　非時序集合"><p><b>定義 {#}（非時序集合）</b>　設 \(g\) 為光滑流形 \(M\) 上的<a href="#dg-def-lorentz" data-dep="+">勞侖茲度規</a>。集合 \(B\subseteq M\) 中任兩點之間都沒有<a href="#dg-causal" data-dep="~">類時</a><span data-dep="~光滑曲線">曲線</span>連接時，\(B\) 稱為<b>非時序集合</b>（achronal set）。</p></div>
<div class="def" id="dg-def-cauchy" data-toc="定義 {#}　不可延伸曲線與柯西曲面" data-sym="\(t\) 為 \(\gamma\) 的參數"><p><b>定義 {#}（不可延伸曲線與柯西曲面）</b>　設 \(M\) 為 \(n\) 維<span data-dep="+→不可延伸">光滑流形</span>，\(a\in\mathbb R\cup\{-\infty\}\)、\(b\in\mathbb R\cup\{\infty\}\)、\(a&lt;b\)。<span data-dep="~">光滑曲線</span> \(\gamma:(a,b)\to M\) 在 \(t\to a\) 與 \(t\to b\) 時在 \(M\) 中都沒有極限，則 \(\gamma\) 稱為<b>不可延伸</b>（inextendible）。設 \(g\) 為 \(M\) 上的<a href="#dg-def-lorentz" data-dep="+→柯西曲面">勞侖茲度規</a>。\(M\) 的<b>柯西曲面</b>（Cauchy hypersurface）定義為 \(n-1\) 維<span data-dep="~→柯西曲面">子流形</span> \(N\subseteq M\)，使得每條<span data-dep="~→柯西曲面">不可延伸</span>的<a href="#dg-causal" data-dep="~→柯西曲面">類時</a>曲線都恰好通過 \(N\) 一次。</p></div>

<h3 id="dg-initial">初始值問題</h3>
<div class="def" id="dg-def-initial" data-toc="定義 {#}　初始資料與發展"><p><b>定義 {#}（初始資料與發展）</b>　設 \(n\ge3\)。</p><ol><li><b>初始資料</b>（initial data）定義為 \((N,h,K)\)，其中 \(N\) 是 \(n-1\) 維連通<span data-dep="~→初始資料">光滑流形</span>，\(h\) 是 \(N\) 上的<a href="#dg-def-lorentz" data-dep="~→初始資料">黎曼度規</a>，\(K\) 是 \(N\) 上的對稱 \((0,2)\)-<a href="#dg-def-tensor-field" data-dep="~→初始資料">張量場</a>，滿足 \[ S_h-|K|^2+(\mathrm{tr}K)^2=0,\qquad\mathrm{div}K-d(\mathrm{tr}K)=0 \] \(S_h\) 是 \(h\) 的<span data-dep="=→初始資料">純量曲率</span>，\(\mathrm{div}K\) 是 \(K\) 對 \(h\) 的<a href="#dg-def-divergence" data-dep="=→初始資料">散度</a>，\(\mathrm{tr}K\) 與 \(|K|^2\) 是 \(K\) 對 \(h\) 的<a href="#dg-def-trace" data-dep="=跡→初始資料；=長度平方→初始資料">跡與長度平方</a>。</li><li><span data-dep="+初始資料→發展">\((N,h,K)\)</span> 的<b>發展</b>（development）定義為 \((M,g,\iota)\)，其中 \(M\) 是 \(n\) 維連通<span data-dep="~→發展">光滑流形</span>，\(g\) 是 \(M\) 上<a href="#dg-def-ricci" data-dep="=→發展">里奇曲率</a>為零的<a href="#dg-def-lorentz" data-dep="~→發展">勞侖茲度規</a>並取定一個<a href="#dg-def-future" data-dep="~→發展">時間定向</a>，\(\iota:N\to M\) 是光滑嵌入，\(\iota(N)\) 是 \(M\) 的<a href="#dg-def-cauchy" data-dep="~→發展">柯西曲面</a>。令 \(\bar h\) 為 \(g\) 在 \(\iota(N)\) 上的<a href="#dg-def-restriction" data-dep="=→發展">限制</a>，\({\mathbf n}\) 為沿 \(\iota(N)\) 的<a href="#dg-def-future" data-dep="~→發展">未來指向</a><span data-dep="~→發展">向量場</span>，與 \(\iota(N)\) 正交且 \(g({\mathbf n},{\mathbf n})=-1\)，\(\bar K\) 為 \(\iota(N)\) 對 \({\mathbf n}\) 的<a href="#dg-def-second" data-dep="=→發展">第二基本形式</a>。對所有 \(p\in N\) 與 \({\mathbf v},{\mathbf w}\in T_pN\)， \[ \begin{gathered}\bar h_{\iota(p)}\bigl(d\iota_p({\mathbf v}),d\iota_p({\mathbf w})\bigr)=h_p({\mathbf v},{\mathbf w})\\ \bar K_{\iota(p)}\bigl(d\iota_p({\mathbf v}),d\iota_p({\mathbf w})\bigr)=K_p({\mathbf v},{\mathbf w})\end{gathered} \]</li><li>設 \((M,g,\iota)\) 為 <span data-dep="+初始資料→最大發展">\((N,h,K)\)</span> 的<span data-dep="~→最大發展">發展</span>。若對 \((N,h,K)\) 的每個發展 \((M_1,g_1,\iota_1)\)，都存在開集合 \(U\subseteq M\) 與保持<span data-dep="~→最大發展">時間定向</span>的<a href="#dg-def-isometry" data-dep="~→最大發展">等距</a> \(\phi:M_1\to U\)，使得 \(\phi\circ\iota_1=\iota\)，則 \((M,g,\iota)\) 稱為 \((N,h,K)\) 的<b>最大發展</b>（maximal development）。</li></ol></div>
<div class="thm" id="dg-thm-development" data-toc="定理 {#}　最大發展的存在唯一性"><p><b>定理 {#}（最大發展的存在唯一性）</b>　設 \((N,h,K)\) 為<a href="#dg-def-initial">初始資料</a>［<a href="#dg-ref-9">9</a>，Thm. 2.6, 2.8］。</p><ol><li>\((N,h,K)\) 有<a href="#dg-def-initial">最大發展</a>。</li><li>設 \((M,g,\iota)\) 與 \((M_1,g_1,\iota_1)\) 都是 \((N,h,K)\) 的最大發展，則存在保持時間定向的<a href="#dg-def-isometry">等距</a> \(\phi:M_1\to M\)，使得 \(\phi\circ\iota_1=\iota\)。</li></ol></div></section>

<section id="dg-singular"><h2>{#}　奇異點與視界</h2>

<h3 id="dg-singular-1">不完備的測地線</h3>
<div class="def" id="dg-def-complete" data-toc="定義 {#}　往未來與往過去不完備"><p><b>定義 {#}（往未來與往過去不完備）</b>　設 \(g\) 為光滑流形 \(M\) 上的<a href="#dg-def-lorentz" data-dep="+">勞侖茲度規</a>，並取定一個<a href="#dg-def-future" data-dep="+">時間定向</a>。設 \(\gamma:I\to M\) 為定義域 \(I\) 最大的<a href="#dg-geodesic" data-dep="~">測地線</a>，意義如<a href="#dg-thm-geodesic">{##}</a>，且 \(\boldsymbol\gamma'\) <a href="#dg-def-future" data-dep="~">未來指向</a>。\(I\) 有上界時，\(\gamma\) 稱為<b>往未來不完備</b>；\(I\) 有下界時，\(\gamma\) 稱為<b>往過去不完備</b>。</p></div>
<div class="ex" id="dg-ex-incomplete" data-toc="例 {#}　去掉一點後的不完備測地線"><p><b>例 {#}（去掉一點後的不完備測地線）</b>　設 \(M=\mathbb R^4\setminus\{0\}\)，\(g\) 為 \(M\) 上的度規，在標準座標 \((x^0,x^1,x^2,x^3)\) 下的分量矩陣是 \[ (g_{\mu\nu})=\begin{pmatrix}-1&0&0&0\\0&1&0&0\\0&0&1&0\\0&0&0&1\end{pmatrix} \] 取時間定向使 \(\frac{\boldsymbol\partial}{\boldsymbol\partial x^0}\) 未來指向。<a href="#dg-geodesic">測地線</a> \(\gamma:(-\infty,0)\to M,\ \gamma(t)=(t,0,0,0)\) 無法延伸到 \(t=0\)，所以<a href="#dg-def-complete">往未來不完備</a>。\(g\) 的<a href="#dg-curvature">曲率</a>處處為零，所以測地線不完備時，曲率不一定無界。</p></div>

<h3 id="dg-singular-4">陷俘曲面</h3>
<div class="def" id="dg-def-trapped" data-toc="定義 {#}　陷俘曲面" data-sym="\(\Theta_{\mathbf k}\) 為 \({\mathbf k}\) 的膨脹率"><p><b>定義 {#}（陷俘曲面）</b>　設 \(M\) 為 \(n\) 維光滑流形，\(g\) 為 \(M\) 上的<a href="#dg-def-lorentz" data-dep="+">勞侖茲度規</a>，並取定一個<a href="#dg-def-future" data-dep="+">時間定向</a>。設 \(n\ge3\)，\(N\subseteq M\) 為非空的緊緻 \(n-2\) 維<span data-dep="~">子流形</span>，沒有邊界，\(g\) 在 \(N\) 上的<span data-dep="=度規的限制">限制</span>是<span data-dep="~">黎曼度規</span>。對每個 \(p\in N\)，以及 \(p\) 在 \(N\) 中的鄰域上每個與 \(N\) <span data-dep="=正交補">正交</span>、<a href="#dg-def-future" data-dep="~">未來指向</a>的<a href="#dg-causal" data-dep="~">類光</a><span data-dep="~">向量場</span> \({\mathbf k}\)，<a href="#dg-def-expansion" data-dep="=">膨脹率</a>都滿足 \(\Theta_{\mathbf k}(p)&lt;0\) 時，\(N\) 稱為<b>陷俘曲面</b>（trapped surface）。</p></div>
<div class="ex" id="dg-ex-not-trapped" data-toc="例 {#}　四維線性空間中的球面不是陷俘曲面" data-sym="\(r\) 為 \((x^1,x^2,x^3)\) 的球座標中的半徑；\(R\) 為 \(N\) 的半徑；\(\Theta_{{\mathbf k}_+}\) 為 \({\mathbf k}_+\) 的膨脹率；\(\Theta_{{\mathbf k}_-}\) 為 \({\mathbf k}_-\) 的膨脹率"><p><b>例 {#}（四維線性空間中的球面不是陷俘曲面）</b>　設 \(g\) 為 \(\mathbb R^4\) 上的度規，分量矩陣與時間定向如<a href="#dg-ex-incomplete">{##}</a>，\(R>0\)，\(N\) 為 \(x^0=0\)、\((x^1)^2+(x^2)^2+(x^3)^2=R^2\) 的球面，\(\frac{\boldsymbol\partial}{\boldsymbol\partial r}\) 為 \((x^1,x^2,x^3)\) 空間中長度為 1 的朝外方向。與 \(N\) 正交的未來指向類光向量場是 \({\mathbf k}_\pm=\frac{\boldsymbol\partial}{\boldsymbol\partial x^0}\pm\frac{\boldsymbol\partial}{\boldsymbol\partial r}\) 的正數倍，<a href="#dg-def-expansion">膨脹率</a>是 \[ \Theta_{{\mathbf k}_+}=\frac2R,\qquad\Theta_{{\mathbf k}_-}=-\frac2R \] 第一個值是正的，所以 \(N\) 不是<a href="#dg-def-trapped">陷俘曲面</a>。</p></div>

<h3 id="dg-singular-3">奇異點定理</h3>
<div class="def" id="dg-def-convergence" data-toc="定義 {#}　收斂條件"><p><b>定義 {#}（收斂條件）</b>　設 \(g\) 為光滑流形 \(M\) 上的<a href="#dg-def-lorentz" data-dep="~">勞侖茲度規</a>，\(\mathrm{Ric}\) 為其<a href="#dg-def-ricci" data-dep="=">里奇曲率</a>。對所有 \(p\in M\) 與<a href="#dg-causal" data-dep="~→類時收斂條件">類時</a>的 \({\mathbf v}\in T_pM\)，\(\mathrm{Ric}_p({\mathbf v},{\mathbf v})\ge0\) 時，稱 \(g\) 滿足<b>類時收斂條件</b>（timelike convergence condition）。對所有 \(p\in M\) 與<a href="#dg-causal" data-dep="~→類光收斂條件">類光</a>的 \({\mathbf k}\in T_pM\)，\(\mathrm{Ric}_p({\mathbf k},{\mathbf k})\ge0\) 時，稱 \(g\) 滿足<b>類光收斂條件</b>（null convergence condition）。</p></div>
<div class="thm" id="dg-thm-hawking" data-toc="定理 {#}　霍金奇異點定理" data-sym="\(\Theta_{\mathbf m}\) 為 \({\mathbf m}\) 的膨脹率；\(C\) 為正的常數"><p><b>定理 {#}（霍金奇異點定理）</b>　設 \(M\) 為 \(n\) 維光滑流形，\(g\) 為 \(M\) 上的<a href="#dg-def-lorentz">勞侖茲度規</a>，並取定一個<a href="#dg-def-future">時間定向</a>。設 \(g\) 滿足<a href="#dg-def-convergence">類時收斂條件</a>，\(N\) 為<a href="#dg-def-cauchy">柯西曲面</a>，\(g\) 在 \(N\) 上的限制是黎曼度規，\({\mathbf m}\) 為沿 \(N\) 的未來指向向量場，與 \(N\) 正交，且 \(g({\mathbf m},{\mathbf m})=-1\)，\(C>0\)。設<a href="#dg-geodesic">測地線</a> \(\gamma\) 滿足 \(\gamma(0)\in N\)、\(\boldsymbol\gamma'(0)={\mathbf m}_{\gamma(0)}\)，定義域 \(I\) 最大。</p><ol><li>在 \(N\) 上處處有 \(\Theta_{\mathbf m}\le-C\) 時，每條這樣的 \(\gamma\) 都<a href="#dg-def-complete">往未來不完備</a>，且 \(\sup I\le\frac{n-1}C\)［<a href="#dg-ref-5">5</a>，Thm. 3.15］。</li><li>在 \(N\) 上處處有 \(\Theta_{\mathbf m}\ge C\) 時，每條這樣的 \(\gamma\) 都往過去不完備，且 \(\inf I\ge-\frac{n-1}C\)［<a href="#dg-ref-5">5</a>，Remark 3.16］。</li></ol></div>
<div class="thm" id="dg-thm-penrose" data-toc="定理 {#}　潘洛斯奇異點定理"><p><b>定理 {#}（潘洛斯奇異點定理）</b>　設 \(n\ge3\)，\(M\) 為 \(n\) 維連通光滑流形，\(g\) 為 \(M\) 上的<a href="#dg-def-lorentz">勞侖茲度規</a>，並取定一個<a href="#dg-def-future">時間定向</a>。設 \(g\) 滿足<a href="#dg-def-convergence">類光收斂條件</a>，\(M\) 有非緊緻的<a href="#dg-def-cauchy">柯西曲面</a>，且 \(M\) 中存在<a href="#dg-def-trapped">陷俘曲面</a>。則 \(M\) 中存在<a href="#dg-def-complete">往未來不完備</a>的<a href="#dg-causal">類光</a><a href="#dg-geodesic">測地線</a>［<a href="#dg-ref-12">12</a>，Thm. 1］。</p></div>
<p>這兩個定理的結論只有測地線不完備，沒有指出曲率在測地線的盡頭是否無界［<a href="#dg-ref-6">6</a>，§4.1］。</p>

<h3 id="dg-horizon">視界的面積</h3>
<div class="def" id="dg-def-horizon" data-toc="定義 {#}　未來視界"><p><b>定義 {#}（未來視界）</b>　設 \(M\) 為 \(n\) 維光滑流形，\(g\) 為 \(M\) 上的<a href="#dg-def-lorentz" data-dep="+→未來視界">勞侖茲度規</a>，並取定一個<a href="#dg-def-future" data-dep="+→未來視界">時間定向</a>。<b>未來視界</b>（future horizon）定義為 \(M\) 中滿足下列條件的閉集合 \(H\)：\(H\) 是 \(n-1\) 維拓撲<span data-dep="~→未來視界">子流形</span>，是<a href="#dg-def-achronal" data-dep="~→未來視界">非時序集合</a>，且每個 \(p\in H\) 都有<a href="#dg-def-future" data-dep="~">未來指向</a>的<a href="#dg-causal" data-dep="~">類光</a><a href="#dg-geodesic" data-dep="~">測地線</a> \(\gamma:[0,b)\to M\)，滿足 \(\gamma(0)=p\)、\(\gamma([0,b))\subseteq H\)，並且往未來無法再延伸為測地線。這些 \(\gamma\) 稱為 <span data-dep="+未來視界→生成線">\(H\)</span> 的<b>生成線</b>（generator）。</p></div>
<div class="thm" id="dg-thm-area" data-toc="定理 {#}　面積定理" data-sym="\(\mathrm{Ric}\) 為 \(g\) 的里奇曲率"><p><b>定理 {#}（面積定理）</b>　設 \(n\ge3\)，\(H\) 為 \(n\) 維光滑流形 \(M\) 上<a href="#dg-def-lorentz">勞侖茲度規</a> \(g\) 的<a href="#dg-def-horizon">未來視界</a>，每條生成線的定義域都是 \([0,\infty)\)，且在 \(H\) 的每一點 \(p\)，對所有<a href="#dg-causal">類光</a>的 \({\mathbf k}\in T_pM\)，\(\mathrm{Ric}_p({\mathbf k},{\mathbf k})\ge0\)。設 \(N_1,N_2\subseteq M\) 為 \(n-1\) 維子流形，都是<a href="#dg-def-achronal">非時序集合</a>，\(g\) 在兩者上的<a href="#dg-def-restriction">限制</a>都是黎曼度規。若對每個 \(p\in N_1\cap H\)，都存在 \(q\in N_2\cap H\)，使得 \(q\in J^+(p)\)，其中 <a href="#dg-def-future">\(J^+(p)\)</a> 是 \(p\) 的因果未來，則 \(N_1\cap H\) 的面積不大於 \(N_2\cap H\) 的面積［<a href="#dg-ref-7">7</a>，Thm. 1.1］。</p></div></section>

<section id="dg-refs"><h2>參考文獻</h2><ol>
<li id="dg-ref-1">M. Kunzinger, R. Steinbauer, <i>Riemannian Geometry</i>, lecture notes, University of Vienna, 2021, <a href="https://www.mat.univie.ac.at/~stein/lehre/skripten/rg.pdf">PDF</a>。</li>
<li id="dg-ref-2">D. Lindemann, <i>Differential Geometry</i>, lecture notes, University of Hamburg, 2020, <a href="https://www.math.uni-hamburg.de/home/lindemann/material/dg_lindemann_ss2020_WIP14.pdf">PDF</a>。</li>
<li id="dg-ref-3">I. T. Couto, <i>Topics in Lorentz Geometry</i>, <a href="https://arxiv.org/abs/1908.01710">arXiv:1908.01710</a>。</li>
<li id="dg-ref-4">S. M. Carroll, <i>Lecture Notes on General Relativity</i>, 1997, <a href="https://arxiv.org/abs/gr-qc/9712019">arXiv:gr-qc/9712019</a>。</li>
<li id="dg-ref-5">J. Natário, <i>Relativity and Singularities – A Short Introduction for Mathematicians</i>, 2006, <a href="https://arxiv.org/abs/math/0603190">arXiv:math/0603190</a>。</li>
<li id="dg-ref-6">J. M. M. Senovilla, D. Garfinkle, <i>The 1965 Penrose singularity theorem</i>, 2014, <a href="https://arxiv.org/abs/1410.5226">arXiv:1410.5226</a>。</li>
<li id="dg-ref-7">P. T. Chruściel, E. Delay, G. J. Galloway, R. Howard, <i>Regularity of Horizons and The Area Theorem</i>, 2000, <a href="https://arxiv.org/abs/gr-qc/0001003">arXiv:gr-qc/0001003</a>。</li>
<li id="dg-ref-8">P. T. Chruściel, G. J. Galloway, D. Pollack, <i>Mathematical General Relativity: A Sampler</i>, 2010, <a href="https://arxiv.org/abs/1004.1016">arXiv:1004.1016</a>。</li>
<li id="dg-ref-9">J. Sbierski, <i>On the Existence of a Maximal Cauchy Development for the Einstein Equations – a Dezornification</i>, 2015, <a href="https://arxiv.org/abs/1309.7591">arXiv:1309.7591</a>。</li>
<li id="dg-ref-10">L. Sadun, <i>Notes on Differential Forms</i>, 2016, <a href="https://arxiv.org/abs/1604.07862">arXiv:1604.07862</a>。</li>
<li id="dg-ref-11">E. Meinrenken, <i>Riemannian Geometry</i>, lecture notes, University of Toronto, 2002, <a href="https://www.math.utoronto.ca/mein/teaching/LectureNotes/rieall.pdf">PDF</a>。</li>
<li id="dg-ref-12">G. J. Galloway, J. M. M. Senovilla, <i>Singularity theorems based on trapped submanifolds of arbitrary co-dimension</i>, 2010, <a href="https://arxiv.org/abs/1005.1249">arXiv:1005.1249</a>。</li></ol></section>
`,

  init(root) {
    root.querySelectorAll('.metric[data-metric]').forEach(metricDrag);
    root.querySelectorAll('.globe').forEach(globe.init);
    this.ro?.disconnect();
    if (!root.querySelector('#sp')) return;
    const $ = (i) => root.querySelector('#' + i),
      L = (window.LAB = Object.assign({ th: 60, ph: 150 }, window.LAB)),
      R = Math.PI / 180;
    const az = 35 * R,
      el = 28 * R,
      sa = Math.sin(az),
      ca = Math.cos(az),
      se = Math.sin(el),
      ce = Math.cos(el);
    const pos = (t, p) => [Math.sin(t) * Math.cos(p), Math.sin(t) * Math.sin(p), Math.cos(t)];
    const eT = (t, p) => [Math.cos(t) * Math.cos(p), Math.cos(t) * Math.sin(p), -Math.sin(t)],
      eP = (p) => [-Math.sin(p), Math.cos(p), 0];
    const draw = () => {
      const s = $('sp');
      if (!s) return;
      const W = s.clientWidth || 400,
        r = W * 0.39,
        t = L.th * R,
        f = L.ph * R;
      const pr = (v) => [
        W / 2 + r * (-sa * v[0] + ca * v[1]),
        W / 2 - r * (-se * ca * v[0] - se * sa * v[1] + ce * v[2]),
        ce * ca * v[0] + ce * sa * v[1] + se * v[2],
      ];
      const ln = (a, b, c, w, o = 1) =>
        `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="var(--${c})" stroke-width="${w}" opacity="${o}" stroke-linecap="round"/>`;
      const path = (fn, a, b, c, w) => {
        let o = '',
          q = pr(fn(a));
        for (let i = 1; i <= 72; i++) {
          const z = pr(fn(a + ((b - a) * i) / 72));
          o += ln(q, z, c, w, z[2] < 0 ? 0.25 : 1);
          q = z;
        }
        return o;
      };
      const arrow = (p, ang, c, w) => {
        const x = pos(t, p),
          a = eT(t, p),
          b = eP(p),
          v = a.map((n, i) => Math.cos(ang) * n + Math.sin(ang) * b[i]),
          A = pr(x),
          B = pr(x.map((n, i) => n + 0.34 * v[i])),
          d = Math.atan2(B[1] - A[1], B[0] - A[0]),
          h = Math.min(9, Math.hypot(B[0] - A[0], B[1] - A[1]) * 0.5),
          o = A[2] < 0 ? 0.35 : 1;
        return (
          ln(A, B, c, w, o) +
          [2.6, -2.6]
            .map((k) => ln(B, [B[0] + h * Math.cos(d + k), B[1] + h * Math.sin(d + k)], c, w, o))
            .join('')
        );
      };
      let o = `<circle cx="${W / 2}" cy="${W / 2}" r="${r}" fill="var(--sun2)" stroke="var(--line)"/>`;
      for (let i = 0; i < 6; i++)
        o += path((a) => pos(a, (i * Math.PI) / 6), 0, 2 * Math.PI, 'line', 1);
      o += path((a) => pos(Math.PI / 2, a), 0, 2 * Math.PI, 'line', 1);
      o +=
        path((a) => pos(t, a), 0, 2 * Math.PI, 'soft', 1.5) +
        path((a) => pos(t, a), 0, f, 'ink', 3);
      for (let d = 30; d < L.ph; d += 30) o += arrow(d * R, -d * R * Math.cos(t), 'blue', 1.5);
      o += arrow(0, 0, 'red', 3.5) + arrow(f, -f * Math.cos(t), 'blue', 3.5);
      s.setAttribute('viewBox', `0 0 ${W} ${W}`);
      s.innerHTML = o;
      $('th').value = L.th;
      $('ph').value = L.ph;
      $('oth').textContent = L.th + '°';
      $('oph').textContent = L.ph + '°';
      const g = (n) => (n < -0.05 ? '−' : '') + Math.abs(n).toFixed(1) + '°';
      $('rot').textContent = g(-L.ph * Math.cos(t));
      $('hol').textContent = g(360 * (1 - Math.cos(t)));
    };
    for (const i of ['th', 'ph'])
      $(i).addEventListener('input', (e) => {
        L[i] = +e.target.value;
        draw();
      });
    this.ro = new ResizeObserver(draw);
    this.ro.observe($('sp'));
    draw();
  },
};
