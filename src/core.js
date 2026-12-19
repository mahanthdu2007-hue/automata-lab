/* ===================== CONFIG: edit team names here ===================== */
const TEAM = {
  event: "Formal Language and Automata Theory",
  course: "24CB310 · Formal Language & Automata Theory",
  dept: "Department of Information Science & Engineering",
  members: { 1:"Member 1", 2:"Member 2", 3:"Member 3", 4:"Member 4" }
};
/* ======================================================================== */
const EPS = "ε";
const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const $ = (sel, el=document) => el.querySelector(sel);
const $$ = (sel, el=document) => [...el.querySelectorAll(sel)];
const SUB = {"0":"₀","1":"₁","2":"₂","3":"₃","4":"₄","5":"₅","6":"₆","7":"₇","8":"₈","9":"₉"};
const subq = s => String(s).replace(/q(\d+)/g,(m,d)=>"q"+[...d].map(c=>SUB[c]).join("")).replace(/p(\d+)/g,(m,d)=>"p"+[...d].map(c=>SUB[c]).join(""));
const setStr = arr => "{" + arr.map(subq).join(", ") + "}";
const uniq = a => [...new Set(a)];
const sup = n => String(n).split("").map(d=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[d]).join("");
const SIMS = [];
function defSim(def){ SIMS.push(def); }

/* ===================== Player (one per view) ===================== */
const Players = { all:[], last:null };
const SPEEDS = [["0.5×",2],["1×",1],["1.5×",.66],["2×",.5],["3×",.33]];
// Keep existing nodes aligned while a derivation expands. Only new branches draw in.
function frameMotion(host,period){
  const area=host.closest('.pane,.stage,.card')||$("#stage");
  if(!area||motionOff.matches||!host.offsetParent)return;
  const duration=Math.min(460,period*.65),easing="cubic-bezier(.22,.7,.22,1)";
  const tapes=$$(".tapewrap",area).map(w=>({scroll:w.scrollLeft,x:$(".cur",w)?.offsetLeft}));
  const snapshots=$$("svg[data-tree]",area).map(svg=>{
    const nodes=$$("[data-branch]",svg);
    if(nodes.length>100)return null;
    return new Map(nodes.map(n=>[n.dataset.branch,n.getBoundingClientRect()]));
  });
  return ()=>{
    $$(".tapewrap",area).forEach((w,i)=>{
      const prev=tapes[i],cell=$(".cur",w);
      if(!prev||!cell)return;
      w.scrollTo({left:prev.scroll,behavior:"instant"});
      const delta=prev.x-cell.offsetLeft;
      if(delta&&Math.abs(delta)<130)cell.animate([{transform:"translate("+delta+"px,-1px)"},{transform:"translate(0,-1px)"}],{duration,easing,pseudoElement:"::before"});
    });
    $$("svg[data-tree]",area).forEach((svg,index)=>{
      const old=snapshots[index];
      if(!old||!svg.getScreenCTM())return;
      const scale=svg.getScreenCTM().a;
      if(!scale)return;
      const offsets=new Map();
      for(const n of $$("[data-branch]",svg)){
        const r=old.get(n.dataset.branch),b=n.getBoundingClientRect();
        if(!r){n.animate([{opacity:0,transform:"scale(.75)"},{opacity:1,transform:"scale(1)"}],{duration,easing});continue}
        const dx=(r.left+r.width/2-b.left-b.width/2)/scale,dy=(r.top+r.height/2-b.top-b.height/2)/scale;
        offsets.set(n.dataset.branch,[dx,dy]);
        if(Math.abs(dx)+Math.abs(dy)>.1)n.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:"translate(0,0)"}],{duration,easing});
      }
      for(const line of $$("[data-link]",svg)){
        const key=line.dataset.link,child=offsets.get(key),parent=offsets.get(key.slice(0,key.lastIndexOf(".")));
        if(!child||!parent){
          line.animate([{opacity:0,strokeDasharray:"1 1",strokeDashoffset:1},{opacity:1,strokeDasharray:"1 1",strokeDashoffset:0}],{duration,easing});continue;
        }
        const end=line.getAttribute("d");
        let j=0;
        const mid=(parent[1]+child[1])/2;
        const shift=[...parent,parent[0],mid,child[0],mid,...child];
        const start=end.replace(/-?[0-9.]+/g,num=>String(Number(num)+shift[j++]));
        if(start!==end)line.animate([{d:'path("'+start+'")'},{d:'path("'+end+'")'}],{duration,easing});
      }
    });
  };
}
class Player{
  constructor(host, o){
    this.host=host; this.n=Math.max(1,o.frames); this.render=o.render; this.base=o.speed||900; this.mult=1; this.i=0; this.timer=null;
    host.classList.add("player");
    host.innerHTML=`<button data-a="first" title="Reset (Home)">⏮</button><button data-a="prev" title="Back (←)">◀</button>
      <button data-a="play" class="pri play" title="Play / pause (Space)">▶ Play</button><button data-a="next" title="Step (→)">▶</button><button data-a="last" title="Jump to end (End)">⏭</button>
      <div class="scrub"><input type="range" min="0" max="${this.n-1}" value="0"></div><span class="cnt"></span>
      <select title="Speed">${SPEEDS.map(([l,v])=>`<option value="${v}" ${v===1?"selected":""}>${l}</option>`).join("")}</select>`;
    host.onclick=e=>{ const b=e.target.closest("button[data-a]"); if(!b) return; Players.last=this; if(b.dataset.a==="next") this.pause(); this[b.dataset.a](); };
    this.range=$("input",host); this.range.addEventListener("input",()=>{ Players.last=this; this.pause(); this.go(+this.range.value); });
    $("select",host).addEventListener("change",e=>{ this.mult=+e.target.value; if(this.timer){ this.pause(); this.play(); } });
    Players.all.push(this); Players.last=this;
    this.go(o.startAt??0);
    this.follow=true;
    queueMicrotask(()=>this.sync());

  }
  go(i){
    for(const graph of $$("#stage svg.inspecting")){
      graph.classList.remove("inspecting");
      $$(".selectedState,.connected",graph).forEach(n=>n.classList.remove("selectedState","connected"));
    }
    const period=this.base*this.mult;
    const finish=this.ready&&Math.abs(i-this.i)===1?frameMotion(this.host,period):null;
    if(this.visible())$("#stage")?.style.setProperty("--frame-ms",Math.min(460,period*.65)+"ms");
    this.ready=true;
    this.i=Math.max(0,Math.min(this.n-1,i)); try{ this.render(this.i);finish?.(); }catch(err){ console.error(err); }
    this.host.style.setProperty("--played",this.n>1?this.i/(this.n-1):1); this.range.value=this.i; $(".cnt",this.host).textContent=`${this.i+1} / ${this.n}`;
    $$(".tapewrap").forEach(w=>{ const c=$(".c.cur",w); if(c && w.scrollWidth>w.clientWidth) w.scrollLeft=c.offsetLeft-w.clientWidth/2; });
    if(this.visible())updateDeck(this);
  }
  next(){ this.go(this.i+1); } prev(){ this.pause(); this.go(this.i-1); }
  first(){ this.pause(); this.go(0); } last(){ this.pause(); this.go(this.n-1); }
  sync(){
    if(!Players.all.includes(this))return;
    if(!this.visible()||document.hidden){this.pause(true);return}
    if(this.follow && autoRun && !this.timer && this.n>1)this.start();
    updateDeck(this);
  }
  start(){
    if(this.n<2||this.timer)return;
    this.follow=true;
    const tick=()=>{
      if(!this.visible()||document.hidden){this.pause(true);return}
      this.go((this.i+1)%this.n);
      if(this.timer)this.schedule(tick);
    };
    this.host.classList.add("running");
    $("[data-a=play]",this.host).textContent="Ⅱ Pause";
    this.schedule(tick);
    updateDeck(this);
  }
  schedule(tick){
    const end=this.i===this.n-1;
    this.timer=setTimeout(()=>{
      if(end&&!loopRun){this.pause();return}
      tick();
    },this.base*this.mult*(end?2.2:this.i===0?1.4:1));
  }
  play(){
    if(this.timer){this.pause();return}
    if(this.i>=this.n-1)this.go(0);
    this.start();
  }
  pause(temporary=false){
    if(!temporary)this.follow=false;
    clearTimeout(this.timer);this.timer=null;
    this.host.classList.remove("running");
    const b=$("[data-a=play]",this.host);if(b)b.textContent="▶ Play";
    if(this.visible())updateDeck(this);
  }
  destroy(){ this.pause(); Players.all=Players.all.filter(x=>x!==this); if(Players.last===this) Players.last=null; updateDeck(activePlayer()); }
  visible(){ return document.body.contains(this.host) && this.host.offsetParent!==null; }
}
function activePlayer(){ if(Players.last && Players.last.visible()) return Players.last; return Players.all.find(p=>p.visible()); }
document.addEventListener("keydown",e=>{
  if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||(e.key===" "&&e.target.closest("button"))) return;
  if(e.key==="f"||e.key==="F"){ togglePresent(); return; }
  const p=activePlayer(); if(!p) return;
  if(e.key==="ArrowRight"){ p.pause(); p.next(); } else if(e.key==="ArrowLeft"){ p.prev(); }
  else if(e.key===" "){ p.play(); } else if(e.key==="Home"){ p.first(); } else if(e.key==="End"){ p.last(); } else return;
  e.preventDefault(); $$(".player").forEach(x=>x.classList.toggle("focus",x===p.host));
});
/* pause players that get hidden */
function pauseHidden(){ Players.all.forEach(p=>p.sync()); updateDeck(activePlayer()); }

