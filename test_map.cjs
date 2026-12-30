const assert=require('assert'), fs=require('fs'),vm=require('vm'),crypto=require('crypto');
const context={crypto:{randomUUID:()=>crypto.randomBytes(16).toString('hex')},Math,console};
vm.createContext(context);
vm.runInContext(fs.readFileSync('game.js','utf8')+`
globalThis.test=()=>{
 let g=create('Jon',1);
 if(g.tiles.length!==19)throw Error('Island layout incorrect');
 if(g.ports.length!==10)throw Error('Port count incorrect');
 let expected=[-1,-1,-1,-1,-1,0,1,2,3,4].join(',');
 if(g.ports.map(p=>p.type).sort((a,b)=>a-b).join(',')!==expected)throw Error('Port type mismatch');
 if(new Set(g.ports.flatMap(p=>[p.a,p.b])).size!==20)throw Error('Harbor endpoints overlap');
 for(let p of g.ports){
  if(g.v[p.a].t.filter(t=>g.v[p.b].t.includes(t)).length!==1)throw Error('Port not on shoreline');
  let node=g.v[p.a];node.p=0;node.level=1;
  if(p.type===-1){if(rate(g,0,0)!==3)throw Error('Universal trade rate wrong')}
  else if(rate(g,0,p.type)!==2)throw Error('Supply trade rate wrong');
  delete node.p;delete node.level;
 }
 start(g);if(g.p.length!==2||g.phase!=='setup')throw Error('2-player start failed');
 for(let i=0;i<2;i++){let p=g.turn;action(g,p,'outpost',{i:bestOut(g,p,true)});action(g,p,'trail',{i:bestTrail(g,p,g.anchor)});bots(g)}
 if(g.phase!=='play'||g.turn!==0)throw Error('2-player setup failed');
 for(let i=0;i<8&&g.phase==='play';i++){
  action(g,0,'roll');if(g.stormPending)action(g,0,'storm',{i:g.tiles.findIndex((_,i)=>i!==g.storm)});action(g,0,'end');bots(g)
 }
 return true
}`,context);
for(let i=0;i<30;i++)assert(context.test());
console.log('30 two-player games passed: hex layout, 10 unique harbors, all 2:1 and 3:1 rates, setup, computer turns.');
