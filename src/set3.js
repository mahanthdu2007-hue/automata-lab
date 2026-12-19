function s3_guide(rows){
  return rows.map(([title,body,example])=>({title,html:`<p>${body}</p>`,demo(host){host.innerHTML=`<div class="math" style="font-size:clamp(16px,2vw,24px);white-space:pre-wrap">${example}</div>`}}))
}
const s3_lessons=[
[
["Read without consuming","An ε-edge lets the machine change state while the input stays still. Here it can skip the entire a block.","q₀  ── ε ──▶  q₁  ── ε ──▶  q₂"],
["Collect every starting option","Include q₀ itself and follow all ε-edges. This set is the first DFA state and already contains the final state.","A = closure(q₀)\n   = {q₀, q₁, q₂}   ✓"],
["Read one symbol","Only q₁ can read b. Follow ε again after the move to find every possible destination.","A  ── b ──▶  {q₁}\nB = closure(q₁) = {q₁, q₂}"],
["Finish the table","Repeat for every reachable set and symbol. Once b has been read, no remaining state can read a, so the empty set traps the machine.","B  ── a ──▶  ∅\n∅  ── a, b, c ──▶  ∅"]
],[
["Assume a finite machine exists","The regular pumping lemma promises a length n. Every sufficiently long word must have a repeatable nonempty part near its start.","n = 4     |xy| ≤ 4     |y| ≥ 1"],
["Choose equal blocks","Take n zeros followed by n ones. Even the latest legal end of y is inside the zeros.","0000 │ 1111"],
["Let the opponent split","The opponent controls the split. In this example y contains two zeros.","x = 0     y = 00     z = 01111"],
["Remove the loop","Zero copies of y leave fewer zeros than ones. Every legal split removes at least one zero, for any n, contradicting the lemma.","xy⁰z = 001111\n2 zeros ≠ 4 ones"]
],[
["Predict the next rule","An LL(1) parser scans left to right and chooses a production using one lookahead token. Start with this tiny grammar.","S → a S b | ε\nInput   aabb $"],
["Compute FIRST","FIRST lists possible beginnings. The empty rule also allows S to vanish.","FIRST(S) = {a, ε}"],
["Compute FOLLOW","S starts the grammar, so the end marker can follow it. Inside the recursive rule, b follows S.","FOLLOW(S) = {b, $}"],
["Fill the table","Place the recursive rule under a and the empty rule under FOLLOW. Two distinct options in one cell would prevent a unique prediction.","a     S → a S b\nb     S → ε\n$     S → ε"],
["Match the stack","Expand twice on a. On seeing b choose ε, then match the two remaining b tokens.","S ⇒ a S b ⇒ aa S bb ⇒ aabb   ✓"]
],[
["Divide the word","The second half must reverse the first. There is no separator to mark the middle.","1001 = 10 · 01"],
["Push the prefix","Each read places a symbol above the previous one. The top is shown on the left.","Z → 1Z → 01Z"],
["Guess the middle","An ε-transition changes to matching mode. Each possible guess creates a different branch.","q₀   01   01Z\n ↓ ε\nq₁   01   01Z"],
["Pop matching symbols","Read 0 then 1. One branch reaches the final state with no input left, which suffices for acceptance.","01Z → 1Z → Z\nq₂   ε   Z    ✓"]
],[
["Compare the first two blocks","One stack can count a symbols and cancel them against b symbols. Any trailing c symbols are allowed.","L₁ = {aⁿbⁿcᵐ}\naabbc   ✓"],
["Compare the last two blocks","The second machine skips a symbols and balances b against c. The same word now fails.","L₂ = {aᵐbⁿcⁿ}\naabbc   ✗"],
["Require both tests","Both machines accept exactly when all three counts match and the blocks are in order.","L₁ ∩ L₂ = {aⁿbⁿcⁿ}\naabbcc   ✓"],
["Pump a short window","In aⁿbⁿcⁿ the pumping window has length at most n. It touches at most two blocks, so deleting nonempty pumped material leaves one count unchanged and another smaller.","aaa │ bbb │ ccc\nDelete ab → aabbccc   ✗"],
["Apply De Morgan’s law","This intersection is therefore not context-free. Since context-free languages are closed under union, closure under complement would also imply closure under intersection, a contradiction.","A ∩ B = (Aᶜ ∪ Bᶜ)ᶜ"]
]];
defSim({ id:"3-1", learn:s3_guide(s3_lessons[0]), set:3, q:"I", unit:"Unit 1", co:"CO1", tool:"JFLAP",
  short:"ε-NFA → DFA (a*b*c*)",
  title:"ε-NFA → DFA using ε-closure",
  question:"ε-NFA→DFA using ε-closure for L = a*b*c*.",
  jflap:["Draw q₀ (loop a) –λ→ q₁ (loop b) –λ→ q₂ (loop c); q₂ final. JFLAP writes ε as λ.","<b>Convert → Convert to DFA</b>. JFLAP applies the λ-closure automatically when it expands each group.","Compare: JFLAP's DFA has the same subsets as the table here (it leaves out the trap state ∅)."],
  build(el){
    el.innerHTML=`<div class="card"><div class="toolbar">
    <label>Start <input id="sn-start" value="q0" size="6"></label>
    <label>Final states <input id="sn-final" value="q2" size="12"></label>
    <label>Test word <input id="sn-word" value="aabcc" size="12"></label>
    <button class="pri" id="sn-run">Build DFA</button><button class="chipbtn" id="sn-alt">Ends in 1</button></div>
    <label>Transitions · from, symbol, to (space separated, ε or eps for empty)
    <textarea rows="5" style="width:100%" id="sn-trans">q0 a q0
q0 eps q1
q1 b q1
q1 eps q2
q2 c q2</textarea></label><div role="alert" id="sn-msg"></div></div><div id="sn-out"></div>`;
    const field=k=>$("#sn-"+k,el);
    function run(){
      const start=field("start").value.trim(), finals=field("final").value.split(/[ ,]+/).filter(Boolean), word=field("word").value.trim();
      const trans=field("trans").value.trim().split(/\r?\n/).filter(x=>x.trim()).map(x=>x.trim().split(/\s+/));
      const fail=m=>field("msg").textContent=m;
      if(trans.length>45||trans.some(r=>r.length!==3||!/^([a-zA-Z0-9]|eps|ε|λ)$/.test(r[1])))return fail("Use up to 45 rows like q0 a q1. Symbols can be letters, digits or ε.");
      for(const t of trans)if(["eps","λ"].includes(t[1]))t[1]=EPS;
      const states=[...new Set([start,...finals,...trans.flatMap(([p,a,q])=>[p,q])])];
      if(states.length>8||states.some(s=>!/^[A-Za-z0-9_]{1,8}$/.test(s)||s in Object.prototype))return fail("Use up to 8 states with short names like q0.");
      const alpha=[...new Set(trans.map(t=>t[1]).filter(a=>a!==EPS))];
      if(!alpha.length||alpha.length>6||word.length>40||[...word].some(a=>!alpha.includes(a)))return fail("Use 1–6 input symbols. Enter up to 40 symbols from the alphabet or clear the test word.");
      const nfa={states,start,finals,trans};
      if(subsetConstruct(nfa,alpha,true,states).dstates.length>26)return fail("More than 26 DFA states. Simplify the machine for this diagram.");
      fail("");
      const pos=Object.fromEntries(states.map((s,i)=>[s,[200*(i%4),180*Math.floor(i/4)]]));
      subsetPage(field("out"),{nfa,alpha,pos,useEps:true,word,dx:220,dy:120,nfaTitle:"Your ε-NFA",doneNote:" A subset accepts if it contains any final state."},this.jflap);
    }
    field("run").onclick=run.bind(this);
    field("alt").onclick=()=>{field("start").value="q0";field("final").value="q1";field("word").value="101";field("trans").value="q0 0 q0\nq0 1 q0\nq0 1 q1";run.call(this)};
    run.call(this);
  }});
