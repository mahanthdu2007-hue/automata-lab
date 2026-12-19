defSim({ id:"4-1", set:4, q:"I", unit:"Unit 1", co:"CO1", tool:"JFLAP",
  short:"Product DFA (#a mod 3, #b even)",
  title:"DFA by product construction",
  question:"Strings over {a,b} where the number of a's is a multiple of 3 and the number of b's is even.",
  jflap:["Build A₁ (3 states counting a mod 3) and A₂ (2 states for the parity of b).","Draw the 6-state product DFA with states named (i, E/O). JFLAP has no one-click product, so build it from the transition table.","<b>Input → Multiple Run</b>: test aaabb, ababab, ab … and compare with A₁ and A₂ separately."],
  build(el){
    const P=["0","1","2"], Q=["E","O"]; const d1=(i,c)=>c==="a"?String((+i+1)%3):i, d2=(j,c)=>c==="b"?(j==="E"?"O":"E"):j;
    const g1={nodes:P.map((p,k)=>({id:p,label:p,x:k*150,y:0,start:p==="0",final:p==="0"})),edges:[{from:"0",to:"1",label:"a"},{from:"1",to:"2",label:"a"},{from:"2",to:"0",label:"a",curve:-35},...P.map(p=>({from:p,to:p,label:"b",loop:"top"}))]};
    const g2={nodes:[{id:"E",label:"E",x:0,y:0,start:true,final:true},{id:"O",label:"O",x:160,y:0}],edges:[{from:"E",to:"O",label:"b"},{from:"O",to:"E",label:"b"},{from:"E",to:"E",label:"a",loop:"top"},{from:"O",to:"O",label:"a",loop:"top"}]};
    const id=(p,q)=>p+q, lab=(p,q)=>`(${p},${q})`;
    const gp={nodes:[],edges:[]}; P.forEach((p,k)=>Q.forEach((q,j)=>gp.nodes.push({id:id(p,q),label:lab(p,q),x:k*240,y:j*210,start:p==="0"&&q==="E",final:p==="0"&&q==="E"})));
    P.forEach(p=>Q.forEach(q=>{ gp.edges.push({from:id(p,q),to:id(d1(p,"a"),d2(q,"a")),label:"a",curve:p==="2"?(q==="E"?-48:48):undefined}); gp.edges.push({from:id(p,q),to:id(d1(p,"b"),d2(q,"b")),label:"b"}); }));
    el.innerHTML=layout({
      views:[{id:"c",label:"Build the product",html:`<div class="cols2"><div><h4>A₁: #a ≡ 0 (mod 3)</h4><div class="vp sm" id="pc-g1"></div></div><div><h4>A₂: #b even</h4><div class="vp sm" id="pc-g2"></div></div></div>
          <div><h4>Product A = A₁ × A₂ · L(A) = L(A₁) ∩ L(A₂)</h4><div class="vp mid" id="pc-g"></div></div>${narr("pc-cap")}<div id="pc-step"></div>`},
        {id:"r",label:"Run a string",html:`<div class="toolbar"><label class="l">w</label><input type="text" id="pc-w" value="abaabab" style="width:160px"><button class="pri" id="pc-go">Run</button><button class="chipbtn" data-x="aaabb">aaabb</button><button class="chipbtn" data-x="ababab">ababab</button><button class="chipbtn" data-x="aabb">aabb</button></div>
          <div id="pc-tape"></div><div class="cols3"><div><h4>A₁</h4><div class="vp sm" id="pc-r1"></div></div><div><h4>A₂</h4><div class="vp sm" id="pc-r2"></div></div><div><h4>Product</h4><div class="vp sm" id="pc-rp"></div></div></div>${narr("pc-rcap")}<div id="pc-rstep"></div>`}],
      tabs:[{id:"t",label:"Transition table",html:`<div id="pc-t"></div>`},
        {id:"f",label:"Construction",html:`<div class="math">Q = Q₁ × Q₂ = 3 × 2 = 6 states
δ((p, q), x) = (δ₁(p, x), δ₂(q, x))
start = (0, E)
F = F₁ × F₂ = {(0, E)}</div><p class="small muted">HMU §4.2.1, Theorem 4.8: regular languages are closed under intersection. Change F to F₁×Q₂ ∪ Q₁×F₂ and the same machine accepts the union.</p>`},
        {id:"j",label:"JFLAP",html:jflapHTML(this.jflap)}]});
    wire(el);
    const A1=gv($("#pc-g1",el)), A2=gv($("#pc-g2",el)), AP=gv($("#pc-g",el));
    const fr=[]; const known=[id("0","E")], E=new Set(); const q=[["0","E"]];
    fr.push({known:[...known],E:new Set(),cur:id("0","E"),msg:"Start with the pair of start states <b>(0, E)</b>."});
    while(q.length){ const [p,s]=q.shift(); for(const c of ["a","b"]){ const p2=d1(p,c), s2=d2(s,c); const k=id(p2,s2); const isNew=!known.includes(k); if(isNew){ known.push(k); q.push([p2,s2]); }
        E.add(id(p,s)+"→"+k+"|"+c); fr.push({known:[...known],E:new Set(E),cur:id(p,s),newE:id(p,s)+"→"+k,c,comp:[p,s,p2,s2],msg:`δ((${p},${s}), <b>${c}</b>) = (δ₁(${p},${c}), δ₂(${s},${c})) = <b>(${p2},${s2})</b>${isNew?' <span class="verdict mid">new</span>':""}`}); } }
    fr.push({known:[...known],E,done:true,msg:`<span class="verdict ok">done</span> All 6 pairs are reachable. The only accepting pair is (0, E): #a ≡ 0 mod 3 <b>and</b> #b even.`});
    new Player($("#pc-step",el),{frames:fr.length,speed:850,render:i=>{ const f=fr[i];
      const g={...gp,edges:gp.edges.filter(e=>f.E.has(e.from+"→"+e.to+"|"+e.label))}; const hide=new Set(gp.nodes.map(n=>n.id).filter(x=>!f.known.includes(x)));
      AP.show(g,{nodes:f.done?{"0E":"ok"}:f.cur?{[f.cur]:"act"}:{},edges:f.newE?{[f.newE]:"new"}:{},hide,token:false}); $("#pc-cap",el).innerHTML=f.msg;
      A1.show(g1,{nodes:f.comp?{[f.comp[0]]:"act",[f.comp[2]]:f.comp[0]===f.comp[2]?"act":"set"}:{},edges:f.comp?{[f.comp[0]+"→"+f.comp[2]]:"act"}:{}});
      A2.show(g2,{nodes:f.comp?{[f.comp[1]]:"act",[f.comp[3]]:f.comp[1]===f.comp[3]?"act":"set"}:{},edges:f.comp?{[f.comp[1]+"→"+f.comp[3]]:"act"}:{}});
      const rows=P.flatMap(p=>Q.map(s=>[(p==="0"&&s==="E"?"→*":"")+lab(p,s),...["a","b"].map(c=>f.E.has(id(p,s)+"→"+id(d1(p,c),d2(s,c))+"|"+c)?lab(d1(p,c),d2(s,c)):"")]));
      $("#pc-t",el).innerHTML=table(["state","a","b"],rows,{cellCls:(r,c)=>{ const p=P[Math.floor(r/2)], s=Q[r%2]; return f.cur===id(p,s)&&c===1+["a","b"].indexOf(f.c)?"hl":""; }}); }});
    const R1=gv($("#pc-r1",el)), R2=gv($("#pc-r2",el)), RP=gv($("#pc-rp",el),{scale:1}); let rs;
    function run(){ const w=[...$("#pc-w",el).value.trim()]; if(w.length>256||w.some(c=>!"ab".includes(c)))return toast("Use up to 256 symbols from a and b."); let p="0", s="E"; const st=[[p,s]]; for(const c of w){ p=d1(p,c); s=d2(s,c); st.push([p,s]); }
      if(rs) rs.destroy();
      rs=new Player($("#pc-rstep",el),{frames:st.length,speed:750,render:i=>{ const [p,s]=st[i]; const end=i===st.length-1; const [pp,ps]=i?st[i-1]:[null,null];
        R1.show(g1,{nodes:{[p]:end?(p==="0"?"ok":"bad"):"act"},edges:i?{[pp+"→"+p]:"act"}:{}});
        R2.show(g2,{nodes:{[s]:end?(s==="E"?"ok":"bad"):"act"},edges:i?{[ps+"→"+s]:"act"}:{}});
        RP.show(gp,{nodes:{[id(p,s)]:end?(p==="0"&&s==="E"?"ok":"bad"):"act"},edges:i?{[id(pp,ps)+"→"+id(p,s)]:"act"}:{}});
        $("#pc-tape",el).innerHTML=tapeHTML(w.length?w:[""],{big:true,cls:k=>k<i-1?"done":k===i-1?"cur head":""});
        const na=w.slice(0,i).filter(c=>c==="a").length, nb=i-na;
        $("#pc-rcap",el).innerHTML=`Read ${i} symbol(s): #a = ${na} → A₁ in <b>${p}</b>; #b = ${nb} → A₂ in <b>${s}</b>; product in <b>(${p},${s})</b>.`+(end?` ${p==="0"&&s==="E"?'<span class="verdict ok">accepted by all three</span>':`<span class="verdict bad">rejected</span> (A₁ ${p==="0"?"accepts":"rejects"}, A₂ ${s==="E"?"accepts":"rejects"})`}`:""); }}); }
    $("#pc-go",el).onclick=run; $("#pc-w",el).onkeydown=e=>{ if(e.key==="Enter") run(); };
    $$("[data-x]",el).forEach(b=>b.onclick=()=>{ $("#pc-w",el).value=b.dataset.x; run(); }); run();
  }});