/* ===================== Graph renderer (structure once, paint per frame) ===================== */
function textW(s, fs=14){ return [...String(s)].length * fs * 0.6; }
function nodeR(n, g){ if(n.r) return n.r; if(g.r) return g.r; return Math.max(23, textW(n.label,14)/2 + 11); }
let MK=0;
function graphMarkup(g, hide=new Set(), hideE=new Set(), scale=1.45){
  const N={}; g.nodes.forEach(n=>N[n.id]=n);
  const groups=new Map();
  for(const e of g.edges){ if(hide.has(e.from)||hide.has(e.to)) continue; const k=e.from+"→"+e.to; if(hideE.has(k)) continue;
    if(!groups.has(k)) groups.set(k,{from:e.from,to:e.to,labels:[],curve:e.curve,loop:e.loop,lx:e.lx,ly:e.ly});
    const G=groups.get(k); if(e.label!=null && !G.labels.includes(e.label)) G.labels.push(e.label); if(e.curve!=null) G.curve=e.curve; if(e.loop) G.loop=e.loop; }
  let minx=1e9,miny=1e9,maxx=-1e9,maxy=-1e9; const grow=(x,y)=>{minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y);};
  g.nodes.forEach(n=>{ const r=nodeR(n,g); grow(n.x-r-(n.start?52:8),n.y-r-10); grow(n.x+r+10,n.y+r+(n.sub?24:10)); });
  const id = "m"+(++MK); let E="",L="";
  const sep=g.labelSep||", ";
  for(const [k,G] of groups){ const a=N[G.from], b=N[G.to]; if(!a||!b) continue; const ra=nodeR(a,g), rb=nodeR(b,g);
    const lines = g.multiline? G.labels : [G.labels.join(sep)]; let d,lx,ly;
    if(G.from===G.to){ const dir=G.loop==="bottom"?1:(G.loop==="left"||G.loop==="right")?0:-1;
      if(dir!==0){ const sy=a.y+dir*ra*0.72, h=ra+38+(lines.length-1)*6;
        d=`M ${a.x-ra*0.62} ${sy} C ${a.x-ra*1.25} ${a.y+dir*h}, ${a.x+ra*1.25} ${a.y+dir*h}, ${a.x+ra*0.62} ${sy}`;
        lx=a.x; ly=a.y+dir*(h-2)+dir*(lines.length*8+2);
      } else { const s=G.loop==="left"?-1:1; const sx=a.x+s*ra*0.72, h=ra+38;
        d=`M ${sx} ${a.y-ra*0.62} C ${a.x+s*h} ${a.y-ra*1.25}, ${a.x+s*h} ${a.y+ra*1.25}, ${sx} ${a.y+ra*0.62}`;
        lx=a.x+s*(h+Math.max(...lines.map(l=>textW(l,12.5)))/2+2); ly=a.y; }
    } else { const rev=groups.has(G.to+"→"+G.from); const off=G.curve!=null?G.curve:(rev?26:0);
      const dx=b.x-a.x, dy=b.y-a.y, Ln=Math.hypot(dx,dy)||1, px=-dy/Ln, py=dx/Ln;
      const mx=(a.x+b.x)/2+px*off*2, my=(a.y+b.y)/2+py*off*2;
      const u1=Math.hypot(mx-a.x,my-a.y)||1, u2=Math.hypot(mx-b.x,my-b.y)||1;
      const sx=a.x+(mx-a.x)/u1*ra, sy=a.y+(my-a.y)/u1*ra, ex=b.x+(mx-b.x)/u2*(rb+3), ey=b.y+(my-b.y)/u2*(rb+3);
      d = off? `M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}` : `M ${sx} ${sy} L ${ex} ${ey}`;
      const bx=0.25*sx+0.5*mx+0.25*ex, by=0.25*sy+0.5*my+0.25*ey; const nud=off?Math.sign(off)*10:-13;
      lx=bx+px*nud; ly=by+py*nud; if(!off && Math.abs(dy)<4) ly=by-13; }
    if(G.lx!=null) lx+=G.lx; if(G.ly!=null) ly+=G.ly;
    E+=`<g class="e" data-e="${esc(k)}"><path class="ln" d="${d}" marker-end="url(#${id}-def)"/></g>`;
    const w=Math.max(...lines.map(l=>textW(l,12.5)))+10, hg=lines.length*15+4;
    let t=`<rect class="ebg" x="${lx-w/2}" y="${ly-hg/2}" width="${w}" height="${hg}" rx="5"/>`;
    lines.forEach((l,i)=>{ t+=`<text class="elbl" x="${lx}" y="${ly-(lines.length-1)*7.5+i*15}">${esc(l)}</text>`; });
    L+=`<g class="e" data-e="${esc(k)}">${t}</g>`; grow(lx-w/2,ly-hg/2); grow(lx+w/2,ly+hg/2); }
  let NS="";
  for(const n of g.nodes){ if(hide.has(n.id)) continue; const r=nodeR(n,g);
    let s=`<g class="n" data-n="${esc(n.id)}">`;
    if(n.start) s+=`<path class="startarrow" d="M ${n.x-r-46} ${n.y} L ${n.x-r-4} ${n.y}" marker-end="url(#${id}-def)"/>`;
    s+=`<circle cx="${n.x}" cy="${n.y}" r="${r}"/>`; if(n.final) s+=`<circle class="ring" cx="${n.x}" cy="${n.y}" r="${r-5}"/>`;
    s+=`<text class="lbl" x="${n.x}" y="${n.y}">${esc(n.label)}</text>`; if(n.sub) s+=`<text class="sub" x="${n.x}" y="${n.y+r+15}">${esc(n.sub)}</text>`;
    NS+=s+"</g>"; }
  const pad=14, W=maxx-minx+2*pad, H=maxy-miny+2*pad;
  const mk=(m,v)=>`<marker id="${id}-${m}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(${v})"/></marker>`;
  return `<svg viewBox="${minx-pad} ${miny-pad} ${W} ${H}" style="max-width:${W*scale}px" data-mk="${id}" xmlns="http://www.w3.org/2000/svg"><defs>${mk("def","--edge")}${mk("act","--act")}${mk("ok","--ok")}${mk("path","--path")}${mk("set","--set")}${mk("new","--accent")}</defs><g class="L-e">${E}</g><g class="L-n">${NS}</g><g class="L-l">${L}</g></svg>`;
}
const MKCLS=["act","ok","path","set","new"];
class GraphView{
  constructor(el, o={}){ this.el=el; this.el.classList.add("gv"); this.sig=null; this.prevAct=new Set(); this.scale=o.scale||1.45; }
  show(g, hl={}){
    const hide=hl.hide||new Set(), hideE=hl.hideEdges||new Set();
    const sig=JSON.stringify([g.nodes.filter(n=>!hide.has(n.id)).map(n=>[n.id,n.label,n.final,n.sub,n.x,n.y]), g.edges.filter(e=>!hide.has(e.from)&&!hide.has(e.to)&&!hideE.has(e.from+"→"+e.to)).map(e=>[e.from,e.to,e.label])]);
    if(sig!==this.sig){ this.el.innerHTML=graphMarkup(g,hide,hideE,hl.scale||this.scale); this.sig=sig; this.prevAct=new Set(); }
    this.paint(hl);
  }
  paint(hl){ const hn=hl.nodes||{}, he=hl.edges||{}; const svg=$("svg",this.el); if(!svg) return; const mk=svg.dataset.mk;
    $$("[data-n]",svg).forEach(n=>{ const c=hn[n.dataset.n]||""; const want="n "+c; if(n.getAttribute("class")!==want){ n.setAttribute("class",want); } });
    const nowAct=new Set();
    $$("[data-e]",svg).forEach(e=>{ const c=he[e.dataset.e]||""; e.setAttribute("class","e "+c); const p=$("path.ln",e);
      if(p){ const m=MKCLS.find(x=>c.includes(x))||"def"; p.setAttribute("marker-end",`url(#${mk}-${m})`); if(c.includes("act")) nowAct.add(e.dataset.e); } });
    if(hl.token!==false && !motionOff.matches) for(const k of nowAct){ const p=$(`.L-e [data-e="${CSS.escape(k)}"] path.ln`,svg); if(p) this.token(svg,p); }
    this.prevAct=nowAct; }
  token(svg,p){ const NS="http://www.w3.org/2000/svg"; const c=document.createElementNS(NS,"circle"); c.setAttribute("r","6"); c.setAttribute("class","token");
    const a=document.createElementNS(NS,"animateMotion"); const ms=Math.min(580,parseFloat($("#stage")?.style.getPropertyValue("--frame-ms"))||440);
    a.setAttribute("dur",ms+"ms");a.setAttribute("calcMode","spline");a.setAttribute("keyTimes","0;1");a.setAttribute("keySplines",".3 0 .24 1"); a.setAttribute("fill","freeze"); a.setAttribute("begin","indefinite"); a.setAttribute("path",p.getAttribute("d"));
    c.appendChild(a); $(".L-e",svg).appendChild(c); try{ a.beginElement(); }catch(e){} setTimeout(()=>c.remove(),ms+30); }
}
function gv(el,o){ return new GraphView(el,o); }
function staticGraph(el,g,hl={}){ const v=new GraphView(el); v.show(g,{...hl,token:false}); return v; }

