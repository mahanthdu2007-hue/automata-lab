const walkthroughs={
"2-1":[
"q₀~Start with one active state.|a~Follow every edge labelled a.|{q₀,q₁}~Retain both possible destinations.",
"{q₀}~The initial set.|A~Give it a short name.|{q₀,q₁}~A different subset.|B~Give it a distinct name.",
"B~Expand the subset containing q₀ and q₁.|b~Combine their b moves.|{q₀,q₂}~Record this destination as one DFA state.",
"a~Reach q₀ and q₁.|ab~Reach q₀ and q₂.|abb~Reach q₀ and q₃.|Accept~The subset contains a final state."
],
"2-2":[
"q₀~Begin at the start.|q₁~Read a.|q₂~Read b and reach a final state.|ab~One accepted word proves non-emptiness.",
"Reachable~Can the start reach this state?|Productive~Can it reach a final state?|Useful~Keep states passing both tests.",
"ab~Enter the accepting state.|abb~Traverse the b loop once.|abbb~Traverse it twice.|∞~Each traversal produces a longer accepted word.",
"q₀~Start here.|b · q₀~The first b loops.|a · q₁~Read a.|b · q₂~End in a final state."
],
"2-3":[
"id~Begin with one operand.|id + id~Add a second operand.|id + id * id~Two operators allow two candidate roots.",
"+~Choose addition as the root.|id~Its left child is an operand.|id * id~Its right child is a product.",
"*~Choose multiplication as the root.|id + id~The left child is a sum.|id~The right child is an operand.",
"E~Addition combines expressions and terms.|T~Multiplication combines terms and factors.|F~An identifier is a factor.",
"Root +~One tree evaluates the product first.|Root *~The other evaluates the sum first.|Same leaves~Both spell id + id * id.|Ambiguous~Two distinct trees prove the claim."
],
"2-4":[
"aabbcc~Position the head at the first a.|Xabbcc~Replace it with X.",
"Xabbcc~Search for the first unmarked b.|XaYbcc~Write Y and search for c.|XaYbZc~Write Z to finish the triple.",
"XaYbZc~Move left to X.|XXYbZc~Mark the second a.|XXYYZc~Mark the second b.|XXYYZZ~Mark the final c.",
"XX~The a block is marked.|YY~Check the b markers.|ZZ~Check the c markers.|B · q₅~Read blank and accept."
],
"2-5":[
"S → aSB~Read a and leave another S.|S → aB~Read the last a.|B → b~Consume a matching b.",
"aabb~Start with the entire word unread.|S~Place S on the stack.|a~The first terminal decides which rules can apply.",
"S~Top of stack is on the left.|SB~Read a using S → aSB.|BB~Read the next a using S → aB.",
"BB~Two b symbols remain.|B~Read b and pop one B.|ε~Read the last b and empty the stack."
],
};
const lessonChecks={
"2-1":"A subset has one final state and two nonfinal states. Does it accept?|Yes|No|0|One accepting NFA branch is sufficient.",
"2-2":"Does an unreachable loop prove infiniteness?|Yes|No|1|A useful loop must be reachable and lead to acceptance.",
"2-3":"What proves grammar ambiguity?|Two different words|Two trees for one word|1|Distinct parse trees must have the same terminal yield.",
"2-4":"Would aabbc pass the triple check?|No|Yes|0|The second a and b have no matching c.",
"2-5":"How many terminals does one GNF production begin with?|One|Two|0|A nonempty GNF right side starts with one terminal followed by variables.",
};
for(const lesson of SIMS){
 if(lesson.guideFrames){
   walkthroughs[lesson.id]=lesson.guideFrames;
   lessonChecks[lesson.id]=lesson.quiz;
 }
}
function animateLesson(panel,id,index,finalStep){
 const frames=(Array.isArray(walkthroughs[id][index])?walkthroughs[id][index]:walkthroughs[id][index].split("|")).map(pair=>pair.split("~"));
 const worked=$(".worked",panel);
 const box=document.createElement("div");
 box.className="examplePlayer";
 box.innerHTML=`<div class="exampleBar"><span>Worked example</span><button class="exPrev" aria-label="Previous example frame">${deckIcon("prev")}</button><button class="exPlay"></button><button class="exNext" aria-label="Next example frame">${deckIcon("next")}</button></div>
 <div class="sequence">${frames.map(([symbol],k)=>`<button type="button" title="Explore frame ${k+1}">${esc(symbol)}</button>`).join("")}</div>
 <div class="exCaption"></div>`;
 panel.prepend(box);
 if(worked)box.append(worked);
 const nodes=$$(".sequence button",box),toggle=$(".exPlay",box),caption=$(".exCaption",box);
 let current=0,timer,playing=!motionOff.matches;
 function paint(k){
   clearTimeout(timer);
   const previous=current;
   current=(k+frames.length)%frames.length;
   nodes.forEach((n,j)=>{
     n.classList.toggle("past",j<current);
     n.setAttribute("aria-pressed",j===current);
   });
   caption.innerHTML=`<small>${current+1} / ${frames.length}</small><span>${esc(frames[current][1])}</span>`;
   toggle.innerHTML=deckIcon(playing?"pause":"play")+(playing?"Pause":"Play");
   const delay=current===frames.length-1?3500:2600;
   const sequence=$(".sequence",box);
   sequence.querySelectorAll(".travelDot,.timeLine").forEach(n=>n.remove());
   if(!motionOff.matches&&!document.hidden){
     if(playing){
       const bar=document.createElement("i");
       bar.className="timeLine";sequence.append(bar);
       bar.animate([{transform:"scaleX(0)"},{transform:"scaleX(1)"}],{duration:delay,fill:"forwards"});
     }
     if(previous!==current&&Math.abs(previous-current)===1){
       const a=nodes[previous],b=nodes[current],dot=document.createElement("i");
       const x=a.offsetLeft+a.offsetWidth/2,y=a.offsetTop+a.offsetHeight/2;
       const u=b.offsetLeft+b.offsetWidth/2,v=b.offsetTop+b.offsetHeight/2;
       dot.className="travelDot";sequence.append(dot);
       dot.animate([{transform:`translate(${x}px,${y}px)`,opacity:0},
         {transform:`translate(${(x+u)/2}px,${(y+v)/2-5}px)`,opacity:1},
         {transform:`translate(${u}px,${v}px)`,opacity:0}],{duration:510,easing:"ease-in-out"}).onfinish=()=>dot.remove();
     }
   }
   if(playing&&!document.hidden)timer=setTimeout(()=>paint(current+1),delay);
 }
 function pick(k){playing=false;paint(k)}
 nodes.forEach((n,j)=>n.onclick=()=>pick(j));
 $(".exPrev",box).onclick=()=>pick(current-1);
 $(".exNext",box).onclick=()=>pick(current+1);
 toggle.onclick=()=>{playing=!playing;paint(current)};
 const visibility=()=>paint(current);
 const reduce=()=>{if(motionOff.matches)pick(current)};
 document.addEventListener("visibilitychange",visibility);
 motionOff.addEventListener("change",reduce);
 paint(0);
 if(finalStep){
   const [question,a,b,correct,why]=lessonChecks[id].split("|");
   const check=document.createElement("div");
   check.className="knowledge";
   check.innerHTML=`<h4>Quick check</h4><strong>${esc(question)}</strong><div><button>${esc(a)}</button><button>${esc(b)}</button></div><p role="status"></p>`;
   panel.append(check);
   const options=$$("button",check);
   options.forEach((n,j)=>n.onclick=()=>{
     pick(current);
     options.forEach(o=>o.className="");
     const ok=j===Number(correct);
     n.className=ok?"correct":"retry";
     $("p",check).textContent=(ok?"Correct. ":"Try again. ")+why;
   });
 }
 return ()=>{clearTimeout(timer);document.removeEventListener("visibilitychange",visibility);motionOff.removeEventListener("change",reduce)};
}

