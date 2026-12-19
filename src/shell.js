$("#root").innerHTML=transitionField()+'<div class="app"><nav class="side" id="side"></nav><main class="main" id="main"></main></div>';
const SETCOL={1:"var(--accent)",2:"var(--set)",3:"var(--accent2)",4:"var(--act)"};
const courseMark=`<svg class="courseMark" viewBox="0 0 44 44" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
 <path d="M10 31 21 12Q24 7 27 13L37 33M14 25h15m-5-5 5 5-5 5"/>
 <circle cx="8" cy="34" r="5" fill="var(--bg)"/><circle cx="23" cy="9" r="5" fill="currentColor"/><circle cx="37" cy="34" r="4" fill="currentColor"/>
 <g class="markSignal">
   <circle r="7.8" fill="currentColor" opacity=".19" stroke="none"/>
   <circle r="4" fill="var(--text)" stroke="var(--bg)" stroke-width="1.35"/>
 </g>
</svg>`;
let currentSet=1,resumeId=null;
function renderHome(main){
  const S=id=>SIMS.find(s=>s.id===id);
  const chip=(id,x,y,w,label)=>{ const s=S(id); return `<g class="mapq" data-go="${id}"><rect x="${x}" y="${y}" width="${w}" height="32" rx="9" style="fill:var(--panel2);stroke:var(--line2)"/><text x="${x+12}" y="${y+16.5}" style="font-size:13px;dominant-baseline:central"><tspan style="fill:${SETCOL[s.set]};font-family:var(--mono);font-size:12px;font-weight:700">${s.set}.${s.q}</tspan>  ${esc(label)}</text></g>`; };
  const ring=(x,y,w,h,col,title,sub)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" style="fill:color-mix(in srgb,${col} 6%,transparent);stroke:${col};stroke-width:1.6"/><text x="${x+16}" y="${y+22}" style="font-size:14px;font-weight:700;fill:${col}">${title}</text><text x="${x+16}" y="${y+40}" style="font-size:11.5px;fill:var(--muted)">${sub}</text>`;
  const hier=`<svg viewBox="0 0 900 560" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;max-height:600px">
    ${ring(10,10,720,540,"var(--accent2)","Recursively enumerable","Turing machines · Unit 4")}
    ${chip("2-4",300,22,200,"TM for aⁿbⁿcⁿ")}${chip("3-5",510,22,210,"∩ / complement of CFLs")}
    ${ring(25,72,690,463,"var(--set)","Context-free languages","CFG · PDA · normal forms · Units 3–5")}
    ${chip("1-3",290,82,135,"Dangling else")}${chip("2-3",432,82,138,"E+E | E*E | id")}${chip("3-3",577,82,128,"LL(1) parser")}
    ${chip("1-4",40,124,165,"PDA final → empty")}${chip("1-5",212,124,120,"CYK on CNF")}${chip("2-5",339,124,120,"GNF → PDA")}${chip("3-4",466,124,115,"NPDA wwᴿ")}${chip("3-2",588,124,117,"0ⁿ1ⁿ game")}
    ${ring(40,170,660,350,"var(--act)","Deterministic CFLs","DPDA")}
    ${chip("4-4",300,182,220,"DPDA wcwᴿ vs NPDA wwᴿ")}
    ${ring(55,230,630,275,"var(--ok)","Regular languages","DFA · NFA · ε-NFA · regular expressions · Units 1–2")}
    ${chip("1-1",75,282,190,"Lexer from FA")}${chip("2-1",275,282,190,"NFA → DFA (8 states)")}${chip("3-1",475,282,190,"ε-NFA → DFA")}
    ${chip("4-1",75,330,190,"Product DFA")}${chip("1-2",275,330,190,"FA → RE (elimination)")}${chip("4-2",475,330,190,"RE algebraic laws")}
    ${chip("2-2",75,378,190,"Decision properties")}${chip("4-3",275,378,190,"Ambiguous regex")}
    <text x="80" y="450" style="font-size:12px;fill:var(--muted)">Kleene's theorem: DFA ≡ NFA ≡ ε-NFA ≡ RE.</text>
    <rect x="745" y="10" width="148" height="540" rx="18" style="fill:color-mix(in srgb,var(--bad) 6%,transparent);stroke:var(--bad);stroke-dasharray:6 5;stroke-width:1.6"/>
    <text x="760" y="32" style="font-size:14px;font-weight:700;fill:var(--bad)">Undecidable</text><text x="760" y="50" style="font-size:11.5px;fill:var(--muted)">beyond any algorithm</text>
    ${chip("4-5",753,70,132,"PCP solver")}
    <text x="760" y="130" style="font-size:11.5px;fill:var(--muted)"><tspan x="760" dy="0">A TM can search for</tspan><tspan x="760" dy="16">a PCP solution, but no</tspan><tspan x="760" dy="16">TM can always say</tspan><tspan x="760" dy="16">"none exists".</tspan></text></svg>`;
  const conv={nodes:[{id:"enfa",label:"ε-NFA",x:0,y:0},{id:"nfa",label:"NFA",x:0,y:150},{id:"dfa",label:"DFA",x:250,y:75},{id:"re",label:"RE",x:500,y:75},
      {id:"cfg",label:"CFG",x:0,y:370},{id:"cnf",label:"CNF",x:250,y:300},{id:"gnf",label:"GNF",x:250,y:440},{id:"pdan",label:"PDA(N)",x:500,y:440},{id:"pdaf",label:"PDA(F)",x:500,y:300},{id:"dpda",label:"DPDA",x:740,y:300},{id:"tm",label:"TM",x:740,y:75}],
    edges:[{from:"enfa",to:"dfa",label:"3.I ECLOSE"},{from:"nfa",to:"dfa",label:"2.I subsets"},{from:"dfa",to:"re",label:"1.II eliminate"},{from:"re",to:"enfa",label:"4.II Thm 3.7",curve:-38},
      {from:"dfa",to:"dfa",label:"4.I × · 2.II tests",loop:"bottom"},{from:"re",to:"re",label:"4.III ambiguity",loop:"top"},
      {from:"cfg",to:"cnf",label:"1.V CYK"},{from:"cfg",to:"gnf",label:"normal form"},{from:"gnf",to:"pdan",label:"2.V δ(q,a,A)"},{from:"pdaf",to:"pdan",label:"1.IV Thm 6.11"},
      {from:"pdaf",to:"dpda",label:"4.IV restrict"},{from:"cfg",to:"cfg",label:"1.III · 2.III · 3.III",loop:"left"},{from:"pdaf",to:"pdaf",label:"3.IV wwᴿ",loop:"top"},
      {from:"re",to:"tm",label:"more power →"},{from:"tm",to:"tm",label:"2.IV aⁿbⁿcⁿ",loop:"top"}]};
  let recent;
  try{recent=S(localStorage.getItem("recentLesson"))}catch{}
  if(recent)currentSet=recent.set;
  const glyphs=['M3 12h5m8 0h5 M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0','M8 4Q0 12 8 20M16 4Q24 12 16 20M12 8v8m-4-4h8','M12 3v6L4 15v5m8-11 8 6v5M12 9v11','M3 6l9 4 9-4-9-4zM3 11l9 4 9-4M3 16l9 4 9-4','M2 6h20v12H2zM9 6v12M15 6v12'];
  main.innerHTML=`<div class="page directory">
    <header class="mast"><a href="#home">${courseMark}<b>Formal Language and Automata Theory</b></a><span>24CB310</span><button data-go="#map">Concept map ↘</button><button id="hm-theme" aria-label="Switch theme"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor"/></svg></button></header>
    <section class="intro"><div class="introCopy"><small>Interactive laboratory</small><h1>Automata <i>Lab.</i></h1><p>Trace a machine, build a grammar, or explore a proof. Follow each step, then try your own input.</p>
    <div class="launch"><a href="#${recent?.id||'1-1'}" title="${esc((recent||SIMS[0]).title)}">${recent?'Resume lesson':'Start learning'} <span>→</span></a><button data-go="#library">All lessons ↓</button></div></div>
    <div class="instrument">
    <svg class="orbit" viewBox="0 -20 480 270" role="img" aria-label="Three states show the remainder after dividing the binary number by three">
      <defs>
      <linearGradient id="filament" x1="0" x2="1" y1="0" y2=".6"><stop stop-color="#173ef4"/><stop offset=".43" stop-color="#719aff"/><stop offset=".81" stop-color="#153bea"/><stop offset="1" stop-color="#714dfd"/></linearGradient>
      <radialGradient id="porcelain" cx=".33" cy=".18" r=".87"><stop stop-color="#ffffff"/><stop offset=".66" stop-color="#f3f7ff"/><stop offset="1" stop-color="#c5d6ff"/></radialGradient>
      <radialGradient id="cobalt" cx=".32" cy=".14" r=".92"><stop stop-color="#789bff"/><stop offset=".44" stop-color="#315cff"/><stop offset="1" stop-color="#102cc0"/></radialGradient>
      </defs>
      <g class="silk" fill="none" stroke="url(#filament)" stroke-width="1.1">
      ${Array.from({length:31},(_,i)=>`<path d="M84 115 C84 ${-35+i*3.8} 393 ${-35+i*3.8} 393 115 S84 ${265-i*3.8} 84 115Z" style="--angle:${(i-15)*1.8}deg;--phase:${-i*.265}s" opacity="${.18+i*.024}"/>`).join('')}
      </g>
      <path d="M10 115H470m-9-6 9 6-9 6" stroke="var(--text)" stroke-width="1" fill="none"/>
      <path id="flight" stroke="currentColor" stroke-width="3" fill="none" pathLength="1"/>
      ${[84,239,393].map((x,i)=>`<g class="station" transform="translate(${x} 115)"><circle r="28"/>${i===0?'<circle r="22"/>':''}<text y="6" text-anchor="middle">q${'₀₁₂'[i]}</text></g>`).join('')}
      <circle id="bead" r="6" fill="currentColor" stroke="var(--bg)" stroke-width="2" opacity="0"/>
    </svg>
    <div class="binary"><button data-bit="0">0</button><button data-bit="1">1</button><output aria-live="polite"></output><button id="rewind" aria-label="Clear binary input" title="Clear input">↺</button><button id="autoBits" aria-label="Play example"></button></div>
    </div></section>
    <section class="catalog" id="library"><div class="filters">${[1,2,3,4].map(n=>`<button data-set="${n}">Set 0${n}</button>`).join('')}<label><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg><input type="search" placeholder="Search all lessons" aria-label="Search all lessons"></label></div>
    <div id="indexRows"></div></section>
    <div class="section-h" id="map"><h2>Concept map</h2><span>Chomsky hierarchy</span></div>
    <div class="card" style="padding:16px">${hier}</div>
    <div class="section-h"><h2>Conversions between models</h2><span>each arrow is one of the questions</span></div>
    <div class="cols2"><div class="card" style="padding:16px"><div id="hm-conv"></div></div>
      <div class="card" style="padding:16px"><h4>Course outcomes covered</h4>${table(["CO","what it asks","questions"],[["CO1","Design DFA / NFA","1.I · 2.I · 3.I · 4.I"],["CO2","RE ⇔ FA, properties","1.II · 2.II · 3.II · 4.II"],["CO3","Ambiguity, unambiguous forms","1.III · 2.III · 3.III · 4.III"],["CO4","PDA, Turing machines","1.IV · 2.IV · 3.IV · 4.IV"],["CO5","Normal forms, CFL properties, limits","1.V · 2.V · 3.V · 4.V"]],{leftCols:2})}
        <h4 style="margin-top:16px">How to use</h4><p class="small">Every simulation has one main stage and a player bar: <span class="kbd">Space</span> play/pause · <span class="kbd">→</span> step · <span class="kbd">←</span> back · <span class="kbd">Home</span> reset · <span class="kbd">End</span> finish · <span class="kbd">F</span> presentation mode. Tables, theory and JFLAP steps live in the tabs on the right.</p></div></div>
  </div>`;
  if(recent)$(".launch a").onclick=e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey)resumeId=recent.id};
  homeCleanup=wireInstrument();
  staticGraph($("#hm-conv",main),conv,{scale:1.2});
  $$("[data-go]",main).forEach(e=>e.addEventListener("click",()=>{ const t=e.dataset.go; if(t.startsWith("#")) $(t,main).scrollIntoView({behavior:"smooth"}); else location.hash=t; }));
  $("#hm-theme").onclick=()=>$("#tb-theme").click();
  const search=$(".filters input");
  const tabLine=document.createElement("i");
  tabLine.className="tabLine";$(".filters").append(tabLine);
  function list(){
    const term=search.value.trim().toLowerCase();
    $$(".filters button").forEach(b=>b.setAttribute("aria-pressed",!term&&+b.dataset.set===currentSet));
    const tab=$(".filters [aria-pressed=true]");
    tabLine.hidden=!tab;
    if(tab){tabLine.style.width=tab.offsetWidth+"px";tabLine.style.transform="translateX("+tab.offsetLeft+"px)"}
    $("#indexRows").innerHTML=SIMS.filter(s=>term?[s.title,s.short,s.unit,s.question,s.id].join(" ").toLowerCase().includes(term):s.set===currentSet).map((s,i)=>`<a class="indexRow" style="--delay:${Math.min(i,5)*40}ms" href="#${s.id}"><small>${s.id.replace('-', ' . ')}</small><svg viewBox="0 0 24 24"><path d="${glyphs[+s.id.slice(-1)-1]}"/></svg><strong>${esc(s.title)}</strong><span>${s.unit}</span><em>↗</em></a>`).join("")||'<p>No matching lessons. Try DFA, grammar or PDA.</p>';
  }
  $$(".filters button").forEach(b=>b.onclick=()=>{currentSet=+b.dataset.set;search.value="";list()});
  search.oninput=list; list();
  const focusSearch=e=>{
    if(e.key!=="/"||e.ctrlKey||e.metaKey||e.altKey||document.activeElement===search)return;
    e.preventDefault();search.focus();search.scrollIntoView({block:"center"});
  };
  document.addEventListener("keydown",focusSearch);
  const dispose=homeCleanup;
  homeCleanup=()=>{dispose();document.removeEventListener("keydown",focusSearch)};
}

