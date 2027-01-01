(window.CHAPTERS??={}).gr={
html:String.raw`
<section><h1>廣義相對論</h1>
<p>符號只在宣告它的公理組、命題、例或段落內有效；唯一的例外是 \(T_pM\)，它固定表示光滑流形 \(M\) 在點 \(p\) 的切空間。向量用粗體，純量與分量用一般字體。</p></section>

<section id="gr-axioms"><h2>1　公理</h2>
<div class="ax"><p>\(M,g,\nabla\) 與光速 \(c\) 為四條公理共用。</p><ol>
<li id="gr-axiom-1"><b>時空</b>是四維連通光滑流形 \(M\)，帶有<a href="#dg-def-lorentz">勞侖茲度規</a>（Lorentzian metric）\(g\)。\(M\) 的點稱為事件（event），\(g\) 的<a href="#dg-thm-levi-civita">列維-奇維塔聯絡</a>（Levi-Civita connection）記為 \(\nabla\)。</li>
<li id="gr-axiom-2">質點或光在時空中的軌跡是 \(M\) 中的一條曲線，稱為它的<b>世界線</b>（world line）。只受重力作用，而且自身對 \(g\) 的影響可以忽略的質點稱為<b>自由落體</b>，它的世界線可以參數化成<a href="#gr-causal">類時</a>的<a href="#dg-geodesic">測地線</a>。光在真空中的世界線可以參數化成<a href="#gr-causal">類光</a>的<a href="#dg-geodesic">測地線</a>。</li>
<li id="gr-axiom-3"><b>理想時鐘</b>的世界線是<a href="#gr-causal">類時</a>曲線 \(\gamma:[a,b]\to M\) 時，它從 \(\gamma(a)\) 到 \(\gamma(b)\) 量得的時間是 \(\gamma\) 的固有時間（proper time）\(\tau=\frac1c\int_a^b\sqrt{-g_{\gamma(\lambda)}(\dot{\boldsymbol\gamma}(\lambda),\dot{\boldsymbol\gamma}(\lambda))}\,d\lambda\)，其中 \(\dot{\boldsymbol\gamma}(\lambda)\) 是 \(\gamma\) 在 \(\gamma(\lambda)\) 的切向量。</li>
<li id="gr-axiom-4"><b>物質</b>的能量動量張量 \(T\) 是 \(M\) 上的對稱 \((0,2)\)-<a href="#dg-def-tensor-field">張量場</a>，它以愛因斯坦場方程式（Einstein field equation）約束 \(g\) 的曲率：\[ \mathrm{Ric}-\tfrac12\,S\,g+\Lambda\,g=\frac{8\pi G}{c^4}\,T \] 其中 \(G\) 是重力常數，\(\Lambda\in\mathbb R\) 是宇宙學常數。設 \(R\) 為 \(\nabla\) 的<a href="#dg-curvature">曲率</a>，\(p\in M\)，\({\mathbf v},{\mathbf w}\in T_pM\)，<b>里奇曲率</b>（Ricci curvature）\(\mathrm{Ric}_p({\mathbf v},{\mathbf w})\) 是線性映射 \(T_pM\to T_pM,\ {\mathbf x}\mapsto R_p({\mathbf x},{\mathbf v}){\mathbf w}\) 的跡，其中 \(R_p({\mathbf x},{\mathbf v}){\mathbf w}=(R({\mathbf X},{\mathbf Y}){\mathbf Z})_p\)，\({\mathbf X},{\mathbf Y},{\mathbf Z}\) 是 \(M\) 上任意在 \(p\) 的值為 \({\mathbf x},{\mathbf v},{\mathbf w}\) 的光滑向量場；<b>純量曲率</b>（scalar curvature）\(S(p)=\sum_{\mu=0}^3g_p({\mathbf b}_\mu,{\mathbf b}_\mu)\,\mathrm{Ric}_p({\mathbf b}_\mu,{\mathbf b}_\mu)\)，其中 \(\{{\mathbf b}_0,\dots,{\mathbf b}_3\}\) 是 \(T_pM\) 的任一組基底，滿足 \(g_p({\mathbf b}_\mu,{\mathbf b}_\mu)=\pm1\)，且 \(\mu\ne\nu\) 時 \(g_p({\mathbf b}_\mu,{\mathbf b}_\nu)=0\)。</li>
</ol></div>
<p>這組公理並非獨立：在適當條件下，<a href="#gr-axiom-2">公理 2</a> 的質點部分可由<a href="#gr-axiom-4">公理 4</a> 推出［<a href="#gr-ref-2">2</a>］。</p>
<div class="ex" id="gr-ex-minkowski"><p><b>例 1.1（閔考斯基時空是場方程式的解）</b>　設 \(\eta\) 為 \(\mathbb R^4\) 上在標準座標下分量矩陣為 \(\mathrm{diag}(-1,1,1,1)\) 的度規。\((\mathbb R^4,\eta)\) 稱為閔考斯基時空（Minkowski spacetime），是狹義相對論的時空。它的曲率為零，所以滿足能量動量張量與宇宙學常數皆為零的<a href="#gr-axiom-4">場方程式</a>。</p></div></section>

<section id="gr-lorentz"><h2>2　切空間上的勞侖茲內積</h2>
<p id="gr-causal">設 \((M,g)\) 為<a href="#gr-axiom-1">時空</a>，\(p\in M\)。非零向量 \({\mathbf v}\in T_pM\) 依 \(g_p({\mathbf v},{\mathbf v})\) 為負、零、正，分別稱為<b>類時</b>（timelike）、<b>類光</b>（null）、<b>類空</b>（spacelike），類光向量全體構成<b>光錐</b>（light cone）。切向量處處類時（類光）的曲線稱為類時（類光）曲線。</p>
<div class="thm" id="gr-prop-perp"><p><b>命題 2.1</b>　設 \((M,g)\) 為<a href="#gr-axiom-1">時空</a>，\(p\in M\)，\({\mathbf u}\in T_pM\) <a href="#gr-causal">類時</a>，\({\mathbf u}^\perp=\{{\mathbf w}\in T_pM\mid g_p({\mathbf u},{\mathbf w})=0\}\)。則 \(T_pM=\mathbb R{\mathbf u}\oplus {\mathbf u}^\perp\)，且 \(g_p\) 限制在 \({\mathbf u}^\perp\) 上正定［<a href="#gr-ref-1">1</a>，Cor. 1.7、Thm. 1.9］。</p></div>
<p>設觀察者在<a href="#gr-axiom-1">時空</a> \((M,g)\) 的事件 \(p\) 有四維速度 \({\mathbf u}\in T_pM\)。<a href="#gr-prop-perp">命題 2.1</a> 把 \(T_pM\) 分解成時間方向 \(\mathbb R{\mathbf u}\) 與三維歐氏空間 \({\mathbf u}^\perp\)；分解隨 \({\mathbf u}\) 而變，即同時的相對性（relativity of simultaneity）。</p></section>

<section id="gr-lab"><h2>3　正交補隨觀察者的變化</h2>
<div class="ex"><p><b>例 3.1（正交補隨四維速度改變的範例）</b>　設 \((M,g)\) 為<a href="#gr-axiom-1">時空</a>，\(p\in M\)，\({\mathbf b}_0,{\mathbf b}_1\in T_pM\) 滿足 \(g_p({\mathbf b}_0,{\mathbf b}_0)=-1\)、\(g_p({\mathbf b}_1,{\mathbf b}_1)=1\)、\(g_p({\mathbf b}_0,{\mathbf b}_1)=0\)，\(u^0,u^1\in\mathbb R\)，\({\mathbf u}=u^0{\mathbf b}_0+u^1{\mathbf b}_1\)，\({\mathbf w}=u^1{\mathbf b}_0+u^0{\mathbf b}_1\)，則 \(g_p({\mathbf u},{\mathbf w})=0\)。圖為 \({\mathbf b}_0,{\mathbf b}_1\) 張成的平面，可拖曳 \({\mathbf u}\)：藍線 \(\mathbb R{\mathbf w}\) 是 \({\mathbf u}\) 的<a href="#gr-prop-perp">正交補</a> \({\mathbf u}^\perp\) 與此平面的交集，它與 \({\mathbf u}\) 對稱於黃色的光錐，兩者在 \({\mathbf u}\) 類光時重合。</p>
<div class="fig"><svg id="l0" role="img" aria-label="平面上的向量 u、光錐，以及與 u 正交的直線"></svg><div>
<label for="u0"><span>\(u^0\)</span><output id="o0"></output></label><input type="range" id="u0" min="-4" max="4" step="0.1">
<label for="u1"><span>\(u^1\)</span><output id="o1"></output></label><input type="range" id="u1" min="-4" max="4" step="0.1">
<table><tbody><tr><th>\(g_p({\mathbf u},{\mathbf u})\)</th><td id="uu"></td></tr><tr><th>\(g_p({\mathbf w},{\mathbf w})\)</th><td id="ww"></td></tr></tbody></table>
<p id="l0s" aria-live="polite"></p></div></div></div></section>

<section id="gr-refs"><h2>參考文獻</h2><ol>
<li id="gr-ref-1">I. T. Couto, <i>Topics in Lorentz Geometry</i>, <a href="https://arxiv.org/abs/1908.01710">arXiv:1908.01710</a>.</li>
<li id="gr-ref-2">J. Ehlers, R. Geroch, <i>Equation of Motion of Small Bodies in Relativity</i>, <a href="https://arxiv.org/abs/gr-qc/0309074">arXiv:gr-qc/0309074</a>.</li></ol></section>`,

init(root){
  const $=i=>root.querySelector('#'+i),L=window.LAB=Object.assign({u0:3,u1:1.5},window.LAB);
  const f=(n,d=2)=>{const s=Math.abs(n).toFixed(d);return(n<0&&+s?'−':'')+s},cl=n=>Math.max(-4,Math.min(4,Math.round(n*10)/10));
  const draw=()=>{
    const el=$('l0');if(!el)return;const W=el.clientWidth||400,k=W/10,P=(x,t)=>[(x+5)*k,(5-t)*k],{u0,u1}=L;
    const ln=(a,b,s,w)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="var(--${s})" stroke-width="${w}"/>`;
    const tx=(p,s,c)=>`<text x="${p[0]}" y="${p[1]}" text-anchor="middle" style="fill:var(--${c});font-size:16px">${s}</text>`;
    const zero=!u0&&!u1,q=P(u1,u0),n=Math.hypot(u0,u1)||1;
    let o='';for(let i=-5;i<=5;i++)o+=ln(P(i,-5),P(i,5),'line',1)+ln(P(-5,i),P(5,i),'line',1);
    o+=ln(P(-5,0),P(5,0),'ink',1)+ln(P(0,-5),P(0,5),'ink',1)+ln(P(-5,-5),P(5,5),'sun',5)+ln(P(-5,5),P(5,-5),'sun',5);
    if(!zero)o+=ln(P(-8*u0/n,-8*u1/n),P(8*u0/n,8*u1/n),'blue',3)+ln(P(0,0),q,'ink',4);
    o+=tx([P(0,4.5)[0]-16,P(0,4.5)[1]],'b₀','ink')+tx([P(4.6,0)[0],P(0,0)[1]+20],'b₁','ink')+tx([q[0]+(u1<0?-20:20),q[1]+(u0<0?20:-10)],'u','ink');
    o+=`<g class="h" style="cursor:grab;touch-action:none"><circle cx="${q[0]}" cy="${q[1]}" r="24" fill="transparent"/><circle cx="${q[0]}" cy="${q[1]}" r="9" fill="var(--red)"/></g>`;
    el.setAttribute('viewBox',`0 0 ${W} ${W}`);el.innerHTML=o;
    $('u0').value=u0;$('u1').value=u1;$('o0').textContent=f(u0,1);$('o1').textContent=f(u1,1);
    const s=Math.round((u1*u1-u0*u0)*100)/100;$('uu').textContent=f(s);$('ww').textContent=f(-s);
    $('l0s').innerHTML=zero?'<b>u</b> = 0，<b>u</b>⊥ 是整個平面。':s<0?'<b>u</b> 類時，<b>u</b>⊥ 類空。':s>0?'<b>u</b> 類空，<b>u</b>⊥ 在此平面內類時。':'<b>u</b> 類光，<b>u</b> ∈ <b>u</b>⊥。';
  };
  const el=$('l0');let on=false;
  el.addEventListener('pointerdown',e=>{if(e.target.closest('.h')){on=true;el.setPointerCapture(e.pointerId);e.preventDefault()}});
  el.addEventListener('pointermove',e=>{if(!on)return;const r=el.getBoundingClientRect();L.u1=cl((e.clientX-r.left)/r.width*10-5);L.u0=cl(5-(e.clientY-r.top)/r.height*10);draw()});
  for(const n of['pointerup','pointercancel'])el.addEventListener(n,()=>on=false);
  for(const i of['u0','u1'])$(i).addEventListener('input',e=>{L[i]=+e.target.value;draw()});
  this.ro?.disconnect();this.ro=new ResizeObserver(draw);this.ro.observe(el);draw();
}};
