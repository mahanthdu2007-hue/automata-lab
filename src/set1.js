/* ---------- 1.I Lexical analyser ---------- */
defSim({ id:"1-1", set:1, q:"I", unit:"Unit 1", co:"CO1", tag:"SL", tool:"Python",
  short:"Lexical analyser from FA",
  title:"Lexical analyser built from finite automata",
  question:"A lexical analyser built from finite automata. It recognises identifiers, integer and decimal numbers, keywords and operators in a line of code.",
  build(el){
    const KW=["if","else","while","for","int","float","return","def","print","do","char","void"];
    const isL=c=>/[A-Za-z_]/.test(c), isD=c=>/[0-9]/.test(c), OPS="+-*/%(){};,";
    const cls=c=> c==null? "end" : isL(c)?"letter": isD(c)?"digit": c==="."?"dot": OPS.includes(c)?"op": "<>=".includes(c)?"rel": c==="!"?"bang": /\s/.test(c)?"space":"other";
    const D={S:{letter:"ID",digit:"INT",op:"OP",rel:"R1",bang:"NOT",space:"S"}, ID:{letter:"ID",digit:"ID"}, INT:{digit:"INT",dot:"DOT"}, DOT:{digit:"DEC"}, DEC:{digit:"DEC"}, OP:{}, R1:{rel:"R2 (=)"}, NOT:{rel:"R2 (=)"}, R2:{}};
    const step=(s,c)=>{ const k=cls(c); if(s==="R1"||s==="NOT") return c==="="?"R2":null; const t=D[s][k]; return t||null; };
    const FINAL={ID:"ID",INT:"INT",DEC:"DECIMAL",OP:"OP",R1:"RELOP",R2:"RELOP"};
    const g={ r:26, nodes:[
      {id:"S",label:"S",x:0,y:225,start:true},{id:"ID",label:"ID",x:270,y:20,final:true},{id:"INT",label:"INT",x:270,y:125,final:true},
      {id:"DOT",label:"DOT",x:420,y:125},{id:"DEC",label:"DEC",x:570,y:125,final:true},{id:"OP",label:"OP",x:270,y:225,final:true},
      {id:"R1",label:"R1",x:270,y:325,final:true},{id:"R2",label:"R2",x:450,y:325,final:true},{id:"NOT",label:"NOT",x:270,y:425}],
      edges:[{from:"S",to:"ID",label:"letter, _"},{from:"ID",to:"ID",label:"letter, digit, _"},{from:"S",to:"INT",label:"digit"},{from:"INT",to:"INT",label:"digit"},
      {from:"INT",to:"DOT",label:"."},{from:"DOT",to:"DEC",label:"digit"},{from:"DEC",to:"DEC",label:"digit"},{from:"S",to:"OP",label:"+ - * / % ( ) { } ; ,"},
      {from:"S",to:"R1",label:"< > ="},{from:"R1",to:"R2",label:"="},{from:"S",to:"NOT",label:"!"},{from:"NOT",to:"R2",label:"="},{from:"S",to:"S",label:"space",loop:"bottom"}]};
    el.innerHTML=layout({
      toolbar:`<label class="l">Code</label><input type="text" id="lx-in" maxlength="300" class="grow" value="if (count1 >= 10) total = total + 3.75;"><button class="pri" id="lx-go">Tokenize</button>
        <button class="chipbtn" data-x="while (x != 0) x = x - 1;">while loop</button><button class="chipbtn" data-x="float rate = 12.5 * qty;">decimal</button><button class="chipbtn" data-x="int a1 = b2 <= 3.;">bad decimal</button>`,
      views:[{id:"v",html:`<div id="lx-tape"></div>
        <div class="row small"><span class="faint">Current lexeme</span><span class="idbox" id="lx-lex" style="font-size:14px;padding:3px 12px"></span><span class="grow"></span>${legend([["--act","current state"],["--ok","token emitted"],["--bad","error"]])}</div>
        <div class="vp mid" id="lx-g"></div>${narr("lx-cap")}<div id="lx-step"></div>
        <div><h4>Token stream</h4><div class="tokens" id="lx-toks"></div></div>`}],
      tabs:[{id:"t",label:"δ table",html:`<div id="lx-tab" class="tscroll"></div><p class="small muted">→ start state, * accepting. A blank cell means no move: the scanner emits the longest accepted prefix (maximal munch) and returns to S.</p>`},
        {id:"k",label:"Keywords",html:`<p class="small">Keywords are spelled with letters, so the ID automaton accepts them too. After ID accepts, the lexeme is looked up in the reserved-word table:</p><div id="lx-kw"></div>`},
        {id:"h",label:"How it works",html:`<p class="small">Each token class is a small DFA. They share the start state S, so together they form one DFA A = (Q, Σ, δ, S, F).</p><div class="callout small"><b>Maximal munch:</b> keep reading while a move exists. When stuck, go back to the last accepting position, emit that token, and restart at S.</div><p class="small">Real lexers (lex/flex) are built exactly this way: regular expressions → NFA → DFA.</p>`}]});
    wire(el);
    const G=gv($("#lx-g",el));
    const cols=["letter","digit","dot","op","rel","bang","space"], colH=["letter/_","digit",".","op","&lt; &gt; =","!","space"];
    const order=["S","ID","INT","DOT","DEC","OP","R1","R2","NOT"];
    function tab(hs,hc){ const rows=order.map(s=>[(s==="S"?"→ ":"")+(FINAL[s]?"*":"")+s, ...cols.map(c=>D[s][c]||"–")]);
      return table(["state",...colH],rows,{hlRow:hs?order.indexOf(hs):undefined,cellCls:(r,c)=>(hs&&order[r]===hs&&c>0&&cols[c-1]===hc)?"hl":(rows[r][c]==="–"?"dim":"")}); }
    $("#lx-kw",el).innerHTML=KW.map(k=>`<span class="pill" data-kw="${k}">${k}</span>`).join("");
    let player;
    function run(){
      const w=[...$("#lx-in",el).value]; const frames=[]; const toks=[];
      let s="S", pos=0, ls=0, lastAcc=null;
      frames.push({s:"S",pos:0,ls:0,toks:[],msg:"Start in state <b>S</b>. The scanner reads one character at a time and follows δ."});
      let guard=0;
      while(pos<=w.length && guard++<3000){
        const c=w[pos]; const nx=c==null? null : step(s,c);
        if(s==="S" && c!=null && cls(c)==="space"){ pos++; ls=pos; frames.push({s:"S",pos,ls,edge:"S→S",toks:[...toks],msg:"Whitespace: δ(S, space) = S. It separates tokens and is skipped."}); continue; }
        if(nx){ const from=s; s=nx; pos++; if(FINAL[s]) lastAcc={s,pos}; frames.push({s,pos,ls,edge:from+"→"+s,toks:[...toks],msg:`δ(${from}, '<b>${esc(c)}</b>') = <b>${s}</b> &nbsp;<span class="faint">(character class: ${cls(c)})</span>${FINAL[s]?` · ${s} is accepting`:""}`}); continue; }
        if(s==="S"){ if(c==null) break; toks.push({type:"ERROR",lex:c}); pos++; ls=pos; frames.push({s:"S",pos,ls,bad:"S",toks:[...toks],newest:true,msg:`No transition from S on '${esc(c)}'. <span class="verdict bad">lexical error</span> The character is reported and skipped.`}); lastAcc=null; continue; }
        if(FINAL[s]){ const lex=w.slice(ls,pos).join(""); let type=FINAL[s], extra="";
          if(s==="ID" && KW.includes(lex)){ type="KEYWORD"; extra=` "${esc(lex)}" is in the keyword table → <b>KEYWORD</b>.`; } else if(s==="ID") extra=` Not a keyword → stays <b>ID</b>.`;
          if(s==="R1" && lex==="=") type="OP";
          toks.push({type,lex}); frames.push({s,pos,ls,ok:s,toks:[...toks],newest:true,kw:s==="ID"?lex:null,msg:`${c==null?"End of input":`No move from ${s} on '${esc(c)}'`}. ${s} is accepting → emit <b>"${esc(lex)}"</b>.${extra}`});
          s="S"; ls=pos; lastAcc=null; frames.push({s:"S",pos,ls,toks:[...toks],msg:"Back to S for the next token (the stuck character has not been consumed)."});
        } else if(lastAcc && lastAcc.pos>ls){ // maximal munch backtrack
          const lex=w.slice(ls,lastAcc.pos).join(""); toks.push({type:FINAL[lastAcc.s],lex});
          frames.push({s,pos,ls,bad:s,toks:[...toks],newest:true,msg:`Stuck in non-accepting <b>${s}</b> on '${c==null?"end":esc(c)}'. Back up to the last accepting point: emit <b>"${esc(lex)}"</b> as ${FINAL[lastAcc.s]} and rescan from there.`});
          pos=lastAcc.pos; s="S"; ls=pos; lastAcc=null; frames.push({s:"S",pos,ls,toks:[...toks],msg:"Back to S, rescanning after the emitted token."});
        } else { const lex=w.slice(ls,pos).join(""); toks.push({type:"ERROR",lex}); frames.push({s,pos,ls,bad:s,toks:[...toks],newest:true,msg:`Stuck in non-accepting <b>${s}</b>: "${esc(lex)}" is not a valid token.`}); s="S"; ls=pos; lastAcc=null; }
      }
      frames.push({s:"S",pos:w.length,ls:w.length,toks:[...toks],done:true,msg:`<span class="verdict ok">done</span> &nbsp;${toks.length} tokens recognised: ${["KEYWORD","ID","INT","DECIMAL","OP","RELOP","ERROR"].map(t=>[t,toks.filter(x=>x.type===t).length]).filter(x=>x[1]).map(x=>x[1]+" "+x[0]).join(", ")}.`});
      if(player) player.destroy();
      player=new Player($("#lx-step",el),{frames:frames.length,speed:650,render:i=>{ const f=frames[i];
        const hn={}; hn[f.s]="act"; if(f.ok) hn[f.ok]="ok"; if(f.bad) hn[f.bad]="bad";
        G.show(g,{nodes:hn,edges:f.edge?{[f.edge]:"act"}:{}});
        $("#lx-cap",el).innerHTML=f.msg;
        $("#lx-tape",el).innerHTML=tapeHTML(w.map(c=>c===" "?"␣":c),{compact:true,cls:k=>k<f.ls?"done":k>=f.ls&&k<f.pos?"lex":k===f.pos?"cur head":""});
        $("#lx-lex",el).textContent=w.slice(f.ls,f.pos).join("")||EPS;
        $("#lx-toks",el).innerHTML=f.toks.length? f.toks.map((t,k)=>`<div class="tok ${t.type} ${f.newest&&k===f.toks.length-1?'newest':''}"><small>${t.type}</small>${esc(t.lex)}</div>`).join("") : `<span class="faint small">No tokens yet</span>`;
        const c=w[f.pos-1]; $("#lx-tab",el).innerHTML=tab(f.edge? f.edge.split("→")[0] : f.s, f.edge&&c!=null? cls(c):null);
        $$("[data-kw]",el).forEach(p=>p.className="pill"+(f.kw!=null&&p.dataset.kw===f.kw?" ok":"")); }});
    }
    $("#lx-go",el).onclick=run; $("#lx-in",el).onkeydown=e=>{ if(e.key==="Enter") run(); };
    $$("[data-x]",el).forEach(b=>b.onclick=()=>{ $("#lx-in",el).value=b.dataset.x; run(); });
    run();
  }});