/* ============================== SHELL ============================== */
function buildSidebar(){
  const side=$("#side"); let h=`<div class="brand" data-go="home">${courseMark}<div><b>Formal Language and Automata Theory</b><small>24CB310</small></div></div>
    <div class="nav-home" data-go="home">← &nbsp; All lessons</div>`;
  for(const s of [1,2,3,4]){ h+=`<div class="set-h"><span class="dot" style="background:${SETCOL[s]}"></span>Set 0${s}</div>`;
    SIMS.filter(x=>x.set===s).forEach(x=>{ h+=`<div class="nav-item" data-go="${x.id}"><span class="num">${s}.${x.q}</span><span>${esc(x.short||x.title)}</span></div>`; }); }
  side.innerHTML=h;
  side.addEventListener("click",e=>{ const t=e.target.closest("[data-go]"); if(t){ location.hash=t.dataset.go; document.body.classList.remove("navopen"); } });
}
function topbar(crumb, prev, next){
  return `<div class="topbar"><a href="#home" class="homeMark" aria-label="All lessons">${courseMark}</a><button class="ghost" id="tb-menu" title="Hide / show sidebar (F)">☰</button><div class="crumb">${crumb}</div>
    ${prev?`<button data-go="${prev.id}" title="${esc(prev.title)}">◀ ${prev.set}.${prev.q}</button>`:""}${next?`<button data-go="${next.id}" title="${esc(next.title)}">${next.set}.${next.q} ▶</button>`:""}
    <button class="ghost" id="tb-theme" title="Toggle light / dark">${document.body.classList.contains("light")?"☾":"☀"}</button></div>`;
}
let lessonCleanup, lessonMove;
function clearLesson(){
  document.body.classList.remove("theater","showIndex");
  if(typeof lessonCleanup==="function") lessonCleanup();
  lessonMove=lessonCleanup=null;
  [...Players.all].forEach(p=>p.destroy()); Players.last=null;
}
window.addEventListener("keydown",e=>{
 if(lessonMove && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && ["ArrowLeft","ArrowRight"].includes(e.key)){
   e.preventDefault();e.stopImmediatePropagation();lessonMove(e.key==="ArrowRight"?1:-1);
 }
},true);
function teach(s,root){
 const list=s.learn||[];
 let previous=0;
 function show(i){
  try{localStorage.setItem("lessonStep:"+s.id,String(i))}catch{}
  const direction=i<previous?-1:1;previous=i;$(".statePaint",root)?.remove();
  clearLesson();
  const live=i===list.length;
  root.innerHTML='<div class="mode"><button id="guide">Learn</button><button id="live">Simulation</button></div><div id="stage"></div>';
  $(live?"#live":"#guide").classList.add("pri");
  $("#guide").onclick=()=>{if(live) show(0)};
  $("#live").onclick=()=>{if(!live) show(list.length)};
  const stage=$("#stage");
  stage.style.setProperty("--shift",direction*18+"px");
  if(live){
    document.body.classList.add("theater");stage.classList.add("enterLab");
    setupDeck(stage);
    s.build(stage);
    const first=Players.all.find(p=>p.n>1&&stage.contains(p.host));
    if(first&&!activePlayer()){
      const pane=first.host.closest('.pane[data-grp="v"]');
      if(pane)switchPane(pane.closest(".sim"),"v",pane.dataset.id);
    }
    pauseHidden();
    $("#main").scrollTo({top:0,behavior:"instant"});
    return
  }
  lessonMove=d=>show(Math.max(0,i+d));
  const item=list[i];
  stage.innerHTML=`<section class="lesson card"><div class="lessonSteps"><span>Step ${i+1} of ${list.length}</span>${list.map((v,j)=>`<button aria-current="${j===i?'step':'false'}" title="${esc(v.title)}" class="${j<=i?'done':''}" aria-label="${esc(v.title)}"></button>`).join("")}</div><h2>${esc(item.title)}</h2><article>${item.html}</article><div class="illustration"></div><footer><button id="backstep" ${i?'':'disabled'}>← Back</button><button class="pri" id="nextstep">${i===list.length-1?'Try it yourself':'Next'} →</button></footer></section>`;
  $$(".lessonSteps button",stage).forEach((b,j)=>b.onclick=()=>show(j));
  $("#backstep").onclick=()=>lessonMove(-1);
  $("#nextstep").onclick=()=>lessonMove(1);
  const panel=$(".illustration",stage);
  const cleanupDemo=item.demo?.(panel);
  const example=$(".math,.example4",stage);
  if(example){
    panel.append(example);
    example.className="worked";
    example.removeAttribute("style");
    if(!example.children.length){
      const pieces=example.textContent.split(/(→|⇒|↦|⟶)/);
      example.replaceChildren(...pieces.map((text,j)=>{
        const part=document.createElement("span");
        part.textContent=text;part.style.setProperty("--order",Math.min(j,9));
        if(j%2)part.className="operator";
        return part;
      }));
    }
  }
  const stopExample=animateLesson(panel,s.id,i,i===list.length-1);
  lessonCleanup=()=>{stopExample();if(typeof cleanupDemo==="function")cleanupDemo()};
 }
 let initial=0;
 if(resumeId===s.id){
   try{
     const saved=Number(localStorage.getItem("lessonStep:"+s.id));
     if(Number.isInteger(saved)&&saved>=0&&saved<=list.length)initial=saved;
   }catch{}
 }
 resumeId=null;
 show(initial);
}
function route(){
 homeCleanup?.();homeCleanup=null;
 clearLesson();
  const id=(location.hash||"#home").slice(1); const main=$("#main");
  [...Players.all].forEach(x=>x.destroy()); Players.last=null;
  $$(".nav-item,.nav-home").forEach(n=>n.classList.toggle("on",n.dataset.go===id||(id==="home"&&n.classList.contains("nav-home"))));
  const on=$(".nav-item.on"); if(on) on.scrollIntoView({block:"nearest"});
  const i=SIMS.findIndex(s=>s.id===id);
  document.body.classList.toggle("overview",i<0); if(i>=0){currentSet=SIMS[i].set;try{localStorage.setItem("recentLesson",id)}catch{}}
  if(i<0){ main.innerHTML=topbar(`<b>Overview</b>`,null,SIMS[0]); renderHome(main.appendChild(document.createElement("div"))); }
  else { const s=SIMS[i], prev=SIMS[i-1], next=SIMS[i+1];
    main.innerHTML=topbar(`<span>Set ${s.set}</span>›<span>${s.unit}</span>›<b>${esc(s.title)}</b>`,prev,next)+`<div class="page">
      <div class="qhead"><div class="qbadge"><div><b>${s.set}.${s.q}</b><small>Set ${s.set}</small></div></div><div><div class="chips"><span class="chip a">${s.set} / ${s.q} &nbsp; · &nbsp; ${s.unit}</span><span class="chip">${s.co}</span>${s.tag?`<span class="chip v">Self-learning</span>`:""}<span class="chip">${s.tool}</span></div>
        <h1>${esc(s.title)}</h1><div class="qtext">${s.question}</div></div></div><div id="body"></div></div>`;
    try{ teach(s,$("#body",main)); }catch(err){ $("#body",main).innerHTML=`<div class="card" style="padding:16px;color:var(--bad)">Error: ${esc(err.message)}</div>`; console.error(err); } }
  main.scrollTo({top:0,behavior:"instant"});
  $$(".topbar [data-go]",main).forEach(b=>b.onclick=()=>location.hash=b.dataset.go);
  $("#tb-menu",main).onclick=togglePresent;
  $("#tb-theme",main).onclick=e=>{ document.body.classList.toggle("light"); e.target.textContent=document.body.classList.contains("light")?"☾":"☀"; try{ localStorage.setItem("flat-theme",document.body.classList.contains("light")?"light":"dark"); }catch(_){} };
}
window.addEventListener("hashchange",route);
window.addEventListener("DOMContentLoaded",()=>{ document.body.classList.add("light"); try{ if(localStorage.getItem("flat-theme")==="dark") document.body.classList.remove("light"); }catch(_){} buildSidebar(); route(); });



