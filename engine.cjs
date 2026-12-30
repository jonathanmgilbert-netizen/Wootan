const fs=require('fs');
const vm=require('vm');
const {randomBytes}=require('crypto');
const randomUUID=()=>randomBytes(24).toString('hex');
const context={crypto:{randomUUID},Math,console};
vm.createContext(context);
vm.runInContext(fs.readFileSync(__dirname+'/game.js','utf8')+`
globalThis.handle=(req)=>{
 let {op,data={},state,token=''}=req;
 if(op==='create'){
  let name=String(data.name||'').trim();
  if(!name)throw Error('Enter your name.');
  let g=create(name,Math.min(3,Math.max(0,Math.floor(Number(data.bots)||0))));
  return {code:code(),token:g.host,state:g,view:view(g,g.host)};
 }
 let g=state;if(!g)throw Error('Room not found.');
 let p=g.p.findIndex(p=>p.token===token);
 if(op==='join'){
  if(g.phase!=='lobby'||g.p.length>=4)throw Error('This room is full or has started.');
  let name=String(data.name||'').trim();
  if(!name)throw Error('Enter your name.');
  let newP=player(name);token=newP.token;g.p.push(newP);
 }else{
  if(p<0)throw Error('Your seat was not found.');
  if(op==='action'){action(g,p,data.act,data);bots(g)}
  else if(op!=='state')throw Error('Unknown request.');
 }
 return {token,state:g,view:view(g,token)};
}
`,context);
try{let result=context.handle(JSON.parse(fs.readFileSync(0,'utf8')));process.stdout.write(JSON.stringify(result))}
catch(e){process.stdout.write(JSON.stringify({error:e.message||'Action failed.'}))}