/* ---------- 1.II FA -> RE by state elimination ---------- */
defSim({ id:"1-2", set:1, q:"II", unit:"Unit 2", co:"CO2", tool:"JFLAP",
  short:"FA → RE (state elimination)",
  title:"Finite automaton → regular expression by state elimination",
  question:"Convert a finite automaton to a regular expression by eliminating states (JFLAP: Convert FA to RE).",
  jflap:["Build the FA (or open it) and choose <b>Convert → Convert FA to RE</b>.","JFLAP first makes one final state: add λ-transitions from the old finals into a new final state.","Use the <b>Transition Collapser</b> to merge parallel edges (a, b → a+b).","Click <b>State Collapser</b> on each intermediate state; JFLAP shows the new label R<sub>pq</sub> + R<sub>pk</sub>R<sub>kk</sub>*R<sub>kq</sub>.","With two states left, press <b>Export</b> to get the RE."],
  build(el){
    const PRE={
      hmu:{name:"1 in the 2nd or 3rd position from the end (HMU Ex. 3.6)", states:["A","B","C","D"], start:"A", finals:["C","D"],
        tr:[["A","0","A"],["A","1","A"],["A","1","B"],["B","0","C"],["B","1","C"],["C","0","D"],["C","1","D"]], pos:{A:[0,0],B:[190,0],C:[380,0],D:[570,0]}},
      div3:{name:"Binary numbers divisible by 3", states:["0","1","2"], start:"0", finals:["0"], elim:["2","1"],
        tr:[["0","0","0"],["0","1","1"],["1","1","0"],["1","0","2"],["2","0","1"],["2","1","2"]], pos:{"0":[0,0],"1":[210,0],"2":[420,0]}},
      ab:{name:"Strings over {a,b} ending in ab", states:["q0","q1","q2"], start:"q0", finals:["q2"],
        tr:[["q0","a","q1"],["q0","b","q0"],["q1","a","q1"],["q1","b","q2"],["q2","a","q1"],["q2","b","q0"]], pos:{q0:[0,60],q1:[220,0],q2:[440,60]}, curves:{"q2→q0":-40}}};
    el.innerHTML=layout({
      toolbar:`<label class="l">Automaton</label><select id="se-p" class="grow">${Object.entries(PRE).map(([k,p])=>`<option value="${k}">${p.name}</option>`).join("")}</select><div style="width:100%">First line gives start then final states. Enter each move as source, symbol, destination.<textarea id="se-in" rows="5" maxlength="700"></textarea><button class="pri" id="se-run">Convert</button><span id="se-error"></span></div>`,
      views:[{id:"v",html:`<div class="row">${legend([["--act","state being eliminated"],["--accent","new / updated edge"],["--ok","states kept"]])}</div>
        <div class="vp tall" id="se-g"></div>${narr("se-cap")}<div id="se-step"></div>
        <div><h4>Regular expression so far</h4><div id="se-res" class="math" style="font-size:15px">…</div></div>`}],
      tabs:[{id:"w",label:"This step",html:`<div id="se-work" class="dl"></div>`},
        {id:"r",label:"Rule",html:`<div class="math">To eliminate state s, for every predecessor p and successor q:
  R'<sub>pq</sub> = R<sub>pq</sub> + R<sub>ps</sub> (R<sub>ss</sub>)* R<sub>sq</sub>

Two states left (q₀ start, q accepting):
  q₀ ≠ q :  (R + S U* T)* S U*
     R = q₀→q₀,  S = q₀→q,  T = q→q₀,  U = q→q
  q₀ = q :  R*</div><p class="small muted">Method (HMU §3.2.2): for each accepting state q, eliminate every state except q₀ and q, apply the two-state formula, then add up the results.</p>`},
        {id:"j",label:"JFLAP",html:jflapHTML(this.jflap)}]});
    wire(el);
    const G=gv($("#se-g",el)); let player;
    const lbl=s=>subq(s); const get=(G,a,b)=>G.E.get(a+"|"+b)||RE.empty;
    function gtgFrom(p){ const E=new Map(); for(const [a,c,b] of p.tr){ E.set(a+"|"+b, RE.alt(E.get(a+"|"+b)||RE.empty, c===EPS?RE.eps:RE.sym(c))); } return {states:[...p.states], E}; }
    function workOf(Gr,s){ const out=[]; for(const a of Gr.states) for(const b of Gr.states){ if(a===s||b===s) continue; const ps=get(Gr,a,s), sq=get(Gr,s,b);
      if(ps.t!=="empty"&&sq.t!=="empty") out.push({p:a,q:b,old:get(Gr,a,b),ps,ss:get(Gr,s,s),sq,nw:RE.alt(get(Gr,a,b),RE.cat(ps,RE.cat(RE.star(get(Gr,s,s)),sq)))}); } return out; }
    function elim(Gr,s){ const ups=workOf(Gr,s); const E=new Map(Gr.E); ups.forEach(u=>E.set(u.p+"|"+u.q,u.nw));
      for(const key of [...E.keys()]){ const [a,b]=key.split("|"); if(a===s||b===s) E.delete(key); } return {G:{states:Gr.states.filter(x=>x!==s),E},ups}; }
    function build(){
const [[start,...finals],...tr]=$("#se-in",el).value.trim().split(/\n+/).map(l=>l.trim().split(/\s+/));
 const states=uniq([start,...finals,...tr.flatMap(r=>[r[0],r[2]])]);
 if(!finals.length||states.length>6||states.some(x=>!x||!/^[a-zA-Z0-9]{1,8}$/.test(x))||tr.length>24||tr.some(r=>r.length!==3||!/^[a-zA-Z0-9ε]$/.test(r[1])))return $("#se-error",el).textContent="Use up to six states, at least one final, and up to 24 moves with a single letter, digit or ε.";
 $("#se-error",el).textContent="";
 const p={start,states,finals:uniq(finals),tr,pos:Object.fromEntries(states.map((x,i)=>[x,[i*195,i%2*60]]))};const frames=[];let Gr=gtgFrom(p);
      frames.push({G:Gr,msg:`Start: every edge is read as a regular expression (parallel edges merged with +). Accepting: ${p.finals.map(lbl).join(", ")}.`});
      for(const s of (p.elim||p.states).filter(s=>s!==p.start && !p.finals.includes(s))){
        frames.push({G:Gr,cur:s,work:workOf(Gr,s),msg:`Eliminate <b>${lbl(s)}</b> (neither start nor accepting). Every path p → ${lbl(s)} → q becomes one edge p → q.`});
        const r=elim(Gr,s); Gr=r.G; frames.push({G:Gr,newE:r.ups.map(u=>u.p+"→"+u.q),work:r.ups,msg:`${lbl(s)} removed; <b>${r.ups.length}</b> edge(s) updated (dashed).`}); }
      const parts=[];
      for(const f of p.finals){ let H=Gr; const others=H.states.filter(x=>x!==p.start && x!==f);
        frames.push({G:H,branch:f,partial:parts.map(RE.str),msg:`Branch for accepting state <b>${lbl(f)}</b>: eliminate ${others.length? others.map(lbl).join(", "):"nothing more"}, keeping ${lbl(p.start)}${f!==p.start?" and "+lbl(f):""}.`});
        for(const s of others){ frames.push({G:H,branch:f,cur:s,work:workOf(H,s),partial:parts.map(RE.str),msg:`(branch ${lbl(f)}) Eliminate <b>${lbl(s)}</b>.`});
          const r=elim(H,s); H=r.G; frames.push({G:H,branch:f,newE:r.ups.map(u=>u.p+"→"+u.q),work:r.ups,partial:parts.map(RE.str),msg:`(branch ${lbl(f)}) ${lbl(s)} removed.`}); }
        let res, how;
        if(f===p.start){ const R=get(H,f,f); res=RE.star(R); how=`q₀ = q, so the expression is R*\nR = ${RE.str(R)}\nR* = ${RE.str(res)}`; }
        else { const R=get(H,p.start,p.start), S=get(H,p.start,f), Tt=get(H,f,p.start), U=get(H,f,f);
          res=RE.cat(RE.star(RE.alt(R,RE.cat(S,RE.cat(RE.star(U),Tt)))), RE.cat(S,RE.star(U)));
          how=`R = ${RE.str(R)}\nS = ${RE.str(S)}\nT = ${RE.str(Tt)}\nU = ${RE.str(U)}\n\n(R + SU*T)* SU* = ${RE.str(res)}`; }
        parts.push(res);
        frames.push({G:H,branch:f,two:true,formula:how,partial:parts.map(RE.str),msg:`Two states remain. Apply the formula for accepting state <b>${lbl(f)}</b> → <b>${esc(RE.str(res))}</b>.`}); }
      const fin=parts.reduce((a,b)=>RE.alt(a,b));
      frames.push({done:true,final:RE.str(fin),formula:parts.map(x=>"  "+RE.str(x)).join("\n+ ")+"\n\n= "+RE.str(fin),partial:[RE.str(fin)],msg:`<span class="verdict ok">done</span> The regular expression is the <b>sum</b> over all accepting states.`});
      if(player) player.destroy();
      player=new Player($("#se-step",el),{frames:frames.length,speed:1400,render:i=>{ const f=frames[i];
        if(f.done){ G.show({nodes:[{id:"s",label:"q₀",x:0,y:0,start:true},{id:"f",label:"F",x:Math.max(320,textW(f.final,12.5)+80),y:0,final:true}],edges:[{from:"s",to:"f",label:f.final}]},{nodes:{s:"ok",f:"ok"},edges:{"s→f":"ok"}}); }
        else { const Gs=f.G; const g={nodes:p.states.map(s=>({id:s,label:lbl(s),x:p.pos[s][0],y:p.pos[s][1],start:s===p.start,final:p.finals.includes(s)})),edges:[]};
          for(const [k,r] of Gs.E){ const [a,b]=k.split("|"); g.edges.push({from:a,to:b,label:RE.str(r),curve:(p.curves||{})[a+"→"+b]}); }
          const hide=new Set(p.states.filter(s=>!Gs.states.includes(s))); const hn={}, he={};
          if(f.cur){ hn[f.cur]="act"; g.edges.forEach(e=>{ if(e.from===f.cur||e.to===f.cur) he[e.from+"→"+e.to]="set"; }); }
          (f.newE||[]).forEach(k=>he[k]="new"); if(f.two) Gs.states.forEach(s=>hn[s]="ok");
          G.show(g,{nodes:hn,edges:he,hide,token:false}); }
        $("#se-cap",el).innerHTML=f.msg;
        $("#se-work",el).innerHTML = f.work&&f.work.length? f.work.map(u=>`<div style="margin-bottom:6px">R'<sub>${lbl(u.p)}${lbl(u.q)}</sub> = ${esc(RE.str(u.old))} + (${esc(RE.str(u.ps))})(${esc(RE.str(u.ss))})*(${esc(RE.str(u.sq))})<br>&nbsp;&nbsp;&nbsp;= <b style="color:var(--accent)">${esc(RE.str(u.nw))}</b></div>`).join("")
          : f.formula? `<div style="white-space:pre-wrap">${esc(f.formula)}</div>` : `<div class="dimmed">Nothing to compute on this step.</div>`;
        $("#se-res",el).textContent = f.partial&&f.partial.length? f.partial.join("   +   ") : "…"; }});
    }
const load=()=>{const p=PRE[$("#se-p",el).value];$("#se-in",el).value=[[p.start,...p.finals],...p.tr].map(r=>r.join(" ")).join("\n");build()};$("#se-p",el).onchange=load;$("#se-run",el).onclick=build;load();
  }});