function transitionField(){
 const points=[[60,178,"q₀"],[265,76,"q₁"],[539,65,"q₂"],[748,132,"q₃"],[998,50,"q₄"],[1288,77,"q₅"],[1506,164,"q₆"],[1710,54,"q₇"],[119,351,"q₈"],[413,394,"q₉"],[699,341,"q₁₀"],[920,411,"q₁₁"],[1210,357,"q₁₂"],[1487,386,"q₁₃"],[1675,272,"q₁₄"]];
 const arcs=[[0,1,-68,"a"],[1,2,44,"b"],[2,3,-46,"ε"],[3,4,-23,"0"],[4,5,28,"1"],[5,6,-28,"0"],[6,7,-31,"1"],[0,8,65,"ε"],[8,9,-65,"b"],[9,10,50,"a"],[10,11,-65,"ε"],[11,12,17,"0"],[12,13,-54,"1"],[13,14,37,"0"],[14,6,-25,"ε"],[3,10,0,"a"]];
 return `<svg aria-hidden="true" class="field" viewBox="0 0 1760 920" preserveAspectRatio="xMidYMid slice">
 <defs><marker id="arrowField" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="none" stroke="currentColor"/></marker></defs>
 ${[[8,1],[9,2],[10,3],[11,4],[12,5],[13,6]].map(([a,b],i)=>{
   const [x,y]=points[a],[u,v]=points[b],d=`M${x} ${y} C${x+65} ${y+65} ${u-130} ${v+385} ${u-90} ${v+460}`;
   return `<path d="${d}"/><path class="spark" pathLength="100" d="${d}" style="--offset:-${i*1.7}s"/>`;
 }).join("")}
 ${[0,1].map(row=>`<g transform="translate(${-row*90} ${row*460})">
 ${arcs.map(([a,b,h,l],i)=>{
   const [x,y]=points[a],[u,v]=points[b],cx=(x+u)/2,cy=(y+v)/2+h;
   const d=Math.hypot(u-cx,v-cy),path=`M${x} ${y} Q${cx} ${cy} ${u-22*(u-cx)/d} ${v-22*(v-cy)/d}`;
   return `<path d="${path}" marker-end="url(#arrowField)"/><path class="spark" pathLength="100" d="${path}" style="--offset:-${(i*3.7+row*2.4)%11}s"/><text x="${cx}" y="${cy-h/2-12}">${l}</text>`
 }).join('')}
 ${points.map(([x,y,label],i)=>`<g transform="translate(${x},${y})"><circle r="20"/>${i===2||i===13?'<circle r="15"/>':''}<text y="5">${label}</text></g>`).join('')}
 </g>`).join("")}
 </svg>`;
}
let homeCleanup;
function wireInstrument(){
 const home=$(".instrument"),svg=$(".orbit"),stations=$$(".station"),flight=$("#flight"),bead=$("#bead");
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 const output=$(".binary output"),auto=$("#autoBits"),ribbon=$(".silk");
 const x=[84,239,393],example="1011";
 let demoInput=true,bits="",state=0,timer,frame,playing=!reduced.matches;
 function paint(){
   stations.forEach((node,i)=>node.classList.toggle("lit",i===state));
   output.textContent=bits?bits+"₂ mod 3 = "+state:"Try binary · mod 3";
   output.title="Each bit updates the remainder to (2 × previous remainder + bit) mod 3.";
   auto.textContent=playing?"Ⅱ":"▷";
   auto.setAttribute("aria-label",playing?"Pause example":"Play example");
   auto.title=auto.getAttribute("aria-label");
   home.classList.toggle("still",!playing);
 }
 function stop(){
   clearTimeout(timer);playing=false;paint();
 }
 function reset(){
   cancelAnimationFrame(frame);bits="";state=0;
   bead.style.opacity=0;flight.removeAttribute("d");paint();
 }
 function step(bit){
   if(bits.length===8)reset();
   const a=x[state];bits+=bit;state=(2*state+Number(bit))%3;
   const b=x[state],height=b>a?40:190;
   paint();cancelAnimationFrame(frame);
   if(reduced.matches)return;
   flight.setAttribute("d",a===b?`M${a} 115c-85 -118 85 -118 0 0`:`M${a} 115Q${(a+b)/2} ${height} ${b} 115`);
   const len=flight.getTotalLength(),start=performance.now();
   function move(now){
     const t=Math.min(1,Math.max(0,(now-start)/820)),u=(1-Math.cos(Math.PI*t))/2;
     const pt=flight.getPointAtLength(u*len);
     bead.setAttribute("cx",pt.x);bead.setAttribute("cy",pt.y);
     bead.style.opacity=Math.min(1,Math.sin(t*Math.PI)*3);
     flight.style.strokeDasharray=u+" 1";flight.style.opacity=1-t;
     if(t<1)frame=requestAnimationFrame(move);
     else stations[state].firstElementChild.animate([{transform:"scale(1.10)"},{transform:"scale(1)"}],{duration:470,easing:"ease-out"});
   }
   frame=requestAnimationFrame(move);
 }
 function tick(){
   if(!playing)return;
   if(bits.length===example.length){reset();timer=setTimeout(tick,950);return}
   step(example[bits.length]);timer=setTimeout(tick,1450);
 }
 auto.onclick=()=>{if(playing)return stop();if(!example.startsWith(bits)||bits===example)reset();demoInput=true;playing=true;tick()};
 const keyboard=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
   if(e.key==="0"||e.key==="1")$('[data-bit="'+e.key+'"]').click();
 };
 document.addEventListener("keydown",keyboard);
 $("#rewind").onclick=()=>{stop();reset()};
 $$(".binary [data-bit]").forEach(b=>b.onclick=()=>{if(demoInput)reset();demoInput=false;stop();step(b.dataset.bit)});
 svg.onpointermove=e=>{
   if(reduced.matches||e.pointerType==="touch")return;
   const r=svg.getBoundingClientRect();
   ribbon.style.transform=`rotate(${(e.clientX-r.left)/r.width*16-8}deg) scaleY(${.82+.36*(e.clientY-r.top)/r.height})`;
 };
 svg.onpointerleave=()=>ribbon.style.transform="";
 const observer=new ResizeObserver(()=>{
   const tab=$(".filters [aria-pressed=true]"),line=$(".tabLine");
   if(tab&&line){line.style.width=tab.offsetWidth+"px";line.style.transform="translateX("+tab.offsetLeft+"px)"}
 });
 observer.observe($(".filters"));paint();
 if(playing)timer=setTimeout(tick,1600);
 return ()=>{document.removeEventListener("keydown",keyboard);observer.disconnect();clearTimeout(timer);cancelAnimationFrame(frame)};
}