/* BFS layered layout */
function layoutLayers(ids, edges, start, o={}){
  const dx=o.dx||150, dy=o.dy||110, adj={}; ids.forEach(i=>adj[i]=[]);
  edges.forEach(e=>{ if(adj[e.from] && !adj[e.from].includes(e.to)) adj[e.from].push(e.to); });
  const dist={}, order=[]; dist[start]=0; const q=[start];
  while(q.length){ const u=q.shift(); order.push(u); for(const v of adj[u]) if(dist[v]==null){ dist[v]=dist[u]+1; q.push(v);} }
  if(o.longest){ const onSt=new Set(), back=new Set(), vis=new Set();
    (function dfs(u){ vis.add(u); onSt.add(u); for(const v of adj[u]){ if(onSt.has(v)) back.add(u+">"+v); else if(!vis.has(v)) dfs(v); } onSt.delete(u); })(start);
    let ch=true, guard=0; while(ch && guard++<200){ ch=false; for(const u of order) for(const v of adj[u]) if(!back.has(u+">"+v) && v!==u && dist[v]<dist[u]+1){ dist[v]=dist[u]+1; ch=true; } }
    order.sort((a,b)=>dist[a]-dist[b]); }
  let maxd=Math.max(0,...Object.values(dist)); ids.forEach(i=>{ if(dist[i]==null){ dist[i]=++maxd; order.push(i);} });
  const layers={}; order.forEach(i=>{ (layers[dist[i]]=layers[dist[i]]||[]).push(i); });
  const pos={}; for(const Lk in layers){ const arr=layers[Lk]; arr.forEach((id,k)=>{ pos[id]={x:Lk*dx, y:(k-(arr.length-1)/2)*dy}; }); }
  return pos;
}