/* ---------- 1.III Dangling else ---------- */
defSim({ id:"1-3", set:1, q:"III", unit:"Unit 3", co:"CO3", tool:"JFLAP",
  short:"Dangling-else ambiguity",
  title:"Dangling-else ambiguity",
  question:"Show two parse trees for a nested if-if-else, then write an unambiguous grammar (JFLAP Brute Force Parser).",
  jflap:["<b>Grammar</b> → enter S → iEtS | iEtSeS | a and E → b.","<b>Input → Brute Force Parse</b>, type <span class='mono'>ibtibtaea</span>, press Start.","Switch the view to <b>Derivation Tree</b>. JFLAP shows one tree; the second comes from the other leftmost derivation (shown here).","Enter the matched/unmatched grammar and parse the same string: only one tree exists."],
 build:s1_cfg});














































/* ---------- 1.IV PDA: final state -> empty stack ---------- */
defSim({ id:"1-4", set:1, q:"IV", unit:"Unit 4", co:"CO4", tool:"JFLAP",
  short:"PDA final state → empty stack",
  title:"PDA acceptance: final state → empty stack",
  question:"Convert a PDA that accepts by final state into one that accepts by empty stack, and test both on the same strings.",
  jflap:["Build P<sub>F</sub> as an NPDA (JFLAP's default acceptance is final state).","Build P<sub>N</sub> with the extra states p₀ and p and the bottom marker X₀.","<b>Input → Multiple Run</b> on both machines with the same strings.","For P<sub>N</sub>, choose acceptance <b>by empty stack</b> in the dialog JFLAP shows before running."],
  build(el){
el.innerHTML='<div class="card"><p>First line gives start, bottom symbol and final states. Each move gives source, input, top, destination and replacement (top first). Use ε for empty. Reserve X, p and p0 for conversion.</p><textarea rows="6" maxlength="1000">q0 Z q2\nq0 0 Z q0 0Z\nq0 0 0 q0 00\nq0 1 0 q1 ε\nq1 1 0 q1 ε\nq1 ε Z q2 Z</textarea><button class="pri">Convert PDA</button><p role="status"></p></div><section></section>';
 const host=$("section",el), button=$("button",el);
 let cleanup;
 button.onclick=()=>{
 const status=$("p[role]",el);
 try{
 const [[start,Z0,...finals],...rows]=$("textarea",el).value.trim().split(/\n+/).map(l=>l.trim().split(/\s+/));
 const states=uniq([start,...finals,...rows.flatMap(r=>[r[0],r[3]])]);
 if(!finals.length||!Z0||!/^[a-zA-WY-Z0-9]$/.test(Z0)||states.length>8||states.some(q=>!q||!/^[A-Za-z0-9]{1,8}$/.test(q)||["p","p0"].includes(q))||rows.length>25||rows.some(r=>r.length!==5||!/^[a-zA-Z0-9ε]$/.test(r[1])||!/^[a-zA-WY-Z0-9]$/.test(r[2])||!/^([a-zA-WY-Z0-9]{1,4}|ε)$/.test(r[4])))throw Error("Check the header and five fields per move. Use letters or digits, up to 8 states and 25 moves.");
 const PF={start,Z0,states,finals,delta:rows.map(r=>T(...r))};
 const alpha=uniq([Z0,"X",...rows.flatMap(r=>[r[2],...r[4]])]).filter(x=>x!==EPS);
 cleanup?.();status.textContent="";cleanup=mount.call(this,host,PF,alpha)
 }catch(e){status.textContent=e.message}
 };button.click();
 function mount(el,PF,alpha){
const PN={states:["p0",...PF.states,"p"],start:"p0",Z0:"X",finals:[],delta:[T("p0",EPS,"X",PF.start,PF.Z0+"X"),...PF.delta,...[...PF.finals,"p"].flatMap(q=>alpha.map(x=>T(q,EPS,x,"p","")))]};
const graph=m=>pdaGraph(m,Object.fromEntries(m.states.map((q,i)=>[q,[i*190,i%2*55]]))),gF=graph(PF),gN=graph(PN);
    el.innerHTML=layout({
      views:[{id:"c",label:"Construction",html:`<div class="cols2"><div><h4>P<sub>F</sub>: Original PDA by final state</h4><div class="vp sm" id="fn-gf"></div></div><div><h4>P<sub>N</sub>: same language by empty stack</h4><div class="vp sm" id="fn-gn"></div></div></div>
          ${narr("fn-cap")}<div id="fn-step"></div>`},
        {id:"r",label:"Run & compare",html:`<div class="row"><span class="l">String</span><div id="fn-pick" class="row"></div><span class="grow"></span><span id="fn-v"></span></div>
          <div class="cols2"><div><h4>P<sub>F</sub> · accept in a final state after all input</h4><div class="vp sm" id="fn-gf2"></div><div class="row nw" style="align-items:flex-start;margin-top:8px"><div class="trace grow" id="fn-tf"></div><div id="fn-sf"></div></div></div>
            <div><h4>P<sub>N</sub> · accept when the stack is empty</h4><div class="vp sm" id="fn-gn2"></div><div class="row nw" style="align-items:flex-start;margin-top:8px"><div class="trace grow" id="fn-tn"></div><div id="fn-sn"></div></div></div></div>
          ${narr("fn-rcap")}<div id="fn-tstep"></div>`}],
      tabs:[{id:"s",label:"Test strings",html:`<div class="row nw"><input type="text" maxlength="850" id="fn-list" class="grow" value="0011, 01, 000111, 001, 011, 0101, ε"><button class="pri" id="fn-run">Run</button></div>
          <div id="fn-tab" style="margin-top:10px"></div><p class="small muted">Click a row to trace it. The last column tests the original PDA by empty stack.</p>`},
        {id:"x",label:"Why X₀?",html:`<p class="small">X₀ is a new bottom marker under Z₀. If P<sub>F</sub> empties its own stack <b>without</b> reaching an accepting state, P<sub>N</sub> must not accept by accident: X₀ is still there, and only the drain state p can pop it. P<sub>N</sub> enters p only from an accepting state of P<sub>F</sub>.</p><div class="callout">L(P<sub>F</sub>) = N(P<sub>N</sub>) (HMU Theorem 6.11)</div>`},
        {id:"d",label:"δ",html:`<h4>P<sub>F</sub></h4><div class="dl">${PF.delta.map(t=>`<div>${deltaStr(t)}</div>`).join("")}</div><h4>Added in P<sub>N</sub></h4><div class="dl">${PN.delta.filter(t=>!PF.delta.includes(t)).map(t=>`<div>${deltaStr(t)}</div>`).join("")}</div>`},
        {id:"j",label:"JFLAP",html:jflapHTML(this.jflap)}]});
    wire(el);
    staticGraph($("#fn-gf",el),gF); const GN=gv($("#fn-gn",el));
    const cons=[
      {hide:["p0","p"],msg:"Start from P<sub>F</sub>'s states and moves."},
{hide:["p"],e:{["p0→"+PF.start]:"new"},n:{p0:"act"},msg:"Push the original bottom symbol above X and enter the old start state."},
{n:{p:"act"},msg:"Every final state can now enter p by popping any stack symbol."},
      {e:{"p→p":"new"},n:{p:"act"},msg:"In the drain state <b>p</b> add δ<sub>N</sub>(p, ε, Y) = {(p, ε)} for every Y: pop until the stack is empty."},
      {n:{p0:"ok",p:"ok"},msg:"<span class='verdict ok'>done</span> P<sub>N</sub> empties its stack <b>exactly when</b> P<sub>F</sub> reaches an accepting state."}];
    const construction=new Player($("#fn-step",el),{frames:cons.length,speed:1600,render:i=>{ const c=cons[i]; GN.show(gN,{hide:new Set(c.hide||[]),edges:c.e||{},nodes:c.n||{},token:false}); $("#fn-cap",el).innerHTML=c.msg; }});
    const GF2=gv($("#fn-gf2",el)), GN2=gv($("#fn-gn2",el)); let tstep, list=[];
    function trace(w){
      $$("#fn-pick button",el).forEach(b=>b.classList.toggle("on",b.dataset.w===w));
      const rF=runPDA(PF,w,"F",{dedupe:true,maxStack:180}), rN=runPDA(PN,w,"N",{dedupe:true,maxStack:180}); const pF=bestPath(rF), pN=bestPath(rN); const n=Math.max(pF.length,pN.length);if([rF,rN].some(r=>r.accept<0&&(r.truncated||r.nodes.some(x=>x.st.length>=177)))){tstep?.destroy();$("#fn-v",el).textContent="Inconclusive at 600 nodes or 180 stack symbols. Previous trace retained.";return}
      $("#fn-v",el).innerHTML=`P<sub>F</sub> ${rF.accept>=0?'<span class="verdict ok">accept</span>':'<span class="verdict bad">reject</span>'} &nbsp; P<sub>N</sub> ${rN.accept>=0?'<span class="verdict ok">accept</span>':'<span class="verdict bad">reject</span>'}`;
      if(tstep) tstep.destroy();
      tstep=new Player($("#fn-tstep",el),{frames:n,speed:850,render:i=>{
        const show=(r,p,box,stk,G,g)=>{ const k=Math.min(i,p.length-1); const nd=r.nodes[p[k]];
          $(box,el).innerHTML=p.map((id,j)=>`<div class="${j===k?'cur':j>k?'fut':''}">${j?"⊢ ":"&nbsp;&nbsp;"}${esc(idStr(r.nodes[id],r.w))}${j===p.length-1?(r.accept>=0?' <b style="color:var(--ok)">✓</b>':' <b style="color:var(--bad)">✗ stuck</b>'):""}</div>`).join("");
          $(stk,el).innerHTML=stackHTML(nd.st);
          G.show(g,{nodes:{[nd.q]:k===p.length-1?(r.accept>=0?"ok":"bad"):"act"},edges:nd.t&&k===i?{[nd.t.q+"→"+nd.t.p]:"act"}:{}}); return nd; };
        const a=show(rF,pF,"#fn-tf","#fn-sf",GF2,gF), b=show(rN,pN,"#fn-tn","#fn-sn",GN2,gN);
        const t=b.t; $("#fn-rcap",el).innerHTML = i===0? `Both machines start. P<sub>N</sub> has the extra marker X₀ at the bottom.` : i>=n-1? `P<sub>F</sub> ${rF.accept>=0?"accepts":"rejects"}; P<sub>N</sub> ${rN.accept>=0?"empties its stack":"cannot empty its stack"}. Both give the <b>same answer</b>.` : t? `P<sub>N</sub> uses ${deltaStr(t)}${t.p==="p"&&t.q!=="p"?" → drain begins":""}.` : ""; }}); }
    function runAll(){ list=$("#fn-list",el).value.split(",").map(s=>s.trim()).map(s=>s===EPS||s==="eps"?"":s);
if(list.length>20||list.some(w=>!/^[A-Za-z0-9]{0,40}$/.test(w)))return toast("Use up to 20 words of at most 40 letters or digits.");const check=(m,w,mode)=>{const r=runPDA(m,w,mode,{dedupe:true,maxStack:180});return r.accept>=0?"✓":r.truncated||r.nodes.some(x=>x.st.length>=177)?"? limit":"✗"}; const rows=list.map(w=>[w||EPS,check(PF,w,"F"),check(PN,w,"N"),check(PF,w,"N")]);
      $("#fn-tab",el).innerHTML=table(["w","P<sub>F</sub> final","P<sub>N</sub> empty","P<sub>F</sub> empty"],rows,{click:true,cellCls:(r,c)=>c>0?(rows[r][c]==="✓"?"ok":"bad"):""});
      $$("#fn-tab tr[data-r]",el).forEach(tr=>tr.onclick=()=>{ switchPane(el,"v","r"); trace(list[+tr.dataset.r]); });
      $("#fn-pick",el).innerHTML=list.slice(0,7).map(w=>`<button class="chipbtn" data-w="${esc(w)}">${esc(w||EPS)}</button>`).join("");
      $$("#fn-pick button",el).forEach(b=>b.onclick=()=>trace(b.dataset.w));
      trace(list[0]); }
    $("#fn-run",el).onclick=runAll; runAll();
return ()=>{construction.destroy();tstep?.destroy()}; } }});

