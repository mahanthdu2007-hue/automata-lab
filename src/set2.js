defSim({ id:"2-1", set:2, q:"I", unit:"Unit 1", co:"CO1", tool:"JFLAP",
  short:"NFA → DFA (3rd from end = a)",
  title:"NFA → DFA by subset construction",
  question:"NFA→DFA (subset construction) for strings over {a,b} whose 3rd symbol from the end is ‘a’. The NFA's 4 states grow to 8 in the DFA.",
  jflap:["Draw the 4-state NFA (q₀ loops on a,b; q₀ –a→ q₁ –a,b→ q₂ –a,b→ q₃, q₃ final).","<b>Convert → Convert to DFA</b>.","Use <b>Expand Group on Terminal</b> on each state (or <b>Complete</b>) to watch the 8 subsets appear.","<b>Done?</b> then <b>Input → Multiple Run</b> to test both machines on the same strings."],
  build(el){
    const sample="start q0\nfinal q3\nq0 a q0\nq0 b q0\nq0 a q1\nq1 a q2\nq1 b q2\nq2 a q3\nq2 b q3";
    el.innerHTML='<div class="card"><label>Enter an NFA · from symbol to, one transition per line. Use eps for ε.</label><textarea rows="5"></textarea><button class="pri">Convert</button> <button class="chipbtn">Third from end</button> <button class="chipbtn">Ends in b</button><span class="err"></span></div><div class="result"></div>';
    const input=$("textarea",el),host=$(".result",el),buttons=$$("button",el);
    function run(){
      try{
        const trans=[],states=new Set(); let start,finals=[];
        for(const line of input.value.trim().split("\n")){
          if(!line.trim())continue;
          const p=line.trim().split(/\s+/);
          if(p.some(x=>!/^[-\wε]+$/.test(x)||x in Object.prototype))throw Error("Use simple state names and symbols.");
          if(p[0]==="start"&&p.length===2)start=p[1];
          else if(p[0]==="final") finals=p.slice(1);
          else if(p.length===3&&(p[1].length===1||p[1]==="eps")){
            if(p[1]==="eps")p[1]=EPS;
            trans.push(p); states.add(p[0]);states.add(p[2]);
          }else throw Error("Check this line · "+line);
        }
        states.add(start); finals.forEach(x=>states.add(x));
        const alpha=uniq(trans.map(t=>t[1]).filter(x=>x!==EPS));
        if(!start||!alpha.length||states.size>6||alpha.length>5||trans.length>60)throw Error("Enter a start state and a consuming transition. Max 6 states, 5 symbols and 60 moves.");
        Players.all.slice().forEach(p=>{if(host.contains(p.host))p.destroy()});
        const list=[start,...[...states].filter(x=>x!==start)];
        subsetPage(host,{nfa:{start,finals,trans,states:list},pos:Object.fromEntries(list.map((x,i)=>[x,[190*(i%4),170*Math.floor(i/4)]])),alpha,useEps:trans.some(t=>t[1]===EPS),word:input.value===sample?"babba":alpha.join(""),nfaTitle:"Your machine"},this.jflap);
        $(".err",el).textContent="";
      }catch(e){$(".err",el).textContent=e.message}
    }
    buttons[0].onclick=run.bind(this);
    buttons[1].onclick=()=>{input.value=sample;buttons[0].click()};
    buttons[2].onclick=()=>{input.value="start A\nfinal C\nA eps B\nB a B\nB b B\nB b C";buttons[0].click()};
    buttons[1].click();
  }});