/* ===================== Tables / trees ===================== */
function table(headers, rows, o={}){
  let s=`<table class="t">`;
  if(headers) s+="<tr>"+headers.map((h,i)=>`<th class="${o.leftCols&&i<o.leftCols?'l':''}">${h}</th>`).join("")+"</tr>";
  rows.forEach((r,ri)=>{ s+=`<tr class="${o.hlRow===ri?'hl':''} ${o.click?'click':''}" data-r="${ri}">`+r.map((c,ci)=>{
      const cls=(o.cellCls&&o.cellCls(ri,ci))||""; const l=(o.leftCols&&ci<o.leftCols)?" l":""; return `<td class="${cls}${l}">${c}</td>`; }).join("")+"</tr>"; });
  return s+"</table>";
}
function renderTree(root, o={}){
  let gx=o.gx||54; const gy=o.gy||62; let leaf=0, maxDepth=0; const items=[];
  (function mw(n){ gx=Math.max(gx, textW(n.label,13)+22); (n.children||[]).forEach(mw); })(root);
  (function lay(n,d,key="r"){ n._branch=key; n._d=d; maxDepth=Math.max(maxDepth,d);
    if(!n.children||!n.children.length){ n._x=leaf++*gx; } else { n.children.forEach((c,i)=>lay(c,d+1,key+"."+i)); n._x=(n.children[0]._x+n.children[n.children.length-1]._x)/2; }
    n._y=d*gy; items.push(n); })(root,0);
  let lines="", boxes="";
  for(const n of items){ if(n.children) for(const c of n.children){ lines+=`<path data-link="${c._branch}" pathLength="1" class="tl ${c.lcls||""}" d="M ${n._x} ${n._y+14} C ${n._x} ${(n._y+c._y)/2}, ${c._x} ${(n._y+c._y)/2}, ${c._x} ${c._y-14}"/>`; }
    const w=Math.max(30,textW(n.label,13)+16);
    boxes+=`<g data-branch="${n._branch}" class="tn ${n.term?'term':''} ${n.cls||''}"><rect x="${n._x-w/2}" y="${n._y-14}" width="${w}" height="28" rx="8"/><text x="${n._x}" y="${n._y}">${esc(n.label)}</text></g>`; }
  const minx=Math.min(...items.map(n=>n._x-textW(n.label,13)/2-12)), maxx=Math.max(...items.map(n=>n._x+textW(n.label,13)/2+12));
  const W=maxx-minx+20, H=maxDepth*gy+48; const sc=(o.scale||1.2)*(document.body.classList.contains("theater")?1.55:1);
  return `<svg data-tree="" viewBox="${minx-10} -22 ${W} ${H}" style="width:${Math.min(W*sc, o.fit?99999:W*sc)}px;max-width:${o.nofit?"none":"100%"};${o.maxH?`max-height:${o.maxH}px;`:""}" xmlns="http://www.w3.org/2000/svg">${lines}${boxes}</svg>`;
}

/* ===================== Regular expressions ===================== */
const RE = {
  empty:{t:"empty"}, eps:{t:"eps"}, sym:c=>({t:"sym",c}),
  alt(a,b){ if(a.t==="empty") return b; if(b.t==="empty") return a; if(RE.str(a)===RE.str(b)) return a;
    if(a.t==="eps" && b.t==="star") return b; if(b.t==="eps" && a.t==="star") return a; return {t:"alt",a,b}; },
  cat(a,b){ if(a.t==="empty"||b.t==="empty") return RE.empty; if(a.t==="eps") return b; if(b.t==="eps") return a; return {t:"cat",a,b}; },
  star(a){ if(a.t==="empty"||a.t==="eps") return RE.eps; if(a.t==="star") return a; return {t:"star",a}; },
  prec(r){ return {alt:1,cat:2,star:3}[r.t]||4; },
  str(r){ switch(r.t){ case "empty": return "∅"; case "eps": return EPS; case "sym": return r.c;
    case "alt": return RE.str(r.a)+"+"+RE.str(r.b);
    case "cat": { const w=x=>RE.prec(x)<2?"("+RE.str(x)+")":RE.str(x); return w(r.a)+w(r.b); }
    case "star": { const s=RE.str(r.a); return r.a.t==="sym" ? s+"*" : "("+s+")*"; } } },
  parse(src){ const s=src.replace(/\s+/g,"").replace(/\|/g,"+"); let i=0; const peek=()=>s[i];
    function E(){ let r=T(); while(peek()==="+"){ i++; r={t:"alt",a:r,b:T()}; } return r; }
    function T(){ let r=null; while(i<s.length && peek()!=="+" && peek()!==")"){ const f=F(); r = r? {t:"cat",a:r,b:f} : f; } return r||RE.eps; }
    function F(){ let b=P(); while(peek()==="*"){ i++; b={t:"star",a:b}; } return b; }
    function P(){ const c=s[i++]; if(c==="("){ const r=E(); if(s[i]!==")") throw new Error("missing )"); i++; return r; }
      if(c==="ε") return RE.eps; if(c==="∅") return RE.empty; if(c===undefined) throw new Error("unexpected end");
      if("+*)".includes(c)) throw new Error("unexpected '"+c+"'"); return RE.sym(c); }
    const r=E(); if(i<s.length) throw new Error("unexpected '"+s[i]+"'"); return r; },
  syms(r,acc=new Set()){ if(r.t==="sym") acc.add(r.c); if(r.a) RE.syms(r.a,acc); if(r.b) RE.syms(r.b,acc); return acc; }
};
function reToENFA(r){ let n=0; const T=[]; const ns=()=>n++;
  function b(r){ const s=ns(), f=ns();
    switch(r.t){ case "eps": T.push([s,EPS,f]); break; case "empty": break; case "sym": T.push([s,r.c,f]); break;
      case "alt": { const A=b(r.a), B=b(r.b); T.push([s,EPS,A[0]],[s,EPS,B[0]],[A[1],EPS,f],[B[1],EPS,f]); break; }
      case "cat": { const A=b(r.a), B=b(r.b); T.push([s,EPS,A[0]],[A[1],EPS,B[0]],[B[1],EPS,f]); break; }
      case "star": { const A=b(r.a); T.push([s,EPS,A[0]],[A[1],EPS,A[0]],[A[1],EPS,f],[s,EPS,f]); break; } }
    return [s,f]; }
  const [s,f]=b(r); return {n, start:s, finals:[f], trans:T}; }