/* ---------- 3.II Pumping lemma game ---------- */
defSim({ id:"3-2", learn:s3_guide(s3_lessons[1]), set:3, q:"II", unit:"Unit 2", co:"CO2", tool:"JFLAP",
  short:"Pumping lemma game: 0ⁿ1ⁿ",
  title:"Pumping lemma game: {0ⁿ1ⁿ} is not regular",
  question:"Play the pumping lemma game to prove L = {0ⁿ1ⁿ | n ≥ 0} is not regular (JFLAP: Regular Pumping Lemma).",
  jflap:["Start JFLAP → <b>Regular Pumping Lemma</b> → choose the language aⁿbⁿ (JFLAP uses a and b).","Choose <b>You go first</b> and let the computer pick m (the pumping length).","Enter w = aᵐbᵐ. The computer splits w = xyz. Choose i = 0 (or 2): JFLAP shows that xyⁱz ∉ L and you win.","<b>Animate</b> shows the pumped string, matching the bars here."],
  build(el){
    el.innerHTML=layout({
      views:[{id:"g",label:"Play the game",html:`<div class="toolbar" style="flex-direction:column;align-items:stretch;gap:2px">
            <div class="slider-row"><span class="k"><b>1 · Adversary</b> picks pumping length n</span><input type="range" id="pl-n" min="1" max="9" value="4"><span class="v" id="pl-nv"></span><button id="pl-rn">🎲 random</button></div>
            <div class="slider-row"><span class="k"><b>2 · You</b> pick w ∈ L, |w| ≥ n</span><input id="pl-custom" aria-label="Custom witness" placeholder="Auto or 00001111" maxlength="40"><button class="pri" id="pl-use">Run</button><span class="mono grow" id="pl-w"></span></div>
            <div class="slider-row"><span class="k"><b>3 · Adversary</b> splits: |x| =</span><input type="range" id="pl-x" min="0" max="3" value="1"><span class="v" id="pl-xv"></span></div>
            <div class="slider-row"><span class="k">&nbsp;&nbsp;&nbsp;&nbsp;(|xy| ≤ n, y ≠ ε) &nbsp;|y| =</span><input type="range" id="pl-y" min="1" max="4" value="2"><span class="v" id="pl-yv"></span><button id="pl-rs">🎲 random split</button></div>
            <div class="slider-row"><span class="k"><b>4 · You</b> pump: xyᵏz with k =</span><div class="seg" id="pl-k"></div></div></div>
          <div class="vp" style="flex-direction:column;align-items:stretch;min-height:0"><h4>w = x · y · z</h4><div id="pl-split"></div><h4>pumped: x yᵏ z</h4><div id="pl-pump"></div></div>${narr("pl-cap")}`},
        {id:"a",label:"Every split loses",html:`<div class="row"><span class="small muted">For the chosen n, the player steps through <b>every</b> legal split and pumps with k = 0.</span><span class="grow"></span><span id="pl-av"></span></div>
          <div class="vp" style="flex-direction:column;align-items:stretch;min-height:0"><h4>split</h4><div id="pl-as"></div><h4>x y⁰ z</h4><div id="pl-ap"></div></div>${narr("pl-acap")}<div id="pl-astep"></div>`}],
      tabs:[{id:"t",label:"All splits",html:`<div id="pl-tab" class="tscroll"></div>`},
        {id:"l",label:"Lemma",html:`<p class="small">If L is regular, there is a constant n such that every w ∈ L with |w| ≥ n can be written w = xyz where</p><div class="math">1.  y ≠ ε
2.  |xy| ≤ n
3.  for all k ≥ 0,  xyᵏz ∈ L</div><p class="small">To prove L is <b>not</b> regular: for every n find a w where <b>every</b> legal split fails condition 3 (HMU Theorem 4.1).</p>`},
        {id:"w",label:"Why we win",html:`<p class="small">Choose w = 0ⁿ1ⁿ. Since |xy| ≤ n, x and y lie inside the first n symbols, all 0's: y = 0ʲ with j ≥ 1. Then xy⁰z = 0ⁿ⁻ʲ1ⁿ has fewer 0's than 1's, so it is not in L. Contradiction, so L is not regular.</p><div class="callout act small">DFA view: a DFA with n states reading 0ⁿ must repeat a state (pigeonhole). The loop between the repeats is y, and the DFA cannot tell 0ⁿ⁻ʲ from 0ⁿ.</div>`},
        {id:"j",label:"JFLAP",html:jflapHTML(this.jflap)}]});
    wire(el);
    let custom=""; $("#pl-use",el).onclick=()=>{const t=$("#pl-custom",el).value.trim();if(t&&(!inL(t)||t.length<2*Number($("#pl-n",el).value)))return toast("Use equal blocks with at least n zeros, then as many ones.");custom=t;draw();all()}; let k=0; $("#pl-k",el).innerHTML=[0,1,2,3].map(v=>`<button data-k="${v}">${v}</button>`).join("");
    const inL=s=>{ const m=s.match(/^(0*)(1*)$/); return !!m && m[1].length===m[2].length; };
    const cls3=(X,Y,Z,kk)=>{ const c=[]; for(let i=0;i<X.length;i++) c.push("x"); for(let j=0;j<kk;j++) for(let i=0;i<Y.length;i++) c.push("y"); for(let i=0;i<Z.length;i++) c.push("z"); return c; };
    const lg=(X,Y,Z)=>`<div class="legend" style="justify-content:center"><span><i style="background:var(--set)"></i>x = ${X||EPS}</span><span><i style="background:var(--act)"></i>y = ${Y}</span><span><i style="background:var(--ok)"></i>z = ${Z}</span></div>`;
    function draw(){ const n=+$("#pl-n",el).value; if(custom&&custom.length<2*n){custom="";$("#pl-custom",el).value=""} $("#pl-nv",el).textContent=n;
      const xs=$("#pl-x",el); xs.max=n-1; if(+xs.value>n-1) xs.value=n-1; const x=+xs.value;
      const ys=$("#pl-y",el); ys.max=n-x; if(+ys.value>n-x) ys.value=n-x; if(+ys.value<1) ys.value=1; const y=+ys.value;
      $("#pl-xv",el).textContent=x; $("#pl-yv",el).textContent=y;
      const w=custom||"0".repeat(n)+"1".repeat(n); $("#pl-w",el).innerHTML=`w = <b>${w}</b> (|w| = ${w.length} ≥ n)`;
      const X=w.slice(0,x), Y=w.slice(x,x+y), Z=w.slice(x+y);
      $("#pl-split",el).innerHTML=tapeHTML([...w],{big:true,cls:i=>i<x?"x":i<x+y?"y":"z"})+lg(X,Y,Z);
      const P=X+Y.repeat(k)+Z; const c=cls3(X,Y,Z,k);
      $("#pl-pump",el).innerHTML=P.length? tapeHTML([...P],{big:true,cls:i=>c[i]}) : `<div style="text-align:center"><span class="idbox">ε</span></div>`;
      const z0=(P.match(/0/g)||[]).length, o1=(P.match(/1/g)||[]).length; const ok=inL(P);
      $("#pl-cap",el).innerHTML=`xy${sup(k)}z = ${P||EPS} has <b>${z0}</b> zeros and <b>${o1}</b> ones → `+(ok? `<span class="verdict mid">still in L: pick another k</span>` : `<span class="verdict ok">∉ L: you win this split</span>`);
      $$("[data-k]",el).forEach(b=>b.classList.toggle("on",+b.dataset.k===k)); }
    let ap;
    function all(){ const n=+$("#pl-n",el).value; const w=custom||"0".repeat(n)+"1".repeat(n); const rows=[], splits=[];
      for(let x=0;x<n;x++) for(let y=1;x+y<=n;y++){ const X=w.slice(0,x),Y=w.slice(x,x+y),Z=w.slice(x+y); const r=[0,2].map(kk=>inL(X+Y.repeat(kk)+Z)); rows.push([X||EPS,Y,Z,r[0]?"∈ L":"∉ L",r[1]?"∈ L":"∉ L"]); splits.push([X,Y,Z]); }
      $("#pl-tab",el).innerHTML=`<p class="small">n = ${n}: <b>${rows.length}</b> legal splits, and every one fails for k = 0 and k = 2.</p>`+table(["x","y","z","xy⁰z","xy²z"],rows,{cellCls:(r,c)=>c>=3?(rows[r][c]==="∉ L"?"ok":"bad"):""});
      $("#pl-av",el).innerHTML=`<span class="verdict ok">${rows.length}/${rows.length} splits lose</span>`;
      if(ap) ap.destroy();
      ap=new Player($("#pl-astep",el),{frames:splits.length,speed:900,render:i=>{ const [X,Y,Z]=splits[i]; const P=X+Z; const c=cls3(X,Y,Z,0);
        $("#pl-as",el).innerHTML=tapeHTML([...w],{cls:j=>j<X.length?"x":j<X.length+Y.length?"y":"z"})+lg(X,Y,Z);
        $("#pl-ap",el).innerHTML=tapeHTML([...P],{cls:j=>c[j]});
        $("#pl-acap",el).innerHTML=`Split ${i+1} of ${splits.length}: y = ${Y} (only 0's). Removing it leaves ${(P.match(/0/g)||[]).length} zeros and ${w.length/2} ones → <span class="verdict ok">∉ L</span>`; }}); }
    ["#pl-n","#pl-x","#pl-y"].forEach(s=>$(s,el).oninput=()=>{ draw(); if(s==="#pl-n") all(); });
    $$("[data-k]",el).forEach(b=>b.onclick=()=>{ k=+b.dataset.k; draw(); });
    $("#pl-rn",el).onclick=()=>{ $("#pl-n",el).value=2+Math.floor(Math.random()*7); draw(); all(); };
    $("#pl-rs",el).onclick=()=>{ const n=+$("#pl-n",el).value; const x=Math.floor(Math.random()*n); $("#pl-x",el).value=x; $("#pl-y",el).max=n-x; $("#pl-y",el).value=1+Math.floor(Math.random()*(n-x)); draw(); };
    draw(); all();
  }});