/* ---------- 2.II Decision properties ---------- */
defSim({ id:"2-2", set:2, q:"II", unit:"Unit 2", co:"CO2", tag:"SL", tool:"Python",
  short:"Decision properties of a DFA",
  title:"Decision properties checker for a DFA",
  question:"Given a DFA, test whether its language is empty or finite, and whether a given string belongs to it.",
  build(el){
    const PRE={
      inf:`# strings containing "ab"\nstart q0\nfinal q2\nq0 a q1\nq0 b q0\nq1 a q1\nq1 b q2\nq2 a q2\nq2 b q2`,
      fin:`# L = {a, b, ab}\nstart q0\nfinal q1 q2 q3\nq0 a q1\nq0 b q3\nq1 b q2\nq1 a q4\nq2 a q4\nq2 b q4\nq3 a q4\nq3 b q4\nq4 a q4\nq4 b q4`,
      emp:`# accepting state unreachable\nstart q0\nfinal q2\nq0 a q1\nq0 b q0\nq1 a q0\nq1 b q1\nq2 a q2\nq2 b q1`};
    el.innerHTML=layout({
      toolbar:`<label class="l">DFA</label><div class="seg" id="dp-pre"><button data-p="inf" class="on">infinite</button><button data-p="fin">finite</button><button data-p="emp">empty</button></div>
        <label class="l" style="margin-left:8px">w</label><input type="text" id="dp-w" value="bab" style="width:120px"><button class="pri" id="dp-go">Check</button><span id="dp-err" class="err"></span>`,
      views:[{id:"v",html:`<div class="row"><div class="phases" id="dp-ph"><span>1 · Empty?</span><span>2 · Finite?</span><span>3 · w ∈ L?</span></div><span class="grow"></span><span class="chip" id="dp-info"></span></div>
        <div class="vp tall" id="dp-g"></div><div id="dp-tape"></div>${narr("dp-cap")}<div id="dp-step"></div>`}],
      tabs:[{id:"r",label:"Results",html:`<div id="dp-res"></div>${legend([["--set","reached / useful"],["--path","cycle"],["--ok","accept"],["--bad","useless / reject"]])}`},
        {id:"d",label:"Edit DFA",html:`<p class="small muted">One transition per line: <span class="mono">state symbol state</span>. Lines <span class="mono">start q</span> and <span class="mono">final q …</span>.</p><textarea id="dp-def" rows="12"></textarea><button class="pri" id="dp-apply" style="margin-top:8px">Apply</button>`},
        {id:"a",label:"Algorithms",html:`<p class="small"><b>Emptiness:</b> L = ∅ iff no accepting state is reachable from the start state (graph search).</p><p class="small"><b>Finiteness:</b> drop states that are unreachable or cannot reach an accepting state. L is infinite iff what remains has a cycle (it can be pumped).</p><p class="small"><b>Membership:</b> run the DFA on w, one transition per symbol: O(|w|).</p><div class="callout small">HMU §4.3: these questions are all decidable for regular languages.</div>`}]});
    wire(el); const G=gv($("#dp-g",el)); let player;
    function parse(txt){ const d={}, states=[]; let start=null, finals=[]; const add=s=>{ if(!states.includes(s)) states.push(s); };
      for(let l of txt.split("\n")){ l=l.trim(); if(!l||l.startsWith("#")) continue; const p=l.split(/\s+/);
        if(p.some(x=>x in Object.prototype||!/^[-\w]+$/.test(x))||txt.length>3000||states.length>40)throw Error("Use simple names and at most 40 states.");
        if(p[0]==="start"&&p.length===2){ start=p[1]; add(start); } else if(p[0]==="final"){ finals=p.slice(1); finals.forEach(add); }
        else if(p.length===3){ if(p[1].length!==1||d[p[0]]?.[p[1]])throw Error("Use one unique transition per state and symbol."); add(p[0]); add(p[2]); (d[p[0]]=d[p[0]]||{})[p[1]]=p[2]; } else throw new Error("bad line: "+l); }
      if(!start) throw new Error("missing 'start'"); const alpha=uniq(Object.values(d).flatMap(o=>Object.keys(o))).sort();
      return {states,start,finals:new Set(finals),d,alpha}; }
    function go(){ let D; try{ D=parse($("#dp-def",el).value); if(!/^[-\w]{0,100}$/.test($("#dp-w",el).value))throw Error("Use up to 100 letters, digits, underscores or hyphens."); $("#dp-err",el).textContent=""; }catch(e){ $("#dp-err",el).textContent=e.message; return; }
      const pos=layoutLayers(D.states, D.states.flatMap(s=>Object.values(D.d[s]||{}).map(t=>({from:s,to:t}))), D.start, {dx:180,dy:110});
      const g={nodes:D.states.map(s=>({id:s,label:subq(s),x:pos[s].x,y:pos[s].y,start:s===D.start,final:D.finals.has(s)})),edges:[]};
      D.states.forEach(s=>Object.entries(D.d[s]||{}).forEach(([a,t])=>g.edges.push({from:s,to:t,label:a})));
      const fr=[]; const reach=new Set([D.start]), q=[D.start];
      fr.push({ph:0,nodes:{[D.start]:"act"},msg:"<b>Emptiness test.</b> Breadth-first search from the start state."});
      while(q.length){ const u=q.shift(); for(const [a,v] of Object.entries(D.d[u]||{})) if(!reach.has(v)){ reach.add(v); q.push(v);
          const n={}; reach.forEach(s=>n[s]="set"); n[v]="act"; fr.push({ph:0,nodes:n,edges:{[u+"→"+v]:"act"},msg:`Reach ${subq(v)} from ${subq(u)} on '${a}'.${D.finals.has(v)?" It is <b>accepting</b>.":""}`}); } }
      const empty=![...reach].some(s=>D.finals.has(s));
      { const n={}; reach.forEach(s=>n[s]="set"); D.states.forEach(s=>{ if(!reach.has(s)) n[s]="dim"; }); [...reach].filter(s=>D.finals.has(s)).forEach(s=>n[s]="ok");
        fr.push({ph:0,nodes:n,msg: empty? `No accepting state is reachable → <span class="verdict bad">L(A) = ∅</span>` : `An accepting state is reachable → <span class="verdict ok">L(A) ≠ ∅</span>`}); }
      const rev={}; D.states.forEach(s=>rev[s]=[]); D.states.forEach(s=>Object.values(D.d[s]||{}).forEach(t=>rev[t].push(s)));
      const co=new Set([...D.finals]); const q2=[...D.finals]; while(q2.length){ const u=q2.shift(); for(const v of rev[u]) if(!co.has(v)){ co.add(v); q2.push(v);} }
      const useful=D.states.filter(s=>reach.has(s)&&co.has(s));
      { const n={}; D.states.forEach(s=>n[s]=useful.includes(s)?"set":"bad"); fr.push({ph:1,nodes:n,msg:`<b>Finiteness test.</b> Keep only <b>useful</b> states (reachable and can reach an accepting state): ${useful.length?"{"+useful.map(subq).join(", ")+"}":"none"}. Useless states are red.`}); }
      const color={}; let cyc=null; const stack=[];
      function dfs(u){ color[u]=1; stack.push(u); for(const v of Object.values(D.d[u]||{})){ if(!useful.includes(v)) continue;
          if(color[v]===1){ cyc=stack.slice(stack.indexOf(v)); cyc.push(v); return true; } if(!color[v] && dfs(v)) return true; } color[u]=2; stack.pop(); return false; }
      if(useful.includes(D.start)) dfs(D.start);
      const finite=!cyc; let lang=[];
      if(cyc){ const n={}; D.states.forEach(s=>n[s]=useful.includes(s)?"set":"dim"); cyc.forEach(s=>n[s]="path"); const e={}; for(let k=0;k+1<cyc.length;k++) e[cyc[k]+"→"+cyc[k+1]]="path";
        fr.push({ph:1,nodes:n,edges:e,msg:`Cycle among useful states: ${cyc.map(subq).join(" → ")}. Go round it any number of times and still accept → <span class="verdict mid">L(A) is INFINITE</span>`}); }
      else { const out=[]; (function en(s,w,d){ if(d>D.states.length+1||out.length>40) return; if(D.finals.has(s)) out.push(w||EPS); for(const [a,t] of Object.entries(D.d[s]||{})) if(useful.includes(t)) en(t,w+a,d+1); })(D.start,"",0);
        lang=out; const n={}; D.states.forEach(s=>n[s]=useful.includes(s)?"set":"dim");
        fr.push({ph:1,nodes:n,msg:`No cycle among useful states → <span class="verdict ok">L(A) is FINITE</span>${lang.length?` = {${lang.join(", ")}}`:" (it is empty)"}`}); }
      const w=[...$("#dp-w",el).value.trim()]; let s=D.start; fr.push({ph:2,nodes:{[s]:"act"},k:0,msg:`<b>Membership test.</b> Run the DFA on w = ${w.join("")||EPS}.`});
      let dead=false; for(let k=0;k<w.length;k++){ const t=(D.d[s]||{})[w[k]]; if(t==null){ dead=true; fr.push({ph:2,nodes:{[s]:"bad"},k:k+1,msg:`δ(${subq(s)}, ${w[k]}) is undefined → <span class="verdict bad">w ∉ L(A)</span>`}); break; }
        fr.push({ph:2,nodes:{[t]:"act"},edges:{[s+"→"+t]:"act"},k:k+1,msg:`δ(${subq(s)}, <b>${w[k]}</b>) = ${subq(t)}`}); s=t; }
      const mem=!dead&&D.finals.has(s); if(!dead) fr.push({ph:2,nodes:{[s]:mem?"ok":"bad"},k:w.length,end:true,msg:`Input finished in ${subq(s)} → ${mem?'<span class="verdict ok">w ∈ L(A)</span>':'<span class="verdict bad">w ∉ L(A)</span>'}`});
      $("#dp-res",el).innerHTML=table(["question","answer"],[["Is L(A) empty?",empty?"YES, L = ∅":"NO"],["Is L(A) finite?",finite?`YES${lang.length?" ("+lang.length+" strings)":""}`:"NO, infinite"],[`Is "${w.join("")||EPS}" ∈ L(A)?`,mem?"YES":"NO"]],{leftCols:1,cellCls:(r,c)=>c===1?((r===0&&empty)||(r===1&&finite)||(r===2&&mem)?"ok":"bad"):""})
        +(lang.length&&finite?`<p class="small" style="margin-top:10px">L(A) = {${lang.join(", ")}}</p>`:"");
      $("#dp-info",el).textContent=`${D.states.length} states · Σ = {${D.alpha.join(", ")}}`;
      if(player) player.destroy();
      player=new Player($("#dp-step",el),{frames:fr.length,speed:900,render:i=>{ const f=fr[i]; G.show(g,{nodes:f.nodes,edges:f.edges||{}}); $("#dp-cap",el).innerHTML=f.msg;
        $$("#dp-ph span",el).forEach((sp,k)=>sp.className=k===f.ph?"on":k<f.ph?"done":"");
        $("#dp-tape",el).innerHTML= f.ph===2 && w.length? tapeHTML(w,{cls:k=>k<f.k-1?"done":k===f.k-1?"cur head":""}) : ""; }}); }
    $$("[data-p]",el).forEach(b=>b.onclick=()=>{ $$("[data-p]",el).forEach(x=>x.classList.toggle("on",x===b)); $("#dp-def",el).value=PRE[b.dataset.p]; go(); });
    $("#dp-go",el).onclick=go; $("#dp-apply",el).onclick=go; $("#dp-w",el).onkeydown=e=>{ if(e.key==="Enter") go(); };
    $("#dp-def",el).value=PRE.inf; go();
  }});

