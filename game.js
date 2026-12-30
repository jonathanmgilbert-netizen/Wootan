const RES=['timber','grain','stone','cinder blocks','cows'];
const TERRAIN=['woodland','farmland','mountains','cinder blocks','highland pasture'];
const COLORS=['#eab65e','#70b8d9','#ed7970','#9bc883'];
const LIMITS={trail:18,outpost:6,town:5};
const COST={trail:[1,0,0,1,0],outpost:[1,1,0,1,1],town:[0,2,3,0,0],expedition:[0,1,1,0,1]};
const rnd=n=>Math.floor(Math.random()*n), shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const id=()=>crypto.randomUUID(), code=()=>Array.from({length:6},()=> 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[rnd(32)]).join('');
function map(){
 let coords=[];for(let q=-2;q<=2;q++)for(let r=-2;r<=2;r++)if(Math.abs(q+r)<=2)coords.push([q,r]);
 let types=shuffle(Array.from({length:coords.length},(_,i)=>i%5)), nums=shuffle([2,3,3,4,4,5,5,6,6,8,8,9,9,10,10,11,11,12,9]);
 let v=[],e=[],tiles=[],vm={},em={};
 coords.forEach(([q,r],i)=>{
  const x=400+Math.sqrt(3)*58*(q+r/2),y=276+87*r,vs=[];
  for(let j=0;j<6;j++){let a=(60*j-30)*Math.PI/180,X=x+58*Math.cos(a),Y=y+58*Math.sin(a),k=Math.round(X*10)+','+Math.round(Y*10);
   if(vm[k]===undefined){vm[k]=v.length;v.push({x:X,y:Y,t:[],n:[],e:[]})}let vi=vm[k];v[vi].t.push(i);vs.push(vi)}
  for(let j=0;j<6;j++){let a=vs[j],b=vs[(j+1)%6],k=[a,b].sort((x,y)=>x-y).join('-');if(em[k]===undefined){em[k]=e.length;e.push({a,b,p:null});v[a].n.push(b);v[b].n.push(a);v[a].e.push(em[k]);v[b].e.push(em[k])}}
  tiles.push({x,y,vs,type:types[i],num:nums[i]})
 });
 // Space ten distinct trading harbors around the outside shoreline.
 let coast=e.map((edge,i)=>({edge,i,shared:v[edge.a].t.filter(t=>v[edge.b].t.includes(t)).length})).filter(x=>x.shared===1).sort((a,b)=>{
  let angle=o=>Math.atan2((v[o.edge.a].y+v[o.edge.b].y)/2-276,(v[o.edge.a].x+v[o.edge.b].x)/2-400);return angle(a)-angle(b)
 });
 let offset=rnd(coast.length),typesPort=shuffle([0,1,2,3,4,-1,-1,-1,-1,-1]),ports=[];
 for(let i=0;i<10;i++){let {edge}=coast[(offset+Math.floor(i*coast.length/10))%coast.length],type=typesPort[i];v[edge.a].port=type;v[edge.b].port=type;ports.push({a:edge.a,b:edge.b,type})}
 return {v,e,tiles,ports};
}
function player(name,bot=false){return {name:name.slice(0,22),bot,token:id(),hand:[0,0,0,0,0],points:0,guards:0,cards:[],used:false}}
function create(name,bots){let p=player(name),g={...map(),p:[p],host:p.token,phase:'lobby',turn:0,round:1,dice:null,rolled:false,storm:-1,discard:[],logs:[],offer:null,winner:null,setup:[],si:0,anchor:null};for(let i=0;i<bots;i++)g.p.push(player(['Rowan','Mira','Alden'][i],true));return g}
function log(g,s){g.logs.unshift(s);g.logs=g.logs.slice(0,35)}
function placed(g,i){return g.v[i].p!==undefined}
function canOut(g,i,p,setup=false){let v=g.v[i];return !!v&&!placed(g,i)&&!v.n.some(n=>placed(g,n))&&(setup||v.e.some(e=>g.e[e].p===p))}
function canTrail(g,i,p,anchor=null){let e=g.e[i];if(!e||e.p!==null)return false;if(anchor!==null)return e.a===anchor||e.b===anchor;return [e.a,e.b].some(v=>g.v[v].p===p||(!placed(g,v)&&g.v[v].e.some(j=>g.e[j].p===p)))}
function affordable(p,c){return c.every((x,i)=>p.hand[i]>=x)}
function pay(p,c){c.forEach((x,i)=>p.hand[i]-=x)}
function gain(p,i,n=1){p.hand[i]+=n}
function score(g,p){let n=g.v.reduce((s,v)=>s+(v.p===p?(v.level===2?2:1):0),0);return n+(g.p[p].points||0)+(g.route===p?2:0)+(g.guard===p?2:0)}
function longest(g,p){let best=0;function go(v,seen){best=Math.max(best,seen.size);if(seen.size&&placed(g,v)&&g.v[v].p!==p)return;for(let j of g.v[v].e)if(g.e[j].p===p&&!seen.has(j)){let e=g.e[j];go(e.a===v?e.b:e.a,new Set([...seen,j]))}}for(let i=0;i<g.v.length;i++)if(g.v[i].e.some(j=>g.e[j].p===p))go(i,new Set());return best}
function award(g){for(const [key,vals,min] of [['route',g.p.map((_,i)=>longest(g,i)),5],['guard',g.p.map(p=>p.guards),3]]){let max=Math.max(...vals),w=vals.map((v,i)=>v===max?i:-1).filter(i=>i>=0);g[key]=max<min?null:w.length===1?w[0]:w.includes(g[key])?g[key]:null}}
function win(g){award(g);if(g.phase==='play'&&score(g,g.turn)>=12){g.phase='finished';g.winner=g.turn;log(g,g.p[g.turn].name+' united Wootan!')}}
function setupNext(g){g.anchor=null;g.si++;if(g.si>=g.setup.length){g.phase='play';g.turn=0;g.rolled=false;log(g,'The expedition begins. Roll to harvest.')}else g.turn=g.setup[g.si]}
function start(g){if(g.p.length<2)throw Error('At least two seats required.');g.phase='setup';g.setup=[...g.p.keys(),...[...g.p.keys()].reverse()];g.turn=g.setup[0];log(g,'Choose two starting outposts and trails in turn.')}
function pendingDiscards(g){return (g.discard||[]).some(n=>n>0)}
function pieceStock(g,p){return {trail:LIMITS.trail-g.e.filter(e=>e.p===p).length,outpost:LIMITS.outpost-g.v.filter(v=>v.p===p&&v.level===1).length,town:LIMITS.town-g.v.filter(v=>v.p===p&&v.level===2).length}}
function submitDiscard(g,p,counts){
 let need=(g.discard||[])[p]||0,me=g.p[p];
 if(!need||g.phase!=='play'||!g.stormPending)throw Error('You do not need to discard supplies.');
 if(!Array.isArray(counts)||counts.length!==RES.length||!counts.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=me.hand[i])||counts.reduce((a,b)=>a+b,0)!==need)throw Error('Choose exactly '+need+' supplies from your hand.');
 pay(me,counts);g.discard[p]=0;log(g,me.name+' discarded '+need+' supplies.');
}
function roll(g){let a=1+rnd(6),b=1+rnd(6),n=a+b;g.dice=[a,b];g.rolled=true;g.discard=g.p.map(()=>0);log(g,g.p[g.turn].name+' rolled '+n+'.');
 if(n===7){g.stormPending=true;g.discard=g.p.map(p=>{let total=p.hand.reduce((a,b)=>a+b,0);return total>7?Math.floor(total/2):0});
  for(let i=0;i<g.p.length;i++){if(g.p[i].bot&&g.discard[i]){let hand=[...g.p[i].hand],counts=hand.map(()=>0);for(let j=0;j<g.discard[i];j++){let best=hand.indexOf(Math.max(...hand));hand[best]--;counts[best]++}submitDiscard(g,i,counts)}}
  if(pendingDiscards(g))log(g,'Waiting for required supply discards.');
 }else{g.tiles.forEach((t,i)=>{if(t.num===n&&g.storm!==i)t.vs.forEach(v=>{let h=g.v[v];if(h.p!==undefined)gain(g.p[h.p],t.type,h.level)})})}}

