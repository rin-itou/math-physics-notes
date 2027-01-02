// 四階 Runge–Kutta：y''=F(y)，從 (y,v) 走一步 h
const rk4 = (F, y, v, h) => {
  const a = F(y),
    b = F(y + (h / 2) * v),
    c = F(y + (h / 2) * v + ((h * h) / 4) * a),
    d = F(y + h * v + ((h * h) / 2) * b);
  return [y + h * v + ((h * h) / 6) * (a + b + c), v + (h / 6) * (a + 2 * b + 2 * c + d)];
};
// 近日點進動：u=p/r 滿足 u''+u=1+(3/2)k u²，k=r_s/p，從近日點 u=1+e 出發走 N 圈
const precession = (k, e = 0.5, N = 6) => {
  const h = Math.PI / 360,
    F = (u) => 1 + 1.5 * k * u * u - u,
    path = [],
    peri = [0];
  let u = 1 + e,
    v = 0,
    f = 0;
  path.push([0, u]);
  while (peri.length <= N) {
    const [x, w] = rk4(F, u, v, h);
    f += h;
    if (v > 0 && w <= 0) peri.push(f - h + (h * v) / (v - w));
    u = x;
    v = w;
    path.push([f, u]);
  }
  return { path, peri, shift: peri[1] - 2 * Math.PI };
};
// 光線偏折：u=r_s/r 滿足 u''+u=(3/2)u²，從無窮遠 u=0、u'=1/b 出發，到再次 u=0 為止；b 以 r_s 為單位
const deflection = (b) => {
  const h = Math.PI / 720,
    F = (u) => 1.5 * u * u - u,
    path = [];
  let u = 0,
    v = 1 / b,
    f = 0;
  for (;;) {
    const [x, w] = rk4(F, u, v, h);
    if (x <= 0) {
      f += (h * u) / (u - x);
      break;
    }
    f += h;
    u = x;
    v = w;
    path.push([f, u]);
  }
  return { path, angle: f - Math.PI };
};
// 地球附近：高度 H（公尺）的靜止時鐘、圓軌道時鐘每天比地面時鐘多走幾微秒
const earthClock = (H) => {
  const s = (2 * 3.986004418e14) / 299792458 ** 2,
    R = 6.371e6,
    g = Math.sqrt(1 - s / R),
    d = (x) => (Math.sqrt(1 - x) / g - 1) * 86400e6;
  return { still: d(s / (R + H)), orbit: d((1.5 * s) / (R + H)) };
};
// 史瓦西時空中自由落體的軌跡：r_s=c=1，r''=-V'(r)/2、φ'=L/r²。E<1 時從最外側的轉向點出發，E>=1 時從 r=30 往內出發
const schwOrbit = (E, L) => {
  const V = (r) => (1 - 1 / r) * (1 + (L * L) / r / r),
    F = ([r, v]) => [
      v,
      -0.5 * (1 / r ** 2 - (2 * L * L) / r ** 3 + (3 * L * L) / r ** 4),
      L / r / r,
    ];
  let r0 = 30;
  if (E < 1) {
    let a = 1,
      b = 2000;
    for (let i = 0; i < 4000; i++) {
      const r = 2000 ** (1 - i / 4000);
      if (V(r) <= E * E) {
        a = r;
        break;
      }
      b = r;
    }
    for (let i = 0; i < 50; i++) {
      const m = (a + b) / 2;
      V(m) <= E * E ? (a = m) : (b = m);
    }
    r0 = a;
  }
  let y = [r0, E < 1 ? 0 : -Math.sqrt(E * E - V(r0)), 0],
    n = 0,
    end = 'stay';
  const path = [[y[0], 0]],
    peri = [];
  while (path.length < 2e4) {
    const h = 0.02 * y[0] ** 1.5,
      q = (u, m) => y.map((x, j) => x + m * u[j]),
      A = F(y),
      B = F(q(A, h / 2)),
      C = F(q(B, h / 2)),
      D = F(q(C, h)),
      z = y.map((x, j) => x + (h / 6) * (A[j] + 2 * B[j] + 2 * C[j] + D[j]));
    if (y[1] < 0 && z[1] >= 0) peri.push([y[0], y[2] + ((z[2] - y[2]) * y[1]) / (y[1] - z[1])]);
    if (y[1] > 0 && z[1] <= 0) n++;
    if (z[0] <= 1) {
      const w = (y[0] - 1) / (y[0] - z[0]);
      path.push([1, y[2] + w * (z[2] - y[2])]);
      end = 'in';
      break;
    }
    y = z;
    path.push([y[0], y[2]]);
    if (E >= 1 && y[0] > 30) {
      end = 'out';
      break;
    }
    if (n > 3 || y[2] > 24 * Math.PI) break;
  }
  return { path, peri, end, V, r0 };
};
// 克爾時空中質點的軌跡：長度以 r_s/2 為單位，c=1，質點質量為 1。由兩個轉向點 r1<=r2 與最大緯度決定守恆量，再對 dλ=dτ/Σ 積分。
const kerrOrbit = (a, kind) => {
  const D = (r) => r * r - 2 * r + a * a,
    rp = 1 + Math.sqrt(1 - a * a),
    [r1, r2, lat, sg, len] = {
      circle: [7, 7.6, 50, 1, 14],
      ellipse: [8, 20, 50, 1, 14],
      pro: [10, 24, 0, 1, 8],
      retro: [10, 24, 0, -1, 8],
      fly: [5, 0, 35, 1, 0],
      fall: [6, 0, 30, 0, 0],
    }[kind];
  const z = Math.sin((lat * Math.PI) / 180) ** 2,
    F = (r) => [
      (r * r + a * a * z) * D(r),
      r ** 4 + a * a * (r * (r + 2) + z * D(r)),
      2 * a * r,
      r * (r - 2) + (z / (1 - z)) * D(r),
    ];
  const [d1, f1, g1, h1] = F(r1);
  let E,
    L,
    Q,
    th = Math.PI / 2;
  const r = r1;
  if (kind === 'fall') {
    L = 0;
    th = Math.PI / 2 - (lat * Math.PI) / 180;
    E = Math.sqrt(d1 / f1);
    Q = z * a * a * (1 - E * E);
  } else {
    if (r2) {
      const [d2, f2, g2, h2] = F(r2),
        k = d1 * h2 - h1 * d2,
        e = d1 * g2 - g1 * d2,
        p = f1 * h2 - h1 * f2,
        n = f1 * g2 - g1 * f2,
        s = g1 * h2 - h1 * g2;
      E = Math.sqrt(
        (k * p +
          2 * e * s -
          sg * 2 * Math.sqrt(Math.max(0, s * (s * e * e + p * e * k - n * k * k)))) /
          (p * p + 4 * n * s),
      );
    } else E = 1.05;
    L = (-g1 * E + sg * Math.sqrt(g1 * g1 * E * E + (f1 * E * E - d1) * h1)) / h1;
    Q = z * (a * a * (1 - E * E) + (L * L) / (1 - z));
  }
  // R(r) 與 Θ(θ) 的導數；用二階方程式就不必處理轉向點的正負號
  const K = (L - a * E) ** 2 + Q,
    f = ([r, v, t, w]) => {
      const P = E * (r * r + a * a) - a * L,
        s = Math.sin(t),
        c = Math.cos(t),
        s2 = s * s,
        b = a * a * (1 - E * E);
      return [
        v,
        2 * E * r * P - (r - 1) * (r * r + K) - r * D(r),
        w,
        c * s * b + (s2 > 1e-12 ? (L * L * c) / (s2 * s) : 0),
        L === 0 ? (a * P) / D(r) - a * E : (a * P) / D(r) - a * E + L / s2,
      ];
    };
  const run = (dir, stop) => {
    let y = [
      r,
      0,
      th,
      Math.sqrt(
        Math.max(
          0,
          Q - Math.cos(th) ** 2 * (a * a * (1 - E * E) + (L ? (L * L) / Math.sin(th) ** 2 : 0)),
        ),
      ),
      0,
    ];
    const o = [[y[0], y[2], y[4]]];
    for (let i = 0; i < 6000; i++) {
      const v = Math.abs(f(y)[4]),
        h =
          dir *
          Math.min(
            (kind === 'fall' ? 0.01 : kind === 'fly' ? 0.015 : 0.05) /
              Math.max(1, Math.sqrt(v)) /
              Math.max(1, Math.sqrt(y[0] / 1.5)),
            0.06 / v,
          ),
        A = f(y),
        q = (u, m) => y.map((x, j) => x + m * u[j]),
        B = f(q(A, h / 2)),
        C = f(q(B, h / 2)),
        G = f(q(C, h));
      y = y.map((x, j) => x + (h / 6) * (A[j] + 2 * B[j] + 2 * C[j] + G[j]));
      if (!(y[0] > rp * 1.0005)) break;
      o.push([y[0], y[2], y[4]]);
      if (stop(y)) break;
    }
    return o;
  };
  const path =
    kind === 'fly'
      ? [...run(-1, (y) => y[0] > 26).reverse(), ...run(1, (y) => y[0] > 26).slice(1)].map(
          ([r, t, f]) => [r, t, f - 2],
        )
      : run(1, (y) => len && Math.abs(y[4]) > 2 * Math.PI * len);
  return { path, E, L, Q, rp };
};
(window.CHAPTERS ??= {}).gr = {
  html: String.raw`
<section><h1>廣義相對論</h1>
<p>只有<a href="#dg-symbols">微分幾何的符號</a>與下列符號在整份筆記中意義固定；其他符號都只在宣告它的定義、公理組、命題、例或段落內有效。</p>
<ul id="gr-symbols" data-toc="符號">
<li id="gr-sym-c">\(c\) 是光速，\(c=299792458\ \mathrm{m/s}\)。</li>
<li id="gr-sym-G">\(G\) 是重力常數。</li>
<li id="gr-sym-mu0">\(\mu_0\) 是真空磁導率（vacuum permeability）。</li>
<li>向量用粗體，純量與分量用一般字體。</li></ul>
<p>各個時空若沒有另外說明，\(x^0\) 增加的類時與類光向量是未來指向。\(g\) 的值以長度的平方為單位。</p></section>

<section class="part" id="gr-part-1"><h2>第一篇　基礎</h2></section>

<section id="gr-axioms"><h2>{#}　時空與公理</h2>

<h3 id="gr-axioms-1">時空與質點</h3>
<div class="def" id="gr-def-spacetime" data-toc="定義 {#}　時空、事件與世界線" data-sym="\(M\) 為四維連通光滑流形；\(g\) 為 \(M\) 上的勞侖茲度規"><p><b>定義 {#}（時空、事件與世界線）</b>　<b>時空</b>（spacetime）定義為帶有一個<a href="#dg-def-lorentz" data-dep="~→時空">勞侖茲度規</a> \(g\) 與一個<a href="#dg-def-future" data-dep="~→時空">時間定向</a>的四維連通<span data-dep="~→時空">光滑流形</span> \(M\)，記為 \((M,g)\)。<span data-dep="+時空→事件">\(M\)</span> 的點稱為<b>事件</b>（event）。切向量都是<a href="#dg-def-future" data-dep="~→世界線">未來指向</a>的<span data-dep="+時空→世界線；~光滑曲線→世界線">分段光滑曲線</span>稱為<b>世界線</b>（world line）。</p></div>
<div class="def" id="gr-def-proper-time" data-toc="定義 {#}　固有時間" data-sym="\(\lambda\) 為 \(\gamma\) 的參數"><p><b>定義 {#}（固有時間）</b>　設 \((M,g)\) 為<a href="#gr-def-spacetime" data-dep="+">時空</a>，\(\gamma:[a,b]\to M\) 為切向量都<a href="#dg-causal" data-dep="~">類時</a>的<a href="#gr-def-spacetime" data-dep="+">世界線</a>。\(\gamma\) 的<b data-one>固有時間</b>（proper time）定義為 \[ \tau=\frac1c\int_a^b\sqrt{-g_{\gamma(\lambda)}(\boldsymbol\gamma'(\lambda),\boldsymbol\gamma'(\lambda))}\,d\lambda \]</p></div>
<div class="def" id="gr-def-freefall" data-toc="定義 {#}　質點、固有加速度與自由落體"><p><b>定義 {#}（質點、固有加速度與自由落體）</b>　設 \((M,g)\) 為<a href="#gr-def-spacetime" data-dep="~時空→質點；+時空→固有加速度">時空</a>，\(\nabla\) 為 \(g\) 的<a href="#dg-def-levi-civita" data-dep="=→固有加速度">列維-奇維塔聯絡</a>。大小與自身對 \(g\) 的影響都可以忽略的<span data-dep="~→質點">物體</span>稱為<b>質點</b>（particle）。設<span data-dep="+質點→固有加速度；~質點→自由落體、觀察者">質點</span>的<a href='#gr-def-spacetime' data-dep="~→固有加速度">世界線</a> \(\gamma\) 的切向量都<a href='#dg-causal' data-dep="~→固有加速度">類時</a>，以<a href='#gr-def-proper-time' data-dep="=→固有加速度">固有時間</a>為參數。<span data-dep="=沿曲線的共變導數→固有加速度">\(\nabla_{\boldsymbol\gamma'}\boldsymbol\gamma'\)</span> 稱為質點的<b data-one>固有加速度</b>（proper acceleration），它的大小定義為 \(\sqrt{g(\nabla_{\boldsymbol\gamma'}\boldsymbol\gamma',\nabla_{\boldsymbol\gamma'}\boldsymbol\gamma')}\)。<span data-dep="=→自由落體">固有加速度</span>處處為零的質點稱為<b>自由落體</b>（freely falling particle）。帶著<span data-dep="~→觀察者">時鐘</span>的質點稱為<b>觀察者</b>（observer）。</p></div>

<h3 id="gr-axioms-2">速度</h3>
<div class="def" id="gr-def-velocity" data-toc="定義 {#}　四維速度、相對速度與速率" data-sym="\({\mathbf v}\) 為相對速度"><p><b>定義 {#}（四維速度、相對速度與速率）</b>　設 \((M,g)\) 為<a href="#gr-def-spacetime" data-dep="+→相對速度、速率">時空</a>。</p><ol><li><a href="#gr-def-freefall" data-dep="+→四維速度">質點</a>的<span data-dep="~→四維速度">世界線</span> \(\gamma\) 以<a href="#gr-def-proper-time" data-dep="=→四維速度">固有時間</a>為參數時，\(\boldsymbol\gamma'\) 稱為質點的<b data-one>四維速度</b>（four-velocity）。</li><li>設 \(p\in M\)，<span data-dep="+→相對速度、速率">觀察者</span>的<span data-dep="+→相對速度、速率">世界線</span>通過 \(p\)，它在 \(p\) 的<span data-dep="=→相對速度">四維速度</span>是 \({\mathbf u}\in T_pM\)。設另一條世界線也通過 \(p\)，\({\mathbf w}\in T_pM\) 是它在 \(p\) 的切向量。由<a href="#dg-prop-perp">{##}</a>，存在唯一的 \(a\in\mathbb R\) 與 <span data-dep="=正交補→相對速度">\({\mathbf s}\in{\mathbf u}^\perp\)</span>，使得 \({\mathbf w}=a{\mathbf u}+{\mathbf s}\)。這條世界線在 \(p\) 相對於觀察者的<b data-one>相對速度</b>（relative velocity）定義為 \({\mathbf v}=\frac1a{\mathbf s}\)，<b data-one>速率</b>（speed）定義為 \(|{\mathbf v}|=\sqrt{g_p({\mathbf v},{\mathbf v})}\)。它是質點的世界線時，兩者也稱為質點的<span data-dep="=→速率">相對速度</span>與速率。</li></ol></div>
<div class="thm" id="gr-prop-velocity" data-toc="命題 {#}　相對速度的性質"><p><b>命題 {#}（相對速度的性質）</b>　設 \(p,{\mathbf u},{\mathbf w},a,{\mathbf v}\) 如<a href="#gr-def-velocity">{##}</a>。</p><ol><li>\(a=-\frac1{c^2}g_p({\mathbf w},{\mathbf u})>0\)，而且 \({\mathbf v}\) 與世界線的參數無關。</li><li>\({\mathbf w}\) <a href="#dg-causal">類時</a>時，速率小於 \(c\)，所以質點的速率都小於 \(c\)。\({\mathbf w}\) <a href="#dg-causal">類光</a>時，速率等於 \(c\)，與觀察者無關。</li><li>設 \({\mathbf w}\) 是質點的<a href="#gr-def-velocity">四維速度</a>，則 \[ {\mathbf w}=\frac{{\mathbf u}+{\mathbf v}}{\sqrt{1-|{\mathbf v}|^2/c^2}} \]</li></ol></div>

<h3 id="gr-axioms-3">公理</h3>
<div class="def" id="gr-def-field-eq" data-toc="定義 {#}　場方程式與能量動量張量"><p><b>定義 {#}（場方程式與能量動量張量）</b>　設 \((M,g)\) 為<a href="#gr-def-spacetime" data-dep="+→愛因斯坦場方程式">時空</a>，\(\mathrm{Ric},S\) 為 \(g\) 的<a href="#dg-def-ricci" data-dep="=里奇曲率→愛因斯坦場方程式；=純量曲率→愛因斯坦場方程式">里奇曲率與純量曲率</a>，\(T\) 為 \(M\) 上的對稱 \((0,2)\)-<a href="#dg-def-tensor-field" data-dep="~→愛因斯坦場方程式、能量動量張量">張量場</a>，\(\Lambda\in\mathbb R\)。方程式 \[ \mathrm{Ric}-\tfrac12\,S\,g+\Lambda\,g=\frac{8\pi G}{c^4}\,T \] 稱為<b data-one>愛因斯坦場方程式</b>（Einstein field equation），\(T\) 稱為<span data-dep="=愛因斯坦場方程式→能量動量張量">它</span>的<b>能量動量張量</b>（energy–momentum tensor），\(\Lambda\) 稱為<span data-dep="=愛因斯坦場方程式→宇宙學常數">它</span>的<b>宇宙學常數</b>（cosmological constant）。</p></div>
<div class="ax"><p>\(M,g\) 為四條公理共用。</p><ol>
<li id="gr-axiom-1" data-toc="公理 {#}　時空"><b>公理 {#}（時空）</b>　存在一個<a href="#gr-def-spacetime">時空</a> \((M,g)\)，使得在某個地點與某個時刻發生的事都對應到 \(M\) 的一個<a href="#gr-def-spacetime">事件</a>。</li>
<li id="gr-axiom-2" data-toc="公理 {#}　質點的世界線"><b>公理 {#}（質點的世界線）</b>　<a href="#gr-def-freefall">質點</a>在 \(M\) 中的軌跡是<a href="#gr-def-spacetime">世界線</a>，它的切向量都<a href="#dg-causal">類時</a>。事件 \(p\) 只能影響 <a href="#dg-def-future">\(J^+(p)\)</a> 中的事件。</li>
<li id="gr-axiom-3" data-toc="公理 {#}　時鐘與加速度計"><b>公理 {#}（時鐘與加速度計）</b>　準確的時鐘的<a href="#gr-def-spacetime">世界線</a>是 \(\gamma:[a,b]\to M\) 時，它從 \(\gamma(a)\) 到 \(\gamma(b)\) 量得的時間是 \(\gamma\) 的<a href="#gr-def-proper-time">固有時間</a>。隨質點運動的準確的加速度計，讀數是質點的<a href="#gr-def-freefall">固有加速度</a>的大小。</li>
<li id="gr-axiom-4" data-toc="公理 {#}　場方程式"><b>公理 {#}（場方程式）</b>　存在 \(M\) 上的對稱 \((0,2)\)-<a href="#dg-def-tensor-field">張量場</a> \(T\) 與 \(\Lambda\in\mathbb R\)，使得 \(g\) 滿足以 \(T\) 為能量動量張量、以 \(\Lambda\) 為宇宙學常數的<a href="#gr-def-field-eq">場方程式</a>。\(T\) 描述物質，它的分量的意義見<a href="#gr-prop-T">{##}</a>。</li></ol></div>
<div class="thm" id="gr-prop-freefall" data-toc="命題 {#}　自由落體沿測地線運動"><p><b>命題 {#}（自由落體沿測地線運動）</b>　<a href="#gr-def-freefall">質點</a>的以下性質等價：(1) 它是<a href="#gr-def-freefall">自由落體</a>；(2) 以固有時間為參數的世界線是<a href="#dg-geodesic">測地線</a>；(3) 隨它運動的加速度計，讀數一直是零。</p></div></section>

<section id="gr-minkowski"><h2>{#}　閔考斯基時空</h2>

<h3 id="gr-minkowski-1">平坦的時空</h3>
<div class="def" id="gr-def-minkowski" data-toc="定義 {#}　閔考斯基時空"><p><b>定義 {#}（閔考斯基時空）</b>　設 \(\eta\) 為 \(\mathbb R^4\) 上的<span data-dep="~">度規</span>，在標準座標下的分量矩陣是 \[ (\eta_{\mu\nu})=\begin{pmatrix}-1&0&0&0\\0&1&0&0\\0&0&1&0\\0&0&0&1\end{pmatrix} \] \((\mathbb R^4,\eta)\) 稱為<b data-one>閔考斯基時空</b>（Minkowski spacetime）。</p></div>
<div class="ex" id="gr-ex-minkowski" data-toc="例 {#}　閔考斯基時空是場方程式的解"><p><b>例 {#}（閔考斯基時空是場方程式的解）</b>　<a href="#gr-def-minkowski">閔考斯基時空</a>的<a href="#dg-curvature">曲率</a>為零，所以滿足能量動量張量與宇宙學常數皆為零的<a href="#gr-def-field-eq">場方程式</a>。狹義相對論討論的是這個時空。</p></div>

<h3 id="gr-simultaneity">同時的相對性</h3>
<div class="def" id="gr-def-directions" data-toc="定義 {#}　觀察者的時間方向與空間方向"><p><b>定義 {#}（觀察者的時間方向與空間方向）</b>　設 \((M,g)\) 為<a href="#gr-def-spacetime" data-dep="+">時空</a>，\(p\in M\)，<a href="#gr-def-freefall" data-dep="+">觀察者</a>的<a href="#gr-def-spacetime" data-dep="~">世界線</a>通過 \(p\)，在 \(p\) 的切向量是 \({\mathbf u}\in T_pM\)。\(\mathbb R{\mathbf u}\) 稱為觀察者在 \(p\) 的<b data-one>時間方向</b>，<a href="#dg-def-perp" data-dep="=→空間方向">正交補</a> \({\mathbf u}^\perp\) 稱為觀察者在 \(p\) 的<b data-one>空間方向</b>。</p></div>
<div class="thm" id="gr-prop-simultaneity" data-toc="命題 {#}　同時的相對性"><p><b>命題 {#}（同時的相對性）</b>　設 \((M,g)\) 為<a href="#gr-def-spacetime">時空</a>，\(p\in M\)，兩個觀察者的世界線在 \(p\) 的切向量是 \({\mathbf u},{\mathbf v}\in T_pM\)。\({\mathbf u}\) 與 \({\mathbf v}\) 不平行時，兩個觀察者在 \(p\) 的<a href="#gr-def-directions">空間方向</a>不同。</p></div>
<div class="ex" id="gr-ex-perp" data-toc="例 {#}　空間方向隨觀察者改變"><p><b>例 {#}（空間方向隨觀察者改變的範例）</b>　設 \((M,g)\) 為<a href="#gr-def-spacetime">時空</a>，\(p\in M\)，\({\mathbf b}_0,{\mathbf b}_1\in T_pM\) 滿足 \(g_p({\mathbf b}_0,{\mathbf b}_0)=-1\)、\(g_p({\mathbf b}_1,{\mathbf b}_1)=1\)、\(g_p({\mathbf b}_0,{\mathbf b}_1)=0\)，\(u^0,u^1\in\mathbb R\)，\({\mathbf u}=u^0{\mathbf b}_0+u^1{\mathbf b}_1\)，\({\mathbf w}=u^1{\mathbf b}_0+u^0{\mathbf b}_1\)，則 \(g_p({\mathbf u},{\mathbf w})=0\)。圖為 \({\mathbf b}_0,{\mathbf b}_1\) 張成的平面，可拖曳 \({\mathbf u}\)：藍線 \(\mathbb R{\mathbf w}\) 是<a href="#dg-def-perp">正交補</a> \({\mathbf u}^\perp\) 與此平面的交集，它與 \({\mathbf u}\) 對稱於黃色的<a href="#dg-causal">光錐</a>，兩者在 \({\mathbf u}\) 類光時重合。</p>
<div class="fig"><svg id="l0" role="img" aria-label="平面上的向量 u、光錐，以及與 u 正交的直線"></svg><div>
<label for="u0"><span>\(u^0\)</span><output id="o0"></output></label><input type="range" id="u0" min="-4" max="4" step="0.1">
<label for="u1"><span>\(u^1\)</span><output id="o1"></output></label><input type="range" id="u1" min="-4" max="4" step="0.1">
<table><tbody><tr><th>\(g_p({\mathbf u},{\mathbf u})\)</th><td id="uu"></td></tr><tr><th>\(g_p({\mathbf w},{\mathbf w})\)</th><td id="ww"></td></tr></tbody></table>
<p id="l0s" aria-live="polite"></p></div></div></div>

<h3 id="gr-proper-time">時間膨脹</h3>
<div class="ex" id="gr-ex-dilation" data-toc="例 {#}　運動時鐘的時間膨脹" data-sym="\(v\) 為時鐘的速率"><p><b>例 {#}（運動時鐘的時間膨脹）</b>　設 \((\mathbb R^4,\eta)\) 為<a href="#gr-def-minkowski">閔考斯基時空</a>，\({\mathbf x}:[a,b]\to\mathbb R^3\) 為光滑曲線，且對所有 \(t\in[a,b]\)，\(|{\mathbf x}'(t)|&lt;c\)。時鐘的世界線是 \(\gamma(t)=(ct,{\mathbf x}(t))\) 時，\(\eta(\boldsymbol\gamma'(t),\boldsymbol\gamma'(t))=-c^2+|{\mathbf x}'(t)|^2\)，所以時鐘量得的<a href="#gr-def-proper-time">固有時間</a>是 \[ \tau=\int_a^b\sqrt{1-\frac{|{\mathbf x}'(t)|^2}{c^2}}\,dt\le b-a \] 等號成立的充分必要條件是 \({\mathbf x}\) 為常數。由<a href="#gr-def-velocity">{##}</a>，\({\mathbf x}\) 為常數的觀察者量得時鐘的速率是 \(|{\mathbf x}'(t)|\)。速率是常數 \(v\) 時，\(\tau=(b-a)\sqrt{1-v^2/c^2}\)。</p></div>
<div class="ex" id="gr-ex-twins" data-toc="例 {#}　雙生子" data-sym="\(v\) 為乙的速率；\(t\) 為時間座標"><p><b>例 {#}（雙生子的範例）</b>　在<a href="#gr-def-minkowski">閔考斯基時空</a>中，甲靜止 10 年，乙以<a href="#gr-def-velocity">速率</a> \(v\) 直線離開 5 年，再以同樣的速率返回，兩人的世界線有相同的起點與終點。由<a href="#gr-ex-dilation">{##}</a>，甲的固有時間是 10 年，乙的固有時間是去程與回程之和，等於 \(10\sqrt{1-v^2/c^2}\) 年。圖的縱軸是 \(t\)（年），橫軸是距離（光年），直立的線是甲，折線是乙，線上的點是各自的時鐘每滿一年的事件，斜線是從起點出發的<a href="#gr-def-light">光</a>。</p>
<div class="fig"><svg id="mu-svg" role="img" aria-label="雙生子的世界線，點標出各自每滿一年的固有時間"></svg><div>
<label for="mu-v"><span>\(v\)</span><output id="mu-ov"></output></label><input type="range" id="mu-v" min="0" max="0.98" step="0.01"><table><tbody><tr><th>甲的固有時間</th><td id="mu-1"></td></tr><tr><th>乙的固有時間</th><td id="mu-t"></td></tr></tbody></table></div></div></div>
<div class="ex" id="gr-ex-muon" data-toc="例 {#}　儲存環中緲子的壽命" data-sym="\(v\) 為緲子的速率"><p><b>例 {#}（儲存環中緲子的壽命）</b>　緲子（muon）靜止時的平均壽命是 \(2.197\ \text{μs}\)，這是以它自己的固有時間計算的。1977 年歐洲核子研究組織（CERN）的實驗讓緲子在環中以固定的<a href="#gr-def-velocity">速率</a> \(v\) 繞圈，\(1/\sqrt{1-v^2/c^2}=29.33\)。由<a href="#gr-ex-dilation">{##}</a>，實驗室的時鐘量得的平均壽命應為 \[ 2.197\ \text{μs}\times29.33=64.4\ \text{μs} \] 帶正電的緲子測得 \(64.419\pm0.058\ \text{μs}\)［<a href="#gr-ref-2">2</a>］。緲子每繞一圈就回到出發的位置，與留在原處的時鐘相比，正是<a href="#gr-ex-twins">{##}</a> 的情形。</p></div></section>

<section id="gr-matter"><h2>{#}　物質的能量動量張量</h2>

<h3 id="gr-matter-1">能量動量張量的分量</h3>
<div class="def" id="gr-def-T" data-toc="定義 {#}　能量動量張量的分量"><p><b>定義 {#}（能量動量張量的分量）</b>　設 \((M,g)\) 為<a href="#gr-def-spacetime" data-dep="+→能量密度、動量密度、壓力、剪應力、真空">時空</a>，\(T\) 為<a href="#gr-def-field-eq" data-dep="+→能量密度、動量密度、壓力、剪應力、真空">能量動量張量</a>，\(p\in M\)，\(\{{\mathbf b}_0,{\mathbf b}_1,{\mathbf b}_2,{\mathbf b}_3\}\) 為 \(T_pM\) 的基底，由某個<a href="#dg-def-frame" data-dep="~正交標架→能量密度；+正交標架→動量密度、壓力、剪應力">正交標架</a>在 \(p\) 的值組成，並滿足 \[ \bigl(g_p({\mathbf b}_\mu,{\mathbf b}_\nu)\bigr)=\begin{pmatrix}-1&0&0&0\\0&1&0&0\\0&0&1&0\\0&0&0&1\end{pmatrix} \] 令 \(T_{\mu\nu}=T_p({\mathbf b}_\mu,{\mathbf b}_\nu)\)。<span data-dep="~→能量密度、動量密度、壓力、剪應力">世界線</span>在 \(p\) 的切向量與 \({\mathbf b}_0\) 同向的<span data-dep="+→能量密度、動量密度、壓力、剪應力">觀察者</span>，把這些分量寫成 \[ (T_{\mu\nu})=\begin{pmatrix}E&-c\pi_1&-c\pi_2&-c\pi_3\\-c\pi_1&P_1&\sigma_{12}&\sigma_{13}\\-c\pi_2&\sigma_{12}&P_2&\sigma_{23}\\-c\pi_3&\sigma_{13}&\sigma_{23}&P_3\end{pmatrix} \]</p><ul>
<li>\(E\) 稱為<b data-one>能量密度</b>（energy density）。</li>
<li>\(\pi_i\) 稱為<b data-one>動量密度</b>（momentum density）在 \({\mathbf b}_i\) 方向的分量。</li>
<li>\(P_i\) 稱為 \({\mathbf b}_i\) 方向的<b data-one>壓力</b>（pressure），負的<span data-dep="=→拉力">壓力</span>稱為<b>拉力</b>（tension）。</li>
<li>\(\sigma_{ij}\) 稱為<b data-one>剪應力</b>（shear stress）。</li></ul><p>\(T=0\) 的區域稱為<b>真空</b>。</p></div>
<p>所有 \(T_{\mu\nu}\) 的單位都是 \(\mathrm{J/m^3}\)，這與壓力的單位 \(\mathrm{Pa}\) 相同。</p>

<h3 id="gr-matter-4">質量、動量與能量</h3>
<div class="def" id="gr-def-mass" data-toc="定義 {#}　質點的質量" data-sym="\({\mathbf n}\) 為 \(N\) 的未來指向的單位法向量；\(B\) 為質點占有的部分；\(\mu_h\) 為 \(h\) 的體積測度"><p><b>定義 {#}（質點的質量）</b>　設 \((M,g)\) 為<a href="#gr-def-spacetime" data-dep="+">時空</a>，\(T\) 為<a href="#gr-def-field-eq" data-dep="+">能量動量張量</a>，<a href="#gr-def-freefall" data-dep="+">質點</a>在 \(p\in M\) 的<a href="#gr-def-velocity" data-dep="=">四維速度</a>是 \({\mathbf u}\)。設 \(N\subseteq M\) 為通過 \(p\) 的三維<span data-dep="+">子流形</span>，<span data-dep="=正交補">\(T_pN={\mathbf u}^\perp\)</span>，\(g\) 在 \(N\) 上的<a href="#dg-def-restriction" data-dep="=">限制</a> \(h\) 是<a href="#dg-def-lorentz" data-dep="~">黎曼度規</a>。設 \({\mathbf n}\) 為沿 \(N\) 的<a href="#dg-def-future" data-dep="~">未來指向</a><span data-dep="~">向量場</span>，與 \(N\) 正交且 \(g({\mathbf n},{\mathbf n})=-1\)，\(B\subseteq N\) 為質點占有的部分。質點在 \(p\) 的<b data-one data-term="質點的質量">質量</b>（mass）定義為<a href="#gr-def-T" data-dep="=">能量密度</a>的<a href="#dg-def-volume" data-dep="=">積分</a>除以 \(c^2\)： \[ m=\frac1{c^2}\int_BT({\mathbf n},{\mathbf n})\,d\mu_h \]</p></div>
<div class="def" id="gr-def-momentum" data-toc="定義 {#}　動量、能量與力"><p><b>定義 {#}（動量、能量與力）</b>　設<a href="#gr-def-mass" data-dep="=→四維動量、力">質量</a> \(m\) 的<a href='#gr-def-freefall' data-dep="+">質點</a>的<span data-dep="~→四維動量、力">世界線</span> \(\gamma\) 以<span data-dep="=→四維動量、力">固有時間</span>為參數。<span data-dep="=四維速度→四維動量">\({\mathbf p}=m\boldsymbol\gamma'\)</span> 稱為質點的<b data-one>四維動量</b>（four-momentum），<span data-dep="=固有加速度→力">\(m\nabla_{\boldsymbol\gamma'}\boldsymbol\gamma'\)</span> 稱為質點受到的<b data-one>力</b>（force）。設<a href="#gr-def-freefall" data-dep="+→能量、動量">觀察者</a>在同一<span data-dep="-">事件</span>的<a href="#gr-def-velocity" data-dep="=→能量、動量">四維速度</a>是 \({\mathbf u}\)。<span data-dep="=四維動量→能量">\(E=-g({\mathbf p},{\mathbf u})\)</span> 稱為觀察者量得的<b data-one>能量</b>（energy），<span data-dep="=四維動量→動量">\({\mathbf p}\)</span> 在 <a href="#dg-prop-perp" data-dep="=正交補→動量">\({\mathbf u}^\perp\)</a> 中的分量稱為觀察者量得的<b data-one>動量</b>（momentum）。</p></div>
<div class="thm" id="gr-prop-momentum" data-toc="命題 {#}　質量、能量與動量的性質"><p><b>命題 {#}（質量、能量與動量的性質）</b>　設<a href="#gr-def-freefall">質點</a>的世界線通過事件 \(p\)。</p><ol><li>質點的大小可以忽略，所以它在 \(p\) 的<a href="#gr-def-mass">質量</a>與 \(N\) 的選擇無關。</li><li>設質點的質量是 \(m\)，相對於觀察者的<a href="#gr-def-velocity">相對速度</a>是 \({\mathbf v}\)。設 \(E\) 為觀察者量得的<a href="#gr-def-momentum">能量</a>，\({\mathbf q}\) 為觀察者量得的<a href="#gr-def-momentum">動量</a>。由<a href="#gr-prop-velocity">{##}</a>， \[ E=\frac{mc^2}{\sqrt{1-|{\mathbf v}|^2/c^2}} \] \[ {\mathbf q}=\frac{m{\mathbf v}}{\sqrt{1-|{\mathbf v}|^2/c^2}} \]</li></ol></div>
<div class="thm" id="gr-prop-T" data-toc="命題 {#}　能量動量張量的分量的意義"><p><b>命題 {#}（能量動量張量的分量的意義）</b>　設 \(p,E,\pi_i,T_{ij}\) 與基底 \(\{{\mathbf b}_0,{\mathbf b}_1,{\mathbf b}_2,{\mathbf b}_3\}\) 如<a href="#gr-def-T">{##}</a>，觀察者在 \(p\) 的<a href="#gr-def-velocity">四維速度</a>是 \(c\,{\mathbf b}_0\)。［<a href="#gr-ref-1">1</a>，Ch. 1］</p><ol><li>觀察者在 \(p\) 量得物質在每單位體積中的<a href="#gr-def-momentum">能量</a>是 \(E\)，<a href="#gr-def-momentum">動量</a>是 \(\sum_{i=1}^3\pi_i{\mathbf b}_i\)。</li><li>對 \(i,j\in\{1,2,3\}\)，在 \(p\) 取垂直於 \({\mathbf b}_j\) 的小平面，\({\mathbf b}_j\) 從它的一側指向另一側。前者對後者施的<a href="#gr-def-momentum">力</a>除以平面的面積，在 \({\mathbf b}_i\) 方向的分量是 \(T_{ij}\)。所以<a href="#gr-def-T">壓力</a>垂直於平面，<a href="#gr-def-T">剪應力</a>平行於平面。</li></ol></div>
<div class="ex" id="gr-ex-shear" data-toc="例 {#}　扭斷粉筆"><p><b>例 {#}（扭斷粉筆的範例）</b>　用兩手把粉筆往相反的方向扭。在粉筆表面的一點，取<a href="#gr-def-T">{##}</a> 的基底，使 \({\mathbf b}_1\) 沿粉筆的軸，\({\mathbf b}_2\) 沿圓周，\({\mathbf b}_3\) 垂直於表面。垂直於軸的截面兩側往相反的方向轉，所以只有剪應力 \(\sigma_{12}=\sigma\)，設 \(\sigma>0\)。把基底在表面上旋轉 \(45^\circ\)，令 \({\mathbf c}_1=\frac{{\mathbf b}_1+{\mathbf b}_2}{\sqrt2}\)、\({\mathbf c}_2=\frac{{\mathbf b}_2-{\mathbf b}_1}{\sqrt2}\)，則 \[ \bigl(T_p({\mathbf b}_i,{\mathbf b}_j)\bigr)_{i,j=1,2}=\begin{pmatrix}0&\sigma\\\sigma&0\end{pmatrix},\qquad\bigl(T_p({\mathbf c}_i,{\mathbf c}_j)\bigr)_{i,j=1,2}=\begin{pmatrix}\sigma&0\\0&-\sigma\end{pmatrix} \] 所以同一個 \(T_p\) 在第二組基底下沒有剪應力，而是在 \({\mathbf c}_1\) 方向受壓，在 \({\mathbf c}_2\) 方向受拉。粉筆不耐拉，裂縫會垂直於 \({\mathbf c}_2\)，與軸夾 \(45^\circ\)。實際扭斷的粉筆，斷面是與軸夾 \(45^\circ\) 的螺旋［<a href="#gr-ref-22">22</a>］。</p></div>

<h3 id="gr-matter-2">理想流體</h3>
<div class="def" id="gr-def-dust" data-toc="定義 {#}　理想流體與塵埃"><p><b>定義 {#}（理想流體與塵埃）</b>　設 \((M,g)\) 為<a href="#gr-def-spacetime" data-dep="+→理想流體">時空</a>，\(\rho,P\in C^\infty(M)\)，\(\rho\ge0\)，\({\mathbf u}\) 為 \(M\) 上的光滑<span data-dep="+→理想流體">向量場</span>，且 \(g({\mathbf u},{\mathbf u})=-c^2\)。密度為 \(\rho\)、<span data-dep="=→理想流體">壓力</span>為 \(P\)、<a href="#gr-def-velocity" data-dep="=→理想流體">四維速度</a>為 \({\mathbf u}\) 的<b>理想流體</b>（perfect fluid）定義為<span data-dep="~→理想流體">能量動量張量</span>為 \[ T({\mathbf X},{\mathbf Y})=\left(\rho+\frac P{c^2}\right)g({\mathbf u},{\mathbf X})\,g({\mathbf u},{\mathbf Y})+P\,g({\mathbf X},{\mathbf Y}) \] 的<span data-dep="~→理想流體">物質</span>，其中 \({\mathbf X},{\mathbf Y}\) 是 \(M\) 上任意的光滑向量場。\(P=0\) 的<span data-dep="~→塵埃">理想流體</span>稱為<b>塵埃</b>（dust）。</p></div>
<div class="thm" id="gr-prop-fluid" data-toc="命題 {#}　理想流體的分量"><p><b>命題 {#}（理想流體的分量）</b>　設 \(\rho,P,{\mathbf u},T\) 為<a href="#gr-def-dust">{##}</a> 的理想流體的密度、壓力、四維速度與能量動量張量。在座標 \((x^0,x^1,x^2,x^3)\) 下，設 \(g_{\mu\nu}\) 與 \(u^\mu\) 為 \(g\) 與 \({\mathbf u}\) 的分量，\(u_\mu=\sum_{\nu=0}^3g_{\mu\nu}u^\nu\)，則 \(T\) 的分量是 \[ T_{\mu\nu}=\left(\rho+\frac P{c^2}\right)u_\mu u_\nu+P\,g_{\mu\nu} \]</p></div>
<div class="ex" id="gr-ex-water" data-toc="例 {#}　靜止與流動的水" data-sym="\(v\) 為流體的速率"><p><b>例 {#}（靜止與流動的水）</b>　設 \(\rho,P,{\mathbf u}\) 如<a href="#gr-def-dust">{##}</a>，基底如<a href="#gr-def-T">{##}</a>。</p><ul>
<li>流體相對於觀察者靜止時，\({\mathbf u}=c\,{\mathbf b}_0\)， \[ (T_{\mu\nu})=\begin{pmatrix}\rho c^2&0&0&0\\0&P&0&0\\0&0&P&0\\0&0&0&P\end{pmatrix} \] 一大氣壓的水有 \(\rho c^2=9.0\times10^{19}\ \mathrm{J/m^3}\)、\(P=1.0\times10^5\ \mathrm{J/m^3}\)，兩者相差約 \(10^{15}\) 倍，所以壓力對 \(g\) 的影響可以忽略。</li>
<li>流體以遠小於 \(c\) 的<a href="#gr-def-velocity">速率</a> \(v\) 沿 \({\mathbf b}_1\) 流動時，\({\mathbf u}\approx c\,{\mathbf b}_0+v\,{\mathbf b}_1\)， \[ (T_{\mu\nu})\approx\begin{pmatrix}\rho c^2&-\rho cv&0&0\\-\rho cv&P+\rho v^2&0&0\\0&0&P&0\\0&0&0&P\end{pmatrix} \] 所以動量密度是 \(\rho v\)。</li></ul></div>
<div class="thm" id="gr-prop-conservation" data-toc="命題 {#}　能量與動量守恆"><p><b>命題 {#}（能量與動量守恆）</b>　設 \((M,g)\) 為<a href="#gr-def-spacetime">時空</a>，\(T\) 為<a href="#gr-def-field-eq">能量動量張量</a>。</p><ol>
<li>對<a href="#gr-def-field-eq">場方程式</a>的兩邊取<a href="#dg-def-divergence">散度</a>，由<a href="#dg-thm-einstein">微分幾何{##}</a> 得 \(\mathrm{div}\,T=0\)。這個式子表示能量與動量在每一點附近守恆。</li>
<li>物質是密度 \(\rho>0\)、<a href="#gr-def-velocity">四維速度</a>為 \({\mathbf u}\) 的<a href="#gr-def-dust">塵埃</a>時，\(\mathrm{div}\,T=0\) 推出 \(\nabla_{\mathbf u}{\mathbf u}=0\)，其中 \(\nabla\) 是 \(g\) 的<a href="#dg-def-levi-civita">列維-奇維塔聯絡</a>。所以塵埃的質點是<a href="#gr-def-freefall">自由落體</a>。</li></ol></div>

<h3 id="gr-matter-3">光</h3>
<div class="ex" id="gr-ex-light" data-toc="例 {#}　光的能量動量張量與光壓" data-sym="\({\mathbf v},{\mathbf w}\in T_pM\)；\(K\) 為光在每單位面積的功率"><p><b>例 {#}（光的能量動量張量與光壓）</b>　設基底如<a href="#gr-def-T">{##}</a>。<a href="#gr-def-light">光</a>沿 \({\mathbf b}_1\) 前進，每單位面積的功率是 \(K\) 時，能量動量張量在這一點是 \[ T_p({\mathbf v},{\mathbf w})=\frac Kc\,g_p({\mathbf k},{\mathbf v})\,g_p({\mathbf k},{\mathbf w}),\qquad{\mathbf k}={\mathbf b}_0+{\mathbf b}_1 \] 寫成矩陣是 \[ (T_{\mu\nu})=\frac Kc\begin{pmatrix}1&-1&0&0\\-1&1&0&0\\0&0&0&0\\0&0&0&0\end{pmatrix} \] 光垂直照在鏡子上並完全反射時，入射光與反射光的壓力相加是 \(\frac{2K}c\)，因此鏡子受的力是光的功率的 \(\frac2c\) 倍。2020 年以約 1 瓦的雷射測得 \(\frac{1.998\pm0.077}c\) 倍［<a href="#gr-ref-21">21</a>］。</p><p>單一方向的光束只在 \({\mathbf b}_1\) 方向有壓力，所以不是<a href="#gr-def-dust">理想流體</a>。若光以相同的強度從所有方向射來，總能量密度為 \(E\)，把各方向光束的能量動量張量相加，不同方向的動量互相抵消，三個方向的壓力相等，得 \[ (T_{\mu\nu})=\begin{pmatrix}E&0&0&0\\[3pt]0&\frac E3&0&0\\[3pt]0&0&\frac E3&0\\[3pt]0&0&0&\frac E3\end{pmatrix} \] 這與密度 \(\rho=\frac E{c^2}\)、壓力 \(P=\frac E3\) 的靜止理想流體相同。</p></div></section>

<section id="gr-em"><h2>{#}　電磁場</h2>

<h3 id="gr-em-1">電磁場、電荷與電流</h3>
<div class="def" id="gr-def-em" data-toc="定義 {#}　電磁場與電荷"><p><b>定義 {#}（電磁場與電荷）</b>　設 \((M,g)\) 為<a href="#gr-def-spacetime" data-dep="+→勞侖茲力方程式">時空</a>，\(\nabla\) 為 \(g\) 的<a href="#dg-def-levi-civita" data-dep="=→勞侖茲力方程式">列維-奇維塔聯絡</a>，\(F\) 為 \(M\) 上的 \(2\)-<a href="#dg-def-form" data-dep="~→勞侖茲力方程式、電磁場">形式</a>，\(q\in\mathbb R\)。設<a href="#gr-def-mass" data-dep="=→勞侖茲力方程式">質量</a> \(m\) 的<a href="#gr-def-freefall" data-dep="+→勞侖茲力方程式">質點</a>的<span data-dep="~→勞侖茲力方程式">世界線</span> \(\gamma:I\to M\) 以<a href="#gr-def-proper-time" data-dep="=→勞侖茲力方程式">固有時間</a>為參數，\(I\subseteq\mathbb R\) 為區間。對所有 \(\tau\in I\) 與 \({\mathbf w}\in T_{\gamma(\tau)}M\) 成立的方程式 \[ g_{\gamma(\tau)}\big(m(\nabla_{\boldsymbol\gamma'}\boldsymbol\gamma')(\tau),{\mathbf w}\big)=q\,F_{\gamma(\tau)}\big({\mathbf w},\boldsymbol\gamma'(\tau)\big) \] 稱為<b data-one>勞侖茲力方程式</b>（Lorentz force equation），\(F\) 稱為<span data-dep="=勞侖茲力方程式→電磁場">它</span>的<b>電磁場</b>（electromagnetic field），\(q\) 稱為<span data-dep="=勞侖茲力方程式→電荷">它</span>的<b>電荷</b>（electric charge）。</p></div>
<div class="def" id="gr-def-maxwell" data-toc="定義 {#}　馬克士威方程式與四維電流"><p><b>定義 {#}（馬克士威方程式與四維電流）</b>　設 \((M,g)\) 為<a href="#gr-def-spacetime" data-dep="+→馬克士威方程式">時空</a>，\(F\) 為 \(M\) 上的 \(2\)-<a href="#dg-def-form" data-dep="~→馬克士威方程式">形式</a>，<span data-dep="~向量場→馬克士威方程式、四維電流">\({\mathbf J}\in\mathfrak X(M)\)</span>。</p><ol>
<li>方程組 \[ dF=0 \] \[ (\mathrm{div}F)({\mathbf X})=-\mu_0\,g({\mathbf J},{\mathbf X})\qquad({\mathbf X}\in\mathfrak X(M)) \] 稱為<b data-one>馬克士威方程式</b>（Maxwell's equations），其中 \(dF\) 是<a href="#dg-def-d" data-dep="=→馬克士威方程式">外微分</a>，\(\mathrm{div}F\) 是<a href="#dg-def-divergence" data-dep="=→馬克士威方程式">散度</a>。\({\mathbf J}\) 稱為<span data-dep="=馬克士威方程式→四維電流">它</span>的<b>四維電流</b>（four-current）。</li>
<li>設 \(p\in M\)，<a href="#gr-def-freefall" data-dep="+→電荷密度、電流密度">觀察者</a>在 \(p\) 的<a href="#gr-def-velocity" data-dep="=→電荷密度、電流密度">四維速度</a>是 \({\mathbf u}\)。由<a href="#dg-prop-perp">{##}</a>，存在唯一的 \(\rho\in\mathbb R\) 與 <span data-dep="=正交補→電流密度">\({\mathbf j}\in{\mathbf u}^\perp\)</span>，使得 <span data-dep="+四維電流→電荷密度、電流密度">\({\mathbf J}_p=\rho{\mathbf u}+{\mathbf j}\)</span>。\(\rho\) 稱為觀察者量得的<b data-one>電荷密度</b>（charge density），表示每單位<span data-dep="-">體積</span>的<a href="#gr-def-em" data-dep="~→電荷密度、電流密度">電荷</a>。\({\mathbf j}\) 稱為觀察者量得的<b data-one>電流密度</b>（current density），它的大小表示每單位時間通過垂直於 \({\mathbf j}\) 的每單位<span data-dep="-">面積</span>的電荷。</li></ol></div>
<div class="ax"><p>\((M,g)\) 為<a href="#gr-axiom-1">{##}</a> 的時空。</p><ol>
<li id="gr-axiom-5" data-toc="公理 {#}　電磁場"><b>公理 {#}（電磁場）</b>　存在 \(M\) 上的 \(2\)-<a href="#dg-def-form">形式</a> \(F\) 與向量場 \({\mathbf J}\)，滿足<a href="#gr-def-maxwell">馬克士威方程式</a>。\({\mathbf J}\) 描述電荷的分布與流動。若<a href="#gr-def-freefall">質點</a>沒有接觸其他物體，而且它自身對 \(F\) 的影響可以忽略，則存在 \(q\in\mathbb R\)，使得它的世界線滿足以 \(F\) 為電磁場、以 \(q\) 為電荷的<a href="#gr-def-em">勞侖茲力方程式</a>。</li></ol></div>
<div class="thm" id="gr-prop-charge" data-toc="命題 {#}　電荷守恆"><p><b>命題 {#}（電荷守恆）</b>　設 \({\mathbf J}\) 為<a href="#gr-def-maxwell">馬克士威方程式</a>的四維電流。由<a href="#dg-prop-div-form">{##}</a>，\({\mathbf J}\) 的<a href="#dg-def-div-vector">散度</a>為零。這個式子表示電荷在每一點附近守恆。［<a href="#gr-ref-31">31</a>，Eq. (22)］</p></div>

<h3 id="gr-em-2">觀察者量得的電場與磁場</h3>
<div class="def" id="gr-def-eb" data-toc="定義 {#}　電場與磁場"><p><b>定義 {#}（電場與磁場）</b>　設 \((M,g)\) 為<a href="#gr-def-spacetime" data-dep="+">時空</a>，\(F\) 為<a href="#gr-def-em" data-dep="+">電磁場</a>，\(p\in M\)，<a href="#gr-def-freefall" data-dep="+">觀察者</a>在 \(p\) 的<a href="#gr-def-velocity" data-dep="=">四維速度</a>是 \({\mathbf u}\)。設 \(\{{\mathbf b}_0,{\mathbf b}_1,{\mathbf b}_2,{\mathbf b}_3\}\) 為 \(T_pM\) 的基底，由某個<a href="#dg-def-frame" data-dep="~">正交標架</a>在 \(p\) 的值組成，\({\mathbf b}_0=\frac1c{\mathbf u}\)，而且右手的拇指、食指與中指互相垂直時，可以依序指向 \({\mathbf b}_1,{\mathbf b}_2,{\mathbf b}_3\)。令 \(F_{\mu\nu}=F_p({\mathbf b}_\mu,{\mathbf b}_\nu)\)，並把這些分量寫成 \[ (F_{\mu\nu})=\begin{pmatrix}0&-\frac{E_1}c&-\frac{E_2}c&-\frac{E_3}c\\[3pt]\frac{E_1}c&0&B_3&-B_2\\[3pt]\frac{E_2}c&-B_3&0&B_1\\[3pt]\frac{E_3}c&B_2&-B_1&0\end{pmatrix} \] \({\mathbf E}=\sum_{i=1}^3E_i{\mathbf b}_i\) 稱為觀察者在 \(p\) 量得的<b data-one>電場</b>（electric field），\({\mathbf B}=\sum_{i=1}^3B_i{\mathbf b}_i\) 稱為觀察者在 \(p\) 量得的<b data-one>磁場</b>（magnetic field）。</p></div>
<div class="thm" id="gr-prop-lorentz" data-toc="命題 {#}　電場與磁場對電荷施的力"><p><b>命題 {#}（電場與磁場對電荷施的力）</b>　設 \(p,{\mathbf u},{\mathbf E},{\mathbf B}\) 與基底 \(\{{\mathbf b}_0,{\mathbf b}_1,{\mathbf b}_2,{\mathbf b}_3\}\) 如<a href="#gr-def-eb">{##}</a>。</p><ol>
<li>\({\mathbf E}\) 與 \({\mathbf B}\) 由 \(F\) 與 \({\mathbf u}\) 決定，與基底的選擇無關。</li>
<li>設質點滿足<a href="#gr-def-em">勞侖茲力方程式</a>，質量是 \(m\)，電荷是 \(q\)，世界線 \(\gamma\) 通過 \(p\)，在 \(p\) 相對於觀察者的<a href="#gr-def-velocity">相對速度</a>是 \({\mathbf v}=\sum_{i=1}^3v_i{\mathbf b}_i\)。令 \(\lambda=\frac1{\sqrt{1-|{\mathbf v}|^2/c^2}}\)。質點在 \(p\) 受到的<a href="#gr-def-momentum">力</a>是 \[ m\nabla_{\boldsymbol\gamma'}\boldsymbol\gamma'=\lambda q\Bigl(\tfrac{g_p({\mathbf E},{\mathbf v})}{c^2}{\mathbf u}+{\mathbf E}+{\mathbf v}\times{\mathbf B}\Bigr) \] 其中 \({\mathbf v}\times{\mathbf B}=(v_2B_3-v_3B_2){\mathbf b}_1+(v_3B_1-v_1B_3){\mathbf b}_2+(v_1B_2-v_2B_1){\mathbf b}_3\)。［<a href="#gr-ref-32">32</a>，§5.4.1］</li></ol></div>
<div class="thm" id="gr-prop-boost" data-toc="命題 {#}　電場與磁場隨觀察者改變" data-sym="\(E_i,B_i\) 為第一個觀察者量得的電場與磁場的分量；\(\widetilde E_i,\widetilde B_i\) 為第二個觀察者量得的電場與磁場的分量；\(v\) 為第二個觀察者的相對速度的分量"><p><b>命題 {#}（電場與磁場隨觀察者改變）</b>　設 \(p,{\mathbf u}\) 與基底 \(\{{\mathbf b}_0,{\mathbf b}_1,{\mathbf b}_2,{\mathbf b}_3\}\) 如<a href="#gr-def-eb">{##}</a>。設第二個觀察者的世界線也通過 \(p\)，相對於第一個觀察者的<a href="#gr-def-velocity">相對速度</a>是 \(v{\mathbf b}_1\)，其中 \(|v|\lt c\)。令 \[ \widetilde{\mathbf b}_0=\frac{{\mathbf b}_0+\frac vc{\mathbf b}_1}{\sqrt{1-v^2/c^2}},\qquad\widetilde{\mathbf b}_1=\frac{{\mathbf b}_1+\frac vc{\mathbf b}_0}{\sqrt{1-v^2/c^2}} \] \[ \widetilde{\mathbf b}_2={\mathbf b}_2,\qquad\widetilde{\mathbf b}_3={\mathbf b}_3 \]</p><ol>
<li>第二個觀察者在基底 \(\{\widetilde{\mathbf b}_0,\widetilde{\mathbf b}_1,\widetilde{\mathbf b}_2,\widetilde{\mathbf b}_3\}\) 下量得的電場與磁場的分量是［<a href="#gr-ref-32">32</a>，Eqs. (5.16)–(5.17)］ \[ \begin{aligned}\widetilde E_1&=E_1&\widetilde B_1&=B_1\\[2pt]\widetilde E_2&=\frac{E_2-vB_3}{\sqrt{1-v^2/c^2}}&\widetilde B_2&=\frac{B_2+\frac v{c^2}E_3}{\sqrt{1-v^2/c^2}}\\[2pt]\widetilde E_3&=\frac{E_3+vB_2}{\sqrt{1-v^2/c^2}}&\widetilde B_3&=\frac{B_3-\frac v{c^2}E_2}{\sqrt{1-v^2/c^2}}\end{aligned} \]</li>
<li>\(\sum_{i=1}^3E_iB_i\) 與 \(\sum_{i=1}^3\left(E_i^2-c^2B_i^2\right)\) 的值與觀察者無關。</li></ol></div>
<div class="thm" id="gr-prop-maxwell-flat" data-toc="命題 {#}　平坦時空的馬克士威方程式" data-sym="\({\mathbf E}\) 為觀察者量得的電場；\({\mathbf B}\) 為觀察者量得的磁場；\(\rho\) 為觀察者量得的電荷密度；\({\mathbf j}\) 為觀察者量得的電流密度"><p><b>命題 {#}（平坦時空的馬克士威方程式）</b>　在<a href="#gr-def-minkowski">閔考斯基時空</a>中取標準座標 \((ct,x^1,x^2,x^3)\)，並取空間座標固定的觀察者。設他們量得的<a href="#gr-def-eb">電場與磁場</a>是 \({\mathbf E},{\mathbf B}\)，<a href="#gr-def-maxwell">電荷密度與電流密度</a>是 \(\rho,{\mathbf j}\)。在每個固定的 \(t\)，把 \({\mathbf E},{\mathbf B},{\mathbf j}\) 看成 \(\mathbb R^3\) 上的向量場，\(\mathrm{div}\) 與 \(\mathrm{curl}\) 為它們對標準內積給出的度規與 \(3\)-形式 \(\det\) 的<a href="#dg-def-div-vector">散度</a>與<a href="#dg-def-curl">旋度</a>。<a href="#gr-def-maxwell">馬克士威方程式</a>的 \(dF=0\) 等價於 \[ \mathrm{div}\,{\mathbf B}=0,\qquad\mathrm{curl}\,{\mathbf E}=-\frac{\partial{\mathbf B}}{\partial t} \] 另一個方程式等價於 \[ \mathrm{div}\,{\mathbf E}=\mu_0c^2\rho,\qquad\mathrm{curl}\,{\mathbf B}=\mu_0\,{\mathbf j}+\frac1{c^2}\frac{\partial{\mathbf E}}{\partial t} \]</p></div>

<h3 id="gr-em-4">光</h3>
<div class="def" id="gr-def-light" data-toc="定義 {#}　光、光線與波長" data-sym="\(\theta\) 為光的相位乘以 \(\varepsilon\)；\(\varepsilon\) 為與波長成正比的正數；\(R_\varepsilon\) 為 \(F_\varepsilon\) 中除去前兩項的部分；\({\mathbf k}\) 為由 \(d\theta\) 決定的向量場"><p><b>定義 {#}（光、光線與波長）</b>　設 \((M,g)\) 為<a href="#gr-def-spacetime" data-dep="+→光、光線">時空</a>，\(U\subseteq M\) 為開集，\(\theta\in C^\infty(U)\)，\(d\theta\) 處處不為零。設 \(A,B\) 為 \(U\) 上的 \(2\)-<a href="#dg-def-form" data-dep="~→光">形式</a>，在每一點不同時為零。</p><ol>
<li>設對每個夠小的 \(\varepsilon>0\)，\(R_\varepsilon\) 為 \(U\) 上的 \(2\)-形式，而且在<span data-dep="~→光">座標卡</span>的每個緊緻子集上，\(R_\varepsilon\) 的分量以及分量的一階偏導數的 \(\varepsilon\) 倍都對 \(\varepsilon\) 有界。令 \[ F_\varepsilon=\cos\!\left(\frac\theta\varepsilon\right)A+\sin\!\left(\frac\theta\varepsilon\right)B+\varepsilon R_\varepsilon \] 若每個 \(F_\varepsilon\) 都滿足<a href="#gr-def-maxwell" data-dep="~→光">四維電流</a>為零的<a href="#gr-def-maxwell" data-dep="=→光">馬克士威方程式</a>，則 \(\varepsilon\) 很小的 \(F_\varepsilon\) 稱為<b>光</b>（light）。</li>
<li>設<span data-dep="~→光線">向量場</span> \({\mathbf k}\in\mathfrak X(U)\) 對所有 \({\mathbf X}\in\mathfrak X(U)\) 滿足 <span data-dep="+光→光線">\(g({\mathbf k},{\mathbf X})=d\theta({\mathbf X})\)</span>。切向量處處等於 \({\mathbf k}\)，或處處等於 \(-{\mathbf k}\) 的<span data-dep="~光滑曲線→光線">曲線</span>稱為<b>光線</b>（light ray）。</li>
<li>設 \(p\in U\)，<a href="#gr-def-freefall" data-dep="+→頻率、波長">觀察者</a>在 \(p\) 的<a href="#gr-def-velocity" data-dep="=→頻率">四維速度</a>是 \({\mathbf u}\)。他在 \(p\) 量得的<span data-dep="+→頻率、波長">光</span>的<b data-one>頻率</b>（frequency）定義為 \(\frac1{2\pi\varepsilon}|d\theta_p({\mathbf u})|\)，<b data-one>波長</b>（wavelength）定義為 \(c\) 除以<span data-dep="=→波長">頻率</span>。</li></ol></div>
<div class="thm" id="gr-prop-light" data-toc="命題 {#}　光線是類光測地線"><p><b>命題 {#}（光線是類光測地線）</b>　設 \(\theta,A,B,F_\varepsilon,{\mathbf k}\) 如<a href="#gr-def-light">{##}</a>，\(\nabla\) 為 \(g\) 的<a href="#dg-def-levi-civita">列維-奇維塔聯絡</a>。</p><ol>
<li>把 \(F_\varepsilon\) 代入<a href="#gr-def-maxwell">馬克士威方程式</a>，由 \(\varepsilon\to0\) 時 \(\frac1\varepsilon\) 的係數得 \(g({\mathbf k},{\mathbf k})=0\)。由此再得 \(\nabla_{\mathbf k}{\mathbf k}=0\)。所以<a href="#gr-def-light">光線</a>是<a href="#dg-causal">類光</a>的<a href="#dg-geodesic">測地線</a>［<a href="#gr-ref-39">39</a>，§2.1、§3.1］。</li>
<li>在每一點，\({\mathbf k}\) 與 \(-{\mathbf k}\) 中恰有一個是<a href="#dg-def-future">未來指向</a>，所以適當選擇方向後，光線是<a href="#gr-def-spacetime">世界線</a>。由<a href="#gr-prop-velocity">{##}</a>，它相對於任何觀察者的<a href="#gr-def-velocity">速率</a>都是 \(c\)。</li>
<li>光的強弱沿光線傳遞： \[ \nabla_{\mathbf k}A=-\tfrac12(\mathrm{div}\,{\mathbf k})A,\qquad\nabla_{\mathbf k}B=-\tfrac12(\mathrm{div}\,{\mathbf k})B \] 其中 \(\mathrm{div}\,{\mathbf k}\) 是<a href="#dg-def-div-vector">散度</a>。所以沿一條光線，\(A,B\) 由它們在一點的值決定，與其他光線上的值無關［<a href="#gr-ref-39">39</a>，§3.1］。</li></ol></div>
<p>光是分布在時空區域中的電磁場，不是沿一條世界線運動的物體。由<a href="#gr-prop-light">{##}</a> 的第三項，很窄的光束會一直集中在同一束光線附近，所以光線描述光束的路徑。可見光的波長約 \(5\times10^{-7}\ \mathrm m\)，遠小於星體附近的度規變化的尺度，所以這個近似很準確。水或玻璃中有隨光運動的電荷，四維電流不為零，所以<a href="#gr-prop-light">{##}</a> 不適用，光可以折射。</p>

<h3 id="gr-em-3">運動的電荷</h3>
<div class="ex" id="gr-ex-lhc" data-toc="例 {#}　加速器中質子的速率" data-sym="\(m\) 為質子的質量；\(q\) 為質子的電荷；\(v\) 為質子的速率；\(B\) 為磁場的大小；\(r\) 為圓弧的半徑"><p><b>例 {#}（加速器中質子的速率）</b>　在<a href="#gr-def-minkowski">閔考斯基時空</a>中，空間座標固定的觀察者量得的<a href="#gr-def-eb">電場</a>為零，磁場的大小是固定的 \(B\)。質子以垂直於磁場的速度運動時，由<a href="#gr-prop-lorentz">{##}</a>，它的<a href="#gr-def-velocity">速率</a> \(v\) 固定，軌跡是半徑 \(r\) 的圓弧，滿足 \[ \frac{mv}{\sqrt{1-v^2/c^2}}=qBr \] 大型強子對撞機（LHC）的設計值是 \(B=8.33\ \text{T}\)、\(r=2804\ \text{m}\)［<a href="#gr-ref-33">33</a>，Table 3.4］。代入得 \(\frac{qBr}{mc}=7463\)，所以 \(v=(1-9.0\times10^{-9})\,c\)。質子每秒繞行周長 \(26659\ \text{m}\) 的環 \(11245.5\) 圈［<a href="#gr-ref-34">34</a>］，速率是 \(2.998\times10^8\ \text{m/s}\)，與計算一致。牛頓力學的 \(mv=qBr\) 則會給出 \(v=7463\,c\)。</p></div>
<div class="ex" id="gr-ex-wire" data-toc="例 {#}　導線旁的運動電荷" data-sym="\({\mathbf E}\) 為第一個觀察者量得的電場；\({\mathbf B}\) 為第一個觀察者量得的磁場；\(\widetilde{\mathbf E}\) 為第二個觀察者量得的電場；\(q\) 為質點的電荷；\(I\) 為導線的電流；\(s\) 為電荷到導線的距離；\(v\) 為電荷的速度的分量；\(\widetilde{\mathbf u}\) 為第二個觀察者的四維速度"><p><b>例 {#}（導線旁的運動電荷）</b>　在<a href="#gr-def-minkowski">閔考斯基時空</a>中取標準座標 \((ct,x^1,x^2,x^3)\)。導線沿 \(x^1\) 軸放置，每單位時間有電荷 \(I>0\) 往 \(x^1\) 增加的方向通過。空間座標固定的觀察者量得導線的<a href="#gr-def-maxwell">電荷密度</a>為零。由<a href="#gr-prop-maxwell-flat">{##}</a>，他在點 \((x^1,x^2,x^3)=(0,s,0)\)（\(s>0\)）量得 \[ {\mathbf E}=0,\qquad{\mathbf B}=\frac{\mu_0I}{2\pi s}\,{\mathbf b}_3,\qquad{\mathbf b}_\mu=\frac{\boldsymbol\partial}{\boldsymbol\partial x^\mu} \] 設電荷 \(q>0\) 的質點在這一點以<a href="#gr-def-velocity">相對速度</a> \(v{\mathbf b}_1\) 運動，\(0\lt v\lt c\)。</p><ul>
<li>由<a href="#gr-prop-lorentz">{##}</a>，質點受到的<a href="#gr-def-momentum">力</a>是 \[ \frac{q\,v{\mathbf b}_1\times{\mathbf B}}{\sqrt{1-v^2/c^2}}=-\frac{1}{\sqrt{1-v^2/c^2}}\,\frac{\mu_0Iqv}{2\pi s}\,{\mathbf b}_2 \] 力指向導線，來自磁場。</li>
<li>第二個觀察者隨質點運動，所以質點相對於他的速度是零，磁場對質點不施力。由<a href="#gr-prop-boost">{##}</a>，他量得的電場是 \[ \widetilde{\mathbf E}=-\frac{1}{\sqrt{1-v^2/c^2}}\,\frac{\mu_0Iv}{2\pi s}\,{\mathbf b}_2 \] 力 \(q\widetilde{\mathbf E}\) 與前一個觀察者算出的相同，來自電場。</li>
<li>這個電場來自導線上的電荷。由<a href="#gr-def-maxwell">{##}</a>，第二個觀察者的四維速度是 \(\widetilde{\mathbf u}\) 時，量得的電荷密度是 \(-\frac1{c^2}g({\mathbf J},\widetilde{\mathbf u})\)，所以每單位長度的導線帶有電荷 \[ -\frac{1}{\sqrt{1-v^2/c^2}}\,\frac{Iv}{c^2} \] 它是負的，因此吸引 \(q>0\) 的質點。</li></ul>
<p>第二條平行的導線中也有往同方向流動的電荷，所以兩條導線互相吸引。兩條導線相距 \(1\ \text{m}\)，電流都是 \(1\ \text{A}\) 時，每公尺導線受的力是 \(\frac{\mu_0(1\ \text{A})^2}{2\pi(1\ \text{m})}=2\times10^{-7}\ \text{N/m}\)。1948 年到 2019 年，安培就是用這個力定義的［<a href="#gr-ref-35">35</a>］。</p></div></section>

<section class="part" id="gr-part-2"><h2>第二篇　不自轉的星體與黑洞</h2></section>

<section id="gr-schwarzschild"><h2>{#}　史瓦西時空</h2>

<h3 id="gr-schwarzschild-1">球對稱的真空解</h3>
<div class="def" id="gr-def-schwarzschild" data-toc="定義 {#}　史瓦西時空" data-sym="\(m\) 為史瓦西時空的質量"><p><b>定義 {#}（史瓦西時空）</b>　設 \(r_s>0\)，單位為長度。<b data-one>史瓦西半徑</b>（Schwarzschild radius）<span data-dep="+史瓦西時空→史瓦西半徑">為 \(r_s\)</span> 的<b>史瓦西時空</b>（Schwarzschild spacetime）定義為 \(\mathbb R\times(r_s,\infty)\times S^2\)，並帶有下列<a href="#dg-def-lorentz" data-dep="~→史瓦西時空">勞侖茲度規</a> \(g\)：在座標 \((x^0,x^1,x^2,x^3)=(ct,r,\theta,\varphi)\) 下，其中 \((\theta,\varphi)\) 是 \(S^2\) 的球座標，分量矩陣是 \[ (g_{\mu\nu})=\begin{pmatrix}-\left(1-\frac{r_s}r\right)&0&0&0\\[2pt]0&\left(1-\frac{r_s}r\right)^{-1}&0&0\\[2pt]0&0&r^2&0\\[2pt]0&0&0&r^2\sin^2\theta\end{pmatrix} \] <span data-dep="+史瓦西時空→史瓦西時空的質量">這個時空</span>的<b data-one data-term="史瓦西時空的質量">質量</b>（mass）定義為 <span data-dep="=史瓦西半徑→史瓦西時空的質量">\(m=\frac{c^2r_s}{2G}\)</span>，它與牛頓力學的質量的關係見<a href="#gr-ex-gravity">{##}</a>。</p></div>
<div class="thm" id="gr-thm-schwarzschild" data-toc="定理 {#}　真空解與伯克霍夫定理" data-sym="\(\Gamma^\lambda_{\mu\nu}\) 為 \(g\) 的克氏符號"><p><b>定理 {#}（真空解與伯克霍夫定理）</b>　設 \(g\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的度規，\(r_s\) 為其史瓦西半徑。</p><ol>
<li>\(g\) 在座標 \((ct,r,\theta,\varphi)\) 下非零的<a href="#dg-christoffel">克氏符號</a>為 \[ \begin{gathered}\Gamma^0_{01}=\Gamma^0_{10}=\frac{r_s}{2r(r-r_s)},\quad\Gamma^1_{00}=\frac{r_s(r-r_s)}{2r^3},\quad\Gamma^1_{11}=-\frac{r_s}{2r(r-r_s)}\\ \Gamma^1_{22}=-(r-r_s),\quad\Gamma^1_{33}=-(r-r_s)\sin^2\theta,\quad\Gamma^2_{33}=-\sin\theta\cos\theta\\ \Gamma^2_{12}=\Gamma^2_{21}=\Gamma^3_{13}=\Gamma^3_{31}=\frac1r,\quad\Gamma^3_{23}=\Gamma^3_{32}=\frac{\cos\theta}{\sin\theta}\end{gathered} \] 由此算出<a href="#dg-def-ricci">里奇曲率</a>為零，所以 \(g\) 滿足能量動量張量與宇宙學常數皆為零的<a href="#gr-def-field-eq">場方程式</a>。</li>
<li>伯克霍夫定理（Birkhoff's theorem）：宇宙學常數為零時，球對稱星體外部的真空區域，<a href="#dg-def-isometry">等距</a>於某個史瓦西時空在 \(r>R\) 的部分，\(R\) 是星體表面的 \(r\) 座標［<a href="#gr-ref-1">1</a>，Ch. 7］。</li></ol></div>
<div class="def" id="gr-def-star-mass" data-toc="定義 {#}　星體的質量"><p><b>定義 {#}（星體的質量）</b>　設<span data-dep="+">星體</span>與<span data-dep="~">史瓦西時空</span>如<a href="#gr-thm-schwarzschild">{##}</a> 的第二項。該史瓦西時空的<a href="#gr-def-schwarzschild" data-dep="=">質量</a>稱為星體的<b data-one data-term="星體的質量">質量</b>。</p></div>

<h3 id="gr-schwarzschild-2">停在原地的時鐘與質點</h3>
<div class="ex" id="gr-ex-static-clock" data-toc="例 {#}　不同高度的兩個時鐘" data-sym="\(R\) 為時鐘所在的 \(r\) 座標；\(h\) 為兩個時鐘的高度差"><p><b>例 {#}（不同高度的兩個時鐘）</b>　設 \(r_s\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的史瓦西半徑。時鐘停在 \(r=R\)，\(\theta,\varphi\) 不變，\(t\) 從 \(a\) 到 \(b\) 時，由<a href="#gr-axiom-3">{##}</a>，它的固有時間是 \[ \tau(R)=(b-a)\sqrt{1-\frac{r_s}R} \] 所以位置越高的時鐘走得越快。設 \(h>0\) 遠小於 \(R\)，則 \[ \frac{\tau(R+h)}{\tau(R)}-1\approx\frac{r_s\,h}{2R^2} \] 在地球表面，\(R=6.371\times10^6\ \mathrm m\)，\(r_s=8.87\times10^{-3}\ \mathrm m\)。</p><ul>
<li>\(h=0.33\ \mathrm m\) 時，計算值是 \(3.6\times10^{-17}\)。2010 年以兩個鋁離子光學原子鐘測得 \((4.1\pm1.6)\times10^{-17}\)［<a href="#gr-ref-3">3</a>］。</li>
<li>\(h=452.6\ \mathrm m\) 時，計算值是 \(4.95\times10^{-14}\)。2018 年在東京晴空塔以兩個鍶光晶格鐘測得 \(4.93\times10^{-14}\)。兩者的差異主要來自把地球當成不自轉的球；改用當地實測的<a href="#gr-def-surface-gravity">重力加速度</a>計算後，測量值與理論值的相對差異是 \((1.4\pm9.1)\times10^{-5}\)［<a href="#gr-ref-8">8</a>，§4.2］。</li></ul></div>
<div class="def" id="gr-def-surface-gravity" data-toc="定義 {#}　重力加速度"><p><b>定義 {#}（重力加速度）</b>　停在<span data-dep="+">星體</span>表面的<a href="#gr-def-freefall" data-dep="~">質點</a>的<span data-dep="=">固有加速度</span>的大小，稱為該處的<b data-one>重力加速度</b>（gravitational acceleration）。</p></div>
<div class="ex" id="gr-ex-standing" data-toc="例 {#}　站在地面的人不是自由落體" data-sym="\(R\) 為人所在的 \(r\) 座標；\(\gamma\) 為人的世界線；\(\Gamma^\lambda_{\mu\nu}\) 為史瓦西時空的度規的克氏符號"><p><b>例 {#}（站在地面的人不是自由落體）</b>　設 \(r_s\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的史瓦西半徑，人停在 \(r=R\)，\(\theta,\varphi\) 不變，世界線 \(\gamma\) 以固有時間為參數。\(\boldsymbol\gamma'\) 只有第 \(0\) 個分量不為零，由<a href="#gr-thm-schwarzschild">{##}</a> 的 \(\Gamma^1_{00}\) 得 \[ \nabla_{\boldsymbol\gamma'}\boldsymbol\gamma'=\frac{c^2r_s}{2R^2}\,\frac{\boldsymbol\partial}{\boldsymbol\partial r}\ne0 \] 所以 \(\gamma\) 不是<a href="#dg-geodesic">測地線</a>，人不是<a href="#gr-def-freefall">自由落體</a>。代入地球的 \(r_s=8.87\times10^{-3}\ \mathrm m\)、\(R=6.371\times10^6\ \mathrm m\)，係數是 \(9.82\ \mathrm{m/s^2}\)，方向朝外。\(r_s\) 遠小於 \(R\)，所以固有加速度的大小也約是這個值，這是地球表面的<a href="#gr-def-surface-gravity">重力加速度</a>。人的<a href="#gr-def-mass">質量</a>乘以這個固有加速度，是地面對人施的<a href="#gr-def-momentum">力</a>。實際放在地面上的加速度計，讀數約為 \(9.8\ \mathrm{m/s^2}\)，自由落下的加速度計，讀數為零。</p></div></section>

<section id="gr-newton"><h2>{#}　牛頓極限與潮汐力</h2>

<h3 id="gr-newton-1">弱重力場</h3>
<div class="thm" id="gr-prop-newton" data-toc="命題 {#}　弱重力場" data-sym="\((x^0,x^1,x^2,x^3)\) 為座標，\(x^0=ct\)；\(x^i\) 為自由落體的第 \(i\) 個座標"><p><b>命題 {#}（弱重力場）</b>　設 \(V\subseteq\mathbb R^3\) 為開集，\(\Phi:V\to\mathbb R\) 光滑且 \(|\Phi|&lt;\frac{c^2}2\)，\(g\) 為 \(\mathbb R\times V\) 上的度規，在座標 \((x^0,x^1,x^2,x^3)\)、\(x^0=ct\) 下，分量矩陣是 \[ (g_{\mu\nu})=\begin{pmatrix}-\left(1+\frac{2\Phi}{c^2}\right)&0&0&0\\[4pt]0&1-\frac{2\Phi}{c^2}&0&0\\[4pt]0&0&1-\frac{2\Phi}{c^2}&0\\[4pt]0&0&0&1-\frac{2\Phi}{c^2}\end{pmatrix} \] 固定 \(\Phi\)、質點的初始位置與 \(\frac{dx^i}{dt}\) 的初始值，把下列各量對 \(\frac1{c^2}\) 展開［<a href="#gr-ref-1">1</a>，Ch. 4］：</p><ol>
<li><a href="#gr-def-freefall">自由落體</a>的世界線以 \(t\) 為參數時，對 \(i=1,2,3\)， \[ \frac{d^2x^i}{dt^2}=-\frac{\partial\Phi}{\partial x^i}+O\!\left(\frac1{c^2}\right) \]</li>
<li>設 \(\mathrm{Ric},S\) 為 \(g\) 的<a href="#dg-def-ricci">里奇曲率與純量曲率</a>，則 \(\mathrm{Ric}-\frac12S\,g\) 的 \(00\) 分量為 \[ \frac2{c^2}\sum_{i=1}^3\frac{\partial^2\Phi}{\partial(x^i)^2}+O\!\left(\frac1{c^4}\right) \] 其他分量都是 \(O\!\left(\frac1{c^4}\right)\)。</li></ol></div>
<div class="def" id="gr-def-potential" data-toc="定義 {#}　重力位與物質的密度"><p><b>定義 {#}（重力位與物質的密度）</b>　設 <span data-dep="+度規→重力位；~度規→物質的密度">\(\Phi\) 與 \(g\)</span> 如<a href="#gr-prop-newton">{##}</a>，\(T\) 為<span data-dep="+→物質的密度">能量動量張量</span>，\(T_{00}\) 為其在同一組座標下的 \(00\) 分量。\(\Phi\) 稱為<b data-one>重力位</b>（gravitational potential），\(\rho=\frac{T_{00}}{c^2}\) 稱為<span data-dep="~→物質的密度">物質</span>的<b data-one data-term="物質的密度">密度</b>（density）。</p></div>
<p id="gr-coupling" data-toc="場方程式的係數">設 \(\Phi\) 與 \(g\) 如<a href="#gr-prop-newton">{##}</a>，物質靜止，能量動量張量的分量到最低階只有 \(T_{00}\) 不為零。設 \(\rho\) 為物質的<a href="#gr-def-potential">密度</a>，它包含所有形式的能量。宇宙學常數為零時，<a href="#gr-def-field-eq">場方程式</a>的 \(00\) 分量到最低階是 \[ \frac2{c^2}\sum_{i=1}^3\frac{\partial^2\Phi}{\partial(x^i)^2}=\frac{8\pi G}{c^4}\,\rho c^2,\qquad\text{所以}\qquad\sum_{i=1}^3\frac{\partial^2\Phi}{\partial(x^i)^2}=4\pi G\rho \] 這是牛頓力學中<a href="#gr-def-potential">重力位</a>的方程式，<a href="#gr-prop-newton">{##}</a> 的第一項則是牛頓的運動方程式。場方程式的係數若換成另一個常數，就得不到 \(4\pi G\rho\)，所以係數必須是 \(\frac{8\pi G}{c^4}\)。</p>
<div class="ex" id="gr-ex-gravity" data-toc="例 {#}　地球表面的重力加速度" data-sym="\(m\) 為星體的質量；\(r\) 為到星體中心的距離；\((x^1,x^2,x^3)\) 為直角座標；\(t\) 為時間座標"><p><b>例 {#}（地球表面的重力加速度）</b>　在牛頓力學中，質量 \(m\) 的球對稱星體外部的<a href="#gr-def-potential">重力位</a>是 \(\Phi=-\frac{Gm}r\)。代入<a href="#gr-prop-newton">{##}</a> 得 \(g_{00}=-\left(1-\frac{2Gm}{c^2r}\right)\)，與質量 \(m\) 的<a href="#gr-def-schwarzschild">史瓦西時空</a>的 \(g_{00}\) 相同，所以<a href="#gr-def-schwarzschild">{##}</a> 的質量在牛頓極限下就是牛頓力學的質量。由<a href="#gr-prop-newton">{##}</a>，自由落體的 \(\left(\frac{d^2x^1}{dt^2},\frac{d^2x^2}{dt^2},\frac{d^2x^3}{dt^2}\right)\) 的長度是 \(\frac{Gm}{r^2}\)。代入地球的 \(m=5.97\times10^{24}\ \mathrm{kg}\)、\(r=6.371\times10^6\ \mathrm m\)，得 \(9.82\ \mathrm{m/s^2}\)；實際測得的值隨緯度從赤道的 \(9.78\ \mathrm{m/s^2}\) 增加到兩極的 \(9.83\ \mathrm{m/s^2}\)，差異來自地球的自轉與扁率。</p></div>

<h3 id="gr-newton-2">潮汐力</h3>
<div class="def" id="gr-def-tide" data-toc="定義 {#}　潮汐加速度與潮汐力"><p><b>定義 {#}（潮汐加速度與潮汐力）</b>　設 \(\gamma\) 為<a href="#gr-def-freefall" data-dep="+">自由落體</a>的<span data-dep="~→潮汐加速度">世界線</span>，以<span data-dep="=→潮汐加速度">固有時間</span>為參數，\({\mathbf J}\) 為鄰近的自由落體相對於 \(\gamma\) 的位置，意義如<a href="#dg-thm-deviation">微分幾何{##}</a>。<span data-dep="=沿曲線的共變導數→潮汐加速度">\(\nabla_{\boldsymbol\gamma'}(\nabla_{\boldsymbol\gamma'}{\mathbf J})\)</span> 稱為位置 \({\mathbf J}\) 的<b data-one>潮汐加速度</b>（tidal acceleration）。<span data-dep="+→潮汐力">物體</span>的質心沿 \(\gamma\) 運動時，物體在位置 \({\mathbf J}\) 的部分的<a href="#gr-def-mass" data-dep="=→潮汐力">質量</a>乘以<span data-dep="=→潮汐力">潮汐加速度</span>，稱為這個部分受到的<b data-one>潮汐力</b>（tidal force）。</p></div>
<div class="ex" id="gr-ex-tide" data-toc="例 {#}　沿半徑落下的物體受到的潮汐力"><p><b>例 {#}（沿半徑落下的物體受到的潮汐力）</b>　設 \(m,r_s\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的質量與史瓦西半徑，\(\gamma\) 為沿半徑方向的<a href="#gr-def-freefall">自由落體</a>的世界線，以固有時間為參數。由<a href="#dg-thm-deviation">微分幾何{##}</a>，鄰近的自由落體相對於 \(\gamma\) 的位置 \({\mathbf J}\) 與 \(\boldsymbol\gamma'\) 正交時， \[ \nabla_{\boldsymbol\gamma'}(\nabla_{\boldsymbol\gamma'}{\mathbf J})=\begin{cases}\dfrac{c^2r_s}{r^3}\,{\mathbf J}=\dfrac{2Gm}{r^3}\,{\mathbf J},&{\mathbf J}\text{ 在半徑方向}\\[2ex]-\dfrac{c^2r_s}{2r^3}\,{\mathbf J}=-\dfrac{Gm}{r^3}\,{\mathbf J},&{\mathbf J}\text{ 與半徑方向垂直}\end{cases} \] 所以一群自由落體在半徑方向互相遠離，在垂直的方向互相靠近，因此<a href="#gr-def-tide">潮汐力</a>在半徑方向把物體拉長，在垂直的方向把物體壓縮。</p><ul>
<li>在地球表面，\(\frac{2Gm}{r^3}=3.08\times10^{-6}\ \mathrm{s^{-2}}\)，也就是高度每增加 \(1\ \mathrm m\)，重力加速度減少 \(3.08\times10^{-6}\ \mathrm{m/s^2}\)。1985 年的一份報告在美國內華達州以重力儀測得 76 個值，平均是 \(3.02\times10^{-6}\ \mathrm{s^{-2}}\)，範圍是 \(2.92\times10^{-6}\) 到 \(3.15\times10^{-6}\)［<a href="#gr-ref-23">23</a>］。當地的地形與地下岩石的密度會造成差異。</li>
<li>在 \(r=r_s\)，半徑方向的係數是 \(\frac{c^2}{r_s^2}\)，所以<a href="#gr-def-horizon">黑洞</a>的質量越大，事件視界處的潮汐力越小。長 \(2\ \mathrm m\) 的物體兩端的加速度差，在 \(10\) 倍太陽質量的黑洞是 \(2\times10^8\ \mathrm{m/s^2}\)，在銀河系中心的黑洞只有 \(1\times10^{-3}\ \mathrm{m/s^2}\)。</li></ul></div></section>

<section id="gr-orbits"><h2>{#}　質點的軌道</h2>

<h3 id="gr-orbits-1">軌道方程式</h3>
<div class="thm" id="gr-prop-orbit" data-toc="命題 {#}　軌道方程式" data-sym="\((\theta,\varphi)\) 為史瓦西時空的球座標"><p><b>命題 {#}（軌道方程式）</b>　設 \(\gamma\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的<a href="#dg-geodesic">測地線</a>，參數為 \(\lambda\)，\(r_s\) 為史瓦西半徑，\(g\) 為度規。旋轉球座標，可使 \(\gamma\) 落在 \(\theta=\frac\pi2\)［<a href="#gr-ref-1">1</a>，Ch. 7］。沿 \(\gamma\)，以下三個量為常數（<a href="#dg-prop-conserved">微分幾何{##}</a>、<a href="#dg-thm-geodesic">{##}</a>）： \[ E=\left(1-\frac{r_s}r\right)c\,\frac{dt}{d\lambda},\qquad L=r^2\,\frac{d\varphi}{d\lambda},\qquad\kappa=-g(\boldsymbol\gamma',\boldsymbol\gamma') \] 代入 \(g(\boldsymbol\gamma',\boldsymbol\gamma')\) 的分量表示式，得 \[ \left(\frac{dr}{d\lambda}\right)^2=E^2-\left(1-\frac{r_s}r\right)\left(\kappa+\frac{L^2}{r^2}\right) \] \(L\ne0\) 時，\(u=\frac1r\) 作為 \(\varphi\) 的函數滿足 \[ \frac{d^2u}{d\varphi^2}+u=\frac{\kappa\,r_s}{2L^2}+\frac32\,r_s\,u^2 \] \(\gamma\) 為質點的世界線，且 \(\lambda\) 為固有時間時，\(\kappa=c^2\)；\(\gamma\) 為<a href="#gr-def-light">光線</a>時，\(\kappa=0\)。</p></div>

<h3 id="gr-orbits-2">自由落體與衛星</h3>
<div class="ex" id="gr-ex-drop" data-toc="例 {#}　落塔中的自由落體" data-sym="\(h\) 為落下的高度；\(a=\frac{c^2r_s}{2r^2}\)；\(\tau\) 為質點的固有時間"><p><b>例 {#}（落塔中的自由落體）</b>　設 \(r_s\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的史瓦西半徑。在<a href="#gr-prop-orbit">{##}</a> 中取 \(\kappa=c^2\)、\(L=0\)，得到沿半徑方向運動的質點，再對固有時間 \(\tau\) 微分，得 \[ \left(\frac{dr}{d\tau}\right)^2=E^2-c^2\left(1-\frac{r_s}r\right),\qquad\frac{d^2r}{d\tau^2}=-\frac{c^2r_s}{2r^2} \] 從靜止落下一段遠小於 \(r\) 的高度 \(h\)，所需的時間約為 \(\sqrt{2h/a}\)，\(a=\frac{c^2r_s}{2r^2}\)。</p><ul><li>德國不來梅的落塔讓實驗艙在真空管中落下 \(110\ \mathrm m\)。取 \(a=9.81\ \mathrm{m/s^2}\)，計算值是 \(4.74\ \mathrm s\)，實際的落下時間也是 \(4.74\ \mathrm s\)［<a href="#gr-ref-9">9</a>］。艙內的物體沿著幾乎相同的測地線運動，所以呈現失重。</li><li>方程式中沒有落下物體的質量與材料，所以所有物體落下的 \(\frac{d^2r}{d\tau^2}\) 相同。衛星 MICROSCOPE 比較鈦合金與鉑合金，測得兩者加速度的相對差異是 \((-1.5\pm2.3\pm1.5)\times10^{-15}\)，兩個誤差依序是統計誤差與系統誤差［<a href="#gr-ref-10">10</a>］。</li></ul></div>
<div class="ex" id="gr-ex-satellite" data-toc="例 {#}　衛星上的時鐘" data-sym="\(R\) 為圓軌道的 \(r\) 座標；\(P\) 為軌道一圈使 \(t\) 增加的量；\(R_0\) 為地面時鐘的 \(r\) 座標；\(\tau\) 為衛星的固有時間"><p><b>例 {#}（衛星上的時鐘）</b>　設 \(m,r_s\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的質量與史瓦西半徑，\(R>\frac32r_s\)。在<a href="#gr-prop-orbit">{##}</a> 中取 \(\kappa=c^2\) 與常數 \(r=R\)，得圓軌道 \[ \left(\frac{d\varphi}{dt}\right)^2=\frac{c^2r_s}{2R^3}=\frac{Gm}{R^3},\qquad\frac{d\tau}{dt}=\sqrt{1-\frac{3r_s}{2R}} \] 其中 \(\tau\) 是衛星的固有時間。設軌道一圈使 \(t\) 增加 \(P\)，則 \(r_s=\frac{8\pi^2R^3}{c^2P^2}\)，所以史瓦西半徑可以由軌道的半徑與週期測出；導航衛星的 \(R=2.656\times10^7\ \mathrm m\)、\(P=43082\ \mathrm s\) 給出地球的 \(r_s=8.87\times10^{-3}\ \mathrm m\)。</p><p>設地面時鐘停在 \(r=R_0\)，由<a href="#gr-ex-static-clock">{##}</a>，衛星時鐘與地面時鐘的快慢比是 \(\sqrt{1-\frac{3r_s}{2R}}\big/\sqrt{1-\frac{r_s}{R_0}}\)。1977 年的導航衛星 NTS-2 軌道半徑約 \(2.66\times10^7\ \mathrm m\)，取 \(R_0=6.371\times10^6\ \mathrm m\)，此比值減 1 為 \(4.46\times10^{-10}\)，測得 \(4.425\times10^{-10}\)［<a href="#gr-ref-4">4</a>，§5］。這相當於衛星時鐘每天快約 \(38\ \text{μs}\)，光在這段時間走 11 公里，所以衛星定位必須修正。圖的橫軸是高度（公里），縱軸是比地面時鐘每天多走的時間（微秒）；藍線是圓軌道上的時鐘，灰線是停在同一高度的時鐘。</p>
<div class="fig"><svg id="ck-svg" role="img" aria-label="衛星時鐘每天比地面時鐘多走的時間隨高度的變化"></svg><div>
<label for="ck-h"><span>高度</span><output id="ck-o"></output></label><input type="range" id="ck-h" min="200" max="36000" step="100"><table><tbody><tr><th>停在此高度的時鐘</th><td id="ck-s"></td></tr><tr><th>圓軌道上的時鐘</th><td id="ck-c"></td></tr></tbody></table></div></div></div>

<h3 id="gr-orbits-3">近日點的進動</h3>
<div class="ex" id="gr-ex-perihelion" data-toc="例 {#}　水星近日點的進動" data-sym="\(a\) 為半長軸"><p><b>例 {#}（水星近日點的進動）</b>　設 \(m,r_s\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的質量與史瓦西半徑。在<a href="#gr-prop-orbit">{##}</a> 中取 \(\kappa=c^2\)，並設 \(p=\frac{L^2}{Gm}\)，方程式成為 \[ \frac{d^2u}{d\varphi^2}+u=\frac1p+\frac32\,r_s\,u^2 \] 去掉最後一項，解是牛頓力學的橢圓 \(u=\frac{1+e\cos\varphi}p\)，\(e\) 為離心率，半長軸 \(a=\frac p{1-e^2}\)。最後一項使相鄰兩次近日點的 \(\varphi\) 相差超過 \(2\pi\)，到 \(\frac{r_s}p\) 的一階，超過的角度是［<a href="#gr-ref-1">1</a>，Ch. 7］ \[ \Delta\varphi=\frac{3\pi r_s}p=\frac{6\pi Gm}{c^2a(1-e^2)} \]</p><ul>
<li>水星：\(a=5.79\times10^{10}\ \mathrm m\)，\(e=0.206\)，週期 \(88.0\) 天，太陽的 \(r_s=2.95\times10^3\ \mathrm m\)，算出每世紀 \(43''\)。扣除其他行星的影響後，觀測值也是每世紀 \(43''\)［<a href="#gr-ref-5">5</a>，§3］。</li>
<li>銀河系中心黑洞旁的恆星 S2：\(m=4.26\times10^6\) 倍太陽質量，\(a=1.54\times10^{14}\ \mathrm m\)，\(e=0.885\)，算出每圈 \(12'\)。2020 年的觀測值是理論值的 \(1.10\pm0.19\) 倍［<a href="#gr-ref-6">6</a>］。</li></ul>
<p>圖為方程式在 \(e=0.5\) 時的數值解，共六圈，紅點是每一圈的近日點。水星的 \(\frac{r_s}p\) 只有 \(5\times10^{-8}\)，圖中的值是放大後的。</p>
<div class="fig"><svg id="pr-svg" role="img" aria-label="近日點逐圈前進的軌道"></svg><div>
<label for="pr-k"><span>\(r_s/p\)</span><output id="pr-o"></output></label><input type="range" id="pr-k" min="0" max="0.1" step="0.002"><table><tbody><tr><th>每圈進動（數值解）</th><td id="pr-n"></td></tr><tr><th>每圈進動（一階公式 \(3\pi r_s/p\)）</th><td id="pr-a"></td></tr></tbody></table></div></div></div>

<h3 id="gr-orbits-4">自由落體的軌跡</h3>
<div class="def" id="gr-def-veff" data-toc="定義 {#}　有效位能"><p><b>定義 {#}（有效位能）</b>　設 \(r_s\) 為<a href="#gr-def-schwarzschild" data-dep="+">史瓦西時空</a>的<span data-dep="=">史瓦西半徑</span>，\(L\in\mathbb R\)。對應於 \(L\) 的<b data-one>有效位能</b>（effective potential）定義為函數 \(V:(r_s,\infty)\to\mathbb R\)， \[ V(r)=\left(1-\frac{r_s}r\right)\left(1+\frac{L^2}{c^2r^2}\right) \]</p></div>
<div class="thm" id="gr-prop-veff" data-toc="命題 {#}　有效位能的意義" data-sym="\(\tau\) 為質點的固有時間；\(r\) 為史瓦西時空的座標 \(x^1\)；\(m\) 為史瓦西時空的質量"><p><b>命題 {#}（有效位能的意義）</b>　設<a href="#gr-def-freefall">自由落體</a>在<a href="#gr-def-schwarzschild">史瓦西時空</a>中運動，以固有時間 \(\tau\) 為參數，\(E,L\) 為<a href="#gr-prop-orbit">{##}</a> 的常數，\(V\) 為對應於 \(L\) 的<a href="#gr-def-veff">有效位能</a>，\(m\) 為史瓦西時空的<a href="#gr-def-schwarzschild">質量</a>。</p><ol>
<li>\(r\) 隨 \(\tau\) 的變化由 \(V\) 決定： \[ \left(\frac{dr}{d\tau}\right)^2=E^2-c^2V(r),\qquad\frac{d^2r}{d\tau^2}=-\frac{c^2}2V'(r) \] 所以質點只能到達 \(V(r)\le\frac{E^2}{c^2}\) 的 \(r\)，而 \(\frac{dr}{d\tau}=0\) 的充分必要條件是等號成立。</li>
<li>把第一式改寫成 \[ \frac12\left(\frac{dr}{d\tau}\right)^2-\frac{Gm}r+\frac{L^2}{2r^2}-\frac{GmL^2}{c^2r^3}=\frac{E^2-c^2}2 \] 在牛頓力學中，每單位質量的能量是左邊的前三項：沿半徑方向運動的動能、<a href="#gr-def-potential">重力位</a>、繞中心運動的動能。最後一項是廣義相對論多出的，它使 \(V\) 在 \(r\) 小的地方下降，所以 \(L\ne0\) 的質點也可以落入 \(r=r_s\)。</li>
<li>\(|L|>\sqrt3\,c\,r_s\) 時，\(V\) 有一個極大值與一個極小值，位置依序是下式取負號與正號［<a href="#gr-ref-1">1</a>，Ch. 7］： \[ r=\frac{L^2}{c^2r_s}\left(1\mp\sqrt{1-\frac{3c^2r_s^2}{L^2}}\right) \] \(r\) 在這兩處都可以保持不變，質點沿圓運動。\(|L|\le\sqrt3\,c\,r_s\) 時，\(V\) 沒有極值，質點不能在兩個 \(r\) 之間來回。</li></ol></div>
<div class="ex" id="gr-ex-orbits" data-toc="例 {#}　史瓦西時空中自由落體的軌跡" data-sym="\(E=\left(1-\frac{r_s}r\right)c\,\frac{dt}{d\tau}\)；\(L=r^2\,\frac{d\varphi}{d\tau}\)；\(\tau\) 為質點的固有時間；\(V\) 為有效位能"><p><b>例 {#}（史瓦西時空中自由落體的軌跡）</b>　設 \(r_s,E,L,V\) 如<a href="#gr-prop-veff">{##}</a>。圖是數值計算的結果。\(E\lt c\) 時，質點從它能到達的最大的 \(r\) 出發，這時 \(\frac{dr}{d\tau}=0\)，速度垂直於半徑方向。\(E\ge c\) 時，質點從 \(r=30r_s\) 往內出發。按鈕依序對應下列六種軌跡。</p><ol>
<li>近圓軌道：\(r\) 在 \(3.7r_s\) 與 \(4.4r_s\) 之間來回，靠近 \(V\) 的極小值。每來回一次，質點繞中心約兩圈。</li>
<li>橢圓軌道：\(r\) 在 \(5.1r_s\) 與 \(14.7r_s\) 之間來回。離中心最近的位置逐圈前進，和<a href="#gr-ex-perihelion">{##}</a>的近日點一樣。</li>
<li>繞圈後遠離再回來：\(\frac{E^2}{c^2}\) 略小於 \(V\) 的極大值。質點到達極大值附近時 \(r\) 變化得很慢，所以在 \(r=2.2r_s\) 附近繞圈後才遠離。相鄰兩次最接近中心之間，質點共繞了約三圈。</li>
<li>飛掠：\(E=1.05c\)，從遠處來，在 \(r=3.6r_s\) 最接近中心，再回到遠處。</li>
<li>繞圈後飛離：\(E=1.05c\)，\(L\) 比前一種小，\(\frac{E^2}{c^2}\) 更接近 \(V\) 的極大值，所以先繞過中心一圈多才回到遠處。</li>
<li>繞圈後落入：\(E=c\)，\(\frac{E^2}{c^2}\) 大於 \(V\) 的極大值，質點一直往內，到達 \(r=r_s\)。</li></ol>
<div class="seg" id="so-k" role="group" aria-label="軌跡的種類"><button type="button" data-e="0.949" data-l="1.79">近圓</button><button type="button" data-e="0.976" data-l="2.19">橢圓</button><button type="button" data-e="0.976" data-l="1.9">繞圈後遠離再回來</button><button type="button" data-e="1.05" data-l="2.6">飛掠</button><button type="button" data-e="1.05" data-l="2.2">繞圈後飛離</button><button type="button" data-e="1" data-l="1.99">繞圈後落入</button></div>
<div class="figs"><figure><svg id="so-svg" role="img" aria-label="質點在平面上的軌跡" viewBox="0 0 360 360"></svg><figcaption>軌跡，把 \((r,\varphi)\) 當成平面的極座標。圓盤是 \(r\le r_s\)，圓圈標出 \(r/r_s\)，紅點是軌跡的終點。</figcaption></figure><figure><svg id="sv-svg" role="img" aria-label="函數 V 與質點到達的範圍" viewBox="0 0 360 360"></svg><figcaption>曲線是<a href="#gr-def-veff">有效位能</a> \(V(r)\)，橫軸是 \(r/r_s\)（對數刻度）。水平線的高度是 \(E^2/c^2\)，藍色部分是質點到達的範圍，紅點是 \(\frac{dr}{d\tau}=0\) 的位置。</figcaption></figure></div>
<label for="so-e"><span>\(E/c\)</span><output id="so-eo"></output></label><input type="range" id="so-e" min="0.9" max="1.1" step="0.001">
<label for="so-l"><span>\(L/(c\,r_s)\)</span><output id="so-lo"></output></label><input type="range" id="so-l" min="0" max="3" step="0.01">
<table><tbody><tr><th>結果</th><td id="so-r"></td></tr><tr><th>最接近中心時的 \(r/r_s\)</th><td id="so-p"></td></tr><tr><th>相鄰兩次最接近中心之間轉過的角度</th><td id="so-d"></td></tr></tbody></table></div></section>

<section id="gr-light"><h2>{#}　光線的偏折</h2>

<h3 id="gr-light-1">星光的偏折</h3>
<div class="ex" id="gr-ex-deflection" data-toc="例 {#}　星光經過太陽時的偏折" data-sym="\(\delta\) 為偏折角"><p><b>例 {#}（星光經過太陽時的偏折）</b>　設 \(m,r_s\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的質量與史瓦西半徑。在<a href="#gr-prop-orbit">{##}</a> 中取 \(\kappa=0\)，方程式成為 \[ \frac{d^2u}{d\varphi^2}+u=\frac32\,r_s\,u^2 \] 去掉右邊，解是直線 \(u=\frac{\sin\varphi}b\)，\(b\) 是直線到中心的距離。右邊使光偏向中心，到 \(\frac{r_s}b\) 的一階，偏折角是［<a href="#gr-ref-5">5</a>］ \[ \delta=\frac{2r_s}b=\frac{4Gm}{c^2b} \] 光掠過太陽表面時，\(b=6.96\times10^8\ \mathrm m\)，\(\delta=1.75''\)。1919 年日食時，兩支觀測隊測得 \(1.98''\pm0.12''\) 與 \(1.61''\pm0.30''\)［<a href="#gr-ref-7">7</a>］；後來以無線電波測得的偏折角，與理論值相差不到萬分之二［<a href="#gr-ref-5">5</a>，§4］。圖為方程式的數值解，實心圓的半徑是 \(r_s\)，虛線是沒有偏折的直線。</p>
<div class="fig"><svg id="li-svg" role="img" aria-label="光線經過質量附近時的偏折"></svg><div>
<label for="li-b"><span>\(b/r_s\)</span><output id="li-o"></output></label><input type="range" id="li-b" min="2.7" max="12" step="0.1"><table><tbody><tr><th>偏折角（數值解）</th><td id="li-n"></td></tr><tr><th>偏折角（一階公式 \(2r_s/b\)）</th><td id="li-a"></td></tr></tbody></table></div></div>
<p>下圖是三維空間中的 16 條光線。它們從遠處平行射來，與通過球心的軸距離都是 \(b\)，球的半徑是 \(r_s\)，虛線是沒有偏折的直線。由<a href="#gr-prop-orbit">{##}</a>，每條光線都留在通過球心的一個平面上，所以這些光線在球的後方交會於軸上。在交會處的觀察者會看到光源成為一個<a href="#gr-def-lensing">環</a>。</p>
<div class="fig"><svg id="l3-svg" role="img" aria-label="一圈平行光線經過球體附近時的三維軌跡，可拖曳旋轉" style="cursor:grab;touch-action:pan-y"></svg><div>
<label for="l3-b"><span>\(b/r_s\)</span><output id="l3-bo"></output></label><input type="range" id="l3-b" min="2.7" max="12" step="0.1">
<label for="l3-y"><span>旋轉</span><output id="l3-yo"></output></label><input type="range" id="l3-y" min="-180" max="180" step="1">
<label for="l3-p"><span>俯角</span><output id="l3-po"></output></label><input type="range" id="l3-p" min="-90" max="90" step="1"></div></div></div>

<h3 id="gr-light-2">重力透鏡</h3>
<div class="def" id="gr-def-lensing" data-toc="定義 {#}　重力透鏡與愛因斯坦環"><p><b>定義 {#}（重力透鏡與愛因斯坦環）</b>　光源的<a href="#gr-def-light" data-dep="~→重力透鏡">光</a>經過<span data-dep="~→重力透鏡、透鏡">星體</span>或星系附近而偏折，使<span data-dep="~→重力透鏡">觀察者</span>看到的像改變位置、形狀、亮度或數目，這個現象稱為<b>重力透鏡</b>（gravitational lensing），<span data-dep="~重力透鏡→透鏡">使光偏折</span>的星體或星系稱為<b>透鏡</b>（lens）。<span data-dep="~重力透鏡→愛因斯坦環">光源的像</span>成為環繞<span data-dep="+→愛因斯坦環">透鏡</span>的一個環時，這個環稱為<b>愛因斯坦環</b>（Einstein ring）。</p></div>
<div class="thm" id="gr-prop-images" data-toc="命題 {#}　點狀透鏡的成像位置" data-sym="\(D_1\) 為觀察者到透鏡的距離；\(D_2\) 為透鏡到光源的距離；\(\beta\) 為沒有偏折時光源與透鏡的夾角；\(\vartheta\) 為光源的像與透鏡的夾角；\(\theta_E\) 為愛因斯坦環的角半徑"><p><b>命題 {#}（點狀透鏡的成像位置）</b>　設<a href="#gr-def-lensing">透鏡</a>是質量 \(m\) 的球對稱星體，觀察者到透鏡的距離是 \(D_1\)，透鏡到光源的距離是 \(D_2\)，兩者都遠大於史瓦西半徑。從觀察者看，設沒有偏折時光源與透鏡的夾角是 \(\beta\ge0\)，光源的像與透鏡的夾角是 \(\vartheta\)，像與光源在透鏡的同一側時 \(\vartheta>0\)，在另一側時 \(\vartheta&lt;0\)。由<a href="#gr-ex-deflection">{##}</a> 的偏折角，到這些角度的最低階［<a href="#gr-ref-24">24</a>，§2.1］， \[ \beta=\vartheta-\frac{\theta_E^2}\vartheta,\qquad\theta_E=\sqrt{\frac{4Gm}{c^2}\,\frac{D_2}{D_1(D_1+D_2)}} \]</p><ol><li>\(\beta>0\) 時有兩個像，位置是 \(\vartheta=\frac12\left(\beta\pm\sqrt{\beta^2+4\theta_E^2}\right)\)。</li><li>\(\beta=0\) 時，光源的像是角半徑為 \(\theta_E\) 的<a href="#gr-def-lensing">愛因斯坦環</a>。</li></ol></div>
<div class="ex" id="gr-ex-images" data-toc="例 {#}　光源靠近透鏡後方時的像"><p><b>例 {#}（光源靠近透鏡後方時的像）</b>　設 \(\beta,\theta_E\) 如<a href="#gr-prop-images">{##}</a>。圖是觀察者看到的天空，以 \(\theta_E\) 為單位，中央的點是透鏡，光源是半徑 \(0.2\) 的圓盤。虛線圓是沒有偏折時光源的位置，藍色區域是實際看到的像。把 \(\beta\) 調到 \(0\) 時，兩個像連成一個環。</p><div class="fig"><svg id="le-svg" role="img" aria-label="光源通過透鏡後方時的兩個像，對齊時成為一個環"></svg><div>
<label for="le-b"><span>\(\beta/\theta_E\)</span><output id="le-o"></output></label><input type="range" id="le-b" min="0" max="1.5" step="0.01"><table><tbody><tr><th>同側的像 \(\vartheta/\theta_E\)</th><td id="le-p"></td></tr><tr><th>另一側的像 \(\vartheta/\theta_E\)</th><td id="le-n"></td></tr></tbody></table></div></div></div>

<h3 id="gr-light-3">黑洞的陰影</h3>
<div class="def" id="gr-def-shadow" data-toc="定義 {#}　黑洞的陰影"><p><b>定義 {#}（黑洞的陰影）</b>　<span data-dep="+">觀察者</span>位於<a href="#gr-def-horizon" data-dep="=">黑洞</a>外時，往某些方向射出的<span data-dep="~">光</span>會進入黑洞。這些方向的全體稱為黑洞的<b data-one data-term="黑洞的陰影">陰影</b>（shadow）。</p></div>
<div class="ex" id="gr-ex-shadow" data-toc="例 {#}　銀河系中心黑洞的陰影" data-sym="\(R\) 為光繞圓的 \(r\) 座標；\(b\) 為入射直線到中心的距離；\(b_c\) 為繞圓的光所對應的 \(b\)；\(D\) 為觀察者到黑洞的距離"><p><b>例 {#}（銀河系中心黑洞的陰影）</b>　設 \(r_s\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的史瓦西半徑。在<a href="#gr-prop-orbit">{##}</a> 中取 \(\kappa=0\) 與常數 \(r=R\)，得 \(R=\frac32r_s\)，所以光可以在這個半徑上繞圓。從遠處射來的光，以 \(b=\frac{|L|}E\) 表示入射直線到中心的距離；繞圓的光所對應的值是 \[ b_c=\frac R{\sqrt{1-r_s/R}}=\frac{3\sqrt3}2\,r_s \] \(b&lt;b_c\) 的光會到達 \(r=r_s\) 而不再回到遠處。因此距離 \(D\) 遠大於 \(r_s\) 的觀察者，會看到一個角直徑為 \(\frac{2b_c}D=\frac{3\sqrt3\,r_s}D\) 的<a href="#gr-def-shadow">陰影</a>。銀河系中心黑洞的質量由恆星軌道測得為 \(4.26\times10^6\) 倍太陽質量，所以 \(r_s=1.26\times10^{10}\ \mathrm m\)；距離為 \(D=2.54\times10^{20}\ \mathrm m\)［<a href="#gr-ref-6">6</a>］。算出的角直徑是 \(53\) 微角秒，2022 年事件視界望遠鏡測得 \(48.7\pm7.0\) 微角秒［<a href="#gr-ref-11">11</a>］。計算時假設黑洞不自轉。在<a href="#gr-ex-deflection">{##}</a> 的圖中把 \(b/r_s\) 調到接近 \(\frac{3\sqrt3}2\approx2.60\)，可以看到光繞過中心。</p></div></section>

<section id="gr-blackhole"><h2>{#}　黑洞</h2>

<h3 id="gr-blackhole-1">落向黑洞</h3>
<div class="ex" id="gr-ex-infall" data-toc="例 {#}　掉進黑洞的時間" data-sym="\(\tau\) 為質點的固有時間；\(r_0\) 為質點開始計時的 \(r\) 座標"><p><b>例 {#}（掉進黑洞的時間）</b>　設 \(r_s\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的史瓦西半徑。在<a href="#gr-prop-orbit">{##}</a> 中取 \(\kappa=c^2\)、\(L=0\)、\(E=c\)，這是從無窮遠處由靜止落下的質點，固有時間 \(\tau\) 與座標 \(t\) 滿足 \[ \frac{dr}{d\tau}=-c\sqrt{\frac{r_s}r},\qquad\frac{dr}{dt}=-c\left(1-\frac{r_s}r\right)\sqrt{\frac{r_s}r} \] 從 \(r=r_0\) 落到 \(r=r_s\)，固有時間是 \[ \frac{2}{3c\sqrt{r_s}}\left(r_0^{3/2}-r_s^{3/2}\right) \] 這是有限的值，但 \(r\to r_s\) 時 \(t\to\infty\)。\(t\) 是停在遠處的時鐘所量的時間，所以遠處的觀察者永遠等不到質點到達 \(r_s\)，質點自己卻在有限的時間內到達。對銀河系中心的黑洞，\(r_0=10r_s\) 時固有時間是 \(857\) 秒，約 \(14\) 分鐘。圖以這個黑洞為例，橫軸是 \(r/r_s\)，縱軸是從 \(10r_s\) 起經過的時間（秒），藍線是固有時間，紅線是 \(t\)。</p>
<div class="fig"><svg id="in-svg" role="img" aria-label="落向黑洞時固有時間與座標時間隨半徑的變化"></svg><div>
<label for="in-r"><span>\(r/r_s\)</span><output id="in-o"></output></label><input type="range" id="in-r" min="1.001" max="10" step="0.001"><table><tbody><tr><th>質點的固有時間</th><td id="in-p"></td></tr><tr><th>遠處時鐘的時間 \(t\)</th><td id="in-t"></td></tr></tbody></table></div></div></div>
<div class="ex" id="gr-ex-infall-speed" data-toc="例 {#}　掉進黑洞的質點的速率" data-sym="\(R\) 為觀察者的 \(r\) 座標；\({\mathbf u}\) 為觀察者的四維速度；\({\mathbf w}\) 為質點的四維速度；\({\mathbf v}\) 為質點相對於觀察者的相對速度；\(a=-\frac1{c^2}g({\mathbf w},{\mathbf u})\)；\(m\) 為地球的質量"><p><b>例 {#}（掉進黑洞的質點的速率）</b>　設 \(r_s\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的史瓦西半徑，質點如<a href="#gr-ex-infall">{##}</a>，從無窮遠處由靜止落下。觀察者停在 \(r=R\)，\(R>r_s\)。質點經過時，觀察者的四維速度 \({\mathbf u}\) 與質點的四維速度 \({\mathbf w}\) 是 \[ {\mathbf u}=\frac c{\sqrt{1-r_s/R}}\,\frac{\boldsymbol\partial}{\boldsymbol\partial x^0} \] \[ {\mathbf w}=\frac c{1-r_s/R}\,\frac{\boldsymbol\partial}{\boldsymbol\partial x^0}-c\sqrt{\frac{r_s}R}\,\frac{\boldsymbol\partial}{\boldsymbol\partial r} \] 由<a href="#gr-prop-velocity">{##}</a>，\(a=\frac1{\sqrt{1-r_s/R}}\)，所以質點相對於觀察者的<a href="#gr-def-velocity">速率</a>是 \[ |{\mathbf v}|=c\sqrt{\frac{r_s}R} \] \(R\) 趨近 \(r_s\) 時，速率趨近 \(c\)。</p><p>把質點的運動倒過來，就是從 \(r=R\) 向外拋出、剛好能到達無窮遠處的質點，所以上式也是脫離星體所需的速率。代入地球的 \(r_s=8.87\times10^{-3}\ \mathrm m\)、\(R=6.371\times10^6\ \mathrm m\)，得 \(11.2\ \mathrm{km/s}\)，與牛頓力學的 \(\sqrt{2Gm/R}\) 相同，\(m\) 是地球的質量。</p></div>

<h3 id="gr-blackhole-2">黑洞與事件視界</h3>
<div class="def" id="gr-def-extension" data-toc="定義 {#}　延伸史瓦西時空"><p><b>定義 {#}（延伸史瓦西時空）</b>　設 \(r_s>0\)，單位為長度。<span data-dep="=">史瓦西半徑</span>為 \(r_s\) 的<b>延伸史瓦西時空</b>（extended Schwarzschild spacetime）定義為 \(\widetilde M=\mathbb R\times(0,\infty)\times S^2\)，並帶有下列<span data-dep="~">度規</span> \(\widetilde g\)：在座標 \((x^0,x^1,x^2,x^3)=(w,r,\theta,\varphi)\) 下，其中 \(w\) 的單位是長度，\((\theta,\varphi)\) 是 \(S^2\) 的球座標，分量矩陣是 \[ (\widetilde g_{\mu\nu})=\begin{pmatrix}-\left(1-\frac{r_s}r\right)&1&0&0\\[2pt]1&0&0&0\\[2pt]0&0&r^2&0\\[2pt]0&0&0&r^2\sin^2\theta\end{pmatrix} \] <span data-dep="~">時間定向</span>定義為使 \(-\frac{\boldsymbol\partial}{\boldsymbol\partial r}\) <a href="#dg-def-future" data-dep="~">未來指向</a>的那一個。</p></div>
<div class="thm" id="gr-thm-extension" data-toc="定理 {#}　延伸到史瓦西半徑以內"><p><b>定理 {#}（延伸到史瓦西半徑以內）</b>　設 \((\widetilde M,\widetilde g)\) 為史瓦西半徑為 \(r_s\) 的<a href="#gr-def-extension">延伸史瓦西時空</a>。</p><ol>
<li>\(\widetilde g\) 在整個 \(\widetilde M\) 上是光滑的<a href="#dg-def-lorentz">勞侖茲度規</a>，<a href="#dg-def-ricci">里奇曲率</a>為零。</li>
<li>令 \(w=ct+r+r_s\ln\!\left(\frac r{r_s}-1\right)\)，則 \(\widetilde M\) 中 \(r>r_s\) 的部分<a href="#dg-def-isometry">等距</a>於史瓦西半徑為 \(r_s\) 的<a href="#gr-def-schwarzschild">史瓦西時空</a>。</li>
<li>往 \(r=0\) 的方向，時空無法再延伸，即使只要求度規連續［<a href="#gr-ref-20">20</a>］。</li></ol></div>
<div class="def" id="gr-def-horizon" data-toc="定義 {#}　黑洞、事件視界與奇異點"><p><b>定義 {#}（黑洞、事件視界與奇異點）</b>　設 \(\widetilde M\) 為<span data-dep="=→黑洞">史瓦西半徑</span>為 \(r_s\) 的<a href="#gr-def-extension" data-dep="+→黑洞、奇異點">延伸史瓦西時空</a>。\(\widetilde M\) 中 \(r\le r_s\) 的區域稱為<b data-one>黑洞</b>（black hole），<span data-dep="=黑洞→事件視界">它</span>的邊界 \(r=r_s\) 稱為<b data-one>事件視界</b>（event horizon），\(r\to0\) 的一端稱為<b data-one>奇異點</b>（singularity）。</p></div>
<div class="thm" id="gr-prop-horizon" data-toc="命題 {#}　質點與光無法離開黑洞"><p><b>命題 {#}（質點與光無法離開黑洞）</b>　設 \((\widetilde M,\widetilde g)\) 為史瓦西半徑為 \(r_s\) 的<a href="#gr-def-extension">延伸史瓦西時空</a>，\({\mathbf v}\) 為<a href="#dg-def-future">未來指向</a>的向量，\(v^0,v^1\) 為其分量，則 \(v^0\ge0\)，且 \(\widetilde g({\mathbf v},{\mathbf v})\le0\) 給出 \[ 2v^0v^1\le\left(1-\frac{r_s}r\right)(v^0)^2 \] 因此 \(r&lt;r_s\) 時 \(v^1&lt;0\)，\(r=r_s\) 時 \(v^1\le0\)。所以 \(p\in\widetilde M\) 滿足 \(r(p)\le r_s\) 時，\(J^+(p)\) 中的點都滿足 \(r\le r_s\)，質點與光都無法離開<a href="#gr-def-horizon">黑洞</a>。</p></div>

<h3 id="gr-blackhole-3">穿過視界的質點</h3>
<div class="ex" id="gr-ex-inside" data-toc="例 {#}　穿過史瓦西半徑之後" data-sym="\(\tau\) 為質點的固有時間"><p><b>例 {#}（穿過史瓦西半徑之後）</b>　設 \(r_s\) 為史瓦西半徑。<a href="#gr-ex-infall">{##}</a> 的質點在<a href="#gr-def-extension">延伸史瓦西時空</a>中穿過 \(r=r_s\) 後繼續沿<a href="#dg-geodesic">測地線</a>前進，仍然滿足 \(\frac{dr}{d\tau}=-c\sqrt{\frac{r_s}r}\)，所以從 \(r_s\) 到 \(r\to0\) 的固有時間是 \(\frac{2r_s}{3c}\)。對銀河系中心的黑洞，這是 \(28\) 秒。質點的世界線在<a href="#gr-def-horizon">奇異點</a>終止。</p></div>
<div class="ex" id="gr-ex-two-worldlines" data-toc="例 {#}　掉進黑洞的質點與外面的觀察者" data-sym="\(r_s\) 為史瓦西半徑；\((w,r)\) 為延伸史瓦西時空的前兩個座標"><p><b>例 {#}（掉進黑洞的質點與外面的觀察者）</b>　設 \(r_s\) 為<a href="#gr-def-extension">延伸史瓦西時空</a>的史瓦西半徑。觀察者停在 \(r=3r_s\)，質點如<a href="#gr-ex-inside">{##}</a>，從無窮遠處由靜止落下。在延伸史瓦西時空中，質點的世界線滿足 \[ \frac{dw}{dr}=-\frac{r}{r_s+\sqrt{r_s\,r}} \] 右邊在 \(r=r_s\) 是有限的，所以世界線平滑地穿過視界，到 \(r\to0\) 為止。</p><ol>
<li>兩條世界線只在 \(r=3r_s\) 的一個事件相交。由<a href="#gr-ex-infall-speed">{##}</a>，質點在這個事件相對於觀察者的<a href="#gr-def-velocity">速率</a>是 \(c/\sqrt3\)。兩條世界線在其他地方不相交，所以相對速度在其他事件沒有定義。</li>
<li>質點在 \(r_s&lt;r\le3r_s\) 時向外發出的光會到達觀察者。觀察者收到的頻率與質點發出的頻率的比是 \[ \frac{1-\sqrt{r_s/r}}{\sqrt{1-\frac13}} \] \(r\to r_s\) 時，這個比趨近零，光到達觀察者的時刻趨近無窮大。</li>
<li>質點在 \(r\le r_s\) 時發出的光無法到達觀察者（<a href="#gr-prop-horizon">{##}</a>）。</li></ol>
<p>圖的橫軸是 \(r/r_s\)，縱軸是 \((w-r)/r_s\)。紅線是質點，藍線是觀察者，直立的虛線是視界，兩條黃線是質點在所選的事件向內與向外發出的光。質點在視界內時，兩條黃線都往 \(r=0\) 前進。</p>
<div class="fig"><svg id="tw-svg" role="img" aria-label="延伸史瓦西時空中，掉進黑洞的質點、外面的觀察者與質點發出的光線"></svg><div>
<label for="tw-r"><span>質點的 \(r/r_s\)</span><output id="tw-o"></output></label><input type="range" id="tw-r" min="0.05" max="3" step="0.01"><table><tbody><tr><th>向外的光</th><td id="tw-a"></td></tr><tr><th>收到與發出的頻率比</th><td id="tw-f"></td></tr></tbody></table></div></div></div></section>

<section class="part" id="gr-part-3"><h2>第三篇　自轉的黑洞</h2></section>

<section id="gr-kerr"><h2>{#}　克爾時空</h2>

<h3 id="gr-kerr-1">克爾時空與角動量</h3>
<div class="def" id="gr-def-kerr" data-toc="定義 {#}　克爾時空" data-sym="\(m\) 為克爾時空的質量；\(J\) 為克爾時空的角動量"><p><b>定義 {#}（克爾時空）</b>　設 \(r_s>0\)、\(0\le\alpha&lt;\frac{r_s}2\)，單位都是長度，\(r_+=\frac{r_s}2+\sqrt{\frac{r_s^2}4-\alpha^2}\)。<b>克爾時空</b>（Kerr spacetime）定義為 \(\mathbb R\times(r_+,\infty)\times S^2\)，並帶有下列<span data-dep="~→克爾時空">度規</span> \(g\)：在座標 \((x^0,x^1,x^2,x^3)=(ct,r,\theta,\varphi)\) 下，其中 \((\theta,\varphi)\) 是 \(S^2\) 的球座標，令 \(\Sigma=r^2+\alpha^2\cos^2\theta\)、\(\Delta=r^2-r_sr+\alpha^2\)，分量矩陣是 \[ (g_{\mu\nu})=\begin{pmatrix}-\left(1-\frac{r_sr}\Sigma\right)&0&0&g_{03}\\[4pt]0&\frac\Sigma\Delta&0&0\\[4pt]0&0&\Sigma&0\\[4pt]g_{03}&0&0&g_{33}\end{pmatrix} \] \[ g_{03}=-\frac{r_sr\alpha\sin^2\theta}\Sigma,\qquad g_{33}=\left(r^2+\alpha^2+\frac{r_sr\alpha^2\sin^2\theta}\Sigma\right)\sin^2\theta \] <span data-dep="+克爾時空→克爾時空的角動量">它</span>的質量定義為 \(m=\frac{c^2r_s}{2G}\)，<b data-one data-term="克爾時空的角動量">角動量</b>（angular momentum）定義為 \(J=mc\alpha\)。</p></div>
<div class="thm" id="gr-thm-kerr" data-toc="定理 {#}　克爾時空是真空解"><p><b>定理 {#}（克爾時空是真空解）</b>　<a href="#gr-def-kerr">克爾時空</a>的<a href="#dg-def-ricci">里奇曲率</a>為零，所以滿足能量動量張量與宇宙學常數皆為零的<a href="#gr-def-field-eq">場方程式</a>［<a href="#gr-ref-1">1</a>，Ch. 7］。\(\alpha=0\) 的克爾時空是<a href="#gr-def-schwarzschild">史瓦西時空</a>。</p></div>
<div class="def" id="gr-def-angular" data-toc="定義 {#}　質點的角動量" data-sym="\(m_0\) 為質點的質量；\(\ell\) 為質點繞自轉軸的角動量"><p><b>定義 {#}（質點的角動量）</b>　設 \(g\) 為<a href="#gr-def-kerr" data-dep="+">克爾時空</a>的<span data-dep="~">度規</span>，<a href="#gr-def-mass" data-dep="=">質量</a> \(m_0\) 的<a href="#gr-def-freefall" data-dep="+">質點</a>的<a href="#gr-def-velocity" data-dep="=">四維速度</a>是 \(\boldsymbol\gamma'\)。質點繞自轉軸的<b data-one data-term="質點的角動量">角動量</b>定義為 \[ \ell=m_0\,g\!\left(\boldsymbol\gamma',\frac{\boldsymbol\partial}{\boldsymbol\partial\varphi}\right) \]</p></div>
<div class="thm" id="gr-prop-angular" data-toc="命題 {#}　質點角動量的性質" data-sym="\(m_0\) 為質點的質量；\(\ell\) 為質點繞自轉軸的角動量；\(\tau\) 為質點的固有時間；\(t\) 為時間座標，\(x^0=ct\)"><p><b>命題 {#}（質點角動量的性質）</b>　設 \(g\) 如<a href="#gr-def-kerr">{##}</a>，\(m_0,\ell\) 如<a href="#gr-def-angular">{##}</a>，\(\tau\) 為質點的<a href="#gr-def-proper-time">固有時間</a>。</p><ol><li><a href="#gr-def-freefall">自由落體</a>的 \(\ell\) 是常數（<a href="#dg-prop-conserved">微分幾何{##}</a>）。</li><li>\(\alpha=0\) 時，\(\ell=m_0r^2\sin^2\theta\,\frac{d\varphi}{d\tau}\)。</li><li>\(\alpha>0\)、\(\ell=0\) 且 \(0&lt;\theta&lt;\pi\) 時， \[ \frac{d\varphi}{dt}=-\frac{c\,g_{03}}{g_{33}}>0 \] 所以從遠處由靜止落下、角動量為零的質點，也會順著自轉的方向轉動。</li></ol></div>

<h3 id="gr-kerr-2">自轉的效應</h3>
<div class="ex" id="gr-ex-lageos" data-toc="例 {#}　地球自轉的冷澤-提爾苓效應" data-sym="\(R\) 為軌道的半徑"><p><b>例 {#}（地球自轉的冷澤-提爾苓效應）</b>　設 \(J\) 為<a href="#gr-def-kerr">克爾時空</a>的角動量。遠離中心時，\(g_{03}\) 使自由落體的軌道面繞自轉軸轉動，方向與自轉相同。半徑為 \(R\) 的圓軌道，軌道面轉動的角速度在 \(\frac1{c^2}\) 的最低階是［<a href="#gr-ref-18">18</a>］ \[ \frac{2GJ}{c^2R^3} \] 自轉星體外部的時空一般不是克爾時空，但這個最低階的結果相同。地球的 \(J=5.86\times10^{33}\ \mathrm{kg\,m^2/s}\)，三顆衛星的計算值如下。</p>
<table><thead><tr><th>衛星</th><th style="text-align:right">\(R\)（km）</th><th style="text-align:right">每年轉動（毫角秒）</th></tr></thead><tbody><tr><th>LAGEOS</th><td>12270</td><td>30.7</td></tr><tr><th>LAGEOS 2</th><td>12163</td><td>31.5</td></tr><tr><th>LARES</th><td>7821</td><td>118</td></tr></tbody></table>
<p>以 LAGEOS 來說，軌道與赤道面的交點每年移動約 \(1.8\ \mathrm m\)。2019 年合併三顆衛星的雷射測距資料，扣除地球扁率的影響後，測得的轉動是理論值的 \(0.991\pm0.02\) 倍［<a href="#gr-ref-18">18</a>］。</p></div>
<div class="ex" id="gr-ex-ergo" data-toc="例 {#}　無法停在原地的區域"><p><b>例 {#}（無法停在原地的區域）</b>　設 \(r_s,\alpha,r_+,g\) 如<a href="#gr-def-kerr">{##}</a>，\(\alpha>0\)。質點停在原地時，世界線的切向量與 \(\frac{\boldsymbol\partial}{\boldsymbol\partial x^0}\) 平行，所以必須 \(g_{00}&lt;0\)。在 \(\theta=\frac\pi2\) 上，\(g_{00}=-1+\frac{r_s}r\)，因此 \(r_+&lt;r\le r_s\) 時沒有任何質點能停在原地。在 \(r,\theta\) 不變的世界線上，令 \(w=\frac{d\varphi}{dx^0}\)，類時的條件是 \(g_{00}+2g_{03}w+g_{33}w^2&lt;0\)，即 \[ \frac{-g_{03}-\sqrt{g_{03}^2-g_{00}g_{33}}}{g_{33}}&lt;w&lt;\frac{-g_{03}+\sqrt{g_{03}^2-g_{00}g_{33}}}{g_{33}} \] \(r&lt;r_s\) 時下限是正的，質點必定順著自轉的方向轉。圖的橫軸是 \(r/r_s\)，縱軸是 \(r_sw\)，著色的區域是 \(\theta=\frac\pi2\) 上容許的值，直立的虛線是 \(r=r_s\)。</p>
<div class="fig"><svg id="ke-svg" role="img" aria-label="克爾時空赤道面上質點容許的角速度範圍"></svg><div>
<label for="ke-a"><span>\(\alpha/r_s\)</span><output id="ke-o"></output></label><input type="range" id="ke-a" min="0" max="0.495" step="0.005"><table><tbody><tr><th>\(r_+/r_s\)</th><td id="ke-r"></td></tr></tbody></table></div></div></div>
<h3 id="gr-kerr-orbits">質點的軌跡</h3>
<div class="def" id="gr-def-carter" data-toc="定義 {#}　卡特常數" data-sym="\(\alpha\) 為克爾時空的參數，\(J=mc\alpha\)；\(\Sigma=r^2+\alpha^2\cos^2\theta\)；\(Q\) 為卡特常數"><p><b>定義 {#}（卡特常數）</b>　設 \(\alpha,\Sigma,g\) 如<a href="#gr-def-kerr" data-dep="+克爾時空">{##}</a>，\(\gamma\) 為<a href="#gr-def-freefall" data-dep="+">自由落體</a>的<span data-dep="~">世界線</span>，以<a href="#gr-def-proper-time" data-dep="=">固有時間</a> \(\tau\) 為參數，\(E=-g\!\left(\boldsymbol\gamma',\frac{\boldsymbol\partial}{\boldsymbol\partial x^0}\right)\)，\(L=g\!\left(\boldsymbol\gamma',\frac{\boldsymbol\partial}{\boldsymbol\partial\varphi}\right)\)。\(\gamma\) 的<b data-one>卡特常數</b>（Carter constant）定義為 \[ Q=\left(\Sigma\,\frac{d\theta}{d\tau}\right)^2+\cos^2\theta\left(\alpha^2(c^2-E^2)+\frac{L^2}{\sin^2\theta}\right) \]</p></div>
<div class="thm" id="gr-prop-kerr-orbit" data-toc="命題 {#}　克爾時空的軌道方程式" data-sym="\(r_s\) 為克爾時空的參數，\(m=\frac{c^2r_s}{2G}\)；\(\alpha\) 為克爾時空的參數，\(J=mc\alpha\)；\(\Sigma=r^2+\alpha^2\cos^2\theta\)；\(\Delta=r^2-r_sr+\alpha^2\)；\(E=-g\!\left(\boldsymbol\gamma',\frac{\boldsymbol\partial}{\boldsymbol\partial x^0}\right)\)；\(L=g\!\left(\boldsymbol\gamma',\frac{\boldsymbol\partial}{\boldsymbol\partial\varphi}\right)\)；\(Q\) 為卡特常數"><p><b>命題 {#}（克爾時空的軌道方程式）</b>　設 \(r_s,\alpha,\Sigma,\Delta\) 如<a href="#gr-def-kerr">{##}</a>，\(\gamma,\tau,E,L,Q\) 如<a href="#gr-def-carter">{##}</a>。</p><ol><li>\(E,L,Q\) 沿 \(\gamma\) 是常數，而且［<a href="#gr-ref-30">30</a>，§2］ \[ \left(\Sigma\,\frac{dr}{d\tau}\right)^2=\left(E(r^2+\alpha^2)-\alpha L\right)^2-\Delta\left(c^2r^2+(L-\alpha E)^2+Q\right) \] \[ \left(\Sigma\,\frac{d\theta}{d\tau}\right)^2=Q-\cos^2\theta\left(\alpha^2(c^2-E^2)+\frac{L^2}{\sin^2\theta}\right) \] \[ \Sigma\,\frac{d\varphi}{d\tau}=\frac{\alpha}{\Delta}\left(E(r^2+\alpha^2)-\alpha L\right)-\alpha E+\frac{L}{\sin^2\theta} \]</li><li>\(E&lt;c\) 且 \(L\ne0\) 時，存在唯一的 \(\theta_0\in(0,\frac\pi2]\)，使得第二式的右邊在 \(\theta=\theta_0\) 為零。\(\theta\) 沿 \(\gamma\) 滿足 \(\theta_0\le\theta\le\pi-\theta_0\)。</li><li>\(E&lt;c\)、\(L\ne0\) 且 \(Q=0\) 時，\(\gamma\) 落在 \(\theta=\frac\pi2\) 上。</li></ol></div>
<div class="ex" id="gr-ex-kerr-orbits" data-toc="例 {#}　克爾時空中自由落體的軌跡" data-sym="\(E=-g\!\left(\boldsymbol\gamma',\frac{\boldsymbol\partial}{\boldsymbol\partial x^0}\right)\)；\(L=g\!\left(\boldsymbol\gamma',\frac{\boldsymbol\partial}{\boldsymbol\partial\varphi}\right)\)；\(Q\) 為卡特常數；\(\alpha\) 為克爾時空的參數，\(J=mc\alpha\)"><p><b>例 {#}（克爾時空中自由落體的軌跡）</b>　設 \(r_s,\alpha,r_+\) 如<a href="#gr-def-kerr">{##}</a>，\(E,L,Q\) 如<a href="#gr-def-carter">{##}</a>。圖是由<a href="#gr-prop-kerr-orbit">{##}</a>數值計算出的軌跡，把 \((r,\theta,\varphi)\) 當成 \(\mathbb R^3\) 的球座標畫出。灰色的球是 \(r=r_+\)，直立的線是自轉軸，箭頭是自轉的方向，圓在 \(\theta=\frac\pi2\) 上。紅點是軌跡的終點。</p><ol><li>傾斜的近圓軌道：\(r\) 在 \(3.5r_s\) 與 \(3.8r_s\) 之間。\(\alpha=0\) 時軌跡落在一個平面上。\(\alpha>0\) 時軌道面繞自轉軸轉動，傾斜的程度不變，軌跡填滿一條環狀的帶。</li><li>傾斜的橢圓軌道：\(r\) 在 \(4r_s\) 與 \(10r_s\) 之間。除了軌道面轉動之外，離黑洞最近的位置也逐漸轉動，和<a href="#gr-ex-perihelion">{##}</a>的近日點一樣。</li><li>水平的軌道：\(\theta=\frac\pi2\)，\(r\) 在 \(5r_s\) 與 \(12r_s\) 之間。順轉時 \(L>0\)，逆轉時 \(L&lt;0\)。\(\alpha>0\) 時，逆轉的軌道每次來回轉過的角度比較大。</li><li>飛掠：\(E=1.05c\)，從遠處來，在 \(r=2.5r_s\) 最接近黑洞，再回到遠處。</li><li>落入黑洞：從 \(r=3r_s\) 落下，\(L=0\)。\(\alpha=0\) 時軌跡是直線。\(\alpha>0\) 時軌跡被帶往自轉的方向（<a href="#gr-prop-angular">{##}</a>），越接近 \(r_+\) 繞得越快。</li></ol>
<div class="seg" id="ko-k" role="group" aria-label="軌跡的種類"><button type="button" data-k="circle">傾斜、近圓</button><button type="button" data-k="ellipse">傾斜、橢圓</button><button type="button" data-k="pro">水平、順轉</button><button type="button" data-k="retro">水平、逆轉</button><button type="button" data-k="fly">飛掠</button><button type="button" data-k="fall">落入黑洞</button></div>
<div class="fig"><svg id="ko-svg" role="img" aria-label="克爾時空中自由落體的三維軌跡，可拖曳旋轉" style="cursor:grab;touch-action:pan-y"></svg><div>
<label for="ko-a"><span>\(\alpha/r_s\)</span><output id="ko-ao"></output></label><input type="range" id="ko-a" min="0" max="0.49" step="0.01">
<label for="ko-n"><span>畫出的長度</span><output id="ko-no"></output></label><input type="range" id="ko-n" min="2" max="100" step="1">
<label for="ko-y"><span>旋轉</span><output id="ko-yo"></output></label><input type="range" id="ko-y" min="-180" max="180" step="1">
<label for="ko-p"><span>俯角</span><output id="ko-po"></output></label><input type="range" id="ko-p" min="-90" max="90" step="1">
<table><tbody><tr><th>\(E/c\)</th><td id="ko-e"></td></tr><tr><th>\(L/(c\,r_s)\)</th><td id="ko-l"></td></tr><tr><th>\(Q/(c\,r_s)^2\)</th><td id="ko-q"></td></tr><tr><th>相鄰兩次最接近黑洞之間轉過的角度</th><td id="ko-r"></td></tr><tr><th>相鄰兩次往上穿過 \(\theta=\frac\pi2\) 之間轉過的角度</th><td id="ko-t"></td></tr></tbody></table></div></div></div></section>

<section id="gr-kerr-inside"><h2>{#}　克爾時空的內部</h2>

<h3 id="gr-kerr-inside-1">穿過外視界的延伸</h3>
<div class="def" id="gr-def-kerr-ext" data-toc="定義 {#}　延伸克爾時空" data-sym="\(r_s\) 為延伸克爾時空的參數；\(\alpha\) 為延伸克爾時空的參數"><p><b>定義 {#}（延伸克爾時空）</b>　設 \(0&lt;\alpha&lt;\frac{r_s}2\)，單位都是長度。參數為 \(r_s,\alpha\) 的<b>延伸克爾時空</b>（extended Kerr spacetime）定義為 \(\mathbb R\times\mathbb R\times S^2\) 去掉 \(r=0\) 且 \(\theta=\frac\pi2\) 的點所得的 \(\widetilde M\)，並帶有下列<span data-dep="~">度規</span> \(\widetilde g\)：在座標 \((x^0,x^1,x^2,x^3)=(w,r,\theta,\psi)\) 下，其中 \(w,r\in\mathbb R\) 的單位是長度，\((\theta,\psi)\) 是 \(S^2\) 的球座標，令 \(\Sigma=r^2+\alpha^2\cos^2\theta\)，分量矩陣是 \[ (\widetilde g_{\mu\nu})=\begin{pmatrix}-\left(1-\frac{r_sr}\Sigma\right)&1&0&\widetilde g_{03}\\[4pt]1&0&0&-\alpha\sin^2\theta\\[4pt]0&0&\Sigma&0\\[4pt]\widetilde g_{03}&-\alpha\sin^2\theta&0&\widetilde g_{33}\end{pmatrix} \] \[ \widetilde g_{03}=-\frac{r_sr\alpha\sin^2\theta}\Sigma,\qquad\widetilde g_{33}=\left(r^2+\alpha^2+\frac{r_sr\alpha^2\sin^2\theta}\Sigma\right)\sin^2\theta \] <span data-dep="~">時間定向</span>定義為使 \(-\frac{\boldsymbol\partial}{\boldsymbol\partial r}\) <a href="#dg-def-future" data-dep="~">未來指向</a>的那一個。</p></div>
<div class="def" id="gr-def-kerr-horizons" data-toc="定義 {#}　外視界、內視界與環狀奇異點"><p><b>定義 {#}（外視界、內視界與環狀奇異點）</b>　設 \(\widetilde M\) 為參數為 \(r_s,\alpha\) 的<a href="#gr-def-kerr-ext" data-dep="+">延伸克爾時空</a>。令 \[ r_+=\frac{r_s}2+\sqrt{\frac{r_s^2}4-\alpha^2},\qquad r_-=\frac{r_s}2-\sqrt{\frac{r_s^2}4-\alpha^2} \] \(\widetilde M\) 中 \(r=r_+\) 的部分稱為<b data-one>外視界</b>（outer horizon），\(r=r_-\) 的部分稱為<b data-one>內視界</b>（inner horizon），\(r\to0\) 且 \(\theta\to\frac\pi2\) 的一端稱為<b data-one>環狀奇異點</b>（ring singularity）。</p></div>
<div class="thm" id="gr-thm-kerr-ext" data-toc="定理 {#}　延伸到外視界以內" data-sym="\(R_{\mu\nu\sigma\lambda}\) 為曲率的分量"><p><b>定理 {#}（延伸到外視界以內）</b>　設 \((\widetilde M,\widetilde g)\) 為參數為 \(r_s,\alpha\) 的<a href="#gr-def-kerr-ext">延伸克爾時空</a>，\(\Sigma\) 如<a href="#gr-def-kerr-ext">{##}</a>，\(r_+,r_-\) 如<a href="#gr-def-kerr-horizons">{##}</a>。</p><ol>
<li>\(\widetilde g\) 在整個 \(\widetilde M\) 上是光滑的<a href="#dg-def-lorentz">勞侖茲度規</a>，<a href="#dg-def-ricci">里奇曲率</a>為零［<a href="#gr-ref-36">36</a>，§3］。</li>
<li>令 \[ w=ct+r+\frac{r_s}{r_+-r_-}\left(r_+\ln\!\left(\frac r{r_+}-1\right)-r_-\ln\!\left(\frac r{r_-}-1\right)\right) \] \[ \psi=\varphi+\frac{\alpha}{r_+-r_-}\ln\frac{r-r_+}{r-r_-} \] 則 \(\widetilde M\) 中 \(r>r_+\) 的部分<a href="#dg-def-isometry">等距</a>於參數為 \(r_s,\alpha\) 的<a href="#gr-def-kerr">克爾時空</a>。</li>
<li>設 \(R_{\mu\nu\sigma\lambda}\) 為 \(\widetilde g\) 的<a href="#dg-curvature">曲率</a>的分量，\(R^{\mu\nu\sigma\lambda}\) 為用 \(\widetilde g\) 的逆矩陣升指標所得的分量，則［<a href="#gr-ref-36">36</a>，Eq. (9)］ \[ \sum_{\mu,\nu,\sigma,\lambda=0}^3R_{\mu\nu\sigma\lambda}R^{\mu\nu\sigma\lambda}=\frac{12r_s^2}{\Sigma^6}\,(r^2-\alpha^2\cos^2\theta)\left(\Sigma^2-16r^2\alpha^2\cos^2\theta\right) \] 在 \(\theta=\frac\pi2\) 上，右邊等於 \(\frac{12r_s^2}{r^6}\)，所以 \(r\to0\) 時趨近無窮大，度規無法光滑地延伸到<a href="#gr-def-kerr-horizons">環狀奇異點</a>。在 \(r=0\)、\(\theta\ne\frac\pi2\) 的點，右邊是有限的。</li></ol></div>

<h3 id="gr-kerr-inside-2">兩個視界與環狀奇異點</h3>
<div class="thm" id="gr-prop-kerr-oneway" data-toc="命題 {#}　外視界與內視界只能單向穿過" data-sym="\(\Sigma=r^2+\alpha^2\cos^2\theta\)"><p><b>命題 {#}（外視界與內視界只能單向穿過）</b>　設 \((\widetilde M,\widetilde g)\) 為參數為 \(r_s,\alpha\) 的<a href="#gr-def-kerr-ext">延伸克爾時空</a>，\(r_+,r_-\) 如<a href="#gr-def-kerr-horizons">{##}</a>。\(\widetilde g\) 的逆矩陣滿足 \[ \widetilde g^{11}=\frac{(r-r_+)(r-r_-)}\Sigma \]</p><ol>
<li>\(r_-&lt;r&lt;r_+\) 時 \(\widetilde g^{11}&lt;0\)，所以<a href="#dg-def-future">未來指向</a>的向量的 \(r\) 分量都是負的，質點與光的 \(r\) 座標只能減少。</li>
<li>\(r=r_+\) 或 \(r=r_-\) 時，未來指向的向量的 \(r\) 分量小於或等於零。所以 \(p\in\widetilde M\) 滿足 \(r(p)\le r_+\) 時，<a href="#dg-def-future">\(J^+(p)\)</a> 中的點都滿足 \(r\le r_+\)。\(r(p)\le r_-\) 時，\(J^+(p)\) 中的點都滿足 \(r\le r_-\)。</li>
<li>\(r&lt;r_-\) 時 \(\widetilde g^{11}>0\)，未來指向的類時向量的 \(r\) 分量可以是正的，也可以是負的，所以質點不一定會到達<a href="#gr-def-kerr-horizons">環狀奇異點</a>。</li></ol></div>
<div class="thm" id="gr-prop-kerr-ring" data-toc="命題 {#}　自由落體到達環狀奇異點的條件" data-sym="\(\Sigma=r^2+\alpha^2\cos^2\theta\)；\(\tau\) 為自由落體的固有時間；\(E=-\widetilde g\!\left(\boldsymbol\gamma',\frac{\boldsymbol\partial}{\boldsymbol\partial w}\right)\)；\(L=\widetilde g\!\left(\boldsymbol\gamma',\frac{\boldsymbol\partial}{\boldsymbol\partial\psi}\right)\)；\(Q\) 為卡特常數"><p><b>命題 {#}（自由落體到達環狀奇異點的條件）</b>　設 \(\gamma\) 為參數為 \(r_s,\alpha\) 的<a href="#gr-def-kerr-ext">延伸克爾時空</a>中<a href="#gr-def-freefall">自由落體</a>的世界線，以<a href="#gr-def-proper-time">固有時間</a> \(\tau\) 為參數。令 \(E=-\widetilde g\!\left(\boldsymbol\gamma',\frac{\boldsymbol\partial}{\boldsymbol\partial w}\right)\)、\(L=\widetilde g\!\left(\boldsymbol\gamma',\frac{\boldsymbol\partial}{\boldsymbol\partial\psi}\right)\)，並用<a href="#gr-def-carter">{##}</a> 的式子定義 \(Q\)。則<a href="#gr-prop-kerr-orbit">{##}</a> 的前兩個方程式仍然成立，\(E,L,Q\) 是常數。在 \(r=0\) 的點， \[ \left(\Sigma\,\frac{dr}{d\tau}\right)^2=-\alpha^2Q \]</p><ol>
<li>\(Q>0\) 時，\(\gamma\) 不會到達 \(r=0\)。</li>
<li>\(\gamma\) 趨近<a href="#gr-def-kerr-horizons">環狀奇異點</a>時，必有 \(Q=0\)。</li>
<li>\(\gamma\) 穿過 \(r=0\) 進入 \(r&lt;0\) 時，必有 \(Q\le0\)。</li></ol></div>
<div class="ex" id="gr-ex-kerr-shape" data-toc="例 {#}　內部各區域的形狀" data-sym="\(\alpha\) 為延伸克爾時空的參數；\(x=\sqrt{r^2+\alpha^2}\,\sin\theta\)；\(z=r\cos\theta\)"><p><b>例 {#}（內部各區域的形狀）</b>　設 \(r_s,\alpha\) 為<a href="#gr-def-kerr-ext">延伸克爾時空</a>的參數，\(r_+,r_-\) 如<a href="#gr-def-kerr-horizons">{##}</a>。圖是通過自轉軸的剖面，橫向的位置是 \(x=\sqrt{r^2+\alpha^2}\,\sin\theta\)，縱向的位置是 \(z=r\cos\theta\)，左右兩半相差半圈。上圖是 \(r\ge0\)，下圖是 \(r\le0\)。</p><ul>
<li>藍線是外視界，黃線是內視界，著色的區域 \(r_-&lt;r&lt;r_+\) 中 \(r\) 只能減少。</li>
<li>\(r=0\) 在這個畫法中是半徑 \(\alpha\) 的圓盤，剖面是橫線，兩端的紅點是環狀奇異點。</li>
<li>上圖與下圖沿圓盤相接。箭頭是沿自轉軸落下的質點，它從上圖穿過圓盤，到達下圖。</li>
<li>下圖紅色的區域是 \(\widetilde g_{33}&lt;0\) 的部分，它的意義見<a href="#gr-prop-kerr-negative">{##}</a>。</li></ul>
<div class="fig"><svg id="ki-svg" role="img" aria-label="延伸克爾時空通過自轉軸的剖面"></svg><div>
<label for="ki-a"><span>\(\alpha/r_s\)</span><output id="ki-o"></output></label><input type="range" id="ki-a" min="0.1" max="0.49" step="0.01"><table><tbody><tr><th>\(r_+/r_s\)</th><td id="ki-p"></td></tr><tr><th>\(r_-/r_s\)</th><td id="ki-m"></td></tr></tbody></table></div></div></div>

<h3 id="gr-kerr-inside-3">徑向座標為負的區域</h3>
<div class="thm" id="gr-prop-kerr-negative" data-toc="命題 {#}　徑向座標為負的區域的性質" data-sym="\(m\) 為克爾時空的質量"><p><b>命題 {#}（徑向座標為負的區域的性質）</b>　設 \((\widetilde M,\widetilde g)\) 為參數為 \(r_s,\alpha\) 的<a href="#gr-def-kerr-ext">延伸克爾時空</a>，\(m=\frac{c^2r_s}{2G}\)。</p><ol>
<li>令 \(\rho=-r\)。在 \(\rho>0\) 的部分，\(\widetilde g\) <a href="#dg-def-isometry">等距</a>於把<a href="#gr-def-kerr">克爾時空</a>的度規中的 \(r\) 換成 \(\rho\)、\(r_s\) 換成 \(-r_s\) 所得的度規，相當於質量是 \(-m\)。\(\rho\to\infty\) 時，它的分量趨近<a href="#gr-def-minkowski">閔考斯基時空</a>的度規在球座標下的分量。</li>
<li>\(r&lt;0\) 時 \(\widetilde g^{11}>0\)，所以這個區域中沒有像<a href="#gr-def-kerr-horizons">外視界與內視界</a>那樣 \(\widetilde g^{11}=0\) 的曲面。</li>
<li>\(r&lt;0\) 且 \((r^2+\alpha^2)(r^2+\alpha^2\cos^2\theta)&lt;r_s|r|\alpha^2\sin^2\theta\) 時，\(\widetilde g_{33}&lt;0\)。這時 \(w,r,\theta\) 為常數的圓是<a href="#dg-causal">封閉類時曲線</a>。滿足這個條件的點存在，例如 \(\theta=\frac\pi2\) 而 \(|r|\) 足夠小的點。</li>
<li>由 (3) 與<a href="#gr-ex-godel-cauchy">{##}</a> 的論證，\(\widetilde M\) 沒有<a href="#dg-def-cauchy">柯西曲面</a>。</li></ol></div>
<div class="ex" id="gr-ex-kerr-axis" data-toc="例 {#}　沿自轉軸落下的質點" data-sym="\(\tau\) 為質點的固有時間；\(v\) 為質點在無窮遠處的速率；\(\alpha\) 為延伸克爾時空的參數；\(E=-\widetilde g\!\left(\boldsymbol\gamma',\frac{\boldsymbol\partial}{\boldsymbol\partial w}\right)\)"><p><b>例 {#}（沿自轉軸落下的質點）</b>　設<a href="#gr-def-freefall">自由落體</a>在參數為 \(r_s,\alpha\) 的<a href="#gr-def-kerr-ext">延伸克爾時空</a>中沿 \(\theta=0\) 從無窮遠處落下，在無窮遠處的<a href="#gr-def-velocity">速率</a>是 \(v\)。令 \(E=-\widetilde g\!\left(\boldsymbol\gamma',\frac{\boldsymbol\partial}{\boldsymbol\partial w}\right)\)，則 \(E=\frac c{\sqrt{1-v^2/c^2}}\)，而且 \[ \frac1{c^2}\left(\frac{dr}{d\tau}\right)^2=\frac{E^2}{c^2}-1+\frac{r_sr}{r^2+\alpha^2} \] 最後一項在 \(r>0\) 時是正的，在 \(r&lt;0\) 時是負的，最小值是 \(r=-\alpha\) 處的 \(-\frac{r_s}{2\alpha}\)。</p><ul>
<li>\(\frac{E^2}{c^2}-1>\frac{r_s}{2\alpha}\) 時，質點穿過 \(r=0\)，越過 \(r=-\alpha\)，到達 \(r\to-\infty\)。越過 \(r=-\alpha\) 後 \(\left|\frac{dr}{d\tau}\right|\) 逐漸增加，質點被推離。</li>
<li>\(\frac{E^2}{c^2}-1&lt;\frac{r_s}{2\alpha}\) 時，質點在某個 \(r\in(-\alpha,0]\) 轉向，\(r\) 開始增加。它在有限的固有時間內趨近 \(r=r_-\)，這時 \(w\to\infty\)，世界線離開 \(\widetilde M\)。要描述之後的運動，必須把 \(\widetilde M\) 再延伸。</li></ul>
<p>圖的橫軸是 \(r/r_s\)。藍線是 \(-\frac{r_sr}{r^2+\alpha^2}\)，紅線的高度是 \(\frac{E^2}{c^2}-1\)，畫出的範圍是質點從右邊落下時經過的 \(r\)。兩條直立的虛線是 \(r_-\) 與 \(r_+\)。</p>
<div class="fig"><svg id="kx-svg" role="img" aria-label="沿自轉軸落下的質點經過的徑向座標範圍"></svg><div>
<label for="kx-a"><span>\(\alpha/r_s\)</span><output id="kx-ao"></output></label><input type="range" id="kx-a" min="0.2" max="0.49" step="0.01">
<label for="kx-v"><span>\(v/c\)</span><output id="kx-vo"></output></label><input type="range" id="kx-v" min="0" max="0.87" step="0.01"><table><tbody><tr><th>結果</th><td id="kx-r"></td></tr><tr><th>到達 \(r\to-\infty\) 所需的 \(v/c\)</th><td id="kx-m"></td></tr></tbody></table></div></div></div>
<div class="ex" id="gr-ex-kerr-real" data-toc="例 {#}　實際黑洞的內部"><p><b>例 {#}（實際黑洞的內部）</b>　<a href="#gr-def-kerr-ext">延伸克爾時空</a>是沒有其他物質與輻射的理想情形。實際的黑洞由星體塌縮形成，之後還有物質與輻射落入。</p><ul>
<li>1989 年對帶有電荷、不自轉的黑洞的計算指出，落入的輻射會使內部的曲率無限增長，位置相當於<a href="#gr-def-kerr-horizons">內視界</a>。這種黑洞的內部構造與延伸克爾時空相似［<a href="#gr-ref-38">38</a>］。</li>
<li>2017 年證明了：內部的初始資料趨近克爾時空時，時空可以延伸到內視界的一部分，度規在那裡是連續的。證明的方法顯示，那裡一般仍然是一種較弱的奇異點［<a href="#gr-ref-37">37</a>］。</li></ul>
<p>因此一般預期實際的黑洞在內視界以內與延伸克爾時空不同，沒有 \(r&lt;0\) 的區域［<a href="#gr-ref-36">36</a>，§10］。</p></div></section>

<section id="gr-thermo"><h2>{#}　黑洞熱力學</h2>

<h3 id="gr-thermo-1">視界的面積與表面重力</h3>
<div class="def" id="gr-def-kerr-horizon" data-toc="定義 {#}　自轉黑洞的視界面積、角速度與表面重力"><p><b>定義 {#}（自轉黑洞的視界面積、角速度與表面重力）</b>　設 \(r_s,\alpha,r_+,g\) 如<a href="#gr-def-kerr" data-dep="+克爾時空">{##}</a>。</p><ol><li><b data-one>視界面積</b> \(A_H\) 定義為 \(x^0,r\) 是常數的球面在 \(r\to r_+\) 時的<a href="#dg-def-volume" data-dep="=→視界面積">面積</a>的極限。</li><li><b data-one>視界角速度</b> \(\Omega_H\) 定義為 \(-\frac{c\,g_{03}}{g_{33}}\) 在 \(r\to r_+\) 時的極限。</li><li>令 <span data-dep="=視界角速度→表面重力">\({\boldsymbol\xi}=\frac{\boldsymbol\partial}{\boldsymbol\partial x^0}+\frac{\Omega_H}c\frac{\boldsymbol\partial}{\boldsymbol\partial\varphi}\)</span>。<b data-one>表面重力</b>（surface gravity）\(\kappa\) 定義為 \(\sqrt{\frac{g(\nabla_{\boldsymbol\xi}{\boldsymbol\xi},\nabla_{\boldsymbol\xi}{\boldsymbol\xi})}{-g({\boldsymbol\xi},{\boldsymbol\xi})}}\) 在 \(r\to r_+\) 時的極限。</li></ol></div>
<div class="thm" id="gr-prop-kerr-horizon" data-toc="命題 {#}　視界的三個量的公式" data-sym="\(\theta\) 為克爾時空的座標"><p><b>命題 {#}（視界的三個量的公式）</b>　設 \(A_H,\Omega_H,\kappa\) 如<a href="#gr-def-kerr-horizon">{##}</a>，則 \[ A_H=4\pi(r_+^2+\alpha^2),\qquad\Omega_H=\frac{c\alpha}{r_+^2+\alpha^2},\qquad\kappa=\frac{2r_+-r_s}{2(r_+^2+\alpha^2)} \] 所以 \(\kappa\) 與 \(\theta\) 無關。\(\alpha=0\) 時，\(A_H=4\pi r_s^2\)、\(\Omega_H=0\)、\(\kappa=\frac1{2r_s}\)。</p></div>

<h3 id="gr-thermo-2">第一定律與面積定理</h3>
<div class="thm" id="gr-thm-first-law" data-toc="定理 {#}　黑洞力學第一定律"><p><b>定理 {#}（黑洞力學第一定律）</b>　設 \(m,J\) 為<a href="#gr-def-kerr">克爾時空</a>的質量與角動量，把<a href="#gr-def-kerr-horizon">視界面積</a> \(A_H\) 看成 \(m,J\) 的函數，則［<a href="#gr-ref-26">26</a>，§2］ \[ c^2\,dm=\frac{c^4\kappa}{8\pi G}\,dA_H+\Omega_H\,dJ \]</p></div>
<div class="ex" id="gr-ex-area" data-toc="例 {#}　兩個黑洞合併後的視界面積" data-sym="\(r_s\) 為黑洞的史瓦西半徑"><p><b>例 {#}（兩個黑洞合併後的視界面積）</b>　兩個黑洞合併的時空中，能把光送到無窮遠處的事件組成一個集合，它的邊界是<a href="#dg-def-horizon">未來視界</a>。物質滿足<a href="#gr-def-energy">類光能量條件</a>，而且生成線往未來完備時，由<a href="#dg-thm-area">面積定理</a>，合併後的視界面積不小於合併前兩個面積的和。</p><p>2025 年的重力波 GW250114 來自兩個黑洞的合併，質量是太陽質量的 \(33.6\) 倍與 \(32.2\) 倍，\(\alpha\) 都不超過 \(\frac{r_s}2\) 的 \(0.26\) 倍；合併後的黑洞是 \(62.7\) 倍太陽質量，\(\alpha\) 是 \(\frac{r_s}2\) 的 \(0.68\) 倍［<a href="#gr-ref-27">27</a>］。合併前後都用<a href="#gr-def-kerr">克爾時空</a>近似，由<a href="#gr-prop-kerr-horizon">{##}</a> 得</p><table><thead><tr><th></th><th style="text-align:right">質量（太陽質量）</th><th style="text-align:right">視界面積（\(\mathrm{km^2}\)）</th></tr></thead><tbody><tr><th>合併前的總和</th><td>65.8</td><td>23 萬到 24 萬</td></tr><tr><th>合併後</th><td>62.7</td><td>37 萬</td></tr></tbody></table><p>質量減少了 \(3.1\) 倍太陽質量，這些能量由重力波帶走，視界面積則增加約六成。上表合併後的數值來自整段訊號的分析，這個分析已經假設廣義相對論成立。為了檢驗面積定理，觀測團隊另外只用合併前的訊號算出合併前的面積，只用合併後的訊號算出合併後的面積，不使用中間最強的訊號，結果以 \(4.4\) 個標準差支持面積增加［<a href="#gr-ref-27">27</a>］。</p></div>

<h3 id="gr-thermo-3">霍金輻射</h3>
<div class="def" id="gr-def-hawking" data-toc="定義 {#}　霍金溫度與黑洞的熵"><p><b>定義 {#}（霍金溫度與黑洞的熵）</b>　設 \(\kappa,A_H\) 為<span data-dep="+克爾時空">自轉黑洞</span>的<a href="#gr-def-kerr-horizon" data-dep="=表面重力→霍金溫度；=視界面積→黑洞的熵">表面重力與視界面積</a>，\(\hbar\) 為約化普朗克常數，\(k_B\) 為波茲曼常數。<span data-dep="-">黑洞</span>的<b data-one>霍金溫度</b>（Hawking temperature）定義為 \(T_H=\frac{\hbar c\kappa}{2\pi k_B}\)，黑洞的<b data-one data-term="黑洞的熵">熵</b>（Bekenstein–Hawking entropy）定義為 \(S_H=\frac{k_Bc^3A_H}{4G\hbar}\)。</p></div>
<div class="thm" id="gr-thm-hawking-radiation" data-toc="定理 {#}　霍金輻射" data-sym="\(m\) 為黑洞的質量；\(J\) 為黑洞的角動量"><p><b>定理 {#}（霍金輻射）</b>　設黑洞的質量是 \(m\)，角動量是 \(J\)。</p><ol><li><a href="#gr-thm-first-law">黑洞力學第一定律</a>可以寫成 \[ c^2\,dm=T_H\,dS_H+\Omega_H\,dJ \]</li><li>在黑洞的時空上考慮量子場，並忽略量子場對 \(g\) 的影響時，黑洞會放出溫度為 <a href="#gr-def-hawking">\(T_H\)</a> 的熱輻射［<a href="#gr-ref-26">26</a>，§3］。這個結果的推導使用量子場論，只用<a href="#gr-axiom-1">{##}</a> 至 <a href="#gr-axiom-4">{#}</a> 無法得到。</li></ol></div>
<div class="ex" id="gr-ex-hawking-temperature" data-toc="例 {#}　黑洞的溫度與宇宙微波背景輻射" data-sym="\(m\) 為黑洞的質量；\(\kappa\) 為表面重力；\(T_H\) 為霍金溫度；\(S_H\) 為黑洞的熵；\(r_s\) 為史瓦西半徑"><p><b>例 {#}（黑洞的溫度與宇宙微波背景輻射）</b>　不自轉的黑洞質量是 \(m\) 時，\(\kappa=\frac1{2r_s}=\frac{c^2}{4Gm}\)，所以<a href="#gr-def-hawking">霍金溫度</a>是 \[ T_H=\frac{\hbar c^3}{8\pi Gk_Bm} \] 質量越大，溫度越低。</p><ul><li>質量等於太陽質量時，\(T_H=6.2\times10^{-8}\ \mathrm K\)，熵是 \(S_H=1.0\times10^{77}k_B\)。</li><li>銀河系中心的黑洞是 \(4.26\times10^6\) 倍太陽質量，\(T_H=1.4\times10^{-14}\ \mathrm K\)。</li></ul><p>宇宙微波背景輻射的溫度是 \(2.7\ \mathrm K\)，遠高於這兩個值，所以這些黑洞吸收的能量比放出的多，質量會增加。\(T_H\) 要高於 \(2.7\ \mathrm K\)，質量必須小於 \(4.5\times10^{22}\ \mathrm{kg}\)，比月球的質量 \(7.3\times10^{22}\ \mathrm{kg}\) 還小。霍金輻射至今沒有被直接觀測到［<a href="#gr-ref-26">26</a>，§1］。</p></div>
<div class="ex" id="gr-ex-evaporation" data-toc="例 {#}　黑洞蒸發的時間" data-sym="\(m\) 為黑洞的質量；\(t\) 為時間；\(T_H\) 為霍金溫度"><p><b>例 {#}（黑洞蒸發的時間）</b>　設不自轉的黑洞質量是 \(m\)，周圍沒有其他物質與輻射。假設它像溫度為<a href="#gr-def-hawking"> \(T_H\)</a> 的黑體一樣只放出光，輻射的功率是 \(\frac{\pi^2k_B^4}{60\hbar^3c^2}A_HT_H^4\)，所以 \[ \frac{dm}{dt}=-\frac{\hbar c^4}{15360\pi G^2m^2} \] 質量從 \(m\) 減少到零的時間是 \[ \frac{5120\pi G^2m^3}{\hbar c^4} \] 質量等於太陽質量時，這是 \(2.1\times10^{67}\) 年。</p><p>令這個時間等於<a href="#gr-ex-age">宇宙的年齡</a> \(138\) 億年，得到 \(m=1.7\times10^{11}\ \mathrm{kg}\)。實際上黑洞還會放出其他粒子，所以蒸發得更快；計入後，壽命與宇宙年齡相近的黑洞質量約是 \(5\times10^{11}\ \mathrm{kg}\)。宇宙早期若形成這種黑洞，現在正好蒸發完畢，最後會放出伽瑪射線。費米伽瑪射線太空望遠鏡沒有找到這種訊號，並得到上限：在地球附近，每立方秒差距每年不超過 \(7.2\times10^3\) 次，信心水準是 \(99\%\)［<a href="#gr-ref-28">28</a>］。</p><p>蒸發時視界面積減少，這與<a href="#dg-thm-area">面積定理</a>不衝突，因為量子場的能量動量張量不滿足<a href="#gr-def-energy">類光能量條件</a>。</p></div></section>

<section class="part" id="gr-part-4"><h2>第四篇　宇宙與重力波</h2></section>

<section id="gr-cosmos"><h2>{#}　膨脹的宇宙</h2>

<h3 id="gr-cosmos-1">弗里德曼時空</h3>
<div class="def" id="gr-def-flrw" data-toc="定義 {#}　平坦的弗里德曼時空" data-sym="\((x^0,x^1,x^2,x^3)\) 為標準座標"><p><b>定義 {#}（平坦的弗里德曼時空）</b>　設 \(I\subseteq\mathbb R\) 為開區間，\(a:I\to(0,\infty)\) 光滑。<b data-one>尺度因子</b>（scale factor）<span data-dep="+平坦的弗里德曼時空→尺度因子">為 \(a\)</span> 的<b>平坦的弗里德曼時空</b>（flat Friedmann spacetime）定義為 \(M=\{(x^0,x^1,x^2,x^3)\in\mathbb R^4\mid x^0/c\in I\}\)，並帶有下列<span data-dep="~→平坦的弗里德曼時空">度規</span> \(g\)：令 \(t=x^0/c\)，分量矩陣是 \[ (g_{\mu\nu})=\begin{pmatrix}-1&0&0&0\\0&a(t)^2&0&0\\0&0&a(t)^2&0\\0&0&0&a(t)^2\end{pmatrix} \] <span data-dep="~→共動觀察者">世界線</span>上 <span data-dep="+平坦的弗里德曼時空→共動觀察者">\(x^1,x^2,x^3\)</span> 都是常數的<span data-dep="~→共動觀察者">觀察者</span>稱為<b>共動觀察者</b>（comoving observer）。</p></div>
<div class="thm" id="gr-thm-friedmann" data-toc="定理 {#}　弗里德曼方程式" data-sym="\(\rho\) 為塵埃的密度；\(x^0\) 為時間座標，\(x^0=ct\)"><p><b>定理 {#}（弗里德曼方程式）</b>　設 \(g\) 為尺度因子為 \(a\) 的<a href="#gr-def-flrw">平坦的弗里德曼時空</a>的度規，\(t=x^0/c\)。</p><ol>
<li><a href="#gr-def-flrw">共動觀察者</a>的世界線是<a href="#dg-geodesic">測地線</a>，固有時間是 \(t\)。</li>
<li>設物質是<a href="#gr-def-velocity">四維速度</a>為 \(\frac{\boldsymbol\partial}{\boldsymbol\partial t}\) 的<a href="#gr-def-dust">塵埃</a>，密度 \(\rho\) 只與 \(t\) 有關，\(\Lambda\) 為宇宙學常數。\(g\) 滿足<a href="#gr-def-field-eq">場方程式</a>的充分必要條件是 \[ \left(\frac{a'}a\right)^2=\frac{8\pi G}3\rho+\frac{\Lambda c^2}3,\qquad\frac{2a''}a+\left(\frac{a'}a\right)^2=\Lambda c^2 \] 此時 \(\rho a^3\) 是常數［<a href="#gr-ref-1">1</a>，Ch. 8］。</li></ol></div>

<h3 id="gr-cosmos-2">紅移</h3>
<div class="def" id="gr-def-redshift" data-toc="定義 {#}　紅移" data-sym="\(\lambda_1\) 為光源的觀察者量得的波長；\(\lambda_0\) 為接收光的觀察者量得的波長；\(z\) 為紅移"><p><b>定義 {#}（紅移）</b>　光源的<span data-dep="+">觀察者</span>量得<a href="#gr-def-light" data-dep="+">光</a>的<a href="#gr-def-light" data-dep="=">波長</a>是 \(\lambda_1\)，接收光的觀察者量得的波長是 \(\lambda_0\)。光的<b data-one>紅移</b>（redshift）定義為 \(z=\frac{\lambda_0}{\lambda_1}-1\)。</p></div>
<div class="ex" id="gr-ex-redshift" data-toc="例 {#}　遠方超新星變慢" data-sym="\(t_1\) 為甲發出第一道光的時刻；\(t_0\) 為第一道光到達乙的時刻；\(\delta_1\) 為甲發出兩道光的時間差；\(\delta_0\) 為兩道光到達乙的時間差；\(z\) 為紅移；\(b\) 為由觀測定出的次方"><p><b>例 {#}（遠方超新星變慢）</b>　在<a href="#gr-def-flrw">平坦的弗里德曼時空</a>中，設 \(a\) 為尺度因子。沿 \(x^1\) 方向前進的光滿足 \(\frac{dx^1}{dt}=\frac c{a(t)}\)。兩個共動觀察者的座標距離不變，所以甲在 \(t_1\) 與 \(t_1+\delta_1\) 發出的兩道光，到達乙的時刻 \(t_0\) 與 \(t_0+\delta_0\) 滿足 \(\int_{t_1}^{t_1+\delta_1}\frac{dt}{a(t)}=\int_{t_0}^{t_0+\delta_0}\frac{dt}{a(t)}\)。\(\delta_1,\delta_0\) 很短時， \[ \frac{\delta_0}{\delta_1}=\frac{a(t_0)}{a(t_1)} \] 取 \(\delta_1\) 為光的週期，可知波長也放大同樣的倍數，所以<a href="#gr-def-redshift">紅移</a> \(z\) 滿足 \(1+z=\frac{a(t_0)}{a(t_1)}\)。\(z\) 可以由光譜測出。Ia 型超新星爆發後變暗的過程大致相同，所以紅移為 \(z\) 的超新星，看起來變暗的時間應該是原本的 \(1+z\) 倍。2024 年暗能量巡天（Dark Energy Survey）以 1504 顆、紅移約 \(0.1\) 到 \(1.2\) 的超新星，假設倍數是 \((1+z)^b\)，測得 \(b=1.003\pm0.005\pm0.010\)，兩個誤差依序是統計誤差與系統誤差［<a href="#gr-ref-12">12</a>］；理論值是 \(b=1\)。</p></div>

<h3 id="gr-cosmos-3">宇宙的年齡</h3>
<div class="def" id="gr-def-hubble" data-toc="定義 {#}　哈伯常數、物質密度參數與大霹靂"><p><b>定義 {#}（哈伯常數、物質密度參數與大霹靂）</b>　設 \(a\) 為<a href="#gr-def-flrw" data-dep="+">平坦的弗里德曼時空</a>的<span data-dep="=→哈伯常數、大霹靂">尺度因子</span>，\(\rho\) 為<span data-dep="~→物質密度參數">塵埃</span>的密度，如<a href="#gr-thm-friedmann">{##}</a>，\(t_0\) 為現在。\(H_0=\frac{a'(t_0)}{a(t_0)}\) 稱為<b data-one>哈伯常數</b>（Hubble constant）。\(H_0\ne0\) 時，<span data-dep="=哈伯常數→物質密度參數">\(\Omega_m=\frac{8\pi G\rho(t_0)}{3H_0^2}\)</span> 稱為<b data-one>物質密度參數</b>（matter density parameter）。\(a\to0\) 的時刻稱為<b data-one>大霹靂</b>（Big Bang）。</p></div>
<div class="ex" id="gr-ex-age" data-toc="例 {#}　宇宙的年齡" data-sym="\(a\) 為尺度因子；\(\rho\) 為塵埃的密度；\(\Lambda\) 為宇宙學常數；\(t\) 為從大霹靂起算的時間"><p><b>例 {#}（宇宙的年齡）</b>　設 \(a,\rho,\Lambda\) 滿足<a href="#gr-thm-friedmann">{##}</a> 的方程式，\(t_0\) 為現在，\(a'(t_0)>0\)，\(H_0,\Omega_m\) 為<a href="#gr-def-hubble">哈伯常數與物質密度參數</a>。\(0&lt;\Omega_m&lt;1\) 時，方程式的解是 \[ \frac{a(t)}{a(t_0)}=\left(\frac{\Omega_m}{1-\Omega_m}\right)^{1/3}\sinh^{2/3}\!\left(\frac32\sqrt{1-\Omega_m}\,H_0\,t\right),\qquad\Lambda=\frac{3(1-\Omega_m)H_0^2}{c^2} \] 其中 \(t\) 的起點取在<a href="#gr-def-hubble">大霹靂</a>。由 \(a(t)=a(t_0)\) 解出現在的年齡 \[ t_0=\frac2{3H_0\sqrt{1-\Omega_m}}\,\sinh^{-1}\!\sqrt{\frac{1-\Omega_m}{\Omega_m}} \]</p><ul>
<li>普朗克衛星由宇宙微波背景輻射得到 \(H_0=67.4\pm0.5\ \mathrm{km/s/Mpc}\)、\(\Omega_m=0.315\pm0.007\)［<a href="#gr-ref-13">13</a>］，\(1\ \mathrm{Mpc}=3.086\times10^{22}\ \mathrm m\)。代入得 \(t_0=138\) 億年，\(\Lambda=1.09\times10^{-52}\ \mathrm{m^{-2}}\)。</li>
<li>銀河系最老的球狀星團，由恆星演化算出的年齡是 \(133.2\pm1\pm5\) 億年［<a href="#gr-ref-14">14</a>］，比 \(138\) 億年短，兩者相容。</li>
<li>\(\Lambda=0\) 時 \(\Omega_m=1\)，\(t_0=\frac2{3H_0}=97\) 億年，比最老的恆星年輕，與觀測矛盾。</li></ul>
<p>圖的橫軸是與現在相距的時間（億年），縱軸是 \(\frac{a(t)}{a(t_0)}\)，\(H_0\) 固定為 \(67.4\ \mathrm{km/s/Mpc}\)。藍線是上式的解，它在左端碰到橫軸的位置是大霹靂；直立的虛線是最老的球狀星團形成的時刻。</p>
<div class="fig"><svg id="fr-svg" role="img" aria-label="尺度因子隨時間的變化"></svg><div>
<label for="fr-m"><span>\(\Omega_m\)</span><output id="fr-o"></output></label><input type="range" id="fr-m" min="0.05" max="1" step="0.005"><table><tbody><tr><th>宇宙的年齡</th><td id="fr-t"></td></tr><tr><th>現在的膨脹（\(a''(t_0)\) 的正負）</th><td id="fr-a"></td></tr></tbody></table></div></div></div>

<h3 id="gr-cosmos-4">宇宙中的距離</h3>
<div class="def" id="gr-def-angdist" data-toc="定義 {#}　角直徑距離" data-sym="\(\ell\) 為光源在垂直於視線的方向上的長度；\(\delta\) 為這段長度的張角"><p><b>定義 {#}（角直徑距離）</b>　設在<a href="#gr-def-flrw" data-dep="+">平坦的弗里德曼時空</a>中，光源在垂直於視線的方向上長度是 \(\ell\)，<a href="#gr-def-flrw" data-dep="+">共動觀察者</a>看到這段長度的張角是 \(\delta\)。光源的<b data-one>角直徑距離</b>（angular diameter distance）定義為 \(\delta\to0\) 時 \(\frac\ell\delta\) 的極限。</p></div>
<div class="thm" id="gr-prop-angdist" data-toc="命題 {#}　紅移與角直徑距離" data-sym="\(z_1,z_2\) 為兩個天體的紅移；\(z\) 為紅移；\(D(z_1,z_2)\) 為從紅移 \(z_1\) 的天體看，紅移 \(z_2\) 的天體的角直徑距離；\(\theta_E\) 為愛因斯坦環的角半徑；\(m\) 為從觀察者看落在環內的質量"><p><b>命題 {#}（紅移與角直徑距離）</b>　設 \(H_0,\Omega_m\) 為<a href="#gr-def-hubble">哈伯常數與物質密度參數</a>，\(0&lt;\Omega_m&lt;1\)，<a href="#gr-thm-friedmann">{##}</a> 的方程式成立。現在的觀察者看到兩個共動的天體在幾乎相同的方向，<a href="#gr-def-redshift">紅移</a>是 \(z_1&lt;z_2\)。</p><ol><li>從紅移 \(z_1\) 的天體看，紅移 \(z_2\) 的天體的<a href="#gr-def-angdist">角直徑距離</a>是 \[ D(z_1,z_2)=\frac c{(1+z_2)H_0}\int_{z_1}^{z_2}\frac{dz}{\sqrt{\Omega_m(1+z)^3+1-\Omega_m}} \] 從現在的觀察者看，紅移 \(z\) 的天體的角直徑距離是 \(D(0,z)\)。</li><li>紅移 \(z_1\) 的天體是<a href="#gr-def-lensing">透鏡</a>，且質量分布對視線軸對稱時，紅移 \(z_2\) 的光源在正後方形成的<a href="#gr-def-lensing">愛因斯坦環</a>角半徑是［<a href="#gr-ref-24">24</a>，§2.1］ \[ \theta_E=\sqrt{\frac{4Gm}{c^2}\,\frac{D(z_1,z_2)}{D(0,z_1)\,D(0,z_2)}} \] 其中 \(m\) 是從觀察者看落在環內的質量。</li></ol></div>
<div class="ex" id="gr-ex-ring" data-toc="例 {#}　由愛因斯坦環算出星系的質量" data-sym="\(z_1\) 為透鏡星系的紅移；\(z_2\) 為後方光源的紅移；\(D(z_1,z_2)\) 為角直徑距離；\(\theta_E\) 為環的角半徑；\(m\) 為環內的質量"><p><b>例 {#}（由愛因斯坦環算出星系的質量）</b>　2025 年發表的歐幾里得太空望遠鏡（Euclid）影像中，星系 NGC 6505 的周圍有一個完整的<a href="#gr-def-lensing">愛因斯坦環</a>，角半徑是 \(2.5^{\prime\prime}\)。星系的紅移是 \(0.042\)，後方光源的紅移是 \(0.406\)［<a href="#gr-ref-25">25</a>］。取<a href="#gr-ex-age">{##}</a> 的 \(H_0,\Omega_m\)，由<a href="#gr-prop-angdist">{##}</a> 得 \[ D(0,z_1)=177\ \mathrm{Mpc},\qquad D(0,z_2)=1156\ \mathrm{Mpc},\qquad D(z_1,z_2)=1025\ \mathrm{Mpc} \] 代入環的角半徑，解出環內的質量是 \[ m=\frac{c^2\theta_E^2}{4G}\,\frac{D(0,z_1)\,D(0,z_2)}{D(z_1,z_2)}=1.5\times10^{11}\ \text{倍太陽質量} \]</p><p>同一篇論文由星光的亮度與顏色推算，環內恆星的質量是 \(1.06\times10^{11}\) 倍太陽質量。這個推算假設了恆星質量的分布比例，結果小於由環算出的質量。論文把環與恆星的運動速率一起分析，得到恆星的實際質量約是這個推算值的 \(1.26\) 倍，而環內約有 \(11\%\) 的質量不是恆星。兩者合計是 \(\frac{1.06\times1.26}{1-0.11}\times10^{11}=1.5\times10^{11}\) 倍太陽質量，與上面算出的質量相符。</p></div></section>

<section id="gr-waves"><h2>{#}　重力波</h2>

<h3 id="gr-waves-1">平面重力波</h3>
<div class="def" id="gr-def-wave" data-toc="定義 {#}　平面重力波" data-sym="\((x^0,x^1,x^2,x^3)\) 為標準座標"><p><b>定義 {#}（平面重力波）</b>　設 \(I\subseteq\mathbb R\) 為開區間，\(F,H:I\to(0,\infty)\) 光滑，\(M=\{(x^0,x^1,x^2,x^3)\in\mathbb R^4\mid x^0-x^1\in I\}\)，\(g\) 為 \(M\) 上的<span data-dep="~">度規</span>，分量矩陣是 \[ (g_{\mu\nu})=\begin{pmatrix}-1&0&0&0\\0&1&0&0\\0&0&F(x^0-x^1)^2&0\\0&0&0&H(x^0-x^1)^2\end{pmatrix} \] \(g\) 滿足<span data-dep="~">能量動量張量</span>與<span data-dep="~">宇宙學常數</span>皆為零的<a href="#gr-def-field-eq" data-dep="=">場方程式</a>，且<a href="#dg-curvature" data-dep="=">曲率</a>不恆為零時，\(g\) 稱為沿 \(x^1\) 方向前進的<b>平面重力波</b>（plane gravitational wave）。</p></div>
<div class="thm" id="gr-thm-wave" data-toc="定理 {#}　平面重力波的條件" data-sym="\(t\) 為時間座標，\(x^0=ct\)"><p><b>定理 {#}（平面重力波的條件）</b>　設 \(F,H,g\) 如<a href="#gr-def-wave">{##}</a>，\(x^0=ct\)。</p><ol><li>\(g\) 滿足能量動量張量與宇宙學常數皆為零的<a href="#gr-def-field-eq">場方程式</a>的充分必要條件是 \[ \frac{F''}F+\frac{H''}H=0 \]</li><li>\(g\) 的曲率處處為零的充分必要條件是 \(F''=H''=0\)。</li><li>\(x^1,x^2,x^3\) 為常數的曲線是類時<a href="#dg-geodesic">測地線</a>，固有時間是 \(t\)。</li></ol></div>
<div class="def" id="gr-def-strain" data-toc="定義 {#}　應變"><p><b>定義 {#}（應變）</b>　設 \(h:I\to\mathbb R\) 光滑且遠小於 1，\(g\) 為<a href="#gr-def-wave" data-dep="+平面重力波">{##}</a> 中 \(F=1+\frac h2\)、\(H=1-\frac h2\) 的<span data-dep="-">度規</span>。\(h\) 稱為 \(g\) 的<b data-one>應變</b>（strain）。</p></div>
<p id="gr-strain" data-toc="重力波的應變" data-sym="\(A\) 為重力波的振幅">設 \(g,h\) 如<a href="#gr-def-strain">{##}</a>，\(h''\) 不恆為零，則 \(g\) 到 \(h\) 的一階是<a href="#gr-def-wave">平面重力波</a>。在 \(x^1\) 相同的平面上，\(x^2\) 方向的距離乘以 \(1+\frac h2\)，\(x^3\) 方向的距離乘以 \(1-\frac h2\)。圖是這個平面上原本排成一個圓的自由落體，虛線是 \(h=0\) 時的位置；重力波是 \(h=A\cos\phi\)，\(\phi\) 是相位。</p>
<div class="fig" style="margin-bottom:24px"><svg id="gw-svg" role="img" aria-label="重力波使一圈自由落體輪流往兩個方向拉長"></svg><div>
<label for="gw-p"><span>\(\phi\)</span><output id="gw-po"></output></label><input type="range" id="gw-p" min="0" max="360" step="5">
<label for="gw-a"><span>\(A\)</span><output id="gw-ao"></output></label><input type="range" id="gw-a" min="0" max="0.6" step="0.02"><table><tbody><tr><th>\(x^2\) 方向的直徑（原本是 1）</th><td id="gw-x"></td></tr><tr><th>\(x^3\) 方向的直徑（原本是 1）</th><td id="gw-y"></td></tr></tbody></table></div></div>

<h3 id="gr-waves-2">觀測</h3>
<div class="ex" id="gr-ex-ligo" data-toc="例 {#}　直接測得重力波" data-sym="\(t\) 為時間座標"><p><b>例 {#}（直接測得重力波）</b>　雷射干涉儀 LIGO 有兩條互相垂直、長 \(4\ \mathrm{km}\) 的臂。<a href="#gr-def-strain">應變</a>為 \(h\) 的重力波垂直穿過干涉儀，且兩臂沿 \(x^2,x^3\) 方向時，兩臂的長度差是 \(h\times4\ \mathrm{km}\)。</p><ul>
<li>2015 年的重力波 GW150914 來自兩個黑洞的合併，應變最大是 \(1.0\times10^{-21}\)［<a href="#gr-ref-15">15</a>］，長度差是 \(4\times10^{-18}\ \mathrm m\)，約為質子半徑的兩百分之一。</li>
<li>由<a href="#gr-def-wave">{##}</a>，\(F,H\) 是 \(ct-x^1\) 的函數，所以重力波以光速前進。2017 年，兩顆中子星合併產生的重力波 GW170817 與伽瑪射線先後到達地球，只相差 \(1.74\pm0.05\) 秒。由此得到重力波速率與光速的差，介於光速的 \(-3\times10^{-15}\) 倍與 \(7\times10^{-16}\) 倍之間［<a href="#gr-ref-16">16</a>］。</li></ul></div>
<div class="ex" id="gr-ex-pulsar" data-toc="例 {#}　雙脈衝星的軌道縮小" data-sym="\(m_1,m_2\) 為兩星的質量；\(P\) 為軌道週期；\(e\) 為離心率；\(t\) 為時間"><p><b>例 {#}（互繞的中子星因重力波而靠近）</b>　兩顆星互繞時放出重力波，軌道因此失去能量而縮小，週期變短。設兩星的質量為 \(m_1,m_2\)，軌道週期為 \(P\)，離心率為 \(e\)，週期的變化率在最低階是［<a href="#gr-ref-17">17</a>］ \[ \frac{dP}{dt}=-\frac{192\pi}{5c^5}\left(\frac{2\pi G}P\right)^{5/3}\frac{1+\frac{73}{24}e^2+\frac{37}{96}e^4}{(1-e^2)^{7/2}}\,\frac{m_1m_2}{(m_1+m_2)^{1/3}} \] 脈衝星 PSR B1913+16 與另一顆中子星互繞，\(m_1,m_2\) 是太陽質量的 \(1.438\) 倍與 \(1.390\) 倍，\(P=27907\) 秒，\(e=0.617\)。算出 \(\frac{dP}{dt}=-2.40\times10^{-12}\)，也就是週期每年縮短 \(76\ \text{μs}\)。扣除銀河系內相對加速度的影響後，觀測值是理論值的 \(0.9983\pm0.0016\) 倍［<a href="#gr-ref-17">17</a>］。</p></div></section>

<section class="part" id="gr-part-5"><h2>第五篇　時空的整體性質</h2></section>

<section id="gr-singular"><h2>{#}　奇異點定理</h2>

<h3 id="gr-singular-1">能量條件</h3>
<div class="def" id="gr-def-energy" data-toc="定義 {#}　能量條件"><p><b>定義 {#}（能量條件）</b>　設 \((M,g)\) 為<a href="#gr-def-spacetime" data-dep="+">時空</a>，\(T\) 為<a href="#gr-def-field-eq" data-dep="~">能量動量張量</a>。令 \(\mathrm{tr}\,T\) 為 \(T\) 對 \(g\) 的<a href="#dg-def-trace" data-dep="=→強能量條件">跡</a>。</p><ol><li>對所有 \(p\in M\) 與<a href="#dg-causal" data-dep="~→類光能量條件">類光</a>的 \({\mathbf k}\in T_pM\)，\(T_p({\mathbf k},{\mathbf k})\ge0\) 時，稱 \(T\) 滿足<b>類光能量條件</b>（null energy condition）。</li><li>對所有 \(p\in M\) 與<a href="#dg-causal" data-dep="~→強能量條件">類時</a>的 \({\mathbf v}\in T_pM\)，\(T_p({\mathbf v},{\mathbf v})\ge\frac12\,\mathrm{tr}\,T(p)\,g_p({\mathbf v},{\mathbf v})\) 時，稱 \(T\) 滿足<b>強能量條件</b>（strong energy condition）。</li></ol></div>
<div class="thm" id="gr-prop-energy" data-toc="命題 {#}　能量條件與收斂條件"><p><b>命題 {#}（能量條件與收斂條件）</b>　設 \((M,g)\) 滿足以 \(T\) 為能量動量張量、以 \(\Lambda\) 為宇宙學常數的<a href="#gr-def-field-eq">場方程式</a>。場方程式可以改寫成 \[ \mathrm{Ric}=\frac{8\pi G}{c^4}\left(T-\tfrac12\,(\mathrm{tr}\,T)\,g\right)+\Lambda\,g \]</p><ol><li>\(g\) 滿足<a href="#dg-def-convergence">類光收斂條件</a>的充分必要條件是 \(T\) 滿足<a href="#gr-def-energy">類光能量條件</a>，與 \(\Lambda\) 無關。</li><li>\(\Lambda\le0\) 且 \(T\) 滿足<a href="#gr-def-energy">強能量條件</a>時，\(g\) 滿足<a href="#dg-def-convergence">類時收斂條件</a>。</li><li>物質是密度 \(\rho\)、壓力 \(P\) 的<a href="#gr-def-dust">理想流體</a>時，類光能量條件是 \(\rho c^2+P\ge0\)，強能量條件是 \(\rho c^2+P\ge0\) 且 \(\rho c^2+3P\ge0\)。</li></ol></div>

<h3 id="gr-singular-2">黑洞與大霹靂的奇異點</h3>
<div class="ex" id="gr-ex-trapped" data-toc="例 {#}　黑洞內部的球面是陷俘曲面" data-sym="\(\Theta_{{\mathbf k}_+}\) 為 \({\mathbf k}_+\) 的膨脹率；\(\Theta_{{\mathbf k}_-}\) 為 \({\mathbf k}_-\) 的膨脹率"><p><b>例 {#}（黑洞內部的球面是陷俘曲面）</b>　設 \(r_s\) 為<a href="#gr-def-extension">延伸史瓦西時空</a>的史瓦西半徑，\(N\) 為 \(w,r\) 是常數的球面。與 \(N\) 正交的未來指向類光向量場是下列兩者的正數倍： \[ {\mathbf k}_+=\frac{\boldsymbol\partial}{\boldsymbol\partial w}+\frac12\left(1-\frac{r_s}r\right)\frac{\boldsymbol\partial}{\boldsymbol\partial r},\qquad{\mathbf k}_-=-\frac{\boldsymbol\partial}{\boldsymbol\partial r} \] <a href="#dg-def-expansion">膨脹率</a>是 \[ \Theta_{{\mathbf k}_+}=\frac1r\left(1-\frac{r_s}r\right),\qquad\Theta_{{\mathbf k}_-}=-\frac2r \] \(r&lt;r_s\) 時兩者都是負的，所以 \(N\) 是<a href="#dg-def-trapped">陷俘曲面</a>。</p><p><a href="#gr-ex-inside">{##}</a> 的質點在有限的固有時間內到達<a href="#gr-def-horizon">奇異點</a>，這是由球對稱的度規直接算出的。實際的星體塌縮時不會完全球對稱。\(N\) 是緊緻的，所以度規與它的一階偏導數改變得夠少時，兩個膨脹率仍然處處為負，\(N\) 仍是陷俘曲面。只要時空有非緊緻的<a href="#dg-def-cauchy">柯西曲面</a>，物質滿足<a href="#gr-def-energy">類光能量條件</a>，由<a href="#dg-thm-penrose">潘洛斯奇異點定理</a>，仍然有類光測地線在有限的參數內終止。</p></div>
<div class="ex" id="gr-ex-bigbang" data-toc="例 {#}　由膨脹率估計宇宙年齡的上限" data-sym="\(\mathrm{Ric}\) 為 \(g\) 的里奇曲率；\(z\) 為紅移；\(C\) 為柯西曲面 \(t=t_1\) 的膨脹率"><p><b>例 {#}（由膨脹率估計宇宙年齡的上限）</b>　設 \((M,g)\) 為尺度因子為 \(a\) 的<a href="#gr-def-flrw">平坦的弗里德曼時空</a>，物質是密度 \(\rho\) 的<a href="#gr-def-dust">塵埃</a>，\(\Lambda>0\)。對 \(g({\mathbf v},{\mathbf v})=-1\) 的類時向量 \({\mathbf v}\)，由<a href="#gr-prop-energy">{##}</a>， \[ \mathrm{Ric}({\mathbf v},{\mathbf v})\ge\frac{4\pi G\rho}{c^2}-\Lambda \] \({\mathbf v}\) 與共動觀察者的世界線相切時等號成立。取<a href="#gr-ex-age">{##}</a> 的 \(H_0,\Omega_m\)，右邊在<a href="#gr-def-redshift">紅移</a> \(z\ge0.64\) 的時期是正的。</p><p>設 \(t_1\) 是 \(z=0.64\) 的時刻，並只考慮上式右邊為正的時期。柯西曲面 \(t=t_1\) 的未來指向單位法向量是 \(\frac{\boldsymbol\partial}{\boldsymbol\partial x^0}\)，<a href="#dg-def-expansion">膨脹率</a>是 \(C=\frac{3a'(t_1)}{c\,a(t_1)}\)。由<a href="#dg-thm-hawking">霍金奇異點定理</a>，共動觀察者的世界線往過去的長度不超過 \(\frac3C\)，所以固有時間不超過 \[ \frac{a(t_1)}{a'(t_1)}=101\ \text{億年} \] 直接由<a href="#gr-ex-age">{##}</a> 的解算出的是 \(76\) 億年，符合這個上限。</p><p>霍金奇異點定理沒有假設宇宙均勻，只要求收斂條件成立，以及膨脹率在整個柯西曲面上有正的下界。所以<a href="#gr-def-hubble">大霹靂</a>處的測地線不完備，並非由均勻的假設造成。若極早期的物質不滿足<a href="#gr-def-energy">強能量條件</a>，定理就不適用於那個時期。</p></div></section>

<section id="gr-initial"><h2>{#}　初始值問題</h2>

<h3 id="gr-initial-1">初始資料</h3>
<div class="thm" id="gr-prop-constraint" data-toc="命題 {#}　場方程式對初始時刻的限制"><p><b>命題 {#}（場方程式對初始時刻的限制）</b>　設 \((M,g)\) 為<a href="#gr-def-spacetime">時空</a>，\(g\) 滿足能量動量張量為 \(T\)、宇宙學常數為 \(\Lambda\) 的<a href="#gr-def-field-eq">場方程式</a>。設 \(N,h,{\mathbf n},K\) 如<a href="#dg-def-second">{##}</a>，\(h\) 是<a href="#dg-def-lorentz">黎曼度規</a>，\({\mathbf n}\) 是<a href="#dg-def-future">未來指向</a>的，則對所有 \(p\in N\) 與 \({\mathbf v}\in T_pN\)， \[ \begin{gathered}\bigl(S_h-|K|^2+(\mathrm{tr}K)^2\bigr)(p)=\frac{16\pi G}{c^4}\,T_p({\mathbf n}_p,{\mathbf n}_p)+2\Lambda\\ (\mathrm{div}K)_p({\mathbf v})-d(\mathrm{tr}K)_p({\mathbf v})=\frac{8\pi G}{c^4}\,T_p({\mathbf n}_p,{\mathbf v})\end{gathered} \] 這由<a href="#dg-thm-gauss">高斯-科達齊方程式</a>得到。\(T_p({\mathbf n}_p,{\mathbf n}_p)\) 是切向量與 \({\mathbf n}_p\) 同向的觀察者測得的<a href="#gr-def-T">能量密度</a>。</p></div>
<div class="thm" id="gr-thm-determined" data-toc="定理 {#}　初始資料決定真空中的時空"><p><b>定理 {#}（初始資料決定真空中的時空）</b>　</p><ol><li>設 \(N,h,K\) 如<a href="#gr-prop-constraint">{##}</a>，\(T=0\)、\(\Lambda=0\)。由<a href="#gr-prop-constraint">{##}</a>，\((N,h,K)\) 在 \(N\) 連通時是<a href="#dg-def-initial">初始資料</a>。\(h\) 是初始時刻的空間度規，\(K\) 描述空間度規在初始時刻隨時間的變化。</li><li>反過來，任意給定 \(3\) 維的初始資料，由<a href="#dg-thm-development">{##}</a>，它的<a href="#dg-def-initial">最大發展</a>存在，而且在<a href="#dg-def-isometry">等距</a>之下唯一。這個最大發展是<a href="#gr-def-spacetime">時空</a>，滿足 \(T=0\)、\(\Lambda=0\) 的<a href="#gr-def-field-eq">場方程式</a>。</li></ol></div>

<h3 id="gr-initial-2">初始資料的例子</h3>
<div class="ex" id="gr-ex-initial-flrw" data-toc="例 {#}　宇宙膨脹的初始條件" data-sym="\(t_0\) 為初始時刻；\(h\) 為 \(g\) 在 \(N\) 上的限制；\(K\) 為 \(N\) 的第二基本形式；\(S_h\) 為 \(h\) 的純量曲率；\({\mathbf n}\) 為 \(N\) 的未來指向單位法向量場；\(T\) 為能量動量張量"><p><b>例 {#}（宇宙膨脹的初始條件）</b>　設 \(g\) 為尺度因子為 \(a\) 的<a href="#gr-def-flrw">平坦的弗里德曼時空</a>的度規，物質是密度為 \(\rho\) 的<a href="#gr-def-dust">塵埃</a>，<a href="#gr-def-velocity">四維速度</a>是 \(\frac{\boldsymbol\partial}{\boldsymbol\partial t}\)，\(\Lambda\) 為宇宙學常數。令 \(N\) 為 \(t=t_0\) 的子流形，則在座標 \((x^1,x^2,x^3)\) 下， \[ (h_{ij})=\begin{pmatrix}a(t_0)^2&0&0\\0&a(t_0)^2&0\\0&0&a(t_0)^2\end{pmatrix},\qquad K=\frac{a'(t_0)}{c\,a(t_0)}\,h \] 所以 \(S_h=0\)、\(\mathrm{tr}K=\frac{3a'(t_0)}{c\,a(t_0)}\)、\(|K|^2=\frac{3a'(t_0)^2}{c^2a(t_0)^2}\)，而 \(T({\mathbf n},{\mathbf n})=\rho c^2\)。<a href="#gr-prop-constraint">{##}</a>的第一式成為 \[ \left(\frac{a'(t_0)}{a(t_0)}\right)^2=\frac{8\pi G}3\rho(t_0)+\frac{\Lambda c^2}3 \] 第二式的兩邊都是零。上式是<a href="#gr-thm-friedmann">弗里德曼方程式</a>的第一式，它限制 \(a'(t_0)\)、\(a(t_0)\) 與 \(\rho(t_0)\)。弗里德曼方程式的第二式含有 \(a''\)，它決定 \(a\) 之後的變化。</p></div>
<div class="ex" id="gr-ex-initial-schwarzschild" data-toc="例 {#}　史瓦西時空的初始資料" data-sym="\(h\) 為度規在 \(N\) 上的限制；\(K\) 為 \(N\) 的第二基本形式；\((\theta,\varphi)\) 為球座標"><p><b>例 {#}（史瓦西時空的初始資料）</b>　設 \(r_s\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的史瓦西半徑，\(N\) 為 \(t=0\) 的子流形。度規的分量與 \(t\) 無關，而且 \(g_{01}=g_{02}=g_{03}=0\)，所以 \(K=0\)。令 \(\sigma>\frac{r_s}4\) 滿足 \[ r=\sigma\left(1+\frac{r_s}{4\sigma}\right)^2 \] 把 \((\sigma,\theta,\varphi)\) 當成 \(\mathbb R^3\) 的球座標，並換成直角座標 \((y^1,y^2,y^3)\)，則 \[ (h_{ij})=\begin{pmatrix}\psi^4&0&0\\0&\psi^4&0\\0&0&\psi^4\end{pmatrix},\qquad\psi=1+\frac{r_s}{4\sigma} \] 由<a href="#dg-prop-conformal">{##}</a>，\(K=0\) 時<a href="#dg-def-initial">初始資料</a>的條件是 \(\sum_{i=1}^3\frac{\partial^2\psi}{(\partial y^i)^2}=0\)，而 \(\frac1\sigma\) 滿足這個方程式。</p></div>
<div class="ex" id="gr-ex-two-holes" data-toc="例 {#}　兩個瞬間靜止的黑洞" data-sym="\({\mathbf y}\in N\)；\(m\) 為整體的質量；\(m_1\) 為第一個黑洞的質量；\(m_2\) 為第二個黑洞的質量；\(h\) 為 \(N\) 上的度規；\(\beta_1,\beta_2\) 為正的常數，單位是長度"><p><b>例 {#}（兩個瞬間靜止的黑洞）</b>　設 \({\mathbf q}_1,{\mathbf q}_2\in\mathbb R^3\) 的距離是 \(\ell>0\)，\(\beta_1,\beta_2>0\)。在 \(N=\mathbb R^3\setminus\{{\mathbf q}_1,{\mathbf q}_2\}\) 上令 \(K=0\)，並令 \[ (h_{ij})=\begin{pmatrix}\psi^4&0&0\\0&\psi^4&0\\0&0&\psi^4\end{pmatrix},\qquad\psi({\mathbf y})=1+\frac{\beta_1}{\|{\mathbf y}-{\mathbf q}_1\|}+\frac{\beta_2}{\|{\mathbf y}-{\mathbf q}_2\|} \] 由<a href="#dg-prop-conformal">{##}</a>，\((N,h,K)\) 是<a href="#dg-def-initial">初始資料</a>。\(\ell\) 夠大時，它描述兩個在初始時刻靜止的黑洞。</p><p>與<a href="#gr-ex-initial-schwarzschild">{##}</a>的 \(\psi\) 比較，可以讀出質量［<a href="#gr-ref-29">29</a>，App. A］。</p><ul><li>離兩點都很遠時，\(\psi\approx1+\frac{\beta_1+\beta_2}{\|{\mathbf y}\|}\)，與質量為 \(m=\frac{2c^2}G(\beta_1+\beta_2)\) 的史瓦西時空趨於相同。</li><li>靠近 \({\mathbf q}_1\) 時，令 \({\mathbf y}-{\mathbf q}_1=\frac{\beta_1^2}{\|{\mathbf z}\|^2}{\mathbf z}\)，則 \({\mathbf y}\to{\mathbf q}_1\) 對應 \(\|{\mathbf z}\|\to\infty\)，\(h\) 趨近質量為 \(m_1=\frac{2c^2}G\beta_1\left(1+\frac{\beta_2}\ell\right)\) 的史瓦西時空。同理，第二個黑洞的質量是 \(m_2=\frac{2c^2}G\beta_2\left(1+\frac{\beta_1}\ell\right)\)。</li></ul><p>所以 \[ (m-m_1-m_2)\,c^2=-\frac{4c^4\beta_1\beta_2}{G\ell}\approx-\frac{Gm_1m_2}\ell \] 近似在 \(\beta_1,\beta_2\) 遠小於 \(\ell\) 時成立，右邊是牛頓力學中兩個質點的重力位能。整體的質量比兩個黑洞的質量和小。例如兩個黑洞都是 \(30\) 倍太陽質量，\(\ell=1000\ \mathrm{km}\) 時，由左邊的等式算出的差是 \(1.27\) 倍太陽質量，由牛頓力學的位能算出的是 \(1.33\) 倍太陽質量。</p></div></section>

<section id="gr-godel"><h2>{#}　哥德爾時空</h2>

<h3 id="gr-godel-1">旋轉的宇宙</h3>
<div class="def" id="gr-def-godel" data-toc="定義 {#}　哥德爾時空" data-sym="\((x^0,x^1,x^2,x^3)\) 為標準座標"><p><b>定義 {#}（哥德爾時空）</b>　設 \(A>0\)，單位為長度。<b>哥德爾時空</b>（Gödel spacetime）定義為 \(\mathbb R^4\)，並帶有下列<span data-dep="~">度規</span> \(g\)，<span data-dep="~">時間定向</span>由 \(\frac{\boldsymbol\partial}{\boldsymbol\partial x^0}\) 給出：在座標 \((x^0,r,\varphi,x^3)\) 下，其中 \((r,\varphi)\) 是平面的極座標，四個座標都沒有單位，分量矩陣是 \[ (g_{\mu\nu})=4A^2\begin{pmatrix}-1&0&-\sqrt2\sinh^2r&0\\0&1&0&0\\-\sqrt2\sinh^2r&0&\sinh^2r-\sinh^4r&0\\0&0&0&1\end{pmatrix} \]</p></div>
<div class="thm" id="gr-thm-godel" data-toc="定理 {#}　哥德爾時空是場方程式的解"><p><b>定理 {#}（哥德爾時空是場方程式的解）</b>　設 \(A,g\) 如<a href="#gr-def-godel">{##}</a>。\(g\) 滿足<a href="#gr-def-field-eq">場方程式</a>，其中物質是<a href="#gr-def-velocity">四維速度</a>為 \(\frac c{2A}\frac{\boldsymbol\partial}{\boldsymbol\partial x^0}\) 的<a href="#gr-def-dust">塵埃</a>，密度 \(\rho\) 與宇宙學常數 \(\Lambda\) 是［<a href="#gr-ref-19">19</a>］ \[ \rho=\frac{c^2}{8\pi GA^2},\qquad\Lambda=-\frac1{2A^2} \]</p></div>

<h3 id="gr-godel-2">封閉的類時曲線</h3>
<div class="ex" id="gr-ex-ctc" data-toc="例 {#}　回到過去的世界線" data-sym="\(R\) 為圓的 \(r\) 座標"><p><b>例 {#}（回到過去的世界線）</b>　設 \(A,g\) 如<a href="#gr-def-godel">{##}</a>，\(R>0\)，\(\gamma:[0,2\pi]\to\mathbb R^4\) 為 \(r=R\)、\(\varphi=\lambda\)，\(x^0\) 與 \(x^3\) 為常數的圓，\(\lambda\) 為參數。則 \[ g(\boldsymbol\gamma',\boldsymbol\gamma')=4A^2(\sinh^2R-\sinh^4R) \] \(R>\ln(1+\sqrt2)\approx0.881\) 時它是負的，所以 \(\gamma\) 是<a href="#dg-causal">封閉類時曲線</a>。沿 \(\gamma\) 運動的人，手錶一直往前走，繞一圈後卻回到出發的那個事件。這時 \(\gamma\) 不是<a href="#dg-geodesic">測地線</a>，所以固有加速度不為零，必須有<a href="#gr-def-momentum">力</a>推動。圖是 \(r=R\) 處 \(\frac{\boldsymbol\partial}{\boldsymbol\partial\varphi}\)（向右）與 \(\frac{\boldsymbol\partial}{\boldsymbol\partial x^0}\)（向上）張成的平面，兩個方向的單位長度分別取為 \(\frac1{\sinh R}\frac{\boldsymbol\partial}{\boldsymbol\partial\varphi}\) 與 \(\frac{\boldsymbol\partial}{\boldsymbol\partial x^0}\)，著色的區域是<a href="#dg-def-future">未來指向</a>的類時向量。\(R\) 增加時它向右傾倒，超過 \(0.881\) 後包含 \(\gamma\) 的切向量（箭頭）。</p>
<div class="fig"><svg id="go-svg" role="img" aria-label="哥德爾時空的光錐隨半徑傾倒"></svg><div>
<label for="go-r"><span>\(R\)</span><output id="go-o"></output></label><input type="range" id="go-r" min="0.05" max="1.5" step="0.01"><table><tbody><tr><th>\(g(\boldsymbol\gamma',\boldsymbol\gamma')/4A^2\)</th><td id="go-g"></td></tr><tr><th>\(\gamma\) 的類型</th><td id="go-k"></td></tr></tbody></table></div></div>
<p>實際的宇宙不是哥德爾時空。哥德爾時空的 \(\Lambda\) 是負的，<a href="#gr-ex-age">{##}</a> 由觀測得到的 \(\Lambda\) 是正的。在哥德爾時空中，隨塵埃運動的觀察者之間也沒有<a href="#gr-def-redshift">紅移</a>，而遠方星系有紅移。<a href="#gr-axiom-1">{##}</a> 至 <a href="#gr-axiom-4">{#}</a> 本身沒有排除封閉類時曲線。</p></div>
<div class="ex" id="gr-ex-godel-cauchy" data-toc="例 {#}　沒有柯西曲面的時空"><p><b>例 {#}（沒有柯西曲面的時空）</b>　<a href="#gr-def-godel">哥德爾時空</a>中有<a href="#gr-ex-ctc">封閉類時曲線</a>。讓參數跑遍 \(\mathbb R\)，沿這條曲線重複繞行，得到一條<a href="#dg-def-cauchy">不可延伸</a>的類時曲線。它與任何子流形相交的次數是零次或無限多次，所以哥德爾時空沒有<a href="#dg-def-cauchy">柯西曲面</a>，無法由柯西曲面上的度規與第二基本形式決定。</p></div></section>

<section id="gr-refs"><h2>參考文獻</h2><ol>
<li id="gr-ref-1">S. M. Carroll, <i>Lecture Notes on General Relativity</i>, 1997, <a href="https://arxiv.org/abs/gr-qc/9712019">arXiv:gr-qc/9712019</a>。</li>
<li id="gr-ref-2">J. Bailey et al., <i>Measurements of relativistic time dilatation for positive and negative muons in a circular orbit</i>, Nature 268, 301–305 (1977), <a href="https://doi.org/10.1038/268301a0">doi:10.1038/268301a0</a>。</li>
<li id="gr-ref-3">C. W. Chou, D. B. Hume, T. Rosenband, D. J. Wineland, <i>Optical Clocks and Relativity</i>, Science 329, 1630–1633 (2010), <a href="https://tf.nist.gov/general/pdf/2447.pdf">PDF</a>。</li>
<li id="gr-ref-4">N. Ashby, <i>Relativity in the Global Positioning System</i>, Living Reviews in Relativity 6, 1 (2003), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5253894/">PMC5253894</a>。</li>
<li id="gr-ref-5">C. M. Will, <i>The 1919 measurement of the deflection of light</i>, 2014, <a href="https://arxiv.org/abs/1409.7812">arXiv:1409.7812</a>。</li>
<li id="gr-ref-6">GRAVITY Collaboration, <i>Detection of the Schwarzschild precession in the orbit of the star S2 near the Galactic centre massive black hole</i>, 2020, <a href="https://arxiv.org/abs/2004.07187">arXiv:2004.07187</a>。</li>
<li id="gr-ref-7">G. Gilmore, G. Tausch-Pebody, <i>The 1919 eclipse results that verified General Relativity and their later detractors: a story re-told</i>, 2020, <a href="https://arxiv.org/abs/2010.13744">arXiv:2010.13744</a>。</li>
<li id="gr-ref-8">H. Shinkai, M. Takamoto, H. Katori, <i>Transportable Optical Lattice Clocks and General Relativity</i>, 2025, <a href="https://arxiv.org/abs/2502.06104">arXiv:2502.06104</a>。</li>
<li id="gr-ref-9">ZARM, <i>The Bremen Drop Tower</i>, University of Bremen, <a href="https://www.zarm.uni-bremen.de/fileadmin/user_upload/Flyer_Fallturm_EN_digitale_Nutzung.pdf">PDF</a>。</li>
<li id="gr-ref-10">P. Touboul et al., <i>MICROSCOPE mission: final results of the test of the Equivalence Principle</i>, 2022, <a href="https://arxiv.org/abs/2209.15487">arXiv:2209.15487</a>。</li>
<li id="gr-ref-11">Event Horizon Telescope Collaboration, <i>First Sagittarius A* Event Horizon Telescope Results. I. The Shadow of the Supermassive Black Hole in the Center of the Milky Way</i>, 2022, <a href="https://arxiv.org/abs/2311.08680">arXiv:2311.08680</a>。</li>
<li id="gr-ref-12">R. M. T. White et al. (DES Collaboration), <i>The Dark Energy Survey Supernova Program: Slow supernovae show cosmological time dilation out to z ∼ 1</i>, 2024, <a href="https://arxiv.org/abs/2406.05050">arXiv:2406.05050</a>。</li>
<li id="gr-ref-13">Planck Collaboration, <i>Planck 2018 results. VI. Cosmological parameters</i>, 2018, <a href="https://arxiv.org/abs/1807.06209">arXiv:1807.06209</a>。</li>
<li id="gr-ref-14">D. Valcin et al., <i>Inferring the Age of the Universe with Globular Clusters</i>, 2020, <a href="https://arxiv.org/abs/2007.06594">arXiv:2007.06594</a>。</li>
<li id="gr-ref-15">LIGO Scientific Collaboration, Virgo Collaboration, <i>Observation of Gravitational Waves from a Binary Black Hole Merger</i>, 2016, <a href="https://arxiv.org/abs/1602.03837">arXiv:1602.03837</a>。</li>
<li id="gr-ref-16">LIGO Scientific Collaboration, Virgo Collaboration, Fermi GBM, INTEGRAL, <i>Gravitational Waves and Gamma-Rays from a Binary Neutron Star Merger: GW170817 and GRB 170817A</i>, 2017, <a href="https://arxiv.org/abs/1710.05834">arXiv:1710.05834</a>。</li>
<li id="gr-ref-17">J. M. Weisberg, Y. Huang, <i>Relativistic Measurements from Timing the Binary Pulsar PSR B1913+16</i>, 2016, <a href="https://arxiv.org/abs/1606.02744">arXiv:1606.02744</a>。</li>
<li id="gr-ref-18">I. Ciufolini et al., <i>An improved test of the general relativistic effect of frame-dragging using the LARES and LAGEOS satellites</i>, 2019, <a href="https://arxiv.org/abs/1910.09908">arXiv:1910.09908</a>。</li>
<li id="gr-ref-19">K. Gödel, <i>An Example of a New Type of Cosmological Solutions of Einstein's Field Equations of Gravitation</i>, Reviews of Modern Physics 21, 447–450 (1949), <a href="https://doi.org/10.1103/RevModPhys.21.447">doi:10.1103/RevModPhys.21.447</a>。</li>
<li id="gr-ref-20">J. Sbierski, <i>The C<sup>0</sup>-inextendibility of the Schwarzschild spacetime and the spacelike diameter in Lorentzian Geometry</i>, 2015, <a href="https://arxiv.org/abs/1507.00601">arXiv:1507.00601</a>。</li>
<li id="gr-ref-21">M. Partanen, H. Lee, K. Oh, <i>Radiation pressure measurement using a macroscopic oscillator in an ambient environment</i>, 2020, <a href="https://arxiv.org/abs/2005.11822">arXiv:2005.11822</a>。</li>
<li id="gr-ref-22"><i>Torsional Failure Modes</i>, Missouri University of Science and Technology 課程講義, <a href="https://web.mst.edu/jthomas/classes/2210/concepts/06/elastic_torsion/failure/index.html">網頁</a>。</li>
<li id="gr-ref-23">P. S. Powers, D. L. Healey, <i>Free-Air Gradient Observations in Yucca Flat, Nye County, Nevada</i>, USGS Open-File Report 85-530, 1985, <a href="https://pubs.usgs.gov/of/1985/0530/report.pdf">PDF</a>。</li>
<li id="gr-ref-24">R. Narayan, M. Bartelmann, <i>Lectures on Gravitational Lensing</i>, 1996, <a href="https://arxiv.org/abs/astro-ph/9606001">arXiv:astro-ph/9606001</a>。</li>
<li id="gr-ref-25">C. M. O'Riordan et al., <i>Euclid: A complete Einstein ring in NGC 6505</i>, 2025, <a href="https://arxiv.org/abs/2502.06505">arXiv:2502.06505</a>。</li>
<li id="gr-ref-26">S. Carlip, <i>Black Hole Thermodynamics</i>, 2014, <a href="https://arxiv.org/abs/1410.1486">arXiv:1410.1486</a>。</li>
<li id="gr-ref-27">LIGO Scientific Collaboration, Virgo Collaboration, KAGRA Collaboration, <i>GW250114: testing Hawking's area law and the Kerr nature of black holes</i>, 2025, <a href="https://arxiv.org/abs/2509.08054">arXiv:2509.08054</a>。</li>
<li id="gr-ref-28">Fermi-LAT Collaboration, <i>Search for Gamma-Ray Emission from Local Primordial Black Holes with the Fermi Large Area Telescope</i>, 2018, <a href="https://arxiv.org/abs/1802.00100">arXiv:1802.00100</a>。</li>
<li id="gr-ref-29">Z. Andrade, R. H. Price, <i>Head-on collisions of unequal mass black holes: close-limit predictions</i>, 1996, <a href="https://arxiv.org/abs/gr-qc/9611022">arXiv:gr-qc/9611022</a>。</li>
<li id="gr-ref-30">W. Schmidt, <i>Celestial mechanics in Kerr spacetime</i>, 2002, <a href="https://arxiv.org/abs/gr-qc/0202090">arXiv:gr-qc/0202090</a>。</li>
<li id="gr-ref-31">C. G. Tsagas, <i>Electromagnetic fields in curved spacetimes</i>, 2004, <a href="https://arxiv.org/abs/gr-qc/0407080">arXiv:gr-qc/0407080</a>。</li>
<li id="gr-ref-32">D. Tong, <i>Electromagnetism</i>, Ch. 5: Electromagnetism and Relativity, lecture notes, University of Cambridge, <a href="https://www.damtp.cam.ac.uk/user/tong/em/em4.pdf">PDF</a>。</li>
<li id="gr-ref-33"><i>The CERN Large Hadron Collider: Accelerator and Experiments</i>, Ch. 3: Magnets, JINST 3, S08001 (2008), <a href="https://jinst.sissa.it/LHC/LHCmachine/ch03.pdf">PDF</a>。</li>
<li id="gr-ref-34">CERN, <i>LHC Vital Statistics</i>, <a href="https://lhc-machine-outreach.web.cern.ch/lhc-vital-statistics.htm">網頁</a>。</li>
<li id="gr-ref-35">NIST, <i>Ampere: Introduction</i>, <a href="https://www.nist.gov/si-redefinition/ampere-introduction">網頁</a>；<i>NIST Guide to the SI, Appendix A: Definitions of the SI Base Units</i>, <a href="https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-definitions-si-base-units">網頁</a>。</li>
<li id="gr-ref-36">M. Visser, <i>The Kerr spacetime: A brief introduction</i>, 2007, <a href="https://arxiv.org/abs/0706.0622">arXiv:0706.0622</a>。</li>
<li id="gr-ref-37">M. Dafermos, J. Luk, <i>The interior of dynamical vacuum black holes I: The C<sup>0</sup>-stability of the Kerr Cauchy horizon</i>, 2017, <a href="https://arxiv.org/abs/1710.01722">arXiv:1710.01722</a>。</li>
<li id="gr-ref-38">E. Poisson, W. Israel, <i>Inner-horizon instability and mass inflation in black holes</i>, Physical Review Letters 63, 1663–1666 (1989), <a href="https://doi.org/10.1103/PhysRevLett.63.1663">doi:10.1103/PhysRevLett.63.1663</a>。</li>
<li id="gr-ref-39">A. I. Harte, <i>Gravitational lensing beyond geometric optics: I. Formalism and observables</i>, 2019, <a href="https://arxiv.org/abs/1808.06203">arXiv:1808.06203</a>。</li></ol></section>
`,

  init(root) {
    const $ = (i) => root.querySelector('#' + i),
      L = (window.LAB = Object.assign({ u0: 3, u1: 1.5 }, window.LAB));
    const f = (n, d = 2) => {
        const s = Math.abs(n).toFixed(d);
        return (n < 0 && +s ? '−' : '') + s;
      },
      cl = (n) => Math.max(-4, Math.min(4, Math.round(n * 10) / 10));
    const draw = () => {
      const el = $('l0');
      if (!el) return;
      const W = el.clientWidth || 400,
        k = W / 10,
        P = (x, t) => [(x + 5) * k, (5 - t) * k],
        { u0, u1 } = L;
      const ln = (a, b, s, w) =>
        `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="var(--${s})" stroke-width="${w}"/>`;
      const tx = (p, s, c) =>
        `<text x="${p[0]}" y="${p[1]}" text-anchor="middle" style="fill:var(--${c});font-size:16px">${s}</text>`;
      const zero = !u0 && !u1,
        q = P(u1, u0),
        n = Math.hypot(u0, u1) || 1;
      let o = '';
      for (let i = -5; i <= 5; i++)
        o += ln(P(i, -5), P(i, 5), 'line', 1) + ln(P(-5, i), P(5, i), 'line', 1);
      o +=
        ln(P(-5, 0), P(5, 0), 'ink', 1) +
        ln(P(0, -5), P(0, 5), 'ink', 1) +
        ln(P(-5, -5), P(5, 5), 'sun', 5) +
        ln(P(-5, 5), P(5, -5), 'sun', 5);
      if (!zero)
        o +=
          ln(P((-8 * u0) / n, (-8 * u1) / n), P((8 * u0) / n, (8 * u1) / n), 'blue', 3) +
          ln(P(0, 0), q, 'ink', 4);
      o +=
        tx([P(0, 4.5)[0] - 16, P(0, 4.5)[1]], 'b₀', 'ink') +
        tx([P(4.6, 0)[0], P(0, 0)[1] + 20], 'b₁', 'ink') +
        tx([q[0] + (u1 < 0 ? -20 : 20), q[1] + (u0 < 0 ? 20 : -10)], 'u', 'ink');
      o += `<g class="h" style="cursor:grab;touch-action:none"><circle cx="${q[0]}" cy="${q[1]}" r="24" fill="transparent"/><circle cx="${q[0]}" cy="${q[1]}" r="9" fill="var(--red)"/></g>`;
      el.setAttribute('viewBox', `0 0 ${W} ${W}`);
      el.innerHTML = o;
      $('u0').value = u0;
      $('u1').value = u1;
      $('o0').textContent = f(u0, 1);
      $('o1').textContent = f(u1, 1);
      const s = Math.round((u1 * u1 - u0 * u0) * 100) / 100;
      $('uu').textContent = f(s);
      $('ww').textContent = f(-s);
      $('l0s').innerHTML = zero
        ? '<b>u</b> = 0，<b>u</b><sup>⊥</sup> 是整個平面。'
        : s < 0
          ? '<b>u</b> 類時，<b>u</b><sup>⊥</sup> 類空。'
          : s > 0
            ? '<b>u</b> 類空，<b>u</b><sup>⊥</sup> 在此平面內類時。'
            : '<b>u</b> 類光，<b>u</b> ∈ <b>u</b><sup>⊥</sup>。';
    };
    const el = $('l0');
    let on = false;
    this.ro?.disconnect();
    if (el) {
      el.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.h')) {
          on = true;
          el.setPointerCapture(e.pointerId);
          e.preventDefault();
        }
      });
      el.addEventListener('pointermove', (e) => {
        if (!on) return;
        const r = el.getBoundingClientRect();
        L.u1 = cl(((e.clientX - r.left) / r.width) * 10 - 5);
        L.u0 = cl(5 - ((e.clientY - r.top) / r.height) * 10);
        draw();
      });
      for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => (on = false));
      for (const i of ['u0', 'u1'])
        $(i).addEventListener('input', (e) => {
          L[i] = +e.target.value;
          draw();
        });
      this.ro = new ResizeObserver(draw);
      this.ro.observe(el);
      draw();
    }
    const pt = (p) => p[0].toFixed(1) + ',' + p[1].toFixed(1),
      svg = (c, w, d, x = '') =>
        `<path d="${d}" fill="none" stroke="var(--${c})" stroke-width="${w}" stroke-linejoin="round" ${x}/>`,
      pl = (a) => 'M' + a.map(pt).join('L');
    const dot = (p, r, c) =>
        `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="var(--${c})"/>`,
      lab = (x, y, s, a = 'middle', c = 'ink') =>
        `<text x="${x}" y="${y}" text-anchor="${a}" style="fill:var(--${c});font-size:13px">${s}</text>`;
    const fig = (id, o) => {
      $(id).setAttribute('viewBox', '0 0 360 360');
      $(id).innerHTML = o;
    };
    const slide = (id, key, init, fn) => {
      if (!$(id)) return;
      L[key] ??= init;
      const go = () => {
        $(id).value = L[key];
        fn(L[key]);
      };
      $(id).addEventListener('input', (e) => {
        L[key] = +e.target.value;
        go();
      });
      go();
    };
    slide('mu-v', 'muv', 0.8, (v) => {
      const P = (x, t) => [90 + 30 * x, 330 - 30 * t],
        q = Math.sqrt(1 - v * v),
        X = (t) => (t < 5 ? v * t : v * (10 - t));
      let o = '';
      for (let i = 0; i <= 10; i += 2)
        o += svg('line', 1, pl([P(-1, i), P(8, i)])) + lab(40, P(0, i)[1] + 4, i);
      o +=
        svg('sun', 3, pl([P(0, 0), P(8, 8)])) +
        svg('ink', 2.5, pl([P(0, 0), P(0, 10)])) +
        svg('blue', 2.5, pl([P(0, 0), P(5 * v, 5), P(0, 10)]));
      for (let i = 0; i <= 10; i++) o += dot(P(0, i), 4, 'ink');
      for (let s = 0; s <= 10 * q + 1e-9; s++) o += dot(P(X(s / q), s / q), 4, 'blue');
      o +=
        lab(P(0, 7)[0] - 14, P(0, 7)[1] + 5, '甲') +
        lab(P(2.5 * v, 7.5)[0] + 12, P(0, 7.5)[1] - 4, '乙', 'start', 'blue') +
        lab(P(7.4, 0)[0], P(0, 6.6)[1] + 4, '光');
      fig('mu-svg', o);
      $('mu-ov').textContent = v.toFixed(2) + ' c';
      $('mu-1').textContent = '10 年';
      $('mu-t').textContent = (10 * q).toFixed(2) + ' 年';
    });
    slide('ck-h', 'ckh', 20200, (h) => {
      const P = (x, y) => [48 + (x / 36000) * 296, 210 - y * 3],
        c = (k) =>
          pl(
            Array.from({ length: 181 }, (_, i) => {
              const H = i * 200;
              return P(H, earthClock(H * 1e3)[k]);
            }),
          ),
        e = earthClock(h * 1e3);
      let o = '';
      for (let y = -40; y <= 60; y += 20)
        o +=
          svg(y ? 'line' : 'ink', 1, pl([P(0, y), P(36000, y)])) +
          lab(42, P(0, y)[1] + 4, (y < 0 ? '−' : '') + Math.abs(y), 'end');
      for (let x = 0; x <= 36000; x += 12000) o += lab(P(x, 0)[0] - (x > 35000 ? 8 : 0), 350, x);
      o +=
        svg('soft', 2, c('still')) +
        svg('blue', 3, c('orbit')) +
        dot(P(h, e.still), 5, 'soft') +
        dot(P(h, e.orbit), 6, 'blue');
      const g = (n) => (n < 0 ? '−' : '+') + Math.abs(n).toFixed(1) + ' μs';
      fig('ck-svg', o);
      $('ck-o').textContent = h + ' km';
      $('ck-s').textContent = g(e.still);
      $('ck-c').textContent = g(e.orbit);
    });
    slide('pr-k', 'prk', 0.04, (k) => {
      const d = precession(k),
        m = 165 / Math.max(...d.path.map(([, u]) => 1 / u)),
        P = ([f, u]) => [180 + (m / u) * Math.cos(f), 180 - (m / u) * Math.sin(f)];
      fig(
        'pr-svg',
        svg('blue', 1.8, pl(d.path.filter((_, i) => i % 4 < 1).map(P))) +
          d.peri
            .slice(0, -1)
            .map((f) => dot(P([f, 1.5]), 4.5, 'red'))
            .join('') +
          dot([180, 180], 6, 'ink'),
      );
      $('pr-o').textContent = k.toFixed(3);
      $('pr-n').textContent = ((d.shift / Math.PI) * 180).toFixed(1) + '°';
      $('pr-a').textContent = (540 * k).toFixed(1) + '°';
    });
    const bend = (b) => {
      const d = deflection(b),
        P = (x, y) => [180 + 13 * x, 200 - 13 * y],
        a = d.path.filter(([, u]) => u > 0.02).map(([f, u]) => P(Math.cos(f) / u, Math.sin(f) / u));
      fig(
        'li-svg',
        svg('soft', 1.5, pl([P(14, b), P(-14, b)]), 'stroke-dasharray="5 5"') +
          svg('sun', 3.5, pl(a)) +
          dot(P(0, 0), 13, 'ink'),
      );
      $('li-o').textContent = b.toFixed(1);
      $('li-n').textContent = ((d.angle / Math.PI) * 180).toFixed(1) + '°';
      $('li-a').textContent = (360 / Math.PI / b).toFixed(1) + '°';
    };
    // 三維光線：平面上的軌跡繞 x 軸旋轉成 16 條；由遠到近依序畫，越近的線越粗
    L.lib ??= 5;
    L.yaw ??= -35;
    L.pit ??= 20;
    const beam = () => {
      const a = (L.yaw * Math.PI) / 180,
        q = (L.pit * Math.PI) / 180,
        ca = Math.cos(a),
        sa = Math.sin(a),
        cq = Math.cos(q),
        sq = Math.sin(q),
        k = 11.2,
        N = 16,
        XM = 14;
      const P = (x, y, z) => {
        const X = ca * x - sa * y,
          Y = sa * x + ca * y;
        return [180 + k * X, 180 - k * (sq * Y + cq * z), sq * z - cq * Y];
      };
      const it = [[0, `<circle cx="180" cy="180" r="${k}" fill="url(#l3-g)"/>`]];
      const line = (A, B, c, w, o) => {
        const d = (A[2] + B[2]) / 2,
          t = Math.max(0, Math.min(1, (d + 14) / 28));
        it.push([
          d,
          `<path d="${pl([A, B])}" stroke="color-mix(in srgb,var(--${c}) ${(100 * o * (0.4 + 0.6 * t)).toFixed(0)}%,var(--bg))" stroke-width="${(w * (0.6 + 0.8 * t)).toFixed(2)}" stroke-linecap="round"/>`,
        ]);
      };
      const ray = deflection(L.lib)
          .path.filter(([, u]) => u > 1 / 24)
          .map(([f, u]) => [Math.cos(f) / u, Math.sin(f) / u])
          .filter((v) => Math.abs(v[0]) <= XM && Math.abs(v[1]) <= XM),
        seg = [ray[0]];
      for (const v of ray)
        if (Math.hypot(v[0] - seg.at(-1)[0], v[1] - seg.at(-1)[1]) > 0.35) seg.push(v);
      line(P(XM, 0, 0), P(1, 0, 0), 'line', 1.5, 1);
      line(P(-1, 0, 0), P(-XM, 0, 0), 'line', 1.5, 1);
      for (let n = 0; n < N; n++) {
        const g = (2 * Math.PI * n) / N,
          c = Math.cos(g),
          d = Math.sin(g),
          T = ([x, y]) => P(x, y * c, y * d);
        for (let i = 1; i < seg.length; i++) line(T(seg[i - 1]), T(seg[i]), 'sun', 2.6, 1);
        for (let x = 0; x > -XM; x -= 0.9)
          line(T([x, L.lib]), T([x - 0.45, L.lib]), 'soft', 1, 0.8);
      }
      for (let n = 0; n < 64; n++) {
        const A = (g) => P(XM, L.lib * Math.cos(g), L.lib * Math.sin(g));
        line(A((n * Math.PI) / 32), A(((n + 1) * Math.PI) / 32), 'ink', 1.5, 1);
      }
      fig(
        'l3-svg',
        '<defs><radialGradient id="l3-g" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="var(--soft)"/><stop offset="1" stop-color="var(--ink)"/></radialGradient></defs>' +
          it
            .sort((x, y) => x[0] - y[0])
            .map((x) => x[1])
            .join(''),
      );
      $('l3-b').value = $('li-b').value = L.lib;
      $('l3-bo').textContent = L.lib.toFixed(1);
      $('l3-y').value = L.yaw;
      $('l3-yo').textContent = (L.yaw < 0 ? '−' : '') + Math.abs(L.yaw) + '°';
      $('l3-p').value = L.pit;
      $('l3-po').textContent = (L.pit < 0 ? '−' : '') + Math.abs(L.pit) + '°';
    };
    if ($('l3-svg')) {
      const both = () => {
        bend(L.lib);
        beam();
      };
      for (const [i, key, f] of [
        ['li-b', 'lib', both],
        ['l3-b', 'lib', both],
        ['l3-y', 'yaw', beam],
        ['l3-p', 'pit', beam],
      ])
        $(i).addEventListener('input', (e) => {
          L[key] = +e.target.value;
          f();
        });
      const sv = $('l3-svg');
      let from = null;
      sv.addEventListener('pointerdown', (e) => {
        from = [e.clientX, e.clientY, L.yaw, L.pit];
        sv.setPointerCapture(e.pointerId);
      });
      sv.addEventListener('pointermove', (e) => {
        if (!from) return;
        const w = Math.round(from[2] + (e.clientX - from[0]) * 0.5);
        L.yaw = ((((w + 180) % 360) + 360) % 360) - 180;
        if (e.pointerType === 'mouse')
          L.pit = Math.max(-90, Math.min(90, Math.round(from[3] + (e.clientY - from[1]) * 0.4)));
        beam();
      });
      for (const n of ['pointerup', 'pointercancel']) sv.addEventListener(n, () => (from = null));
      both();
    }
    // 點狀透鏡：光源圓盤邊界上的每一點映到同側與另一側的像；兩條邊界以 evenodd 填色，對齊時成為環
    slide('le-b', 'leb', 0.5, (b) => {
      const P = (x, y) => [180 + 85 * x, 180 - 85 * y],
        E = Array.from({ length: 361 }, (_, i) => [
          b + 0.2 * Math.cos((i * Math.PI) / 180 + 0.001),
          0.2 * Math.sin((i * Math.PI) / 180 + 0.001),
        ]),
        M = (s) =>
          pl(
            E.map(([x, y]) => {
              const r = Math.hypot(x, y),
                t = (r + s * Math.sqrt(r * r + 4)) / 2 / r;
              return P(x * t, y * t);
            }),
          ) + 'Z',
        q = Math.sqrt(b * b + 4);
      fig(
        'le-svg',
        svg('line', 1, 'M10 180H350M180 10V350') +
          `<path d="${M(1)}${M(-1)}" fill="var(--blue)" fill-rule="evenodd"/>` +
          svg('ink', 1.5, pl(E.map((p) => P(...p))), 'stroke-dasharray="4 4"') +
          dot([180, 180], 5, 'ink'),
      );
      $('le-o').textContent = b.toFixed(2);
      $('le-p').textContent = f((b + q) / 2);
      $('le-n').textContent = f((b - q) / 2);
    });
    slide('in-r', 'inr', 1.5, (x) => {
      const q = 1.25838e10 / 299792458,
        T = (y) => ((q * 2) / 3) * (10 ** 1.5 - y ** 1.5),
        F = (y) =>
          (2 / 3) * y ** 1.5 + 2 * Math.sqrt(y) + Math.log((Math.sqrt(y) - 1) / (Math.sqrt(y) + 1)),
        C = (y) => q * (F(10) - F(y)),
        P = (y, t) => [55 + (y - 1) * 32, 325 - t * 0.2];
      let o = '';
      for (let t = 0; t <= 1500; t += 300)
        o += svg('line', 1, pl([P(1, t), P(10, t)])) + lab(48, P(1, t)[1] + 4, t, 'end');
      for (const y of [1, 4, 7, 10]) o += lab(P(y, 0)[0], 345, y);
      const c = (f) =>
        pl(
          Array.from({ length: 400 }, (_, i) => 1 + 9 * ((i + 1) / 400) ** 3)
            .filter((y) => f(y) < 1550)
            .map((y) => P(y, f(y))),
        );
      o +=
        svg('soft', 1.5, pl([P(1, 0), P(1, 1550)]), 'stroke-dasharray="5 5"') +
        svg('red', 2.5, c(C)) +
        svg('blue', 2.5, c(T)) +
        (C(x) < 1550 ? dot(P(x, C(x)), 5.5, 'red') : '') +
        dot(P(x, T(x)), 5.5, 'blue');
      fig('in-svg', o);
      $('in-o').textContent = x.toFixed(3);
      $('in-p').textContent = T(x).toFixed(0) + ' 秒';
      $('in-t').textContent = C(x).toFixed(0) + ' 秒';
    });
    slide('tw-r', 'twr', 1.6, (x) => {
      const W = (r) => {
          const s = Math.sqrt(r);
          return 2 * (s ** 3 / 3 - (s * s) / 2 + s - Math.log(1 + s));
        },
        Y = (r) => W(4) - W(r) + 4 - r,
        G = (r) => r + 2 * Math.log(Math.abs(r - 1)),
        P = (r, y) => [40 + r * 78, 325 - y * 30],
        y0 = Y(x),
        V = (a, b, f) =>
          pl(
            Array.from({ length: 301 }, (_, i) => a + ((b - a) * i) / 300)
              .map((r) => [r, f(r)])
              .filter((v) => v[1] >= 0 && v[1] <= 10)
              .map((v) => P(...v)),
          );
      let o = '';
      for (let y = 0; y <= 10; y += 2)
        o += svg('line', 1, pl([P(0, y), P(4, y)])) + lab(32, P(0, y)[1] + 4, y, 'end');
      for (let r = 0; r <= 4; r++) o += lab(P(r, 0)[0], 346, r);
      o +=
        svg('ink', 2, pl([P(0, 0), P(0, 10)])) +
        svg('soft', 1.5, pl([P(1, 0), P(1, 10)]), 'stroke-dasharray="5 5"');
      o +=
        svg(
          'sun',
          2.5,
          V(x, 0, (r) => y0 + x - r),
        ) +
        svg(
          'sun',
          2.5,
          Math.abs(x - 1) < 0.004
            ? pl([P(1, y0), P(1, 10)])
            : V(x, x > 1 ? 4 : 0, (r) => y0 + G(r) - G(x)),
        );
      o +=
        svg('blue', 2.5, pl([P(3, 0), P(3, 10)])) +
        svg('red', 2.5, V(4, 0, Y)) +
        dot(P(x, y0), 5.5, 'red');
      fig('tw-svg', o);
      $('tw-o').textContent = x.toFixed(2);
      $('tw-a').textContent = x > 1.004 ? '到達觀察者' : '無法到達觀察者';
      $('tw-f').textContent =
        x > 1.004 ? ((1 - 1 / Math.sqrt(x)) / Math.sqrt(2 / 3)).toFixed(3) : '—';
    });
    slide('fr-m', 'frm', 0.315, (m) => {
      const H = (67.4e3 / 3.0857e22) * 3.15576e15,
        q = Math.sqrt(1 - m),
        t0 = m < 1 ? (2 / (3 * H * q)) * Math.asinh(q / Math.sqrt(m)) : 2 / 3 / H,
        A = (t) =>
          m < 1
            ? (m / (1 - m)) ** (1 / 3) * Math.sinh(1.5 * q * H * t) ** (2 / 3)
            : (1.5 * H * t) ** (2 / 3),
        P = (x, y) => [40 + ((x + 240) / 400) * 310, 325 - y * 100];
      let o = '';
      for (let y = 0; y <= 3; y++)
        o +=
          svg(y ? 'line' : 'ink', 1, pl([P(-240, y), P(160, y)])) +
          lab(32, P(0, y)[1] + 4, y, 'end');
      for (const x of [-200, -100, 0, 100])
        o += lab(P(x, 0)[0], 346, x ? (x < 0 ? '−' : '') + Math.abs(x) : '現在');
      o +=
        svg('line', 1, pl([P(0, 0), P(0, 3)])) +
        svg('sun', 2, pl([P(-133.2, 0), P(-133.2, 2)]), 'stroke-dasharray="5 5"') +
        lab(P(-133.2, 0)[0], P(0, 2.06)[1], '最老的星團');
      o +=
        svg(
          'blue',
          3,
          pl(
            Array.from({ length: 301 }, (_, i) => (i / 300) ** 2 * (t0 + 160))
              .map((t) => [t - t0, A(t)])
              .filter((v) => v[0] >= -240 && v[1] <= 3.1)
              .map((v) => P(...v)),
          ),
        ) +
        dot(P(0, 1), 5.5, 'blue') +
        (t0 < 240 ? dot(P(-t0, 0), 5.5, 'red') : '');
      fig('fr-svg', o);
      $('fr-o').textContent = m.toFixed(3);
      $('fr-t').textContent = t0.toFixed(0) + ' 億年';
      $('fr-a').textContent =
        Math.abs(m - 2 / 3) < 0.002 ? '等速' : m < 2 / 3 ? '正，加速' : '負，減速';
    });
    L.gwp ??= 0;
    L.gwa ??= 0.3;
    const wave = () => {
      const h = L.gwa * Math.cos((L.gwp * Math.PI) / 180),
        x = 1 + h / 2,
        y = 1 - h / 2,
        C = (a, b) =>
          Array.from({ length: 73 }, (_, i) => [
            180 + 120 * a * Math.cos((i * Math.PI) / 36),
            180 - 120 * b * Math.sin((i * Math.PI) / 36),
          ]);
      fig(
        'gw-svg',
        svg('line', 1, 'M10 180H350M180 10V350') +
          svg('soft', 1.5, pl(C(1, 1)), 'stroke-dasharray="5 5"') +
          svg('blue', 1.5, pl(C(x, y))) +
          C(x, y)
            .slice(0, 72)
            .filter((_, i) => i % 6 < 1)
            .map((p) => dot(p, 6, 'blue'))
            .join('') +
          lab(346, 172, 'x²', 'end') +
          lab(190, 20, 'x³', 'start'),
      );
      $('gw-p').value = L.gwp;
      $('gw-a').value = L.gwa;
      $('gw-po').textContent = L.gwp + '°';
      $('gw-ao').textContent = L.gwa.toFixed(2);
      $('gw-x').textContent = x.toFixed(3);
      $('gw-y').textContent = y.toFixed(3);
    };
    if ($('gw-svg'))
      for (const [i, k] of [
        ['gw-p', 'gwp'],
        ['gw-a', 'gwa'],
      ])
        $(i).addEventListener('input', (e) => {
          L[k] = +e.target.value;
          wave();
        });
    if ($('gw-svg')) wave();
    // 史瓦西時空中的軌跡與函數 V
    if ($('so-svg')) {
      L.soe ??= 0.949;
      L.sol ??= 1.79;
      const go = () => {
        const E = L.soe,
          l = L.sol,
          { path, peri, end, V, r0 } = schwOrbit(E, l),
          max = E < 1 ? Math.min(30, r0) * 1.06 : 16,
          k = 176 / max,
          P = ([r, f]) => [180 + k * r * Math.cos(f), 180 - k * r * Math.sin(f)],
          st = max > 20 ? 10 : max > 8 ? 5 : max > 3 ? 2 : 1;
        let o = '';
        for (let r = st; r < max; r += st)
          o +=
            `<circle cx="180" cy="180" r="${(k * r).toFixed(1)}" fill="none" stroke="var(--line)" stroke-width="1"/>` +
            lab(180, 180 + k * r - 4, r, 'middle', 'soft');
        o +=
          `<circle cx="180" cy="180" r="${k.toFixed(1)}" fill="var(--soft)"/>` +
          svg('blue', 1.8, pl(path.map(P))) +
          dot(P(path.at(-1)), 5, 'red');
        fig('so-svg', o);
        const lo = Math.min(...path.map((p) => p[0])),
          hi = Math.max(...path.map((p) => p[0])),
          y0 = 0.8,
          y1 = 1.25,
          X = (r) => 40 + (Math.log(Math.min(r, 30)) / Math.log(30)) * 306,
          Y = (v) => 326 - ((v - y0) / (y1 - y0)) * 306;
        o = '<defs><clipPath id="so-c"><path d="M40 20H346V326H40Z"/></clipPath></defs>';
        for (const v of [0.8, 0.9, 1, 1.1, 1.2])
          o +=
            svg('line', 1, `M40 ${Y(v).toFixed(1)}H346`) + lab(34, Y(v) + 4, v.toFixed(1), 'end');
        for (const r of [1, 2, 3, 5, 10, 20, 30])
          o += svg('line', 1, `M${X(r).toFixed(1)} 20V326`) + lab(X(r) - (r > 20 ? 6 : 0), 344, r);
        o +=
          '<g clip-path="url(#so-c)">' +
          svg(
            'ink',
            2.5,
            pl(
              Array.from({ length: 301 }, (_, i) => {
                const r = 30 ** (i / 300);
                return [X(r), Math.max(-50, Math.min(400, Y(V(r))))];
              }),
            ),
          ) +
          svg('soft', 1.5, `M40 ${Y(E * E).toFixed(1)}H346`, 'stroke-dasharray="5 5"') +
          svg(
            'blue',
            4,
            pl([
              [X(lo), Y(E * E)],
              [X(hi), Y(E * E)],
            ]),
          ) +
          '</g>';
        if (peri.length) o += dot([X(peri[0][0]), Y(E * E)], 5, 'red');
        if (E < 1 && r0 <= 30) o += dot([X(r0), Y(E * E)], 5, 'red');
        fig('sv-svg', o);
        for (const b of $('so-k').children)
          b.setAttribute('aria-pressed', +b.dataset.e === E && +b.dataset.l === l);
        $('so-e').value = E;
        $('so-eo').textContent = E.toFixed(3);
        $('so-l').value = l;
        $('so-lo').textContent = l.toFixed(2);
        $('so-r').textContent = {
          in: '落入 r ≤ r_s'.replace('r_s', 'rₛ'),
          out: '回到遠處',
          stay: '在兩個 r 之間來回',
        }[end];
        $('so-p').textContent = end === 'in' ? '—' : lo.toFixed(2);
        $('so-d').textContent =
          peri.length > 1 ? (((peri[1][1] - peri[0][1]) * 180) / Math.PI).toFixed(1) + '°' : '—';
      };
      for (const b of $('so-k').children)
        b.addEventListener('click', () => {
          L.soe = +b.dataset.e;
          L.sol = +b.dataset.l;
          go();
        });
      for (const [i, key] of [
        ['so-e', 'soe'],
        ['so-l', 'sol'],
      ])
        $(i).addEventListener('input', (e) => {
          L[key] = +e.target.value;
          go();
        });
      go();
    }
    // 克爾時空中的軌跡：依深度分成幾層由遠到近畫，黑洞的球在中間
    if ($('ko-svg')) {
      L.kok ??= 'circle';
      L.koa ??= 0.45;
      L.kon ??= 100;
      L.koy ??= -30;
      L.kop ??= 22;
      let memo = {};
      const go = () => {
        const id = L.kok + L.koa;
        if (memo.id !== id) {
          const o = kerrOrbit(2 * L.koa, L.kok),
            p = o.path,
            peri = [],
            node = [];
          for (let i = 1; i < p.length - 1; i++)
            if (p[i][0] < p[i - 1][0] && p[i][0] <= p[i + 1][0]) {
              const A = p[i - 1],
                B = p[i],
                C = p[i + 1],
                w = (A[0] - C[0]) / (A[0] - 2 * B[0] + C[0]) / 2;
              peri.push(B[2] + (w * (C[2] - A[2])) / 2);
            }
          for (let i = 1; i < p.length; i++)
            if (p[i - 1][1] > Math.PI / 2 && p[i][1] <= Math.PI / 2) {
              const w = (p[i - 1][1] - Math.PI / 2) / (p[i - 1][1] - p[i][1]);
              node.push(p[i - 1][2] + w * (p[i][2] - p[i - 1][2]));
            }
          const mean = (a) =>
            a.length > 1
              ? (((Math.abs(a.at(-1) - a[0]) / (a.length - 1)) * 180) / Math.PI).toFixed(1) + '°'
              : '—';
          memo = {
            id,
            o,
            peri: mean(peri),
            node: mean(node),
            max: Math.max(...p.map((v) => v[0])),
            xyz: p.map(([r, t, f]) => [
              r * Math.sin(t) * Math.cos(f),
              r * Math.sin(t) * Math.sin(f),
              r * Math.cos(t),
            ]),
          };
        }
        const { o, xyz, max } = memo,
          k = 158 / max,
          a = (L.koy * Math.PI) / 180,
          q = (L.kop * Math.PI) / 180,
          ca = Math.cos(a),
          sa = Math.sin(a),
          cq = Math.cos(q),
          sq = Math.sin(q);
        const P = ([x, y, z]) => {
            const X = ca * x - sa * y,
              Y = sa * x + ca * y;
            return [180 + k * X, 180 - k * (sq * Y + cq * z), sq * z - cq * Y];
          },
          N = 8,
          bins = Array.from({ length: 2 * N }, () => ({}));
        const add = (v, c, w) => {
          for (let i = 1; i < v.length; i++) {
            const A = v[i - 1],
              B = v[i],
              d = (A[2] + B[2]) / 2 / max,
              n = Math.max(0, Math.min(2 * N - 1, Math.floor((d + 1) * N))),
              s = (bins[n][c + '/' + w] ??= []),
              l = s.at(-1);
            l && l[1] === i - 1 && l[2] === v ? (l[0].push(B), (l[1] = i)) : s.push([[A, B], i, v]);
          }
        };
        const ring = (r, z, f = 1) =>
            Array.from({ length: 97 }, (_, i) => {
              const t = (i * f * Math.PI) / 48;
              return P([r * Math.cos(t), r * Math.sin(t), z]);
            }),
          R = o.rp;
        add(ring(max, 0), 'line', 1.5);
        for (const s of [1, -1])
          add(
            [0, 1, 2, 3, 4, 5, 6].map((i) => P([0, 0, s * (R + (i * (max * 0.95 - R)) / 6)])),
            'soft',
            1.5,
          );
        if (L.koa) {
          const z = max * 0.8,
            r = max * 0.13,
            t = 1.5 * Math.PI,
            v = ring(r, z, 0.75),
            e = P([r * Math.cos(t), r * Math.sin(t), z]);
          add(v, 'ink', 2);
          for (const s of [0.72, 1.28])
            add([P([r * s * Math.cos(t - 0.55), r * s * Math.sin(t - 0.55), z]), e], 'ink', 2);
        }
        const line = xyz.slice(0, Math.max(2, Math.round((xyz.length * L.kon) / 100))).map(P);
        add(line, 'blue', 2.2);
        const draw = (b, n) =>
          Object.entries(b)
            .map(([key, s]) => {
              const [c, w] = key.split('/'),
                t = n / (2 * N - 1);
              return `<path d="${s.map((x) => pl(x[0])).join('')}" fill="none" stroke="color-mix(in srgb,var(--${c}) ${(45 + 55 * t).toFixed(0)}%,var(--bg))" stroke-width="${(w * (0.6 + 0.6 * t)).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"/>`;
            })
            .join('');
        const e = line.at(-1),
          hide = e[2] < 0 && Math.hypot(e[0] - 180, e[1] - 180) < k * R,
          end = dot(e, 5, 'red');
        fig(
          'ko-svg',
          '<defs><radialGradient id="ko-g" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="var(--soft)"/><stop offset="1" stop-color="var(--ink)"/></radialGradient></defs>' +
            bins.slice(0, N).map(draw).join('') +
            (hide ? end : '') +
            `<circle cx="180" cy="180" r="${(k * R).toFixed(1)}" fill="url(#ko-g)"/>` +
            bins
              .slice(N)
              .map((b, i) => draw(b, i + N))
              .join('') +
            (hide ? '' : end),
        );
        const deg = (n) => (n < 0 ? '−' : '') + Math.abs(n) + '°';
        for (const b of $('ko-k').children) b.setAttribute('aria-pressed', b.dataset.k === L.kok);
        $('ko-a').value = L.koa;
        $('ko-ao').textContent = L.koa.toFixed(2);
        $('ko-n').value = L.kon;
        $('ko-no').textContent = L.kon + '%';
        $('ko-y').value = L.koy;
        $('ko-yo').textContent = deg(L.koy);
        $('ko-p').value = L.kop;
        $('ko-po').textContent = deg(L.kop);
        $('ko-e').textContent = o.E.toFixed(3);
        $('ko-l').textContent = f(o.L / 2, 3);
        $('ko-q').textContent = f(o.Q / 4, 3);
        $('ko-r').textContent = memo.peri;
        $('ko-t').textContent = memo.node;
      };
      for (const b of $('ko-k').children)
        b.addEventListener('click', () => {
          L.kok = b.dataset.k;
          go();
        });
      for (const [i, key] of [
        ['ko-a', 'koa'],
        ['ko-n', 'kon'],
        ['ko-y', 'koy'],
        ['ko-p', 'kop'],
      ])
        $(i).addEventListener('input', (e) => {
          L[key] = +e.target.value;
          go();
        });
      const sv = $('ko-svg');
      let from = null;
      sv.addEventListener('pointerdown', (e) => {
        from = [e.clientX, e.clientY, L.koy, L.kop];
        sv.setPointerCapture(e.pointerId);
      });
      sv.addEventListener('pointermove', (e) => {
        if (!from) return;
        L.koy =
          ((((Math.round(from[2] + (e.clientX - from[0]) * 0.5) + 180) % 360) + 360) % 360) - 180;
        if (e.pointerType === 'mouse')
          L.kop = Math.max(-90, Math.min(90, Math.round(from[3] + (e.clientY - from[1]) * 0.4)));
        go();
      });
      for (const n of ['pointerup', 'pointercancel']) sv.addEventListener(n, () => (from = null));
      go();
    }
    slide('ke-a', 'kea', 0.45, (a) => {
      const rp = 0.5 + Math.sqrt(0.25 - a * a),
        P = (x, y) => [45 + (x - 0.5) * 120, 232 - y * 212],
        w = (r, s) => {
          const g0 = -1 + 1 / r,
            g3 = r * r + a * a + (a * a) / r,
            g = -a / r;
          return (-g + s * Math.sqrt(Math.max(0, g * g - g0 * g3))) / g3;
        },
        xs = Array.from({ length: 241 }, (_, i) => rp + (3 - rp) * (i / 240) ** 2),
        up = xs.map((r) => P(r, w(r, 1))),
        dn = xs.map((r) => P(r, w(r, -1)));
      let o = '';
      for (const y of [-0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 1])
        o +=
          svg(y ? 'line' : 'ink', 1, pl([P(0.5, y), P(3, y)])) +
          lab(38, P(0, y)[1] + 4, (y < 0 ? '−' : '') + Math.abs(y).toFixed(1), 'end');
      for (const x of [0.5, 1, 1.5, 2, 2.5, 3])
        o += lab(P(x, 0)[0] - (x > 2.9 ? 6 : 0), P(0, -0.4)[1] + 18, x);
      o +=
        `<path d="${pl([...up, ...dn.reverse()])}Z" fill="color-mix(in srgb,var(--blue) 25%,var(--bg))" stroke="var(--blue)" stroke-width="2.5"/>` +
        svg('soft', 1.5, pl([P(1, -0.4), P(1, 1)]), 'stroke-dasharray="5 5"');
      fig('ke-svg', o);
      $('ke-o').textContent = a.toFixed(3);
      $('ke-r').textContent = rp.toFixed(3);
    });
    slide('ki-a', 'kia', 0.4, (a) => {
      const q = Math.sqrt(0.25 - a * a),
        rp = 0.5 + q,
        rm = 0.5 - q,
        K = 80,
        P = (r, t, y) => [
          180 + K * Math.sqrt(r * r + a * a) * Math.sin(t),
          y - K * r * Math.cos(t),
        ],
        ell = (r, y) => pl(Array.from({ length: 97 }, (_, i) => P(r, (i * Math.PI) / 48, y))) + 'Z',
        A = 94,
        B = 270;
      const disc = (y) =>
          svg(
            'ink',
            2.5,
            pl([
              [180 - K * a, y],
              [180 + K * a, y],
            ]),
          ) +
          dot([180 - K * a, y], 4.5, 'red') +
          dot([180 + K * a, y], 4.5, 'red'),
        arrow = (y0, y1) =>
          svg('soft', 1.8, `M180 ${y0}V${y1}M176 ${y1 - 7}L180 ${y1}L184 ${y1 - 7}`);
      const inn = [],
        out = [];
      for (let i = 0; i <= 120; i++) {
        const t = 0.02 + ((Math.PI - 0.04) * i) / 120,
          s = Math.sin(t) ** 2,
          F = (u) => (u * u + a * a) * (u * u + a * a * (1 - s)) - u * a * a * s;
        let l = null,
          h = null;
        for (let n = 1; n <= 800; n++)
          if (F(n / 800) < 0) {
            l ??= (n - 1) / 800;
            h = n / 800;
          }
        if (h) {
          inn.push([l, t]);
          out.push([h, t]);
        }
      }
      const half = (s) =>
        pl([...out, ...inn.reverse().slice()].map(([u, t]) => P(-u, s * t, B))) + 'Z';
      const right = half(1);
      inn.reverse();
      const left = half(-1);
      fig(
        'ki-svg',
        `<path d="${ell(rp, A)}${ell(rm, A)}" fill-rule="evenodd" fill="color-mix(in srgb,var(--blue) 14%,var(--bg))"/>` +
          svg('blue', 2.5, ell(rp, A)) +
          svg('sun', 2.5, ell(rm, A)) +
          arrow(4, A - 5) +
          disc(A) +
          lab(354, 20, 'r ≥ 0', 'end') +
          svg('line', 1, 'M6 182H354') +
          `<path d="${right}${left}" fill="color-mix(in srgb,var(--red) 30%,var(--bg))"/>` +
          arrow(B + 5, 352) +
          disc(B) +
          lab(354, 202, 'r ≤ 0', 'end'),
      );
      $('ki-o').textContent = a.toFixed(2);
      $('ki-p').textContent = rp.toFixed(3);
      $('ki-m').textContent = rm.toFixed(3);
    });
    if ($('kx-svg')) {
      L.kxa ??= 0.3;
      L.kxv ??= 0.6;
      const go = () => {
        const a = L.kxa,
          v = L.kxv,
          e = (v * v) / (1 - v * v),
          q = Math.sqrt(0.25 - a * a),
          P = (x, y) => [190 + x * 54, 188 - y * 50],
          V = (r) => -r / (r * r + a * a),
          top = 1 / (2 * a),
          pass = e > top,
          turn = pass
            ? -3
            : e < 1e-9
              ? 0
              : (-1 + Math.sqrt(Math.max(0, 1 - 4 * e * e * a * a))) / (2 * e);
        let o = '';
        for (const y of [-2, -1, 0, 1, 2, 3])
          o +=
            svg(y ? 'line' : 'ink', 1, pl([P(-3, y), P(3, y)])) +
            lab(24, P(0, y)[1] + 4, (y < 0 ? '−' : '') + Math.abs(y), 'end');
        for (const x of [-3, -2, -1, 0, 1, 2, 3])
          o += lab(P(x, 0)[0], 336, (x < 0 ? '−' : '') + Math.abs(x));
        o += svg('line', 1, pl([P(0, -2.6), P(0, 3.3)]));
        for (const r of [0.5 - q, 0.5 + q])
          o += svg('soft', 1.5, pl([P(r, -2.6), P(r, 3.3)]), 'stroke-dasharray="5 5"');
        o +=
          svg(
            'blue',
            2.5,
            pl(Array.from({ length: 301 }, (_, i) => -3 + i / 50).map((r) => P(r, V(r)))),
          ) + svg('red', 3, pl([P(3, e), P(turn, e)]));
        const z = P(turn, e);
        o += pass
          ? svg('red', 3, `M${z[0] + 9} ${z[1] - 7}L${z[0]} ${z[1]}L${z[0] + 9} ${z[1] + 7}`)
          : dot(z, 5, 'red');
        fig('kx-svg', o);
        $('kx-a').value = a;
        $('kx-v').value = v;
        $('kx-ao').textContent = a.toFixed(2);
        $('kx-vo').textContent = v.toFixed(2);
        $('kx-r').textContent = pass
          ? '到達 r → −∞'
          : `在 r = ${f(turn, 3)} r_s 轉向`.replace('r_s', 'rₛ');
        $('kx-m').textContent = '大於 ' + Math.sqrt(top / (1 + top)).toFixed(3);
      };
      for (const [i, key] of [
        ['kx-a', 'kxa'],
        ['kx-v', 'kxv'],
      ])
        $(i).addEventListener('input', (x) => {
          L[key] = +x.target.value;
          go();
        });
      go();
    }
    slide('go-r', 'gor', 0.6, (R) => {
      const s = Math.sinh(R),
        q = Math.sqrt(1 + s * s),
        d = (x, y) => {
          const n = 150 / Math.hypot(x, y);
          return [180 + n * x, 180 - n * y];
        },
        l = d(-1, Math.SQRT2 * s + q),
        r = d(1, q - Math.SQRT2 * s),
        g = s * s - s ** 4,
        t = Math.abs(g) < 0.01 ? '近似類光' : g < 0 ? '類時' : '類空';
      fig(
        'go-svg',
        `<path d="M180 180L${pt(l)}A150 150 0 0 1 ${pt(r)}Z" fill="color-mix(in srgb,var(--sun) 35%,var(--bg))"/>` +
          svg('line', 1, 'M10 180H350M180 10V350') +
          svg('sun', 3, pl([l, [180, 180], r])) +
          svg('red', 3.5, 'M180 180H290M279 173L290 180L279 187') +
          lab(296, 198, 'γ 的切向量', 'middle', 'red') +
          lab(190, 20, '∂/∂x⁰', 'start') +
          lab(348, 170, '∂/∂φ', 'end'),
      );
      $('go-o').textContent = R.toFixed(2);
      $('go-g').textContent = f(g, 3);
      $('go-k').textContent = t;
    });
  },
};