function eclose(nfa, S){ const st=[...S], seen=new Set(S); while(st.length){ const p=st.pop(); for(const [x,a,y] of nfa.trans) if(x===p && a===EPS && !seen.has(y)){ seen.add(y); st.push(y);} } return seen; }
function nfaMove(nfa, S, a){ const out=new Set(); for(const [x,b,y] of nfa.trans) if(S.has(x)&&b===a) out.add(y); return out; }
function sortSet(S, order){ return [...S].sort((x,y)=> order? order.indexOf(x)-order.indexOf(y) : (x<y?-1:x>y?1:0)); }
function subsetConstruct(nfa, alpha, useEps, order){
  const key=S=>sortSet(S,order).join(",");
  const start=useEps? eclose(nfa,[nfa.start]) : new Set([nfa.start]);
  const dstates=[{set:start,key:key(start)}], map={[key(start)]:0}, trans=[], steps=[]; let qi=0;
  while(qi<dstates.length){ if(dstates.length>100)throw Error("DFA exceeds 100 states. Simplify the input."); const D=dstates[qi]; const row=[];
    for(const a of alpha){ let M=nfaMove(nfa,D.set,a); const pre=new Set(M); if(useEps) M=eclose(nfa,[...M]);
      const k=key(M); let isNew=false; if(map[k]==null){ map[k]=dstates.length; dstates.push({set:M,key:k}); isNew=true; }
      trans.push([qi,a,map[k]]); row.push({a,to:map[k],isNew,move:pre}); }
    steps.push({from:qi,row}); qi++; }
  dstates.forEach(d=>{ d.final=[...d.set].some(s=>nfa.finals.includes(s)); d.list=sortSet(d.set,order); });
  return {dstates, trans, steps, alpha}; }
function dfaFromSubset(sc){ const d={}; sc.trans.forEach(([p,a,q])=>{ (d[p]=d[p]||{})[a]=q; });
  return {states:sc.dstates.map((_,i)=>i), alpha:sc.alpha, start:0, finals:new Set(sc.dstates.map((x,i)=>x.final?i:null).filter(x=>x!=null)), d}; }
function tableFill(dfa){ const S=dfa.states, marked=new Map(), rounds=[];
  const key=(p,q)=>(S.indexOf(p)<S.indexOf(q)? p+"|"+q : q+"|"+p);
  const r0=[]; for(let i=0;i<S.length;i++) for(let j=i+1;j<S.length;j++){ const p=S[i],q=S[j];
    if(dfa.finals.has(p)!==dfa.finals.has(q)){ marked.set(key(p,q),{round:0,why:"one accepting, one not",str:""}); r0.push(key(p,q)); } }
  rounds.push(r0); let changed=true, round=0;
  while(changed){ changed=false; round++; const rr=[];
    for(let i=0;i<S.length;i++) for(let j=i+1;j<S.length;j++){ const p=S[i],q=S[j], k=key(p,q); if(marked.has(k)) continue;
      for(const a of dfa.alpha){ const r=dfa.d[p][a], s=dfa.d[q][a]; if(r===s) continue; const m=marked.get(key(r,s));
        if(m && m.round<round){ marked.set(k,{round,why:`on '${a}' → {${r}, ${s}} already marked`,str:a+m.str}); rr.push(k); changed=true; break; } } }
    if(rr.length) rounds.push(rr); }
  return {marked, rounds, key}; }

/* ===================== PDA engine ===================== */
const DISP={Z:"Z₀", X:"X₀"}; const symD=s=>DISP[s]||s;
const stackStr=st=>st.length? st.map(symD).join("") : EPS;
function pdaLabel(t){ return `${t.a}, ${symD(t.X)}/${t.push.length? t.push.map(symD).join(""):EPS}`; }
function deltaStr(t){ return `δ(${subq(t.q)}, ${t.a}, ${symD(t.X)}) ∋ (${subq(t.p)}, ${t.push.length? t.push.map(symD).join(""):EPS})`; }
function runPDA(pda, input, mode="F", o={}){
  const w=[...input], maxNodes=o.maxNodes||600, maxStack=o.maxStack||(w.length*2+8);
  const nodes=[{q:pda.start,i:0,st:[pda.Z0],parent:-1,t:null,depth:0}]; let accept=-1, truncated=false; const seen=new Set();
  for(let k=0;k<nodes.length;k++){ const nd=nodes[k];
    const acc = nd.i===w.length && (mode==="F"? pda.finals.includes(nd.q) : nd.st.length===0);
    if(acc){ nd.acc=true; if(accept<0) accept=k; if(o.stopAtAccept) break; continue; }
    if(!nd.st.length){ nd.dead=true; continue; } let kids=0;
    for(const t of pda.delta){ if(t.q!==nd.q || t.X!==nd.st[0]) continue; if(t.a!==EPS && t.a!==w[nd.i]) continue;
      const st=t.push.concat(nd.st.slice(1)); if(st.length>maxStack) continue;
      const ni=nd.i+(t.a===EPS?0:1); const sig=t.p+"|"+ni+"|"+st.join("");
      if(o.dedupe && seen.has(sig)) continue; seen.add(sig);
      if(nodes.length>=maxNodes){ truncated=true; break; }
      nodes.push({q:t.p,i:ni,st,parent:k,t,depth:nd.depth+1}); kids++; }
    if(!kids) nd.dead=true; }
  const path=[]; if(accept>=0){ let k=accept; while(k>=0){ path.unshift(k); k=nodes[k].parent; } }
  return {nodes, accept, path, truncated, w}; }
function idStr(nd, w){ const rest=w.slice(nd.i).join(""); return `(${subq(nd.q)}, ${rest||EPS}, ${stackStr(nd.st)})`; }
function stackHTML(st, label="stack"){ if(!st.length) return `<div class="stackviz"><div class="lab">${label} · top ↑</div><div class="empty">empty</div></div>`;
  return `<div class="stackviz"><div class="lab">${label} · top ↑</div>${st.map((s,i)=>`<div class="s ${i===0?'top':''}">${esc(symD(s))}</div>`).join("")}</div>`; }
function T(q,a,X,p,push){ return {q,a,X,p,push: push===""||push===EPS? [] : [...push]}; }
function pdaGraph(pda, pos, o={}){
  return { nodes: pda.states.map(s=>({id:s,label:subq(s),x:pos[s][0],y:pos[s][1],start:s===pda.start,final:pda.finals.includes(s)})),
    edges: pda.delta.map(t=>({from:t.q,to:t.p,label:pdaLabel(t),loop:(o.loops||{})[t.q],curve:(o.curves||{})[t.q+"→"+t.p]})), multiline:true }; }