function rate(g,p,i){let ports=g.v.filter(v=>v.p===p).map(v=>v.port);return ports.includes(i)?2:ports.includes(-1)?3:4}
function storm(g,i){if(pendingDiscards(g))throw Error('Wait for all players to discard supplies.');if(!g.tiles[i]||i===g.storm)throw Error('Choose a different region.');g.storm=i;g.stormPending=false;let victims=[...new Set(g.tiles[i].vs.map(v=>g.v[v].p))].filter(p=>p!==undefined&&p!==g.turn&&g.p[p].hand.some(Boolean));if(victims.length){let v=victims[rnd(victims.length)],pool=g.p[v].hand.flatMap((n,i)=>Array(n).fill(i)),r=pool[rnd(pool.length)];g.p[v].hand[r]--;gain(g.p[g.turn],r);log(g,'A supply was salvaged from '+g.p[v].name+'.')}log(g,'A storm blocks '+TERRAIN[g.tiles[i].type]+'.')}
function action(g,p,act,d={}){
 let me=g.p[p],i=Number(d.i);
 if(act==='join')throw Error('Invalid action.');
 if(act==='start'||act==='bot'||act==='remove'){if(g.phase!=='lobby'||me.token!==g.host)throw Error('Only the host may edit the lobby.');if(act==='start')start(g);if(act==='bot'){if(g.p.length>=4)throw Error('Room full.');g.p.push(player(['Rowan','Mira','Alden'][g.p.filter(p=>p.bot).length],true))}if(act==='remove'){if(!(g.p[i]&&g.p[i].bot))throw Error('Only computer seats can be removed.');g.p.splice(i,1)}return}
 if(act==='discard'){submitDiscard(g,p,d.counts);return}
 if(pendingDiscards(g))throw Error('Wait for all required supply discards.');
 if(act==='answer'){let o=g.offer;if(!o||o.to!==p)throw Error('No trade for you.');if(d.accept){let from=g.p[o.from];if(from.hand[o.give]<o.count||me.hand[o.want]<o.qty)throw Error('Not enough supplies.');from.hand[o.give]-=o.count;gain(me,o.give,o.count);me.hand[o.want]-=o.qty;gain(from,o.want,o.qty);log(g,me.name+' accepted a trade.')}else log(g,me.name+' declined a trade.');g.offer=null;return}
 if(p!==g.turn)throw Error('Wait for your turn.');
 if(g.phase==='setup'){if(act==='outpost'&&g.anchor===null&&canOut(g,i,p,true)){g.v[i].p=p;g.v[i].level=1;g.anchor=i;if(g.si>=g.p.length)g.v[i].t.forEach(t=>gain(me,g.tiles[t].type));log(g,me.name+' founded an outpost.');return}if(act==='trail'&&g.anchor!==null&&canTrail(g,i,p,g.anchor)){g.e[i].p=p;setupNext(g);return}throw Error('Choose a highlighted location.')}
 if(g.phase!=='play')throw Error('Game is not active.');
 if(act==='roll'&&!g.rolled){roll(g);return}
 if(!g.rolled)throw Error('Roll first.');
 if(g.stormPending){if(act==='storm'){storm(g,i);return}throw Error('Move the storm first.')}
 if(act==='cancelTrade'){if(g.offer&&g.offer.from===p)g.offer=null;return}
 if(act==='end'){g.offer=null;g.turn=(p+1)%g.p.length;if(g.turn===0)g.round++;g.rolled=false;g.dice=null;g.p[g.turn].used=false;log(g,g.p[g.turn].name+'’s turn.');return}
 if(COST[act]){if(!affordable(me,COST[act]))throw Error('Not enough supplies.');let count=g.v.filter(v=>v.p===p&&v.level===1).length,towns=g.v.filter(v=>v.p===p&&v.level===2).length;
 if(act==='trail'){if(!canTrail(g,i,p)||g.e.filter(e=>e.p===p).length>=LIMITS.trail)throw Error('Invalid trail.');g.e[i].p=p}
 if(act==='outpost'){if(!canOut(g,i,p)||count>=LIMITS.outpost)throw Error('Invalid outpost.');g.v[i].p=p;g.v[i].level=1}
 if(act==='town'){if((!g.v[i]||g.v[i].p!==p)||g.v[i].level!==1||towns>=LIMITS.town)throw Error('Invalid town.');g.v[i].level=2}
 if(act==='expedition'){me.cards.push(['patrol','bounty','charter','pathfinder'][rnd(4)])}
 pay(me,COST[act]);log(g,me.name+' '+(act==='expedition'?'funded an expedition.':'built a '+act+'.'));win(g);return}
 if(act==='card'){let c=me.cards[i];if(!c||me.used)throw Error('One expedition per turn.');me.used=true;me.cards.splice(i,1);if(c==='patrol'){me.guards++;g.stormPending=true}if(c==='bounty'){gain(me,rnd(5),2);gain(me,rnd(5),1)}if(c==='charter')me.points++;if(c==='pathfinder'){gain(me,0,2);gain(me,3,2)}log(g,me.name+' played '+c+'.');win(g);return}
 if(act==='bank'||act==='offer'){let give=Number(d.give),want=Number(d.want);if(!RES[give]||!RES[want]||give===want)throw Error('Select different supplies.');if(act==='bank'){let n=rate(g,p,give);if(me.hand[give]<n)throw Error('Not enough supplies.');me.hand[give]-=n;gain(me,want);log(g,me.name+' traded at the market.');return}
 let to=Number(d.to),count=Number(d.count),qty=Number(d.qty);if(!g.p[to]||to===p||![count,qty].every(x=>Number.isInteger(x)&&x>=1&&x<=8)||me.hand[give]<count||g.offer)throw Error('Invalid offer.');if(g.p[to].bot){if(g.p[to].hand[want]>=qty&&count>=qty&&g.p[to].hand[give]<4){me.hand[give]-=count;gain(g.p[to],give,count);g.p[to].hand[want]-=qty;gain(me,want,qty);log(g,g.p[to].name+' accepted your trade.')}else log(g,g.p[to].name+' declined your trade.');return}g.offer={from:p,to,give,want,count,qty};return}
 throw Error('Invalid action.')
}
function value(g,v){return g.v[v].t.reduce((s,i)=>s+6-Math.abs(g.tiles[i].num-7),0)+new Set(g.v[v].t.map(i=>g.tiles[i].type)).size*2}
function bestOut(g,p,setup){return g.v.map((v,i)=>i).filter(i=>canOut(g,i,p,setup)).sort((a,b)=>value(g,b)-value(g,a))[0]}
function bestTrail(g,p,anchor=null){return g.e.map((e,i)=>i).filter(i=>canTrail(g,i,p,anchor)).sort((a,b)=>{let val=i=>{let e=g.e[i];return Math.max(...[e.a,e.b].map(v=>!placed(g,v)&&!g.v[v].n.some(n=>placed(g,n))?value(g,v):0))};return val(b)-val(a)})[0]}
function bots(g){let limit=12;while(limit--&&g.p[g.turn]&&g.p[g.turn].bot&&['setup','play'].includes(g.phase)){let p=g.turn,me=g.p[p];if(g.phase==='setup'){if(g.anchor===null)action(g,p,'outpost',{i:bestOut(g,p,true)});else action(g,p,'trail',{i:bestTrail(g,p,g.anchor)});continue}
 if(pendingDiscards(g))return;
 if(!g.rolled)action(g,p,'roll');if(pendingDiscards(g))return;if(g.stormPending){let i=g.tiles.map((t,i)=>i).filter(i=>i!==g.storm).sort((a,b)=>{let f=i=>g.tiles[i].vs.reduce((s,v)=>s+(g.v[v].p===p?-4:g.v[v].p!==undefined?2:0),0);return f(b)-f(a)})[0];action(g,p,'storm',{i})}
 for(let k=0;k<5&&g.phase==='play';k++){if(g.stormPending){action(g,p,'storm',{i:g.tiles.findIndex((_,i)=>i!==g.storm)});continue}if(!me.used&&me.cards.length){action(g,p,'card',{i:0});continue}
 let out=bestOut(g,p,false),trail=bestTrail(g,p),town=g.v.findIndex(v=>v.p===p&&v.level===1);
 let opts=[['town',town,g.v.filter(v=>v.p===p&&v.level===2).length<5],['outpost',out,g.v.filter(v=>v.p===p&&v.level===1).length<6],['trail',trail,g.e.filter(e=>e.p===p).length<18],['expedition',0,true]];
 let opt=opts.find(([a,i,ok])=>ok&&i!==undefined&&i>=0&&affordable(me,COST[a]));if(opt){action(g,p,opt[0],{i:opt[1]});continue}
 let target=opts.find(([a,i,ok])=>ok&&i!==undefined&&i>=0);if(target){let want=COST[target[0]].findIndex((n,i)=>n>me.hand[i]),give=me.hand.findIndex((n,i)=>i!==want&&n>=rate(g,p,i)+1);if(want>=0&&give>=0){action(g,p,'bank',{give,want});continue}}break}
 if(g.phase==='play'){if(g.stormPending)action(g,p,'storm',{i:g.tiles.findIndex((_,i)=>i!==g.storm)});action(g,p,'end')}
 }}
function view(g,token){let you=g.p.findIndex(p=>p.token===token);return {...g,host:g.host===token,you,p:g.p.map((p,i)=>({name:p.name,bot:p.bot,hand:i===you?p.hand:null,total:p.hand.reduce((a,b)=>a+b,0),cards:i===you?p.cards:[],cardCount:p.cards.length,remaining:pieceStock(g,i),points:score(g,i),guards:p.guards,used:p.used})),legal:you===g.turn&&!pendingDiscards(g)?{outpost:g.v.map((v,i)=>canOut(g,i,you,g.phase==='setup')?i:-1).filter(i=>i>=0),trail:g.e.map((e,i)=>canTrail(g,i,you,g.phase==='setup'?g.anchor:null)?i:-1).filter(i=>i>=0),town:g.v.map((v,i)=>v.p===you&&v.level===1?i:-1).filter(i=>i>=0)}:{}}}