const motionOff=matchMedia("(prefers-reduced-motion: reduce)");
let autoRun=!motionOff.matches, loopRun=true;
function updateDeck(player){
  const deck=$("#transport");
  if(!deck)return;
  const ok=player&&player.n>1;
  deck.hidden=!ok;
  if(!ok)return;
  const running=!!player.timer;
  const toggle=$("#runToggle",deck);
  if(toggle.dataset.run!==String(running)){
    toggle.dataset.run=String(running);
    toggle.innerHTML=deckIcon(running?"pause":"play")+(running?"Pause":"Play");
  }
  $("#labSpeed",deck).value=String(player.mult);
  $("#position",deck).textContent=(player.i+1)+" / "+player.n;
  const rail=$("#seekFrame",deck);
  rail.max=player.n-1;rail.value=player.i;
  rail.style.setProperty("--progress",100*player.i/(player.n-1)+"%");
  deck.classList.toggle("moving",running);
}
function deckIcon(name){
  const shapes={play:"M7 4 19 12 7 20Z",pause:"M8 5v14M16 5v14",prev:"M17 5 9 12 17 19M5 5v14",next:"M7 5 15 12 7 19M19 5v14",loop:"M18 2l3 3-3 3M21 5H8a5 5 0 0 0-5 5M6 22l-3-3 3-3M3 19h13a5 5 0 0 0 5-5",expand:"M9 4H4v5M15 4h5v5M20 15v5h-5M9 20H4v-5",restore:"M4 9h5V4M20 9h-5V4M15 20v-5h5M4 15h5v5"};
  return `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${shapes[name]}"/></svg>`;
}
function setupDeck(stage){
  const mode=$(".mode");
  stage.insertAdjacentHTML("beforebegin",`<svg class="statePaint" width="0" height="0" aria-hidden="true"><defs>
    <radialGradient id="stateSurface" cx=".32" cy=".14" r=".95"><stop stop-color="var(--node)"/><stop offset=".68" stop-color="var(--node)"/><stop offset="1" stop-color="var(--stateRim)"/></radialGradient>
    <radialGradient id="activeSurface" cx=".3" cy=".08" r=".98"><stop stop-color="#769cff"/><stop offset=".5" stop-color="#375ff7"/><stop offset="1" stop-color="#1835bd"/></radialGradient>
  </defs></svg>`);
  mode.insertAdjacentHTML("beforeend",`<div id="transport" hidden>
    <button id="goBack" aria-label="Previous frame">${deckIcon("prev")}</button>
    <button id="runToggle">▶ Play</button>
    <button id="goAhead" aria-label="Next frame">${deckIcon("next")}</button>
    <input aria-label="Simulation frame" type="range" min="0" id="seekFrame">
    <span id="position"></span>
    <select id="labSpeed" aria-label="Playback speed">${SPEEDS.map(([label,v])=>`<option value="${v}" ${v===1?'selected':''}>${label}</option>`).join('')}</select>
    <button id="repeatLab" aria-pressed="${loopRun}" title="Repeat from the beginning">${deckIcon("loop")}Loop</button>
  </div><button id="bigStage" title="Enlarge diagrams and move notes below">${deckIcon("expand")}Expand</button>`);
  $("#runToggle").onclick=()=>activePlayer()?.play();
  $("#goBack").onclick=()=>activePlayer()?.prev();
  $("#goAhead").onclick=()=>{const p=activePlayer();if(p){p.pause();p.next()}};
  $("#seekFrame").oninput=e=>{const val=+e.target.value,p=activePlayer();if(p){p.pause();p.go(val)}};
  $("#labSpeed").onchange=e=>{
    const p=activePlayer();if(!p)return;
    const sel=$("select",p.host);
    sel.value=e.target.value;sel.dispatchEvent(new Event("change"));
  };
  $("#repeatLab").onclick=e=>{loopRun=!loopRun;e.currentTarget.setAttribute("aria-pressed",loopRun)};
  $("#bigStage").onclick=e=>{
    const wide=stage.classList.toggle("wide");
    e.currentTarget.innerHTML=deckIcon(wide?"restore":"expand")+(wide?"Restore":"Expand");
    const area=$$(".trees,.vp,.tree,.tape,.pane[data-grp=v] table",stage).find(n=>n.offsetHeight>0);
    const main=$("#main");
    const top=wide&&area?main.scrollTop+area.getBoundingClientRect().top-mode.offsetHeight-38:0;
    main.scrollTo({top:Math.max(0,top),behavior:motionOff.matches?"instant":"smooth"});
  };
  stage.addEventListener("focusin",e=>{
    if(e.target.matches("textarea,input:not([type=range])"))activePlayer()?.pause();
  });
  stage.addEventListener("click",e=>{
    const node=e.target.closest("g[data-n]");
    if(!node)return;
    const graph=node.closest("svg");
    const clear=node.classList.contains("selectedState");
    $$(".selectedState,.connected",graph).forEach(n=>n.classList.remove("selectedState","connected"));
    if(clear){graph.classList.remove("inspecting");return}
    activePlayer()?.pause();
    graph.classList.add("inspecting");node.classList.add("selectedState");
    const next=new Set();
    $$("[data-e]",graph).forEach(edge=>{
      const [a,b]=edge.dataset.e.split("→");
      if(a===node.dataset.n){edge.classList.add("connected");next.add(b)}
    });
    $$("[data-n]",graph).forEach(n=>{if(next.has(n.dataset.n))n.classList.add("connected")});
    toast("Outgoing transitions from "+$(".lbl",node).textContent+" · click again to clear");
  });
}
document.addEventListener("visibilitychange",pauseHidden);
motionOff.addEventListener("change",e=>{autoRun=!e.matches;if(!autoRun)Players.all.forEach(p=>p.pause())});


