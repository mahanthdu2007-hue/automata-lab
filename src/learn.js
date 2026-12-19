// Each row is a selectable sequence of frames for a single teaching step.
// A frame pairs a symbol or configuration with the operation it illustrates.
const walkthroughs={
"1-1":[
"S~Start with an empty token.|c~Read a letter.|ID~Enter the identifier state.",
"c~Start the name.|co~Another letter keeps the same state.|count~Continue through the letters.|count1~A digit can extend a name.",
"count1~The name is complete.|≥~Start a comparison token.|10~Read a number.",
"if~Scan a name.|keyword~The whole word is reserved.|if2~The digit changes the name.|identifier~No reserved word matches."
],
"1-2":[
"A~Start here.|a~Consume a on the first edge.|B~Visit the middle state.|b~Consume b on the second edge.|C~Reach the destination.",
"ab~Skip the loop.|axb~Visit the loop once.|axxb~Visit it twice.|ax*b~Allow any number of visits.",
"c~Keep the direct edge.|ax*b~Keep paths through B.|c + ax*b~Either route reaches C.",
"L₁~Words reaching the first final state.|L₂~Words reaching the other final state.|L₁ ∪ L₂~Accept a word from either set."
],
"1-3":[
"if b then~Open an outer condition.|if b then a~Nest a second condition.|else a~Which condition owns this branch?",
"outer if~The outer condition has no else.|inner if~The inner condition is still open.|inner else~Attach to the nearest if.",
"outer if~Leave the outer condition open.|inner if~Finish the inner statement without an else.|outer else~Attach to the first if instead.",
"M~A matched statement has no open if.|U~An unmatched statement has an open if.|S~Use the two categories to enforce the nearest match."
],
"1-4":[
"q₂~The original machine is in a final state.|ε~The input has been consumed.|Z~Final-state acceptance allows this symbol to remain.",
"X~Place a fresh marker at the bottom.|ZX~Push the old bottom above it.|Z~Resume the original machine with Z on top.",
"q₂ · ZX~The original PDA accepts.|ε~Change state without reading input.|p · X~Pop Z and enter the drain.",
"p · X~Only the new marker remains.|p · ε~Pop X without consuming input.|Accept~Both input and stack are empty."
],
"1-5":[
"S → AB~Split into two variables.|A → a~Generate the first terminal.|B → b~Generate the second terminal.",
"a~Look up the first letter.|{A}~A generates a.|b~Look up the second letter.|{B}~B generates b.",
"{A}~Read the left cell.|{B}~Read the right cell.|AB~Combine them in order.|{S}~S has the production S → AB.",
"ab~Take the whole input span.|{S}~Inspect the top cell.|Accept~It contains the start variable."
],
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
"3-1":[
"q₀~Start without consuming input.|q₁~Follow the first ε edge.|q₂~Follow the second ε edge.",
"{q₀}~Include the start itself.|{q₀,q₁}~Add its ε neighbour.|{q₀,q₁,q₂}~The closure includes a final state.",
"A~Start from the entire closure.|{q₁}~Read b before taking ε moves.|{q₁,q₂}~Close again to obtain B.",
"B~Start in the second subset.|a~There is no move on a.|∅~Enter the empty subset.|∅~Every further symbol stays here."
],
"3-2":[
"n = 4~Use four as an example pumping length.|≤ 4~The prefix xy lies in the first four symbols.|≥ 1~The loop y must contain a symbol.",
"0000~Write four zeros.|1111~Append four ones.|00001111~The two counts agree.",
"x = 0~Keep one leading zero.|y = 00~Choose two zeros as the loop.|z = 01111~Keep the rest unchanged.",
"00001111~Start with equal blocks.|y⁰ = ε~Remove the two loop symbols.|001111~Only two zeros remain.|2 ≠ 4~The pumped word fails."
],
"3-3":[
"S~Begin with the start symbol.|a~Inspect the next input symbol.|aSb~Choose the rule beginning with a.",
"aSb~This alternative begins with a.|ε~The other can disappear.|{a,ε}~Combine both possibilities.",
"$~The start may end the input.|b~In aSb, b follows S.|{b,$}~Both symbols belong to FOLLOW.",
"a~Expand S to aSb.|b~Use the empty production.|$~Use the empty production at the end.",
"S~Start the derivation.|aSb~Expand once.|aaSbb~Expand again.|aabb~Replace the remaining S with ε."
],
"3-4":[
"1001~Read the candidate palindrome.|10~Choose the first half.|01~The rest reverses the prefix.",
"Z~The bottom marker.|1Z~Push the first digit.|01Z~Push the second digit on top.",
"q₀~The stack contains 01Z.|ε~Switch without reading a digit.|q₁~The remaining input is still 01.",
"01Z~Match the next 0.|1Z~Match the next 1.|Z~Only the marker remains.|q₂~Input exhausted. Accept."
],
"3-5":[
"aa~Count two a symbols.|bb~Count two b symbols.|c~The last block is unrestricted.|2 = 2~The first language accepts.",
"bb~Count two b symbols.|c~Count one c.|2 ≠ 1~The second language rejects.",
"aabbcc~Try a new word.|a = b~The first two counts agree.|b = c~The last two counts agree.|Accept~Both tests pass.",
"aaabbbccc~Start with three equal blocks.|ab~Remove a pair across one boundary.|aabbccc~The third block stays longer.",
"Aᶜ~Exclude words of A.|Bᶜ~Exclude words of B.|Aᶜ ∪ Bᶜ~Collect words failing either test.|A ∩ B~Complement to keep words passing both."
],
"4-1":[
"ε~No input yet.|0~Zero a symbols modulo three.|E~Zero b symbols is even.|(0,E)~Pair the initial states.",
"(0,E)~Start here.|(1,E)~Read the first a.|(2,E)~Read the second a.|(0,E)~The third a wraps around.",
"(0,E)~Three a symbols consumed.|(0,O)~The first b makes the parity odd.|(0,E)~The second b restores even parity.",
"aaabb~Three a symbols and two b symbols.|Accept~Both conditions hold.|aaab~Remove the last b.|Reject~One b is odd."
],
"4-2":[
"a(b+c)~Read a before a choice.|ab~Choose b.|ac~Choose c.|ab+ac~Take the union of the two words.",
"RE~Begin with an expression.|ε-NFA~Construct a machine using ε edges.|DFA~Make each subset a single state.",
"p~This state accepts ε.|q~This state rejects ε.|Mark (p,q)~The empty suffix distinguishes them.",
"ac~Try this word as a witness.|a(b+c)~The left side accepts ac.|ab~The reduced right side rejects ac."
],
"4-3":[
"abc~Choose a test word.|a or ab~Pick a prefix for the first factor.|c or bc~Check the suffix against the second factor.",
"a~Stop the first factor after one letter.|bc~The second factor consumes two letters.|abc~The whole input matches.",
"ab~Use the longer prefix instead.|c~The second factor consumes one letter.|abc~The whole input still matches.",
"a · bc~One split after position one.|ab · c~Another split after position two.|abc~The same word has two matches."
],
"4-4":[
"011~Take a binary prefix.|110~Reverse its order.|011c110~Insert the marker.|011110~Remove the marker.",
"Z~Begin with the stack marker.|0Z~Push zero.|10Z~Push one.|110Z~Push the second one.",
"011~The first half has been pushed.|c~The DPDA sees the separator.|ε~The NPDA guesses a switch without reading input.",
"110Z~Start popping.|10Z~Match the first one.|0Z~Match the second one.|Z~Match zero and finish."
],
"4-5":[
"Tile 1~Top a, bottom ab.|Tile 2~Top ba, bottom a.|1 then 2~Use the same order in both rows.",
"a~The first top string.|ab~The bottom starts with the same a.|b~The bottom is ahead by one symbol.",
"ba~The top starts with b.|a~The bottom starts with a.|b ≠ a~Future tiles cannot repair this prefix.",
"a / ab~Choose tile one.|ba / a~Append tile two.|aba / aba~Both rows now match."
]};

