/* First-party, opt-in game statistics. The only data crossing the network is
   the fixed snapshot below. No recordings, URL parameters or game files. */
(() => {
'use strict';
const endpoint='https://darkmoon-ingest.pavel-n-vasin.chatgpt.site/v1/event';
if(location.origin!=='https://pavelvasin.github.io'||
   !(location.pathname==='/beneath-darkmoon-web/'||location.pathname==='/beneath-darkmoon-web/index.html')||
   window.macGame||!window.crypto?.getRandomValues||!window.fetch)return;

const preference='darkmoon.metrics.v1';
const protectedBrowser=()=>navigator.globalPrivacyControl===true;
const stored=()=>{try{return localStorage.getItem(preference)}catch{return null}};
const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
const valid=value=>typeof value==='string'&&/^[0-9a-f]{32}$/.test(value);
function originGroup(){
  const query=new URLSearchParams(location.search);
  const utm=(query.get('utm_source')||'').trim().toLowerCase();
  const matches=(v,suffix)=>v===suffix||v.endsWith('.'+suffix);
  const fb=h=>['facebook.com','fb.com','fb.me','facebook.net','messenger.com'].some(d=>matches(h,d));
  if(query.has('fbclid')||['fb','facebook','facebook_ads','facebook-ads'].includes(utm)||fb(utm))return 'facebook';
  if(utm==='github'||matches(utm,'github.com'))return 'github';
  if(utm)return 'other';
  if(!document.referrer)return 'direct';
  try{
    const url=new URL(document.referrer);
    if(fb(url.hostname))return 'facebook';
    if(matches(url.hostname,'github.com'))return 'github';
    return url.origin===location.origin?'direct':'other';
  }catch{return 'other'}
}
let value=stored(), current=null, paused=false, hidden=document.hidden;
let notify=()=>{},activeGame=null;
let lastTick=0,lastInteraction=0,timer=0;
const state=()=>protectedBrowser()?'gpc':valid(value)?'on':value==='off'?'off':'ask';
function tick(){
  const now=performance.now();
  if(current&&current.mode!=='visit'&&!current.won&&!paused&&!hidden){
    current.ms+=Math.max(0,Math.min(now,lastInteraction+90000)-lastTick);
  }
  lastTick=now;
}
function interact(){
  if(!current||hidden||paused||current.won)return;
  tick();lastInteraction=lastTick;
}
function flush(){
  if(!current||state()!=='on')return;
  tick();
  const session=current;
  const snapshot=JSON.stringify({
    v:1,id:value,sid:session.sid,source:session.source,mode:session.mode,
    floor:session.floor,seconds:Math.min(86400,Math.floor(session.ms/1000)),won:session.won
  });
  if(snapshot===session.last)return;
  session.last=snapshot;
  // An updated snapshot supersedes previous ones. No persistent offline queue.
  const failed=()=>{if(session.last===snapshot)session.last=null};
  try{
    fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},
      body:snapshot,credentials:'omit',referrerPolicy:'no-referrer',mode:'cors',
      redirect:'error',keepalive:true,cache:'no-store'})
      .then(r=>{if(!r.ok)failed()},failed);
  }catch{failed()}
}
function reset(){
  clearInterval(timer);timer=0;current=null;
}
function begin(mode,floor){
  if(state()!=='on')return;
  // A menu visit and its first expedition share one session key.
  if(current?.mode!=='visit'){
    flush();reset();
    current={mode,sid:random(),source:originGroup(),won:false,ms:0,floor,last:null};
    timer=setInterval(()=>{if(!hidden)flush()},30000);
  }
  current.mode=mode;current.floor=floor;
  lastInteraction=lastTick=performance.now();
  if(!hidden)flush();
}
function start(game,mode='resume'){
  activeGame=game;
  if(game.won){end();return} // A replay of an imported epilogue is not a victory.
  begin(mode,game.floor+1);
}
function end(){
  flush();reset();activeGame=null;
}
function progress(game,victory){
  if(!current||current.mode==='visit'||game!==activeGame||current.won)return;
  interact();
  const floor=game.floor+1;
  if(floor>current.floor||victory){
    current.floor=Math.max(floor,current.floor);
    current.won=victory&&game.won&&floor===16;
    flush();
  }
}
function pause(on){
  if(paused===on)return;
  tick();paused=on;
  if(!on)lastInteraction=lastTick;
}
function visibility(next){
  tick();
  if(hidden===next)return;
  hidden=next;
  if(!hidden)lastInteraction=lastTick;
  flush();
}
function sync(next){
  if(value===next)return;
  reset();value=next;
  if(state()==='on'){
    if(activeGame&&!activeGame.won)start(activeGame);
    else if(!activeGame)begin('visit',0);
  }
  notify();
}
function choose(allow){
  if(protectedBrowser())return;
  const next=allow?(valid(value)?value:random()):'off';
  // A single storage write couples consent and the random browser ID.
  // If storage is blocked, the selection lasts only until this page closes.
  try{localStorage.setItem(preference,next)}catch{
    if(!allow)try{localStorage.removeItem(preference)}catch{}
  }
  sync(next);
}
window.DMStats=Object.freeze({state,choose,start,end,progress,pause,watch:fn=>{notify=fn}});
addEventListener('storage',e=>{if(e.key===preference||e.key===null)sync(stored())});
addEventListener('pagehide',()=>visibility(true));
addEventListener('pageshow',()=>{if(stored()!==null)sync(stored());visibility(document.hidden)});
document.addEventListener('visibilitychange',()=>visibility(document.hidden));
for(const type of ['keydown','pointerdown','wheel'])document.addEventListener(type,interact,{passive:true,capture:true});
if(state()==='on')begin('visit',0);
})();