// Map original SVG coordinates through the same cursor displacement for each
// state, edge, label and travelling pulse. Keep the SVG hit-test transparent.
function enableFieldMotion(field){
 const reduce=matchMedia("(prefers-reduced-motion: reduce)");
 const anchors=new Map(),draw=[];
 function anchor(x,y,ox,oy){
   x+=ox;y+=oy;
   const key=x+","+y;
   if(!anchors.has(key))anchors.set(key,{x,y,dx:0,dy:0});
   const pt=anchors.get(key);
   return ()=>[+(x-ox+pt.dx).toFixed(2),+(y-oy+pt.dy).toFixed(2)];
 }
 function collect(group,ox,oy){
   for(const el of group.children){
     if(el.tagName==="g"){
       const {e,f}=el.transform.baseVal.getItem(0).matrix;
       if(el.querySelector("circle")){
         const position=anchor(e,f,ox,oy);
         draw.push(()=>el.setAttribute("transform","translate("+position()+")"));
       }else collect(el,e,f);
     }else if(el.tagName==="path"&&!el.classList.contains("spark")){
       const pulse=el.nextElementSibling;
       const path=el.getAttribute("d").trim().split(/\s+/);
       const pairs=[];
       for(let i=0;i<path.length;i+=2){
         const op=path[i].match(/^[MCQ]/)?.[0]||"";
         const get=anchor(+path[i].slice(op.length),+path[i+1],ox,oy);
         pairs.push(()=>op+get());
       }
       draw.push(()=>{
         const d=pairs.map(get=>get()).join(" ");
         el.setAttribute("d",d);pulse.setAttribute("d",d);
       });
     }else if(el.tagName==="text"){
       const x=+el.getAttribute("x"),y=+el.getAttribute("y"),pos=anchor(x,y,ox,oy);
       draw.push(()=>{const [u,v]=pos();el.setAttribute("transform",`translate(${u-x},${v-y})`)});
     }
   }
 }
 collect(field,0,0);
 let frame=0,last=0,mouse=null;
 // Linear shallow-water waves. Heights and velocities share one grid.
 const surface=document.createElement("canvas");
 surface.className="waterSurface";
 surface.setAttribute("aria-hidden","true");
 field.after(surface);
 const ctx=surface.getContext("2d");
 const dt=1/144;
 let cols,rows,cell,height,velocity,drag,image,carry=0,until=0;
 let hoverTip=null;
 function sizeWater(){
   cell=Math.max(2.4,Math.sqrt(innerWidth*innerHeight/225000));
   cols=surface.width=Math.ceil(innerWidth/cell)+2;
   rows=surface.height=Math.ceil(innerHeight/cell)+2;
   height=new Float32Array(cols*rows);
   velocity=new Float32Array(height.length);
   drag=new Float32Array(height.length);
   image=ctx.createImageData(cols,rows);
   for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
     const edge=Math.min(x,y,cols-1-x,rows-1-y);
     drag[y*cols+x]=Math.exp(-dt*(1.95+36*Math.max(0,1-edge/12)**2));
   }
   carry=0;until=0;hoverTip=null;
 }
 sizeWater();
 window.addEventListener("resize",sizeWater);
 function clearWaves(){
   height.fill(0);velocity.fill(0);until=0;carry=0;hoverTip=null;
   ctx.clearRect(0,0,cols,rows);
 }
 function disturb(px,py,power,radius){
   const cx=px*cols/innerWidth,cy=py*rows/innerHeight,r=radius/cell;
   for(let y=Math.max(1,Math.floor(cy-3*r));y<=Math.min(rows-2,cy+3*r);y++)
     for(let x=Math.max(1,Math.floor(cx-3*r));x<=Math.min(cols-2,cx+3*r);x++){
       const q=((x-cx)**2+(y-cy)**2)/(2*r*r);
       // A depression with a raised rim displaces approximately zero net volume.
       velocity[y*cols+x]-=power*(1-q)*Math.exp(-q);
     }
 }
 function advance(){
   moveContact();
   // Nine-point Laplacian reduces directional bias. Courant number <= 0.69.

   const k=(235*dt/cell)**2/6,h=height;
   for(let y=1;y<rows-1;y++)for(let j=y*cols+1,end=j+cols-2;j<end;j++){
     const lap=4*(h[j-1]+h[j+1]+h[j-cols]+h[j+cols])+h[j-cols-1]+h[j-cols+1]+h[j+cols-1]+h[j+cols+1]-20*h[j];
     velocity[j]=(velocity[j]+k*lap)*drag[j];
   }
   for(let i=cols;i<h.length-cols;i++)h[i]+=velocity[i];
 }
 function shade(now){
   const h=height,pixels=image.data;
   const remaining=Math.min(1,(until-now)/1200);
   const fade=remaining*remaining*(3-2*remaining);
   for(let i=cols;i<h.length-cols;i++){
     const sx=h[i-1]-h[i+1],sy=h[i-cols]-h[i+cols];
     // Surface normals tilt the reflection. Curvature concentrates light on the rim.
     const tilt=.54*sx+.84*sy;
     const bend=4*h[i]-h[i-1]-h[i+1]-h[i-cols]-h[i+cols];
     const energy=sx*sx+sy*sy;
     const j=i*4;
     if(energy<.000003&&Math.abs(bend)<.001){pixels[j+3]=0;continue}
     // Directional reflection and a diffuse blue-grey shadow on the opposite slope.
     const glint=Math.max(0,tilt+1.1*bend);
     const shine=glint/(glint+.055);
     const shadow=Math.max(0,-tilt+1.7*bend);
     const density=shadow*4+Math.sqrt(energy)*1.05+Math.abs(bend)*2;
     pixels[j]=31+206*shine;
     pixels[j+1]=87+159*shine;
     pixels[j+2]=158+94*shine;
     pixels[j+3]=fade*(140*density/(1+density)+68*shine*shine);
   }
   ctx.putImageData(image,0,0);
 }

 const overControl=e=>e.target.closest("a,button,label,input,select,textarea,[contenteditable],[role=button],[data-go],.side,.topbar,.mode,.toolbar,.player,.vp,.gv,.tree,.tape,.card,.stage,.insp,table,svg:not(.orbit)");
 let dragPoint=null,dragged=false;
 window.addEventListener("pointerdown",e=>{
   hoverTip=null;dragged=false;dragPoint=null;
   if(!reduce.matches&&e.pointerType==="mouse"&&e.button===0&&!overControl(e))
     dragPoint={x:e.clientX,y:e.clientY,id:e.pointerId};
 });
 function endDrag(){dragPoint=null}
 window.addEventListener("pointerup",endDrag);
 window.addEventListener("pointercancel",endDrag);
 // Advance a filtered contact point at the same fixed timestep as the water.
 // Sampling along each segment keeps the wake continuous on low-rate mice.
 function moveContact(){
   const p=hoverTip;
   if(!p)return;
   const dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy);
   if(d<.15){p.speed*=.83;return}
   const mix=1-Math.exp(-dt/(p.pressed ? .014 : .023));
   const length=d*mix;
   p.speed+=(length/dt-p.speed)*.22;
   const speed=p.speed/(p.speed+410);
   const radius=(p.pressed?10:7.5)+speed*5;
   const n=Math.min(64,Math.ceil(length/3));
   const power=(p.pressed ? .031+.017*speed : .008+.012*speed)*Math.min(3,length/n);
   for(let i=1;i<=n;i++){
     const x=p.x+dx*mix*i/n,y=p.y+dy*mix*i/n;
     disturb(x,y,power,radius);
     disturb(x-1.3*radius*dx/d,y-1.3*radius*dy/d,-power*.32,radius*1.32);
   }
   p.x+=dx*mix;p.y+=dy*mix;
 }
 function glide(e){
   const x=e.clientX,y=e.clientY,t=performance.now(),pressed=!!(e.buttons&1);
   if(pressed){
     if(!dragPoint||dragPoint.id!==e.pointerId)return;
     if(!dragged&&Math.hypot(x-dragPoint.x,y-dragPoint.y)<4)return;
     if(!dragged)hoverTip={x:dragPoint.x,y:dragPoint.y,speed:0,t,pressed};
     dragged=true;
   }
   if(!hoverTip||t-hoverTip.t>160||hoverTip.pressed!==pressed){
     hoverTip={x,y,speed:0,pressed};
   }
   hoverTip.tx=x;hoverTip.ty=y;hoverTip.t=t;
   until=Math.max(until,t+(pressed?2350:2200));wake();
 }
 document.addEventListener("click",e=>{
   if(dragged||reduce.matches||e.button!==0||!e.detail||e.defaultPrevented||
      overControl(e)||window.getSelection()?.type==="Range")return;
   until=performance.now()+3800;wake();
   disturb(e.clientX,e.clientY,2.6,15);

 });
 reduce.addEventListener("change",clearWaves);
 window.addEventListener("hashchange",clearWaves);
 function animate(now){
   frame=0;
   const ease=reduce.matches?1:1-Math.exp(-Math.min(50,now-last)/125);
   const wet=now<until;
   if(wet){
     carry+=Math.max(0,Math.min(50,now-last))/1000;
     while(carry>=dt){advance();carry-=dt}
     shade(now);
   }else if(until)clearWaves();
   last=now;
   const transform=wet?field.getScreenCTM():null;
   let moving=wet,changed=false;
   for(const p of anchors.values()){
     let dx=0,dy=0;
     if(mouse){
       const x=mouse.x-p.x,y=mouse.y-p.y;
       const pull=.34*Math.exp(-(x*x+y*y)/85000);
       dx=x*pull-(mouse.x-880)*.038;
       dy=y*pull-(mouse.y-460)*.045;
     }
     if(transform){
       const x=Math.round((p.x*transform.a+transform.e)*cols/innerWidth);
       const y=Math.round((p.y*transform.d+transform.f)*rows/innerHeight);
       if(x>0&&x<cols-1&&y>0&&y<rows-1){
         const j=y*cols+x;
         dx+=25*Math.tanh(3*(height[j-1]-height[j+1]));
         dy+=25*Math.tanh(3*(height[j-cols]-height[j+cols]));
       }
     }
     if(dx!==p.dx||dy!==p.dy)changed=true;
     if(Math.abs(dx-p.dx)+Math.abs(dy-p.dy)<.08){p.dx=dx;p.dy=dy}
     else{p.dx+=(dx-p.dx)*ease;p.dy+=(dy-p.dy)*ease;moving=true}
   }
   if(changed)draw.forEach(fn=>fn());
   if(moving&&!frame)frame=requestAnimationFrame(animate);
 }
 function wake(){if(!frame){last=performance.now();frame=requestAnimationFrame(animate)}}
 function settle(){hoverTip=null;endDrag();mouse=null;wake()}
 window.addEventListener("pointermove",e=>{
   if(reduce.matches)return;

   if(e.pointerType==="touch")return;
   glide(e);
   const matrix=field.getScreenCTM();
   if(!matrix)return;
   mouse=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
   wake();
 },{passive:true});
 document.documentElement.addEventListener("pointerleave",settle);
 window.addEventListener("blur",settle);
 window.addEventListener("resize",settle);
 reduce.addEventListener("change",settle);
}
enableFieldMotion(document.querySelector("#root>.field"));




