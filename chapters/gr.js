// 四階 Runge–Kutta：y''=F(y)，從 (y,v) 走一步 h
const rk4=(F,y,v,h)=>{const a=F(y),b=F(y+h/2*v),c=F(y+h/2*v+h*h/4*a),d=F(y+h*v+h*h/2*b);return[y+h*v+h*h/6*(a+b+c),v+h/6*(a+2*b+2*c+d)]};
// 近日點進動：u=p/r 滿足 u''+u=1+(3/2)k u²，k=r_s/p，從近日點 u=1+e 出發走 N 圈
const precession=(k,e=.5,N=6)=>{const h=Math.PI/360,F=u=>1+1.5*k*u*u-u,path=[],peri=[0];let u=1+e,v=0,f=0;path.push([0,u]);
  while(peri.length<=N){const[x,w]=rk4(F,u,v,h);f+=h;if(v>0&&w<=0)peri.push(f-h+h*v/(v-w));u=x;v=w;path.push([f,u])}
  return{path,peri,shift:peri[1]-2*Math.PI}};
// 光線偏折：u=r_s/r 滿足 u''+u=(3/2)u²，從無窮遠 u=0、u'=1/b 出發，到再次 u=0 為止；b 以 r_s 為單位
const deflection=b=>{const h=Math.PI/720,F=u=>1.5*u*u-u,path=[];let u=0,v=1/b,f=0;
  for(;;){const[x,w]=rk4(F,u,v,h);if(x<=0){f+=h*u/(u-x);break}f+=h;u=x;v=w;path.push([f,u])}
  return{path,angle:f-Math.PI}};