/* ---------- 3.III LL(1) predictive parser ---------- */
defSim({ id:"3-3", learn:s3_guide(s3_lessons[2]), set:3, q:"III", unit:"Unit 3", co:"CO3", tag:"SL", tool:"JFLAP",
  short:"LL(1) predictive parser",
  title:"LL(1) predictive parser",
  question:"Compute FIRST and FOLLOW, build the parse table, then parse input strings (JFLAP: Build LL(1) Parse Table).",
  jflap:["Enter the grammar (JFLAP uses λ for ε).","<b>Input → Build LL(1) Parse Table</b>. Fill in FIRST, then FOLLOW, then the table (or press <b>Complete Selected</b>).","<b>Parse</b>, enter id+id*id (JFLAP: a+a*a) and step: JFLAP shows the stack, the input and the growing parse tree."],
  build(el){
    el.innerHTML=layout({
      toolbar:`<label class="l">Input</label><input type="text" id="ll-w" class="grow" value="id + id * id"><button class="pri" id="ll-go">Build &amp; parse</button><button class="chipbtn" data-x="( id + id ) * id">(id+id)*id</button><button class="chipbtn" data-x="id + * id">id+*id (error)</button><span id="ll-err" class="err"></span>`,
      views:[{id:"v",html:`<div class="row"><h4 style="margin:0">Remaining input</h4><span class="grow"></span><span id="ll-v"></span></div><div id="ll-in"></div>
        <div class="row nw" style="align-items:stretch;gap:12px"><div id="ll-stk" style="padding-top:6px"></div><div class="vp tall grow"><div class="tree" id="ll-tree"></div></div></div>
        ${narr("ll-cap")}<div id="ll-step"></div>`}],
      tabs:[{id:"g",label:"Grammar",html:`<p class="small muted">Symbols separated by spaces, ε for empty.</p><textarea id="ll-g" rows="5">E -> T E'
E' -> + T E' | ε
T -> F T'
T' -> * F T' | ε
F -> ( E ) | id</textarea><button class="pri" id="ll-apply" style="margin-top:8px">Apply</button>`},
        {id:"m",label:"Parse table",html:`<div class="row"><span id="ll-cf"></span></div><div id="ll-tab" style="overflow-x:auto;margin-top:8px"></div>`},
        {id:"f",label:"FIRST / FOLLOW",html:`<div id="ll-ff"></div><div class="math" style="margin-top:12px">FIRST(α): terminals that begin strings derived from α (ε if α ⇒* ε)
FOLLOW(A): terminals that can appear right after A; $ ∈ FOLLOW(S)
For A → α:
  M[A, a] ∋ A → α  for each a ∈ FIRST(α)
  if ε ∈ FIRST(α): M[A, b] ∋ A → α  for b ∈ FOLLOW(A)
LL(1) ⇔ no cell holds two rules</div>`},
        {id:"t",label:"Trace",html:`<div id="ll-trace" class="tscroll" style="max-height:none"></div>`},
        {id:"j",label:"JFLAP",html:jflapHTML(this.jflap)}]});
    wire(el); let player;
    function go(){ let G; try{ const raw=$("#ll-g",el).value, word=$("#ll-w",el).value;if(raw.length>600||word.length>100||/[$<]|__proto__|constructor|toString/.test(raw+word))throw Error("Limit grammar to 600 characters and word to 100. Avoid reserved symbols $ and < and object property names."); G=parseCFG($("#ll-g",el).value,{spaced:true}); $("#ll-err",el).textContent=""; }catch(e){ $("#ll-err",el).textContent=e.message; return; }
      const NT=G.order, terms=uniq(NT.flatMap(A=>G.P[A].flat()).filter(s=>!G.isNT(s)));
      const FIRST={}; NT.forEach(A=>FIRST[A]=new Set()); const fx=X=>G.isNT(X)?FIRST[X]:new Set([X]);
      const fseq=seq=>{ const out=new Set(); for(const X of seq){ const f=fx(X); f.forEach(a=>{ if(a!==EPS) out.add(a); }); if(!f.has(EPS)) return out; } out.add(EPS); return out; };
      let ch=true; while(ch){ ch=false; for(const A of NT) for(const r of G.P[A]){ for(const a of fseq(r)) if(!FIRST[A].has(a)){ FIRST[A].add(a); ch=true; } } }
      const FOLLOW={}; NT.forEach(A=>FOLLOW[A]=new Set()); FOLLOW[G.start].add("$");
      ch=true; while(ch){ ch=false; for(const A of NT) for(const r of G.P[A]) r.forEach((B,i)=>{ if(!G.isNT(B)) return; const f=fseq(r.slice(i+1));
        for(const a of f) if(a!==EPS && !FOLLOW[B].has(a)){ FOLLOW[B].add(a); ch=true; }
        if(f.has(EPS)) for(const a of FOLLOW[A]) if(!FOLLOW[B].has(a)){ FOLLOW[B].add(a); ch=true; } }); }
      const cols=[...terms,"$"]; const M={}; let conflicts=0;
      NT.forEach(A=>{ M[A]=Object.create(null); G.P[A].forEach(r=>{ const f=fseq(r); const add=a=>{ if((M[A][a]??=[]).some(x=>JSON.stringify(x)===JSON.stringify(r)))return; M[A][a].push(r); if(M[A][a].length===2) conflicts++; }; f.forEach(a=>{ if(a!==EPS) add(a); }); if(f.has(EPS)) FOLLOW[A].forEach(add); }); });
      const S=s=>"{ "+[...s].join(", ")+" }";
      $("#ll-ff",el).innerHTML=table(["A","FIRST(A)","FOLLOW(A)"],NT.map(A=>[A,S(FIRST[A]),S(FOLLOW[A])]));
      $("#ll-cf",el).innerHTML= conflicts? `<span class="verdict bad">${conflicts} conflict(s): not LL(1)</span>` : `<span class="verdict ok">no conflicts: grammar is LL(1)</span>`;
      const rs=(A,r)=>`${A} → ${r.length?r.join(" "):EPS}`;
      const drawTab=(hA,ha)=>{ $("#ll-tab",el).innerHTML=table(["",...cols],NT.map(A=>[A,...cols.map(a=>(M[A][a]||[]).map(r=>esc(rs(A,r))).join("<br>"))]),{cellCls:(ri,ci)=>NT[ri]===hA&&cols[ci-1]===ha?"hl":(M[NT[ri]][cols[ci-1]]||[]).length>1?"bad":""}); };
      const tl=[...terms].sort((a,b)=>b.length-a.length); const src=$("#ll-w",el).value; const toks=[]; let i=0;
      while(i<src.length){ if(/\s/.test(src[i])){ i++; continue; } const t=tl.find(t=>src.startsWith(t,i)); if(t){ toks.push(t); i+=t.length; } else toks.push(src[i++]); }
      toks.push("$");
      const root={label:G.start,children:[],born:0}; const stack=[{s:"$"},{s:G.start,node:root}]; let ip=0; const fr=[]; const matched=[]; let step=0, acc=false, err=null;
      const stkS=()=>stack.slice().reverse().map(x=>x.s);
      fr.push({stack:stkS(),ip,matched:[],action:"initial",step});
      while(step<400 && stack.length<200){ step++; const top=stack[stack.length-1], a=toks[ip];
        if(top.s==="$" && a==="$"){ acc=true; fr.push({stack:stkS(),ip,matched:[...matched],action:"accept",step,acc:true}); break; }
        if(!G.isNT(top.s)){ if(top.s===a){ stack.pop(); matched.push(a); ip++; fr.push({stack:stkS(),ip,matched:[...matched],action:`match ${a}`,step,match:a}); continue; }
          err=`expected '${top.s}' but found '${a}'`; fr.push({stack:stkS(),ip,matched:[...matched],action:"error",step,err:true}); break; }
        const cell=M[top.s][a]; if(!cell||!cell.length){ err=`M[${top.s}, ${a}] is empty: syntax error`; fr.push({stack:stkS(),ip,matched:[...matched],action:"error",step,err:true,cell:[top.s,a]}); break; }
        if(cell.length>1){err="Conflicting productions"; fr.push({stack:stkS(),ip,matched:[...matched],action:err,step,err:true,cell:[top.s,a]});break;} const r=cell[0]; stack.pop(); const kids=(r.length?r:[EPS]).map(s=>({label:s,term:!G.isNT(s),children:G.isNT(s)?[]:undefined,born:step}));
        top.node.children=kids; for(let k=r.length-1;k>=0;k--) stack.push({s:r[k],node:kids[k]});
        fr.push({stack:stkS(),ip,matched:[...matched],action:`output ${rs(top.s,r)}`,step,cell:[top.s,a],rule:rs(top.s,r)}); }
      $("#ll-v",el).innerHTML= !acc&&!err?"Limit reached (400 steps or 200 stack entries)":err==="Conflicting productions"?err:acc? `<span class="verdict ok">accepted</span>` : `<span class="verdict bad">syntax error</span>`;
      function prune(n,s){ const c={label:n.label,term:n.term,cls:n.born===s&&s>0?"hl":""}; if(n.children&&n.children.length&&n.children[0].born<=s) c.children=n.children.map(k=>prune(k,s)); return c; }
      $("#ll-trace",el).innerHTML=table(["matched","stack","input","action"],fr.map(x=>[x.matched.join(" ")||"",x.stack.join(" "),toks.slice(x.ip).join(" "),esc(x.action)]),{cellCls:(r,c)=>c===3&&fr[r].err?"bad":c===3&&fr[r].acc?"ok":""});
      if(player) player.destroy();
      player=new Player($("#ll-step",el),{frames:fr.length,speed:750,render:k=>{ const f=fr[k];
        $$("#ll-trace tr[data-r]",el).forEach(tr=>tr.className=+tr.dataset.r===k?"hl":"");
        $("#ll-stk",el).innerHTML=`<div class="stackviz"><div class="lab">stack · top ↑</div>${f.stack.map((s,i)=>`<div class="s ${i===0?'top':''}">${esc(s)}</div>`).join("")}</div>`;
        $("#ll-in",el).innerHTML=tapeHTML(toks,{cls:j=>j<f.ip?"done":j===f.ip?"cur head":""});
        drawTab(f.cell?f.cell[0]:null,f.cell?f.cell[1]:null);
        $("#ll-tree",el).innerHTML=renderTree(prune(root,f.step),{gx:46,gy:50});
        $("#ll-cap",el).innerHTML= f.acc? `Stack and input both reached $ → <span class="verdict ok">accept</span>` : f.err? `<span class="verdict bad">error</span> ${esc(err)}` : f.match? `Top of stack <b>${esc(f.match)}</b> matches the lookahead: pop it and advance.` : f.cell? `Top is <b>${esc(f.cell[0])}</b>, lookahead <b>${esc(f.cell[1])}</b> → M[${esc(f.cell[0])}, ${esc(f.cell[1])}] = <b>${esc(f.rule)}</b>. Replace ${esc(f.cell[0])} by its right side (pushed in reverse).` : `Start: stack holds $ and the start symbol ${esc(G.start)}; the input ends with $.`; }}); }
    $("#ll-go",el).onclick=go; $("#ll-apply",el).onclick=go; $("#ll-w",el).onkeydown=e=>{ if(e.key==="Enter") go(); };
    $$("[data-x]",el).forEach(b=>b.onclick=()=>{ $("#ll-w",el).value=b.dataset.x; go(); }); go();
  }});