/* ---------- 1.V CYK ---------- */
defSim({ id:"1-5", set:1, q:"V", unit:"Unit 5", co:"CO5", tool:"JFLAP",
  short:"CYK on a CNF grammar",
  title:"CYK membership algorithm on a CNF grammar",
  question:"Run the CYK algorithm on a grammar in Chomsky Normal Form (JFLAP: CYK Parse).",
  jflap:["Enter the CNF grammar in the <b>Grammar</b> editor.","<b>Input → CYK Parse</b>, type the string and press Start.","Step through: JFLAP fills the triangle of variable sets the same way."],
  build(el){
    el.innerHTML=layout({
      toolbar:`<label class="l">w</label><input type="text" id="cy-w" value="baaba" style="width:140px"><button class="pri" id="cy-go">Run CYK</button><button class="chipbtn" data-x="baaba">baaba</button><button class="chipbtn" data-x="ababa">ababa</button><button class="chipbtn" data-x="aab">aab</button><span id="cy-err" class="err"></span>`,
      views:[{id:"v",html:`<div class="row"><span class="small muted">X<sub>ij</sub> = set of variables that derive a<sub>i</sub>…a<sub>j</sub>. Rows are substring lengths.</span><span class="grow"></span>${legend([["--act","cell being filled"],["--accent","cells used"]])}</div>
        <div class="vp mid" id="cy-tab"></div>${narr("cy-cap")}<div id="cy-step"></div>`}],
      tabs:[{id:"p",label:"Pairs checked",html:`<div id="cy-work" class="dl"></div>`},
        {id:"g",label:"Grammar",html:`<p class="small muted">CNF: every rule is A → BC or A → a.</p><textarea id="cy-g" rows="5">S -> AB | BC
A -> BA | a
B -> CC | b
C -> AB | a</textarea><div class="row" style="margin-top:8px"><button class="pri" id="cy-apply">Apply grammar</button><span class="small faint">HMU Example 7.34</span></div>`},
        {id:"r",label:"Rule",html:`<div class="math">X<sub>ii</sub> = { A | A → aᵢ }
X<sub>ij</sub> = { A | A → BC, B ∈ X<sub>ik</sub>, C ∈ X<sub>k+1,j</sub>, i ≤ k &lt; j }
w ∈ L(G)  ⇔  S ∈ X<sub>1n</sub></div><p class="small muted">Time O(n³·|G|): dynamic programming over all substrings.</p>`},
        {id:"j",label:"JFLAP",html:jflapHTML(this.jflap)}]});
    wire(el); let player;
    function go(){ let G; try{ G=parseCFG($("#cy-g",el).value); $("#cy-err",el).textContent=""; }catch(e){ $("#cy-err",el).textContent=e.message; return; }
      for(const A of G.order) for(const r of G.P[A]) if(!((r.length===1&&!G.isNT(r[0]))||(r.length===2&&G.isNT(r[0])&&G.isNT(r[1])))){ $("#cy-err",el).textContent=`Not CNF: ${A} → ${r.join("")}`; return; }
      const w=[...$("#cy-w",el).value.trim()], n=w.length; if(n>18||/[<>]/.test(w.join(""))||G.order.some(x=>!/^\w+$/.test(x))||$("#cy-g",el).value.length>900){$("#cy-err",el).textContent="Use up to 18 symbols without angle brackets, simple variable names and 900 grammar characters.";return}if(!n){ $("#cy-err",el).textContent="Enter a string"; return; }
      const X={}; const k=(i,j)=>i+","+j; const frames=[{start:true,snapshot:{}}];
      for(let len=1;len<=n;len++) for(let i=1;i+len-1<=n;i++){ const j=i+len-1; const S=new Set(), work=[];
        if(len===1){ for(const A of G.order) for(const r of G.P[A]) if(r.length===1&&r[0]===w[i-1]){ S.add(A); work.push(`${A} → ${w[i-1]}`);} }
        else for(let m=i;m<j;m++){ const L=X[k(i,m)], R=X[k(m+1,j)]; const found=[];
            for(const A of G.order) for(const r of G.P[A]) if(r.length===2 && L.has(r[0]) && R.has(r[1])){ S.add(A); found.push(`${A}→${r.join("")}`); }
            work.push({m,L:[...L],R:[...R],found,src:[k(i,m),k(m+1,j)]}); }
        X[k(i,j)]=S; frames.push({i,j,S:[...S],work,snapshot:Object.fromEntries(Object.entries(X).map(([a,b])=>[a,[...b]]))}); }
      const acc=X[k(1,n)].has(G.start); frames.push({done:true,snapshot:frames[frames.length-1].snapshot});
      if(player) player.destroy();
      player=new Player($("#cy-step",el),{frames:frames.length,speed:900,render:fi=>{ const f=frames[fi]; const src=new Set();
        if(f.work) f.work.forEach(x=>{ if(x.found&&x.found.length) x.src.forEach(s=>src.add(s)); });
        let h=`<table class="t" style="width:auto">`;
        for(let len=n;len>=1;len--){ h+=`<tr><th>len ${len}</th>`; for(let i=1;i<=n-len+1;i++){ const j=i+len-1, key=k(i,j), v=f.snapshot[key];
            const cl=(!f.done&&f.i===i&&f.j===j)?"hl": src.has(key)?"newc": (f.done&&len===n)?(acc?"ok":"bad"):"";
            h+=`<td class="${cl}" style="min-width:78px;height:50px">${v?(v.length?"{"+v.join(",")+"}":"∅"):""}<div class="faint" style="font-size:10px">X<sub>${i}${j}</sub></div></td>`; }
          for(let p=0;p<len-1;p++) h+=`<td style="border:none;background:transparent"></td>`; h+=`</tr>`; }
        h+=`<tr><th></th>${w.map((c,ii)=>`<th style="font-size:15px;font-family:var(--mono)">${c}<div style="font-size:10px">a<sub>${ii+1}</sub></div></th>`).join("")}</tr></table>`;
        $("#cy-tab",el).innerHTML=h;
        if(f.start){ $("#cy-cap",el).innerHTML=`Fill the triangle bottom-up: first single letters, then substrings of length 2, 3, … up to the whole string (length ${n}).`; $("#cy-work",el).innerHTML=""; return; }
        if(f.done){ $("#cy-cap",el).innerHTML= acc? `${G.start} ∈ X<sub>1${n}</sub> <span class="verdict ok">w = ${w.join("")} ∈ L(G)</span>` : `${G.start} ∉ X<sub>1${n}</sub> <span class="verdict bad">w = ${w.join("")} ∉ L(G)</span>`; $("#cy-work",el).innerHTML=""; return; }
        $("#cy-cap",el).innerHTML= f.i===f.j? `Bottom row: X<sub>${f.i}${f.j}</sub> = variables with a rule A → '${w[f.i-1]}' = <b>{${f.S.join(", ")}}</b>` : `X<sub>${f.i}${f.j}</sub>: try every split k, pairing X<sub>${f.i}k</sub> with X<sub>k+1,${f.j}</sub> → <b>${f.S.length?"{"+f.S.join(", ")+"}":"∅"}</b>`;
        $("#cy-work",el).innerHTML= f.i===f.j? (f.work.map(x=>`<div>${esc(x)}</div>`).join("")||"<div class='dimmed'>no rule</div>") :
          f.work.map(x=>`<div class="${x.found.length?'hl':''}">k=${x.m}: {${x.L.join(",")}}·{${x.R.join(",")}} ⇒ ${x.found.length? x.found.join(", ") : "no rule"}</div>`).join(""); }});
    }
    $("#cy-go",el).onclick=go; $("#cy-apply",el).onclick=()=>{ go(); switchPane(el,"t","p"); };
    $("#cy-w",el).onkeydown=e=>{ if(e.key==="Enter") go(); };
    $$("[data-x]",el).forEach(b=>b.onclick=()=>{ $("#cy-w",el).value=b.dataset.x; go(); }); go();
  }});

