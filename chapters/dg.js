(window.CHAPTERS??={}).dg={
html:String.raw`
<section><h1>微分幾何</h1>
<p>只有下列符號在整份筆記中意義固定；其他符號都只在宣告它的定義、命題、例或段落內有效。</p>
<ul id="dg-symbols">
<li id="dg-sym-tangent">對光滑流形 \(M\) 與點 \(p\in M\)，\(T_pM\) 是 \(M\) 在 \(p\) 的切空間，\(T_p^*M\) 是其對偶空間。</li>
<li id="dg-sym-fields">對光滑流形 \(M\)，\(C^\infty(M)\) 是光滑函數 \(M\to\mathbb R\) 的全體，\(\mathfrak X(M)\) 是光滑向量場 \({\mathbf X}:p\mapsto {\mathbf X}_p\in T_pM\) 的全體，\(\Omega^1(M)\) 是光滑餘向量場 \(\alpha:p\mapsto\alpha_p\in T_p^*M\) 的全體。</li>
<li id="dg-sym-chart">對 \(n\) 維光滑流形的座標卡 \((U,(x^1,\dots,x^n))\)，\(\frac{\boldsymbol\partial}{\boldsymbol\partial x^i}\in\mathfrak X(U)\) 是座標向量場，\(dx^i\in\Omega^1(U)\) 是座標函數 \(x^i\) 的微分；對 \(f\in C^\infty(U)\)，\(\frac{\partial f}{\partial x^i}=\frac{\boldsymbol\partial}{\boldsymbol\partial x^i}(f)\)。</li>
<li id="dg-sym-delta">\(\delta_{ij}\) 與 \(\delta^i{}_j\) 在 \(i=j\) 時為 \(1\)，否則為 \(0\)。</li>
<li>向量與向量場用粗體，純量與分量用一般字體。</li></ul></section>

<section id="dg-tensor"><h2>1　張量</h2>
<div class="def" id="dg-def-tensor"><p><b>定義 1.1</b>　令 \(V\) 為 \(n\) 維實向量空間，\(r,s\ge0\) 為整數，\(A:(V^*)^r\times V^s\to\mathbb R\) 為映射。以下性質等價：</p><ol>
<li>\(A\) 是多重線性的。</li>
<li>對 \(V\) 的每組基底 \(\{{\mathbf e}_1,\dots,{\mathbf e}_n\}\) 與其對偶基底 \(\{{\mathbf e}^1,\dots,{\mathbf e}^n\}\)，存在實數 \(A^{i_1\dots i_r}{}_{j_1\dots j_s}\)，使得對所有 \(\alpha^1,\dots,\alpha^r\in V^*\) 與 \({\mathbf v}_1,\dots,{\mathbf v}_s\in V\)， \[ A(\alpha^1,\dots,\alpha^r,{\mathbf v}_1,\dots,{\mathbf v}_s)=\sum_{i_1,\dots,i_r=1}^n\ \sum_{j_1,\dots,j_s=1}^nA^{i_1\dots i_r}{}_{j_1\dots j_s}\prod_{a=1}^r\alpha^a({\mathbf e}_{i_a})\prod_{b=1}^s{\mathbf e}^{j_b}({\mathbf v}_b) \]</li></ol>
<p>此時 \(A\) 稱為 \(V\) 上的 \((r,s)\)-<b>張量</b>（tensor），\(A^{i_1\dots i_r}{}_{j_1\dots j_s}\) 稱為 \(A\) 在該基底下的<b>分量</b>。</p></div>
<div class="def" id="dg-tensor-valued"><p><b>定義 1.2</b>　令 \(V\) 為有限維實向量空間，\(s\ge0\) 為整數，\(F:V^s\to V\) 為映射（\(s=0\) 時即向量 \(F\in V\)）。以下性質等價：</p><ol>
<li>\(F\) 是多重線性的。</li>
<li>映射 \(V^*\times V^s\to\mathbb R,\ (\alpha,{\mathbf v}_1,\dots,{\mathbf v}_s)\mapsto\alpha(F({\mathbf v}_1,\dots,{\mathbf v}_s))\) 是 \((1,s)\)-<a href="#dg-def-tensor">張量</a>。</li></ol>
<p>此時 \(F\) 也稱為 \(V\) 上的 \((1,s)\)-<b>張量</b>，其分量就是 (2) 中張量的分量。</p></div>
<div class="ex" id="dg-tensor-examples"><p><b>例 1.3（各類型張量的範例）</b>　以下都是 \(V=\mathbb R^n\) 上的<a href="#dg-def-tensor">張量</a>，\(\{{\mathbf e}_1,\dots,{\mathbf e}_n\}\) 為標準基底，\({\mathbf u}=\sum_{i=1}^nu^i{\mathbf e}_i\)、\({\mathbf v}=\sum_{i=1}^nv^i{\mathbf e}_i\)。</p><ul>
<li>向量 \({\mathbf v}\) 是 \((1,0)\)-張量，分量為 \(v^i\)。</li>
<li>設 \(a_1,\dots,a_n\in\mathbb R\)，線性泛函 \(V\to\mathbb R,\ {\mathbf v}\mapsto\sum_{i=1}^na_iv^i\) 是 \((0,1)\)-張量，分量為 \(a_i\)。</li>
<li>恆等映射 \(\mathrm{id}_V:V\to V\) 是 \((1,1)\)-張量，在任何基底下分量都是 \(\delta^i{}_j\)。</li>
<li>內積 \(V\times V\to\mathbb R,\ ({\mathbf u},{\mathbf v})\mapsto\sum_{i=1}^nu^iv^i\) 是 \((0,2)\)-張量，分量為 \(\delta_{ij}\)。</li>
<li>雙線性乘法 \(\mu:V\times V\to V\) 是 \((1,2)\)-張量，分量是由 \(\mu({\mathbf e}_i,{\mathbf e}_j)=\sum_{k=1}^nc^k{}_{ij}\,{\mathbf e}_k\) 定義的結構常數 \(c^k{}_{ij}\in\mathbb R\)，例如 \(\mathbb R^3\) 的外積（cross product），以及 \(m\times m\) 實矩陣空間 \(\mathrm{Mat}_m(\mathbb R)\cong\mathbb R^{m^2}\) 上的矩陣乘法。</li>
<li id="dg-ex-det">\(n=3\) 時，行列式 \(\det:V\times V\times V\to\mathbb R\) 是 \((0,3)\)-張量，分量 \(\varepsilon_{ijk}=\det({\mathbf e}_i,{\mathbf e}_j,{\mathbf e}_k)\) 在 \((i,j,k)\) 是 \((1,2,3)\) 的排列時是該排列的正負號，否則為 \(0\)。</li></ul></div>
<div class="def" id="dg-def-tensor-field"><p><b>定義 1.4</b>　令 \(M\) 為 \(n\) 維光滑流形，\(r,s\ge0\) 為整數，<a href="#dg-sym-fields">\(A:\Omega^1(M)^r\times\mathfrak X(M)^s\to C^\infty(M)\)</a> 為映射。以下性質等價［<a href="#dg-ref-2">2</a>，Rem. 1.147］：</p><ol>
<li id="dg-prop-tensoriality">\(A\) 是 \(C^\infty(M)\)-多重線性的。</li>
<li>對每一點 \(p\in M\)，存在 \(T_pM\) 上的 \((r,s)\)-<a href="#dg-def-tensor">張量</a> \(A_p:(T_p^*M)^r\times(T_pM)^s\to\mathbb R\)，使得對所有 \(\alpha^1,\dots,\alpha^r\in\Omega^1(M)\) 與 \({\mathbf X}_1,\dots,{\mathbf X}_s\in\mathfrak X(M)\)， \[ A(\alpha^1,\dots,\alpha^r,{\mathbf X}_1,\dots,{\mathbf X}_s)(p)=A_p\big(\alpha^1_p,\dots,\alpha^r_p,({\mathbf X}_1)_p,\dots,({\mathbf X}_s)_p\big) \]</li>
<li>對每個<a href="#dg-sym-chart">座標卡</a> \((U,(x^1,\dots,x^n))\)，存在 \(A^{i_1\dots i_r}{}_{j_1\dots j_s}\in C^\infty(U)\)，使得對所有 \(\alpha^1,\dots,\alpha^r\in\Omega^1(M)\) 與 \({\mathbf X}_1,\dots,{\mathbf X}_s\in\mathfrak X(M)\)，在 \(U\) 上 \[ A(\alpha^1,\dots,\alpha^r,{\mathbf X}_1,\dots,{\mathbf X}_s)=\sum_{i_1,\dots,i_r=1}^n\ \sum_{j_1,\dots,j_s=1}^nA^{i_1\dots i_r}{}_{j_1\dots j_s}\prod_{a=1}^r\alpha^a\!\left(\frac{\boldsymbol\partial}{\boldsymbol\partial x^{i_a}}\right)\prod_{b=1}^sdx^{j_b}({\mathbf X}_b) \]</li></ol>
<p>此時 \(A\) 稱為 \(M\) 上的 \((r,s)\)-<b>張量場</b>（tensor field），\(A_p\) 稱為 \(A\) 在 \(p\) 的值，\(A^{i_1\dots i_r}{}_{j_1\dots j_s}\) 稱為 \(A\) 在該座標卡中的<b>分量</b>。</p></div>
<div class="def" id="dg-field-valued"><p><b>定義 1.5</b>　令 \(M\) 為光滑流形，\(s\ge0\) 為整數，<a href="#dg-sym-fields">\(F:\mathfrak X(M)^s\to\mathfrak X(M)\)</a> 為映射（\(s=0\) 時即向量場 \(F\in\mathfrak X(M)\)）。以下性質等價：</p><ol>
<li>\(F\) 是 \(C^\infty(M)\)-多重線性的。</li>
<li>映射 \(\Omega^1(M)\times\mathfrak X(M)^s\to C^\infty(M),\ (\alpha,{\mathbf X}_1,\dots,{\mathbf X}_s)\mapsto\alpha(F({\mathbf X}_1,\dots,{\mathbf X}_s))\) 是 \((1,s)\)-<a href="#dg-def-tensor-field">張量場</a>。</li></ol>
<p>此時 \(F\) 也稱為 \(M\) 上的 \((1,s)\)-<b>張量場</b>。</p></div>
<div class="ex" id="dg-ex-fields"><p><b>例 1.6（張量場的範例）</b>　設 \(M\) 為 \(n\) 維光滑流形，以下都是 \(M\) 上的<a href="#dg-def-tensor-field">張量場</a>。</p><ul>
<li>函數 <a href="#dg-sym-fields">\(f\in C^\infty(M)\)</a> 的微分 \(df\) 是 \((0,1)\)-張量場，在 \(p\in M\) 把切向量 \({\mathbf v}\in T_pM\) 映到 \(f\) 沿 \({\mathbf v}\) 的方向導數，即 \(df_p:T_pM\to\mathbb R,\ df_p({\mathbf v})={\mathbf v}(f)\)，在<a href="#dg-sym-chart">座標卡</a> \((U,(x^1,\dots,x^n))\) 中分量為 \(\frac{\partial f}{\partial x^i}\)。</li>
<li>\(M\) 上的<a href="#dg-def-metric">度規</a> \(g\) 是 \((0,2)\)-張量場，在 \(p\in M\) 把兩個切向量映到實數，即 \(g_p:T_pM\times T_pM\to\mathbb R\)。</li>
<li id="dg-curvature">\(M\) 上的<a href="#dg-def-connection">聯絡</a> \(\nabla\) 的<b>曲率</b>（curvature）\(R:\mathfrak X(M)^3\to\mathfrak X(M)\) 把 \(({\mathbf X},{\mathbf Y},{\mathbf Z})\) 映到向量場 \[ R({\mathbf X},{\mathbf Y}){\mathbf Z}=\nabla_{\mathbf X}(\nabla_{\mathbf Y}{\mathbf Z})-\nabla_{\mathbf Y}(\nabla_{\mathbf X}{\mathbf Z})-\nabla_{[{\mathbf X},{\mathbf Y}]}{\mathbf Z} \] 其中 \([{\mathbf X},{\mathbf Y}]\) 是<a href="#dg-ex-bracket">李括號</a>。\(R\) 對 \({\mathbf X},{\mathbf Y},{\mathbf Z}\) 都是 \(C^\infty(M)\)-線性，故由<a href="#dg-field-valued">定義 1.5</a> 是 \((1,3)\)-張量場。</li></ul></div>
<div class="ex" id="dg-ex-bracket"><p><b>例 1.7（李括號不是張量場）</b>　設 \(M\) 為光滑流形。<a href="#dg-sym-fields">\({\mathbf X},{\mathbf Y}\in\mathfrak X(M)\)</a> 的<b>李括號</b>（Lie bracket）\([{\mathbf X},{\mathbf Y}]\in\mathfrak X(M)\) 由「對所有 \(h\in C^\infty(M)\)，\([{\mathbf X},{\mathbf Y}](h)={\mathbf X}({\mathbf Y}(h))-{\mathbf Y}({\mathbf X}(h))\)」定義。映射 \(({\mathbf X},{\mathbf Y})\mapsto[{\mathbf X},{\mathbf Y}]\) 不是 <a href="#dg-field-valued">\((1,2)\)-張量場</a>：對 \(f\in C^\infty(M)\)， \[ [f{\mathbf X},{\mathbf Y}]=f\,[{\mathbf X},{\mathbf Y}]-{\mathbf Y}(f)\,{\mathbf X} \] 右邊含有 \(f\) 的導數，所以它對 \({\mathbf X}\) 不是 \(C^\infty(M)\)-線性，不符合<a href="#dg-field-valued">定義 1.5</a>。</p></div>
</section>

<section id="dg-metric"><h2>2　度規與號差</h2>
<div class="def" id="dg-def-metric"><p><b>定義 2.1</b>　設 \(M\) 為 \(n\) 維光滑流形。\(M\) 上的<b>度規</b>（metric）是 \((0,2)\)-<a href="#dg-def-tensor-field">張量場</a> \(g\)，使得對每一點 \(p\in M\)，雙線性形式 \(g_p:T_pM\times T_pM\to\mathbb R\) 對稱且非退化。它在<a href="#dg-sym-chart">座標卡</a> \((U,(x^1,\dots,x^n))\) 中的分量為 \(g_{ij}:U\to\mathbb R,\ g_{ij}(p)=g_p\!\left(\frac{\boldsymbol\partial}{\boldsymbol\partial x^i}\big|_p,\frac{\boldsymbol\partial}{\boldsymbol\partial x^j}\big|_p\right)\)。</p></div>
<div class="def" id="dg-def-signature"><p><b>定義 2.2</b>　設 \(g\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-metric">度規</a>，\(p\in M\)。存在 \(T_pM\) 的基底 \(\{{\mathbf e}_1,\dots,{\mathbf e}_n\}\) 與整數 \(0\le\nu\le n\)，使得 \[ g_p({\mathbf e}_i,{\mathbf e}_j)=\begin{cases}-1,&i=j\le\nu\\+1,&i=j>\nu\\0,&i\ne j\end{cases} \] 且 \(\nu\) 與基底的選擇無關［<a href="#dg-ref-1">1</a>，Prop. 1.1.14］。這組正負號 \((\underbrace{-,\dots,-}_{\nu},\underbrace{+,\dots,+}_{n-\nu})\) 稱為 \(g_p\) 的<b>號差</b>（signature），\(\nu\) 稱為<b>指標</b>（index）。</p></div>
<p>設 \(g\) 為連通光滑流形 \(M\) 上的度規。在<a href="#dg-sym-chart">座標卡</a>中，\(g\) 的分量矩陣 \((g_{ij}(p))\) 對 \(p\) 連續且可逆，特徵值不會越過零，所以 \(g_p\) 的<a href="#dg-def-signature">號差</a>與 \(p\in M\) 無關。</p>
<div class="def" id="dg-def-lorentz"><p><b>定義 2.3</b>　設 \(g\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-metric">度規</a>，在每一點的<a href="#dg-def-signature">指標</a>都是 \(\nu\)。\(\nu=0\) 時 \(g\) 稱為<b>黎曼度規</b>（Riemannian metric）；\(n\ge2\) 且 \(\nu=1\) 時稱為<b>勞侖茲度規</b>（Lorentzian metric），號差為 \((-,+,\dots,+)\)；一般的 \(\nu\) 則稱<b>半黎曼度規</b>（semi-Riemannian metric）。</p></div>
<p id="dg-distance">度規不是度量空間的度量，只有黎曼度規給出後者。設 \(g\) 為連通光滑流形 \(M\) 上的<a href="#dg-def-lorentz">黎曼度規</a>，分段光滑曲線 \(\gamma:[a,b]\to M\) 的長度為 \(L(\gamma)=\int_a^b\sqrt{g_{\gamma(t)}(\boldsymbol\gamma'(t),\boldsymbol\gamma'(t))}\,dt\)，則 \[ d:M\times M\to[0,\infty),\qquad d(p,q)=\inf\{L(\gamma)\mid\gamma:[a,b]\to M\ \text{分段光滑},\ \gamma(a)=p,\ \gamma(b)=q\} \] 使 \((M,d)\) 成為度量空間［<a href="#dg-ref-1">1</a>，§2.3］。若 \(g\) 改為勞侖茲度規，則 \(g_p({\mathbf v},{\mathbf v})\)（\(p\in M\)、\({\mathbf v}\in T_pM\)）可為負或零，此構造不成立。</p>
<p>設 \(g\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-lorentz">半黎曼度規</a>，指標為 \(\nu\)，\(N\subseteq M\) 為子流形。\(g\) 在 \(N\) 上的限制是 \(p\mapsto g_p|_{T_pN\times T_pN}\)（\(p\in N\)）。\(g\) 為黎曼度規時，限制仍是黎曼度規；\(1\le\nu\le n-1\) 時，限制可能退化。</p>
<div class="ex" id="dg-ex-null"><p><b>例 2.4（度規限制到子流形後退化的範例）</b>　設 \((x^1,x^2)\) 為 \(\mathbb R^2\) 的標準座標，\(g\) 為分量 \(g_{11}=-1\)、\(g_{22}=1\)、\(g_{12}=g_{21}=0\) 的<a href="#dg-def-lorentz">勞侖茲度規</a>，\(N=\{(x^1,x^2)\in\mathbb R^2\mid x^1=x^2\}\)。對 \(p\in N\)，\(T_pN\) 由 \({\mathbf v}=\frac{\boldsymbol\partial}{\boldsymbol\partial x^1}\big|_p+\frac{\boldsymbol\partial}{\boldsymbol\partial x^2}\big|_p\) 張成，而 \(g_p({\mathbf v},{\mathbf v})=-1+1=0\)，所以 \(g\) 在 \(N\) 上的限制恆為零。</p></div></section>

<section id="dg-connection"><h2>3　列維-奇維塔聯絡</h2>
<div class="def" id="dg-def-connection"><p><b>定義 3.1</b>　設 \(M\) 為 \(n\) 維光滑流形。\(M\) 上的<b>聯絡</b>（connection）是 \(\mathbb R\)-雙線性映射 <a href="#dg-sym-fields">\(\nabla:\mathfrak X(M)\times\mathfrak X(M)\to\mathfrak X(M),\ ({\mathbf X},{\mathbf Y})\mapsto\nabla_{\mathbf X}{\mathbf Y}\)</a>，使得對所有 \(f\in C^\infty(M)\) 與 \({\mathbf X},{\mathbf Y}\in\mathfrak X(M)\)， \[ \nabla_{f{\mathbf X}}{\mathbf Y}=f\,\nabla_{\mathbf X}{\mathbf Y},\qquad\nabla_{\mathbf X}(f{\mathbf Y})={\mathbf X}(f)\,{\mathbf Y}+f\,\nabla_{\mathbf X}{\mathbf Y} \] 它在<a href="#dg-sym-chart">座標卡</a> \((U,(x^1,\dots,x^n))\) 中的<b>克氏符號</b>（Christoffel symbols）是由 \[\nabla_{\frac{\boldsymbol\partial}{\boldsymbol\partial x^i}}\frac{\boldsymbol\partial}{\boldsymbol\partial x^j}=\sum_{k=1}^n\Gamma^k_{ij}\,\frac{\boldsymbol\partial}{\boldsymbol\partial x^k} \] 定義的函數 \(\Gamma^k_{ij}\in C^\infty(U)\)。在 \(U\) 上設 \({\mathbf X}=\sum_{i=1}^nX^i\,\frac{\boldsymbol\partial}{\boldsymbol\partial x^i}\)、\({\mathbf Y}=\sum_{j=1}^nY^j\,\frac{\boldsymbol\partial}{\boldsymbol\partial x^j}\)，則 \[ \nabla_{\mathbf X}{\mathbf Y}=\sum_{k=1}^n\left(\sum_{i=1}^nX^i\,\frac{\partial Y^k}{\partial x^i}+\sum_{i=1}^n\sum_{j=1}^n\Gamma^k_{ij}X^iY^j\right)\frac{\boldsymbol\partial}{\boldsymbol\partial x^k} \]</p></div>
<div class="thm" id="dg-thm-levi-civita"><p><b>定理 3.2</b>　設 \(g\) 為光滑流形 \(M\) 上任意<a href="#dg-def-signature">號差</a>的<a href="#dg-def-metric">度規</a>。存在唯一的<a href="#dg-def-connection">聯絡</a> \(\nabla\)，稱為 \(g\) 的<b>列維-奇維塔聯絡</b>（Levi-Civita connection），使得對所有 <a href="#dg-sym-fields">\({\mathbf X},{\mathbf Y},{\mathbf Z}\in\mathfrak X(M)\)</a>［<a href="#dg-ref-1">1</a>，Thm. 1.3.4］：</p>
<ol><li>無撓（torsion-free）：\(\nabla_{\mathbf X}{\mathbf Y}-\nabla_{\mathbf Y}{\mathbf X}=[{\mathbf X},{\mathbf Y}]\)，右邊是<a href="#dg-ex-bracket">李括號</a>；</li>
<li>與度規相容（metric）：\({\mathbf X}\big(g({\mathbf Y},{\mathbf Z})\big)=g(\nabla_{\mathbf X}{\mathbf Y},{\mathbf Z})+g({\mathbf Y},\nabla_{\mathbf X}{\mathbf Z})\)。</li></ol>
<p>其中 \(g({\mathbf Y},{\mathbf Z})\in C^\infty(M)\) 是函數 \(p\mapsto g_p({\mathbf Y}_p,{\mathbf Z}_p)\)。</p></div>
<p id="dg-christoffel">設 \(g\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-metric">度規</a>，\(\nabla\) 為其<a href="#dg-thm-levi-civita">列維-奇維塔聯絡</a>。在<a href="#dg-sym-chart">座標卡</a> \((U,(x^1,\dots,x^n))\) 中，\(g_{ij}\) 為 \(g\) 的分量，\((g^{ij})\) 為矩陣 \((g_{ij})\) 的逆矩陣，則 \(\nabla\) 的<a href="#dg-def-connection">克氏符號</a>為［<a href="#dg-ref-1">1</a>，Prop. 1.3.9］\[ \Gamma^k_{ij}=\frac12\sum_{l=1}^ng^{kl}\left(\frac{\partial g_{jl}}{\partial x^i}+\frac{\partial g_{il}}{\partial x^j}-\frac{\partial g_{ij}}{\partial x^l}\right) \]</p>
<div class="ex" id="dg-ex-polar"><p><b>例 3.3（歐氏平面在極座標下的克氏符號）</b>　設 \(g\) 為 \(\mathbb R^2\) 的歐氏度規，\(g_{ij}\) 為其分量，\(\Gamma^k_{ij}\) 為其列維-奇維塔聯絡的<a href="#dg-christoffel">克氏符號</a>。在標準座標下 \(g_{ij}=\delta_{ij}\)，所有 \(\Gamma^k_{ij}=0\)。在極座標 \((x^1,x^2)=(r,\varphi)\) 下，同一個度規的分量是 \(g_{11}=1\)、\(g_{22}=r^2\)、\(g_{12}=g_{21}=0\)，非零的克氏符號為 \[ \Gamma^1_{22}=-r,\qquad\Gamma^2_{12}=\Gamma^2_{21}=\frac1r \] 張量場的分量若在一個座標下全為零，則張量場本身為零，在任何座標下的分量也都為零，故 \(\Gamma^k_{ij}\) 不是張量場的分量。</p></div>
<p id="dg-parallel">設 \(g\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-metric">度規</a>，\(\nabla\) 為其<a href="#dg-thm-levi-civita">列維-奇維塔聯絡</a>，\(I\subseteq\mathbb R\) 為區間，\(\gamma:I\to M\) 為光滑曲線，\(\boldsymbol\gamma'(t)\in T_{\gamma(t)}M\) 為其切向量，\({\mathbf Y}\) 為沿 \(\gamma\) 的光滑向量場，即 \({\mathbf Y}(t)\in T_{\gamma(t)}M\)。在<a href="#dg-sym-chart">座標卡</a> \((U,(x^1,\dots,x^n))\) 中，\(\Gamma^k_{ij}\) 為 \(\nabla\) 的<a href="#dg-def-connection">克氏符號</a>，記 \(\gamma^i=x^i\circ\gamma\)、\({\mathbf Y}(t)=\sum_{k=1}^nY^k(t)\,\frac{\boldsymbol\partial}{\boldsymbol\partial x^k}\big|_{\gamma(t)}\)，\({\mathbf Y}\) 沿 \(\gamma\) 的共變導數為 \[ (\nabla_{\boldsymbol\gamma'}{\mathbf Y})(t)=\sum_{k=1}^n\left(\frac{dY^k}{dt}(t)+\sum_{i=1}^n\sum_{j=1}^n\Gamma^k_{ij}(\gamma(t))\,\frac{d\gamma^i}{dt}(t)\,Y^j(t)\right)\frac{\boldsymbol\partial}{\boldsymbol\partial x^k}\Big|_{\gamma(t)} \] 對所有 \(t\in I\) 有 \((\nabla_{\boldsymbol\gamma'}{\mathbf Y})(t)=0\) 時，稱 \({\mathbf Y}\) 沿 \(\gamma\) <b>平行</b>（parallel）。對 \(a,b\in I\)，把 \({\mathbf Y}(a)\) 映到 \({\mathbf Y}(b)\)（\({\mathbf Y}\) 平行）的映射 \(T_{\gamma(a)}M\to T_{\gamma(b)}M\) 稱為<b>平行移動</b>（parallel transport），它是線性同構，且保持 \(g\)［<a href="#dg-ref-1">1</a>，Prop. 1.3.30］。</p>
<p id="dg-geodesic">設 \(g\) 為 \(n\) 維光滑流形 \(M\) 上的<a href="#dg-def-metric">度規</a>，\(\nabla\) 為其<a href="#dg-thm-levi-civita">列維-奇維塔聯絡</a>，\(I\subseteq\mathbb R\) 為區間。切向量場 \(\boldsymbol\gamma'\) 沿 \(\gamma\) <a href="#dg-parallel">平行</a>的光滑曲線 \(\gamma:I\to M\) 稱為<b>測地線</b>（geodesic）。在<a href="#dg-sym-chart">座標卡</a> \((U,(x^1,\dots,x^n))\) 中，\(\Gamma^k_{ij}\) 為 \(\nabla\) 的<a href="#dg-def-connection">克氏符號</a>，記 \(\gamma^i=x^i\circ\gamma\)，此條件即對 \(k=1,\dots,n\) 與所有 \(t\in I\)， \[ \frac{d^2\gamma^k}{dt^2}(t)+\sum_{i=1}^n\sum_{j=1}^n\Gamma^k_{ij}(\gamma(t))\,\frac{d\gamma^i}{dt}(t)\,\frac{d\gamma^j}{dt}(t)=0 \] 此時函數 \(t\mapsto g_{\gamma(t)}(\boldsymbol\gamma'(t),\boldsymbol\gamma'(t))\) 為常數。</p></section>

<section id="dg-sphere"><h2>4　球面上的平行移動</h2>
<div class="ex"><p><b>例 4.1（沿球面緯圈的平行移動）</b>　設 \(g\) 為 \(\mathbb R^3\) 的歐氏度規在單位球面 \(S^2\) 上的限制。在球座標 \((x^1,x^2)=(\theta,\varphi)\) 下分量為 \(g_{11}=1\)、\(g_{22}=\sin^2\theta\)、\(g_{12}=g_{21}=0\)，其列維-奇維塔聯絡非零的<a href="#dg-christoffel">克氏符號</a>為 \(\Gamma^1_{22}=-\sin\theta\cos\theta\)、\(\Gamma^2_{12}=\Gamma^2_{21}=\frac{\cos\theta}{\sin\theta}\)。設 \(0<\theta_0<\pi\)，\(\gamma:[0,2\pi]\to S^2\) 為緯圈 \(\theta(\gamma(t))=\theta_0\)、\(\varphi(\gamma(t))=t\)。沿 \(\gamma\) <a href="#dg-parallel">平行</a>且 \({\mathbf Y}(0)=\frac{\boldsymbol\partial}{\boldsymbol\partial \theta}\big|_{\gamma(0)}\) 的向量場為 \[ {\mathbf Y}(t)=\cos(t\cos\theta_0)\,\frac{\boldsymbol\partial}{\boldsymbol\partial \theta}\Big|_{\gamma(t)}-\frac{\sin(t\cos\theta_0)}{\sin\theta_0}\,\frac{\boldsymbol\partial}{\boldsymbol\partial \varphi}\Big|_{\gamma(t)} \] 繞一圈後，從 \({\mathbf Y}(0)\) 到 \({\mathbf Y}(2\pi)\) 的轉角為 \(2\pi(1-\cos\theta_0)\)（模 \(2\pi\)），等於 \(\gamma\) 所圍球冠 \(\{\theta\le\theta_0\}\) 的面積。紅色是 \({\mathbf Y}(0)\)，藍色是 \({\mathbf Y}(t)\)。</p>
<div class="fig"><svg id="sp" role="img" aria-label="球面緯圈上平行移動的向量"></svg><div>
<label for="th"><span>\(\theta_0\)</span><output id="oth"></output></label><input type="range" id="th" min="5" max="90" step="1">
<label for="ph"><span>\(t\)</span><output id="oph"></output></label><input type="range" id="ph" min="0" max="360" step="1">
<table><tbody><tr><th>從 \(\frac{\boldsymbol\partial}{\boldsymbol\partial \theta}\big|_{\gamma(t)}\) 到 \({\mathbf Y}(t)\) 的轉角 \(-t\cos\theta_0\)</th><td id="rot"></td></tr><tr><th>從 \({\mathbf Y}(0)\) 到 \({\mathbf Y}(2\pi)\) 的轉角 \(2\pi(1-\cos\theta_0)\)</th><td id="hol"></td></tr></tbody></table></div></div></div></section>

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
