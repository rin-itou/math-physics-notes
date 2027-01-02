(window.CHAPTERS ??= {}).la = {
  html: String.raw`
<section><h1>線性代數</h1>
<p>環都是有單位元的交換環。\(R\) 是體時，\(R\)-模就是 \(R\) 上的向量空間。</p>
<p>只有下列符號在整份筆記中意義固定；其他符號都只在宣告它的定義、命題、例或段落內有效。</p>
<ul id="la-symbols" data-toc="符號">
<li id="la-sym-delta">\(\delta_{ij}\) 與 \(\delta^i{}_j\) 在 \(i=j\) 時為 \(1\)，否則為 \(0\)。</li>
<li id="la-sym-cd">交換圖中，沿不同的箭頭走到同一處，所得的映射相同。虛線箭頭是唯一存在的映射。</li>
<li>模的元素用粗體，純量、分量與線性泛函用一般字體。</li></ul></section>

<section class="part" id="la-part-1"><h2>張量</h2></section>

<section id="la-dual"><h2>{#}　對偶空間</h2>

<h3 id="la-dual-1">對偶空間與對偶基底</h3>
<div class="def" id="la-def-dual" data-toc="定義 {#}　對偶空間"><p><b>定義 {#}（對偶空間）</b>　設 \(R\) 為交換環，\(V\) 為 <span data-dep="+模→對偶空間">\(R\)-模</span>。\(V\) 的<b data-one>對偶空間</b>（dual space）\(V^*\) 定義為 \(R\)-線性映射 \(V\to R\) 的全體所成的 \(R\)-模 \(\mathrm{Hom}_R(V,R)\)。<span data-dep="=對偶空間→線性泛函">\(V^*\)</span> 的元素稱為 \(V\) 上的<b>線性泛函</b>（linear functional）。</p></div>
<div class="thm" id="la-prop-dual-basis" data-toc="命題 {#}　對偶基底的存在唯一性" data-sym="\(n\) 為 \(V\) 的基底的元素個數"><p><b>命題 {#}（對偶基底的存在唯一性）</b>　設 \(R\) 為交換環，\(R\)-模 \(V\) 有基底 \(\{{\mathbf b}_1,\dots,{\mathbf b}_n\}\)，\(V^*\) 為 \(V\) 的<a href="#la-def-dual">對偶空間</a>。存在唯一的 \(b^1,\dots,b^n\in V^*\)，使得對所有 \(i,j\)，\(b^i({\mathbf b}_j)=\delta^i{}_j\)。\(\{b^1,\dots,b^n\}\) 是 \(V^*\) 的基底，而且對所有 \({\mathbf v}\in V\) 與 \(\alpha\in V^*\)， \[ {\mathbf v}=\sum_{i=1}^nb^i({\mathbf v})\,{\mathbf b}_i,\qquad\alpha=\sum_{i=1}^n\alpha({\mathbf b}_i)\,b^i \] ［<a href="#la-ref-1">1</a>，§4］</p><p>\(V\) 上的線性映射由基底上的值唯一決定，\(b^i\) 就是下圖的虛線，其中橫的箭頭是包含映射，斜的箭頭是 \({\mathbf b}_j\mapsto\delta^i{}_j\)。</p><div class="cds"><div class="cd" data-cd="\{{\mathbf b}_1,\dots,{\mathbf b}_n\}||V||R|b^i"></div></div></div>
<div class="def" id="la-def-dual-basis" data-toc="定義 {#}　對偶基底" data-sym="\(n\) 為 \(V\) 的基底的元素個數"><p><b>定義 {#}（對偶基底）</b>　設 \(R\) 為交換環，<span data-dep="+模">\(R\)-模</span> \(V\) 有基底 \(\{{\mathbf b}_1,\dots,{\mathbf b}_n\}\)。<a href="#la-prop-dual-basis">{##}</a> 的 <span data-dep="=對偶空間">\(V^*\)</span> 的基底 \(\{b^1,\dots,b^n\}\) 稱為 \(\{{\mathbf b}_1,\dots,{\mathbf b}_n\}\) 的<b data-one>對偶基底</b>（dual basis）。</p></div>
<div class="ex" id="la-ex-dual-basis" data-toc="例 {#}　對偶基底取決於整組基底" data-sym="\(x,y\in\mathbb R\)"><p><b>例 {#}（對偶基底取決於整組基底）</b>　設 \(V=\mathbb R^2\)，\({\mathbf v}=(x,y)\in V\)，\({\mathbf b}_1=(1,0)\)，\(\{b^1,b^2\}\) 為 \(\{{\mathbf b}_1,{\mathbf b}_2\}\) 的<a href="#la-def-dual-basis">對偶基底</a>。</p><ul>
<li>\({\mathbf b}_2=(0,1)\) 時，\(b^1({\mathbf v})=x\)，\(b^2({\mathbf v})=y\)。</li>
<li>\({\mathbf b}_2=(1,1)\) 時，\(b^1({\mathbf v})=x-y\)，\(b^2({\mathbf v})=y\)。</li></ul><p>兩者的 \({\mathbf b}_1\) 相同，\(b^1\) 卻不同。</p></div>

<h3 id="la-dual-2">雙重對偶</h3>
<div class="thm" id="la-prop-double-dual" data-toc="命題 {#}　雙重對偶" data-sym="\(\alpha\in V^*\)"><p><b>命題 {#}（雙重對偶）</b>　設 \(R\) 為交換環，\(V\) 為 \(R\)-模。對 \({\mathbf v}\in V\)，令 \(\mathrm{ev}_{\mathbf v}:V^*\to R,\ \alpha\mapsto\alpha({\mathbf v})\)。映射 \(V\to(V^*)^*,\ {\mathbf v}\mapsto\mathrm{ev}_{\mathbf v}\) 是 \(R\)-線性的，其中 \(V^*\) 與 \((V^*)^*\) 是<a href="#la-def-dual">對偶空間</a>。</p><ol><li>\(V\) 是有限生成投射模時，它是同構。\(V\) 有有限基底的情形見［<a href="#la-ref-1">1</a>，Thm. 4.2］；有限生成投射模是這種模的直和項，所以結論仍然成立。</li><li>\(R\) 是體時，它是同構的充分必要條件是 \(V\) 的維數有限。</li></ol></div>
<div class="ex" id="la-ex-double-dual" data-toc="例 {#}　與雙重對偶不同構的向量空間" data-sym="\(\alpha\in V^*\)"><p><b>例 {#}（與雙重對偶不同構的向量空間）</b>　設 \(K\) 為體，\(V=K[x]\)，它有可數基底 \(\{1,x,x^2,\dots\}\)。\(\alpha\mapsto(\alpha(x^k))_{k\ge0}\) 是<a href="#la-def-dual">對偶空間</a> \(V^*\) 到所有 \(K\) 中數列的同構，所以 \(V^*\) 的維數不可數。\((V^*)^*\) 的維數不小於 \(V^*\) 的維數，所以<a href="#la-prop-double-dual">{##}</a> 的映射不是滿射。</p></div>
<div class="ex" id="la-ex-reflexive" data-toc="例 {#}　與雙重對偶同構的非投射模" data-sym="\(a\in R\)；\(\alpha\in V^*\)"><p><b>例 {#}（與雙重對偶同構的非投射模）</b>　設 \(R=\mathbb Z/4\mathbb Z\)，\(V=R/2R\)。<a href="#la-def-dual">對偶空間</a> \(V^*\) 只有零映射與 \(\alpha:a+2R\mapsto2a\) 兩個元素，所以 \(V^*\cong V\)，\((V^*)^*\cong V\)。因為 \(\alpha(1+2R)=2\ne0\)，<a href="#la-prop-double-dual">{##}</a> 的映射是單射，又因兩邊都有兩個元素，它是同構。\(R\) 是局部環，有限生成投射模都有有限基底，元素個數是 \(4\) 的次方，所以 \(V\) 不是投射模。</p></div></section>

<section id="la-tensor"><h2>{#}　張量</h2>

<h3 id="la-tensor-1">張量與分量</h3>
<div class="def" id="la-def-tensor" data-toc="定義 {#}　張量" data-sym="\(n\) 為 \(V\) 的基底的元素個數"><p><b>定義 {#}（張量）</b>　設 \(R\) 為交換環，\(V\) 為 <span data-dep="+模→張量">\(R\)-模</span>，\(V^*\) 為其<a href="#la-def-dual" data-dep="=→張量">對偶空間</a>，\(r,s\ge0\) 為整數。\(V\) 上的 \((r,s)\)-<b>張量</b>（tensor）定義為 \(R\)-多重線性映射 \(A:(V^*)^r\times V^s\to R\)。</p>
<p>設 \(V\) 有基底 \(\{{\mathbf b}_1,\dots,{\mathbf b}_n\}\)，\(\{b^1,\dots,b^n\}\) 為其<a href="#la-def-dual-basis" data-dep="=→張量的分量">對偶基底</a>。<span data-dep="+張量→張量的分量">\(A\)</span> 在 \(\{{\mathbf b}_1,\dots,{\mathbf b}_n\}\) 下的<b data-one data-term="張量的分量">分量</b>定義為 \[ A^{i_1\dots i_r}{}_{j_1\dots j_s}=A(b^{i_1},\dots,b^{i_r},{\mathbf b}_{j_1},\dots,{\mathbf b}_{j_s})\in R \]</p></div>
<div class="ex" id="la-tensor-examples" data-toc="例 {#}　各類型張量" data-sym="\(\alpha\in V^*\)；\(n\) 為 \(V\) 的維數；\(m\) 為正整數"><p><b>例 {#}（各類型張量的範例）</b>　以下都是 \(V=\mathbb R^n\) 上的<a href="#la-def-tensor">張量</a>，分量都是在標準基底 \(\{{\mathbf e}_1,\dots,{\mathbf e}_n\}\) 下的分量，\({\mathbf u}=\sum_{i=1}^nu^i{\mathbf e}_i\)、\({\mathbf v}=\sum_{i=1}^nv^i{\mathbf e}_i\)。</p><ul>
<li id="la-ex-vector">向量 \({\mathbf v}\in V\) 給出的映射 \(V^*\to\mathbb R,\ \alpha\mapsto\alpha({\mathbf v})\) 是 \((1,0)\)-張量，分量為 \(v^i\)。</li>
<li>設 \(a_1,\dots,a_n\in\mathbb R\)，<a href="#la-def-dual">線性泛函</a> \(V\to\mathbb R,\ {\mathbf v}\mapsto\sum_{i=1}^na_iv^i\) 是 \((0,1)\)-張量，分量為 \(a_i\)。</li>
<li id="la-ex-map">線性映射 \(L:V\to V\) 給出的映射 \(V^*\times V\to\mathbb R,\ (\alpha,{\mathbf v})\mapsto\alpha(L({\mathbf v}))\) 是 \((1,1)\)-張量，分量是滿足 \(L({\mathbf e}_j)=\sum_{i=1}^nA^i{}_j\,{\mathbf e}_i\) 的 \(A^i{}_j\in\mathbb R\)，也就是 \(L\) 的矩陣。\(L\) 是恆等映射時，在任何基底下分量都是 \(\delta^i{}_j\)。</li>
<li id="la-ex-bilinear">設 \((a_{ij})\) 為 \(n\times n\) 實矩陣，雙線性形式 \(V\times V\to\mathbb R,\ ({\mathbf u},{\mathbf v})\mapsto\sum_{i=1}^n\sum_{j=1}^na_{ij}u^iv^j\) 是 \((0,2)\)-張量，分量為 \(a_{ij}\)。\(a_{ij}=\delta_{ij}\) 時，它是標準內積。</li>
<li>雙線性乘法 \(\mu:V\times V\to V\) 給出的映射 \(V^*\times V\times V\to\mathbb R,\ (\alpha,{\mathbf u},{\mathbf v})\mapsto\alpha(\mu({\mathbf u},{\mathbf v}))\) 是 \((1,2)\)-張量，分量是滿足 \(\mu({\mathbf e}_i,{\mathbf e}_j)=\sum_{k=1}^nc^k{}_{ij}\,{\mathbf e}_k\) 的 \(c^k{}_{ij}\in\mathbb R\)，例如 \(\mathbb R^3\) 的外積（cross product），以及 \(m\times m\) 實矩陣空間 \(\mathrm{Mat}_m(\mathbb R)\cong\mathbb R^{m^2}\) 上的矩陣乘法。</li>
<li id="la-ex-det">\(n=3\) 時，行列式 \(\det:V\times V\times V\to\mathbb R\) 是 \((0,3)\)-張量，分量 \(\varepsilon_{ijk}=\det({\mathbf e}_i,{\mathbf e}_j,{\mathbf e}_k)\) 在 \((i,j,k)\) 是 \((1,2,3)\) 的排列時是該排列的正負號，否則為 \(0\)。</li></ul></div>
<div class="thm" id="la-prop-components" data-toc="命題 {#}　張量由分量決定" data-sym="\({\mathbf v}_1,\dots,{\mathbf v}_s\in V\)；\(\alpha^1,\dots,\alpha^r\in V^*\)；\(n\) 為 \(V\) 的基底的元素個數"><p><b>命題 {#}（張量由分量決定）</b>　設 \(R\) 為交換環，\(R\)-模 \(V\) 有基底 \(\{{\mathbf b}_1,\dots,{\mathbf b}_n\}\)，\(\{b^1,\dots,b^n\}\) 為其<a href="#la-def-dual-basis">對偶基底</a>。</p><ol>
<li>設 \(A\) 為 \(V\) 上的 \((r,s)\)-<a href="#la-def-tensor">張量</a>，則對所有 \(\alpha^1,\dots,\alpha^r\in V^*\) 與 \({\mathbf v}_1,\dots,{\mathbf v}_s\in V\)， \[ \begin{aligned}&A(\alpha^1,\dots,\alpha^r,{\mathbf v}_1,\dots,{\mathbf v}_s)\\&=\sum_{i_1,\dots,i_r=1}^n\ \sum_{j_1,\dots,j_s=1}^nA^{i_1\dots i_r}{}_{j_1\dots j_s}\,\alpha^1({\mathbf b}_{i_1})\cdots\alpha^r({\mathbf b}_{i_r})\,b^{j_1}({\mathbf v}_1)\cdots b^{j_s}({\mathbf v}_s)\end{aligned} \]</li>
<li>任意給定 \(R\) 中的 \(n^{r+s}\) 個元素 \(a^{i_1\dots i_r}{}_{j_1\dots j_s}\)，存在唯一的 \((r,s)\)-張量以它們為分量。下圖中，\(X\) 是 \(r\) 個對偶基底的元素與 \(s\) 個基底的元素所成的 \((b^{i_1},\dots,b^{i_r},{\mathbf b}_{j_1},\dots,{\mathbf b}_{j_s})\) 的全體，橫的箭頭是包含映射，\(a\) 把這個元素對應到 \(a^{i_1\dots i_r}{}_{j_1\dots j_s}\)，虛線是多重線性映射。<div class="cds"><div class="cd" data-cd="X||(V^*)^r\times V^s|a|R|A"></div></div></li></ol></div>

<h3 id="la-tensor-2">換基底</h3>
<div class="thm" id="la-prop-change" data-toc="命題 {#}　換基底公式" data-sym="\(n\) 為 \(V\) 的基底的元素個數"><p><b>命題 {#}（換基底公式）</b>　設 \(R\) 為交換環，\(\{{\mathbf b}_1,\dots,{\mathbf b}_n\}\) 與 \(\{\widetilde{\mathbf b}_1,\dots,\widetilde{\mathbf b}_n\}\) 都是 \(R\)-模 \(V\) 的基底，矩陣 \(P=(P^i{}_j)\) 滿足 \(\widetilde{\mathbf b}_j=\sum_{i=1}^nP^i{}_j\,{\mathbf b}_i\)，\(Q=(Q^i{}_j)\) 為 \(P\) 的逆矩陣。</p><ol>
<li><a href="#la-def-dual-basis">對偶基底</a>滿足 \(\widetilde b^i=\sum_{j=1}^nQ^i{}_j\,b^j\)。</li>
<li>設 \(A\) 為 \(V\) 上的 \((r,s)\)-<a href="#la-def-tensor">張量</a>，在兩個基底下的分量依序是 \(A^{i_1\dots i_r}{}_{j_1\dots j_s}\) 與 \(\widetilde A^{k_1\dots k_r}{}_{l_1\dots l_s}\)，則 \[ \begin{aligned}&\widetilde A^{k_1\dots k_r}{}_{l_1\dots l_s}\\&=\sum_{i_1,\dots,i_r=1}^n\ \sum_{j_1,\dots,j_s=1}^nQ^{k_1}{}_{i_1}\cdots Q^{k_r}{}_{i_r}\,P^{j_1}{}_{l_1}\cdots P^{j_s}{}_{l_s}\,A^{i_1\dots i_r}{}_{j_1\dots j_s}\end{aligned} \]</li>
<li>把 \((1,1)\)-張量與 \((0,2)\)-張量的分量排成矩陣，左邊的指標是列，右邊的指標是行，則換基底的公式依序是［<a href="#la-ref-5">5</a>，Thm. 2.8］ \[ \widetilde A=P^{-1}AP,\qquad\widetilde A=P^{\mathsf T}AP \]</li></ol></div>
<div class="ex" id="la-ex-change" data-toc="例 {#}　矩陣相同、類型不同的張量" data-sym="\(L\) 為線性映射；\(B\) 為雙線性形式；\({\mathbf b}_1,{\mathbf b}_2\) 為圖中的基底；\(\alpha\in V^*\)"><p><b>例 {#}（矩陣相同、類型不同的張量）</b>　設 \(V=\mathbb R^2\)，\(M=\begin{pmatrix}2&1\\1&1\end{pmatrix}\)。線性映射 \(L:{\mathbf v}\mapsto M{\mathbf v}\) 給出 \((1,1)\)-<a href="#la-def-tensor">張量</a> \((\alpha,{\mathbf v})\mapsto\alpha(L({\mathbf v}))\)，雙線性形式 \(B:({\mathbf u},{\mathbf v})\mapsto{\mathbf u}^{\mathsf T}M{\mathbf v}\) 是 \((0,2)\)-張量。兩者在標準基底下的分量矩陣都是 \(M\)，在其他基底下依<a href="#la-prop-change">{##}</a> 改變，通常不相同。</p>
<div class="fig"><svg id="cb-svg" role="group" aria-label="平面上的向量 u、v 與可拖曳的基底 b₁、b₂"></svg><div>
<p>拖曳 \({\mathbf b}_1\)、\({\mathbf b}_2\) 的末端可以改變基底，也可以選取末端後用方向鍵移動。\({\mathbf u}\) 與 \({\mathbf v}\) 不動，格線是 \({\mathbf b}_1,{\mathbf b}_2\) 的整數倍。</p>
<div class="seg"><button type="button" data-cb="1,0,0,1">標準基底</button><button type="button" data-cb="2,0,0,1">伸長</button><button type="button" data-cb="0.8,0.6,-0.6,0.8">旋轉</button></div>
<table><thead><tr><td></td><th scope="col" style="text-align: right">標準基底</th><th scope="col" style="text-align: right">\(\{{\mathbf b}_1,{\mathbf b}_2\}\)</th></tr></thead><tbody>
<tr><th scope="row">\({\mathbf u}\) 的分量</th><td id="cb-u0"></td><td id="cb-u1"></td></tr>
<tr><th scope="row">\({\mathbf v}\) 的分量</th><td id="cb-v0"></td><td id="cb-v1"></td></tr>
<tr><th scope="row">\(B({\mathbf u},{\mathbf v})\)</th><td id="cb-b0"></td><td id="cb-b1"></td></tr>
<tr><th scope="row">\(L\) 的矩陣</th><td id="cb-l0"></td><td id="cb-l1"></td></tr>
<tr><th scope="row">　跡</th><td id="cb-lt0"></td><td id="cb-lt1"></td></tr>
<tr><th scope="row">　行列式</th><td id="cb-ld0"></td><td id="cb-ld1"></td></tr>
<tr><th scope="row">\(B\) 的矩陣</th><td id="cb-m0"></td><td id="cb-m1"></td></tr>
<tr><th scope="row">　跡</th><td id="cb-mt0"></td><td id="cb-mt1"></td></tr>
<tr><th scope="row">　行列式</th><td id="cb-md0"></td><td id="cb-md1"></td></tr></tbody></table></div></div>
<p>\(B({\mathbf u},{\mathbf v})\) 由 \({\mathbf u}\)、\({\mathbf v}\) 與 \(B\) 在同一個基底下的分量算出，與基底無關。\(L\) 的矩陣的跡與行列式也與基底無關。\(B\) 的矩陣的跡會隨基底改變，行列式會乘上 \((\det P)^2\)，其中 \(P\) 是以 \({\mathbf b}_1,{\mathbf b}_2\) 為行的矩陣。</p></div>
<div class="ex" id="la-ex-not-tensor" data-toc="例 {#}　不是張量的分量的陣列"><p><b>例 {#}（不是張量的分量的陣列）</b>　設 \(n\ge1\)，\(V=\mathbb R^n\)。沒有 \((0,2)\)-<a href="#la-def-tensor">張量</a>在 \(V\) 的每個基底下分量都是 \(\delta_{ij}\)：若在 \(\{{\mathbf b}_1,\dots,{\mathbf b}_n\}\) 下的分量是 \(\delta_{ij}\)，由<a href="#la-prop-change">{##}</a>，在 \(\{2{\mathbf b}_1,\dots,2{\mathbf b}_n\}\) 下的分量是 \(4\delta_{ij}\)。相對地，恆等映射給出的 <a href="#la-ex-map">\((1,1)\)-張量</a>在每個基底下分量都是 \(\delta^i{}_j\)。</p></div></section>

<section id="la-product"><h2>{#}　張量積</h2>

<h3 id="la-product-1">模的張量積</h3>
<div class="thm" id="la-thm-product" data-toc="定理 {#}　雙線性映射的萬有性質"><p><b>定理 {#}（雙線性映射的萬有性質）</b>　設 \(R\) 為交換環，\(V,W\) 為 \(R\)-模。</p><ol>
<li>存在 \(R\)-模 \(E\) 與 \(R\)-雙線性映射 \(\tau:V\times W\to E\)，使得對每個 \(R\)-模 \(U\) 與每個 \(R\)-雙線性映射 \(f:V\times W\to U\)，都存在唯一的 \(R\)-線性映射 \(F:E\to U\) 滿足 \(f=F\circ\tau\)［<a href="#la-ref-2">2</a>，Thm. 3.2］。<div class="cds"><div class="cd" data-cd="V\times W|\tau|E|f|U|F"></div></div></li>
<li>若 \((E',\tau')\) 也滿足 (1)，則存在唯一的同構 \(\phi:E\to E'\)，使得 \(\tau'=\phi\circ\tau\)［<a href="#la-ref-2">2</a>，§3］。<div class="cds"><div class="cd" data-cd="V\times W|\tau|E|\tau'|E'|\phi"></div></div></li></ol></div>
<div class="def" id="la-def-product" data-toc="定義 {#}　張量積" data-sym="\({\mathbf v}\in V\)；\({\mathbf w}\in W\)"><p><b>定義 {#}（張量積）</b>　設 \(R\) 為交換環，\(V,W\) 為 <span data-dep="+模">\(R\)-模</span>，\(E\) 與 \(\tau\) 如<a href="#la-thm-product">{##}</a>。\(E\) 稱為 \(V\) 與 \(W\) 的<b data-one>張量積</b>（tensor product），記為 \(V\otimes_RW\) 或 \(V\otimes W\)。\(\tau({\mathbf v},{\mathbf w})\) 記為 \({\mathbf v}\otimes{\mathbf w}\)，這種形式的元素稱為 <span data-dep="=張量積→純張量">\(V\otimes W\)</span> 中的<b>純張量</b>（elementary tensor）。</p></div>
<div class="thm" id="la-prop-product" data-toc="命題 {#}　張量積的性質" data-sym="\(I\) 為指標集合；\(a\in R\)；\({\mathbf u}\in U\)；\({\mathbf v}\in V\)；\({\mathbf w}\in W\)；\(n\) 為 \(V\) 的基底的元素個數；\(m\) 為 \(W\) 的基底的元素個數"><p><b>命題 {#}（張量積的性質）</b>　設 \(R\) 為交換環，\(U,V,W\) 與 \(W_i\)（\(i\in I\)）為 \(R\)-模，\(\otimes\) 為 \(R\) 上的<a href="#la-def-product">張量積</a>。</p><ol>
<li>\(V\otimes W\) 的每個元素都是有限個<a href="#la-def-product">純張量</a>的和［<a href="#la-ref-2">2</a>，§3］。</li>
<li>下列對應給出同構［<a href="#la-ref-2">2</a>，Thm. 5.1, 5.2, 5.4］： \[ V\otimes W\cong W\otimes V,\quad{\mathbf v}\otimes{\mathbf w}\mapsto{\mathbf w}\otimes{\mathbf v} \] \[ \begin{gathered}(U\otimes V)\otimes W\cong U\otimes(V\otimes W)\\({\mathbf u}\otimes{\mathbf v})\otimes{\mathbf w}\mapsto{\mathbf u}\otimes({\mathbf v}\otimes{\mathbf w})\end{gathered} \] \[ \begin{gathered}V\otimes\bigoplus_{i\in I}W_i\cong\bigoplus_{i\in I}(V\otimes W_i)\\{\mathbf v}\otimes({\mathbf w}_i)_i\mapsto({\mathbf v}\otimes{\mathbf w}_i)_i\end{gathered} \] 它們都由<a href="#la-thm-product">{##}</a> 得到，第二個要重複使用。下圖中，左上到右上、左上到右下的箭頭，依序把各個元素對應到上列對應的左邊與右邊。<div class="cds"><div class="cd" data-cd="V\times W||V\otimes W||W\otimes V|\cong"></div><div class="cd" data-cd="U\times V\times W||(U\otimes V)\otimes W||U\otimes(V\otimes W)|\cong"></div><div class="cd" data-cd="V\times\bigoplus_{i\in I}W_i||V\otimes\bigoplus_{i\in I}W_i||\bigoplus_{i\in I}(V\otimes W_i)|\cong"></div></div></li>
<li>\(a\otimes{\mathbf v}\mapsto a{\mathbf v}\) 給出同構 \(R\otimes V\cong V\)，因為 \((a,{\mathbf v})\mapsto a{\mathbf v}\) 滿足<a href="#la-thm-product">{##}</a> 的 (1)：<div class="cds"><div class="cd" data-cd="R\times V|\otimes|R\otimes V||V|\cong"></div></div></li>
<li>設 \(V\) 有基底 \(\{{\mathbf b}_1,\dots,{\mathbf b}_n\}\)，\(W\) 有基底 \(\{{\mathbf c}_1,\dots,{\mathbf c}_m\}\)，則 \(\{{\mathbf b}_i\otimes{\mathbf c}_j\mid1\le i\le n,\ 1\le j\le m\}\) 是 \(V\otimes W\) 的基底［<a href="#la-ref-2">2</a>，Thm. 4.9］。</li></ol></div>
<div class="ex" id="la-ex-product" data-toc="例 {#}　各種張量積" data-sym="\(d\) 為 \(a\) 與 \(b\) 的最大公因數；\(m,n\) 為正整數"><p><b>例 {#}（各種張量積的範例）</b>　以下的同構都由<a href="#la-def-product">純張量</a>上的值決定。各圖中斜的箭頭是同構與 \(\otimes\) 的合成。</p><ul>
<li>\(\mathbb R^m\otimes_{\mathbb R}\mathbb R^n\cong\mathrm{Mat}_{m\times n}(\mathbb R),\ {\mathbf v}\otimes{\mathbf w}\mapsto{\mathbf v}{\mathbf w}^{\mathsf T}\)，其中 \(\mathrm{Mat}_{m\times n}(\mathbb R)\) 是 \(m\times n\) 實矩陣空間。<div class="cds"><div class="cd" data-cd="\mathbb R^m\times\mathbb R^n|\otimes|\mathbb R^m\otimes_{\mathbb R}\mathbb R^n||\mathrm{Mat}_{m\times n}(\mathbb R)|\cong"></div></div></li>
<li>對交換環 \(R\)，\(R[x]\otimes_RR[y]\cong R[x,y],\ p(x)\otimes q(y)\mapsto p(x)q(y)\)［<a href="#la-ref-2">2</a>，Ex. 4.12］。<div class="cds"><div class="cd" data-cd="R[x]\times R[y]|\otimes|R[x]\otimes_RR[y]||R[x,y]|\cong"></div></div></li>
<li>\(\mathbb C\otimes_{\mathbb R}\mathbb C\cong\mathbb C\times\mathbb C,\ z\otimes w\mapsto(zw,z\bar w)\)。<div class="cds"><div class="cd" data-cd="\mathbb C\times\mathbb C|\otimes|\mathbb C\otimes_{\mathbb R}\mathbb C||\mathbb C\times\mathbb C|\cong"></div></div></li>
<li>設 \(a,b\) 為正整數，\(d\) 為其最大公因數，則 \(\mathbb Z/a\mathbb Z\otimes_{\mathbb Z}\mathbb Z/b\mathbb Z\cong\mathbb Z/d\mathbb Z\)［<a href="#la-ref-2">2</a>，Thm. 4.1］。\(d=1\) 時張量積為零。<div class="cds"><div class="cd" data-cd="\mathbb Z/a\mathbb Z\times\mathbb Z/b\mathbb Z|\otimes|\mathbb Z/a\mathbb Z\otimes_{\mathbb Z}\mathbb Z/b\mathbb Z||\mathbb Z/d\mathbb Z|\cong"></div></div></li></ul></div>
<div class="ex" id="la-ex-elementary" data-toc="例 {#}　不是純張量的元素" data-sym="\(m\) 為 \(W\) 的基底的元素個數；\(n\) 為 \(V\) 的基底的元素個數；\(x^i,y^j\in R\)"><p><b>例 {#}（不是純張量的元素）</b>　設 \(R\) 為交換環，\(R\)-模 \(V,W\) 依序有基底 \(\{{\mathbf b}_1,\dots,{\mathbf b}_n\}\) 與 \(\{{\mathbf c}_1,\dots,{\mathbf c}_m\}\)。對 \({\mathbf v}=\sum_{i=1}^nx^i{\mathbf b}_i\) 與 \({\mathbf w}=\sum_{j=1}^my^j{\mathbf c}_j\)， \[ {\mathbf v}\otimes{\mathbf w}=\sum_{i=1}^n\sum_{j=1}^mx^iy^j\,{\mathbf b}_i\otimes{\mathbf c}_j \] 所以 \(\sum_{i=1}^n\sum_{j=1}^ma^{ij}\,{\mathbf b}_i\otimes{\mathbf c}_j\) 是<a href="#la-def-product">純張量</a>的充分必要條件是：存在 \(x^1,\dots,x^n,y^1,\dots,y^m\in R\)，使得 \(a^{ij}=x^iy^j\)。</p><p>這時矩陣 \((a^{ij})\) 的第 \(i\) 列是 \((y^1,\dots,y^m)\) 的 \(x^i\) 倍，所以每個 \(2\times2\) 子行列式都是 \(0\)，即對所有 \(i,j,k,l\)，\(a^{ij}a^{kl}=a^{il}a^{kj}\)。反過來是否成立，取決於 \(R\)。</p><ul>
<li>\(R\) 是體時成立。矩陣的秩是各列張成的子空間的維數。子行列式都是 \(0\) 時，秩為 \(0\) 或 \(1\)，所以各列都是同一列的倍數。秩為 \(0\) 的情形是零元素。</li>
<li>\(R\) 是唯一分解整環時，例如 \(\mathbb Z\)，仍然成立：非零的列除以該列各項的最大公因數，所得的列在相差可逆元素的倍數之下都相同，取它為 \((y^1,\dots,y^m)\)。</li>
<li>\(R=\mathbb Z[\sqrt{-5}]\) 時不成立。矩陣 \(\begin{pmatrix}2&1+\sqrt{-5}\\1-\sqrt{-5}&3\end{pmatrix}\) 的行列式是 \(6-6=0\)。若 \(x^1y^1=2\)，因為 \(2\) 不可約，\(x^1\) 或 \(y^1\) 可逆，於是 \(2\) 整除 \(x^2y^1=1-\sqrt{-5}\) 或 \(x^1y^2=1+\sqrt{-5}\)，兩者都不可能。</li></ul><p>\(n=m=2\) 時的例子：</p><ul>
<li>\({\mathbf b}_1\otimes{\mathbf c}_1+{\mathbf b}_1\otimes{\mathbf c}_2+{\mathbf b}_2\otimes{\mathbf c}_1+{\mathbf b}_2\otimes{\mathbf c}_2=({\mathbf b}_1+{\mathbf b}_2)\otimes({\mathbf c}_1+{\mathbf c}_2)\) 是純張量，矩陣是 \(\begin{pmatrix}1&1\\1&1\end{pmatrix}\)。</li>
<li>\({\mathbf b}_1\otimes{\mathbf c}_1+{\mathbf b}_2\otimes{\mathbf c}_2\) 在 \(R\ne0\) 時不是純張量，矩陣是 \(\begin{pmatrix}1&0\\0&1\end{pmatrix}\)，行列式是 \(1\)［<a href="#la-ref-2">2</a>，Ex. 4.11］。</li></ul></div>

<h3 id="la-product-2">張量積與張量的關係</h3>
<div class="thm" id="la-prop-hom" data-toc="命題 {#}　張量積與線性映射" data-sym="\({\mathbf v}\in V\)；\({\mathbf w}\in W\)；\(\alpha\in V^*\)；\(F\in(V\otimes W)^*\)；\(\alpha^i\in V^*\)；\({\mathbf v}_i\in V\)"><p><b>命題 {#}（張量積與線性映射）</b>　設 \(R\) 為交換環，\(V,W\) 為 \(R\)-模，\(V\otimes W\) 為<a href="#la-def-product">張量積</a>。</p><ol>
<li>\(F\mapsto\big(({\mathbf v},{\mathbf w})\mapsto F({\mathbf v}\otimes{\mathbf w})\big)\) 是<a href="#la-def-dual">對偶空間</a> \((V\otimes W)^*\) 到雙線性映射 \(V\times W\to R\) 的全體的同構［<a href="#la-ref-2">2</a>，Cor. 5.8］。特別地，\((V\otimes V)^*\) 的元素對應到 \(V\) 上的 \((0,2)\)-<a href="#la-def-tensor">張量</a>。下圖中，雙線性映射 \(f\) 與線性映射 \(F\) 互相決定。<div class="cds"><div class="cd" data-cd="V\times W|\otimes|V\otimes W|f|R|F"></div></div></li>
<li>存在唯一的 \(R\)-線性映射 \(V^*\otimes W\to\mathrm{Hom}_R(V,W)\)，把 \(\alpha\otimes{\mathbf w}\) 對應到 \({\mathbf v}\mapsto\alpha({\mathbf v})\,{\mathbf w}\)。它對所有 \(W\) 都是同構的充分必要條件是 \(V\) 為有限生成投射模。下圖中，斜的箭頭是 \((\alpha,{\mathbf w})\mapsto\big({\mathbf v}\mapsto\alpha({\mathbf v})\,{\mathbf w}\big)\)。<div class="cds"><div class="cd" data-cd="V^*\times W|\otimes|V^*\otimes W||\mathrm{Hom}_R(V,W)|"></div></div></li></ol><p>(2) 中 \(V,W\) 都有有限基底的情形見［<a href="#la-ref-2">2</a>，Thm. 5.9］。\(V\) 是有限生成投射模時，它是某個 \(R^n\) 的直和項，而兩邊都把 \(V\) 的有限直和變成直和，所以歸結到 \(V=R\)。</p><p>反過來，只要 \(W=V\) 時它是滿射，\(V\) 就是有限生成投射模：恆等映射是某個 \(\sum_{i=1}^n\alpha^i\otimes{\mathbf v}_i\) 的像，所以對所有 \({\mathbf v}\in V\)，\({\mathbf v}=\sum_{i=1}^n\alpha^i({\mathbf v})\,{\mathbf v}_i\)，\(V\) 因此是 \(R^n\) 的直和項。</p></div>
<div class="def" id="la-def-power" data-toc="定義 {#}　張量冪"><p><b>定義 {#}（張量冪）</b>　設 \(R\) 為交換環，\(V\) 為 <span data-dep="+模">\(R\)-模</span>，\(r\ge0\) 為整數。\(V\) 的 \(r\) 次<b data-one>張量冪</b>（tensor power）\(V^{\otimes r}\) 在 \(r\ge1\) 時定義為 \(r\) 個 \(V\) 的<a href="#la-def-product" data-dep="=">張量積</a> \(V\otimes\cdots\otimes V\)，並定義 \(V^{\otimes0}=R\)。</p></div>
<div class="thm" id="la-thm-two" data-toc="定理 {#}　張量是張量積的元素" data-sym="\({\mathbf v}_1,\dots,{\mathbf v}_r\in V\)；\({\mathbf u}_1,\dots,{\mathbf u}_s\in V\)；\(\alpha^1,\dots,\alpha^r\in V^*\)；\(\beta^1,\dots,\beta^s\in V^*\)；\(n\) 為 \(V\) 的基底的元素個數；\({\mathbf w}_i\in V\)；\(\gamma^i\in V^*\)；\({\mathbf v}\in V\)"><p><b>定理 {#}（張量是張量積的元素）</b>　設 \(R\) 為交換環，\(V\) 為 \(R\)-模，\(r,s\ge0\) 為整數，\(V^{\otimes r}\) 與 \((V^*)^{\otimes s}\) 為<a href="#la-def-power">張量冪</a>。存在唯一的 \(R\)-線性映射 \[ \Phi:V^{\otimes r}\otimes(V^*)^{\otimes s}\to\{V\text{ 上的 }(r,s)\text{-張量}\} \] 把 \({\mathbf v}_1\otimes\cdots\otimes{\mathbf v}_r\otimes\beta^1\otimes\cdots\otimes\beta^s\) 對應到<a href="#la-def-tensor">張量</a> \[ \begin{aligned}&(\alpha^1,\dots,\alpha^r,{\mathbf u}_1,\dots,{\mathbf u}_s)\mapsto\alpha^1({\mathbf v}_1)\cdots\alpha^r({\mathbf v}_r)\,\beta^1({\mathbf u}_1)\cdots\beta^s({\mathbf u}_s)\end{aligned} \]</p><p>下圖中，\(\mu\) 把 \(({\mathbf v}_1,\dots,{\mathbf v}_r,\beta^1,\dots,\beta^s)\) 對應到這個張量。</p><div class="cds"><div class="cd" data-cd="V^r\times(V^*)^s|\otimes|V^{\otimes r}\otimes(V^*)^{\otimes s}|\mu|\{(r,s)\text{-張量}\}|\Phi"></div></div><ol>
<li>\(\Phi\) 對所有 \(r,s\) 都是同構的充分必要條件是 \(V\) 為有限生成投射模。充分性由<a href="#la-prop-double-dual">{##}</a> 與<a href="#la-prop-hom">{##}</a> 對 \(r+s\) 歸納得到。必要性只用到 \((r,s)=(1,0)\) 時的單射與 \((1,1)\) 時的滿射：\((\alpha,{\mathbf v})\mapsto\alpha({\mathbf v})\) 是某個 \(\sum_{i=1}^m{\mathbf w}_i\otimes\gamma^i\) 的像，所以 \(\alpha({\mathbf v})=\alpha\big(\sum_{i=1}^m\gamma^i({\mathbf v})\,{\mathbf w}_i\big)\) 對所有 \(\alpha\in V^*\) 成立，由單射得 \({\mathbf v}=\sum_{i=1}^m\gamma^i({\mathbf v})\,{\mathbf w}_i\)，\(V\) 因此是 \(R^m\) 的直和項。</li>
<li>設 \(V\) 有基底 \(\{{\mathbf b}_1,\dots,{\mathbf b}_n\}\)，\(\{b^1,\dots,b^n\}\) 為其<a href="#la-def-dual-basis">對偶基底</a>，則 \((r,s)\)-張量 \(A\) 對應的元素是 \[ \begin{aligned}&\Phi^{-1}(A)\\&=\sum_{i_1,\dots,i_r=1}^n\ \sum_{j_1,\dots,j_s=1}^nA^{i_1\dots i_r}{}_{j_1\dots j_s}\,{\mathbf b}_{i_1}\otimes\cdots\otimes{\mathbf b}_{i_r}\otimes b^{j_1}\otimes\cdots\otimes b^{j_s}\end{aligned} \]</li></ol></div>
<div class="ex" id="la-ex-differ" data-toc="例 {#}　張量不等於張量積的元素的模" data-sym="\(\Phi\) 為從張量積到張量的映射"><p><b>例 {#}（張量不等於張量積的元素的模）</b>　下列各項的 \(V\) 不是有限生成投射模，<a href="#la-thm-two">{##}</a> 的 \(\Phi\) 不是同構。</p><ul>
<li>設 \(K\) 為體，\(V\) 為 \(K\) 上的向量空間，基底 \(\{{\mathbf b}_i\mid i\in I\}\) 是無限集合，\((r,s)=(0,2)\)。\(\Phi\) 的像中每個 \(A\) 都使 \({\mathbf v}\mapsto A({\mathbf v},\cdot)\) 的像是有限維的。滿足 \(A({\mathbf b}_i,{\mathbf b}_j)=\delta_{ij}\) 的 \((0,2)\)-張量 \(A\) 沒有這個性質，所以 \(\Phi\) 不是滿射。</li>
<li>設 \(p\) 為質數，\(R=\mathbb Z/p^2\mathbb Z\)，\(V=R/pR\)，\((r,s)=(2,0)\)。\(V\otimes V\cong V\ne0\)，但 \(\Phi=0\)［<a href="#la-ref-2">2</a>，Ex. 5.12］。</li></ul></div>

<h3 id="la-product-3">兩個張量的張量積</h3>
<div class="def" id="la-def-tensor-times" data-toc="定義 {#}　張量的張量積" data-sym="\({\mathbf v}_1,\dots,{\mathbf v}_{s+s'}\in V\)；\(\alpha^1,\dots,\alpha^{r+r'}\in V^*\)"><p><b>定義 {#}（張量的張量積）</b>　設 \(R\) 為交換環，\(V\) 為 \(R\)-模，\(A\) 與 \(B\) 依序為 \(V\) 上的 \((r,s)\)-<a href="#la-def-tensor" data-dep="+">張量</a>與 \((r',s')\)-張量。\(A\) 與 \(B\) 的<b data-one data-term="張量的張量積">張量積</b> \(A\otimes B\) 定義為 \(V\) 上的 \((r+r',s+s')\)-張量 \[ \begin{aligned}&(A\otimes B)(\alpha^1,\dots,\alpha^{r+r'},{\mathbf v}_1,\dots,{\mathbf v}_{s+s'})\\&=A(\alpha^1,\dots,\alpha^r,{\mathbf v}_1,\dots,{\mathbf v}_s)\,B(\alpha^{r+1},\dots,\alpha^{r+r'},{\mathbf v}_{s+1},\dots,{\mathbf v}_{s+s'})\end{aligned} \]</p></div>
<div class="thm" id="la-prop-tensor-times" data-toc="命題 {#}　張量的張量積的分量"><p><b>命題 {#}（張量的張量積的分量）</b>　設 \(A,B\) 如<a href="#la-def-tensor-times">{##}</a>，\(V\) 有有限基底，則 \(A\otimes B\) 的<a href="#la-def-tensor">分量</a>是 \[ \begin{aligned}&(A\otimes B)^{i_1\dots i_{r+r'}}{}_{j_1\dots j_{s+s'}}\\&=A^{i_1\dots i_r}{}_{j_1\dots j_s}\,B^{i_{r+1}\dots i_{r+r'}}{}_{j_{s+1}\dots j_{s+s'}}\end{aligned} \] 把 \({\mathbf v}\in V\) 看成 \((1,0)\)-張量 \(\alpha\mapsto\alpha({\mathbf v})\) 時，<a href="#la-thm-two">{##}</a> 的 \(\Phi\) 把 \({\mathbf v}_1\otimes\cdots\otimes\beta^s\) 對應到張量 \({\mathbf v}_1,\dots,\beta^s\) 的張量積。</p></div></section>

<section id="la-contraction"><h2>{#}　縮並與升降指標</h2>

<h3 id="la-contraction-1">縮並</h3>
<div class="thm" id="la-prop-contraction" data-toc="命題 {#}　縮並的存在唯一性" data-sym="\({\mathbf v}_1,\dots,{\mathbf v}_r\in V\)；\(\beta^1,\dots,\beta^s\in V^*\)"><p><b>命題 {#}（縮並的存在唯一性）</b>　設 \(R\) 為交換環，\(V\) 為有限生成投射 \(R\)-模，\(1\le k\le r\)，\(1\le l\le s\)，\(\otimes\) 為<a href="#la-def-tensor-times">張量的張量積</a>，並把 \({\mathbf v}\in V\) 看成 \((1,0)\)-張量 \(\alpha\mapsto\alpha({\mathbf v})\)。存在唯一的 \(R\)-線性映射 \[ \begin{aligned}\mathrm C^k_l:\ &\{V\text{ 上的 }(r,s)\text{-張量}\}\to\{V\text{ 上的 }(r-1,s-1)\text{-張量}\}\end{aligned} \] 使得對所有 \({\mathbf v}_1,\dots,{\mathbf v}_r\in V\) 與 \(\beta^1,\dots,\beta^s\in V^*\)， \[ \begin{aligned}&\mathrm C^k_l({\mathbf v}_1\otimes\cdots\otimes{\mathbf v}_r\otimes\beta^1\otimes\cdots\otimes\beta^s)\\&=\beta^l({\mathbf v}_k)\,{\mathbf v}_1\otimes\cdots\widehat{{\mathbf v}_k}\cdots\otimes{\mathbf v}_r\otimes\beta^1\otimes\cdots\widehat{\beta^l}\cdots\otimes\beta^s\end{aligned} \] 其中 \(\widehat{{\mathbf v}_k}\) 與 \(\widehat{\beta^l}\) 表示略去該項。這由<a href="#la-thm-two">{##}</a> 與<a href="#la-thm-product">{##}</a> 得到。</p><p>下圖中，\(\sigma\) 把 \(({\mathbf v}_1,\dots,{\mathbf v}_r,\beta^1,\dots,\beta^s)\) 對應到上式的右邊。</p><div class="cds"><div class="cd" data-cd="V^r\times(V^*)^s|\otimes|\{(r,s)\text{-張量}\}|\sigma|\{(r-1,s-1)\text{-張量}\}|\mathrm C^k_l"></div></div></div>
<div class="def" id="la-def-contraction" data-toc="定義 {#}　縮並"><p><b>定義 {#}（縮並）</b>　設 \(R\) 為交換環，\(V\) 為有限生成投射 <span data-dep="-模">\(R\)-模</span>，\(A\) 為 \(V\) 上的 \((r,s)\)-<a href="#la-def-tensor" data-dep="+">張量</a>，\(1\le k\le r\)，\(1\le l\le s\)。<a href="#la-prop-contraction">{##}</a> 的 \(\mathrm C^k_l(A)\) 稱為 \(A\) 對第 \(k\) 個上標與第 \(l\) 個下標的<b data-one>縮並</b>（contraction）。</p></div>
<div class="thm" id="la-prop-contraction-components" data-toc="命題 {#}　縮並的分量" data-sym="\(n\) 為 \(V\) 的基底的元素個數"><p><b>命題 {#}（縮並的分量）</b>　設 \(A,k,l\) 如<a href="#la-def-contraction">{##}</a>，\(V\) 有基底 \(\{{\mathbf b}_1,\dots,{\mathbf b}_n\}\)。\(\mathrm C^k_l(A)\) 的<a href="#la-def-tensor">分量</a>是 \[ \sum_{m=1}^nA^{i_1\dots i_{k-1}\,m\,i_{k+1}\dots i_r}{}_{j_1\dots j_{l-1}\,m\,j_{l+1}\dots j_s} \]</p></div>
<div class="ex" id="la-ex-contraction" data-toc="例 {#}　縮並" data-sym="\({\mathbf v}\in V\)；\(\beta\in V^*\)；\(L_1,L_2\) 為線性映射 \(V\to V\)"><p><b>例 {#}（縮並的範例）</b>　設 \(V=\mathbb R^n\)，\(\{{\mathbf e}_1,\dots,{\mathbf e}_n\}\) 為標準基底，<a href="#la-def-tensor">張量</a>的分量都是在這個基底下的分量。</p><ul>
<li>\({\mathbf v}\in V\) 與 \(\beta\in V^*\) 的<a href="#la-def-tensor-times">張量積</a> \({\mathbf v}\otimes\beta\) 的<a href="#la-def-contraction">縮並</a>是 \(\beta({\mathbf v})\)。</li>
<li>線性映射 \(L:V\to V\) 給出的 <a href="#la-ex-map">\((1,1)\)-張量</a>的縮並是 \(\sum_{i=1}^nA^i{}_i\)，即 \(L\) 的矩陣的跡［<a href="#la-ref-3">3</a>，§6］。</li>
<li>設線性映射 \(L_1,L_2:V\to V\) 給出的 \((1,1)\)-張量依序是 \(A,B\)。\(A\otimes B\) 對第 \(2\) 個上標與第 \(1\) 個下標的縮並是 \(L_1\circ L_2\) 給出的 \((1,1)\)-張量，分量是矩陣乘積 \(\sum_{m=1}^nA^i{}_m\,B^m{}_j\)。</li>
<li>\((0,2)\)-張量 \(A\) 沒有上標，不能縮並。\(\sum_{i=1}^nA_{ii}\) 會隨基底改變：由<a href="#la-prop-change">{##}</a>，把每個基底向量乘以 \(2\)，它就變成 \(4\) 倍。</li></ul></div>

<h3 id="la-contraction-2">升降指標</h3>
<div class="def" id="la-def-musical" data-toc="定義 {#}　升降指標"><p><b>定義 {#}（升降指標）</b>　設 \(R\) 為交換環，\(V\) 為 \(R\)-模，\(g\) 為 \(V\) 上的 \((0,2)\)-<a href="#la-def-tensor" data-dep="+">張量</a>，使得 \(V\to V^*,\ {\mathbf v}\mapsto g({\mathbf v},\cdot)\) 是到<a href="#la-def-dual" data-dep="=">對偶空間</a>的同構。對 \({\mathbf v}\in V\)，\({\mathbf v}\) 對 \(g\) 的<b data-one>降指標</b>（lowering an index）定義為 \({\mathbf v}^\flat=g({\mathbf v},\cdot)\in V^*\)。對 \(\alpha\in V^*\)，\(\alpha\) 對 \(g\) 的<b data-one>升指標</b>（raising an index）定義為滿足 \(g(\alpha^\sharp,\cdot)=\alpha\) 的 \(\alpha^\sharp\in V\)。</p></div>
<div class="thm" id="la-prop-musical" data-toc="命題 {#}　升降指標的分量" data-sym="\(n\) 為 \(V\) 的基底的元素個數"><p><b>命題 {#}（升降指標的分量）</b>　設 \(R\) 為交換環，\(R\)-模 \(V\) 有基底 \(\{{\mathbf b}_1,\dots,{\mathbf b}_n\}\)，\(g\) 為 \(V\) 上的 \((0,2)\)-<a href="#la-def-tensor">張量</a>，\(g_{ij}\) 為其分量。</p><ol>
<li>\({\mathbf v}\mapsto g({\mathbf v},\cdot)\) 是同構 \(V\to V^*\) 的充分必要條件是矩陣 \((g_{ij})\) 可逆。\(R\) 是體時，這等價於：對所有 \({\mathbf w}\in V\) 都滿足 \(g({\mathbf v},{\mathbf w})=0\) 的 \({\mathbf v}\) 只有零向量［<a href="#la-ref-5">5</a>，Thm. 3.1］。</li>
<li>設 \((g_{ij})\) 可逆，逆矩陣為 \((g^{ij})\)。對 \({\mathbf v}=\sum_{i=1}^nv^i{\mathbf b}_i\in V\) 與 \(\alpha\in V^*\)，令 \(\alpha_j=\alpha({\mathbf b}_j)\)，則<a href="#la-def-musical">降指標與升指標</a>的分量是 \[ {\mathbf v}^\flat({\mathbf b}_j)=\sum_{i=1}^ng_{ij}v^i,\qquad\alpha^\sharp=\sum_{i=1}^n\sum_{j=1}^ng^{ji}\alpha_j\,{\mathbf b}_i \]</li></ol></div>
<div class="ex" id="la-ex-musical" data-toc="例 {#}　升降指標" data-sym="\(\alpha\in V^*\)；\({\mathbf w}\in V\)"><p><b>例 {#}（升降指標的範例）</b>　設 \(V=\mathbb R^n\)，\(g\) 如<a href="#la-def-musical">{##}</a>，\((g^{ij})\) 為 \(g\) 在標準基底下的分量矩陣的逆矩陣。</p><ul>
<li>\(n=2\) 且 \((g_{ij})=\begin{pmatrix}-1&0\\0&1\end{pmatrix}\) 時，\({\mathbf v}=(v^1,v^2)\) 的<a href="#la-def-musical">降指標</a>的分量是 \((-v^1,v^2)\)。</li>
<li>設 \(A\) 為 \((0,2)\)-<a href="#la-def-tensor">張量</a>。\((\alpha,{\mathbf w})\mapsto A(\alpha^\sharp,{\mathbf w})\) 是 \((1,1)\)-張量，分量是 \(\sum_{k=1}^ng^{ik}A_{kj}\)，它的<a href="#la-def-contraction">縮並</a>是 \(\sum_{i=1}^n\sum_{k=1}^ng^{ik}A_{ki}\)。在流形的一點取 \(g\) 為<a href="#dg-def-metric">度規</a>的值時，這就是 \((0,2)\)-張量場對 \(g\) 的<a href="#dg-prop-trace">跡</a>。</li></ul></div></section>

<section id="la-symmetry"><h2>{#}　對稱與交錯張量</h2>

<h3 id="la-symmetry-1">對稱、反對稱與交錯</h3>
<div class="def" id="la-def-symmetric" data-toc="定義 {#}　對稱、反對稱與交錯張量"><p><b>定義 {#}（對稱、反對稱與交錯張量）</b>　設 \(R\) 為交換環，\(V\) 為 \(R\)-模，\(s\ge0\) 為整數，\(A\) 為 \(V\) 上的 \((0,s)\)-<a href="#la-def-tensor" data-dep="~">張量</a>。</p><ol>
<li>對所有 \({\mathbf v}_1,\dots,{\mathbf v}_s\in V\)，交換任意兩個 \({\mathbf v}_i,{\mathbf v}_j\)（\(i\ne j\)）的位置，\(A({\mathbf v}_1,\dots,{\mathbf v}_s)\) 都不變時，\(A\) 稱為<b>對稱張量</b>（symmetric tensor）。</li>
<li>對所有 \({\mathbf v}_1,\dots,{\mathbf v}_s\in V\)，交換任意兩個 \({\mathbf v}_i,{\mathbf v}_j\)（\(i\ne j\)）的位置，\(A({\mathbf v}_1,\dots,{\mathbf v}_s)\) 都變號時，\(A\) 稱為<b>反對稱張量</b>（skew-symmetric tensor）。</li>
<li>只要 \({\mathbf v}_1,\dots,{\mathbf v}_s\in V\) 中有兩個相同，就有 \(A({\mathbf v}_1,\dots,{\mathbf v}_s)=0\) 時，\(A\) 稱為<b>交錯張量</b>（alternating tensor）。</li></ol></div>
<div class="thm" id="la-prop-alternating" data-toc="命題 {#}　反對稱與交錯的關係"><p><b>命題 {#}（反對稱與交錯的關係）</b>　設 \(R\) 為交換環，\(V\) 為 \(R\)-模。\(V\) 上的<a href="#la-def-symmetric">交錯張量</a>都是<a href="#la-def-symmetric">反對稱張量</a>［<a href="#la-ref-4">4</a>，Thm. 2.8］。\(2\) 在 \(R\) 中可逆時，反對稱張量也都是交錯張量［<a href="#la-ref-4">4</a>，Thm. 2.10］。</p></div>
<div class="ex" id="la-ex-symmetric" data-toc="例 {#}　對稱、反對稱與交錯張量"><p><b>例 {#}（對稱、反對稱與交錯張量的範例）</b>　</p><ul>
<li>\(\mathbb R^n\) 的標準內積是<a href="#la-def-symmetric">對稱張量</a>，\(\mathbb R^3\) 的<a href="#la-ex-det">行列式</a>是<a href="#la-def-symmetric">交錯張量</a>。</li>
<li>設 \(R=\mathbb Z/2\mathbb Z\)，\(V=R\)。\((0,2)\)-張量 \((a,b)\mapsto ab\) 是對稱張量，也是<a href="#la-def-symmetric">反對稱張量</a>，但在 \((1,1)\) 的值是 \(1\)，所以不是交錯張量［<a href="#la-ref-4">4</a>，Ex. 2.6］。</li>
<li>設 \(M\) 為光滑流形，\(k\ge1\)。\(C^\infty(M)\)-模 \(\mathfrak X(M)\) 上的交錯 \((0,k)\)-張量是 \(M\) 上的 \(k\)-<a href="#dg-def-form">形式</a>。</li></ul></div>

<h3 id="la-symmetry-2">維數與行列式</h3>
<div class="thm" id="la-prop-dimension" data-toc="命題 {#}　對稱張量與交錯張量的維數"><p><b>命題 {#}（對稱張量與交錯張量的維數）</b>　設 \(R\ne0\) 為交換環，\(R\)-模 \(V\) 有基底 \(\{{\mathbf b}_1,\dots,{\mathbf b}_n\}\)，\(n\ge1\)，\(s\ge0\) 為整數。\(V\) 上的 \((0,s)\)-張量、<a href="#la-def-symmetric">對稱</a> \((0,s)\)-張量與<a href="#la-def-symmetric">交錯</a> \((0,s)\)-張量都是有有限基底的 \(R\)-模，基底的元素個數依序是 \[ n^s,\qquad\binom{n+s-1}s,\qquad\binom ns \] 對稱張量由 \(i_1\le\cdots\le i_s\) 的<a href="#la-def-tensor">分量</a> \(A_{i_1\dots i_s}\) 決定，交錯張量由 \(i_1\lt\cdots\lt i_s\) 的分量決定，而且這些分量可以任意給定。\(s>n\) 時，交錯 \((0,s)\)-張量只有零［<a href="#la-ref-4">4</a>，Thm. 4.2］。</p></div>
<div class="ex" id="la-ex-decompose" data-toc="例 {#}　分解成對稱與交錯的部分"><p><b>例 {#}（分解成對稱與交錯的部分）</b>　設 \(K\) 為 \(2\ne0\) 的體，\(V\) 為 \(K\) 上的 \(n\) 維向量空間，\(n\ge1\)。</p><ul>
<li>每個 \((0,2)\)-<a href="#la-def-tensor">張量</a> \(A\) 都能唯一寫成<a href="#la-def-symmetric">對稱張量</a> \(S\) 與<a href="#la-def-symmetric">交錯張量</a> \(N\) 的和，分量是 \[ S_{ij}=\frac{A_{ij}+A_{ji}}2,\qquad N_{ij}=\frac{A_{ij}-A_{ji}}2 \] 維數的關係是 \(n^2=\frac{n(n+1)}2+\frac{n(n-1)}2\)，\(n=4\) 時是 \(16=10+6\)。</li>
<li>\((0,3)\)-張量在 \(n\ge2\) 時不一定能這樣分解。例如 \(n=2\) 時，由<a href="#la-prop-dimension">{##}</a>，\((0,3)\)-張量的維數是 \(8\)，對稱與交錯的部分依序只有 \(4\) 與 \(0\)。</li></ul></div>
<div class="thm" id="la-prop-det" data-toc="命題 {#}　行列式與交錯張量"><p><b>命題 {#}（行列式與交錯張量）</b>　設 \(R\) 為交換環，\(R\)-模 \(V\) 有基底 \(\{{\mathbf b}_1,\dots,{\mathbf b}_n\}\)，\(n\ge1\)。</p><ol>
<li>存在唯一的<a href="#la-def-symmetric">交錯</a> \((0,n)\)-張量 \(\omega\) 滿足 \(\omega({\mathbf b}_1,\dots,{\mathbf b}_n)=1\)，而且 \(V\) 上的每個交錯 \((0,n)\)-張量都是 \(\omega\) 的 \(R\) 倍。</li>
<li>設 \(L:V\to V\) 為 \(R\)-線性映射，\(A\) 為 \(V\) 上的交錯 \((0,n)\)-張量，則對所有 \({\mathbf v}_1,\dots,{\mathbf v}_n\in V\)［<a href="#la-ref-4">4</a>，Thm. 6.1］， \[ A(L({\mathbf v}_1),\dots,L({\mathbf v}_n))=\det(L)\,A({\mathbf v}_1,\dots,{\mathbf v}_n) \]</li></ol></div></section>

<section id="la-refs"><h2>參考文獻</h2><ol>
<li id="la-ref-1">K. Conrad, <i>Dual Modules</i>, <a href="https://kconrad.math.uconn.edu/blurbs/linmultialg/dualmod.pdf">PDF</a>。</li>
<li id="la-ref-2">K. Conrad, <i>Tensor Products</i>, <a href="https://kconrad.math.uconn.edu/blurbs/linmultialg/tensorprod.pdf">PDF</a>。</li>
<li id="la-ref-3">K. Conrad, <i>Tensor Products II</i>, <a href="https://kconrad.math.uconn.edu/blurbs/linmultialg/tensorprod2.pdf">PDF</a>。</li>
<li id="la-ref-4">K. Conrad, <i>Exterior Powers</i>, <a href="https://kconrad.math.uconn.edu/blurbs/linmultialg/extmod.pdf">PDF</a>。</li>
<li id="la-ref-5">K. Conrad, <i>Bilinear Forms</i>, <a href="https://kconrad.math.uconn.edu/blurbs/linmultialg/bilinearform.pdf">PDF</a>。</li></ol></section>
`,

  // 換基底的圖：平面上的 u、v 固定，b₁、b₂ 可以拖曳；表格比較 (1,1)- 與 (0,2)-張量的分量。
  init(root) {
    const svg = root.querySelector('#cb-svg');
    if (!svg) return;
    const $ = (i) => root.querySelector('#cb-' + i),
      L = (window.LAB = Object.assign({ cb: [1.5, -0.5, 0.5, 1] }, window.LAB)),
      M = [2, 1, 1, 1],
      u = [2, 1],
      v = [-1, 2],
      S = 360,
      k = 60; // 一單位的長度；畫面範圍是 −3 到 3
    // 矩陣寫成 [a, b, c, d]，第一列是 a、b。
    const mul = (A, B) => [
        A[0] * B[0] + A[1] * B[2],
        A[0] * B[1] + A[1] * B[3],
        A[2] * B[0] + A[3] * B[2],
        A[2] * B[1] + A[3] * B[3],
      ],
      det = (A) => A[0] * A[3] - A[1] * A[2],
      inv = (A) => [A[3], -A[1], -A[2], A[0]].map((x) => x / det(A)),
      act = (A, x) => [A[0] * x[0] + A[1] * x[1], A[2] * x[0] + A[3] * x[1]],
      flip = (A) => [A[0], A[2], A[1], A[3]];
    const f = (n) => {
        const s = String(+Math.abs(n).toFixed(2));
        return (n < 0 && +s ? '−' : '') + s;
      },
      pair = (x) => `(${x.map(f).join(', ')})`,
      mat = (A) =>
        katex.renderToString(
          `\\begin{pmatrix}${f(A[0])}&${f(A[1])}\\\\${f(A[2])}&${f(A[3])}\\end{pmatrix}`.replace(
            /−/g,
            '-',
          ),
        ),
      at = (x) => [S / 2 + k * x[0], S / 2 - k * x[1]];
    const column = (n, P) => {
      const Q = inv(P),
        x = act(Q, u),
        y = act(Q, v),
        A = mul(mul(Q, M), P),
        B = mul(mul(flip(P), M), P),
        By = act(B, y);
      $('u' + n).textContent = pair(x);
      $('v' + n).textContent = pair(y);
      $('b' + n).textContent = f(x[0] * By[0] + x[1] * By[1]);
      $('l' + n).innerHTML = mat(A);
      $('lt' + n).textContent = f(A[0] + A[3]);
      $('ld' + n).textContent = f(det(A));
      $('m' + n).innerHTML = mat(B);
      $('mt' + n).textContent = f(B[0] + B[3]);
      $('md' + n).textContent = f(det(B));
    };
    svg.setAttribute('viewBox', `0 0 ${S} ${S}`);
    svg.innerHTML =
      '<g></g>' +
      [0, 1]
        .map(
          (i) =>
            `<circle data-i="${i}" r="22" fill="transparent" tabindex="0" role="button" aria-label="b${'₁₂'[i]} 的末端，用方向鍵移動" style="cursor:grab;touch-action:none"/>`,
        )
        .join('');
    const art = svg.querySelector('g'),
      ends = [...svg.querySelectorAll('circle')];
    const line = (a, b, c, w) =>
      `<path d="M${at(a)}L${at(b)}" stroke="var(--${c})" stroke-width="${w}"/>`;
    const arrow = (x, c, w, name) => {
      const B = at(x),
        d = Math.atan2(-x[1], x[0]),
        h = [2.6, -2.6].map(
          (t) => `M${B}L${B[0] + 11 * Math.cos(d + t)},${B[1] + 11 * Math.sin(d + t)}`,
        );
      // 名稱放在箭頭的延長線上，太靠近邊緣時往內縮。
      const [X, Y] = [B[0] + 18 * Math.cos(d), B[1] + 18 * Math.sin(d)].map((z) =>
        Math.max(16, Math.min(S - 16, z)),
      );
      return `<path d="M${at([0, 0])}L${B}${h.join('')}" fill="none" stroke="var(--${c})" stroke-width="${w}" stroke-linecap="round"/><text x="${X}" y="${Y + 5}" text-anchor="middle" style="fill:var(--${c})">${name}</text>`;
    };
    const draw = () => {
      const [a, b, c, d] = L.cb,
        p = [a, b],
        q = [c, d],
        // 覆蓋整個畫面所需的格線數
        N = Math.ceil(
          (4.5 * Math.max(Math.hypot(a, b), Math.hypot(c, d))) / Math.abs(a * d - b * c),
        ),
        T = 9 / Math.min(Math.hypot(a, b), Math.hypot(c, d)) + N;
      let o = '';
      for (let i = -N; i <= N; i++)
        for (const [x, y] of [
          [p, q],
          [q, p],
        ])
          o += line(
            x.map((z, j) => i * z - T * y[j]),
            x.map((z, j) => i * z + T * y[j]),
            i ? 'line' : 'soft',
            1,
          );
      art.innerHTML =
        o +
        arrow(u, 'green', 3, 'u') +
        arrow(v, 'red', 3, 'v') +
        arrow(p, 'blue', 3.5, 'b₁') +
        arrow(q, 'blue', 3.5, 'b₂');
      [p, q].forEach((x, i) => {
        const [X, Y] = at(x);
        ends[i].setAttribute('cx', X);
        ends[i].setAttribute('cy', Y);
      });
      column(1, [a, c, b, d]);
      for (const e of root.querySelectorAll('[data-cb]'))
        e.setAttribute('aria-pressed', e.dataset.cb === L.cb.join());
    };
    // 太接近平行的兩個向量不接受，基底才不會退化。
    const move = (i, x) => {
      const n = [...L.cb];
      x.forEach((z, j) => (n[2 * i + j] = Math.max(-2.8, Math.min(2.8, Math.round(z * 10) / 10))));
      if (Math.abs(n[0] * n[3] - n[1] * n[2]) < 0.3) return;
      L.cb = n;
      draw();
    };
    ends.forEach((e, i) => {
      e.addEventListener('pointerdown', (ev) => e.setPointerCapture(ev.pointerId));
      e.addEventListener('pointermove', (ev) => {
        if (!e.hasPointerCapture(ev.pointerId)) return;
        const r = svg.getBoundingClientRect(),
          s = S / r.width;
        move(i, [((ev.clientX - r.left) * s - S / 2) / k, (S / 2 - (ev.clientY - r.top) * s) / k]);
      });
      e.addEventListener('keydown', (ev) => {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[
          ev.key
        ];
        if (!d) return;
        ev.preventDefault();
        move(i, [L.cb[2 * i] + d[0] / 10, L.cb[2 * i + 1] + d[1] / 10]);
      });
    });
    for (const e of root.querySelectorAll('[data-cb]'))
      e.addEventListener('click', () => {
        L.cb = e.dataset.cb.split(',').map(Number);
        draw();
      });
    column(0, [1, 0, 0, 1]);
    draw();
  },
};