defSim({id:"2-3",set:2,q:"III",unit:"Unit 3",co:"CO3",tool:"JFLAP",short:"CFG ambiguity",title:"Can one word have two parse trees?",question:"Find distinct leftmost derivations and compare a grammar with its precedence-based rewrite.",
  jflap:["Enter each production separately in Grammar.","Choose Brute Force Parse and compare derivations."],
  build(el){
    el.innerHTML='<div class="card"><label>Grammar · first rule starts the derivation</label><textarea rows="4"></textarea><p class="small">Separate tokens with spaces, or use compact single symbols. Use ε for empty. Leave the word blank to search for any witness.</p><div class="toolbar"><input type="text" aria-label="Word" placeholder="Any word"><button class="pri">Check ambiguity</button><button class="chipbtn">Expressions</button><button class="chipbtn">With precedence</button><button class="chipbtn">Recursive</button></div><div role="status" class="callout"></div><div class="trees"></div><div class="steps"></div></div>';
    const grammar=$("textarea",el),word=$("input",el),status=$("[role=status]",el),trees=$(".trees",el),b=$$("button",el);
    let player;
    function run(){
      player?.destroy(); trees.innerHTML=$(".steps",el).innerHTML="";
      try{
        if(!grammar.value.trim()||grammar.value.length>1500||word.value.length>100)throw Error("Enter up to 1500 grammar characters and 100 word characters.");
        const rules=new Map();
        for(const line of grammar.value.trim().split("\n")){
          if(!line.trim())continue;
          const pair=line.split(/->|→/),A=pair[0].trim();
          if(pair.length!==2||!A||/\s|\||ε/.test(A))throw Error("Expected a rule like S → a S | ε");
          if(!rules.has(A))rules.set(A,new Map());
          for(let alt of pair[1].split("|")){
            alt=alt.trim();
            const rhs=!alt||alt===EPS||alt==="eps"?[]:/\s/.test(alt)?alt.split(/\s+/):alt.match(/id|./gu);
            rules.get(A).set(JSON.stringify(rhs),rhs);
          }
        }
        const target=word.value.replace(/\s/g,""),start=rules.keys().next().value;
        const queue=[{form:[start],path:[]}],seen=new Map(),found=new Map();
        let pair=[],limit=false,budget=40000;
        search:for(let i=0;i<queue.length;i++){
          const {form,path}=queue[i],j=form.findIndex(x=>rules.has(x));
          if(j<0){
            const w=form.join("");
            if(target&&target!==w)continue;
            if(found.has(w)){pair=[found.get(w),path];break}
            found.set(w,path); continue;
          }
          if(path.length>=30){limit=true;continue}
          for(const rhs of rules.get(form[j]).values()){
            if(--budget<0||queue.length>=12000){limit=true;break search}
            const f=[...form.slice(0,j),...rhs,...form.slice(j+1)];
            if(f.length>60){limit=true;continue}
            if(target){
              const first=f.findIndex(x=>rules.has(x));
              if(!target.startsWith(f.slice(0,first<0?f.length:first).join(""))||f.filter(x=>!rules.has(x)).join("").length>target.length)continue;
            }
            const key=JSON.stringify(f),n=seen.get(key)||0;
            if(n>=2)continue;
            seen.set(key,n+1);queue.push({form:f,path:[...path,rhs]});
          }
        }
        const w=pair.length?[...pair[0]].reduce((f,r)=>{const i=f.findIndex(x=>rules.has(x));return [...f.slice(0,i),...r,...f.slice(i+1)]},[start]).join(""):found.keys().next().value;
        status.textContent=pair.length?"Ambiguous · two distinct derivations of "+(w||EPS):"No ambiguity witnessed. "+(w!==undefined?"One derivation shown. ":"No matching word found. ")+(limit?"Search limit reached (30 steps, 60 symbols, 12,000 forms, 40,000 expansions). ":"")+"This does not prove the grammar unambiguous.";
        if(!pair.length&&w!==undefined)pair=[found.get(w)];
        if(!pair.length)return;
        player=new Player($(".steps",el),{frames:1+Math.max(...pair.map(p=>p.length)),speed:900,render:i=>{
          trees.className="trees cols2";
          trees.innerHTML=pair.map((path,k)=>{
            const root={label:start};let front=[root],rule=start;
            for(const rhs of path.slice(0,i)){
              const j=front.findIndex(x=>rules.has(x.label)),node=front[j];
              rule=node.label+" → "+(rhs.join(" ")||EPS);
              node.children=(rhs.length?rhs:[EPS]).map(label=>({label,term:!rules.has(label)}));
              front.splice(j,1,...(rhs.length?node.children:[]));
            }
            return '<div><h4>Tree '+(k+1)+' · '+esc(rule)+'</h4><div class="vp mid"><div class="tree">'+renderTree(root)+'</div></div><p class="mono">'+esc(front.map(n=>n.label).join(" ")||EPS)+'</p></div>';
          }).join("");
        }});
      }catch(e){status.textContent=e.message}
    }
    b[0].onclick=run;
    ["E -> E + E | E * E | ( E ) | id","E -> E + T | T\nT -> T * F | F\nF -> ( E ) | id","S -> SS | a"].forEach((g,i)=>b[i+1].onclick=()=>{grammar.value=g;word.value=i===2?"aaa":"id+id*id";run()});
    b[1].click();
  }});