/* ============================== SET 2 ============================== */



function s1_cfg(el){
 el.innerHTML='<div class="card"><h3>Find two leftmost derivations</h3><p>One rule per line. Use spaces between tokens for multi-letter names, ε for empty. Leave the word blank to search for a witness.</p><textarea rows="4" maxlength="1200"></textarea><div class="row"><input type="text" placeholder="Word (optional)" maxlength="60"><button class="pri">Check grammar</button></div><div class="row"></div><p role="status"></p><section></section><article class="cols2"></article></div>';
 const box=$("textarea",el), w=$("input",el), status=$("p[role]",el), out=$("article",el);
 let player;
 function run(){
  player?.destroy();out.innerHTML=$("section",el).innerHTML="";
  try{
   const spaced=box.value.split(/\n|\|/).some(x=>/\s/.test(x.split(/->|→/).pop().trim()));
   const g=parseCFG(box.value,{spaced}),target=w.value.trim().replace(/^ε$/,"").replace(/\s/g,""), seen=new Map(), queue=[{a:[g.start],path:[]}];
   let hits=[], limit=false, checks=0;
   outer:for(let k=0;k<queue.length;k++){
    const {a,path}=queue[k],i=a.findIndex(g.isNT);
    if(i<0){
     const key=a.join("");
     if(w.value.trim()&&target!==key)continue;
     if(seen.has(key)){hits=[seen.get(key),path];status.textContent="Ambiguous. Two trees produce "+(key||EPS)+".";break}
     seen.set(key,path);continue
    }
    if(path.length>=28||a.length>60){limit=true;continue}
    if(w.value.trim()&&!target.startsWith(a.slice(0,i).join("")))continue;
    for(const r of new Set(g.P[a[i]].map(x=>JSON.stringify(x)))){
     if(++checks>45000||queue.length>=18000){limit=true;break outer}
     const rhs=JSON.parse(r),next=[...a.slice(0,i),...rhs,...a.slice(i+1)];
     if(w.value.trim()&&next.filter(x=>!g.isNT(x)).join("").length>target.length)continue;
     queue.push({a:next,path:[...path,{rhs,next}]})
    }
   }
   if(!hits.length){
    status.textContent=(seen.size?"Found "+seen.size+" distinct word(s). ":"No completed parse. ")+"No ambiguity witnessed. "+(limit?"Search limit reached (28 steps, 60 symbols, 18,000 forms or 45,000 attempts). ":"")+"A missing witness does not prove unambiguity.";
    if(!seen.size)return;hits=[seen.values().next().value];
   }
   player=new Player($("section",el),{frames:1+Math.max(...hits.map(x=>x.length)),render:n=>{
    out.innerHTML=hits.map((p,j)=>{
     const tree={label:g.start},todo=[tree];
     for(const {rhs} of p.slice(0,n)){
      const node=todo.shift();
      node.children=(rhs.length?rhs:[EPS]).map(label=>({label,term:!g.isNT(label)}));
      todo.unshift(...node.children.filter(x=>!x.term))
     }
     return '<div style="min-width:0"><h4>Tree '+(j+1)+'</h4><div class="math">'+esc([g.start,...p.slice(0,n).map(x=>x.next.join(" ")||EPS)].join(" ⇒ "))+'</div><div class="tree" style="overflow:auto">'+renderTree(tree)+'</div></div>'
    }).join("")
   }});
  }catch(e){status.textContent="Check the production syntax. "+e.message}
 }
 $("button",el).onclick=run;
 for(const [name,rules,word] of [["Nested if","S -> iEtS | iEtSeS | a\nE -> b","ibtibtaea"],["Nearest else","S -> M | U\nM -> iEtMeM | a\nU -> iEtS | iEtMeU\nE -> b","ibtibtaea"],["Expressions","E -> E + E | E * E | id","id+id*id"]]){
  const b=document.createElement("button");b.className="chipbtn";b.textContent=name;b.onclick=()=>{box.value=rules;w.value=word;run()};$$(".row",el)[1].append(b)
 }
 $(".chipbtn",el).click()
}