// 地球附近：高度 H（公尺）的靜止時鐘、圓軌道時鐘每天比地面時鐘多走幾微秒
const earthClock=H=>{const s=2*3.986004418e14/299792458**2,R=6.371e6,g=Math.sqrt(1-s/R),d=x=>(Math.sqrt(1-x)/g-1)*86400e6;return{still:d(s/(R+H)),orbit:d(1.5*s/(R+H))}};
(window.CHAPTERS??={}).gr={
html:String.raw`
<section><h1>廣義相對論</h1>
<p>符號只在宣告它的公理組、命題、例或段落內有效；例外是下列三個：\(T_pM\) 固定表示光滑流形 \(M\) 在點 \(p\) 的切空間，\(c\) 固定表示光速，\(G\) 固定表示重力常數。向量用粗體，純量與分量用一般字體。</p></section>

<section id="gr-axioms"><h2>1　公理</h2>
<div class="ax"><p>\(M,g\) 為四條公理共用。</p><ol>
<li id="gr-axiom-1" data-toc="公理 1　時空"><b>時空</b>是四維連通光滑流形 \(M\)，帶有<a href="#dg-def-lorentz">勞侖茲度規</a>（Lorentzian metric）\(g\)。\(M\) 的點稱為事件（event）。</li>
<li id="gr-axiom-2" data-toc="公理 2　質點與光的世界線">質點或光在時空中的軌跡是 \(M\) 中的一條曲線，稱為它的<b>世界線</b>（world line）。質點的世界線是<a href="#dg-causal">類時</a>曲線。只受重力作用，而且自身對 \(g\) 的影響可以忽略的質點稱為<b>自由落體</b>，它的世界線可以參數化成<a href="#dg-geodesic">測地線</a>。光在真空中的世界線可以參數化成<a href="#dg-causal">類光</a>的<a href="#dg-geodesic">測地線</a>。</li>
<li id="gr-axiom-3" data-toc="公理 3　理想時鐘"><b>理想時鐘</b>的世界線是<a href="#dg-causal">類時</a>曲線 \(\gamma:[a,b]\to M\) 時，它從 \(\gamma(a)\) 到 \(\gamma(b)\) 量得的時間是 \(\gamma\) 的固有時間（proper time）\(\tau=\frac1c\int_a^b\sqrt{-g_{\gamma(\lambda)}(\boldsymbol\gamma'(\lambda),\boldsymbol\gamma'(\lambda))}\,d\lambda\)，其中 \(\boldsymbol\gamma'(\lambda)\) 是 \(\gamma\) 在 \(\gamma(\lambda)\) 的切向量。\(g\) 的值以長度的平方為單位，所以積分的單位是長度，除以 \(c\) 後 \(\tau\) 的單位是時間。</li>
<li id="gr-axiom-4" data-toc="公理 4　場方程式"><b>物質</b>的能量動量張量 \(T\) 是 \(M\) 上的對稱 \((0,2)\)-<a href="#dg-def-tensor-field">張量場</a>，它的分量的意義見<a href="#gr-def-T">定義 1.2</a>。\(T\) 以愛因斯坦場方程式（Einstein field equation）約束 \(g\) 的曲率：\[ \mathrm{Ric}-\tfrac12\,S\,g+\Lambda\,g=\frac{8\pi G}{c^4}\,T \] 其中 \(\mathrm{Ric}\) 與 \(S\) 分別是 \(g\) 的<a href="#dg-def-ricci">里奇曲率與純量曲率</a>，\(\Lambda\in\mathbb R\) 是宇宙學常數。</li>
</ol></div>
<div class="ex" id="gr-ex-minkowski" data-toc="例 1.1　閔考斯基時空是場方程式的解"><p><b>例 1.1（閔考斯基時空是場方程式的解）</b>　設 \(\eta\) 為 \(\mathbb R^4\) 上的度規，在標準座標下的分量矩陣是 \[ (\eta_{\mu\nu})=\begin{pmatrix}-1&0&0&0\\0&1&0&0\\0&0&1&0\\0&0&0&1\end{pmatrix} \] \((\mathbb R^4,\eta)\) 稱為閔考斯基時空（Minkowski spacetime），是狹義相對論的時空。它的<a href="#dg-curvature">曲率</a>為零，所以滿足能量動量張量與宇宙學常數皆為零的<a href="#gr-axiom-4">場方程式</a>。</p></div>
<div class="def" id="gr-def-T" data-toc="定義 1.2　能量動量張量的分量"><p><b>定義 1.2</b>　設 \((M,g)\) 為<a href="#gr-axiom-1">時空</a>，\(T\) 為<a href="#gr-axiom-4">能量動量張量</a>，\(p\in M\)，\(\{{\mathbf b}_0,{\mathbf b}_1,{\mathbf b}_2,{\mathbf b}_3\}\) 為 \(T_pM\) 的基底，\(g_p\) 在此基底下的分量矩陣是 \[ \bigl(g_p({\mathbf b}_\mu,{\mathbf b}_\nu)\bigr)=\begin{pmatrix}-1&0&0&0\\0&1&0&0\\0&0&1&0\\0&0&0&1\end{pmatrix} \] 令 \(T_{\mu\nu}=T_p({\mathbf b}_\mu,{\mathbf b}_\nu)\)。世界線在 \(p\) 的切向量與 \({\mathbf b}_0\) 同向的觀察者，把這些分量解釋為 \[ (T_{\mu\nu})=\begin{pmatrix}E&-c\pi_1&-c\pi_2&-c\pi_3\\-c\pi_1&P_1&\sigma_{12}&\sigma_{13}\\-c\pi_2&\sigma_{12}&P_2&\sigma_{23}\\-c\pi_3&\sigma_{13}&\sigma_{23}&P_3\end{pmatrix} \]</p><ul>
<li>\(E\) 是<b>能量密度</b>。物質的質量乘以 \(c^2\) 也計入能量。</li>
<li>\(\pi_i\) 是<b>動量密度</b>在 \({\mathbf b}_i\) 方向的分量。</li>
<li>\(P_i\) 是 \({\mathbf b}_i\) 方向的<b>壓力</b>，\(\sigma_{ij}\) 是<b>剪應力</b>（shear stress）。</li></ul><p>所有 \(T_{\mu\nu}\) 的單位都是 \(\mathrm{J/m^3}\)，這與壓力的單位 \(\mathrm{Pa}\) 相同。沒有物質的區域稱為<b>真空</b>，在真空中 \(T=0\)。</p></div>
<div class="def" id="gr-def-dust" data-toc="定義 1.3　理想流體與塵埃"><p><b>定義 1.3</b>　設 \((M,g)\) 為<a href="#gr-axiom-1">時空</a>，\(\rho,P\in C^\infty(M)\)，\(\rho\ge0\)，\({\mathbf u}\) 為 \(M\) 上的光滑向量場，且 \(g({\mathbf u},{\mathbf u})=-c^2\)。密度為 \(\rho\)、壓力為 \(P\)、速度為 \({\mathbf u}\) 的<b>理想流體</b>（perfect fluid）是能量動量張量為 \[ T({\mathbf X},{\mathbf Y})=\left(\rho+\frac P{c^2}\right)g({\mathbf u},{\mathbf X})\,g({\mathbf u},{\mathbf Y})+P\,g({\mathbf X},{\mathbf Y}) \] 的物質，其中 \({\mathbf X},{\mathbf Y}\) 是 \(M\) 上任意的光滑向量場。在座標 \((x^0,x^1,x^2,x^3)\) 下，設 \(g_{\mu\nu}\) 與 \(u^\mu\) 為 \(g\) 與 \({\mathbf u}\) 的分量，\(u_\mu=\sum_{\nu=0}^3g_{\mu\nu}u^\nu\)，則 \(T\) 的分量是 \[ T_{\mu\nu}=\left(\rho+\frac P{c^2}\right)u_\mu u_\nu+P\,g_{\mu\nu} \] \(P=0\) 的理想流體稱為<b>塵埃</b>（dust）。</p></div>
<div class="ex" id="gr-ex-water" data-toc="例 1.4　靜止與流動的水"><p><b>例 1.4（靜止與流動的水）</b>　設 \(\rho,P,{\mathbf u}\) 如<a href="#gr-def-dust">定義 1.3</a>，基底如<a href="#gr-def-T">定義 1.2</a>。</p><ul>
<li>流體相對於觀察者靜止時，\({\mathbf u}=c\,{\mathbf b}_0\)， \[ (T_{\mu\nu})=\begin{pmatrix}\rho c^2&0&0&0\\0&P&0&0\\0&0&P&0\\0&0&0&P\end{pmatrix} \] 一大氣壓的水有 \(\rho c^2=9.0\times10^{19}\ \mathrm{J/m^3}\)、\(P=1.0\times10^5\ \mathrm{J/m^3}\)，兩者相差約 \(10^{15}\) 倍，所以壓力對 \(g\) 的影響可以忽略。</li>
<li>流體以遠小於 \(c\) 的速率 \(v\) 沿 \({\mathbf b}_1\) 流動時，\({\mathbf u}\approx c\,{\mathbf b}_0+v\,{\mathbf b}_1\)， \[ (T_{\mu\nu})\approx\begin{pmatrix}\rho c^2&-\rho cv&0&0\\-\rho cv&P+\rho v^2&0&0\\0&0&P&0\\0&0&0&P\end{pmatrix} \] 所以動量密度是 \(\rho v\)。</li></ul></div>
<div class="ex" id="gr-ex-light" data-toc="例 1.5　光的能量動量張量與光壓"><p><b>例 1.5（光的能量動量張量與光壓）</b>　設基底如<a href="#gr-def-T">定義 1.2</a>。光沿 \({\mathbf b}_1\) 前進，每單位面積的功率是 \(K\) 時，能量動量張量在這一點是 \[ T_p({\mathbf v},{\mathbf w})=\frac Kc\,g_p({\mathbf k},{\mathbf v})\,g_p({\mathbf k},{\mathbf w}),\qquad{\mathbf k}={\mathbf b}_0+{\mathbf b}_1 \] 寫成矩陣是 \[ (T_{\mu\nu})=\frac Kc\begin{pmatrix}1&-1&0&0\\-1&1&0&0\\0&0&0&0\\0&0&0&0\end{pmatrix} \] 光垂直照在鏡子上並完全反射時，入射光與反射光的壓力相加是 \(\frac{2K}c\)，因此鏡子受的力是光的功率的 \(\frac2c\) 倍。2020 年以約 1 瓦的雷射測得 \(\frac{1.998\pm0.077}c\) 倍［<a href="#gr-ref-21">21</a>］。</p></div></section>

<section id="gr-simultaneity"><h2>2　同時的相對性</h2>
<p>設 \((M,g)\) 為<a href="#gr-axiom-1">時空</a>。觀察者的<a href="#gr-axiom-2">世界線</a>是<a href="#dg-causal">類時</a>曲線 \(\gamma\)，它在點 \(p=\gamma(t)\) 的切向量是 \({\mathbf u}=\boldsymbol\gamma'(t)\in T_pM\)。<a href="#dg-prop-perp">正交分解</a> \(T_pM=\mathbb R{\mathbf u}\oplus{\mathbf u}^\perp\) 中，\(\mathbb R{\mathbf u}\) 是觀察者在 \(p\) 的時間方向，三維的 \({\mathbf u}^\perp\) 是觀察者在 \(p\) 的空間方向。兩個觀察者在 \(p\) 的切向量不平行時，他們的 \({\mathbf u}^\perp\) 也不同，這稱為同時的相對性（relativity of simultaneity）。</p>
<div class="ex" id="gr-ex-perp" data-toc="例 2.1　空間方向隨觀察者改變"><p><b>例 2.1（空間方向隨觀察者改變的範例）</b>　設 \((M,g)\) 為<a href="#gr-axiom-1">時空</a>，\(p\in M\)，\({\mathbf b}_0,{\mathbf b}_1\in T_pM\) 滿足 \(g_p({\mathbf b}_0,{\mathbf b}_0)=-1\)、\(g_p({\mathbf b}_1,{\mathbf b}_1)=1\)、\(g_p({\mathbf b}_0,{\mathbf b}_1)=0\)，\(u^0,u^1\in\mathbb R\)，\({\mathbf u}=u^0{\mathbf b}_0+u^1{\mathbf b}_1\)，\({\mathbf w}=u^1{\mathbf b}_0+u^0{\mathbf b}_1\)，則 \(g_p({\mathbf u},{\mathbf w})=0\)。圖為 \({\mathbf b}_0,{\mathbf b}_1\) 張成的平面，可拖曳 \({\mathbf u}\)：藍線 \(\mathbb R{\mathbf w}\) 是<a href="#dg-prop-perp">正交補</a> \({\mathbf u}^\perp\) 與此平面的交集，它與 \({\mathbf u}\) 對稱於黃色的<a href="#dg-causal">光錐</a>，兩者在 \({\mathbf u}\) 類光時重合。</p>
<div class="fig"><svg id="l0" role="img" aria-label="平面上的向量 u、光錐，以及與 u 正交的直線"></svg><div>
<label for="u0"><span>\(u^0\)</span><output id="o0"></output></label><input type="range" id="u0" min="-4" max="4" step="0.1">
<label for="u1"><span>\(u^1\)</span><output id="o1"></output></label><input type="range" id="u1" min="-4" max="4" step="0.1">
<table><tbody><tr><th>\(g_p({\mathbf u},{\mathbf u})\)</th><td id="uu"></td></tr><tr><th>\(g_p({\mathbf w},{\mathbf w})\)</th><td id="ww"></td></tr></tbody></table>
<p id="l0s" aria-live="polite"></p></div></div></div></section>

<section id="gr-proper-time"><h2>3　閔考斯基時空中的固有時間</h2>
<div class="ex" id="gr-ex-dilation" data-toc="例 3.1　運動時鐘的固有時間"><p><b>例 3.1（運動時鐘的固有時間）</b>　設 \((\mathbb R^4,\eta)\) 為<a href="#gr-ex-minkowski">閔考斯基時空</a>，\({\mathbf x}:[a,b]\to\mathbb R^3\) 為光滑曲線，且對所有 \(t\in[a,b]\)，\(|{\mathbf x}'(t)|&lt;c\)。時鐘的世界線是 \(\gamma(t)=(ct,{\mathbf x}(t))\) 時，\(\eta(\boldsymbol\gamma'(t),\boldsymbol\gamma'(t))=-c^2+|{\mathbf x}'(t)|^2\)，代入<a href="#gr-axiom-3">公理 3</a> 得固有時間 \[ \tau=\int_a^b\sqrt{1-\frac{|{\mathbf x}'(t)|^2}{c^2}}\,dt\le b-a \] 等號成立的充分必要條件是 \({\mathbf x}\) 為常數。以等速率 \(v\) 運動時，\(\tau=(b-a)\sqrt{1-v^2/c^2}\)，這稱為時間膨脹（time dilation）。</p></div>
<div class="ex" id="gr-ex-twins" data-toc="例 3.2　雙生子"><p><b>例 3.2（雙生子的範例）</b>　在<a href="#gr-ex-minkowski">閔考斯基時空</a>中，甲靜止 10 年，乙以速率 \(v\) 直線離開 5 年，再以同樣的速率返回，兩人的世界線有相同的起點與終點。由<a href="#gr-ex-dilation">例 3.1</a>，甲的固有時間是 10 年，乙的固有時間是去程與回程之和，等於 \(10\sqrt{1-v^2/c^2}\) 年。圖的縱軸是 \(t\)（年），橫軸是距離（光年），直立的線是甲，折線是乙，線上的點是各自的時鐘每滿一年的事件，斜線是從起點出發的光。</p>
<div class="fig"><svg id="mu-svg" role="img" aria-label="雙生子的世界線，點標出各自每滿一年的固有時間"></svg><div>
<label for="mu-v"><span>\(v\)</span><output id="mu-ov"></output></label><input type="range" id="mu-v" min="0" max="0.98" step="0.01"><table><tbody><tr><th>甲的固有時間</th><td id="mu-1"></td></tr><tr><th>乙的固有時間</th><td id="mu-t"></td></tr></tbody></table></div></div></div>
<div class="ex" id="gr-ex-muon" data-toc="例 3.3　儲存環中緲子的壽命"><p><b>例 3.3（儲存環中緲子的壽命）</b>　緲子（muon）靜止時的平均壽命是 \(2.197\ \text{μs}\)，這是以它自己的固有時間計算的。1977 年歐洲核子研究組織（CERN）的實驗讓緲子在環中以等速率 \(v\) 繞圈，\(1/\sqrt{1-v^2/c^2}=29.33\)。由<a href="#gr-ex-dilation">例 3.1</a>，實驗室的時鐘量得的平均壽命應為 \[ 2.197\ \text{μs}\times29.33=64.4\ \text{μs} \] 帶正電的緲子測得 \(64.419\pm0.058\ \text{μs}\)［<a href="#gr-ref-2">2</a>］。緲子每繞一圈就回到出發的位置，與留在原處的時鐘相比，正是<a href="#gr-ex-twins">例 3.2</a> 的情形。</p></div></section>

<section id="gr-schwarzschild"><h2>4　史瓦西時空</h2>
<div class="def" id="gr-def-schwarzschild" data-toc="定義 4.1　史瓦西時空"><p><b>定義 4.1</b>　設 \(r_s>0\)，單位為長度。<b>史瓦西半徑</b>（Schwarzschild radius）為 \(r_s\) 的<b>史瓦西時空</b>（Schwarzschild spacetime）是 \(\mathbb R\times(r_s,\infty)\times S^2\) 帶有下列<a href="#dg-def-lorentz">勞侖茲度規</a> \(g\)：在座標 \((x^0,x^1,x^2,x^3)=(ct,r,\theta,\varphi)\) 下，其中 \((\theta,\varphi)\) 是 \(S^2\) 的球座標，分量矩陣是 \[ (g_{\mu\nu})=\begin{pmatrix}-\left(1-\frac{r_s}r\right)&0&0&0\\[2pt]0&\left(1-\frac{r_s}r\right)^{-1}&0&0\\[2pt]0&0&r^2&0\\[2pt]0&0&0&r^2\sin^2\theta\end{pmatrix} \] 這個時空的<b>質量</b>（mass）定義為 \(m=\frac{c^2r_s}{2G}\)，它與牛頓力學的質量的關係見<a href="#gr-ex-gravity">例 6.2</a>。</p></div>
<div class="thm" id="gr-thm-schwarzschild" data-toc="定理 4.2　真空解與伯克霍夫定理"><p><b>定理 4.2</b>　設 \(g\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的度規，\(r_s\) 為其史瓦西半徑。</p><ol>
<li>\(g\) 在座標 \((ct,r,\theta,\varphi)\) 下非零的<a href="#dg-christoffel">克氏符號</a>為 \[ \begin{gathered}\Gamma^0_{01}=\Gamma^0_{10}=\frac{r_s}{2r(r-r_s)},\quad\Gamma^1_{00}=\frac{r_s(r-r_s)}{2r^3},\quad\Gamma^1_{11}=-\frac{r_s}{2r(r-r_s)}\\ \Gamma^1_{22}=-(r-r_s),\quad\Gamma^1_{33}=-(r-r_s)\sin^2\theta,\quad\Gamma^2_{33}=-\sin\theta\cos\theta\\ \Gamma^2_{12}=\Gamma^2_{21}=\Gamma^3_{13}=\Gamma^3_{31}=\frac1r,\quad\Gamma^3_{23}=\Gamma^3_{32}=\frac{\cos\theta}{\sin\theta}\end{gathered} \] 由此算出<a href="#dg-def-ricci">里奇曲率</a>為零，所以 \(g\) 滿足能量動量張量與宇宙學常數皆為零的<a href="#gr-axiom-4">場方程式</a>。</li>
<li>伯克霍夫定理（Birkhoff's theorem）：宇宙學常數為零時，球對稱星體外部的真空區域，等距於某個史瓦西時空在 \(r>R\) 的部分，\(R\) 是星體表面的 \(r\) 座標［<a href="#gr-ref-1">1</a>，Ch. 7］。該史瓦西時空的質量稱為星體的<b>質量</b>。</li></ol></div>
<div class="ex" id="gr-ex-static-clock" data-toc="例 4.3　不同高度的兩個時鐘"><p><b>例 4.3（不同高度的兩個時鐘）</b>　設 \(r_s\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的史瓦西半徑。時鐘停在 \(r=R\)，\(\theta,\varphi\) 不變，\(t\) 從 \(a\) 到 \(b\) 時，由<a href="#gr-axiom-3">公理 3</a>，它的固有時間是 \[ \tau(R)=(b-a)\sqrt{1-\frac{r_s}R} \] 所以位置越高的時鐘走得越快。設 \(h>0\) 遠小於 \(R\)，則 \[ \frac{\tau(R+h)}{\tau(R)}-1\approx\frac{r_s\,h}{2R^2} \] 在地球表面，\(R=6.371\times10^6\ \mathrm m\)，\(r_s=8.87\times10^{-3}\ \mathrm m\)。</p><ul>
<li>\(h=0.33\ \mathrm m\) 時，計算值是 \(3.6\times10^{-17}\)。2010 年以兩個鋁離子光學原子鐘測得 \((4.1\pm1.6)\times10^{-17}\)［<a href="#gr-ref-3">3</a>］。</li>
<li>\(h=452.6\ \mathrm m\) 時，計算值是 \(4.95\times10^{-14}\)。2018 年在東京晴空塔以兩個鍶光晶格鐘測得 \(4.93\times10^{-14}\)。兩者的差異主要來自把地球當成不自轉的球；改用當地實測的重力加速度計算後，測量值與理論值的相對差異是 \((1.4\pm9.1)\times10^{-5}\)［<a href="#gr-ref-8">8</a>，§4.2］。</li></ul></div></section>

<section id="gr-orbits"><h2>5　史瓦西時空的測地線</h2>
<div class="thm" id="gr-prop-orbit" data-toc="命題 5.1　軌道方程式"><p><b>命題 5.1</b>　設 \(\gamma\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的<a href="#dg-geodesic">測地線</a>，參數為 \(\lambda\)，\(r_s\) 為史瓦西半徑，\(g\) 為度規。旋轉球座標，可使 \(\gamma\) 落在 \(\theta=\frac\pi2\)［<a href="#gr-ref-1">1</a>，Ch. 7］。沿 \(\gamma\)，以下三個量為常數（<a href="#dg-prop-conserved">微分幾何命題 3.6</a>、<a href="#dg-thm-geodesic">定理 3.5</a>）： \[ E=\left(1-\frac{r_s}r\right)c\,\frac{dt}{d\lambda},\qquad L=r^2\,\frac{d\varphi}{d\lambda},\qquad\kappa=-g(\boldsymbol\gamma',\boldsymbol\gamma') \] 代入 \(g(\boldsymbol\gamma',\boldsymbol\gamma')\) 的分量表示式，得 \[ \left(\frac{dr}{d\lambda}\right)^2=E^2-\left(1-\frac{r_s}r\right)\left(\kappa+\frac{L^2}{r^2}\right) \] \(L\ne0\) 時，\(u=\frac1r\) 作為 \(\varphi\) 的函數滿足 \[ \frac{d^2u}{d\varphi^2}+u=\frac{\kappa\,r_s}{2L^2}+\frac32\,r_s\,u^2 \] \(\gamma\) 為質點的世界線，且 \(\lambda\) 為固有時間時，\(\kappa=c^2\)；\(\gamma\) 為光的世界線時，\(\kappa=0\)。</p></div>
<div class="ex" id="gr-ex-standing" data-toc="例 5.2　站在地面的人不是自由落體"><p><b>例 5.2（站在地面的人不是自由落體）</b>　設 \(r_s\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的史瓦西半徑，人停在 \(r=R\)，\(\theta,\varphi\) 不變，世界線 \(\gamma\) 以固有時間為參數。\(\boldsymbol\gamma'\) 只有第 \(0\) 個分量不為零，由<a href="#gr-thm-schwarzschild">定理 4.2</a> 的 \(\Gamma^1_{00}\) 得 \[ \nabla_{\boldsymbol\gamma'}\boldsymbol\gamma'=\frac{c^2r_s}{2R^2}\,\frac{\boldsymbol\partial}{\boldsymbol\partial r}\ne0 \] 所以 \(\gamma\) 不是<a href="#dg-geodesic">測地線</a>。代入地球的 \(r_s=8.87\times10^{-3}\ \mathrm m\)、\(R=6.371\times10^6\ \mathrm m\)，係數是 \(9.82\ \mathrm{m/s^2}\)，方向朝外，這是地面對人的支撐力造成的加速度。放在地面上的加速度計讀數約為 \(9.8\ \mathrm{m/s^2}\)，自由落下的加速度計讀數為零。</p></div>
<div class="ex" id="gr-ex-drop" data-toc="例 5.3　落塔中的自由落體"><p><b>例 5.3（落塔中的自由落體）</b>　設 \(r_s\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的史瓦西半徑。在<a href="#gr-prop-orbit">命題 5.1</a> 中取 \(\kappa=c^2\)、\(L=0\)，得到沿半徑方向運動的質點，再對固有時間 \(\tau\) 微分，得 \[ \left(\frac{dr}{d\tau}\right)^2=E^2-c^2\left(1-\frac{r_s}r\right),\qquad\frac{d^2r}{d\tau^2}=-\frac{c^2r_s}{2r^2} \] 從靜止落下一段遠小於 \(r\) 的高度 \(h\)，所需的時間約為 \(\sqrt{2h/a}\)，\(a=\frac{c^2r_s}{2r^2}\)。</p><ul><li>德國不來梅的落塔讓實驗艙在真空管中落下 \(110\ \mathrm m\)。取 \(a=9.81\ \mathrm{m/s^2}\)，計算值是 \(4.74\ \mathrm s\)，實際的落下時間也是 \(4.74\ \mathrm s\)［<a href="#gr-ref-9">9</a>］。艙內的物體沿著幾乎相同的測地線運動，所以呈現失重。</li><li>方程式中沒有落下物體的質量與材料，所以所有物體落下的加速度相同。衛星 MICROSCOPE 比較鈦合金與鉑合金，測得兩者加速度的相對差異是 \((-1.5\pm2.3\pm1.5)\times10^{-15}\)，兩個誤差依序是統計誤差與系統誤差［<a href="#gr-ref-10">10</a>］。</li></ul></div>
<div class="ex" id="gr-ex-satellite" data-toc="例 5.4　衛星上的時鐘"><p><b>例 5.4（衛星上的時鐘）</b>　設 \(m,r_s\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的質量與史瓦西半徑，\(R>\frac32r_s\)。在<a href="#gr-prop-orbit">命題 5.1</a> 中取 \(\kappa=c^2\) 與常數 \(r=R\)，得圓軌道 \[ \left(\frac{d\varphi}{dt}\right)^2=\frac{c^2r_s}{2R^3}=\frac{Gm}{R^3},\qquad\frac{d\tau}{dt}=\sqrt{1-\frac{3r_s}{2R}} \] 其中 \(\tau\) 是衛星的固有時間。設軌道一圈使 \(t\) 增加 \(P\)，則 \(r_s=\frac{8\pi^2R^3}{c^2P^2}\)，所以史瓦西半徑可以由軌道的半徑與週期測出；導航衛星的 \(R=2.656\times10^7\ \mathrm m\)、\(P=43082\ \mathrm s\) 給出地球的 \(r_s=8.87\times10^{-3}\ \mathrm m\)。</p><p>設地面時鐘停在 \(r=R_0\)，由<a href="#gr-ex-static-clock">例 4.3</a>，衛星時鐘與地面時鐘的快慢比是 \(\sqrt{1-\frac{3r_s}{2R}}\big/\sqrt{1-\frac{r_s}{R_0}}\)。1977 年的導航衛星 NTS-2 軌道半徑約 \(2.66\times10^7\ \mathrm m\)，取 \(R_0=6.371\times10^6\ \mathrm m\)，此比值減 1 為 \(4.46\times10^{-10}\)，測得 \(4.425\times10^{-10}\)［<a href="#gr-ref-4">4</a>，§5］。這相當於衛星時鐘每天快約 \(38\ \text{μs}\)，光在這段時間走 11 公里，所以衛星定位必須修正。圖的橫軸是高度（公里），縱軸是比地面時鐘每天多走的時間（微秒）；藍線是圓軌道上的時鐘，灰線是停在同一高度的時鐘。</p>
<div class="fig"><svg id="ck-svg" role="img" aria-label="衛星時鐘每天比地面時鐘多走的時間隨高度的變化"></svg><div>
<label for="ck-h"><span>高度</span><output id="ck-o"></output></label><input type="range" id="ck-h" min="200" max="36000" step="100"><table><tbody><tr><th>停在此高度的時鐘</th><td id="ck-s"></td></tr><tr><th>圓軌道上的時鐘</th><td id="ck-c"></td></tr></tbody></table></div></div></div>
<div class="ex" id="gr-ex-perihelion" data-toc="例 5.5　水星近日點的進動"><p><b>例 5.5（水星近日點的進動）</b>　設 \(m,r_s\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的質量與史瓦西半徑。在<a href="#gr-prop-orbit">命題 5.1</a> 中取 \(\kappa=c^2\)，並設 \(p=\frac{L^2}{Gm}\)，方程式成為 \[ \frac{d^2u}{d\varphi^2}+u=\frac1p+\frac32\,r_s\,u^2 \] 去掉最後一項，解是牛頓力學的橢圓 \(u=\frac{1+e\cos\varphi}p\)，\(e\) 為離心率，半長軸 \(a=\frac p{1-e^2}\)。最後一項使相鄰兩次近日點的 \(\varphi\) 相差超過 \(2\pi\)，到 \(\frac{r_s}p\) 的一階，超過的角度是［<a href="#gr-ref-1">1</a>，Ch. 7］ \[ \Delta\varphi=\frac{3\pi r_s}p=\frac{6\pi Gm}{c^2a(1-e^2)} \]</p><ul>
<li>水星：\(a=5.79\times10^{10}\ \mathrm m\)，\(e=0.206\)，週期 \(88.0\) 天，太陽的 \(r_s=2.95\times10^3\ \mathrm m\)，算出每世紀 \(43''\)。扣除其他行星的影響後，觀測值也是每世紀 \(43''\)［<a href="#gr-ref-5">5</a>，§3］。</li>
<li>銀河系中心黑洞旁的恆星 S2：\(m=4.26\times10^6\) 倍太陽質量，\(a=1.54\times10^{14}\ \mathrm m\)，\(e=0.885\)，算出每圈 \(12'\)。2020 年的觀測值是理論值的 \(1.10\pm0.19\) 倍［<a href="#gr-ref-6">6</a>］。</li></ul>
<p>圖為方程式在 \(e=0.5\) 時的數值解，共六圈，紅點是每一圈的近日點。水星的 \(\frac{r_s}p\) 只有 \(5\times10^{-8}\)，圖中的值是放大後的。</p>
<div class="fig"><svg id="pr-svg" role="img" aria-label="近日點逐圈前進的軌道"></svg><div>
<label for="pr-k"><span>\(r_s/p\)</span><output id="pr-o"></output></label><input type="range" id="pr-k" min="0" max="0.1" step="0.002"><table><tbody><tr><th>每圈進動（數值解）</th><td id="pr-n"></td></tr><tr><th>每圈進動（一階公式 \(3\pi r_s/p\)）</th><td id="pr-a"></td></tr></tbody></table></div></div></div>
<div class="ex" id="gr-ex-deflection" data-toc="例 5.6　星光經過太陽時的偏折"><p><b>例 5.6（星光經過太陽時的偏折）</b>　設 \(m,r_s\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的質量與史瓦西半徑。在<a href="#gr-prop-orbit">命題 5.1</a> 中取 \(\kappa=0\)，方程式成為 \[ \frac{d^2u}{d\varphi^2}+u=\frac32\,r_s\,u^2 \] 去掉右邊，解是直線 \(u=\frac{\sin\varphi}b\)，\(b\) 是直線到中心的距離。右邊使光偏向中心，到 \(\frac{r_s}b\) 的一階，偏折角是［<a href="#gr-ref-5">5</a>］ \[ \delta=\frac{2r_s}b=\frac{4Gm}{c^2b} \] 光掠過太陽表面時，\(b=6.96\times10^8\ \mathrm m\)，\(\delta=1.75''\)。1919 年日食時，兩支觀測隊測得 \(1.98''\pm0.12''\) 與 \(1.61''\pm0.30''\)［<a href="#gr-ref-7">7</a>］；後來以無線電波測得的偏折角，與理論值相差不到萬分之二［<a href="#gr-ref-5">5</a>，§4］。圖為方程式的數值解，實心圓的半徑是 \(r_s\)，虛線是沒有偏折的直線。</p>
<div class="fig"><svg id="li-svg" role="img" aria-label="光線經過質量附近時的偏折"></svg><div>
<label for="li-b"><span>\(b/r_s\)</span><output id="li-o"></output></label><input type="range" id="li-b" min="2.7" max="12" step="0.1"><table><tbody><tr><th>偏折角（數值解）</th><td id="li-n"></td></tr><tr><th>偏折角（一階公式 \(2r_s/b\)）</th><td id="li-a"></td></tr></tbody></table></div></div>
<p>下圖是三維空間中的 16 條光線。它們從遠處平行射來，與通過球心的軸距離都是 \(b\)，球的半徑是 \(r_s\)，虛線是沒有偏折的直線。由<a href="#gr-prop-orbit">命題 5.1</a>，每條光線都留在通過球心的一個平面上，所以這些光線在球的後方交會於軸上。在交會處的觀察者會看到光源成為一個環，稱為愛因斯坦環（Einstein ring）。</p>
<div class="fig"><svg id="l3-svg" role="img" aria-label="一圈平行光線經過球體附近時的三維軌跡，可拖曳旋轉" style="cursor:grab;touch-action:pan-y"></svg><div>
<label for="l3-b"><span>\(b/r_s\)</span><output id="l3-bo"></output></label><input type="range" id="l3-b" min="2.7" max="12" step="0.1">
<label for="l3-y"><span>旋轉</span><output id="l3-yo"></output></label><input type="range" id="l3-y" min="-180" max="180" step="1">
<label for="l3-p"><span>俯角</span><output id="l3-po"></output></label><input type="range" id="l3-p" min="-90" max="90" step="1"></div></div></div>
<div class="ex" id="gr-ex-shadow" data-toc="例 5.7　黑洞的陰影"><p><b>例 5.7（黑洞的陰影）</b>　設 \(r_s\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的史瓦西半徑。在<a href="#gr-prop-orbit">命題 5.1</a> 中取 \(\kappa=0\) 與常數 \(r=R\)，得 \(R=\frac32r_s\)，所以光可以在這個半徑上繞圓。從遠處射來的光，以 \(b=\frac{|L|}E\) 表示入射直線到中心的距離；繞圓的光所對應的值是 \[ b_c=\frac R{\sqrt{1-r_s/R}}=\frac{3\sqrt3}2\,r_s \] \(b&lt;b_c\) 的光會到達 \(r=r_s\) 而不再回到遠處。因此距離 \(D\) 遠大於 \(r_s\) 的觀察者，會看到黑洞的位置有一個角直徑為 \(\frac{2b_c}D=\frac{3\sqrt3\,r_s}D\) 的暗區，稱為陰影（shadow）。銀河系中心黑洞的質量由恆星軌道測得為 \(4.26\times10^6\) 倍太陽質量，所以 \(r_s=1.26\times10^{10}\ \mathrm m\)；距離為 \(D=2.54\times10^{20}\ \mathrm m\)［<a href="#gr-ref-6">6</a>］。算出的角直徑是 \(53\) 微角秒，2022 年事件視界望遠鏡測得 \(48.7\pm7.0\) 微角秒［<a href="#gr-ref-11">11</a>］。計算時假設黑洞不自轉。在<a href="#gr-ex-deflection">例 5.6</a> 的圖中把 \(b/r_s\) 調到接近 \(\frac{3\sqrt3}2\approx2.60\)，可以看到光繞過中心。</p></div>
<div class="ex" id="gr-ex-infall" data-toc="例 5.8　掉進黑洞的時間"><p><b>例 5.8（掉進黑洞的時間）</b>　設 \(r_s\) 為<a href="#gr-def-schwarzschild">史瓦西時空</a>的史瓦西半徑。在<a href="#gr-prop-orbit">命題 5.1</a> 中取 \(\kappa=c^2\)、\(L=0\)、\(E=c\)，這是從無窮遠處由靜止落下的質點，固有時間 \(\tau\) 與座標 \(t\) 滿足 \[ \frac{dr}{d\tau}=-c\sqrt{\frac{r_s}r},\qquad\frac{dr}{dt}=-c\left(1-\frac{r_s}r\right)\sqrt{\frac{r_s}r} \] 從 \(r=r_0\) 落到 \(r=r_s\)，固有時間是 \[ \frac{2}{3c\sqrt{r_s}}\left(r_0^{3/2}-r_s^{3/2}\right) \] 這是有限的值，但 \(r\to r_s\) 時 \(t\to\infty\)。\(t\) 是停在遠處的時鐘所量的時間，所以遠處的觀察者永遠等不到質點到達 \(r_s\)，質點自己卻在有限的時間內到達。對銀河系中心的黑洞，\(r_0=10r_s\) 時固有時間是 \(857\) 秒，約 \(14\) 分鐘。圖以這個黑洞為例，橫軸是 \(r/r_s\)，縱軸是從 \(10r_s\) 起經過的時間（秒），藍線是固有時間，紅線是 \(t\)。</p>
<div class="fig"><svg id="in-svg" role="img" aria-label="落向黑洞時固有時間與座標時間隨半徑的變化"></svg><div>
<label for="in-r"><span>\(r/r_s\)</span><output id="in-o"></output></label><input type="range" id="in-r" min="1.001" max="10" step="0.001"><table><tbody><tr><th>質點的固有時間</th><td id="in-p"></td></tr><tr><th>遠處時鐘的時間 \(t\)</th><td id="in-t"></td></tr></tbody></table></div></div></div>
<div class="thm" id="gr-thm-extension" data-toc="定理 5.9　延伸到史瓦西半徑以內"><p><b>定理 5.9</b>　設 \(r_s>0\)，\(\widetilde M=\mathbb R\times(0,\infty)\times S^2\) 帶有下列度規 \(\widetilde g\)：在座標 \((x^0,x^1,x^2,x^3)=(w,r,\theta,\varphi)\) 下，其中 \(w\) 的單位是長度，\((\theta,\varphi)\) 是 \(S^2\) 的球座標，分量矩陣是 \[ (\widetilde g_{\mu\nu})=\begin{pmatrix}-\left(1-\frac{r_s}r\right)&1&0&0\\[2pt]1&0&0&0\\[2pt]0&0&r^2&0\\[2pt]0&0&0&r^2\sin^2\theta\end{pmatrix} \]</p><ol>
<li>\(\widetilde g\) 在整個 \(\widetilde M\) 上是光滑的<a href="#dg-def-lorentz">勞侖茲度規</a>，<a href="#dg-def-ricci">里奇曲率</a>為零。</li>
<li>令 \(w=ct+r+r_s\ln\!\left(\frac r{r_s}-1\right)\)，則 \(\widetilde M\) 中 \(r>r_s\) 的部分等距於史瓦西半徑為 \(r_s\) 的<a href="#gr-def-schwarzschild">史瓦西時空</a>。</li>
<li>往 \(r=0\) 的方向，時空無法再延伸，即使只要求度規連續［<a href="#gr-ref-20">20</a>］。</li></ol></div>
<div class="ex" id="gr-ex-inside" data-toc="例 5.10　穿過史瓦西半徑之後"><p><b>例 5.10（穿過史瓦西半徑之後）</b>　設 \(r_s\) 為史瓦西半徑。<a href="#gr-ex-infall">例 5.8</a> 的質點在<a href="#gr-thm-extension">定理 5.9</a> 的 \(\widetilde M\) 中穿過 \(r=r_s\) 後繼續沿<a href="#dg-geodesic">測地線</a>前進，仍然滿足 \(\frac{dr}{d\tau}=-c\sqrt{\frac{r_s}r}\)，所以從 \(r_s\) 到 \(r\to0\) 的固有時間是 \(\frac{2r_s}{3c}\)。對銀河系中心的黑洞，這是 \(28\) 秒。\(r=0\) 稱為奇異點（singularity），質點的世界線在此終止。</p></div></section>

<section id="gr-newton"><h2>6　牛頓極限</h2>
<div class="thm" id="gr-prop-newton" data-toc="命題 6.1　弱重力場"><p><b>命題 6.1</b>　設 \(V\subseteq\mathbb R^3\) 為開集，\(\Phi:V\to\mathbb R\) 光滑且 \(|\Phi|&lt;\frac{c^2}2\)，\(g\) 為 \(\mathbb R\times V\) 上的度規，在座標 \((x^0,x^1,x^2,x^3)\)、\(x^0=ct\) 下，分量矩陣是 \[ (g_{\mu\nu})=\begin{pmatrix}-\left(1+\frac{2\Phi}{c^2}\right)&0&0&0\\[4pt]0&1-\frac{2\Phi}{c^2}&0&0\\[4pt]0&0&1-\frac{2\Phi}{c^2}&0\\[4pt]0&0&0&1-\frac{2\Phi}{c^2}\end{pmatrix} \] 固定 \(\Phi\) 與質點的初始位置和速度，把下列各量對 \(\frac1{c^2}\) 展開［<a href="#gr-ref-1">1</a>，Ch. 4］：</p><ol>
<li><a href="#gr-axiom-2">自由落體</a>的世界線以 \(t\) 為參數時，對 \(i=1,2,3\)， \[ \frac{d^2x^i}{dt^2}=-\frac{\partial\Phi}{\partial x^i}+O\!\left(\frac1{c^2}\right) \]</li>
<li>設 \(\mathrm{Ric},S\) 為 \(g\) 的<a href="#dg-def-ricci">里奇曲率與純量曲率</a>，則 \(\mathrm{Ric}-\frac12S\,g\) 的 \(00\) 分量為 \[ \frac2{c^2}\sum_{i=1}^3\frac{\partial^2\Phi}{\partial(x^i)^2}+O\!\left(\frac1{c^4}\right) \] 其他分量都是 \(O\!\left(\frac1{c^4}\right)\)。</li></ol></div>
<p id="gr-coupling" data-toc="場方程式的係數">設 \(\Phi\) 與 \(g\) 如<a href="#gr-prop-newton">命題 6.1</a>，物質靜止，能量動量張量的分量到最低階只有 \(T_{00}\) 不為零。\(\rho=\frac{T_{00}}{c^2}\) 稱為物質的密度，它包含所有形式的能量。宇宙學常數為零時，<a href="#gr-axiom-4">場方程式</a>的 \(00\) 分量到最低階是 \[ \frac2{c^2}\sum_{i=1}^3\frac{\partial^2\Phi}{\partial(x^i)^2}=\frac{8\pi G}{c^4}\,\rho c^2,\qquad\text{所以}\qquad\sum_{i=1}^3\frac{\partial^2\Phi}{\partial(x^i)^2}=4\pi G\rho \] 這是牛頓力學中重力位（gravitational potential）\(\Phi\) 的方程式，<a href="#gr-prop-newton">命題 6.1</a> 的第一項則是牛頓的運動方程式。場方程式的係數若換成另一個常數，就得不到 \(4\pi G\rho\)，所以係數必須是 \(\frac{8\pi G}{c^4}\)。</p>
<div class="ex" id="gr-ex-gravity" data-toc="例 6.2　地球表面的重力加速度"><p><b>例 6.2（地球表面的重力加速度）</b>　在牛頓力學中，質量 \(m\) 的球對稱星體外部的<a href="#gr-coupling">重力位</a>是 \(\Phi=-\frac{Gm}r\)。代入<a href="#gr-prop-newton">命題 6.1</a> 得 \(g_{00}=-\left(1-\frac{2Gm}{c^2r}\right)\)，與質量 \(m\) 的<a href="#gr-def-schwarzschild">史瓦西時空</a>的 \(g_{00}\) 相同，所以定義 4.1 的質量在牛頓極限下就是牛頓力學的質量。由<a href="#gr-prop-newton">命題 6.1</a>，自由落體的加速度大小是 \(\frac{Gm}{r^2}\)。代入地球的 \(m=5.97\times10^{24}\ \mathrm{kg}\)、\(r=6.371\times10^6\ \mathrm m\)，得 \(9.82\ \mathrm{m/s^2}\)；實際測得的值隨緯度從赤道的 \(9.78\ \mathrm{m/s^2}\) 增加到兩極的 \(9.83\ \mathrm{m/s^2}\)，差異來自地球的自轉與扁率。</p></div></section>

<section id="gr-cosmos"><h2>7　膨脹的宇宙</h2>
<div class="thm" id="gr-thm-friedmann" data-toc="定理 7.1　弗里德曼方程式"><p><b>定理 7.1</b>　設 \(I\subseteq\mathbb R\) 為開區間，\(a:I\to(0,\infty)\) 光滑，\(M=\{(x^0,x^1,x^2,x^3)\in\mathbb R^4\mid x^0/c\in I\}\)，\(t=x^0/c\)，\(g\) 為 \(M\) 上的度規，分量矩陣是 \[ (g_{\mu\nu})=\begin{pmatrix}-1&0&0&0\\0&a(t)^2&0&0\\0&0&a(t)^2&0\\0&0&0&a(t)^2\end{pmatrix} \] \(a\) 稱為<b>尺度因子</b>（scale factor）。</p><ol>
<li>\((x^1,x^2,x^3)\) 為常數的曲線是類時<a href="#dg-geodesic">測地線</a>，固有時間是 \(t\)。沿這種世界線運動的觀察者稱為<b>共動觀察者</b>（comoving observer）。</li>
<li>設物質是速度為 \(\frac{\boldsymbol\partial}{\boldsymbol\partial t}\) 的<a href="#gr-def-dust">塵埃</a>，密度 \(\rho\) 只與 \(t\) 有關，\(\Lambda\) 為宇宙學常數。\(g\) 滿足<a href="#gr-axiom-4">場方程式</a>的充分必要條件是 \[ \left(\frac{a'}a\right)^2=\frac{8\pi G}3\rho+\frac{\Lambda c^2}3,\qquad\frac{2a''}a+\left(\frac{a'}a\right)^2=\Lambda c^2 \] 第一式稱為弗里德曼方程式（Friedmann equation）。此時 \(\rho a^3\) 是常數［<a href="#gr-ref-1">1</a>，Ch. 8］。</li></ol></div>
<div class="ex" id="gr-ex-redshift" data-toc="例 7.2　遠方超新星變慢"><p><b>例 7.2（遠方超新星變慢）</b>　設 \(a\) 為<a href="#gr-thm-friedmann">定理 7.1</a> 的尺度因子。沿 \(x^1\) 方向前進的光滿足 \(\frac{dx^1}{dt}=\frac c{a(t)}\)。兩個共動觀察者的座標距離不變，所以甲在 \(t_1\) 與 \(t_1+\delta_1\) 發出的兩道光，到達乙的時刻 \(t_0\) 與 \(t_0+\delta_0\) 滿足 \(\int_{t_1}^{t_1+\delta_1}\frac{dt}{a(t)}=\int_{t_0}^{t_0+\delta_0}\frac{dt}{a(t)}\)。\(\delta_1,\delta_0\) 很短時， \[ \frac{\delta_0}{\delta_1}=\frac{a(t_0)}{a(t_1)} \] 取 \(\delta_1\) 為光的週期，可知波長也放大同樣的倍數。這個倍數記為 \(1+z\)，\(z\) 稱為<b>紅移</b>（redshift），可以由光譜測出。Ia 型超新星爆發後變暗的過程大致相同，所以紅移為 \(z\) 的超新星，看起來變暗的時間應該是原本的 \(1+z\) 倍。2024 年暗能量巡天（Dark Energy Survey）以 1504 顆、紅移約 \(0.1\) 到 \(1.2\) 的超新星，假設倍數是 \((1+z)^b\)，測得 \(b=1.003\pm0.005\pm0.010\)，兩個誤差依序是統計誤差與系統誤差［<a href="#gr-ref-12">12</a>］；理論值是 \(b=1\)。</p></div>
<div class="ex" id="gr-ex-age" data-toc="例 7.3　宇宙的年齡"><p><b>例 7.3（宇宙的年齡）</b>　設 \(a,\rho,\Lambda\) 滿足<a href="#gr-thm-friedmann">定理 7.1</a> 的方程式，\(t_0\) 為現在，\(a'(t_0)>0\)。令 \(H_0=\frac{a'(t_0)}{a(t_0)}\)，稱為哈伯常數（Hubble constant）；令 \(\Omega_m=\frac{8\pi G\rho(t_0)}{3H_0^2}\)。\(0&lt;\Omega_m&lt;1\) 時，方程式的解是 \[ \frac{a(t)}{a(t_0)}=\left(\frac{\Omega_m}{1-\Omega_m}\right)^{1/3}\sinh^{2/3}\!\left(\frac32\sqrt{1-\Omega_m}\,H_0\,t\right),\qquad\Lambda=\frac{3(1-\Omega_m)H_0^2}{c^2} \] 其中 \(t\) 的起點取在 \(a\to0\)、\(\rho\to\infty\) 的時刻，這個時刻稱為<b>大霹靂</b>（Big Bang）。由 \(a(t)=a(t_0)\) 解出現在的年齡 \[ t_0=\frac2{3H_0\sqrt{1-\Omega_m}}\,\sinh^{-1}\!\sqrt{\frac{1-\Omega_m}{\Omega_m}} \]</p><ul>
<li>普朗克衛星由宇宙微波背景輻射得到 \(H_0=67.4\pm0.5\ \mathrm{km/s/Mpc}\)、\(\Omega_m=0.315\pm0.007\)［<a href="#gr-ref-13">13</a>］，\(1\ \mathrm{Mpc}=3.086\times10^{22}\ \mathrm m\)。代入得 \(t_0=138\) 億年，\(\Lambda=1.09\times10^{-52}\ \mathrm{m^{-2}}\)。</li>
<li>銀河系最老的球狀星團，由恆星演化算出的年齡是 \(133.2\pm1\pm5\) 億年［<a href="#gr-ref-14">14</a>］，比 \(138\) 億年短，兩者相容。</li>
<li>\(\Lambda=0\) 時 \(\Omega_m=1\)，\(t_0=\frac2{3H_0}=97\) 億年，比最老的恆星年輕，與觀測矛盾。</li></ul>
<p>圖的橫軸是與現在相距的時間（億年），縱軸是 \(\frac{a(t)}{a(t_0)}\)，\(H_0\) 固定為 \(67.4\ \mathrm{km/s/Mpc}\)。藍線是上式的解，它在左端碰到橫軸的位置是大霹靂；直立的虛線是最老的球狀星團形成的時刻。</p>
<div class="fig"><svg id="fr-svg" role="img" aria-label="尺度因子隨時間的變化"></svg><div>
<label for="fr-m"><span>\(\Omega_m\)</span><output id="fr-o"></output></label><input type="range" id="fr-m" min="0.05" max="1" step="0.005"><table><tbody><tr><th>宇宙的年齡</th><td id="fr-t"></td></tr><tr><th>現在的膨脹（\(a''(t_0)\) 的正負）</th><td id="fr-a"></td></tr></tbody></table></div></div></div></section>

<section id="gr-waves"><h2>8　重力波</h2>
<div class="thm" id="gr-thm-wave" data-toc="定理 8.1　平面重力波"><p><b>定理 8.1</b>　設 \(I\subseteq\mathbb R\) 為開區間，\(F,H:I\to(0,\infty)\) 光滑，\(M=\{(x^0,x^1,x^2,x^3)\in\mathbb R^4\mid x^0-x^1\in I\}\)，\(x^0=ct\)，\(g\) 為 \(M\) 上的度規，分量矩陣是 \[ (g_{\mu\nu})=\begin{pmatrix}-1&0&0&0\\0&1&0&0\\0&0&F(x^0-x^1)^2&0\\0&0&0&H(x^0-x^1)^2\end{pmatrix} \] \(g\) 滿足能量動量張量與宇宙學常數皆為零的<a href="#gr-axiom-4">場方程式</a>的充分必要條件是 \[ \frac{F''}F+\frac{H''}H=0 \] 此時 \(g\) 稱為<b>平面重力波</b>（plane gravitational wave）。\(x^1,x^2,x^3\) 為常數的曲線是類時<a href="#dg-geodesic">測地線</a>，固有時間是 \(t\)。</p></div>
<p id="gr-strain" data-toc="重力波的應變">取 \(F=1+\frac h2\)，\(h:I\to\mathbb R\) 光滑且遠小於 1，則 \(H=1-\frac h2\) 滿足<a href="#gr-thm-wave">定理 8.1</a> 的方程式到 \(h\) 的一階。\(h\) 稱為重力波的<b>應變</b>（strain）。在 \(x^1\) 相同的平面上，\(x^2\) 方向的距離乘以 \(1+\frac h2\)，\(x^3\) 方向的距離乘以 \(1-\frac h2\)。圖是這個平面上原本排成一個圓的自由落體，虛線是 \(h=0\) 時的位置；重力波是 \(h=A\cos\phi\)，\(\phi\) 是相位。</p>
<div class="fig" style="margin-bottom:24px"><svg id="gw-svg" role="img" aria-label="重力波使一圈自由落體輪流往兩個方向拉長"></svg><div>
<label for="gw-p"><span>\(\phi\)</span><output id="gw-po"></output></label><input type="range" id="gw-p" min="0" max="360" step="5">
<label for="gw-a"><span>\(A\)</span><output id="gw-ao"></output></label><input type="range" id="gw-a" min="0" max="0.6" step="0.02"><table><tbody><tr><th>\(x^2\) 方向的直徑（原本是 1）</th><td id="gw-x"></td></tr><tr><th>\(x^3\) 方向的直徑（原本是 1）</th><td id="gw-y"></td></tr></tbody></table></div></div>
<div class="ex" id="gr-ex-ligo" data-toc="例 8.2　直接測得重力波"><p><b>例 8.2（直接測得重力波）</b>　雷射干涉儀 LIGO 有兩條互相垂直、長 \(4\ \mathrm{km}\) 的臂。<a href="#gr-strain">應變</a>為 \(h\) 的重力波垂直穿過干涉儀，且兩臂沿 \(x^2,x^3\) 方向時，兩臂的長度差是 \(h\times4\ \mathrm{km}\)。</p><ul>
<li>2015 年的重力波 GW150914 來自兩個黑洞的合併，應變最大是 \(1.0\times10^{-21}\)［<a href="#gr-ref-15">15</a>］，長度差是 \(4\times10^{-18}\ \mathrm m\)，約為質子半徑的兩百分之一。</li>
<li>由<a href="#gr-thm-wave">定理 8.1</a>，\(F,H\) 是 \(ct-x^1\) 的函數，所以重力波以光速前進。2017 年，兩顆中子星合併產生的重力波 GW170817 與伽瑪射線先後到達地球，只相差 \(1.74\pm0.05\) 秒。由此得到重力波速率與光速的差，介於光速的 \(-3\times10^{-15}\) 倍與 \(7\times10^{-16}\) 倍之間［<a href="#gr-ref-16">16</a>］。</li></ul></div>
<div class="ex" id="gr-ex-pulsar" data-toc="例 8.3　雙脈衝星的軌道縮小"><p><b>例 8.3（互繞的中子星因重力波而靠近）</b>　兩顆星互繞時放出重力波，軌道因此失去能量而縮小，週期變短。設兩星的質量為 \(m_1,m_2\)，軌道週期為 \(P\)，離心率為 \(e\)，週期的變化率在最低階是［<a href="#gr-ref-17">17</a>］ \[ \frac{dP}{dt}=-\frac{192\pi}{5c^5}\left(\frac{2\pi G}P\right)^{5/3}\frac{1+\frac{73}{24}e^2+\frac{37}{96}e^4}{(1-e^2)^{7/2}}\,\frac{m_1m_2}{(m_1+m_2)^{1/3}} \] 脈衝星 PSR B1913+16 與另一顆中子星互繞，\(m_1,m_2\) 是太陽質量的 \(1.438\) 倍與 \(1.390\) 倍，\(P=27907\) 秒，\(e=0.617\)。算出 \(\frac{dP}{dt}=-2.40\times10^{-12}\)，也就是週期每年縮短 \(76\ \text{μs}\)。扣除銀河系內相對加速度的影響後，觀測值是理論值的 \(0.9983\pm0.0016\) 倍［<a href="#gr-ref-17">17</a>］。</p></div></section>

<section id="gr-kerr"><h2>9　自轉的黑洞</h2>
<div class="def" id="gr-def-kerr" data-toc="定義 9.1　克爾時空"><p><b>定義 9.1</b>　設 \(r_s>0\)、\(0\le\alpha&lt;\frac{r_s}2\)，單位都是長度，\(r_+=\frac{r_s}2+\sqrt{\frac{r_s^2}4-\alpha^2}\)。<b>克爾時空</b>（Kerr spacetime）是 \(\mathbb R\times(r_+,\infty)\times S^2\) 帶有下列度規 \(g\)：在座標 \((x^0,x^1,x^2,x^3)=(ct,r,\theta,\varphi)\) 下，其中 \((\theta,\varphi)\) 是 \(S^2\) 的球座標，令 \(\Sigma=r^2+\alpha^2\cos^2\theta\)、\(\Delta=r^2-r_sr+\alpha^2\)，分量矩陣是 \[ (g_{\mu\nu})=\begin{pmatrix}-\left(1-\frac{r_sr}\Sigma\right)&0&0&g_{03}\\[4pt]0&\frac\Sigma\Delta&0&0\\[4pt]0&0&\Sigma&0\\[4pt]g_{03}&0&0&g_{33}\end{pmatrix} \] \[ g_{03}=-\frac{r_sr\alpha\sin^2\theta}\Sigma,\qquad g_{33}=\left(r^2+\alpha^2+\frac{r_sr\alpha^2\sin^2\theta}\Sigma\right)\sin^2\theta \] 它的質量定義為 \(m=\frac{c^2r_s}{2G}\)，<b>角動量</b>（angular momentum）定義為 \(J=mc\alpha\)。\(\alpha=0\) 時，它是<a href="#gr-def-schwarzschild">史瓦西時空</a>。</p></div>
<div class="thm" id="gr-thm-kerr" data-toc="定理 9.2　克爾時空是真空解"><p><b>定理 9.2</b>　<a href="#gr-def-kerr">克爾時空</a>的<a href="#dg-def-ricci">里奇曲率</a>為零，所以滿足能量動量張量與宇宙學常數皆為零的<a href="#gr-axiom-4">場方程式</a>［<a href="#gr-ref-1">1</a>，Ch. 7］。</p></div>
<div class="ex" id="gr-ex-lageos" data-toc="例 9.3　地球的自轉帶動衛星的軌道面"><p><b>例 9.3（地球的自轉帶動衛星的軌道面）</b>　設 \(J\) 為<a href="#gr-def-kerr">克爾時空</a>的角動量。遠離中心時，\(g_{03}\) 使自由落體的軌道面繞自轉軸轉動，方向與自轉相同，這稱為冷澤-提爾苓效應（Lense–Thirring effect）。半徑為 \(R\) 的圓軌道，軌道面轉動的角速度在 \(\frac1{c^2}\) 的最低階是［<a href="#gr-ref-18">18</a>］ \[ \frac{2GJ}{c^2R^3} \] 自轉星體外部的時空一般不是克爾時空，但這個最低階的結果相同。地球的 \(J=5.86\times10^{33}\ \mathrm{kg\,m^2/s}\)，三顆衛星的計算值如下。</p>
<table><thead><tr><th>衛星</th><th style="text-align:right">\(R\)（km）</th><th style="text-align:right">每年轉動（毫角秒）</th></tr></thead><tbody><tr><th>LAGEOS</th><td>12270</td><td>30.7</td></tr><tr><th>LAGEOS 2</th><td>12163</td><td>31.5</td></tr><tr><th>LARES</th><td>7821</td><td>118</td></tr></tbody></table>
<p>以 LAGEOS 來說，軌道與赤道面的交點每年移動約 \(1.8\ \mathrm m\)。2019 年合併三顆衛星的雷射測距資料，扣除地球扁率的影響後，測得的轉動是理論值的 \(0.991\pm0.02\) 倍［<a href="#gr-ref-18">18</a>］。</p></div>
<div class="ex" id="gr-ex-ergo" data-toc="例 9.4　無法停在原地的區域"><p><b>例 9.4（無法停在原地的區域）</b>　設 \(r_s,\alpha,r_+,g\) 如<a href="#gr-def-kerr">定義 9.1</a>，\(\alpha>0\)。質點停在原地時，世界線的切向量與 \(\frac{\boldsymbol\partial}{\boldsymbol\partial x^0}\) 平行，所以必須 \(g_{00}&lt;0\)。在 \(\theta=\frac\pi2\) 上，\(g_{00}=-1+\frac{r_s}r\)，因此 \(r_+&lt;r\le r_s\) 時沒有任何質點能停在原地。在 \(r,\theta\) 不變的世界線上，令 \(w=\frac{d\varphi}{dx^0}\)，類時的條件是 \(g_{00}+2g_{03}w+g_{33}w^2&lt;0\)，即 \[ \frac{-g_{03}-\sqrt{g_{03}^2-g_{00}g_{33}}}{g_{33}}&lt;w&lt;\frac{-g_{03}+\sqrt{g_{03}^2-g_{00}g_{33}}}{g_{33}} \] \(r&lt;r_s\) 時下限是正的，質點必定順著黑洞自轉的方向轉。圖的橫軸是 \(r/r_s\)，縱軸是 \(r_sw\)，著色的區域是 \(\theta=\frac\pi2\) 上容許的值，直立的虛線是 \(r=r_s\)。</p>
<div class="fig"><svg id="ke-svg" role="img" aria-label="克爾時空赤道面上質點容許的角速度範圍"></svg><div>
<label for="ke-a"><span>\(\alpha/r_s\)</span><output id="ke-o"></output></label><input type="range" id="ke-a" min="0" max="0.495" step="0.005"><table><tbody><tr><th>\(r_+/r_s\)</th><td id="ke-r"></td></tr></tbody></table></div></div></div></section>

<section id="gr-godel"><h2>10　哥德爾時空</h2>
<div class="thm" id="gr-thm-godel" data-toc="定理 10.1　哥德爾時空"><p><b>定理 10.1</b>　設 \(A>0\)，單位為長度。<b>哥德爾時空</b>（Gödel spacetime）是 \(\mathbb R^4\) 帶有下列度規 \(g\)：在座標 \((x^0,r,\varphi,x^3)\) 下，其中 \((r,\varphi)\) 是平面的極座標，四個座標都沒有單位，分量矩陣是 \[ (g_{\mu\nu})=4A^2\begin{pmatrix}-1&0&-\sqrt2\sinh^2r&0\\0&1&0&0\\-\sqrt2\sinh^2r&0&\sinh^2r-\sinh^4r&0\\0&0&0&1\end{pmatrix} \] \(g\) 滿足<a href="#gr-axiom-4">場方程式</a>，其中物質是速度為 \(\frac c{2A}\frac{\boldsymbol\partial}{\boldsymbol\partial x^0}\) 的<a href="#gr-def-dust">塵埃</a>，密度 \(\rho\) 與宇宙學常數 \(\Lambda\) 是［<a href="#gr-ref-19">19</a>］ \[ \rho=\frac{c^2}{8\pi GA^2},\qquad\Lambda=-\frac1{2A^2} \]</p></div>
<div class="ex" id="gr-ex-ctc" data-toc="例 10.2　回到過去的世界線"><p><b>例 10.2（回到過去的世界線）</b>　設 \(A,g\) 如<a href="#gr-thm-godel">定理 10.1</a>，\(R>0\)，\(\gamma:[0,2\pi]\to\mathbb R^4\) 為 \(r=R\)、\(\varphi=\lambda\)，\(x^0\) 與 \(x^3\) 為常數的圓，\(\lambda\) 為參數。則 \[ g(\boldsymbol\gamma',\boldsymbol\gamma')=4A^2(\sinh^2R-\sinh^4R) \] \(R>\ln(1+\sqrt2)\approx0.881\) 時它是負的，所以 \(\gamma\) 是<a href="#dg-causal">封閉類時曲線</a>。沿 \(\gamma\) 運動的人，手錶一直往前走，繞一圈後卻回到出發的那個事件。這時 \(\gamma\) 不是<a href="#dg-geodesic">測地線</a>，所以需要推進力。圖是 \(r=R\) 處 \(\frac{\boldsymbol\partial}{\boldsymbol\partial\varphi}\)（向右）與 \(\frac{\boldsymbol\partial}{\boldsymbol\partial x^0}\)（向上）張成的平面，兩個方向的單位長度分別取為 \(\frac1{\sinh R}\frac{\boldsymbol\partial}{\boldsymbol\partial\varphi}\) 與 \(\frac{\boldsymbol\partial}{\boldsymbol\partial x^0}\)，著色的區域是朝向未來的類時向量。\(R\) 增加時它向右傾倒，超過 \(0.881\) 後包含 \(\gamma\) 的切向量（箭頭）。</p>
<div class="fig"><svg id="go-svg" role="img" aria-label="哥德爾時空的光錐隨半徑傾倒"></svg><div>
<label for="go-r"><span>\(R\)</span><output id="go-o"></output></label><input type="range" id="go-r" min="0.05" max="1.5" step="0.01"><table><tbody><tr><th>\(g(\boldsymbol\gamma',\boldsymbol\gamma')/4A^2\)</th><td id="go-g"></td></tr><tr><th>\(\gamma\) 的類型</th><td id="go-k"></td></tr></tbody></table></div></div>
<p>實際的宇宙不是哥德爾時空。哥德爾時空的 \(\Lambda\) 是負的，<a href="#gr-ex-age">例 7.3</a> 由觀測得到的 \(\Lambda\) 是正的。在哥德爾時空中，隨塵埃運動的觀察者之間也沒有<a href="#gr-ex-redshift">紅移</a>，而遠方星系有紅移。<a href="#gr-axiom-1">公理 1 至 4</a> 本身沒有排除封閉類時曲線。</p></div></section>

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
<li id="gr-ref-21">M. Partanen, H. Lee, K. Oh, <i>Radiation pressure measurement using a macroscopic oscillator in an ambient environment</i>, 2020, <a href="https://arxiv.org/abs/2005.11822">arXiv:2005.11822</a>。</li></ol></section>`,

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
    $('l0s').innerHTML=zero?'<b>u</b> = 0，<b>u</b><sup>⊥</sup> 是整個平面。':s<0?'<b>u</b> 類時，<b>u</b><sup>⊥</sup> 類空。':s>0?'<b>u</b> 類空，<b>u</b><sup>⊥</sup> 在此平面內類時。':'<b>u</b> 類光，<b>u</b> ∈ <b>u</b><sup>⊥</sup>。';
  };
  const el=$('l0');let on=false;
  el.addEventListener('pointerdown',e=>{if(e.target.closest('.h')){on=true;el.setPointerCapture(e.pointerId);e.preventDefault()}});
  el.addEventListener('pointermove',e=>{if(!on)return;const r=el.getBoundingClientRect();L.u1=cl((e.clientX-r.left)/r.width*10-5);L.u0=cl(5-(e.clientY-r.top)/r.height*10);draw()});
  for(const n of['pointerup','pointercancel'])el.addEventListener(n,()=>on=false);
  for(const i of['u0','u1'])$(i).addEventListener('input',e=>{L[i]=+e.target.value;draw()});
  this.ro?.disconnect();this.ro=new ResizeObserver(draw);this.ro.observe(el);draw();
  const pt=p=>p[0].toFixed(1)+','+p[1].toFixed(1),svg=(c,w,d,x='')=>`<path d="${d}" fill="none" stroke="var(--${c})" stroke-width="${w}" stroke-linejoin="round" ${x}/>`,pl=a=>'M'+a.map(pt).join('L');
  const dot=(p,r,c)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="var(--${c})"/>`,lab=(x,y,s,a='middle',c='ink')=>`<text x="${x}" y="${y}" text-anchor="${a}" style="fill:var(--${c});font-size:13px">${s}</text>`;
  const fig=(id,o)=>{$(id).setAttribute('viewBox','0 0 360 360');$(id).innerHTML=o};
  const slide=(id,key,init,fn)=>{L[key]??=init;const go=()=>{$(id).value=L[key];fn(L[key])};$(id).addEventListener('input',e=>{L[key]=+e.target.value;go()});go()};
  slide('mu-v','muv',.8,v=>{
    const P=(x,t)=>[90+30*x,330-30*t],q=Math.sqrt(1-v*v),X=t=>t<5?v*t:v*(10-t);let o='';
    for(let i=0;i<=10;i+=2)o+=svg('line',1,pl([P(-1,i),P(8,i)]))+lab(40,P(0,i)[1]+4,i);
    o+=svg('sun',3,pl([P(0,0),P(8,8)]))+svg('ink',2.5,pl([P(0,0),P(0,10)]))+svg('blue',2.5,pl([P(0,0),P(5*v,5),P(0,10)]));
    for(let i=0;i<=10;i++)o+=dot(P(0,i),4,'ink');for(let s=0;s<=10*q+1e-9;s++)o+=dot(P(X(s/q),s/q),4,'blue');
    o+=lab(P(0,7)[0]-14,P(0,7)[1]+5,'甲')+lab(P(2.5*v,7.5)[0]+12,P(0,7.5)[1]-4,'乙','start','blue')+lab(P(7.4,0)[0],P(0,6.6)[1]+4,'光');
    fig('mu-svg',o);$('mu-ov').textContent=v.toFixed(2)+' c';$('mu-1').textContent='10 年';$('mu-t').textContent=(10*q).toFixed(2)+' 年'});
  slide('ck-h','ckh',20200,h=>{
    const P=(x,y)=>[48+x/36000*296,210-y*3],c=k=>pl(Array.from({length:181},(_,i)=>{const H=i*200;return P(H,earthClock(H*1e3)[k])})),e=earthClock(h*1e3);let o='';
    for(let y=-40;y<=60;y+=20)o+=svg(y?'line':'ink',1,pl([P(0,y),P(36000,y)]))+lab(42,P(0,y)[1]+4,(y<0?'−':'')+Math.abs(y),'end');
    for(let x=0;x<=36000;x+=12000)o+=lab(P(x,0)[0]-(x>35000?8:0),350,x);
    o+=svg('soft',2,c('still'))+svg('blue',3,c('orbit'))+dot(P(h,e.still),5,'soft')+dot(P(h,e.orbit),6,'blue');
    const g=n=>(n<0?'−':'+')+Math.abs(n).toFixed(1)+' μs';fig('ck-svg',o);$('ck-o').textContent=h+' km';$('ck-s').textContent=g(e.still);$('ck-c').textContent=g(e.orbit)});
  slide('pr-k','prk',.04,k=>{
    const d=precession(k),m=165/Math.max(...d.path.map(([,u])=>1/u)),P=([f,u])=>[180+m/u*Math.cos(f),180-m/u*Math.sin(f)];
    fig('pr-svg',svg('blue',1.8,pl(d.path.filter((_,i)=>i%4<1).map(P)))+d.peri.slice(0,-1).map(f=>dot(P([f,1.5]),4.5,'red')).join('')+dot([180,180],6,'ink'));
    $('pr-o').textContent=k.toFixed(3);$('pr-n').textContent=(d.shift/Math.PI*180).toFixed(1)+'°';$('pr-a').textContent=(540*k).toFixed(1)+'°'});
  const bend=b=>{
    const d=deflection(b),P=(x,y)=>[180+13*x,200-13*y],a=d.path.filter(([,u])=>u>.02).map(([f,u])=>P(Math.cos(f)/u,Math.sin(f)/u));
    fig('li-svg',svg('soft',1.5,pl([P(14,b),P(-14,b)]),'stroke-dasharray="5 5"')+svg('sun',3.5,pl(a))+dot(P(0,0),13,'ink'));
    $('li-o').textContent=b.toFixed(1);$('li-n').textContent=(d.angle/Math.PI*180).toFixed(1)+'°';$('li-a').textContent=(360/Math.PI/b).toFixed(1)+'°'};
  // 三維光線：平面上的軌跡繞 x 軸旋轉成 16 條；由遠到近依序畫，越近的線越粗
  L.lib??=5;L.yaw??=-35;L.pit??=20;
  const beam=()=>{
    const a=L.yaw*Math.PI/180,q=L.pit*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),cq=Math.cos(q),sq=Math.sin(q),k=11.2,N=16,XM=14;
    const P=(x,y,z)=>{const X=ca*x-sa*y,Y=sa*x+ca*y;return[180+k*X,180-k*(sq*Y+cq*z),sq*z-cq*Y]};
    const it=[[0,`<circle cx="180" cy="180" r="${k}" fill="url(#l3-g)"/>`]];
    const line=(A,B,c,w,o)=>{const d=(A[2]+B[2])/2,t=Math.max(0,Math.min(1,(d+14)/28));it.push([d,`<path d="${pl([A,B])}" stroke="color-mix(in srgb,var(--${c}) ${(100*o*(.4+.6*t)).toFixed(0)}%,var(--bg))" stroke-width="${(w*(.6+.8*t)).toFixed(2)}" stroke-linecap="round"/>`])};
    const ray=deflection(L.lib).path.filter(([,u])=>u>1/24).map(([f,u])=>[Math.cos(f)/u,Math.sin(f)/u]).filter(v=>Math.abs(v[0])<=XM&&Math.abs(v[1])<=XM),seg=[ray[0]];
    for(const v of ray)if(Math.hypot(v[0]-seg.at(-1)[0],v[1]-seg.at(-1)[1])>.35)seg.push(v);
    line(P(XM,0,0),P(1,0,0),'line',1.5,1);line(P(-1,0,0),P(-XM,0,0),'line',1.5,1);
    for(let n=0;n<N;n++){const g=2*Math.PI*n/N,c=Math.cos(g),d=Math.sin(g),T=([x,y])=>P(x,y*c,y*d);
      for(let i=1;i<seg.length;i++)line(T(seg[i-1]),T(seg[i]),'sun',2.6,1);
      for(let x=0;x>-XM;x-=.9)line(T([x,L.lib]),T([x-.45,L.lib]),'soft',1,.8)}
    for(let n=0;n<64;n++){const A=g=>P(XM,L.lib*Math.cos(g),L.lib*Math.sin(g));line(A(n*Math.PI/32),A((n+1)*Math.PI/32),'ink',1.5,1)}
    fig('l3-svg','<defs><radialGradient id="l3-g" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="var(--soft)"/><stop offset="1" stop-color="var(--ink)"/></radialGradient></defs>'+it.sort((x,y)=>x[0]-y[0]).map(x=>x[1]).join(''));
    $('l3-b').value=$('li-b').value=L.lib;$('l3-bo').textContent=L.lib.toFixed(1);$('l3-y').value=L.yaw;$('l3-yo').textContent=(L.yaw<0?'−':'')+Math.abs(L.yaw)+'°';$('l3-p').value=L.pit;$('l3-po').textContent=(L.pit<0?'−':'')+Math.abs(L.pit)+'°'};
  const both=()=>{bend(L.lib);beam()};
  for(const[i,key,f]of[['li-b','lib',both],['l3-b','lib',both],['l3-y','yaw',beam],['l3-p','pit',beam]])$(i).addEventListener('input',e=>{L[key]=+e.target.value;f()});
  const sv=$('l3-svg');let from=null;
  sv.addEventListener('pointerdown',e=>{from=[e.clientX,e.clientY,L.yaw,L.pit];sv.setPointerCapture(e.pointerId)});
  sv.addEventListener('pointermove',e=>{if(!from)return;const w=Math.round(from[2]+(e.clientX-from[0])*.5);L.yaw=((w+180)%360+360)%360-180;if(e.pointerType==='mouse')L.pit=Math.max(-90,Math.min(90,Math.round(from[3]+(e.clientY-from[1])*.4)));beam()});
  for(const n of['pointerup','pointercancel'])sv.addEventListener(n,()=>from=null);
  both();
  slide('in-r','inr',1.5,x=>{
    const q=1.25838e10/299792458,T=y=>q*2/3*(10**1.5-y**1.5),F=y=>2/3*y**1.5+2*Math.sqrt(y)+Math.log((Math.sqrt(y)-1)/(Math.sqrt(y)+1)),C=y=>q*(F(10)-F(y)),P=(y,t)=>[55+(y-1)*32,325-t*.2];let o='';
    for(let t=0;t<=1500;t+=300)o+=svg('line',1,pl([P(1,t),P(10,t)]))+lab(48,P(1,t)[1]+4,t,'end');
    for(const y of[1,4,7,10])o+=lab(P(y,0)[0],345,y);
    const c=f=>pl(Array.from({length:400},(_,i)=>1+9*((i+1)/400)**3).filter(y=>f(y)<1550).map(y=>P(y,f(y))));
    o+=svg('soft',1.5,pl([P(1,0),P(1,1550)]),'stroke-dasharray="5 5"')+svg('red',2.5,c(C))+svg('blue',2.5,c(T))+(C(x)<1550?dot(P(x,C(x)),5.5,'red'):'')+dot(P(x,T(x)),5.5,'blue');
    fig('in-svg',o);$('in-o').textContent=x.toFixed(3);$('in-p').textContent=T(x).toFixed(0)+' 秒';$('in-t').textContent=C(x).toFixed(0)+' 秒'});
  slide('fr-m','frm',.315,m=>{
    const H=67.4e3/3.0857e22*3.15576e15,q=Math.sqrt(1-m),t0=m<1?2/(3*H*q)*Math.asinh(q/Math.sqrt(m)):2/3/H,A=t=>m<1?(m/(1-m))**(1/3)*Math.sinh(1.5*q*H*t)**(2/3):(1.5*H*t)**(2/3),P=(x,y)=>[40+(x+240)/400*310,325-y*100];let o='';
    for(let y=0;y<=3;y++)o+=svg(y?'line':'ink',1,pl([P(-240,y),P(160,y)]))+lab(32,P(0,y)[1]+4,y,'end');
    for(const x of[-200,-100,0,100])o+=lab(P(x,0)[0],346,x?(x<0?'−':'')+Math.abs(x):'現在');
    o+=svg('line',1,pl([P(0,0),P(0,3)]))+svg('sun',2,pl([P(-133.2,0),P(-133.2,2)]),'stroke-dasharray="5 5"')+lab(P(-133.2,0)[0],P(0,2.06)[1],'最老的星團');
    o+=svg('blue',3,pl(Array.from({length:301},(_,i)=>(i/300)**2*(t0+160)).map(t=>[t-t0,A(t)]).filter(v=>v[0]>=-240&&v[1]<=3.1).map(v=>P(...v))))+dot(P(0,1),5.5,'blue')+(t0<240?dot(P(-t0,0),5.5,'red'):'');
    fig('fr-svg',o);$('fr-o').textContent=m.toFixed(3);$('fr-t').textContent=t0.toFixed(0)+' 億年';$('fr-a').textContent=Math.abs(m-2/3)<.002?'等速':m<2/3?'正，加速':'負，減速'});
  L.gwp??=0;L.gwa??=.3;
  const wave=()=>{const h=L.gwa*Math.cos(L.gwp*Math.PI/180),x=1+h/2,y=1-h/2,C=(a,b)=>Array.from({length:73},(_,i)=>[180+120*a*Math.cos(i*Math.PI/36),180-120*b*Math.sin(i*Math.PI/36)]);
    fig('gw-svg',svg('line',1,'M10 180H350M180 10V350')+svg('soft',1.5,pl(C(1,1)),'stroke-dasharray="5 5"')+svg('blue',1.5,pl(C(x,y)))+C(x,y).slice(0,72).filter((_,i)=>i%6<1).map(p=>dot(p,6,'blue')).join('')+lab(346,172,'x²','end')+lab(190,20,'x³','start'));
    $('gw-p').value=L.gwp;$('gw-a').value=L.gwa;$('gw-po').textContent=L.gwp+'°';$('gw-ao').textContent=L.gwa.toFixed(2);$('gw-x').textContent=x.toFixed(3);$('gw-y').textContent=y.toFixed(3)};
  for(const[i,k]of[['gw-p','gwp'],['gw-a','gwa']])$(i).addEventListener('input',e=>{L[k]=+e.target.value;wave()});wave();
  slide('ke-a','kea',.45,a=>{
    const rp=.5+Math.sqrt(.25-a*a),P=(x,y)=>[45+(x-.5)*120,232-y*212],w=(r,s)=>{const g0=-1+1/r,g3=r*r+a*a+a*a/r,g=-a/r;return(-g+s*Math.sqrt(Math.max(0,g*g-g0*g3)))/g3},xs=Array.from({length:241},(_,i)=>rp+(3-rp)*(i/240)**2),up=xs.map(r=>P(r,w(r,1))),dn=xs.map(r=>P(r,w(r,-1)));let o='';
    for(const y of[-.4,-.2,0,.2,.4,.6,.8,1])o+=svg(y?'line':'ink',1,pl([P(.5,y),P(3,y)]))+lab(38,P(0,y)[1]+4,(y<0?'−':'')+Math.abs(y).toFixed(1),'end');
    for(const x of[.5,1,1.5,2,2.5,3])o+=lab(P(x,0)[0]-(x>2.9?6:0),P(0,-.4)[1]+18,x);
    o+=`<path d="${pl([...up,...dn.reverse()])}Z" fill="color-mix(in srgb,var(--blue) 25%,var(--bg))" stroke="var(--blue)" stroke-width="2.5"/>`+svg('soft',1.5,pl([P(1,-.4),P(1,1)]),'stroke-dasharray="5 5"');
    fig('ke-svg',o);$('ke-o').textContent=a.toFixed(3);$('ke-r').textContent=rp.toFixed(3)});
  slide('go-r','gor',.6,R=>{
    const s=Math.sinh(R),q=Math.sqrt(1+s*s),d=(x,y)=>{const n=150/Math.hypot(x,y);return[180+n*x,180-n*y]},l=d(-1,Math.SQRT2*s+q),r=d(1,q-Math.SQRT2*s),g=s*s-s**4,t=Math.abs(g)<.01?'近似類光':g<0?'類時':'類空';
    fig('go-svg',`<path d="M180 180L${pt(l)}A150 150 0 0 1 ${pt(r)}Z" fill="color-mix(in srgb,var(--sun) 35%,var(--bg))"/>`+svg('line',1,'M10 180H350M180 10V350')+svg('sun',3,pl([l,[180,180],r]))+svg('red',3.5,'M180 180H290M279 173L290 180L279 187')+lab(296,198,'γ 的切向量','middle','red')+lab(190,20,'∂/∂x⁰','start')+lab(348,170,'∂/∂φ','end'));
    $('go-o').textContent=R.toFixed(2);$('go-g').textContent=f(g,3);$('go-k').textContent=t});
}};
