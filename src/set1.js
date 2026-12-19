// Introductory exercises share a trace model with the guided walkthrough.
function courseTrace(id,param,w){
 const frames=[],unit=+id[2],set=+id[0];
 function requireInput(ok,msg){if(!ok)throw Error(msg)}
 function add(label,note,cells=[],active=-1,tree=null){
   frames.push({label,note,cells:[...cells],active,tree});
 }
 function finish(ok,note){add(ok?"Accepted":"Rejected",note);return frames}
 const valid=s=>/^[a-z0-9]*$/.test(s);
 requireInput(param.length<=500&&w.length<=40,"Use at most 500 characters for the rules and 40 for the input.");
 if(unit===1){
   const mod=set===1,ending=set===4;
   requireInput(mod?/^[2-9]$/.test(param)&&/^[01]+$/.test(w):valid(param)&&param.length>=1&&param.length<=(ending?1:8)&&valid(w),mod?"Choose a divisor from 2 to 9 and enter a nonempty binary number.":"Use lowercase letters or digits. Check the pattern length.");
   const end=mod?0:param.length;
   let state=0;
   const name=q=>mod?"r"+q:subq("q"+q);
   const delta=(q,c)=>{
     if(mod)return (q*2+Number(c))%Number(param);
     if(ending)return +(c===param);
     if(q===end)return q;
     const t=param.slice(0,q)+c;
     for(let k=Math.min(end,t.length);k>0;k--)if(t.endsWith(param.slice(0,k)))return k;
     return 0;
   };
   const alpha=mod?["0","1"]:uniq([...param,...w,...(/^[01]+$/.test(param+w)?["0","1"]:[])]);
   const nodes=Array.from({length:mod?+param:end+1},(_,q)=>({id:name(q),label:name(q),x:q*145,y:q%2*55,start:q===0,final:q===end}));
   const edges=nodes.flatMap((n,q)=>alpha.map(c=>({from:n.id,to:name(delta(q,c)),label:c})));
   const graph={nodes,edges};
   function mark(prev){Object.assign(frames.at(-1),{graph,state:name(state),prev:prev==null?null:name(prev)})}
   add(name(0),mod?"Start with remainder zero.":"Start with no match.",w);mark();
   for(const [i,c] of [...w].entries()){
     const old=state;state=delta(state,c);
     add(name(state),mod?"("+old+" × 2 + "+c+") mod "+param+" = "+state:"Read "+c+". "+(ending?(state?"The last symbol matches.":"The last symbol differs."):state===end?"Pattern found. Stay in the final state.":"Matched prefix length "+state+"."),w,i);mark(old)
   }
   finish(state===end,"Input finished in "+name(state)+". "+(mod?"Remainder "+state+".":ending?"Required final symbol is "+param+".":"Target pattern is "+param+"."));mark();return frames
 }
 if(unit===2){
   const re=param.replace(/\s/g,"").replaceAll("|","+");
   requireInput(re.length<=35&&/^[a-z0-9+()*ε]+$/.test(re)&&!/(^|[+(])[+*)]|[+(]$/.test(re)&&valid(w),"Use letters, digits, ε, +, * and balanced parentheses. Limit the expression to 35 symbols.");
   const machine=reToENFA(RE.parse(re));
   let states=eclose(machine,[machine.start]);
   add(re,"Start before the first symbol. The whole word must match.",w);
   for(let i=0;i<w.length;i++){
     states=eclose(machine,nfaMove(machine,states,w[i]));
     const prefix=w.slice(0,i+1);
     add(prefix,!states.size?"No path can read "+w[i]+" here.":states.has(machine.finals[0])?"The prefix matches. Check for more input.":"Read "+w[i]+". More symbols are needed.",w,i);
     if(!states.size)break;
   }
   const ok=states.has(machine.finals[0]);
   return finish(ok,(w||EPS)+(ok?" matches ":" does not match ")+re+".")
 }
 if(unit===3||unit===5&&set!==3){
   const rules=[];
   for(const line of param.split(/\n|;/).filter(x=>x.trim())){
     const m=line.replace(/\s/g,"").match(/^([A-Z])(?:->|→)([A-Za-z0-9ε|]+)$/);
     requireInput(m,"Write one rule per line, for example S -> aA | b.");
     for(const r of m[2].split("|")){
       requireInput(/^(?:[a-zA-Z0-9]+|ε)$/.test(r),"Write ε for an empty alternative.");
       rules.push([m[1],r]);
     }
   }
   requireInput(rules.length&&rules.length<=24,"Enter between 1 and 24 alternatives.");
   const start=rules[0][0];
   if(unit===5){
     let all=true;const cnf=set===4;
     add(start,"Check every right-hand side separately.");
     for(const [l,r] of rules){
       const ok=r===EPS?l===start&&!rules.some(t=>t[1].includes(start)):cnf?/^([A-Z]{2}|[a-z0-9])$/.test(r):/^[a-z0-9][A-Z]*$/.test(r);
       all=all&&ok;
       add(l+" → "+r,ok?"Valid form. "+(r===EPS?"Start-symbol exception.":cnf?r.length===1?"One terminal.":"Two variables.":"One terminal, then only variables."):"Invalid form. "+(cnf?"Use two variables or one terminal.":"Start with a terminal followed only by variables."),r);
     }
     return finish(all,all?"Every rule has the required shape.":"At least one rule fails the shape test.")
   }
   requireInput(valid(w),"Use lowercase letters and digits for the word.");
   const vars=new Set(rules.map(r=>r[0]));
   requireInput(rules.every(([,r])=>[...r].every(c=>!/[A-Z]/.test(c)||vars.has(c))),"Define each uppercase variable used on the right.");
   const queue=[{s:start,path:[]}],seen=new Set([start]);let hit,limited=false;
   for(let i=0;i<queue.length;i++){
     const {s,path}=queue[i];
     if(s===w){hit=path;break}
     const k=s.search(/[A-Z]/);if(k<0)continue;
     for(const [l,r] of rules)if(l===s[k]){
       const t=s.slice(0,k)+(r===EPS?"":r)+s.slice(k+1);
       if(seen.has(t)||!w.startsWith(t.match(/^[^A-Z]*/)[0])||t.replace(/[A-Z]/g,"").length>w.length)continue;
       if(t.length>60||path.length>=45||queue.length>=5000){limited=true;continue}
       seen.add(t);queue.push({s:t,path:[...path,[l,r,t]]})
     }
   }
   let root={label:start},leaves=[root];
   add(start,"Begin with the first variable.",start,-1,structuredClone(root));
   if(!hit){
     for(const [l,r] of rules.filter(([l])=>l===start))add(l+" → "+r,"This starting choice produced no complete match in the search.",r);
     if(limited){add("Inconclusive","Reached the limit of 5,000 forms, 45 steps or 60 symbols.");return frames}
     return finish(false,"No derivation produces "+(w||EPS)+".")
   }
   for(const [l,r,t] of hit){
     const k=leaves.findIndex(n=>n.label===l),children=[...r].map(c=>({label:c,term:!vars.has(c)}));
     leaves[k].children=children;leaves.splice(k,1,...(r===EPS?[]:children));
     add(t||EPS,"Apply "+l+" → "+r+" to the leftmost variable.",t,k,structuredClone(root));
   }
   finish(true,"The leaves spell "+(w||EPS)+".");frames.at(-1).tree=root;return frames
 }
 if(unit===4){
   const stack=[];let pop=false;
   requireInput(param.length===(set===3?1:2)&&new Set(param).size===param.length&&/^[a-z0-9(){}\[\]]+$/.test(param),"Check the symbols. A pair must contain two different characters.");
   requireInput(set===3?valid(w):[...w].every(c=>param.includes(c)),"Use only the allowed input symbols.");
   function log(note,i){add(stack.slice().reverse().join("")||EPS,note,w,i);frames.at(-1).stack=stack.slice().reverse()}
   log("Start with an empty stack. The newest item is on top.",-1);
   for(const [i,c] of [...w].entries()){
     if(set===3&&c===param){
       if(pop)return finish(false,"A second separator is not allowed.");
       pop=true;log("Separator found. Switch to matching.",i);continue
     }
     if(set===3?!pop:c===param[0]){
       if(set===1&&pop)return finish(false,"The first symbol cannot return after popping begins.");
       stack.push(c);log("Push "+c+".",i)
     }else{
       pop=true;if(!stack.length||set===3&&stack.at(-1)!==c)return finish(false,"No matching stack symbol for "+c+" at position "+(i+1)+".");
       log("Pop "+stack.pop()+" after reading "+c+".",i)
     }
   }
   if(set===3&&!pop)return finish(false,"Missing separator.");
   return finish(!stack.length,stack.length?"Unmatched symbols remain.":"The input and stack are both empty.")
 }
 const tiles=param.split(/\n|;/).filter(x=>x.trim()).map(x=>x.trim().split("/"));
 requireInput(tiles.length>0&&tiles.length<=10&&tiles.every(t=>t.length===2&&t.every(x=>valid(x)&&x.length&&x.length<=10)),"Enter up to 10 tiles as top/bottom, one per line. Each side needs 1–10 letters or digits.");
 requireInput(/^\d+([ ,]+\d+)*$/.test(w),"Enter tile numbers such as 1,2.");
 let a="",b="";add("ε / ε","Start with two empty rows.");
 for(const k of w.split(/[ ,]+/)){
   const tile=tiles[Number(k)-1];requireInput(tile,"Choose a listed tile number.");
   a+=tile[0];b+=tile[1];add(a+" / "+b,"Append tile "+k+" to both rows.",[a,b]);
 }
 return finish(a===b,a===b?"The two rows match.":"This sequence fails. Other sequences may still work.")
}
function courseSet(set,rows){
 rows.forEach(([title,problem,concept,idea,apply,param,w,alt,other,quiz],j)=>{
   const id=set+"-"+(j+1),normal=j===4&&set!==3;
   const label=[set===1?"Divisor":set===3?"Pattern (1–8 symbols)":"Last symbol","Regular expression","Grammar",set===3?"Separator":"Symbol pair",normal?"Grammar":"Tiles"][j];
   const help=[set===1?"Binary digits only. Choose a divisor from 2 to 9.":"Use lowercase letters or digits.",
   "Use + for choice, * for repetition and parentheses for grouping. Use ε for empty.",
   "First rule starts the derivation. Use uppercase variables, lowercase letters or digits as terminals, | for choice and ε for empty.",
   set===3?"Use one separator and a word of lowercase letters or digits.":"Enter the opening and closing symbols together, in that order.",
   normal?"Uppercase letters are variables, lowercase letters and digits are terminals. The first variable may produce ε only if it never appears on the right. This checks rule shapes.":"Enter one top/bottom pair per line. Number tiles from 1. Test a sequence, not the existence of a solution."][j];
   const trace=courseTrace(id,param,w),last=trace.at(-1);
   const basics={
    "1-1":["Bit~Read one binary digit.","Remainder~Keep only what is left after division."],
    "1-2":["+~Choose either expression.","Match~One choice must cover the entire input."],
    "1-3":["Variable~A placeholder can be expanded.","Terminal~A letter in the finished word."],
    "1-4":["Push~Store one item for each symbol in the first block.","Pop~Remove one item for each symbol in the second block."],
    "1-5":["Terminal~Start with a lowercase letter or digit.","Variables~Only variables may follow it."],
    "3-1":["Prefix~The beginning of the pattern.","Suffix~The end of the input read so far.","Match~Keep the longest overlap."],
    "3-2":["First~Consume the required prefix.","Repeat~A starred part may repeat or disappear.","Last~Finish with the required suffix."],
    "3-3":["Root~Start with the first variable.","Children~Expand using a production.","Leaves~Read the completed word from left to right."],
    "3-4":["Push~Store the first half.","Switch~A separator marks the middle.","Pop~Compare in reverse order."],
    "3-5":["Top~Append the upper string.","Bottom~Append the lower string.","Compare~Both finished rows must agree."],
    "4-1":["State~Remember one fact about the input.","Arrow~Read a symbol to change state.","Double circle~Finish here to accept."],
    "4-2":["ε~Zero copies give the empty word.","a~One copy is allowed.","aa~We can repeat again."],
    "4-3":["S~A variable to replace.","→~Read this as becomes.","a~A terminal is a finished letter."],
    "4-4":["Push~Put an item on top.","Pop~Remove the top item."],
    "4-5":["A → a~One terminal is allowed.","A → BC~Two variables are allowed."]
   }[id];
   const steps=[
    [concept,idea,basics.map(x=>x.split("~")[0]).join("  ·  ")],
    ["Apply it to this problem",problem+" "+apply,param+(normal?"":"   ·   "+w)],
    ["Follow the steps","Select any frame to pause and inspect the operation.",trace.map(f=>f.label).join(" → ")],
    ["Explain the result",last.note+" In Simulation, change the "+label.toLowerCase()+(normal?"":" or the input")+" and predict the outcome before pressing Run.",last.label]
   ];
   const frames=trace.map(f=>f.label+"~"+f.note);
   defSim({id,set,q:["I","II","III","IV","V"][j],unit:"Unit "+(j+1),co:"CO"+(j+1),tool:"Interactive",title,short:title,question:problem,
     guideFrames:[basics,[param+"~"+apply,(normal?"Check each rule":w)+"~"+problem],frames.slice(0,-1),frames.slice(-2)],quiz,
     learn:steps.map(([heading,body,example])=>({title:heading,html:"<p>"+esc(body)+"</p><div class='math'>"+esc(example)+"</div>"})),
     build(el){
       const multi=j===2||j===4;
       el.innerHTML=layout({toolbar:`<label class="l" for="ruleInput">${label}</label>${multi?'<textarea id="ruleInput" rows="3"></textarea>':'<input type="text" id="ruleInput" size="12">'}${normal?'':'<label for="wordInput">'+(j===4?'Sequence':'Input')+'</label><input type="text" id="wordInput" size="15" placeholder="Blank = ε">'}<button class="pri" id="runInput">Run</button><button class="chipbtn" id="sampleA">Worked example</button><button class="chipbtn" id="sampleB">Another example</button><span class="small muted">${esc(help)}</span><span role="alert" style="color:var(--bad)"></span>`,
       views:[{id:"v",html:'<div id="wordTape"></div><div class="vp mid" id="demoBoard"></div>'+narr("explainFrame")+'<div id="coursePlayer"></div>'}],
       tabs:[{id:"t",label:"Trace",html:'<div id="courseTrace" class="trace"></div>'},{id:"h",label:"Concept",html:'<p>'+esc(idea)+'</p><p>'+esc(apply)+'</p>'}]});
       wire(el);const get=q=>$(q,el),p=get("#ruleInput"),input=get("#wordInput"),board=get("#demoBoard");let player;
       function run(){
         player?.destroy();get("[role=alert]").textContent="";board.innerHTML=get("#wordTape").innerHTML=get("#courseTrace").innerHTML=get("#explainFrame").innerHTML=get("#coursePlayer").innerHTML="";
         try{
           const data=courseTrace(id,p.value.trim(),input?.value.trim()||"");
           const graph=data[0].graph?gv(board):null;
           const log=get("#courseTrace");log.innerHTML=data.map((f,k)=>'<div>'+ (k+1)+' · '+esc(f.label)+'</div>').join("");
           player=new Player(get("#coursePlayer"),{frames:data.length,speed:1250,render:k=>{
             const f=data[k],end=k===data.length-1;
             Array.from(log.children).forEach((node,i)=>node.classList.toggle("cur",i===k));
             log.scrollTop=Math.max(0,log.children[k].offsetTop-log.children[0].offsetTop-90);
             get("#wordTape").innerHTML=f.cells.length?tapeHTML(f.cells,{cls:i=>i===f.active?"cur head":i<f.active?"done":""}):"";
             get("#explainFrame").innerHTML=(end?'<b>'+esc(f.label)+' · </b>':'')+esc(f.note);
             if(graph)graph.show(f.graph,{nodes:{[f.state]:end?(f.label==="Accepted"?"ok":"bad"):"act"},edges:f.prev?{[f.prev+"→"+f.state]:"act"}:{}});
             else if(f.tree)board.innerHTML='<div class="tree">'+renderTree(f.tree)+'</div>';
             else if(f.stack)board.innerHTML=stackHTML(f.stack);
             else board.innerHTML='<div class="math" style="font-size:clamp(20px,3vw,38px);max-width:100%;overflow-wrap:anywhere;text-align:center;animation:fadeUp .32s ease">'+esc(f.label)+'</div>';
           }});
         }catch(e){get("[role=alert]").textContent=e.message}
       }
       function load(a,b){p.value=a;if(input)input.value=b;run()}
       get("#runInput").onclick=run;get("#sampleA").onclick=()=>load(param,w);get("#sampleB").onclick=()=>load(alt,other);
       if(input)input.onkeydown=e=>{if(e.key==="Enter")run()};load(param,w)
     }
   });
 })
}
courseSet(1,[
["Binary divisibility","Is binary 110 divisible by 3?","Remainders","A DFA remembers one remainder per state.","Double the old remainder, add the next bit and take the remainder modulo 3.","3","110","2","101","Which remainder means divisible?|0|1|0|A multiple leaves no remainder."],
["Choose between two words","Does dog match cat+dog?","Union","A plus sign offers a choice between two languages.","Match the complete word against either alternative.","cat+dog","dog","red+blue","redx","Does cat match cat+dog?|No|Yes|1|Either complete word works."],
["Build a word by substitution","Can S generate aab?","Derivation","A grammar replaces variables using production rules until only terminals remain.","Use S → aS to add one a at a time, then S → b to finish.","S -> aS | b","aab","S -> bS | a","bba","Which rule stops the recursion?|S → b|S → aS|0|No variable remains after replacing S by b."],
["Match equal blocks","Does aabb have the form aⁿbⁿ for n ≥ 0?","Stack memory","A PDA can remember a count by storing one symbol per item.","Push for each a. Once b begins, only pop.","ab","aabb","01","001","Does abab pass?|Yes|No|1|An a cannot follow the first b."],
["Recognize Greibach normal form","Do S → aA and A → b satisfy GNF?","Greibach normal form","Each nonempty right side starts with one terminal followed only by variables.","Check the first symbol and then inspect the remaining symbols.","S -> aA\nA -> b","","S -> Ab\nA -> a","","Which is in GNF?|S → Aa|S → aA|1|A terminal must come first."]
]);