/* ---------- 2.IV Turing machine for a^n b^n c^n ---------- */
defSim({ id:"2-4", set:2, q:"IV", unit:"Unit 4", co:"CO4", tool:"JFLAP",
  short:"Turing machine for aⁿbⁿcⁿ",
  title:"Turing machine for aⁿbⁿcⁿ",
  question:"A Turing machine for aⁿbⁿcⁿ, a language no PDA can recognise (JFLAP TM).",
  jflap:["<b>Turing Machine</b> → draw q₀…q₅ with the transitions in the δ table (JFLAP writes a;X,R).","Mark q₅ as final.","<b>Input → Step</b> with aabbcc to watch the head move, or <b>Multiple Run</b> to test several strings."],
  build(el){
    let D={q0:{a:["q1","X","R"],Y:["q4","Y","R"]}, q1:{a:["q1","a","R"],Y:["q1","Y","R"],b:["q2","Y","R"]}, q2:{b:["q2","b","R"],Z:["q2","Z","R"],c:["q3","Z","L"]},
      q3:{a:["q3","a","L"],b:["q3","b","L"],Y:["q3","Y","L"],Z:["q3","Z","L"],X:["q0","X","R"]}, q4:{Y:["q4","Y","R"],Z:["q4","Z","R"],B:["q5","B","R"]}, q5:{}};
    const Q=["q0","q1","q2","q3","q4","q5"], Gm=["a","b","c","X","Y","Z","B"];
    const pos={q0:[0,0],q1:[240,0],q2:[480,0],q3:[240,200],q4:[0,200],q5:[0,380]}; const arrow={R:"→",L:"←"};
    const g={nodes:Q.map(q=>({id:q,label:subq(q),x:pos[q][0],y:pos[q][1],start:q==="q0",final:q==="q5"})),edges:[],multiline:true};
    Q.forEach(q=>Object.entries(D[q]).forEach(([x,[p,y,d]])=>g.edges.push({from:q,to:p,label:`${x}/${y} ${arrow[d]}`,loop:q==="q3"?"bottom":q==="q4"?"left":"top",curve:(q==="q3"&&p==="q0")?-22:undefined})));
    let purpose={q0:"mark an a as X (or start the final check)",q1:"skip right to the first unmarked b",q2:"skip right to the first unmarked c",q3:"walk back left to the last X",q4:"check only Y and Z remain",q5:"accept"};
    el.innerHTML=layout({
      toolbar:`<label class="l">w</label><input type="text" id="tm-w" value="aabbcc" style="width:150px"><button class="pri" id="tm-go">Run</button><button class="chipbtn" data-x="abc">abc</button><button class="chipbtn" data-x="aabbc">aabbc</button><button class="chipbtn" data-x="aaabbbccc">a³b³c³</button><button class="chipbtn" data-x="abcabc">abcabc</button>`,
      views:[{id:"v",html:`<div><h4>Tape</h4><div id="tm-tape"></div><div class="row"><span class="small faint">ID</span><span class="idbox" id="tm-id"></span><span class="grow"></span><span class="chip" id="tm-cnt"></span></div></div>
        <div class="vp tall" id="tm-g"></div>${narr("tm-cap")}<div id="tm-step"></div>`}],
      tabs:[{id:"edit",label:"Edit TM",html:'<p>From, read, to, write, direction. Use q0–q5, start q0, accept q5. B is blank.</p><textarea rows="9" id="tm-def"></textarea><button id="tm-reset">Restore rules</button><p class="err" id="tm-error"></p>'},{id:"d",label:"δ table",html:`<div id="tm-t" style="overflow-x:auto"></div><p class="small muted">δ(q, X) = (p, Y, D): in state q reading X, write Y, move D, go to p.</p>`},
        {id:"m",label:"Moves ⊢",html:`<div class="trace" id="tm-tr" style="max-height:none"></div>`},
        {id:"i",label:"Idea",html:`<p class="small">Each pass crosses off one <b>a</b> (→X), one <b>b</b> (→Y) and one <b>c</b> (→Z), then walks back. When no a is left, q₄ checks that only Y's and Z's remain.</p><div class="callout small">A PDA cannot do this: its single stack can match a's with b's, but the count is gone before the c's arrive (see 3.V). The TM's tape can be read again and again.</div><div class="math">M = (Q, Σ, Γ, δ, q₀, B, F)
Q = {q₀,…,q₅}  Σ = {a,b,c}
Γ = {a,b,c,X,Y,Z,B}  F = {q₅}</div>`},
        {id:"j",label:"JFLAP",html:jflapHTML(this.jflap)}]});
    wire(el); const G=gv($("#tm-g",el)); let player;
    const tab=(q,x)=>table(["δ",...Gm],Q.map(s=>[(s==="q0"?"→":"")+(s==="q5"?"*":"")+subq(s),...Gm.map(y=>{ const t=D[s][y]; return t?`${subq(t[0])},${t[1]},${t[2]}`:"–"; })]),{cellCls:(r,c)=>Q[r]===q&&Gm[c-1]===x?"hl":(c>0&&!D[Q[r]][Gm[c-1]]?"dim":"")});
    const original=purpose,editor=$("#tm-def",el),initial=Q.flatMap(q=>Object.entries(D[q]).map(([x,t])=>[q,x,...t].join(" "))).join("\n");
    editor.value=initial;
    $("#tm-reset",el).onclick=()=>{editor.value=initial;go()};
    function go(){ const w=[...$("#tm-w",el).value.trim()];
      const err=$("#tm-error",el),next=Object.fromEntries(Q.map(q=>[q,{}]));
      err.textContent="";
      if(w.length>60||w.some(c=>!"abc".includes(c)))return toast("Enter at most 60 letters from a, b, c.");
      for(const line of editor.value.trim().split("\n")){
        const [q,x,p,y,d,...extra]=line.trim().split(/\s+/);
        if(extra.length||!Q.includes(q)||q==="q5"||!Q.includes(p)||!Gm.includes(x)||!Gm.includes(y)||!["L","R"].includes(d)||next[q][x]){
          err.textContent="Invalid or duplicate rule · "+line;return toast("Check Edit TM");
        }
        next[q][x]=[p,y,d];
      }
      D=next;purpose=editor.value===initial?original:Object.fromEntries(Q.map(q=>[q,"custom program"]));
      g.edges=Q.flatMap(q=>Object.entries(D[q]).map(([x,[p,y,d]])=>({from:q,to:p,label:x+"/"+y+" "+arrow[d]})));
       let tape=w.length?[...w]:["B"]; let h=0, q="q0"; const fr=[];
      const idOf=(tape,h,q)=>{ let t=[...tape]; while(t.length>h+1&&t[t.length-1]==="B") t.pop(); return t.slice(0,h).join("")+" "+subq(q)+" "+t.slice(h).join(""); };
      fr.push({tape:[...tape],h,q,msg:`Start in q₀ on the leftmost symbol. q₀: ${purpose.q0}.`});
      let steps=0;
      while(steps++<1000){ const x=tape[h]??"B"; const t=D[q][x]; if(!t) break;
        const [p,y,d]=t; tape[h]=y; h+=d==="R"?1:-1; if(h<0){ tape.unshift("B"); h=0; } if(h>=tape.length) tape.push("B");
        fr.push({tape:[...tape],h,q:p,from:q,cell:[q,x],msg:`δ(${subq(q)}, <b>${x}</b>) = (${subq(p)}, ${y}, ${d}): write <b>${y}</b>, move ${d==="R"?"right":"left"}. <span class="faint">${subq(p)}: ${purpose[p]}.</span>`}); q=p; if(q==="q5") break; }
      const acc=q==="q5"; const last=fr[fr.length-1]; last.end=true; last.acc=acc;
      if(!acc&&steps>1000){last.end=false;last.msg+=" 1,000 moves reached · inconclusive."}else last.msg+= acc? ` <span class="verdict ok">halts in q₅: accepted</span>` : ` <span class="verdict bad">no move for (${subq(q)}, ${tape[h]??"B"}): halts and rejects</span>`;
      const ids=fr.map(f=>idOf(f.tape,f.h,f.q));
      $("#tm-tr",el).innerHTML=ids.map((s,k)=>`<div data-k="${k}">${k?"⊢ ":"&nbsp;&nbsp;"}${esc(s)}</div>`).join("");
      if(player) player.destroy();
      player=new Player($("#tm-step",el),{frames:fr.length,speed:420,render:i=>{ const f=fr[i];
        G.show(g,{nodes:{[f.q]:f.end?(f.acc?"ok":"bad"):"act"},edges:f.from?{[f.from+"→"+f.q]:"act"}:{}});
        $("#tm-cap",el).innerHTML=f.msg; $("#tm-cnt",el).textContent=`move ${i} of ${fr.length-1}`;
        $("#tm-tape",el).innerHTML=tapeHTML([...f.tape,"B"],{big:true,cls:k=>{ const c=(f.tape[k]??"B"); return (k===f.h?"cur head ":"")+(c==="X"?"x":c==="Y"?"y":c==="Z"?"z":c==="B"?"blank":""); }});
        $("#tm-id",el).textContent=ids[i]; $("#tm-t",el).innerHTML=tab(f.cell?f.cell[0]:null,f.cell?f.cell[1]:null);
        $$("#tm-tr>div",el).forEach((d,k)=>d.className=k===i?"cur":k>i?"fut":""); }}); }
    $("#tm-go",el).onclick=go; $("#tm-w",el).onkeydown=e=>{ if(e.key==="Enter") go(); };
    $$("[data-x]",el).forEach(b=>b.onclick=()=>{ $("#tm-w",el).value=b.dataset.x; go(); }); go();
  }});