/* ---------- 4.II Algebraic laws ---------- */
defSim({ id:"4-2", set:4, q:"II", unit:"Unit 2", co:"CO2", tool:"JFLAP",
  short:"Algebraic laws of REs",
  title:"Checking algebraic laws of regular expressions",
  question:"Check algebraic laws such as (a+b)* = (a*b*)* by converting both sides to DFAs and comparing them (JFLAP: Compare Equivalence).",
  jflap:["Enter each side in a <b>Regular Expression</b> window and <b>Convert → Convert to NFA</b>, then <b>Convert to DFA</b>, then <b>Minimize DFA</b>.","With both DFAs open: <b>Test → Compare Equivalence</b> and pick the other machine.","JFLAP answers equivalent / not equivalent. The table-filling grid here shows <i>why</i>."],
  build(el){
    const PRE=[["(a+b)*","(a*b*)*","(L+M)* = (L*M*)*"],["(a*)*","a*","(L*)* = L*"],["(ab)*a","a(ba)*","shifting law"],["a(b+c)","ab+ac","distributive law"],["(a+b)*","a*b*","false law"],["(a+b)*a","a(a+b)*","false law"]];
    el.innerHTML=layout({
      toolbar:`<label class="l">R</label><input type="text" id="eq-r" value="(a+b)*" style="width:150px"><label class="l">S</label><input type="text" id="eq-s" value="(a*b*)*" style="width:150px"><button class="pri" id="eq-go">Compare</button>
        <select id="eq-pre">${PRE.map((p,k)=>`<option value="${k}">${esc(p[0])} = ${esc(p[1])} · ${p[2]}</option>`).join("")}</select><span id="eq-err" class="err"></span>`,
      views:[{id:"d",label:"Both DFAs",html:`<div class="row"><span class="grow"></span><span id="eq-v"></span></div><div class="cols2"><div><h4>DFA for R <span class="faint" id="eq-ir"></span></h4><div class="vp mid" id="eq-gr"></div></div><div><h4>DFA for S <span class="faint" id="eq-is"></span></h4><div class="vp mid" id="eq-gs"></div></div></div>${narr("eq-dcap")}`},
        {id:"t",label:"Table-filling",html:`<div class="row"><span class="small muted">States A, B, … come from R; 1, 2, … from S. Outlined cell = pair of start states.</span><span class="grow"></span><span id="eq-v2"></span></div><div class="vp mid" id="eq-tab"></div>${narr("eq-cap")}<div id="eq-step"></div>`}],
      tabs:[{id:"c",label:"Verdict",html:`<div id="eq-ce"></div>`},
        {id:"p",label:"Pipeline",html:`<div class="math">1. RE → ε-NFA     (HMU Thm 3.7)
2. ε-NFA → DFA    (subset construction)
3. Table-filling on both DFAs together
R = S  ⇔  start states NOT distinguishable</div><h4>How a pair gets marked</h4><p class="small"><b>Round 0:</b> mark {p, q} if exactly one is accepting.<br><b>Round k:</b> mark {p, q} if on some symbol x the pair {δ(p,x), δ(q,x)} is already marked.<br>Repeat until nothing changes. Unmarked pairs are equivalent (they merge when minimising, §4.4.3).</p>`},
        {id:"j",label:"JFLAP",html:jflapHTML(this.jflap)}]});
    wire(el); const GA=gv($("#eq-gr",el)), GB=gv($("#eq-gs",el)); let player;
    function toDFA(re, alpha){ const enfa=reToENFA(re); const nfa={states:[...Array(enfa.n).keys()],start:enfa.start,finals:enfa.finals,trans:enfa.trans};
      const sc=subsetConstruct(nfa,alpha,true,nfa.states); const dfa=dfaFromSubset(sc); const tf=tableFill(dfa);
      const cls=[]; dfa.states.forEach(s=>{ const c=cls.find(c=>!tf.marked.has(tf.key(c[0],s))); if(c) c.push(s); else cls.push([s]); });
      // minimise so the drawings stay small and readable
      const rep={}; cls.forEach((c,i)=>c.forEach(s=>rep[s]=i)); const d={}; cls.forEach((c,i)=>{ d[i]={}; alpha.forEach(a=>d[i][a]=rep[dfa.d[c[0]][a]]); });
      const min={states:cls.map((_,i)=>i),alpha,start:rep[dfa.start],finals:new Set(cls.map((c,i)=>dfa.finals.has(c[0])?i:null).filter(x=>x!=null)),d};
      // renumber so start = 0 in BFS order
      const ord=[min.start]; for(let k=0;k<ord.length;k++) alpha.forEach(a=>{ const t=min.d[ord[k]][a]; if(!ord.includes(t)) ord.push(t); });
      const re2={}; ord.forEach((s,i)=>re2[s]=i); const D2={}; ord.forEach(s=>{ D2[re2[s]]={}; alpha.forEach(a=>D2[re2[s]][a]=re2[min.d[s][a]]); });
      const out={states:ord.map((_,i)=>i),alpha,start:0,finals:new Set([...min.finals].filter(s=>ord.includes(s)).map(s=>re2[s])),d:D2};
      out.info=`(ε-NFA ${enfa.n} → DFA ${dfa.states.length} → minimal ${ord.length})`; return out; }
    function graphOf(D,names){ const pos=layoutLayers(D.states,D.states.flatMap(s=>D.alpha.map(a=>({from:s,to:D.d[s][a]}))),D.start,{dx:170,dy:110});
      const g={nodes:D.states.map(s=>({id:names(s),label:names(s),x:pos[s].x,y:pos[s].y,start:s===D.start,final:D.finals.has(s)})),edges:[]};
      D.states.forEach(s=>D.alpha.forEach(a=>g.edges.push({from:names(s),to:names(D.d[s][a]),label:a}))); return g; }
    function go(){try{compute()}catch(e){toast(e.message)}} function compute(){if(["#eq-r","#eq-s"].some(x=>$(x,el).value.length>60))return toast("Use expressions up to 60 characters."); let r,s; try{ r=RE.parse($("#eq-r",el).value); s=RE.parse($("#eq-s",el).value); $("#eq-err",el).textContent=""; }catch(e){ $("#eq-err",el).textContent="Parse error: "+e.message; return; }
      const alpha=[...new Set([...RE.syms(r),...RE.syms(s)])].sort(); if(!alpha.length) alpha.push("a");
      const A=toDFA(r,alpha), B=toDFA(s,alpha); const nA=i=>String.fromCharCode(65+i), nB=i=>String(i+1);
      $("#eq-ir",el).textContent=A.info; $("#eq-is",el).textContent=B.info;
      const gA=graphOf(A,nA), gB=graphOf(B,nB);
      const U={states:[...A.states.map(nA),...B.states.map(nB)],alpha,finals:new Set([...[...A.finals].map(nA),...[...B.finals].map(nB)]),d:{}};
      A.states.forEach(x=>{ U.d[nA(x)]={}; alpha.forEach(a=>U.d[nA(x)][a]=nA(A.d[x][a])); }); B.states.forEach(x=>{ U.d[nB(x)]={}; alpha.forEach(a=>U.d[nB(x)][a]=nB(B.d[x][a])); });
      const tf=tableFill(U); const sk=tf.key(nA(A.start),nB(B.start)); const eq=!tf.marked.has(sk);
      const V=eq? `<span class="verdict ok">L(R) = L(S): the law holds</span>` : `<span class="verdict bad">L(R) ≠ L(S): not a law</span>`;
      $("#eq-v",el).innerHTML=V; $("#eq-v2",el).innerHTML=V;
      let ce=null; { const seen=new Set(), q=[[A.start,B.start,""]]; while(q.length){ const [x,y,w]=q.shift(); const k=x+","+y; if(seen.has(k)) continue; seen.add(k);
          if(A.finals.has(x)!==B.finals.has(y)){ ce={w,inR:A.finals.has(x)}; break; } alpha.forEach(a=>q.push([A.d[x][a],B.d[y][a],w+a])); } }
      $("#eq-ce",el).innerHTML=`<p>${V}</p>`+(ce? `<h4>Shortest distinguishing string</h4><div class="idbox">${esc(ce.w||EPS)}</div><p class="small">is in L(${ce.inR?"R":"S"}) but not in L(${ce.inR?"S":"R"}).</p>` : `<p class="small">No string tells R and S apart: the start states of the two DFAs are equivalent.</p>`);
      $("#eq-dcap",el).innerHTML= eq? `Both expressions give the <b>same minimal DFA</b> (up to renaming) → they describe the same language.` : `The minimal DFAs differ. ${ce?`For example "<b>${esc(ce.w||EPS)}</b>" is in L(${ce.inR?"R":"S"}) only.`:""}`;
      GA.show(gA,{nodes:{[nA(A.start)]:eq?"ok":"bad"},token:false}); GB.show(gB,{nodes:{[nB(B.start)]:eq?"ok":"bad"},token:false});
      const S=U.states; const nR=tf.rounds.length;
      if(player) player.destroy();
      player=new Player($("#eq-step",el),{frames:nR+2,speed:1200,render:i=>{ const upto=i-1;
        let h=`<table class="t" style="width:auto">`; for(let a=1;a<S.length;a++){ h+=`<tr><th>${S[a]}</th>`; for(let b=0;b<a;b++){ const k=tf.key(S[a],S[b]); const m=tf.marked.get(k);
            const shown=m && m.round<=upto; const isStart=k===sk; const fresh=m&&m.round===upto;
            h+=`<td class="${fresh?'hl':''}" style="min-width:46px;height:36px;${isStart?'outline:2px solid var(--accent);outline-offset:-3px;':''}" title="${m?esc(m.why):''}">${shown?`✕<sub style="color:var(--faint)">${m.round}</sub>`:""}</td>`; } h+="</tr>"; }
        h+=`<tr><th></th>${S.slice(0,-1).map(x=>`<th>${x}</th>`).join("")}</tr></table>`; $("#eq-tab",el).innerHTML=h;
        if(i===0) $("#eq-cap",el).innerHTML=`Put both DFAs side by side and compare every pair of states. The outlined cell is {${nA(A.start)}, ${nB(B.start)}}.`;
        else if(i<=nR){ const ks=tf.rounds[upto]; $("#eq-cap",el).innerHTML=`<b>Round ${upto}:</b> ${ks.length} pair(s) marked. ${upto===0?"Each has one accepting and one non-accepting state.":"e.g. {"+ks[0].replace("|",", ")+"}: "+esc(tf.marked.get(ks[0]).why)}`; }
        else $("#eq-cap",el).innerHTML= eq? `No new marks. The start pair {${nA(A.start)}, ${nB(B.start)}} is <b>unmarked</b> → <span class="verdict ok">R = S</span>` : `The start pair {${nA(A.start)}, ${nB(B.start)}} is <b>marked</b> (round ${tf.marked.get(sk).round}) → <span class="verdict bad">R ≠ S</span>`; }}); }
    $("#eq-go",el).onclick=go; ["#eq-r","#eq-s"].forEach(s=>$(s,el).onkeydown=e=>{ if(e.key==="Enter") go(); });
    $("#eq-pre",el).onchange=e=>{ const p=PRE[+e.target.value]; $("#eq-r",el).value=p[0]; $("#eq-s",el).value=p[1]; go(); }; go();
  }});

