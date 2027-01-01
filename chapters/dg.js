(window.CHAPTERS??={}).dg={
html:String.raw`
<section><h1>微分幾何</h1>
<p>\(M\) 為 \(n\) 維光滑流形，\(C^\infty(M)\)、\(\mathfrak X(M)\)、\(\Omega^1(M)\) 分別是其上全體光滑的函數、向量場、餘向量場（在每點 \(p\) 取值於 \(\mathbb R\)、\(T_pM\)、\(T_p^*M\)），重複的上下指標代表求和。向量與向量場用粗體，純量與分量用一般字體：\({\mathbf v}=v^i{\mathbf e}_i\)。</p></section>

<section id="dg-tensor"><h2>1　張量</h2>
<div class="def" id="dg-def-tensor"><p><b>定義 1.1</b>　有限維實向量空間 \(V\) 上的 \((r,s)\) <b>張量</b>（tensor）是多重線性映射 \[ T:\underbrace{V^*\times\dots\times V^*}_{r}\times\underbrace{V\times\dots\times V}_{s}\to\mathbb R \] 取基底 \(({\mathbf e}_i)\) 與對偶基底 \(({\mathbf e}^i)\)，其分量為 \(T^{i_1\dots i_r}{}_{j_1\dots j_s}=T({\mathbf e}^{i_1},\dots,{\mathbf e}^{i_r},{\mathbf e}_{j_1},\dots,{\mathbf e}_{j_s})\)。</p></div>
<p>\((0,0)\) 張量是純量，\((0,1)\) 張量是餘向量，\((0,2)\) 張量是雙線性形式。由 \(V\cong V^{**}\)，向量 \({\mathbf v}\) 視為 \((1,0)\) 張量 \(\alpha\mapsto\alpha({\mathbf v})\)，多重線性映射 \(F:V^s\to V\) 視為 \((1,s)\) 張量 \((\alpha,{\mathbf v}_1,\dots,{\mathbf v}_s)\mapsto\alpha(F({\mathbf v}_1,\dots,{\mathbf v}_s))\)，特別地 \((1,1)\) 張量即 \(\mathrm{End}(V)\) 的元素。換基底 \({\mathbf e}'_j=A^i{}_j\,{\mathbf e}_i\) 時，上指標隨 \(A^{-1}\)、下指標隨 \(A\) 變換，例如 \[ T'^{\,i}{}_j=(A^{-1})^i{}_k\,A^l{}_j\,T^k{}_l \] </p>
<div class="ex" id="dg-tensor-examples"><p><b>例 1.2（各類型的張量）</b>　以下都是 \(V=\mathbb R^n\) 上的張量。</p><ul>
<li>線性泛函 \({\mathbf v}\mapsto a_iv^i\) 是 \((0,1)\) 張量，分量為 \(a_i\)。</li>
<li>恆等映射 \({\mathbf v}\mapsto {\mathbf v}\) 是 \((1,1)\) 張量，分量 \(\delta^i{}_j\) 在任何基底下都相同。</li>
<li>內積 \(({\mathbf u},{\mathbf v})\mapsto\delta_{ij}u^iv^j\) 是 \((0,2)\) 張量，在標準基底下分量為 \(\delta_{ij}\)。</li>
<li>雙線性乘法 \(V\times V\to V\) 是 \((1,2)\) 張量，分量是由 \({\mathbf e}_i\cdot {\mathbf e}_j=c^k{}_{ij}\,{\mathbf e}_k\) 定義的結構常數 \(c^k{}_{ij}\)，例如 \(\mathbb R^3\) 的外積（cross product），以及 \(M_m(\mathbb R)\cong\mathbb R^{m^2}\) 上的矩陣乘法。</li>
<li id="dg-ex-det">\(n=3\) 時，行列式 \(\det({\mathbf u},{\mathbf v},{\mathbf w})=\varepsilon_{ijk}\,u^iv^jw^k\) 是 \((0,3)\) 張量，它在標準基底下的 \(3^3\) 個分量 \(\varepsilon_{ijk}\) 全反對稱，且 \(\varepsilon_{123}=1\)。</li></ul></div>
<div class="def" id="dg-def-tensor-field"><p><b>定義 1.3</b>　\(M\) 上的 \((r,s)\) <b>張量場</b>（tensor field）在每一點 \(p\) 給出 \(T_pM\) 上的 \((r,s)\) 張量，且在座標 \((x^i)\) 下分量 \[ T^{i_1\dots i_r}{}_{j_1\dots j_s}=T(dx^{i_1},\dots,dx^{i_r},\boldsymbol\partial_{j_1},\dots,\boldsymbol\partial_{j_s}) \] 皆光滑［<a href="#dg-ref-2">2</a>，Def. 1.146］。換座標時的變換規則即<a href="#dg-def-tensor">定義 1.1</a> 後的規則取 \(A^i{}_j=\partial x^i/\partial x'^j\)。</p></div>
<div class="thm" id="dg-prop-tensoriality"><p><b>命題 1.4</b>　\(\mathbb R\)-多重線性映射 \(\Omega^1(M)^r\times\mathfrak X(M)^s\to C^\infty(M)\) 由 \((r,s)\) 張量場給出的充分必要條件，是它為 \(C^\infty(M)\)-多重線性［<a href="#dg-ref-2">2</a>，Rem. 1.147］。</p></div>
<p>張量場恰是在 \(p\) 的值只取決於各引數在 \(p\) 的值的運算。</p>
<div class="ex" id="dg-ex-fields"><p><b>例 1.5（張量場）</b>　以下都是 \(M\) 上的張量場，在每一點 \(p\) 給出 \(T_pM\) 上的張量。</p><ul>
<li>函數 \(f\in C^\infty(M)\) 的微分 \(df\) 是 \((0,1)\) 張量場，在 \(p\) 把切向量 \({\mathbf v}\in T_pM\) 映到 \(f\) 沿 \({\mathbf v}\) 的方向導數 \({\mathbf v}(f)\in\mathbb R\)，分量為 \(\partial_if\)。</li>
<li><a href="#dg-def-metric">度規</a> \(g\) 是 \((0,2)\) 張量場，在 \(p\) 把兩個切向量 \({\mathbf u},{\mathbf v}\in T_pM\) 映到實數 \(g_p({\mathbf u},{\mathbf v})\)，分量為 \(g_{ij}\)。</li>
<li><a href="#dg-def-connection">聯絡</a> \(\nabla\) 的曲率 \(R\) 把三個向量場 \({\mathbf X},{\mathbf Y},{\mathbf Z}\) 映到向量場 \[ R({\mathbf X},{\mathbf Y}){\mathbf Z}=\nabla_{\mathbf X}\nabla_{\mathbf Y}{\mathbf Z}-\nabla_{\mathbf Y}\nabla_{\mathbf X}{\mathbf Z}-\nabla_{[{\mathbf X},{\mathbf Y}]}{\mathbf Z} \] 它對 \({\mathbf X},{\mathbf Y},{\mathbf Z}\) 都是 \(C^\infty(M)\)-線性，故由<a href="#dg-prop-tensoriality">命題 1.4</a> 是 \((1,3)\) 張量場，有 \(n^4\) 個分量。</li></ul></div>
<div class="ex" id="dg-ex-bracket"><p><b>例 1.6（不是張量場的運算）</b>　李括號（Lie bracket）\(({\mathbf X},{\mathbf Y})\mapsto[{\mathbf X},{\mathbf Y}]\) 把兩個向量場映到一個向量場，但不是 \((1,2)\) 張量場：它滿足 \([f{\mathbf X},{\mathbf Y}]=f[{\mathbf X},{\mathbf Y}]-({\mathbf Y}f){\mathbf X}\)，右邊含有 \(f\) 的導數，所以它對 \({\mathbf X}\) 不是 \(C^\infty(M)\)-線性，不符合<a href="#dg-prop-tensoriality">命題 1.4</a> 的條件。</p></div>
<p><b>縮並</b>（contraction）\(T^i{}_j\mapsto T^i{}_i\) 把 \((r,s)\) 張量場變為 \((r-1,s-1)\) 張量場，在 \(\mathrm{End}(V)\) 上就是跡；\((0,s)\) 張量場可沿任意光滑映射 \(F:N\to M\) <b>拉回</b>（pullback）：\((F^*T)_p({\mathbf v}_1,\dots,{\mathbf v}_s)=T_{F(p)}(dF_p{\mathbf v}_1,\dots,dF_p{\mathbf v}_s)\)［<a href="#dg-ref-2">2</a>，Rem. 1.151］。</p></section>

<section id="dg-metric"><h2>2　度規與號差</h2>
<div class="def" id="dg-def-metric"><p><b>定義 2.1</b>　\(M\) 上的<b>度規</b>（metric，又譯度量）是對稱且逐點非退化的 \((0,2)\) <a href="#dg-def-tensor-field">張量場</a> \(g\)，分量 \(g_{ij}=g(\boldsymbol\partial_i,\boldsymbol\partial_j)\)。</p></div>
<p>非退化等價於 \(\flat:T_pM\to T_p^*M,\ {\mathbf v}\mapsto g({\mathbf v},\cdot)\) 在每點 \(p\) 都是線性同構，其逆為 \(\sharp\)；以 \((g^{ij})=(g_{ij})^{-1}\) 表示，即升降指標 \(v_i=g_{ij}v^j\)、\(\alpha^i=g^{ij}\alpha_j\)。</p>
<div class="def" id="dg-def-signature"><p><b>定義 2.2</b>　\(T_pM\) 有基底使 \(g_p=\mathrm{diag}(\underbrace{-1,\dots,-1}_{\nu},\underbrace{+1,\dots,+1}_{n-\nu})\)，其中 \(\nu\) 與基底的選擇無關［<a href="#dg-ref-1">1</a>，Prop. 1.1.14］。這組正負號稱為 \(g_p\) 的<b>號差</b>（signature），\(\nu\) 稱為<b>指標</b>（index），等於 \(g_p\) 的負定子空間的最大維數。</p></div>
<p>\(g\) 連續且非退化，特徵值不會越過零，所以號差在連通的 \(M\) 上是常數。</p>
<div class="def" id="dg-def-lorentz"><p><b>定義 2.3</b>　\(\nu=0\) 的度規稱為<b>黎曼度規</b>（Riemannian metric）；\(n\ge2\) 且 \(\nu=1\) 的度規稱為<b>勞侖茲度規</b>（Lorentzian metric），號差為 \((-,+,\dots,+)\)；一般的 \(\nu\) 則稱<b>半黎曼度規</b>（semi-Riemannian metric）。</p></div>
<p>黎曼度規限制到子流形仍是度規；指標 \(1\le\nu\le n-1\) 時限制可能退化。</p>
<div class="ex" id="dg-ex-null"><p><b>例 2.4（退化的限制）</b>　\((\mathbb R^2,-dx^2+dy^2)\) 是勞侖茲度規，限制到直線 \(x=y\) 卻恆為零。</p></div></section>

<section id="dg-connection"><h2>3　列維-奇維塔聯絡</h2>
<div class="def" id="dg-def-connection"><p><b>定義 3.1</b>　\(M\) 上的<b>聯絡</b>（connection）是 \(\mathbb R\)-雙線性映射 \(\nabla:\mathfrak X(M)\times\mathfrak X(M)\to\mathfrak X(M)\)，對 \({\mathbf X}\) 是 \(C^\infty(M)\)-線性，對 \({\mathbf Y}\) 滿足萊布尼茲律 \(\nabla_{\mathbf X}(f{\mathbf Y})=({\mathbf X}f)\,{\mathbf Y}+f\,\nabla_{\mathbf X}{\mathbf Y}\)。它在座標下由<b>克氏符號</b>（Christoffel symbols）\(\nabla_{\boldsymbol\partial_i}\boldsymbol\partial_j=\Gamma^k_{ij}\boldsymbol\partial_k\) 決定：\[ (\nabla_{\mathbf X}{\mathbf Y})^k=X^i\partial_iY^k+\Gamma^k_{ij}X^iY^j \]</p></div>
<p>\(\nabla\) 對 \({\mathbf Y}\) 不是 \(C^\infty(M)\)-線性，由<a href="#dg-prop-tensoriality">命題 1.4</a> 不是張量場，但兩個聯絡之差 \(\nabla-\nabla'\) 與<b>撓率</b>（torsion）\(\tau({\mathbf X},{\mathbf Y})=\nabla_{\mathbf X}{\mathbf Y}-\nabla_{\mathbf Y}{\mathbf X}-[{\mathbf X},{\mathbf Y}]\) 都是 \((1,2)\) 張量場。</p>
<div class="thm" id="dg-thm-levi-civita"><p><b>定理 3.2</b>　對任意<a href="#dg-def-signature">號差</a>的<a href="#dg-def-metric">度規</a> \(g\)，存在唯一的<a href="#dg-def-connection">聯絡</a> \(\nabla\)，稱為<b>列維-奇維塔聯絡</b>（Levi-Civita connection），同時滿足［<a href="#dg-ref-1">1</a>，Thm. 1.3.4］：</p>
<ol><li>無撓（torsion-free）：\(\nabla_{\mathbf X}{\mathbf Y}-\nabla_{\mathbf Y}{\mathbf X}=[{\mathbf X},{\mathbf Y}]\)，即 \(\Gamma^k_{ij}=\Gamma^k_{ji}\)；</li>
<li>與度規相容（metric）：\({\mathbf X}\,g({\mathbf Y},{\mathbf Z})=g(\nabla_{\mathbf X}{\mathbf Y},{\mathbf Z})+g({\mathbf Y},\nabla_{\mathbf X}{\mathbf Z})\)，即 \(\nabla g=0\)。</li></ol></div>
<p id="dg-christoffel">其克氏符號為［<a href="#dg-ref-1">1</a>，Prop. 1.3.9］\[ \Gamma^k_{ij}=\tfrac12\,g^{kl}\left(\partial_ig_{jl}+\partial_jg_{il}-\partial_lg_{ij}\right) \]</p>
<div class="ex" id="dg-ex-polar"><p><b>例 3.3（平面的極座標）</b>　歐氏平面在直角座標下 \(g=dx^2+dy^2\)，\(\Gamma^k_{ij}=0\)；同一個度規在極座標下是 \(g=dr^2+r^2d\varphi^2\)，非零的克氏符號為 \[ \Gamma^r_{\varphi\varphi}=-r,\qquad\Gamma^\varphi_{r\varphi}=\Gamma^\varphi_{\varphi r}=\frac1r \] 張量場的分量若在一個座標下全為零，在任何座標下都為零，故 \(\Gamma^k_{ij}\) 不是張量場的分量。</p></div>
<p id="dg-geodesic">沿曲線 \(\gamma\) 滿足 \(\nabla_{\dot{\boldsymbol\gamma}}{\mathbf Y}=0\) 的向量場稱為<b>平行</b>（parallel），由此定義的<b>平行移動</b>（parallel transport）\(T_{\gamma(a)}M\to T_{\gamma(b)}M\) 是線性等距［<a href="#dg-ref-1">1</a>，Prop. 1.3.30］。切向量自身平行的曲線稱為<b>測地線</b>（geodesic）：\[ \nabla_{\dot{\boldsymbol\gamma}}\dot{\boldsymbol\gamma}=0\iff\ddot\gamma^k+\Gamma^k_{ij}\dot\gamma^i\dot\gamma^j=0 \] 故 \(g(\dot{\boldsymbol\gamma},\dot{\boldsymbol\gamma})\) 沿測地線為常數。</p>
<p id="dg-normal">在任一點 \(p\) 的<b>正規座標</b>（normal coordinates）下，\(g_{ij}(p)=\pm\delta_{ij}\) 且 \(\Gamma^k_{ij}(p)=0\)［<a href="#dg-ref-1">1</a>，Prop. 2.1.17］；使 \(\Gamma\) 在 \(p\) 的整個鄰域為零的座標一般不存在，障礙是曲率。</p></section>

<section id="dg-sphere"><h2>4　球面上的平行移動</h2>
<div class="ex"><p><b>例 4.1（緯圈）</b>　單位球面 \(g=d\theta^2+\sin^2\!\theta\,d\varphi^2\) 的非零<a href="#dg-christoffel">克氏符號</a>是 \(\Gamma^\theta_{\varphi\varphi}=-\sin\theta\cos\theta\)、\(\Gamma^\varphi_{\theta\varphi}=\Gamma^\varphi_{\varphi\theta}=\cot\theta\)。沿緯圈 \(\theta=\theta_0\) <a href="#dg-geodesic">平行移動</a> \(\boldsymbol\partial_\theta\)，以 \(\boldsymbol\partial_\theta,\ \boldsymbol\partial_\varphi/\sin\theta_0\) 為標準正交基底得 \[ {\mathbf Y}(\varphi)=\cos(\varphi\cos\theta_0)\,\boldsymbol\partial_\theta-\sin(\varphi\cos\theta_0)\,\frac{\boldsymbol\partial_\varphi}{\sin\theta_0} \] 繞一圈後轉動 \(2\pi(1-\cos\theta_0)\)，等於所圍球冠的面積。紅色是起點的向量，藍色是移動中的向量。</p>
<div class="fig"><svg id="sp" role="img" aria-label="球面緯圈上平行移動的向量"></svg><div>
<label for="th"><span>\(\theta_0\)</span><output id="oth"></output></label><input type="range" id="th" min="5" max="90" step="1">
<label for="ph"><span>\(\varphi\)</span><output id="oph"></output></label><input type="range" id="ph" min="0" max="360" step="1">
<table><tbody><tr><th>\({\mathbf Y}\) 相對 \(\boldsymbol\partial_\theta\) 的轉角 \(-\varphi\cos\theta_0\)</th><td id="rot"></td></tr><tr><th>繞一圈後的轉角 \(2\pi(1-\cos\theta_0)\)</th><td id="hol"></td></tr></tbody></table></div></div></div></section>

<section id="dg-refs"><h2>參考文獻</h2><ol>
<li id="dg-ref-1">M. Kunzinger, R. Steinbauer, <i>Riemannian Geometry</i>, lecture notes, University of Vienna, 2021, <a href="https://www.mat.univie.ac.at/~stein/lehre/skripten/rg.pdf">PDF</a>。</li>
<li id="dg-ref-2">D. Lindemann, <i>Differential Geometry</i>, lecture notes, University of Hamburg, 2020, <a href="https://www.math.uni-hamburg.de/home/lindemann/material/dg_lindemann_ss2020_WIP14.pdf">PDF</a>。</li></ol></section>`,

init(root){
  const $=i=>root.querySelector('#'+i),L=window.LAB=Object.assign({th:60,ph:150},window.LAB),R=Math.PI/180;
  const az=35*R,el=28*R,sa=Math.sin(az),ca=Math.cos(az),se=Math.sin(el),ce=Math.cos(el);
  const pos=(t,p)=>[Math.sin(t)*Math.cos(p),Math.sin(t)*Math.sin(p),Math.cos(t)];
  const eT=(t,p)=>[Math.cos(t)*Math.cos(p),Math.cos(t)*Math.sin(p),-Math.sin(t)],eP=p=>[-Math.sin(p),Math.cos(p),0];
  const draw=()=>{
    const s=$('sp');if(!s)return;const W=s.clientWidth||400,r=W*.39,t=L.th*R,f=L.ph*R;
    const pr=v=>[W/2+r*(-sa*v[0]+ca*v[1]),W/2-r*(-se*ca*v[0]-se*sa*v[1]+ce*v[2]),ce*ca*v[0]+ce*sa*v[1]+se*v[2]];
    const ln=(a,b,c,w,o=1)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="var(--${c})" stroke-width="${w}" opacity="${o}" stroke-linecap="round"/>`;
    const path=(fn,a,b,c,w)=>{let o='',q=pr(fn(a));for(let i=1;i<=72;i++){const z=pr(fn(a+(b-a)*i/72));o+=ln(q,z,c,w,z[2]<0?.25:1);q=z}return o};
    const arrow=(p,ang,c,w)=>{const x=pos(t,p),a=eT(t,p),b=eP(p),v=a.map((n,i)=>Math.cos(ang)*n+Math.sin(ang)*b[i]),A=pr(x),B=pr(x.map((n,i)=>n+.34*v[i])),d=Math.atan2(B[1]-A[1],B[0]-A[0]),h=Math.min(9,Math.hypot(B[0]-A[0],B[1]-A[1])*.5),o=A[2]<0?.35:1;
      return ln(A,B,c,w,o)+[2.6,-2.6].map(k=>ln(B,[B[0]+h*Math.cos(d+k),B[1]+h*Math.sin(d+k)],c,w,o)).join('')};
    let o=`<circle cx="${W/2}" cy="${W/2}" r="${r}" fill="var(--sun2)" stroke="var(--line)"/>`;
    for(let i=0;i<6;i++)o+=path(a=>pos(a,i*Math.PI/6),0,2*Math.PI,'line',1);o+=path(a=>pos(Math.PI/2,a),0,2*Math.PI,'line',1);
    o+=path(a=>pos(t,a),0,2*Math.PI,'soft',1.5)+path(a=>pos(t,a),0,f,'ink',3);
    for(let d=30;d<L.ph;d+=30)o+=arrow(d*R,-d*R*Math.cos(t),'blue',1.5);
    o+=arrow(0,0,'red',3.5)+arrow(f,-f*Math.cos(t),'blue',3.5);
    s.setAttribute('viewBox',`0 0 ${W} ${W}`);s.innerHTML=o;
    $('th').value=L.th;$('ph').value=L.ph;$('oth').textContent=L.th+'°';$('oph').textContent=L.ph+'°';
    const g=n=>(n<-.05?'−':'')+Math.abs(n).toFixed(1)+'°';$('rot').textContent=g(-L.ph*Math.cos(t));$('hol').textContent=g(360*(1-Math.cos(t)));
  };
  for(const i of['th','ph'])$(i).addEventListener('input',e=>{L[i]=+e.target.value;draw()});
  this.ro?.disconnect();this.ro=new ResizeObserver(draw);this.ro.observe($('sp'));draw();
}};
