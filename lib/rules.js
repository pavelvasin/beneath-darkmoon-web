/* Deterministic party combat and campaign state. This module also runs under Node. */
(() => {
'use strict';
const roles=[
  [['Vanguard','Авангард'],56,12,8,4,0,[0,4]],
  [['Hunter','Следопыт'],40,20,7,2,1,[1,6]],
  [['Cantor','Певчий'],39,32,6,2,2,[2,5]],
  [['Weaver','Чародей'],32,38,5,1,3,[3,7]],
  [['Warden','Страж'],50,21,7,3,4,[0,2]],
  [['Seer','Провидец'],36,32,6,1,5,[5,7]]
];
const equipment=[
  [['Crownsword','Клинок короны'],1,'weapon',1],
  [['Yew bow','Тисовый лук'],11,'weapon',4],
  [['Bronze mace','Бронзовая булава'],5,'weapon',1],
  [['Star wand','Жезл звёзд'],64,'weapon',3],
  [['Ash pike','Пика из ясеня'],9,'weapon',2],
  [['Horn bow','Роговой лук'],12,'weapon',4],
  [['Rift axe','Топор разлома'],13,'weapon',1],
  [['Silver sabre','Серебряная сабля'],50,'weapon',1],
  [['Mantle of rain','Плащ дождя'],32,'armor',0],
  [['Moon plate','Лунные латы'],27,'armor',0],
  [['Ringmail','Кольчуга'],29,'armor',0],
  [['Moth sigil','Печать мотылька'],79,'charm',0],
  [['Sun ring','Кольцо солнца'],81,'charm',0],
  [['Locket of tides','Медальон прилива'],34,'charm',0]
];
const spells=[
  [['Bulwark','Бастион'],3,85,['Halve incoming damage for five turns.','Вдвое меньше урона в течение пяти ходов.']],
  [['Piercing arrow','Сквозная стрела'],4,77,['Shoot through a line of enemies.','Пронзает всех врагов на линии выстрела.']],
  [['Mend','Исцеление'],5,88,['Heal everyone and cure poison.','Восстанавливает здоровье отряда и снимает яд.']],
  [['Wildfire','Пламя'],6,68,['Blast the target and nearby enemies.','Взрыв поражает цель и врагов рядом.']],
  [['Sundering blow','Раскол'],4,7,['Deal triple damage at close range.','Тройной урон в ближнем бою.']],
  [['Recall','Возвращение'],8,68,['Revive the fallen and heal the injured.','Возвращает павших и лечит раненых.']],
  [['Snare','Силки'],4,78,['Immobilize enemies up to four steps away.','Обездвиживает врагов в радиусе четырёх клеток.']],
  [['Ice lance','Копьё льда'],5,94,['Freeze one enemy for three turns.','Замораживает цель на три хода.']]
];
const defaults=[['Aren',53,0],['Linn',58,1],['Orik',57,2],['Mira',39,3]];
const cardinal=[[0,-1],[1,0],[0,1],[-1,0]];
const level=s=>s.levels[s.floor],xy=(s,n=1,d=s.dir)=>[s.x+cardinal[d][0]*n,s.y+cardinal[d][1]*n];
const here=(e,x,y)=>e.x===x&&e.y===y;
const around=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const obstacle=(s,x,y)=>level(s).objects.find(o=>here(o,x,y)&&!o.used&&['door','secret'].includes(o.type));
const open=(s,x,y)=>level(s).grid[y]?.[x]==='.'&&!obstacle(s,x,y);
const enemy=(s,x,y)=>level(s).enemies.find(e=>e.hp>0&&here(e,x,y));
const available=o=>!o.used||!['door','secret','trap','loot','rune','npc'].includes(o.type);
function object(s) {
  const l=level(s), find=([x,y])=>l.objects.find(o=>here(o,x,y)&&available(o));
  return find(xy(s))||find([s.x,s.y]);
}
function sight(s,range=5){
  const out=[];
  for(let i=1;i<=range;i++){
    const [x,y]=xy(s,i);
    if(!open(s,x,y))break;
    const e=enemy(s,x,y);
    if(e)out.push(e);
  }
  return out;
}
const required=l=>l.objects.filter(o=>['lever','rune'].includes(o.type));
const pending=l=>required(l).filter(o=>!o.used).length+l.enemies.filter(e=>e.boss&&e.hp>0).length;
const log=(s,en,ru)=>{s.log.push(Array.isArray(en)?en:[en,ru]);if(s.log.length>75)s.log.shift()};
function roll(s,n) {s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return Math.floor(s.rng/4294967296*n)}
const item=(id,power=1)=>({id,power});
const stats=h=>({power:roles[h.role][3]+(h.weapon?.power||0)+h.rank-1,armor:roles[h.role][4]+(h.armor?.power||0)+Math.floor(h.rank/4),range:equipment[h.weapon?.id??0][3],magic:h.rank+(h.charm?.power||0)});
function create(party=defaults,difficulty=1,seed=Date.now()>>>0){
  const levels=Campaign.create();
  levels.forEach((l,f)=>{
    for(const e of l.enemies){
      e.maxHp=e.hp=Math.ceil((17+4*f+(e.art%4)*2)*(e.boss?2.2:1)*difficulty);
      e.freeze=0;e.alert=false;
    }
  });
  const heroes=party.map(([name,face,role])=>{
    const [,maxHp,maxMp,,,id]=roles[role];
    return {name,face,role,maxHp,hp:maxHp,maxMp,mp:maxMp,weapon:item(id),armor:item(role===0?9:8),charm:null,poison:0,ready:0,rank:1};
  });
  const s={version:2,levels,heroes,floor:0,x:levels[0].sx,y:levels[0].sy,dir:levels[0].dir,
    turns:0,rng:seed,difficulty,ward:0,kills:0,xp:0,food:5,potions:5,ether:3,gear:[item(4),item(11)],log:[],won:false};
  log(s,levels[0].story);log(s,levels[0].goal);
  return s;
}
function xp(s,val){
  s.xp+=val;
  while(s.xp>=16+4*s.heroes[0].rank){
    s.xp-=16+4*s.heroes[0].rank;
    for(const h of s.heroes){h.rank++;h.maxHp+=5;h.maxMp+=2;if(h.hp)h.hp+=5;h.mp+=2}
    log(s,'Party reached rank '+s.heroes[0].rank+'!','Новый уровень отряда — '+s.heroes[0].rank+'!');
  }
}
function reward(s,type){
  if(type==='gear'){
    const id=roll(s,equipment.length),p=2+Math.floor(s.floor/2)+roll(s,2);
    s.gear.push(item(id,p));
    log(s,equipment[id][0].map(n=>n+' +'+p));
  } else if(type==='heal') {
    for(const h of s.heroes){h.hp=h.maxHp;h.mp=h.maxMp;h.poison=0;h.ready=0}
    log(s,'The party is restored.','Отряд восстановил силы.');
  } else if(type==='mana'){s.ether+=2;log(s,'Two flasks of ether.','Два флакона эфира.')}
  else if(type==='food'){s.food+=2;log(s,'Two provisions.','Две порции еды.')}
  else if(type==='xp'){xp(s,15);log(s,'Gained 15 experience.','Получено 15 опыта.')}
  else {s.potions+=2;log(s,'Two healing draughts.','Два лечебных зелья.')}
}
function hurt(s,e,amount){
  const name=Campaign.foes[e.art].name;
  e.hp=Math.max(0,e.hp-amount);e.alert=true;
  log(s,name.map((n,i)=>n+'  −'+amount+(!e.hp?(i?' · побеждён':' · slain'):'')));
  if(!e.hp){
    s.kills++;xp(s,e.boss?24:8);
    if(e.boss)reward(s,'gear');
    else if(s.kills%4===0)reward(s,'potion');
  }
}
function way(s,e){
  // Enemies can hear nearby footsteps but cannot cross a closed gate.
  const queue=[[e.x,e.y,null,0]],seen=new Set();
  for(let i=0;i<queue.length;i++){
    const [x,y,first,n]=queue[i];
    if(here(s,x,y))return first;
    if(n>=6)continue;
    for(const [dx,dy] of cardinal){
      const a=x+dx,b=y+dy,k=a+','+b;
      if(seen.has(k)||!open(s,a,b)||enemy(s,a,b))continue;
      queue.push([a,b,first||[a,b],n+1]);seen.add(k);
    }
  }
  return null;
}
function turn(s,r){
  s.turns++;
  const living=()=>s.heroes.filter(h=>h.hp>0);
  for(const h of living()){
    if(h.poison>0){h.poison--;h.hp=Math.max(1,h.hp-2)}
    if(s.turns%5===0)h.mp=Math.min(h.maxMp,h.mp+1);
  }
  let strikes=0;
  for(const e of level(s).enemies){
    if(!e.hp)continue;
    if(e.freeze>0){e.freeze--;continue}
    const d=around(s,e),foe=Campaign.foes[e.art],kind=foe.kind;
    if(d>6||(!e.alert&&d>3))continue;
    const path=way(s,e);if(!path)continue;
    e.alert=true;
    let ranged=['fire','mage','ice','ranged'].includes(kind)&&d<=3&&(!((e.x-s.x)*(e.y-s.y)));
    if(ranged)for(let j=1;j<d;j++)if(!open(s,s.x+Math.sign(e.x-s.x)*j,s.y+Math.sign(e.y-s.y)*j))ranged=false;
    if(d>1&&!ranged){if(s.turns%2===0)[e.x,e.y]=path;continue}
    if(strikes>=2||!living().length||ranged&&d>1&&s.turns%2===1)continue;
    strikes++;
    const targets=living(),h=targets[roll(s,targets.length)],hero=s.heroes.indexOf(h);
    const raw=(5+s.floor+roll(s,4)+(e.boss?3:0))*s.difficulty;
    const dmg=Math.max(1,Math.round((raw-stats(h).armor)*(s.ward?0.5:1)));
    h.hp=Math.max(0,h.hp-dmg);
    if(kind==='toxic'&&roll(s,2)===0)h.poison=3;
    if(kind==='ice'&&roll(s,3)===0)h.mp=Math.max(0,h.mp-2);
    log(s,foe.name.map(n=>n+' → '+h.name+'  −'+dmg));
    r.incoming={type:'enemy',amount:dmg,hero};if(!r.fx)r.fx=r.incoming;
  }
  if(s.ward)s.ward--;
  if(!living().length)r.modal='defeat';
  return r;
}
function cross(s,delta){
  if(delta>0&&pending(level(s))){
    const n=pending(level(s));
    log(s,'The way is sealed. Objectives left · '+n,'Проход запечатан. Осталось целей · '+n);
    log(s,level(s).goal);return {};
  }
  if(s.floor+delta===s.levels.length){s.won=true;return {modal:'ending'}}
  if(s.floor+delta<0)return {};
  const from=level(s);
  from.returnPoint=[s.x,s.y,s.dir];
  s.floor+=delta;
  const l=level(s);
  [s.x,s.y,s.dir]=delta<0&&l.returnPoint?l.returnPoint:[l.sx,l.sy,l.dir];
  if(delta>0&&!l.arrived){l.arrived=true;reward(s,'food');reward(s,'mana');xp(s,10)}
  log(s,l.story);log(s,l.goal);
  return {modal:'chapter',fx:{type:'open'}};
}
function interact(s,o,answer){
  const l=level(s);
  if(!o){log(s,'Nothing within reach.','Рядом ничего нет.');return {}}
  if(o.type==='exit'||o.type==='portal')return cross(s,1);
  if(o.type==='up')return cross(s,-1);
  if(o.used&&['shrine','chest','lever'].includes(o.type)){
    log(s,'Already used.','Уже использовано.');return {};
  }
  if(o.lock&&!required(l).some(p=>p.used)){
    log(s,'A seal holds the door. Find a rune or lever.','На двери печать. Найдите руну или рычаг.');return {};
  }
  if(o.puzzle&&!o.used){
    if(answer===undefined)return {modal:'puzzle',o};
    if(answer!==o.puzzle.correct){
      log(s,'The tone is wrong. Listen again.','Неверная нота. Попробуйте снова.');return {modal:'wrong',o};
    }
  }
  if(o.type==='npc'&&o.choices?.length){
    if(answer===undefined)return {modal:'npc',o};
    const c=o.choices[answer];if(!c)return {};
    o.used=true;reward(s,c.reward);log(s,c.reply);return {modal:'read',o,text:c.reply};
  }
  if(o.text)log(s,o.text);
  if(o.type==='sign'||o.type==='torch')return {modal:'read',o,text:o.text||['A small, steady flame.','Тихий огонёк.']};
  o.used=true;
  if(o.type==='shrine')reward(s,'heal');
  if(o.type==='trap'){xp(s,4);log(s,'Trap disarmed.','Ловушка обезврежена.')}
  if(o.type==='chest'||o.type==='loot'){reward(s,o.reward||'gear');reward(s,['potion','food','mana'][roll(s,3)])}
  if(o.type==='rune'||o.type==='lever'){
    xp(s,8);
    log(s,pending(l)?'A distant bell answers.':'The exit is open.',pending(l)?'Вдали отозвался колокол.':'Путь открыт.');
  }
  if(o.type==='secret'){reward(s,'gear');log(s,'A hidden passage opens.','Тайный ход открыт.')}
  if(o.type==='door')log(s,'Gate opened.','Ворота открыты.');
  return {fx:{type:o.type==='shrine'?'heal':'open'},...(o.text&&!['door','secret'].includes(o.type)?{modal:'read',o,text:o.text}:{})};
}
function perform(s,op,a=0,b){
  const l=level(s),h=s.heroes[a],r={};
  if(s.won)return {modal:'ending'};
  if(s.heroes.every(h=>!h.hp))return {modal:'defeat'};
  if(op==='turn'){s.dir=(s.dir+a+4)%4;return {}}
  if(op==='use')return interact(s,object(s),b);
  if(op==='wait')return turn(s,r);
  if(op==='move'){
    const [x,y]=xy(s,1,(s.dir+a+4)%4);
    if(enemy(s,x,y)){
      if(a===0)return perform(s,'attack',s.heroes.findIndex(h=>h.hp&&h.ready<=s.turns));
      log(s,'An enemy blocks the way.','Дорогу преградил враг.');return {};
    }
    if(!open(s,x,y)){
      if(a===0&&obstacle(s,x,y))return interact(s,obstacle(s,x,y));
      log(s,'The way is blocked.','Дальше прохода нет.');return {};
    }
    const o=l.objects.find(o=>here(o,x,y)&&available(o));
    if(o&&!['trap','up','exit','portal','torch'].includes(o.type)&&!o.used&&a===0&&o.type!=='sign')return interact(s,o);
    s.x=x;s.y=y;r.fx={type:'step'};
    if(o&&o.type==='trap'&&!o.used){
      for(const m of s.heroes)if(m.hp)m.hp=Math.max(1,m.hp-4-s.floor);
      o.used=true;log(s,'A wire snaps. The party takes damage.','Струна лопнула. Отряд получил урон.');
    }
    if(o&&['exit','portal'].includes(o.type))return cross(s,1);
    return turn(s,r);
  }
  if(op==='rest'){
    if(l.enemies.some(e=>e.hp&&around(s,e)<=2&&way(s,e))){log(s,'There are enemies nearby.','Враг слишком близко.');return {}}
    if(!s.food){log(s,'No provisions.','Нет провизии.');return {}}
    s.food--;reward(s,'heal');s.turns+=5;return {fx:{type:'heal'}};
  }
  if(!h){if(a<0)return turn(s,r);return {}}
  if(op==='equip'){
    const it=s.gear[b];if(!it)return {};
    const slot=equipment[it.id][2],prev=h[slot];s.gear.splice(b,1);if(prev)s.gear.push(prev);h[slot]=it;return {};
  }
  if(op==='unequip'&&['weapon','armor','charm'].includes(b)&&h[b]){s.gear.push(h[b]);h[b]=null;return {}}
  if(op==='drink'||op==='ether'){
    const mana=op==='ether',key=mana?'ether':'potions';
    if(s[key]&&(!mana||h.hp)&&h[mana?'mp':'hp']<h[mana?'maxMp':'maxHp']){
      s[key]--;if(mana)h.mp=h.maxMp;else {h.hp=h.maxHp;h.poison=0}
      log(s,h.name+' · restored',h.name+' · силы восстановлены');return {fx:{type:'heal',hero:a}};
    }
    log(s,'Cannot use this now.','Сейчас это не поможет.');return {};
  }
  if(!h.hp){log(s,'This hero has fallen.','Этот герой пал.');return {}}
  if(h.ready>s.turns){log(s,'Use another hero or wait a turn.','Выберите другого героя или пропустите ход.');return {}}
  const p=stats(h);
  if(op==='attack'){
    const e=sight(s,p.range)[0];
    if(!e){log(s,'No foe in range. Face your target.','Цель вне досягаемости. Повернитесь к врагу.');return {}}
    const crit=!roll(s,8),amount=(p.power+roll(s,4))*(crit?2:1);
    hurt(s,e,amount);h.ready=s.turns+2;
    r.fx={type:p.range>2?'bolt':'hit',amount,hero:a};return turn(s,r);
  }
  if(op==='cast'&&roles[h.role][6].includes(b)){
    const [,cost]=spells[b],e=sight(s,b===4?1:5)[0];
    if(h.mp<cost){log(s,'Not enough focus.','Не хватает маны.');return {}}
    if(!e&&[1,3,4,7].includes(b)){log(s,'No target ahead.','Впереди нет цели.');return {}}
    h.mp-=cost;h.ready=s.turns+2;
    const amount=10+3*p.magic+roll(s,6);
    log(s,spells[b][0].map(n=>h.name+' · '+n));
    if(b===0)s.ward=6;
    if(b===1)for(const f of sight(s))hurt(s,f,amount);
    if(b===2||b===5)for(const m of s.heroes){if(m.hp||b===5)m.hp=Math.min(m.maxHp,m.hp+amount);m.poison=0}
    if(b===3)for(const f of l.enemies)if(f.hp&&around(f,e)<=1)hurt(s,f,amount+5);
    if(b===4)hurt(s,e,3*p.power);
    if(b===6)for(const f of l.enemies)if(around(s,f)<=4)f.freeze=4;
    if(b===7){e.freeze=4;hurt(s,e,amount)}
    r.fx={type:['ward','bolt','heal','fire','hit','heal','frost','frost'][b],amount:b===4?3*p.power:b===3?amount+5:[0,6].includes(b)?0:amount,hero:a};
    return turn(s,r);
  }
  return {};
}
globalThis.Rules={roles,equipment,spells,defaults,cardinal,create,perform,object,level,pending,sight,stats,around};
})();