/* ---------- 4.III Ambiguity in regular expressions ---------- */
defSim({ id:"4-3", set:4, q:"III", unit:"Unit 3", co:"CO3", tool:"Python",
  short:"Ambiguous regular expressions",
  title:"Ambiguity in regular expressions",
  question:"(a|ab)(c|bc) matches “abc” in two ways. List both matches and give an equivalent unambiguous expression.",
  build(el){
    el.innerHTML=layout({
      toolbar:`<label class="l">R₁</label><input type="text" id="ra-r" value="(a+ab)(c+bc)" style="width:150px"><label class="l">R₂</label><input type="text" id="ra-s" value="a(c+bc+bbc)" style="width:150px"><label class="l">w</label><input type="text" id="ra-w" value="abc" style="width:90px"><button class="pri" id="ra-go">Match</button>`,
      views:[{id:"v",html:`<div class="cols2"><div><div class="row"><h4 style="margin:0">R₁ = <span class="mono" id="ra-p1"></span></h4><span class="grow"></span><span id="ra-v1"></span></div><div class="vp mid" id="ra-g1" style="margin-top:8px"></div><div id="ra-m1"></div></div>
          <div><div class="row"><h4 style="margin:0">R₂ = <span class="mono" id="ra-p2"></span></h4><span class="grow"></span><span id="ra-v2"></span></div><div class="vp mid" id="ra-g2" style="margin-top:8px"></div><div id="ra-m2"></div></div></div>
          <div id="ra-tape"></div>${narr("ra-cap")}<div id="ra-step"></div>`}],
      tabs:[{id:"l",label:"Language",html:`<div id="ra-lang"></div>`},
        {id:"e",label:"Explanation",html:`<p class="small">Number every symbol in the expression (a₁, a₂, b₃ …). A <b>match</b> of w reads w as a sequence of these positions: one accepting path in the position (Glushkov) automaton.</p><p class="small">An expression is <b>ambiguous</b> if some string has two different matches. (a+ab)(c+bc) reads abc as <b>a · bc</b> and as <b>ab · c</b>: same language, two parses. A regex engine that records groups returns different captures for each.</p><div class="callout ok small">Fix: list the language {ac, abc, abbc} and factor out the common prefix: <b>a(c + bc + bbc)</b>. Every string now has exactly one match.</div>`}]});
    wire(el); const V1=gv($("#ra-g1",el)), V2=gv($("#ra-g2",el)); let player;
    function glushkov(re){ let m=0; const ch={}; const follow={};
      function lin(r){ if(r.t==="sym"){ const p=++m; ch[p]=r.c; follow[p]=new Set(); return {...r,p}; } const o={...r}; if(r.a) o.a=lin(r.a); if(r.b) o.b=lin(r.b); return o; }
      const L=lin(re);
      function an(r){ switch(r.t){ case "sym": return {n:false,f:[r.p],l:[r.p]}; case "eps": return {n:true,f:[],l:[]}; case "empty": return {n:false,f:[],l:[]};
        case "alt": { const A=an(r.a),B=an(r.b); return {n:A.n||B.n,f:[...A.f,...B.f],l:[...A.l,...B.l]}; }
        case "cat": { const A=an(r.a),B=an(r.b); A.l.forEach(p=>B.f.forEach(q=>follow[p].add(q))); return {n:A.n&&B.n,f:A.n?[...A.f,...B.f]:A.f,l:B.n?[...A.l,...B.l]:B.l}; }
        case "star": { const A=an(r.a); A.l.forEach(p=>A.f.forEach(q=>follow[p].add(q))); return {n:true,f:A.f,l:A.l}; } } }
      const R=an(L); const factors=[]; (function fl(r){ if(r.t==="cat"){ fl(r.a); fl(r.b); } else factors.push(r); })(L);
      const fOf={}; factors.forEach((f,i)=>{ (function walk(r){ if(r.t==="sym") fOf[r.p]=i; if(r.a) walk(r.a); if(r.b) walk(r.b); })(f); });
      function str(r){ switch(r.t){ case "sym": return r.c+[...String(r.p)].map(d=>SUB[d]).join(""); case "eps": return EPS; case "empty": return "∅";
        case "alt": return str(r.a)+" + "+str(r.b); case "cat": { const w=x=>x.t==="alt"?"("+str(x)+")":str(x); return w(r.a)+w(r.b); } case "star": return (r.a.t==="sym"?str(r.a):"("+str(r.a)+")")+"*"; } }
      return {m,ch,follow,first:R.f,last:new Set(R.l),nullable:R.n,fOf,str:str(L)}; }
    function matches(G,w){ let budget=20000; const out=[]; (function dfs(st,i,path){ if(out.length>20) return; if(--budget<0)throw Error("Path limit reached. Try a shorter word."); if(i===w.length){ if((st===0&&G.nullable)||(st>0&&G.last.has(st))) out.push(path); return; }
        const next=st===0?G.first:[...G.follow[st]]; for(const q of next) if(G.ch[q]===w[i]) dfs(q,i+1,[...path,q]); })(0,0,[]); return out; }
    function lang(G,alpha,maxL){ const res=[]; (function gen(w){ if(w.length>maxL) return; const k=matches(G,[...w]).length; if(k) res.push([w||EPS,k]); for(const a of alpha) gen(w+a); })(""); return res; }
    const sub=p=>[...String(p)].map(d=>SUB[d]).join("");
    function graph(G){ const ids=[0,...Array.from({length:G.m},(_,i)=>i+1)]; const edges=[]; G.first.forEach(q=>edges.push({from:0,to:q,label:G.ch[q]}));
      for(let p=1;p<=G.m;p++) G.follow[p].forEach(q=>edges.push({from:p,to:q,label:G.ch[q]}));
      const pos=layoutLayers(ids,edges,0,{dx:140,dy:90,longest:true}); return {nodes:ids.map(i=>({id:i,label:i===0?"0":G.ch[i]+sub(i),x:pos[i].x,y:pos[i].y,start:i===0,final:i===0?G.nullable:G.last.has(i)})),edges}; }
    const COLORS=["var(--set)","var(--accent2)","var(--ok)","var(--act)"]; const MC=["path","set"];
    function matchList(G,M,w,upto){ return M.map((path,mi)=>{ const parts=[]; path.forEach((q,i)=>{ const f=G.fOf[q]; if(!parts[f]) parts[f]=""; parts[f]+=w[i]; });
      return `<div class="callout small" style="border-color:var(--${MC[mi%2]})"><b style="color:var(--${MC[mi%2]})">Match ${mi+1}:</b> ${path.map((q,i)=>`<span style="${i<upto?"font-weight:800":"opacity:.45"}">${G.ch[q]}${sub(q)}</span>`).join(" ")} &nbsp;→&nbsp; <span class="mono">${parts.map((p,fi)=>`<span style="color:${COLORS[fi%4]};font-weight:700">${p||EPS}</span>`).join(" · ")}</span></div>`; }).join(""); }
    function go(){try{compute()}catch(e){toast(e.message)}} function compute(){if(["#ra-r","#ra-s"].some(x=>$(x,el).value.length>60))return toast("Use expressions up to 60 characters."); let r,s; try{ r=RE.parse($("#ra-r",el).value); s=RE.parse($("#ra-s",el).value); }catch(e){ return toast(e.message); }
      const w=[...$("#ra-w",el).value.trim()]; if(w.length>64||new Set([...RE.syms(r),...RE.syms(s)]).size>5)return toast("Use at most 5 distinct symbols and a word of length ≤ 64."); const G1=glushkov(r), G2=glushkov(s); const M1=matches(G1,w), M2=matches(G2,w); const g1=graph(G1), g2=graph(G2);
      $("#ra-p1",el).textContent=G1.str; $("#ra-p2",el).textContent=G2.str;
      const vd=M=>M.length>1? `<span class="verdict bad">${M.length} matches: ambiguous</span>` : M.length? `<span class="verdict ok">exactly 1 match</span>` : `<span class="verdict mid">no match</span>`;
      $("#ra-v1",el).innerHTML=vd(M1); $("#ra-v2",el).innerHTML=vd(M2);
      const alpha=[...new Set([...RE.syms(r),...RE.syms(s)])].sort(); const L1=lang(G1,alpha,5), L2=lang(G2,alpha,5);
      const all=uniq([...L1.map(x=>x[0]),...L2.map(x=>x[0])]).sort((a,b)=>a.length-b.length||a.localeCompare(b));
      const rows=all.map(x=>[x,(L1.find(y=>y[0]===x)||[0,0])[1],(L2.find(y=>y[0]===x)||[0,0])[1]]); const same=rows.every(r=>(r[1]>0)===(r[2]>0));
      $("#ra-lang",el).innerHTML=`<p>${same?'<span class="verdict ok">agree through length 5</span>':'<span class="verdict bad">different languages</span>'} <span class="small muted">(strings up to length 5)</span></p>`+table(["string","matches R₁","matches R₂"],rows,{cellCls:(ri,c)=>c>0?(rows[ri][c]>1?"bad":rows[ri][c]===1?"ok":"dim"):""});
      const paint=(V,g,M,k)=>{ const hn={0:"act"}, he={}; M.forEach((path,mi)=>{ let prev=0; path.slice(0,k).forEach((q,j)=>{ const key=prev+"→"+q; he[key]=MC[mi%2]; hn[q]= j===k-1? (k===w.length?"ok":"act") : MC[mi%2]; prev=q; }); }); if(k>0) hn[0]=""; V.show(g,{nodes:hn,edges:he,token:false}); };
      if(player) player.destroy();
      player=new Player($("#ra-step",el),{frames:w.length+1,speed:1000,render:k=>{ paint(V1,g1,M1,k); paint(V2,g2,M2,k);
        $("#ra-m1",el).innerHTML=matchList(G1,M1,w,k); $("#ra-m2",el).innerHTML=matchList(G2,M2,w,k);
        $("#ra-tape",el).innerHTML=tapeHTML(w.length?w:[""],{big:true,cls:j=>j<k-1?"done":j===k-1?"cur head":""});
        $("#ra-cap",el).innerHTML= k===0? `Follow every way of reading "<b>${w.join("")}</b>" through the numbered positions at the same time.` : k<w.length? `After '<b>${w[k-1]}</b>': R₁ has <b>${uniq(M1.map(p=>p[k-1])).length}</b> live position(s), R₂ has <b>${uniq(M2.map(p=>p[k-1])).length}</b>.` : `R₁ reads "${w.join("")}" in <b>${M1.length}</b> way(s); R₂ in <b>${M2.length}</b>. ${M1.length>1&&M2.length===1?"R₂ is the unambiguous rewrite.":""}`; }});
       }
    $("#ra-go",el).onclick=go; ["#ra-r","#ra-s","#ra-w"].forEach(s=>$(s,el).onkeydown=e=>{ if(e.key==="Enter") go(); }); go();
  }});