function bestPath(res){ if(res.path.length) return res.path; let b=0;
  res.nodes.forEach((n,k)=>{ const m=res.nodes[b]; if(n.i>m.i || (n.i===m.i && n.depth>m.depth)) b=k; });
  const p=[]; let k=b; while(k>=0){ p.unshift(k); k=res.nodes[k].parent; } return p; }
function isDeterministic(pda){ const issues=[];
  for(let i=0;i<pda.delta.length;i++) for(let j=i+1;j<pda.delta.length;j++){ const s=pda.delta[i], t=pda.delta[j]; if(s.q!==t.q || s.X!==t.X) continue;
    if(s.a===t.a) issues.push(`δ(${subq(s.q)}, ${s.a}, ${symD(s.X)}) has two moves`);
    else if(s.a===EPS || t.a===EPS){ const inp=s.a===EPS? t.a : s.a; issues.push(`δ(${subq(s.q)}, ε, ${symD(s.X)}) and δ(${subq(s.q)}, ${inp}, ${symD(s.X)}) both defined`); } }
  return uniq(issues); }
/* ID tree, pruned to the accepting/best path plus its immediate siblings (keeps it small and fast) */
function idTreeFocused(res, path, upto, o={}){
  const kids=res.nodes.map(()=>[]); res.nodes.forEach((n,k)=>{ if(n.parent>=0) kids[n.parent].push(k); });
  const on=new Set(path.slice(0,upto+1)); const onFull=new Set(path); const limit=o.limit||48; let count=0;
  function mk(k,depth){ count++; const n=res.nodes[k];
    const o2={label:idStr(n,res.w), cls: k===path[upto]? (n.acc?"ok":"hl") : on.has(k)?"hl" : n.acc?"ok" : n.dead?"dead":"", children:[], lcls:on.has(k)?"hl":""};
    if(onFull.has(k) && path.indexOf(k)<upto){ for(const c of kids[k]){ if(count>=limit) break; if(onFull.has(c)) o2.children.push(mk(c,depth+1)); else o2.children.push(leaf(c)); } }
    return o2; }
  function leaf(k){ count++; const n=res.nodes[k]; const hasKids=kids[k].length>0; return {label:idStr(n,res.w)+(hasKids&&!n.acc?" …":""), cls:n.acc?"ok":n.dead?"dead":"dead", children:[]}; }
  return mk(path[0],0); }

/* ===================== CFG helpers ===================== */
function parseCFG(text, o={}){ const P={}, order=[]; let start=null;
  for(let line of text.split("\n")){ line=line.trim(); if(!line||line.startsWith("#")) continue;
    const m=line.split(/->|→/); if(m.length<2) throw new Error("bad line: "+line);
    const A=m[0].trim(); if(!start) start=A; if(!P[A]){P[A]=[];order.push(A);}
    for(let alt of m.slice(1).join("->").split("|")){ alt=alt.trim();
      let syms=(alt===EPS||alt==="eps"||alt==="")? [] : (o.spaced||/\s/.test(alt)? alt.split(/\s+/) : [...alt]);
      syms=syms.filter(s=>s!==EPS&&s!=="eps"); P[A].push(syms); } }
  if(!start) throw new Error("empty grammar");
  return {P, order, start, isNT:s=>P[s]!=null}; }
function cfgText(G, A){ return `${A} → ${G.P[A].map(r=>r.length?r.join(" "):EPS).join(" | ")}`; }
function enumerateTrees(G, start, toks, cap=60){ const memo=new Map(), busy=new Set();
  function trees(A,i,j){ const k=A+"|"+i+"|"+j; if(memo.has(k)) return memo.get(k); if(busy.has(k)) return []; busy.add(k);
    let res=[]; if(!G.isNT(A)){ res=(j===i+1 && toks[i]===A)? [{label:A,term:true}] : []; }
    else for(const rhs of G.P[A]){ for(const kids of match(rhs,0,i,j)){ res.push({label:A,children:kids}); if(res.length>=cap) break; } if(res.length>=cap) break; }
    busy.delete(k); memo.set(k,res); return res; }
  function match(rhs,p,i,j){ if(p===rhs.length) return i===j? [[]] : []; const need=rhs.length-p; if(j-i<need) return [];
    const out=[]; for(let e=i+1;e<=j-(need-1);e++){ const L=trees(rhs[p],i,e); if(!L.length) continue; const R=match(rhs,p+1,e,j);
      for(const l of L) for(const r of R){ out.push([l,...r]); if(out.length>=cap) return out; } } return out; }
  return trees(start,0,toks.length); }
function leftmostDerivation(tree){ const forms=[]; let fr=[tree]; forms.push({form:fr.map(n=>n.label)});
  while(true){ const idx=fr.findIndex(n=>!n.term && n.children && n.children.length); if(idx<0) break;
    const n=fr[idx]; fr=[...fr.slice(0,idx),...n.children,...fr.slice(idx+1)]; forms.push({form:fr.map(n=>n.label), rule:`${n.label} → ${n.children.map(c=>c.label).join(" ")}`}); }
  return forms; }
function preorderInternal(t, acc=[]){ if(t.children&&t.children.length){ acc.push(t); t.children.forEach(c=>preorderInternal(c,acc)); } return acc; }
function growTree(t, k){ const order=preorderInternal(t); const shown=new Set(order.slice(0,k)); const cur=order[k-1];
  function cp(n){ const c={label:n.label, term:n.term, cls: (cur&&cur.children&&cur.children.includes(n))?"hl":(n.cls||"")}; if(shown.has(n)) c.children=n.children.map(cp); return c; }
  return cp(t); }
function formStr(f){ return f.join(" "); }

