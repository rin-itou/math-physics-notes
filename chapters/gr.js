(window.CHAPTERS??={}).gr={
html:String.raw`
<section><h1>廣義相對論</h1>
<p>向量用粗體，純量與分量用一般字體。</p></section>

<section id="gr-axioms"><h2>1　公理</h2>
<div class="ax"><ol>
<li><b>時空</b>是帶有<a href="#dg-def-lorentz">勞侖茲度規</a>（Lorentzian metric）\(g\)、<a href="#dg-def-signature">號差</a> \((-,+,+,+)\) 的四維連通光滑流形 \(M\)，其點稱為事件（event）。</li>
<li id="gr-axiom-2"><b>自由落體</b>的測試質點與真空中的光，世界線分別是 \(g\) 的<a href="#dg-thm-levi-civita">列維-奇維塔聯絡</a>（Levi-Civita connection）\(\nabla\) 的<a href="#gr-causal">類時與類光</a><a href="#dg-geodesic">測地線</a>，以仿射參數表示即 \(\nabla_{\dot{\boldsymbol\gamma}}\dot{\boldsymbol\gamma}=0\)。</li>
<li><b>理想時鐘</b>沿<a href="#gr-causal">類時</a>曲線 \(\gamma\) 量得其固有時間（proper time）\(\tau=\frac1c\int\sqrt{-g(\dot{\boldsymbol\gamma},\dot{\boldsymbol\gamma})}\,d\lambda\)。</li>
<li id="gr-axiom-4"><b>物質</b>的能量動量張量 \(T\) 以愛因斯坦場方程式（Einstein field equation）約束 \(g\) 的曲率：\[ \mathrm{Ric}-\tfrac12Rg+\Lambda g=\frac{8\pi G}{c^4}\,T \]</li>
</ol></div>
<p>這組公理並非獨立：在適當條件下，<a href="#gr-axiom-2">公理 2</a> 的質點部分可由<a href="#gr-axiom-4">公理 4</a> 推出［<a href="#gr-ref-2">2</a>］。</p>
<div class="ex" id="gr-ex-minkowski"><p><b>例 1.1（閔考斯基時空）</b>　\((\mathbb R^4,\eta)\)、\(\eta=\mathrm{diag}(-1,1,1,1)\) 是 \(T=0,\Lambda=0\) 的平坦解，即狹義相對論的時空（Minkowski spacetime）。</p></div></section>

<section id="gr-lorentz"><h2>2　切空間上的勞侖茲內積</h2>
<p id="gr-causal">\(g\) 在每個切空間 \(V=T_pM\) 上給出號差 \((-,+,+,+)\) 的非退化對稱雙線性形式，故存在標準正交基底使 \(g({\mathbf e}_\mu,{\mathbf e}_\nu)=\eta_{\mu\nu}\)。非零向量 \({\mathbf v}\) 依 \(g({\mathbf v},{\mathbf v})\) 為負、零、正，分別稱為<b>類時</b>（timelike）、<b>類光</b>（null）、<b>類空</b>（spacelike），類光向量全體構成<b>光錐</b>（light cone）。</p>
<div class="thm" id="gr-prop-perp"><p><b>命題 2.1</b>　若 \({\mathbf u}\) 類時，則 \(V=\langle {\mathbf u}\rangle\oplus {\mathbf u}^\perp\)，且 \(g|_{{\mathbf u}^\perp}\) 正定［<a href="#gr-ref-1">1</a>，Cor. 1.7、Thm. 1.9］。</p></div>
<p>四維速度為 \({\mathbf u}\) 的觀察者把切空間分解成時間方向 \(\langle {\mathbf u}\rangle\) 與三維歐氏空間 \({\mathbf u}^\perp\)；分解隨 \({\mathbf u}\) 而變，即同時的相對性（relativity of simultaneity）。</p></section>

<section id="gr-lab"><h2>3　\({\mathbf u}^\perp\) 隨 \({\mathbf u}\) 的變化</h2>
<div class="ex"><p><b>例 3.1</b>　在 \(\langle {\mathbf e}_0,{\mathbf e}_1\rangle\) 中拖曳 \({\mathbf u}\)：藍線是 <a href="#gr-prop-perp">\({\mathbf u}^\perp\)</a>，與 \({\mathbf u}\) 對稱於黃色的光錐，兩者在 \({\mathbf u}\) 類光時重合。</p>
<div class="fig"><svg id="l0" role="img" aria-label="平面上的向量 u、光錐，以及與 u 正交的直線"></svg><div>
<label for="u0"><span>\(u^0\)</span><output id="o0"></output></label><input type="range" id="u0" min="-4" max="4" step="0.1">
<label for="u1"><span>\(u^1\)</span><output id="o1"></output></label><input type="range" id="u1" min="-4" max="4" step="0.1">
<table><tbody><tr><th>\(g({\mathbf u},{\mathbf u})\)</th><td id="uu"></td></tr><tr><th>\(g({\mathbf w},{\mathbf w})\)，\({\mathbf w}=u^1{\mathbf e}_0+u^0{\mathbf e}_1\in {\mathbf u}^\perp\)</th><td id="ww"></td></tr></tbody></table>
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
    o+=tx([P(0,4.5)[0]-16,P(0,4.5)[1]],'e₀','ink')+tx([P(4.6,0)[0],P(0,0)[1]+20],'e₁','ink')+tx([q[0]+(u1<0?-20:20),q[1]+(u0<0?20:-10)],'u','ink');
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