/* ---------- 2.V GNF -> PDA ---------- */
defSim({ id:"2-5", set:2, q:"V", unit:"Unit 5", co:"CO5", tool:"JFLAP",
  short:"GNF grammar → PDA",
  title:"PDA from a grammar in Greibach Normal Form",
  question:"Build a PDA from a grammar in GNF and simulate it (JFLAP: Convert CFG to PDA).",
  jflap:["Enter the GNF grammar in the <b>Grammar</b> editor.","<b>Convert → Convert CFG to PDA (LL)</b>. JFLAP's LL method works for any CFG and builds a 3-state PDA; the textbook GNF construction shown here needs only one state.","<b>Input → Step</b> with aaabbb. The stack holds the not-yet-derived part of the leftmost sentential form."],
  build(el){
    el.innerHTML=layout({
      toolbar:`<label class="l">w</label><input type="text" id="gn-w" value="aaabbb" style="width:140px"><button class="pri" id="gn-go">Convert &amp; run</button>
        <button class="chipbtn" data-g="S -> a S B | a B&#10;B -> b" data-w="aaabbb">aⁿbⁿ</button><button class="chipbtn" data-g="S -> a S A | b B&#10;A -> a&#10;B -> b B | c" data-w="aabcaa">aⁿ b⁺c aⁿ</button><span id="gn-err" class="err"></span>`,
      views:[{id:"c",label:"Construction",html:`<div class="math">P = ({q}, Σ, V, δ, q, S)  — one state, accept by empty stack
for each rule  A → a α :   δ(q, a, A) ∋ (q, α)</div><div class="cols2"><div><h4>Rule → move</h4><div class="dl" id="gn-map"></div></div><div><h4>The PDA</h4><div class="vp mid" id="gn-pg"></div></div></div>${narr("gn-ccap")}<div id="gn-step"></div>`},
        {id:"s",label:"Simulation",html:`<div class="row"><h4 style="margin:0">Run on <span class="mono" id="gn-wl"></span></h4><span class="grow"></span><span id="gn-v"></span></div>
          <div id="gn-tape"></div>
          <div class="row nw" style="align-items:flex-start;gap:16px"><div class="grow"><h4>Instantaneous descriptions</h4><div class="trace" id="gn-tr"></div></div><div id="gn-stk"></div><div class="grow"><h4>= leftmost derivation</h4><div class="derv" id="gn-der"></div></div></div>
          ${narr("gn-cap")}<div id="gn-sstep"></div>`},
        {id:"t",label:"Choices (ID tree)",html:`<p class="small muted">Nondeterminism: every branch the PDA could take. The highlighted path is the accepting one; dead branches are dashed.</p><div class="vp tall"><div class="tree" id="gn-tree"></div></div>`}],
      tabs:[{id:"g",label:"Grammar",html:`<p class="small muted">GNF: every rule is A → a α with α a string of variables. Separate symbols with spaces.</p><textarea id="gn-g" rows="4">S -> a S B | a B
B -> b</textarea><button class="pri" id="gn-apply" style="margin-top:8px">Apply</button>`},
        {id:"w",label:"Why it works",html:`<p class="small">Input read so far + stack contents (top first) = the current leftmost sentential form. Each PDA move applies exactly one GNF rule, and each rule reads exactly one terminal, so the PDA has no ε-moves at all.</p><div class="callout ok small">L(G) = N(P): the PDA accepts by empty stack exactly the strings G derives.</div>`},
        {id:"j",label:"JFLAP",html:jflapHTML(this.jflap)}]});
    wire(el); const PG=gv($("#gn-pg",el)); let s1, s2;
    function go(){ let G; try{ const raw=$("#gn-g",el).value;if(!raw.trim()||raw.length>800||/[<]/.test(raw)||$("#gn-w",el).value.length>60)throw Error("Enter a grammar up to 800 characters and a word up to 60.");G=parseCFG(raw,{spaced:true}); $("#gn-err",el).textContent=""; }catch(e){ $("#gn-err",el).textContent=e.message; return; }
      const bad=[], rules=[]; G.order.forEach(A=>G.P[A].forEach(r=>{ if(!r.length||[...r[0]].length!==1||G.isNT(r[0])||r.slice(1).some(x=>!G.isNT(x))) bad.push(`${A} → ${r.join(" ")||EPS}`); rules.push({A,r}); }));
      $("#gn-err",el).textContent=bad.length? "Not in GNF: "+bad.join(", ") : "";
      if(bad.length)return; const pda={states:["q"],start:"q",Z0:G.start,finals:[],delta:rules.map(({A,r})=>T("q",r[0],A,"q",r.slice(1)))};
      const pg={nodes:[{id:"q",label:"q",x:0,y:0,start:true}],edges:pda.delta.map(t=>({from:"q",to:"q",label:pdaLabel(t),loop:"top"})),multiline:true};
      if(s1) s1.destroy();
      s1=new Player($("#gn-step",el),{frames:rules.length+1,speed:1000,render:i=>{
        $("#gn-map",el).innerHTML=rules.map(({A,r},k)=>`<div class="${k===i-1?'hl':k>=i?'dimmed':''}">${esc(A)} → ${esc(r.join(""))}<br>&nbsp;&nbsp;⟹ ${deltaStr(pda.delta[k])}</div>`).join("");
        PG.show({...pg,edges:pg.edges.slice(0,i)},{edges:i?{"q→q":"new"}:{},token:false});
        $("#gn-ccap",el).innerHTML= i===0? "One state q. The stack starts with the start symbol "+esc(G.start)+"." : i===rules.length? `<span class="verdict ok">done</span> ${rules.length} rules → ${rules.length} moves, all on the single state q.` : `Rule <b>${esc(rules[i-1].A)} → ${esc(rules[i-1].r.join(""))}</b>: reading '${rules[i-1].r[0]}' with ${rules[i-1].A} on top, replace it by ${rules[i-1].r.slice(1).join("")||EPS}.`; }});
      
      const w=$("#gn-w",el).value.trim(); $("#gn-wl",el).textContent=w||EPS;
      const res=runPDA(pda,w,"N",{maxNodes:400}); const path=bestPath(res); const acc=res.accept>=0;
      $("#gn-v",el).innerHTML= !acc&&res.truncated?"Search limit reached · inconclusive":acc? `<span class="verdict ok">accepted by empty stack</span>` : `<span class="verdict bad">rejected</span>`;
      $("#gn-tree",el).innerHTML=renderTree(idTreeFocused(res,path,path.length-1,{limit:50}),{gx:130,gy:58});
      if(s2) s2.destroy();
      s2=new Player($("#gn-sstep",el),{frames:path.length,speed:850,render:i=>{ const nd=res.nodes[path[i]];
        $("#gn-tr",el).innerHTML=path.map((id,j)=>`<div class="${j===i?'cur':j>i?'fut':''}">${j?"⊢ ":"&nbsp;&nbsp;"}${esc(idStr(res.nodes[id],res.w))}</div>`).join("");
        $("#gn-stk",el).innerHTML=stackHTML(nd.st);
        $("#gn-tape",el).innerHTML=tapeHTML(res.w.length?res.w:[""],{cls:k=>k<nd.i?"done":k===nd.i?"cur head":""});
        $("#gn-der",el).innerHTML=path.slice(0,i+1).map((id,j)=>{ const n=res.nodes[id]; const form=res.w.slice(0,n.i).join("")+n.st.join(""); return `<div class="${j===i?'cur':''}">${j?"⇒ ":"&nbsp;&nbsp;"}${esc(form||EPS)}</div>`; }).join("");
        $("#gn-cap",el).innerHTML= nd.t? `Read '<b>${nd.t.a}</b>' with <b>${nd.t.X}</b> on top → replace by <b>${nd.t.push.join("")||EPS}</b> (rule ${nd.t.X} → ${nd.t.a}${nd.t.push.join("")}).`+(i===path.length-1?(acc?` <span class="verdict ok">input consumed, stack empty: accept</span>`:res.truncated?" Search incomplete":` <span class="verdict bad">no move: reject</span>`):"") : `Start with the start symbol <b>${G.start}</b> on the stack.`; }}); }
    $("#gn-go",el).onclick=go; $("#gn-apply",el).onclick=go; $("#gn-w",el).onkeydown=e=>{ if(e.key==="Enter") go(); };
    $$("[data-g]",el).forEach(b=>b.onclick=()=>{ $("#gn-g",el).value=b.dataset.g; $("#gn-w",el).value=b.dataset.w; go(); }); go();
  }});