/* ---------- 4.IV DPDA vs NPDA ---------- */
defSim({ id:"4-4", set:4, q:"IV", unit:"Unit 4", co:"CO4", tool:"JFLAP",
  short:"DPDA wcwᴿ vs NPDA wwᴿ",
  title:"Deterministic PDA for wcwᴿ vs nondeterministic wwᴿ",
  question:"A deterministic PDA for wcwᴿ, compared with the nondeterministic wwᴿ case.",
  jflap:["Build the DPDA (q₀ pushes, on c go to q₁, q₁ pops matches, ε with Z₀ to q₂).","Build the NPDA of 3.IV.","<b>Input → Step</b> with 011c110 on the DPDA (one configuration at every step) and 011110 on the NPDA (several branches at once)."],
  build(el){
    const DP={states:["q0","q1","q2"],start:"q0",Z0:"Z",finals:["q2"],delta:[T("q0","0","Z","q0","0Z"),T("q0","1","Z","q0","1Z"),T("q0","0","0","q0","00"),T("q0","0","1","q0","01"),T("q0","1","0","q0","10"),T("q0","1","1","q0","11"),
      T("q0","c","Z","q1","Z"),T("q0","c","0","q1","0"),T("q0","c","1","q1","1"),T("q1","0","0","q1",""),T("q1","1","1","q1",""),T("q1",EPS,"Z","q2","Z")]};
    const gD=pdaGraph(DP,WWRpos,{loops:{q0:"top",q1:"top"}}), gN=pdaGraph(WWR,WWRpos,{loops:{q0:"top",q1:"top"}});
    const iD=isDeterministic(DP), iN=isDeterministic(WWR);
    el.innerHTML=layout({
      toolbar:`<label class="l">w</label><input type="text" id="dn-w" value="011" style="width:110px"><label>Right half <input id="right4" type="text" placeholder="Auto reverse" style="width:130px"></label><button class="pri" id="dn-go">Run both</button><span class="mono small muted" id="dn-ins"></span>`,
      views:[{id:"s",label:"Side by side",html:`<div class="cols2"><div><div class="row"><h4 style="margin:0">DPDA on wcwᴿ</h4><span class="verdict ok">deterministic</span></div><div class="vp sm" id="dn-gd" style="margin-top:8px"></div><div class="row nw" style="align-items:flex-start;margin-top:8px"><div class="trace grow" id="dn-td"></div><div id="dn-sd"></div></div></div>
          <div><div class="row"><h4 style="margin:0">NPDA on wwᴿ</h4><span class="verdict bad">nondeterministic</span></div><div class="vp sm" id="dn-gn" style="margin-top:8px"></div><div class="row nw" style="align-items:flex-start;margin-top:8px"><div class="trace grow" id="dn-tn"></div><div id="dn-sn"></div></div></div></div>
          ${narr("dn-cap")}<div id="dn-step"></div>`},
        {id:"t",label:"Branch trees",html:`<div class="cols2"><div><h4>DPDA: a single chain</h4><div class="vp tall"><div class="tree" id="dn-xd"></div></div></div><div><h4>NPDA: a tree of guesses</h4><div class="vp tall"><div class="tree" id="dn-xn"></div></div></div></div>${narr("dn-tcap")}<div id="dn-tstep"></div>`}],
      tabs:[{id:"d",label:"Determinism check",html:`<p class="small">A PDA is deterministic iff (1) δ(q,a,X) has at most one move, and (2) if δ(q,ε,X) is non-empty then δ(q,a,X) is empty for every input a (HMU §6.4.1).</p>
          <div class="callout ok small"><b>DPDA:</b> ${iD.length?iD.join("; "):"no conflicts; both conditions hold for every (q, X)."}</div><div class="callout bad small"><b>NPDA:</b> ${iN.slice(0,4).join("; ")}${iN.length>4?" …":""}</div>`},
        {id:"c",label:"Work done",html:`<div id="dn-cnt"></div><p class="small muted" style="margin-top:10px">Both languages are context-free, but only L<sub>wcwr</sub> is a DCFL. L<sub>wwr</sub> cannot be accepted by any DPDA (HMU §6.4.4). DCFLs sit strictly between the regular and the context-free languages.</p>`},
        {id:"j",label:"JFLAP",html:jflapHTML(this.jflap)}]});
    wire(el); const GD=gv($("#dn-gd",el)), GNv=gv($("#dn-gn",el)); let p1,p2;
    function go(){ const w=$("#dn-w",el).value.trim(); const wr=$("#right4",el).value.trim()||[...w].reverse().join(""); if(!/^[01]{0,40}$/.test(w+wr))return toast("Enter up to 40 binary digits in total."); const sD=w+"c"+wr, sN=w+wr;
      $("#dn-ins",el).textContent=`DPDA reads ${sD}  ·  NPDA reads ${sN||EPS}`;
      const rD=runPDA(DP,sD,"F"), rN=runPDA(WWR,sN,"F",{maxNodes:400}); const pD=bestPath(rD), pN=bestPath(rN);
      $("#dn-cnt",el).innerHTML=`<div class="stat"><div class="s"><b>${rD.nodes.length}</b>DPDA IDs</div><div class="s"><b style="color:var(--bad)">${rN.nodes.length}</b>NPDA IDs</div><div class="s"><b>${pD.length-1}</b>DPDA moves</div><div class="s"><b>${pN.length-1}</b>NPDA moves</div></div>`;
      const n=Math.max(pD.length,pN.length); if(p1) p1.destroy(); if(p2) p2.destroy();
      const cap=i=> i===0? `The DPDA always has exactly one move. The NPDA has a choice at every symbol: push, or guess "middle".` : i>=n-1? `DPDA ${rD.accept>=0?"accepts":rD.truncated?"hit its limit":"rejects"}, NPDA ${rN.accept>=0?"accepts":rN.truncated?"hit its limit":"rejects"}. The DPDA explored <b>${rD.nodes.length}</b> IDs (one chain); the NPDA explored <b>${rN.nodes.length}</b> IDs across all its guesses.` : `Step ${i}: the DPDA is in one ID; the NPDA has ${rN.nodes.filter(x=>x.depth===i).length} live branch(es) at this depth.`;
      p1=new Player($("#dn-step",el),{frames:n,speed:850,render:i=>{
        const side=(r,p,tr,sk,Gv,g)=>{ const k=Math.min(i,p.length-1); const nd=r.nodes[p[k]];
          $(tr,el).innerHTML=p.map((id,j)=>`<div class="${j===k?'cur':j>k?'fut':''}">${j?"⊢ ":"&nbsp;&nbsp;"}${esc(idStr(r.nodes[id],r.w))}</div>`).join("");
          $(sk,el).innerHTML=stackHTML(nd.st); Gv.show(g,{nodes:{[nd.q]:k===p.length-1?(r.accept>=0?"ok":"bad"):"act"},edges:nd.t&&k===i?{[nd.t.q+"→"+nd.t.p]:"act"}:{}}); };
        side(rD,pD,"#dn-td","#dn-sd",GD,gD); side(rN,pN,"#dn-tn","#dn-sn",GNv,gN); $("#dn-cap",el).innerHTML=cap(i); }});
      p2=new Player($("#dn-tstep",el),{frames:n,speed:900,render:i=>{
        $("#dn-xd",el).innerHTML=renderTree(idTreeFocused(rD,pD,Math.min(i,pD.length-1),{limit:40}),{gx:110,gy:52});
        $("#dn-xn",el).innerHTML=renderTree(idTreeFocused(rN,pN,Math.min(i,pN.length-1),{limit:50}),{gx:110,gy:52}); $("#dn-tcap",el).innerHTML=cap(i); }}); }
    $("#dn-go",el).onclick=go; $("#dn-w",el).onkeydown=e=>{ if(e.key==="Enter") go(); }; go();
  }});

