/* Imported saves only supply mutable play state. Text, map geometry, events and rules are rebuilt locally. */
(() => {
const enc=new TextEncoder(),dec=new TextDecoder(),host=window.macGame;
const key=i=>'darkmoon.chimes.'+i;
const file=i=>'Darkmoon-'+(i||'auto')+'.json';
let queue=Promise.resolve();
function pack(s,title){
  const copy={...s,title,saved:Date.now(),levels:s.levels.map(l=>({
    hazards:l.hazards,seen:l.seen,visited:l.visited,notes:l.notes,arrived:l.arrived,returnPoint:l.returnPoint,
    used:l.objects.map(o=>!!o.used),enemies:l.enemies.map(({x,y,hp,freeze,alert})=>({x,y,hp,freeze,alert}))
  }))};
  return JSON.stringify(copy);
}
function unpack(raw){
  if(!raw||raw.length>1500000)throw Error('File size');
  const data=JSON.parse(raw);
  function must(ok){if(!ok)throw Error('Invalid save')}
  const num=(n,max=9999999)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
  const txt=(s,n)=>typeof s==='string'&&s.length<=n;
  must(data.version===2&&num(data.floor,15)&&data.levels.length===16&&num(data.dir,3));
  must(num(data.saved,Number.MAX_SAFE_INTEGER)&&txt(data.title,60)&&data.heroes.length===4);
  must([.72,1,1.35].includes(data.difficulty));
  const s=Rules.create(undefined,data.difficulty);
  for(const k of ['x','y','floor','dir','turns','rng','ward','kills','xp','food','potions','ether']){
    must(num(data[k],4294967295));s[k]=data[k];
  }
  s.won=!!data.won;s.title=data.title;s.saved=data.saved;
  function gear(it,slot){
    if(!it&&slot)return null;
    must(num(it.id,Rules.equipment.length-1)&&num(it.power,100)&&(!slot||Rules.equipment[it.id][2]===slot));
    return {id:it.id,power:it.power};
  }
  s.heroes.forEach((h,i)=>{
    const p=data.heroes[i];must(txt(p.name,18)&&num(p.role,5)&&num(p.face,58));
    for(const k of ['hp','maxHp','mp','maxMp','ready','rank','poison']){must(num(p[k]));h[k]=p[k]}
    must(h.maxHp>0&&h.maxMp>0&&h.hp<=h.maxHp&&h.mp<=h.maxMp);
    h.name=p.name;h.face=p.face;h.role=p.role;
    for(const k of ['weapon','armor','charm'])h[k]=gear(p[k],k);
  });
  s.gear=data.gear.map(g=>gear(g));must(s.gear.length<1000);
  s.log=data.log.slice(-75).map(pair=>{must(txt(pair[0],2000)&&txt(pair[1],2000));return [pair[0],pair[1]]});
  s.levels.forEach((l,i)=>{
    const src=data.levels[i],walk=(x,y)=>num(x)&&num(y)&&l.grid[y]?.[x]==='.';
    if(i===s.floor)must(walk(s.x,s.y));
    if(src.returnPoint){const [x,y,d]=src.returnPoint;must(walk(x,y)&&num(d,3));l.returnPoint=[x,y,d]}
    l.arrived=!!src.arrived;
    for(const k of ['seen','visited','hazards','notes'])if(src[k]){
      l[k]={};
      for(const [id,v] of Object.entries(src[k])){
        must(/^\d{1,3},\d{1,3}$/.test(id));
        if(k==='notes'){must(txt(v.text,250)&&['note','star','puzzle','danger','chest','door','exit','shrine'].includes(v.type));l[k][id]={text:v.text,type:v.type}}
        else l[k][id]=true;
      }
    }
    must(l.objects.length===src.used.length&&l.enemies.length===src.enemies.length);
    l.objects.forEach((o,j)=>o.used=!!src.used[j]);
    l.enemies.forEach((e,j)=>{
      const {x,y,hp,freeze,alert}=src.enemies[j];
      must(walk(x,y)&&num(hp,e.maxHp)&&num(freeze,20));
      Object.assign(e,{x,y,hp,freeze,alert:!!alert});
    });
  });
  return s;
}
function save(slot,s,title=''){
  const raw=pack(s,title);
  const write=()=>host?host.save(file(slot),enc.encode(raw)):localStorage.setItem(key(slot),raw);
  queue=queue.catch(()=>{}).then(write);return queue;
}
async function load(slot){
  await queue.catch(()=>{});
  const bytes=host?await host.load(file(slot)):null;
  const raw=host?(bytes?dec.decode(bytes):null):localStorage.getItem(key(slot));
  return raw?unpack(raw):null;
}
async function download(s){
  await save(0,s);
  if(host)return host.exportSave(file(0));
  const link=document.createElement('a');link.download='Beneath Darkmoon.json';
  link.href=URL.createObjectURL(new Blob([pack(s,'')],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
}
async function importGame(f){
  if(host){const bytes=await host.importSave();return bytes?unpack(dec.decode(bytes)):null}
  if(f.size>2000000)throw Error('File size');return unpack(await f.text());
}
window.Chronicle={save,load,download,importGame,pack,unpack};
})();