defSim({ id:"3-4", learn:s3_guide(s3_lessons[3]), set:3, q:"IV", unit:"Unit 4", co:"CO4", tool:"JFLAP",
  short:"NPDA for palindromes wwᴿ",
  title:"Nondeterministic PDA for even palindromes wwᴿ",
  question:"Nondeterministic PDA for even-length palindromes wwᴿ, with a trace of its instantaneous descriptions.",
  jflap:["<b>Pushdown Automaton</b> → draw q₀, q₁, q₂ with the transitions in the δ tab (JFLAP writes 0, Z ; 0Z).","<b>Input → Step by state</b> with 1111. JFLAP keeps one configuration per branch and kills branches that get stuck, like the tree here.","Accept by final state (q₂)."],
  build(el){
    const g=pdaGraph(WWR,WWRpos,{loops:{q0:"top",q1:"top"}});
    el.innerHTML=layout({
      toolbar:`<label class="l">w</label><input type="text" id="wr-w" value="1001" style="width:130px"><button class="pri" id="wr-go">Run</button><button class="chipbtn" data-x="0110">0110</button><button class="chipbtn" data-x="1111">1111</button><button class="chipbtn" data-x="0101">0101</button><button class="chipbtn" data-x="10">10</button><span class="grow"></span><span id="wr-v"></span>`,
      views:[{id:"m",label:"Machine",html:`<div id="wr-tape"></div><div class="row nw" style="align-items:stretch;gap:12px"><div class="vp mid grow" id="wr-g"></div><div id="wr-stk" style="padding-top:6px"></div></div>${narr("wr-cap")}<div id="wr-step"></div>`},
        {id:"t",label:"Branch tree",html:`<div class="row">${legend([["--act","path being followed"],["--ok","accepting ID"],["--faint","dead branch"]])}</div><div class="vp tall"><div class="tree" id="wr-tree"></div></div>${narr("wr-tcap")}<div id="wr-tstep"></div>`}],
      tabs:[{id:"c",label:"Computation ⊢*",html:`<div class="trace" id="wr-tr" style="max-height:none"></div>`},
        {id:"d",label:"δ",html:`<div class="dl" id="wr-d"></div>`},
        {id:"h",label:"How it works",html:`<p class="small">In q₀ the PDA pushes every symbol it reads. At <b>any</b> moment it may guess "this is the middle" with an ε-move to q₁. In q₁ each input symbol must match and pop the top. When only Z₀ is left it moves to q₂ and accepts.</p><div class="callout small">Only the branch that guesses the true middle survives. That is why this language needs nondeterminism (compare 4.IV). P = ({q₀,q₁,q₂}, {0,1}, {0,1,Z₀}, δ, q₀, Z₀, {q₂}), HMU Example 6.2.</div>`},
        {id:"j",label:"JFLAP",html:jflapHTML(this.jflap)}]});
    wire(el); const G=gv($("#wr-g",el));
    $("#wr-d",el).innerHTML=WWR.delta.map((t,k)=>`<div data-k="${k}">${deltaStr(t)}</div>`).join("");
    let p1, p2;
    function go(){ const w=$("#wr-w",el).value.trim(); if(!/^[01]{0,24}$/.test(w))return $("#wr-v",el).textContent="Use up to 24 binary digits."; const res=runPDA(WWR,w,"F",{maxNodes:400}); const path=bestPath(res); const acc=res.accept>=0;
      $("#wr-v",el).innerHTML=`<span class="chip">${res.nodes.length} IDs explored</span> ${acc?'<span class="verdict ok">accepted</span>':'<span class="verdict bad">rejected</span>'}`;
      const why=(nd,i)=> !nd.t? "Start: (q₀, w, Z₀). Each move changes the instantaneous description (state, remaining input, stack)."
        : nd.t.a===EPS&&nd.t.q==="q0"? `<b>Guess: the middle is here.</b> ε-move to q₁ without reading input.`
        : nd.t.q==="q0"? `Push '<b>${nd.t.a}</b>'. (At every step the PDA could also guess the middle: that is a separate branch.)`
        : nd.t.a===EPS? `Only Z₀ remains → move to q₂.${acc&&i===path.length-1?` <span class="verdict ok">all input read in q₂: accept</span>`:""}`
        : `Match '<b>${nd.t.a}</b>' with the top of the stack and pop.`;
      const tail=i=>i===path.length-1&&!acc? ` <span class="verdict bad">every branch dies: reject</span>`:"";
      $("#wr-tr",el).innerHTML=path.map((id,j)=>`<div data-j="${j}">${j?"⊢ ":"&nbsp;&nbsp;"}${esc(idStr(res.nodes[id],res.w))}</div>`).join("");
      if(p1) p1.destroy(); if(p2) p2.destroy();
      p1=new Player($("#wr-step",el),{frames:path.length,speed:850,render:i=>{ const nd=res.nodes[path[i]];
        G.show(g,{nodes:{[nd.q]:i===path.length-1?(acc?"ok":"bad"):"act"},edges:nd.t?{[nd.t.q+"→"+nd.t.p]:"act"}:{}});
        $("#wr-stk",el).innerHTML=stackHTML(nd.st);
        $("#wr-tape",el).innerHTML=tapeHTML(res.w.length?res.w:[""],{big:true,cls:k=>k<nd.i?"done":k===nd.i?"cur head":""});
        $$("#wr-tr>div",el).forEach((d,j)=>d.className=j===i?"cur":j>i?"fut":"");
        $$("#wr-d>div",el).forEach(d=>d.className=nd.t===WWR.delta[+d.dataset.k]?"hl":"");
        $("#wr-cap",el).innerHTML=why(nd,i)+tail(i); }});
      p2=new Player($("#wr-tstep",el),{frames:path.length,speed:900,render:i=>{ const nd=res.nodes[path[i]];
        $("#wr-tree",el).innerHTML=renderTree(idTreeFocused(res,path,i,{limit:60}),{gx:128,gy:56});
        $("#wr-tcap",el).innerHTML=why(nd,i)+tail(i); }}); }
    $("#wr-go",el).onclick=go; $("#wr-w",el).onkeydown=e=>{ if(e.key==="Enter") go(); };
    $$("[data-x]",el).forEach(b=>b.onclick=()=>{ $("#wr-w",el).value=b.dataset.x; go(); }); go();
  }});

