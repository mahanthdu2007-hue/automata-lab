const fs=require('fs'),read=n=>fs.readFileSync('src/'+n,'utf8');
const js=['core','set1','set2','set3','set4','learn','shell'].map(n=>read(n+'.js')).join('\n');
new Function('"use strict";\n'+js);
fs.writeFileSync('FLAT_Simulation_Lab.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Formal Language and Automata Theory · 24CB310</title><style>${read('styles.css')}</style></head><body><div id="root"></div><script>"use strict";\n${js}\n</script></body></html>`);