const lessonChecks={
"1-1":"How should if2 be classified?|Identifier|Keyword|0|Only the complete name if is reserved.",
"1-2":"Can ax*b generate ab?|No|Yes|1|The star allows zero repetitions of x.",
"1-3":"Which if gets the else under the nearest-match rule?|Outer|Inner|1|The closest unmatched if is the inner one.",
"1-4":"When can the converted machine accept?|Input and stack empty|Stack empty alone|0|The entire input must also be consumed.",
"1-5":"Which variable must be in the top cell to accept?|A|S|1|The start symbol must generate the entire word.",
"2-1":"A subset has one final state and two nonfinal states. Does it accept?|Yes|No|0|One accepting NFA branch is sufficient.",
"2-2":"Does an unreachable loop prove infiniteness?|Yes|No|1|A useful loop must be reachable and lead to acceptance.",
"2-3":"What proves grammar ambiguity?|Two different words|Two trees for one word|1|Distinct parse trees must have the same terminal yield.",
"2-4":"Would aabbc pass the triple check?|No|Yes|0|The second a and b have no matching c.",
"2-5":"How many terminals does one GNF production begin with?|One|Two|0|A nonempty GNF right side starts with one terminal followed by variables.",
"3-1":"Does ε-closure include the starting state?|No|Yes|1|Taking zero transitions is allowed.",
"3-2":"Which block must contain the loop y?|Zeros|Ones|0|The first n positions are all zeros.",
"3-3":"With b as lookahead, which rule applies?|S → aSb|S → ε|1|The symbol b belongs to FOLLOW(S).",
"3-4":"Which digit is on top after pushing 10?|1|0|1|The last digit pushed comes off first.",
"3-5":"Does aabbc belong to the intersection?|No|Yes|0|The number of b symbols differs from the number of c symbols.",
"4-1":"Which word finishes in (0,E)?|aaab|aaabb|1|Three a symbols reset the remainder and two b symbols restore even parity.",
"4-2":"Which word distinguishes a(b+c) from ab?|ac|ab|0|Only the first expression accepts ac.",
"4-3":"How many valid splits of abc did we find?|One|Two|1|Both a · bc and ab · c work.",
"4-4":"What tells the DPDA to stop pushing?|The symbol c|A guess|0|The marker explicitly identifies the midpoint.",
"4-5":"Which sequence produces equal rows?|2, 1|1, 2|1|Tile one followed by tile two gives aba on both rows."
};

function animateLesson(panel,id,index,finalStep){
 const frames=walkthroughs[id][index].split("|").map(pair=>pair.split("~"));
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