;[
 [
  "Read a character|Start at S. The letter c begins an identifier.|c → ID",
  "Follow the loop|Letters and digits keep the scanner inside ID. Keep the longest valid prefix.|count1",
  "Stop at a boundary|A space ends the name. Restart at S for the next token.|count1 ≥ 10",
  "Assign token types|Look up complete names in the keyword list. This keeps if2 distinct from if.|if → keyword · if2 → identifier"
 ],
 [
  "Label each path|A transition consumes its label. Consecutive edges concatenate.|A → a → B → b → C",
  "Include loops|A loop can repeat zero or more times. Use a star to capture every choice.|a x* b",
  "Remove the middle state|Replace every path through B with its combined label. Preserve direct paths using union.|A → (c + ax*b) → C",
  "Combine final states|Each accepting destination contributes a language. Take their union to keep every successful path.|L₁ ∪ L₂"
 ],
 [
  "Read a nested condition|Let i mean if, b a condition and t then. The token e introduces else.|i b t i b t a e a",
  "Attach to the inner if|Expand the outer statement without an else. The inner statement consumes the else.|if b then (if b then a else a)",
  "Attach to the outer if|Use the longer rule first. Two trees for identical text prove ambiguity.|if b then (if b then a) else a",
  "Force the nearest match|Require a matched then-branch before else. Compare the same word under the nearest-else preset.|S → M or U"
 ],
 [
  "Observe acceptance|The original machine must finish reading in a final state. Its stack may still hold symbols.|(q₂, ε, Z)",
  "Protect the bottom|Place X below the original stack. An early pop of Z now leaves X behind.|Z X",
  "Enter the drain|Only a final state can move to p. An ε transition pops one symbol without reading input.|(q₂, ε, ZX) ⊢ (p, ε, X)",
  "Empty the stack|Keep popping in p. Unread input still prevents acceptance.|(p, ε, X) ⊢ (p, ε, ε)"
 ],
 [
  "Check the rules|Use one terminal or two variables on each right side. The first variable starts the grammar.|S → AB · A → a · B → b",
  "Fill single letters|Write every variable producing each letter. These sets form the bottom row.|a → {A}    b → {B}",
  "Join adjacent spans|Try every split of the substring. Pair a variable on the left with one on the right.|{A} × {B} → AB",
  "Inspect the top cell|The rule S → AB adds S to the full span. This proves membership.|ab ∈ L(S)"
 ]
].forEach((rows,i)=>{SIMS.find(x=>x.id==="1-"+(i+1)).learn=rows.map(row=>{const [title,copy,example]=row.split("|");return {title,html:"<p>"+copy+"</p><div class='math'>"+example+"</div>"}})});