/* ===================== Page helpers ===================== */
function narr(id){ return `<div class="narr"><div class="ic">i</div><div class="txt" id="${id}"></div></div>`; }
function legend(items){ return `<div class="legend">${items.map(([c,t])=>`<span><i style="background:var(${c})"></i>${t}</span>`).join("")}</div>`; }
function tapeHTML(chars, o={}){ return `<div class="tapewrap"><div class="tape ${o.big?'big':''} ${o.compact?'compact':''}">${chars.map((c,i)=>`<div class="c ${(o.cls&&o.cls(i))||''}">${esc(c===""?EPS:c)}</div>`).join("")}</div></div>`; }
function jflapHTML(steps){ return `<div class="jflap"><ol>${steps.map(s=>`<li>${s}</li>`).join("")}</ol></div>`; }
/* sim layout: stage with optional view switch + inspector with tabs */
function layout({toolbar="", views, tabs}){
  const seg = views.length>1? `<div class="seg" data-grp="v">${views.map((v,i)=>`<button data-pane="${v.id}" class="${i?'':'on'}"><span class="n">${i+1}</span>${v.label}</button>`).join("")}</div>` : "";
  return `<div class="sim">
    <section class="stage">${seg||toolbar?`<div class="stage-head">${seg}${views.length>1&&toolbar?"":""}</div>`:""}
      ${toolbar?`<div class="toolbar">${toolbar}</div>`:""}
      ${views.map((v,i)=>`<div class="pane" data-grp="v" data-id="${v.id}" ${i?'hidden':''}>${v.html}</div>`).join("")}
    </section>
    <aside class="insp"><div class="tabs" data-grp="t">${tabs.map((t,i)=>`<button data-pane="${t.id}" class="${i?'':'on'}">${t.label}</button>`).join("")}</div>
      <div class="body">${tabs.map((t,i)=>`<div class="pane" data-grp="t" data-id="${t.id}" ${i?'hidden':''}>${t.html}</div>`).join("")}</div></aside>
  </div>`;
}
function wire(el){
  $$("[data-grp] [data-pane]",el).forEach(b=>b.addEventListener("click",()=>switchPane(el,b.closest("[data-grp]").dataset.grp,b.dataset.pane)));
}
function switchPane(el, grp, id){
  $$(`[data-grp="${grp}"] > [data-pane]`,el).forEach(b=>b.classList.toggle("on",b.dataset.pane===id));
  $$(`.pane[data-grp="${grp}"]`,el).forEach(p=>p.hidden = p.dataset.id!==id);
  pauseHidden(); const vis=Players.all.find(p=>p.visible() && $(`.pane[data-grp="${grp}"][data-id="${id}"]`,el)?.contains(p.host)); if(vis) Players.last=vis;
  el.dispatchEvent(new CustomEvent("pane",{detail:{grp,id}}));
}
function toast(msg){ const t=document.createElement("div"); t.className="toast"; t.textContent=msg; document.body.appendChild(t); setTimeout(()=>t.remove(),1800); }
function togglePresent(){ if(window.innerWidth<=1000){ document.body.classList.toggle("navopen"); return; } if(document.body.classList.contains("theater")){document.body.classList.toggle("showIndex");return} document.body.classList.toggle("present"); toast(document.body.classList.contains("present")?"Presentation mode: press F to exit":"Presentation mode off"); }

/* ============================== SET 1 ============================== */