/* ---------- 4.V PCP ---------- */
defSim({ id:"4-5", set:4, q:"V", unit:"Unit 5", co:"CO5", tag:"SL", tool:"Python",
  short:"Post Correspondence Problem",
  title:"Post Correspondence Problem solver (depth-limited)",
  question:"A Post Correspondence Problem solver with a depth limit, showing solvable and unsolvable instances.",
  build(el){
    const PRE=[{n:"HMU Ex. 9.13 (solvable)",A:"1, 10111, 10",B:"111, 10, 0"},{n:"HMU Ex. 9.14 (no solution)",A:"10, 011, 101",B:"101, 11, 011"},{n:"Sipser (solvable)",A:"b, a, ca, abc",B:"ca, ab, a, c"},{n:"Length-7 solution",A:"100, 0, 1",B:"1, 100, 00"},{n:"Hard: shortest solution 66 tiles",A:"001, 01, 01, 10",B:"0, 011, 101, 001"}];
    el.innerHTML=layout({
      toolbar:`<label class="l">Instance</label><select id="pc-pre">${PRE.map((p,k)=>`<option value="${k}">${p.n}</option>`).join("")}</select><label class="l">depth limit</label><input type="range" id="pc-d" min="1" max="16" value="10" style="width:110px"><span class="mono" id="pc-dv" style="color:var(--accent);font-weight:700"></span><button class="pri" id="pc-go">Solve</button>`,
      views:[{id:"s",label:"Search",html:`<div><h4>Tiles (top = A, bottom = B)</h4><div id="pc-tiles"></div></div><div class="row"><h4 style="margin:0">Breadth-first search, level by level</h4><span class="grow"></span><span id="pc-v"></span></div>
          <div id="pc-front" class="tscroll" style="min-height:240px"></div>${narr("pc-cap")}<div id="pc-step"></div>`},
        {id:"a",label:"Solution",html:`<div id="pc-sol0"></div><div class="vp" style="flex-direction:column;align-items:stretch;min-height:0"><div id="pc-sd" style="text-align:center"></div><div id="pc-sb" style="margin-top:12px"></div></div>${narr("pc-scap")}<div id="pc-sstep"></div>`}],
      tabs:[{id:"i",label:"Edit instance",html:`<div class="row nw"><label class="l" style="min-width:18px">A</label><input type="text" id="pc-a" class="grow"></div><div class="row nw" style="margin-top:6px"><label class="l" style="min-width:18px">B</label><input type="text" id="pc-b" class="grow"></div><button class="pri" id="pc-apply" style="margin-top:8px">Solve</button>`},
        {id:"p",label:"The problem",html:`<p class="small">Given A = w₁,…,w<sub>k</sub> and B = x₁,…,x<sub>k</sub>, is there a sequence i₁, …, i<sub>m</sub> (m ≥ 1) with w<sub>i₁</sub>…w<sub>i<sub>m</sub></sub> = x<sub>i₁</sub>…x<sub>i<sub>m</sub></sub>?</p><p class="small"><b>Search:</b> extend partial sequences one tile at a time. Keep a branch only while one string is a prefix of the other. The <b>state</b> of a branch is just the unmatched overhang, so a repeated overhang need not be searched again.</p>`},
        {id:"w",label:"Why a limit?",html:`<p class="small">PCP is <b>undecidable</b> (HMU Theorem 9.20): no algorithm answers it for every instance. Search is only a <b>semi-decision</b> procedure: it finds a solution if one exists, but on some unsolvable instances it would run forever.</p><div class="callout act small">Three outcomes: <b>solution found</b>; <b>search exhausted</b> (every branch died or repeated, which proves there is no solution); or <b>limit reached</b> (unknown).</div>`}]});
    wire(el);
    const domino=(a,b,i,hl)=>`<div class="domino ${hl?'hl':''}"><span>${esc(a)}</span><span>${esc(b)}</span><span class="idx">${i}</span></div>`;
    $("#pc-d",el).oninput=()=>$("#pc-dv",el).textContent=$("#pc-d",el).value;
    let st, ss;
    function go(){ const A=$("#pc-a",el).value.split(",").map(s=>s.trim()), B=$("#pc-b",el).value.split(",").map(s=>s.trim()); if(A.length!==B.length||A.length>12||[...A,...B].some(x=>!x||x.length>32))return toast("Enter 1–12 paired tiles, each side 1–32 characters."); const k=A.length; const D=+$("#pc-d",el).value; $("#pc-dv",el).textContent=D;
      $("#pc-tiles",el).innerHTML=A.slice(0,k).map((a,i)=>domino(a,B[i],i+1)).join("");
      const levels=[]; let frontier=[{seq:[],top:"",bot:""}]; const seen=new Set(); let sol=null, exhausted=false, nodes=0;
      for(let d=1; d<=D && !sol; d++){ const next=[], killed=[], reps=[];
        for(const n of frontier){ for(let i=0;i<k;i++){ const t=n.top+A[i], b=n.bot+B[i]; if(++nodes>40000)return toast("40,000 extensions reached. Result unknown.");
            const ok=t.startsWith(b)||b.startsWith(t); const e={seq:[...n.seq,i+1],top:t,bot:b};
            if(!ok){ killed.push(e); continue; } if(t===b){ sol=e; next.push(e); break; }
            const key=(t.length>b.length?"A:"+t.slice(b.length):"B:"+b.slice(t.length)); if(seen.has(key)){ reps.push(e); continue; } seen.add(key); next.push(e); }
          if(sol) break; }
        levels.push({d,next,killed,reps}); frontier=next.filter(e=>e!==sol); if(!sol && !frontier.length){ exhausted=true; break; } if(nodes>40000) break; }
      const V= sol? `<span class="verdict ok">solution, length ${sol.seq.length}</span>` : exhausted? `<span class="verdict bad">no solution (search exhausted)</span>` : `<span class="verdict mid">none up to depth ${levels.length}: unknown</span>`;
      $("#pc-v",el).innerHTML=V;
      const bar=e=>{ const n=Math.min(e.top.length,e.bot.length); let t="",b=""; for(let i=0;i<e.top.length;i++) t+=`<span class="${i<n&&e.top[i]!==e.bot[i]?'mis':'A'}">${e.top[i]}</span>`; for(let i=0;i<e.bot.length;i++) b+=`<span class="${i<n&&e.top[i]!==e.bot[i]?'mis':'B'}">${e.bot[i]}</span>`; return `<div class="bar">${t}</div><div class="bar">${b}</div>`; };
      if(st) st.destroy();
      st=new Player($("#pc-step",el),{frames:levels.length,speed:1200,render:i=>{ const L=levels[i];
        const all=[...L.next.slice(0,10).map(e=>[e.seq.join(","),bar(e),e===sol?"✓ match!":"alive"]),...L.killed.slice(0,4).map(e=>[e.seq.join(","),bar(e),"✗ mismatch"]),...L.reps.slice(0,3).map(e=>[e.seq.join(","),bar(e),"↺ repeat"])];
        $("#pc-front",el).innerHTML=table(["sequence","A string / B string","status"],all,{cellCls:(r,c)=>c===2?(all[r][2].startsWith("✓")?"ok":all[r][2].startsWith("✗")?"bad":all[r][2].startsWith("↺")?"dim":""):(c===1?"l":"")});
        $("#pc-cap",el).innerHTML=`<b>Depth ${L.d}:</b> ${L.next.length} branch(es) alive, ${L.killed.length} killed by a mismatch, ${L.reps.length} pruned as repeats.${L.next.length>10?" (showing 10)":""}`+(i===levels.length-1?(sol?` Found <b>${sol.seq.join(", ")}</b>.`:exhausted?" Nothing left to extend.":" Depth limit reached."):""); }});
      
      if(ss) ss.destroy(); ss=null;
      if(sol){ $("#pc-sol0",el).innerHTML=`<p>${V} &nbsp;Index sequence <b class="mono">${sol.seq.join(", ")}</b></p>`;
        ss=new Player($("#pc-sstep",el),{frames:sol.seq.length+1,speed:900,render:i=>{ const s=sol.seq.slice(0,i); const top=s.map(j=>A[j-1]).join(""), bot=s.map(j=>B[j-1]).join("");
          $("#pc-sd",el).innerHTML=s.map((j,q)=>domino(A[j-1],B[j-1],j,q===i-1)).join("")||`<span class="faint">Lay down tiles one by one…</span>`;
          $("#pc-sb",el).innerHTML=bar({top,bot});
          $("#pc-scap",el).innerHTML= i===0? "Place the tiles in the order the search found." : i===sol.seq.length? `<span class="verdict ok">top = bottom</span> &nbsp;<span class="mono">${top}</span>` : `After ${i} tile(s): the ${top.length>bot.length?"top":"bottom"} is ahead by "<b>${top.length>bot.length?top.slice(bot.length):bot.slice(top.length)}</b>".`; }}); }
      else { $("#pc-sol0",el).innerHTML=`<p>${V}</p><p class="small">${exhausted?`Every branch became inconsistent or returned to an overhang already explored, so this instance has <b>no solution</b>.${A[0]==="10"&&B[0]==="101"?" (HMU: the sequence must start with tile 1, and B then stays one symbol ahead forever.)":""}`:`No solution with at most ${D} tiles. Raise the limit, or accept that the answer is unknown: PCP is undecidable.`}</p>`; $("#pc-sd",el).innerHTML=""; $("#pc-sb",el).innerHTML=""; $("#pc-scap",el).innerHTML="No solution to animate."; $("#pc-sstep",el).innerHTML=""; } }
    const load=k=>{ const p=PRE[k]; $("#pc-a",el).value=p.A; $("#pc-b",el).value=p.B; go(); };
    $("#pc-pre",el).onchange=e=>load(+e.target.value); $("#pc-go",el).onclick=go; $("#pc-apply",el).onclick=go; load(0);
  }});