/* ============================== SET 3 ============================== */

/* ---------- 3.I ε-NFA -> DFA ---------- */


[
 [["Follow all branches","An NFA can follow two arrows on a single letter. On a, q₀ can stay put or guess that two letters remain.","q₀ → {q₀, q₁}"],["Name a subset","One DFA state records all active NFA states. Include every state reachable without consuming input.","A = {q₀} · B = {q₀, q₁}"],["Expand each new subset","On b, q₀ loops while q₁ moves to q₂. Repeat for every letter until no new set appears.","B —b→ {q₀, q₂}"],["Mark final sets","A single accepting branch is enough. After abb the subset contains q₃, so the DFA accepts.","abb → {q₀, q₃}"]],
 [["Test emptiness","Explore every state reachable from the start. Finding a final state proves that some word is accepted.","q₀ —a→ q₁ —b→ q₂ ✓"],["Remove dead ends","Keep reachable states that can still reach a final state. A loop in a dead end cannot add accepted words.","useful = reachable ∩ can reach a final"],["Look for a cycle","A useful cycle can repeat any number of times. Without one every accepting path has bounded length.","ab · abb · abbb · …"],["Trace a word","Read one letter per move. Check whether the state after the last letter is final.","bab → q₀ → q₀ → q₁ → q₂ ✓"]],
 [["Choose a witness","A grammar is ambiguous when one word has two distinct parse trees. Try an expression with two operators.","id + id * id"],["Split at plus","Choose addition at the root. The right child expands into a product.","id + (id * id)"],["Split at times","Choose multiplication at the root. The same leaves now express a different grouping.","(id + id) * id"],["Encode precedence","Let E combine terms and T combine factors. Multiplication binds tighter, and left recursion groups repeated operators to the left.","E → E + T | T · T → T * F | F"],["Read the result","Two trees prove ambiguity. No general algorithm decides ambiguity for all CFGs, so a bounded search can leave the question open.","Two trees → proof"]],
 [["Mark one a","The machine checks equal positive counts in order. Replace the first unmarked a with X.","aabbcc → Xabbcc"],["Match b and c","Move right and mark one b and one c. A missing match stops the machine.","XaYbcc → XaYbZc"],["Return to X","Move left to the most recent X. Start another round one cell to its right.","XaYbZc → XXYYZZ"],["Verify the suffix","When the scan reaches Y instead of a, only Y and Z may remain before the blank.","XXYYZZB → q₅ ✓"]],
 [["Inspect the grammar","Each production in this form starts with one terminal followed by zero or more variables.","S → a S B | a B · B → b"],["Start the stack","Place the start variable on the stack. The leftmost variable is the top.","input aabb · stack S"],["Read and replace","Read a and replace S with S B. On the second a choose the shorter rule, leaving two Bs.","S → S B → B B"],["Empty the stack","Each B consumes one b and pushes nothing. Acceptance requires both the input and stack to be empty.","B B → B → ε"]]
].forEach((steps,i)=>SIMS.find(s=>s.id==="2-"+(i+1)).learn=steps.map(([title,body,example])=>({title,html:"<p>"+body+"</p>",demo(host){host.innerHTML='<div class="callout math">'+example+'</div>';}})));