/* shared: subset construction page (2.I and 3.I) */
function subsetPage(el, cfg, jflap){
  const {nfa, alpha, pos, useEps}=cfg; const name=i=>String.fromCharCode(65+i);
  const nfaG={nodes:nfa.states.map(s=>({id:s,label:subq(s),x:pos[s][0],y:pos[s][1],start:s===nfa.start,final:nfa.finals.includes(s)})),
    edges:nfa.trans.map(([p,a,q])=>({from:p,to:q,label:a,loop:(cfg.loops||{})[p]}))};
  const sc=subsetConstruct(nfa,alpha,useEps,nfa.states);
  const dpos=layoutLayers(sc.dstates.map((_,i)=>i), sc.trans.map(([p,a,q])=>({from:p,to:q})), 0, {dx:cfg.dx||200, dy:cfg.dy||120});
  if(cfg.dpos) Object.assign(dpos, cfg.dpos(sc));
  const sub=i=>sc.dstates[i].list.length? setStr(sc.dstates[i].list) : "∅";
  const dfaG={nodes:sc.dstates.map((d,i)=>({id:i,label:name(i),sub:sub(i),x:dpos[i].x,y:dpos[i].y,start:i===0,final:d.final})),
    edges:sc.trans.map(([p,a,q])=>({from:p,to:q,label:a,loop:(cfg.dloops||{})[p]||"top",curve:(cfg.dcurve||{})[p+"→"+q]}))};
  const NA=useEps?"ε-NFA":"NFA";
  el.innerHTML=layout({
    views:[{id:"b",label:"Build the DFA",html:`<div><h4>${NA} · ${cfg.nfaTitle||""}</h4><div class="vp sm" id="ss-n"></div></div>
        <div><div class="row"><h4 style="margin:0">DFA by subset construction</h4><span class="chip a" id="ss-cnt"></span><span class="grow"></span>${legend([["--set","NFA states in the subset"],["--act","DFA state being expanded"],["--accent","new transition"]])}</div><div class="vp tall" id="ss-d" style="margin-top:8px"></div></div>
        ${narr("ss-cap")}<div id="ss-step"></div>`},
      {id:"r",label:"Run a string",html:`<div class="toolbar"><label class="l">w</label><input type="text" id="ss-w" value="${esc(cfg.word)}" style="width:160px"><button class="pri" id="ss-go">Run</button><span class="small muted">The set of NFA states always equals the DFA's single state.</span></div>
        <div id="ss-rtape"></div><div class="cols2"><div><h4>${NA}: all possible states</h4><div class="vp sm" id="ss-rn"></div></div><div><h4>DFA: one state</h4><div class="vp sm" id="ss-rd"></div></div></div>
        ${narr("ss-rcap")}<div id="ss-rstep"></div>`}],
    tabs:[{id:"t",label:"δ<sub>D</sub> table",html:`<div id="ss-t" class="tscroll"></div>`},
      {id:"n",label:"δ<sub>N</sub>",html:`<div id="ss-nt"></div>${useEps?`<h4>ε-closures</h4><div id="ss-ec"></div>`:""}`},
      {id:"r",label:"Rule",html:`<div class="math">${useEps?"q<sub>D</sub> = ECLOSE(q₀)\nδ<sub>D</sub>(S, a) = ECLOSE( ⋃<sub>p∈S</sub> δ<sub>N</sub>(p, a) )":"q<sub>D</sub> = {q₀}\nδ<sub>D</sub>(S, a) = ⋃<sub>p∈S</sub> δ<sub>N</sub>(p, a)"}\nF<sub>D</sub> = { S | S ∩ F<sub>N</sub> ≠ ∅ }</div><p class="small muted">HMU §2.3.5${useEps?", §2.5.5":""}. Only subsets reachable from the start are built ("lazy" construction).</p>`},
      {id:"j",label:"JFLAP",html:jflapHTML(jflap)}]});
  wire(el);
  const GN=gv($("#ss-n",el)), GD=gv($("#ss-d",el));
  const nalpha=useEps?[...alpha,EPS]:alpha;
  $("#ss-nt",el).innerHTML=table(["state",...nalpha], nfa.states.map(s=>[(s===nfa.start?"→ ":"")+(nfa.finals.includes(s)?"*":"")+subq(s), ...nalpha.map(a=>{ const t=nfa.trans.filter(x=>x[0]===s&&x[1]===a).map(x=>x[2]); return t.length?setStr(t):"∅"; })]));
  if(useEps) $("#ss-ec",el).innerHTML=table(["q","ECLOSE(q)"], nfa.states.map(s=>[subq(s), setStr(sortSet(eclose(nfa,[s]),nfa.states))]));
  const frames=[]; const known=new Set([0]); const edges=new Set();
  if(useEps) nfa.states.forEach(s=>frames.push({ec:s,known:new Set(known),edges:new Set(edges),msg:`ECLOSE(${subq(s)}): follow ε-arrows from ${subq(s)} → <b>${setStr(sortSet(eclose(nfa,[s]),nfa.states))}</b>`}));
  frames.push({proc:0,known:new Set(known),edges:new Set(edges),nset:sc.dstates[0].set,msg:`Start state of the DFA: A = ${useEps?"ECLOSE(q₀)":"{q₀}"} = <b>${sub(0)}</b>`});
  for(const st of sc.steps){ for(const r of st.row){ const ek=st.from+"→"+r.to; edges.add(ek+"|"+r.a); const wasNew=!known.has(r.to); known.add(r.to);
      const moveTxt=setStr(sortSet(r.move,nfa.states));
      frames.push({proc:st.from,sym:r.a,to:r.to,newE:ek,isNew:wasNew,known:new Set(known),edges:new Set(edges),nset:sc.dstates[st.from].set,
        msg:`δ<sub>D</sub>(${name(st.from)}, <b>${r.a}</b>) = ${useEps?`ECLOSE(${moveTxt})`:moveTxt} = <b>${sub(r.to)}</b> → ${wasNew?`<span class="verdict mid">new state ${name(r.to)}</span>`:`existing state ${name(r.to)}`}`}); } }
  frames.push({done:true,known,edges,msg:`<span class="verdict ok">done</span> <b>${sc.dstates.length}</b> DFA states from ${nfa.states.length} NFA states. Accepting = subsets containing ${nfa.finals.map(subq).join(", ")}: ${sc.dstates.map((d,i)=>d.final?name(i):null).filter(Boolean).join(", ")}.${cfg.doneNote||""}`});
  new Player($("#ss-step",el),{frames:frames.length,speed:1000,render:i=>{ const f=frames[i];
    const hide=new Set(sc.dstates.map((_,k)=>k).filter(k=>!f.known.has(k)));
    const g={...dfaG,nodes:dfaG.nodes.map(n=>({...n,final:f.done?n.final:false})),edges:dfaG.edges.filter(e=>f.edges.has(e.from+"→"+e.to+"|"+e.label))};
    const hn={}; if(f.proc!=null) hn[f.proc]="act"; if(f.to!=null&&f.to!==f.proc) hn[f.to]=f.isNew?"set":""; if(f.done) sc.dstates.forEach((d,k)=>{ if(d.final) hn[k]="ok"; });
    GD.show(g,{nodes:hn,edges:f.newE?{[f.newE]:"new"}:{},hide,token:false});
    const nh={}; if(f.nset) f.nset.forEach(s=>nh[s]="set"); if(f.ec){ eclose(nfa,[f.ec]).forEach(s=>nh[s]="set"); nh[f.ec]="act"; }
    GN.show(nfaG,{nodes:nh,token:false});
    $("#ss-cap",el).innerHTML=f.msg; $("#ss-cnt",el).textContent=`${f.known.size} state${f.known.size>1?"s":""}`;
    const rowIdx=[...f.known].sort((a,b)=>a-b);
    const rows=rowIdx.map(k=>[(k===0?"→ ":"")+(f.done&&sc.dstates[k].final?"*":"")+name(k), sub(k), ...alpha.map(a=>{ const t=sc.trans.find(x=>x[0]===k&&x[1]===a); return t&&f.edges.has(k+"→"+t[2]+"|"+a)? name(t[2]) : ""; })]);
    $("#ss-t",el).innerHTML=table(["DFA","subset",...alpha.map(a=>"on "+a)],rows,{cellCls:(r,c)=>(rowIdx[r]===f.proc&&c===2+alpha.indexOf(f.sym))?"hl":(f.isNew&&rowIdx[r]===f.to&&c<2)?"newc":""}); }});
  const RN=gv($("#ss-rn",el)), RD=gv($("#ss-rd",el)); let rs;
  function runW(){ const w=[...$("#ss-w",el).value.trim()]; if(w.some(c=>!alpha.includes(c))||w.length>256)return toast("Use up to 256 symbols from "+alpha.join(", ")); const fr=[]; let S=useEps?eclose(nfa,[nfa.start]):new Set([nfa.start]); let d=0;
    fr.push({S:new Set(S),d,k:0}); for(let k=0;k<w.length;k++){ S=nfaMove(nfa,S,w[k]); if(useEps) S=eclose(nfa,[...S]); const t=sc.trans.find(x=>x[0]===d&&x[1]===w[k]); const pd=d; d=t[2]; fr.push({S:new Set(S),d,pd,k:k+1,c:w[k]}); }
    if(rs) rs.destroy();
    rs=new Player($("#ss-rstep",el),{frames:fr.length,speed:850,render:i=>{ const f=fr[i]; const end=i===fr.length-1; const acc=sc.dstates[f.d].final;
      const nh={}; f.S.forEach(s=>nh[s]=end?(acc?"ok":"bad"):"set"); RN.show(nfaG,{nodes:nh,token:false});
      RD.show(dfaG,{nodes:{[f.d]:end?(acc?"ok":"bad"):"act"},edges:f.pd!=null?{[f.pd+"→"+f.d]:"act"}:{}});
      $("#ss-rtape",el).innerHTML=tapeHTML(w.length?w:[""],{big:true,cls:k=>k<f.k-1?"done":k===f.k-1?"cur head":""});
      $("#ss-rcap",el).innerHTML=`${i?`After reading '<b>${f.c}</b>': `:"Start: "}NFA could be in <b style="color:var(--set)">${setStr(sortSet(f.S,nfa.states))}</b>; DFA is in <b style="color:var(--act)">${name(f.d)}</b> = ${sub(f.d)}.`+(end?` ${acc?'<span class="verdict ok">accepted</span>':'<span class="verdict bad">rejected</span>'}`:""); }}); }
  $("#ss-go",el).onclick=runW; $("#ss-w",el).onkeydown=e=>{ if(e.key==="Enter") runW(); }; runW();
}

/* ---------- 2.I NFA -> DFA ---------- */
/* ---------- 3.IV NPDA for ww^R ---------- */
const WWR={states:["q0","q1","q2"],start:"q0",Z0:"Z",finals:["q2"],delta:[
  T("q0","0","Z","q0","0Z"),T("q0","1","Z","q0","1Z"),T("q0","0","0","q0","00"),T("q0","0","1","q0","01"),T("q0","1","0","q0","10"),T("q0","1","1","q0","11"),
  T("q0",EPS,"Z","q1","Z"),T("q0",EPS,"0","q1","0"),T("q0",EPS,"1","q1","1"),T("q1","0","0","q1",""),T("q1","1","1","q1",""),T("q1",EPS,"Z","q2","Z")]};
const WWRpos={q0:[0,0],q1:[300,0],q2:[560,0]};