/* ============================== HOME ============================== */
function s4_lesson(rows){
 return rows.map(([title,body,example])=>({title,html:`<p>${body}</p>`,demo(host){host.innerHTML=`<div class="example4">${example}</div>`}}))
}
const s4_steps=[
[
["Count only what matters","For aaabb, we need two facts. Is the count of a divisible by three? Is the count of b even? Start both counters at zero.","aaabb → (0, E) initially"],
["Read the three a symbols","Each a advances the remainder modulo three. The parity of b stays even.","(0,E) → (1,E) → (2,E) → (0,E)"],
["Read the two b symbols","Each b flips the parity. The first counter stays at zero.","(0,E) → (0,O) → (0,E)"],
["Check both conditions","Three remainders and two parities give six states. Only (0,E) accepts. Open Run a string and remove the final b to see why.","aaabb ✓ &nbsp; aaab ✗"]
],[
["Compare two languages","Does every string generated by the left expression also occur on the right, and vice versa? Here + means choice.","a(b+c) &nbsp; ≟ &nbsp; ab+ac"],
["Build two machines","Convert each expression to an ε-NFA. Group reachable sets of states into DFA states, then merge equivalent states.","RE → ε-NFA → DFA"],
["Mark distinguishable pairs","A final state and a nonfinal state disagree on the empty suffix. Mark their pair. Then mark any pair that can reach a marked pair on the same symbol.","p ✓ &nbsp; q ✗ &nbsp; ⇒ &nbsp; mark (p,q)"],
["Compare the start states","When no more pairs change, unmarked starts mean equal languages. Try removing ac from the right expression to get a distinguishing string.","ac ∈ L(left) &nbsp; ac ∉ L(ab)"]
],[
["Find a split","The expression has two factors. To match abc, decide where the first factor ends.","(a+ab)(c+bc)"],
["Stop after a","Choose a in the first factor. The second factor can consume the remaining bc.","a · bc"],
["Stop after ab","Choose ab instead. The second factor can also match the remaining c.","ab · c"],
["Compare accepting paths","Two distinct position paths spell abc. That proves ambiguity here. A single path for one word cannot prove global unambiguity. Position paths can also hide empty repetitions.","a · bc = ab · c"]
],[
["Build a mirror","Reverse the binary word 011. Compare joining the halves with and without a separator.","011 c 110 &nbsp; / &nbsp; 011110"],
["Remember the first half","Push each digit on the stack. The last digit pushed is the first digit we must match. Z marks the bottom.","Z → 0Z → 10Z → 110Z"],
["Choose when to pop","The deterministic machine sees c and switches to popping. Without c, the nondeterministic machine tries different split points.","011 | 110"],
["Match the second half","Pop one matching digit per symbol. An accepting branch consumes the input and reaches the final state after returning to Z.","110Z → 10Z → 0Z → Z"]
],[
["Choose a tile","Each tile appends its upper and lower strings together to their respective rows. Use any nonempty sequence, with repeats allowed.","1 = [a / ab] &nbsp; 2 = [ba / a]"],
["Keep compatible prefixes","Start with tile 1. The upper row is shorter and agrees so far, so another tile could close the gap.","a &nbsp; / &nbsp; ab"],
["Discard a mismatch","Starting with tile 2 gives different first letters. Appending more letters can never repair this difference.","ba &nbsp; / &nbsp; a &nbsp; ✗"],
["Search by sequence length","Append tile 2 to tile 1. Both rows now agree. Searching shortest sequences first finds a shortest solution. Reaching a depth limit alone leaves the answer open.","a + ba = ab + a = aba"]
]];
SIMS.filter(s=>s.set===4).forEach((s,i)=>s.learn=s4_lesson(s4_steps[i]));