/* ---------- 3.V CFL closure ---------- */
defSim({ id:"3-5", learn:s3_guide(s3_lessons[4]), set:3, q:"V", unit:"Unit 5", co:"CO5", tag:"SL", tool:"JFLAP + Python",
  short:"CFLs not closed under ∩, complement",
  title:"CFLs are not closed under intersection or complement",
  question:"Example: {aⁿbⁿcᵐ} ∩ {aᵐbⁿcⁿ} = {aⁿbⁿcⁿ}, which is not context-free. Demonstrate with PDAs and string tests.",
  build(el){
    const P1={states:["q0","q1","q2"],start:"q0",Z0:"Z",finals:["q2"],delta:[T("q0","a","Z","q0","aZ"),T("q0","a","a","q0","aa"),T("q0",EPS,"Z","q1","Z"),T("q0",EPS,"a","q1","a"),T("q1","b","a","q1",""),T("q1",EPS,"Z","q2","Z"),T("q2","c","Z","q2","Z")]};
    const P2={states:["p0","p1","p2","p3"],start:"p0",Z0:"Z",finals:["p3"],delta:[T("p0","a","Z","p0","Z"),T("p0",EPS,"Z","p1","Z"),T("p1","b","Z","p1","bZ"),T("p1","b","b","p1","bb"),T("p1",EPS,"Z","p2","Z"),T("p1",EPS,"b","p2","b"),T("p2","c","b","p2",""),T("p2",EPS,"Z","p3","Z")]};
    const g1=pdaGraph(P1,{q0:[0,0],q1:[230,0],q2:[460,0]},{loops:{q0:"top",q1:"top",q2:"top"}}), g2=pdaGraph(P2,{p0:[0,0],p1:[210,0],p2:[420,0],p3:[620,0]},{loops:{p0:"top",p1:"top",p2:"top"}});
    el.innerHTML=layout({
      views:[{id:"r",label:"Run both PDAs",html:`<div class="toolbar"><label class="l">w</label><input type="text" id="cf-w" value="aabbcc" style="width:140px"><button class="pri" id="cf-go">Run</button><button class="chipbtn" data-x="aabbcc">aabbcc</button><button class="chipbtn" data-x="aabbc">aabbc</button><button class="chipbtn" data-x="abbcc">abbcc</button><span class="grow"></span><span id="cf-v"></span></div>
          <div id="cf-tape"></div>
          <div class="cols2"><div><h4>P₁ for L₁ = {aⁿbⁿcᵐ}</h4><div class="vp sm" id="cf-g1"></div><div class="row nw" style="align-items:flex-start;margin-top:8px"><div class="trace grow" id="cf-t1"></div><div id="cf-s1"></div></div></div>
            <div><h4>P₂ for L₂ = {aᵐbⁿcⁿ}</h4><div class="vp sm" id="cf-g2"></div><div class="row nw" style="align-items:flex-start;margin-top:8px"><div class="trace grow" id="cf-t2"></div><div id="cf-s2"></div></div></div></div>
          ${narr("cf-cap")}<div id="cf-step"></div>`},
        {id:"p",label:"Pumping lemma",html:`<div class="small muted">Pick z = aⁿbⁿcⁿ. Adversary splits z = uvwxy with |vwx| ≤ n and vx ≠ ε. Pump with i.</div>
          <div class="toolbar" style="flex-direction:column;align-items:stretch;gap:0">
          <div class="slider-row"><span class="k">n (adversary)</span><input type="range" id="cp-n" min="1" max="5" value="3"><span class="v" id="cp-nv"></span></div>
          <div class="slider-row"><span class="k">|u|</span><input type="range" id="cp-u" min="0" max="8" value="2"><span class="v" id="cp-uv"></span></div>
          <div class="slider-row"><span class="k">|v|</span><input type="range" id="cp-v" min="0" max="3" value="1"><span class="v" id="cp-vv"></span></div>
          <div class="slider-row"><span class="k">|w|</span><input type="range" id="cp-w" min="0" max="3" value="1"><span class="v" id="cp-wv"></span></div>
          <div class="slider-row"><span class="k">|x|</span><input type="range" id="cp-x" min="0" max="3" value="1"><span class="v" id="cp-xv"></span></div>
          <div class="slider-row"><span class="k">pump i</span><div class="seg" id="cp-i"></div></div></div>
          <div class="vp" style="flex-direction:column;align-items:stretch;min-height:0"><h4>z = u v w x y &nbsp;(v, x amber · w violet)</h4><div id="cp-z"></div><h4>u vⁱ w xⁱ y</h4><div id="cp-p"></div></div>${narr("cp-cap")}`}],
      tabs:[{id:"t",label:"String tests",html:`<div class="row nw"><input type="text" id="cf-list" class="grow" value="abc, aabbcc, aabbc, abbcc, aabc, ε, aaabbbccc, abcc"><button class="pri" id="cf-run">Test</button></div><div id="cf-tab" style="margin-top:10px"></div><p class="small muted">Click a row to run it. Every string accepted by both machines has equal numbers of a, b and c.</p>`},
        {id:"c",label:"Closure proof",html:`<h4>Not closed under ∩</h4><p class="small">L₁ and L₂ are context-free (PDAs), but L₁ ∩ L₂ = {aⁿbⁿcⁿ} is <b>not</b> (pumping lemma). So CFLs are not closed under ∩ (HMU §7.3.4).</p>
          <h4>So not closed under complement</h4><div class="math">L₁ ∩ L₂ = complement( L̄₁ ∪ L̄₂ )</div><p class="small">CFLs are closed under union. If they were also closed under complement, the right side would be a CFL for any CFLs L₁, L₂, so CFLs would be closed under ∩. Contradiction.</p>
          <div class="callout ok small">Contrast: CFL ∩ <b>regular</b> is always a CFL (run a PDA and a DFA in parallel).</div>`},
        {id:"a",label:"All splits",html:`<div id="cp-tab" class="tscroll"></div>`}]});
    wire(el); const G1=gv($("#cf-g1",el)), G2=gv($("#cf-g2",el)); let rp;
    const isL=s=>{ const m=s.match(/^(a*)(b*)(c*)$/); return !!m&&m[1].length===m[2].length&&m[2].length===m[3].length; };
    function runW(w){ if(w===EPS)w=""; if(!/^[abc]{0,48}$/.test(w))return toast("Use up to 48 symbols from a, b and c."); $("#cf-w",el).value=w; const r1=runPDA(P1,w,"F"), r2=runPDA(P2,w,"F"); const a=r1.accept>=0, b=r2.accept>=0; const pa=bestPath(r1), pb=bestPath(r2); const n=Math.max(pa.length,pb.length);
      $("#cf-v",el).innerHTML=`P₁ ${a?'<span class="verdict ok">✓</span>':'<span class="verdict bad">✗</span>'} P₂ ${b?'<span class="verdict ok">✓</span>':'<span class="verdict bad">✗</span>'} → ${a&&b?'<span class="verdict ok">w ∈ L₁∩L₂</span>':'<span class="verdict bad">w ∉ L₁∩L₂</span>'}`;
      if(rp) rp.destroy();
      rp=new Player($("#cf-step",el),{frames:n,speed:800,render:i=>{
        const side=(r,p,Gv,g,tr,sk)=>{ const k=Math.min(i,p.length-1); const nd=r.nodes[p[k]];
          Gv.show(g,{nodes:{[nd.q]:k===p.length-1?(r.accept>=0?"ok":"bad"):"act"},edges:nd.t&&k===i?{[nd.t.q+"→"+nd.t.p]:"act"}:{}});
          $(tr,el).innerHTML=p.map((id,j)=>`<div class="${j===k?'cur':j>k?'fut':''}">${j?"⊢ ":"&nbsp;&nbsp;"}${esc(idStr(r.nodes[id],r.w))}</div>`).join(""); $(sk,el).innerHTML=stackHTML(nd.st); return nd; };
        const x=side(r1,pa,G1,g1,"#cf-t1","#cf-s1"); side(r2,pb,G2,g2,"#cf-t2","#cf-s2");
        $("#cf-tape",el).innerHTML=tapeHTML([...w].length?[...w]:[""],{big:true,cls:k=>k<x.i?"done":k===x.i?"cur head":""});
        $("#cf-cap",el).innerHTML= i>=n-1? `P₁ checks #a = #b, P₂ checks #b = #c. ${a&&b?"Both accept, so #a = #b = #c: w ∈ {aⁿbⁿcⁿ}.":"At least one rejects, so w ∉ L₁ ∩ L₂."} No <b>single</b> PDA can check both at once.` : `P₁ uses its stack to count a's against b's; P₂ ignores the a's and counts b's against c's.`; }}); }
    function test(){ const list=$("#cf-list",el).value.split(",").map(s=>s.trim()).map(s=>s===EPS?"":s);
      if(list.length>40||list.some(w=>!/^[abc]{0,48}$/.test(w)))return toast("Use up to 40 words of at most 48 a, b or c symbols."); const rows=list.map(w=>{ const a=runPDA(P1,w,"F").accept>=0, b=runPDA(P2,w,"F").accept>=0; return [w||EPS,a?"✓":"✗",b?"✓":"✗",a&&b?"✓":"✗",isL(w)?"✓":"✗"]; });
      $("#cf-tab",el).innerHTML=table(["w","P₁","P₂","both","aⁿbⁿcⁿ?"],rows,{click:true,cellCls:(r,c)=>c>0?(rows[r][c]==="✓"?"ok":"bad"):""});
      $$("#cf-tab tr[data-r]",el).forEach(tr=>tr.onclick=()=>{ switchPane(el,"v","r"); runW(list[+tr.dataset.r]); }); }
    $("#cf-run",el).onclick=test; $("#cf-go",el).onclick=()=>runW($("#cf-w",el).value.trim()); $("#cf-w",el).onkeydown=e=>{ if(e.key==="Enter") runW($("#cf-w",el).value.trim()); };
    $$("[data-x]",el).forEach(b=>b.onclick=()=>runW(b.dataset.x));
    test(); runW("aabbcc");
    let I=0; $("#cp-i",el).innerHTML=[0,1,2,3].map(v=>`<button data-i="${v}">${v}</button>`).join("");
    const cnt=(s,ch)=>s.split(ch).length-1;
    function draw(){ const n=+$("#cp-n",el).value; const z="a".repeat(n)+"b".repeat(n)+"c".repeat(n); const N=z.length;
      const U=$("#cp-u",el); U.max=N-1; const u=Math.min(+U.value,N-1); U.value=u;
      const V=$("#cp-v",el), W=$("#cp-w",el), X=$("#cp-x",el);
      V.max=Math.min(n,N-u); const v=Math.min(+V.value,+V.max); V.value=v;
      W.max=Math.min(n-v,N-u-v); const w=Math.min(+W.value,+W.max); W.value=w;
      X.max=Math.min(n-v-w,N-u-v-w); const x=Math.min(+X.value,+X.max); X.value=x;
      ({n,u,v,w,x}); ["n","u","v","w","x"].forEach(k=>$("#cp-"+k+"v",el).textContent=({n,u,v,w,x})[k]);
      const parts=[z.slice(0,u),z.slice(u,u+v),z.slice(u+v,u+v+w),z.slice(u+v+w,u+v+w+x),z.slice(u+v+w+x)];
      const cl=["","y","w","y",""]; const segCls=[]; parts.forEach((p,k)=>{ for(const _ of p) segCls.push(cl[k]); });
      $("#cp-z",el).innerHTML=tapeHTML([...z],{cls:i=>segCls[i]});
      const P=parts[0]+parts[1].repeat(I)+parts[2]+parts[3].repeat(I)+parts[4];
      const pc=[]; [[parts[0],""],[parts[1].repeat(I),"y"],[parts[2],"w"],[parts[3].repeat(I),"y"],[parts[4],""]].forEach(([s,c])=>{ for(const _ of s) pc.push(c); });
      $("#cp-p",el).innerHTML=P?tapeHTML([...P],{cls:i=>pc[i]}):`<div style="text-align:center"><span class="idbox">ε</span></div>`;
      const legal=v+x>=1 && v+w+x<=n;
      $("#cp-cap",el).innerHTML= !legal? `<span class="verdict mid">illegal split: need vx ≠ ε</span>` : `#a = ${cnt(P,"a")}, #b = ${cnt(P,"b")}, #c = ${cnt(P,"c")} → `+(isL(P)?`<span class="verdict mid">still in L: try another i</span>`:`<span class="verdict ok">∉ L</span>`)+` &nbsp;<span class="faint">The window vwx touches at most two of the three blocks, so pumping cannot keep all three counts equal.</span>`;
      $$("[data-i]",el).forEach(b=>b.classList.toggle("on",+b.dataset.i===I)); }
    function all(){ const n=+$("#cp-n",el).value; const z="a".repeat(n)+"b".repeat(n)+"c".repeat(n); let tot=0, fail=0; const rows=[];
      for(let u=0;u<z.length;u++) for(let v=0;v<=n;v++) for(let w=0;v+w<=n;w++) for(let x=0;v+w+x<=n;x++){ if(v+x<1||u+v+w+x>z.length) continue; tot++;
        const p=[z.slice(0,u),z.slice(u,u+v),z.slice(u+v,u+v+w),z.slice(u+v+w,u+v+w+x),z.slice(u+v+w+x)];
        const r0=isL(p[0]+p[2]+p[4]), r2=isL(p[0]+p[1]+p[1]+p[2]+p[3]+p[3]+p[4]); if(!r0||!r2) fail++; if(rows.length<60) rows.push([p[0]||EPS,p[1]||EPS,p[2]||EPS,p[3]||EPS,p[4]||EPS,r0?"∈":"∉",r2?"∈":"∉"]); }
      $("#cp-tab",el).innerHTML=`<p class="small"><b>${fail} of ${tot}</b> legal splits fail for i = 0 or i = 2.${fail===tot?" <span class='verdict ok'>every split fails → not context-free</span>":""}</p>`+table(["u","v","w","x","y","i=0","i=2"],rows,{cellCls:(r,c)=>c>=5?(rows[r][c]==="∉"?"ok":"bad"):""}); }
    ["#cp-n","#cp-u","#cp-v","#cp-w","#cp-x"].forEach(s=>$(s,el).oninput=()=>{ draw(); if(s==="#cp-n") all(); }); $$("[data-i]",el).forEach(b=>b.onclick=()=>{ I=+b.dataset.i; draw(); });
    draw(); all();
  }});

/* ============================== SET 4 ============================== */

/* ---------- 4.I Product construction ---------- */



