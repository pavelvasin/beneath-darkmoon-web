'use strict';
const $=id=>document.getElementById(id),panel=$('panel'),mac=window.macGame;
const icons={
 atlas:'M2 5l6-3 8 3 6-3v17l-6 3-8-3-6 3V5ZM8 2v17M16 5v17',
 play:'M6 3L20 12 6 21Z', sword:'M4 20L18 6M14 4L21 3 20 10 10 18 6 14ZM3 12L12 21M3 19L5 21',
 book:'M12 6Q6 2 2 5V20Q6 17 12 21Q18 17 22 20V5Q18 2 12 6V21',
 party:'M9 13a4.5 4.5 0 1 0 0-9 4.5 4.5 0 1 0 0 9M2 21Q2 15 9 15T16 21M16 5Q22 8 16 12M17 15Q22 16 22 21',
 camp:'M3 21L15 3M21 21L9 3M2 21H22M9 21L12 15 15 21', 
 settings:'M3 6H8M13 6H21M3 18H12M17 18H21M3 12H5M10 12H21M8 4H13V8H8ZM5 10H10V14H5ZM12 16H17V20H12Z',
 sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19', mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M16 15L22 9',
 expand:'M3 9V3H9M15 3H21V9M3 15V21H9M15 21H21V15',shrink:'M3 9H9V3M15 3V9H21M3 15H9V21M15 21V15H21',
 hd:'M2 4H22V18H2ZM8 21H16M12 4V18M5 8H9M5 11H8',
 help:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9C9 5 16 5 16 9C16 12 12 11 12 14M12 17V17.2',
 globe:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M2 12H22M12 2Q4 12 12 22Q20 12 12 2',
 close:'M5 5L19 19M19 5L5 19',pause:'M8 5V19M16 5V19',mouse:'M5 9a7 7 0 0 1 14 0V15a7 7 0 0 1-14 0ZM5 10H19M12 2V10',
 ccw:'M10 5L4 11 10 17M4 11H14Q20 11 20 17V20',cw:'M14 5L20 11 14 17M20 11H10Q4 11 4 17V20',up:'M5 11L12 4 19 11M12 4V21',down:'M5 13L12 20 19 13M12 20V3',left:'M11 5L4 12 11 19M4 12H21',right:'M13 5L20 12 13 19M20 12H3',
 exit:'M9 4H3V20H9M8 12H21M15 6L21 12 15 18',save:'M4 3H16L21 8V21H4ZM8 3V10H16V3M8 21V14H16V21',moon:'M21 14A9.5 9.5 0 0 1 10 3A9.5 9.5 0 1 0 21 14ZM17 3V9M14 6H20'
};
const icon=k=>k?'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>':'';
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const btn=(action,sym,label,hint=label,cls='')=>'<button type="button" data-action="'+action+'" title="'+escapeHTML(hint)+'" aria-label="'+escapeHTML(hint)+'" class="'+cls+'">'+icon(sym)+label+'</button>';

const esc=escapeHTML,prefKey='chimes.pref.2';
const prefs={lang:'en',sound:true,volume:.36,text:1,bright:1,mini:true,keys:['KeyQ','KeyW','KeyE','KeyA','KeyS','KeyD']};
try{Object.assign(prefs,JSON.parse(localStorage.getItem(prefKey))||{})}catch{}
const t=(en,ru)=>prefs.lang==='ru'?ru:en,tr=pair=>Array.isArray(pair)?t(...pair):pair;
const R=Rules;let game=null,fx=null,auto=null,modal='',index=0,storyTicker,toastTimer,remap=-1,party,difficulty=1,mapping=false;
const title=()=>t('The Sixteen Strokes','Шестнадцать ударов');
const group=content=>'<div class="group">'+content+'</div>';
const bar=(n,max,cls='')=>'<div class="bar '+cls+'"><i style="width:'+Math.round(n/max*100)+'%"></i></div>';
const portrait=(n,action,label,extra='')=>{
  const side=n<53?10:3,rows=n<53?6:2,i=n<53?n:n-53;
  return '<button data-action="'+action+'" aria-label="'+esc(label)+'" class="portrait" style="background-image:url(art/'+(n<53?'portraits':'party')+'.webp);background-size:'+side*100+'% '+rows*100+'%;background-position:'+(i%side)*100/(side-1)+'% '+Math.floor(i/side)*100/(rows-1)+'%">'+extra+'</button>';
};
const item=n=>'<canvas aria-hidden="true" width="96" height="96" data-gear="'+n+'"></canvas>';
const itemName=g=>g?tr(R.equipment[g.id][0])+' +'+g.power:t('Unarmed','Без оружия');
function paintItems(root=document){
  root.querySelectorAll('canvas[data-gear]').forEach(cv=>{
    const image=itemArt(Number(cv.dataset.gear));if(!image)return;
    const ctx=cv.getContext('2d');ctx.clearRect(0,0,96,96);ctx.drawImage(image,0,0);
  });
}
addEventListener('itemsready',()=>paintItems());
function toast(text){
  const out=$('toast');clearTimeout(toastTimer);
  (panel.open?panel:document.querySelector('main')).append(out);
  out.textContent=text;out.hidden=false;toastTimer=setTimeout(()=>out.hidden=true,2600);
}
const saveFail=()=>toast(t('Could not save. Export a copy from camp.','Ошибка записи. Экспортируйте копию в лагере.'));
function checkpoint(){
  if(!game||game.heroes.every(h=>!h.hp))return Promise.resolve();
  auto=game;return Chronicle.save(0,game).catch(saveFail);
}
window.darkmoonBeforeQuit=checkpoint;
addEventListener('pagehide',checkpoint);
function apply(){
  const root=document.documentElement;root.lang=prefs.lang;
  root.style.setProperty('--text',prefs.text);root.style.setProperty('--bright',prefs.bright);
  Music.volume(prefs.sound?prefs.volume:0);
  try{localStorage.setItem(prefKey,JSON.stringify(prefs))}catch{}
  mac?.setLanguage(prefs.lang);
}
function tools(){
  const iconBtn=(a,k,l)=>btn(a,k,'',l);
  const full=mac?.isFullscreen||document.fullscreenElement;
  $('toolbar').innerHTML=(game?iconBtn('map','atlas',t('Map · Tab','Карта · Tab'))+iconBtn('journal','book',t('Journal · J','Дневник · J')):'')+
   iconBtn('help','help',t('Controls · F1','Управление · F1'))+btn('lang','',prefs.lang.toUpperCase(),t('Switch to Russian','Переключить на английский'))+
   iconBtn('sound',prefs.sound?'sound':'mute',t('Sound','Звук'))+
   (game?iconBtn('settings','settings',t('Settings','Настройки'))+iconBtn('pause','pause',t('Pause · F2','Пауза · F2')):'')+
   '<hr>'+iconBtn('full',full?'shrink':'expand',full?t('Windowed','В окне'):t('Full screen','На весь экран'));
}
const moves=()=>[t('Turn left','Поворот влево'),t('Forward','Вперёд'),t('Turn right','Поворот вправо'),t('Step left','Шаг влево'),t('Back','Назад'),t('Step right','Шаг вправо')];
const keyName=x=>x.replace('Key','').replace('Arrow','');
const stats=window.DMStats;
const statsInfo=()=>t(
  'The developer receives a random browser ID, referral source, visits, game starts, play time, deepest floor and wins.',
  'Автор получит случайный код браузера, источник перехода и данные о визитах, запусках, времени игры, достигнутом этаже и победах.'
);
function statsPrompt(){
  const el=$('stats-invite');
  if(!el)return;
  el.hidden=stats?.state()!=='ask';
  $('home').classList.toggle('awaiting-statistics',!el.hidden);
  if(el.hidden){el.replaceChildren();return}
  el.innerHTML='<h3 id="stats-title">'+t('Share game statistics?','Отправлять статистику автору?')+'</h3>'+
    '<p>'+statsInfo()+' '+t('You can change this in Settings.','Выбор можно изменить в настройках.')+'</p>'+
    '<div>'+btn('statsNo','',t('No thanks','Нет, спасибо'))+btn('statsYes','',t('Allow','Разрешить'))+'</div>';
}
function statsSetting(){
  if(!stats)return '';
  const enabled=stats.state()==='on',blocked=stats.state()==='gpc';
  const text=blocked?t('Disabled by Global Privacy Control.','Отключено сигналом Global Privacy Control.'):statsInfo();
  const control=blocked?'':'<button role="switch" aria-checked="'+enabled+'" aria-label="'+t('Game statistics','Игровая статистика')+'" data-action="statsSwitch">'+
    (enabled?t('On','Вкл.'):t('Off','Выкл.'))+'</button>';
  return line(t('Game statistics','Игровая статистика')+'<small class="muted">'+text+'</small>',control);
}
stats?.watch(()=>{
  statsPrompt();
  if(modal==='settings'){settings();panel.querySelector('[data-action="statsSwitch"]')?.focus()}
});
function refresh(){
  apply();tools();
  $('home').hidden=!!game;$('game').hidden=!game;
  $('subtitle').textContent=title();statsPrompt();
  if(!game){
    const list=[
      ...(auto?[['continue','play',t('Continue','Продолжить'),tr(R.level(auto).name)]]:[]),
      ['quick','sword',t('Quick Start','Быстрый старт'),t('Enter the orchard with four ready heroes.','Войти в сад с готовым отрядом.')],
      ['new','party',t('Create Party','Создать отряд'),t('Choose four heroes, their roles and difficulty.','Выбрать героев, классы и сложность.')],
      ['load','book',t('Load Game','Загрузить игру'),t('Resume a saved expedition or import a file.','Продолжить игру или открыть файл.')],
      ['intro','moon',t('Prologue','Пролог'),t('How the valley lost its voice.','Как долина потеряла голос.')],
      ['settings','settings',t('Settings','Настройки'),t('Language, controls, display and audio.','Язык, управление, экран и звук.')]
    ];
    $('choices').innerHTML=list.map(row=>btn(...row)).join('');
    $('note').textContent=list[0][3];
    [...$('choices').children].forEach((el,i)=>el.onmouseover=el.onfocus=()=>$('note').textContent=list[i][3]);
    $('foot').innerHTML=btn('help','help',t('Controls','Управление'))+(mac?btn('browser','globe',t('Open in Browser','Открыть в браузере')):'');
    return;
  }
  $('move').innerHTML=moves().map((s,i)=>btn('step:'+i,['ccw','up','cw','left','down','right'][i],'<kbd>'+keyName(prefs.keys[i])+'</kbd>',s)).join('');
  $('verbs').innerHTML=btn('use','mouse',t('Interact','Действие'))+btn('camp','camp',t('Camp','Лагерь'));
  $('mini').hidden=!prefs.mini;
  $('mini').querySelector('small').textContent=t('Map · Tab','Карта · Tab');
  hud();
}
const labels={
 door:['Open gate','Открыть ворота'],secret:['Examine wall','Осмотреть стену'],chest:['Open chest','Открыть сундук'],
 npc:['Speak','Поговорить'],shrine:['Pray','Помолиться'],sign:['Read','Прочесть'],rune:['Solve rune','Разгадать руну'],
 exit:['Descend','Спуститься'],portal:['Enter portal','Войти в портал'],up:['Go back','Вернуться'],lever:['Pull lever','Потянуть рычаг'],
 loot:['Pick up','Поднять'],trap:['Disarm','Обезвредить'],torch:['Examine','Осмотреть']
};
let previousCards='';
function hud(hit){
  const s=game,l=R.level(s),o=R.object(s),e=R.sight(s)[0];
  $('location').textContent=String(s.floor+1).padStart(2,'0')+'   ·   '+tr(l.name);
  $('heading').textContent='✦   '+t('NESW','СВЮЗ')[s.dir]+'   ✦';
  $('target').innerHTML=e?esc(tr(Campaign.foes[e.art].name))+' · '+e.hp+'<i style="width:'+100*e.hp/e.maxHp+'%"></i>':'';
  const near=e&&R.around(s,e)===1;
  $('focus').hidden=!near&&(!o||o.used);
  $('focus').textContent=near?t('Attack  ·  Space','Удар  ·  Пробел'):o?tr(labels[o.type])+'  ·  M':'';
  $('focus').dataset.action=near?'best':'use';
  $('rosterHead').innerHTML=t('Adventuring party','Ваш отряд')+'<span>'+t('Rank ','Ур. ')+s.heroes[0].rank+'</span>';
  const cards=s.heroes.map((h,i)=>{
    const tired=h.ready>s.turns,role=R.roles[h.role],info=esc(h.name);
    return '<section class="member '+(!h.hp?'dead':hit?.hero===i?'struck':'')+'">'+portrait(h.face,'bag:'+i,h.name,'<b>'+(h.poison?t('Poison','Яд'):h.hp?h.rank:'†')+'</b>')+
      '<div class="sheet"><div class="hero"><strong>'+info+'</strong><small>'+tr(role[0])+'</small></div>'+
      '<div class="gauge">HP '+bar(h.hp,h.maxHp)+h.hp+' / '+h.maxHp+'</div>'+
      '<div class="gauge">MP '+bar(h.mp,h.maxMp,'mana')+h.mp+' / '+h.maxMp+'</div>'+
      '<div class="hands"><button data-action="attack:'+i+'" title="'+itemName(h.weapon)+'" aria-label="'+t('Attack','Удар')+' '+info+'">'+
       (tired?'⌛':h.weapon?item(R.equipment[h.weapon.id][1]):'✦')+'<kbd>'+(i+1)+'</kbd></button>'+
      '<button data-action="spells:'+i+'" title="'+t('Abilities','Способности')+'" aria-label="'+t('Abilities','Способности')+' '+info+'">'+item(R.spells[role[6][0]][2])+'<kbd>⇧'+(i+1)+'</kbd></button></div></div></section>';
  }).join('');
  // Replacing the card nodes also throws away their eight painted icons.
  if(hit||cards!==previousCards){
    previousCards=cards;
    $('cards').innerHTML=cards;
    paintItems($('cards'));
  }
  $('status').innerHTML='<span>'+t('Food','Еда')+' '+s.food+' &nbsp; · &nbsp; '+t('Potions','Зелья')+' '+s.potions+(s.ward?' &nbsp; ◇ '+s.ward:'')+'</span>'+btn('wait','',t('Wait · .','Ждать · .'));
  $('feed').innerHTML='<small>'+t('Journal','Дневник')+'<span>'+t('Turn ','Ход ')+s.turns+'</span></small>'+s.log.slice(-2).map(p=>'<div>'+esc(tr(p))+'</div>').join('');
  if(prefs.mini)Atlas.mini($('radar'),s,prefs.lang);
}
function close(){
  clearInterval(storyTicker);remap=-1;modal='';
  if(panel.open){panel.close();wakeScene()}
  stats?.pause(false);
  if(panel.contains($('toast')))document.querySelector('main').append($('toast'));
  panel.className='';panel.replaceChildren();
}
function show(kind,heading,content,opts={}){
  close();modal=kind;stats?.pause(true);
  if(opts.cinema)panel.className='cinema';
  panel.innerHTML=(opts.art?'<div class="banner" style="background-image:url(art/'+opts.art+'.webp)"></div>':'')+
    (opts.fixed?'':btn('close','close','',t('Close','Закрыть'),'close'))+
    '<div class="inside"><h2 id="ptitle">'+esc(heading)+'</h2>'+content+'</div>';
  panel.showModal();panel.scrollTop=0;paintItems(panel);
}
const line=(a,b)=>'<div class="line"><span>'+a+'</span>'+b+'</div>';
const primary=(act,label)=>btn(act,'',label,label,'primary');
const choice=(act,iconHTML,title,description='',disabled=false)=>'<button class="choice" data-action="'+act+'" '+(disabled?'disabled':'')+'>'+iconHTML+'<div>'+esc(title)+(description?'<small>'+esc(description)+'</small>':'')+'</div></button>';
function start(s,mode='resume'){
  close();game=s;fx=null;Scene.prepare(s);Atlas.explore(s);refresh();wakeScene();checkpoint();Music.play('start');
  stats?.start(s,mode);
  if(s.won)film(true);
}
function play(op,a,b){
  const hadWon=game.won,oldFloor=game.floor;
  const result=R.perform(game,op,a,b);
  if(oldFloor!==game.floor)Scene.prepare(game);
  stats?.progress(game,!hadWon&&result.modal==='ending');
  Atlas.explore(game);hud(result.incoming);checkpoint();
  if(result.fx){fx={...result.fx,start:performance.now()};Music.play(fx.type)}
  else if(op!=='turn')Music.play('tick');
  if(result.modal)eventDialog(result);
}
function best(){
  const ds=R.sight(game)[0],d=ds?R.around(game,ds):1;
  const candidates=game.heroes.map((h,i)=>[h,i]).filter(([h])=>h.hp&&h.ready<=game.turns&&R.stats(h).range>=d);
  candidates.sort(([a],[b])=>R.stats(b).power-R.stats(a).power);
  if(!ds&&R.object(game))play('use');
  else if(ds&&!candidates.length)play('wait');
  else play('attack',candidates[0]?.[1]??0);
}
function actionStep(i){
  if(i===0||i===2)play('turn',i-1);else play('move',[0,0,0,3,2,1][i]);
}
function map(){
  mapping=true;stats?.pause(true);
  Atlas.open(game,prefs.lang,()=>{mapping=false;stats?.pause(false);hud();wakeScene();checkpoint()});
}
// A painted vignette for each of the sixteen locations. Time and combat pause here.
const visions=[
 ['SOUT1',2],['SOUT3',0,1,2,3],['SOUT2',1],['MAGE',0,1,2,3],
 ['ALTAR',0,1,2,3],['WINDING',0,1,2,3],['DREAM',0,1],['CRIMRING',0,1,2,3],
 ['STONEGIA',0,1,2,3],['RELIC',0],['CRYSTAL',2],['AIRSEAL',1,2,3],
 ['STUDY',0,1],['SOUT4',0,1],['RITUAL',0,1,2,3],['DRAGON',0,1]
];
function vision(sequence){
  const [name,...poses]=sequence;
  const banner=panel.querySelector('.banner');let next=0;
  banner.style.backgroundImage='url(art/story-'+name+'.webp)';
  banner.style.backgroundSize='200% 200%';
  const change=()=>{
    const pos=poses[next++];
    banner.style.backgroundPosition=(pos%2)*100+'% '+Math.floor(pos/2)*100+'%';
    if(next>=poses.length)clearInterval(storyTicker);
  };
  if(poses.length>1)storyTicker=setInterval(change,480);
  change();
}
function eventDialog(r){
  const s=game,l=R.level(s),o=r.o;
  if(r.modal==='ending')return film(true);
  if(r.modal==='defeat'){Music.play('defeat');return show('defeat',t('The valley falls silent','Долина умолкла'),'<p>'+t('Resume from your last safe turn or load a manual save.','Вернитесь к последнему сохранённому ходу или выберите ячейку.')+'</p>'+group(primary('continue',t('Try again','Повторить'))+btn('load','book',t('Load','Загрузить'))+btn('home','exit',t('Main menu','Меню'))),{fixed:true})}
  if(r.modal==='chapter'){
    Music.play('chapter');
    show('chapter',tr(l.name),'<p>'+esc(tr(l.story))+'</p><p>'+esc(tr(l.goal))+'</p>'+primary('close',t('Enter','Войти')),{art:'temple',cinema:true});
    vision(visions[s.floor]);return;
  }
  if(r.modal==='npc')return show('npc',t('A voice in the dark','Голос во мраке'),'<div class="talker"><div class="guest g'+o.art+'"></div></div><p>'+esc(tr(o.text))+'</p>'+o.choices.map((c,i)=>choice('answer:'+i,icon('book'),tr(c.label))).join(''));
  if(r.modal==='puzzle'||r.modal==='wrong')return show('puzzle',t('Inscribed seal','Печать с надписью'),(r.modal==='wrong'?'<p>'+esc(tr(s.log.at(-1)))+'</p>':'')+'<p>'+esc(tr(o.puzzle.question))+'</p>'+o.puzzle.answers.map((v,i)=>choice('answer:'+i,'✧',tr(v))).join(''));
  show('read',tr(labels[o.type]),'<p>'+esc(tr(r.text))+'</p>'+primary('close',t('Continue','Продолжить')));
}
// Keep one animation loop. Menus, maps and hidden tabs need no scene callbacks.
let lastDraw=-Infinity,scheduled=false;
function wakeScene(){
  if(!scheduled&&game&&!mapping&&!document.hidden){
    scheduled=true;requestAnimationFrame(frame);
  }
}
function frame(tm){
  scheduled=false;
  if(!game||mapping||document.hidden||(panel.open&&!(fx&&tm-fx.start<750)))return;
  if(tm-lastDraw>=32){
    lastDraw=tm;
    if(fx&&tm-fx.start>1000)fx=null;
    const state=Scene.draw($('scene'),game,tm,fx);
    const view=$('frame');
    if(state==='ready'){
      if(view.hasAttribute('data-arrival'))view.removeAttribute('data-arrival');
    }else{
      const message=state==='loading'?t('Loading…','Загрузка…'):
        t('Scene unavailable. Reload to retry.','Сцена не загрузилась. Обновите страницу.');
      if(view.dataset.arrival!==message)view.dataset.arrival=message;
    }
  }
  wakeScene();
}
document.addEventListener('visibilitychange',wakeScene);
addEventListener('pageshow',wakeScene);
function film(end=false,n=0){
  const text=(end?Campaign.ending:Campaign.intro)[n],last=n===2;
  const sheets=end?['story-DRAGON','story-END','story-END']:['intro','story-NIGHT','story-HERALD'];
  const seq=end?[[0,1,2,3],[0,1],[2,2,2,3]]:[[0],[0,1],[0,1,2,3]];
  const next=last?(end?'home':'quick'):(end?'ending:':'intro:')+(n+1);
  const cut=last?(end?t('Main menu','В меню'):t('Begin','В путь')):t('Continue','Дальше');
  const stats=end&&game?'<small class="muted">'+game.turns+t(' turns · ',' ходов · ')+game.kills+t(' victories',' побед')+'</small>':'';
  show('film','', '<div class="eyebrow">'+(end?t('Epilogue','Эпилог'):t('Prologue','Пролог'))+' · 0'+(n+1)+' / 03</div><p>'+esc(tr(text))+'</p>'+stats+group(primary(next,cut)+(n?btn((end?'ending:':'intro:')+(n-1),'',t('Back','Назад')):'')+(!end?btn('close','',t('Main menu','В меню')):'')),{art:sheets[n],cinema:true,fixed:end});
  const banner=panel.querySelector('.banner');let j=0;
  if(sheets[n]!=='intro'){
    banner.style.backgroundSize='200% 200%';
    const update=()=>{const i=seq[n][j];banner.style.backgroundPosition=(i%2)*100+'% '+Math.floor(i/2)*100+'%';if(j<seq[n].length-1)j++;else clearInterval(storyTicker)};
    update();storyTicker=setInterval(update,n===2?550:900);
  }
  if(end)Music.play('ending');
}
function creator(){
  show('new',t('Gather the party','Соберите отряд'),'<p>'+t('Select a portrait to change it. The party shares all supplies.','Нажмите на портрет, чтобы сменить его. Припасы общие для всех.')+'</p>'+
    party.map(([name,face,role],i)=>'<div class="person">'+portrait(face,'faces:'+i,t('Change portrait','Сменить портрет'))+
    '<input aria-label="'+t('Name','Имя')+' '+(i+1)+'" data-name="'+i+'" maxlength="16" value="'+esc(name)+'"><select data-role="'+i+'" aria-label="'+t('Class','Класс')+' '+(i+1)+'">'+R.roles.map((v,k)=>'<option value="'+k+'" '+(k===role?'selected':'')+'>'+tr(v[0])+'</option>').join('')+'</select></div>').join('')+
    line(t('Difficulty','Сложность'),'<select id="difficulty">'+[.72,1,1.35].map((v,i)=>'<option value="'+v+'" '+(v===difficulty?'selected':'')+'>'+t(['Story','Normal','Veteran'][i],['Сюжет','Обычная','Ветеран'][i])+'</option>').join('')+'</select>')+group(primary('begin',t('Start expedition','Начать поход'))+btn('classes','book',t('Classes','Классы'))));
}
function bag(i){
  index=i;const h=game.heroes[i],p=R.stats(h);
  const gear=(g,action)=>'<button class="item" data-action="'+action+'">'+item(R.equipment[g.id][1])+'<div>'+itemName(g)+'<small>'+tr({weapon:['Attack','Атака'],armor:['Armor','Защита'],charm:['Magic','Магия']}[R.equipment[g.id][2]])+'</small></div></button>';
  const equipped=['weapon','armor','charm'].map(k=>h[k]?gear(h[k],'un:'+k):'').join('');
  show('bag',h.name+' · '+tr(R.roles[h.role][0]),'<div class="group">'+portrait(h.face,'none',h.name)+'<div>HP '+h.hp+' / '+h.maxHp+' &nbsp; MP '+h.mp+' / '+h.maxMp+'<br>'+t('Attack ','Урон ')+p.power+t(' · Range ',' · Дальность ')+p.range+t(' · Armor ',' · Защита ')+p.armor+t(' · Magic ',' · Магия ')+p.magic+
    '<small class="muted">XP '+game.xp+' / '+(16+h.rank*4)+'</small></div></div>'+
    group(btn('drink','',t('Heal','Лечить')+' · '+game.potions)+btn('ether','',t('Ether','Эфир')+' · '+game.ether)+btn('spells:'+i,'book',t('Abilities','Способности')))+
    '<p></p><div class="eyebrow">'+t('Equipped · select to remove','Надето · нажмите, чтобы снять')+'</div><div class="gear">'+equipped+'</div><p></p>'+
    '<div class="eyebrow">'+t('Pack · select to equip','Рюкзак · нажмите, чтобы надеть')+'</div><div class="list gear">'+game.gear.map((g,n)=>gear(g,'equip:'+n)).join('')+'</div>'+
    group(btn('bag:'+((i+3)%4),'left',t('Previous','Назад'))+btn('bag:'+((i+1)%4),'right',t('Next hero','Вперёд'))));
}
function spells(i){
  index=i;const h=game.heroes[i];
  show('spells',h.name+' · '+h.mp+' MP',R.roles[h.role][6].map(n=>{
    const [name,cost,ic,text]=R.spells[n];
    return choice('cast:'+n,item(ic),tr(name)+' · '+cost+' MP',tr(text),!h.hp||h.ready>game.turns||cost>h.mp);
  }).join('')+group(btn('bag:'+i,'party',t('Inventory','Инвентарь'))+btn('ether','',t('Ether','Эфир')+' · '+game.ether)));
}
async function slots(saving){
  const all=await Promise.all(Array.from({length:7},(_,i)=>Chronicle.load(i).catch(()=>null)));
  show('slots',saving?t('Save game','Сохранить игру'):t('Load game','Загрузить игру'),
   all.map((s,i)=>{
     if(!i&&saving)return '';
     const detail=s?tr(R.level(s).name)+' · '+t('Turn ','Ход ')+s.turns+' · '+new Date(s.saved).toLocaleString(prefs.lang):'';
     return choice((saving?'write:':'resume:')+i,i?'0'+i:'◇',!i?t('Autosave','Автосохранение'):s?.title||t('Empty slot','Пустая ячейка'),detail,!saving&&!s);
   }).join('')+group(btn('import','up',t('Import JSON','Импорт JSON'))+(game?btn('export','down',t('Export current game','Экспорт игры')):'')));
}
function camp(pause){
  show(pause?'pause':'camp',pause?t('Paused','Пауза'):t('Camp','Лагерь'),'<p>'+esc(tr(R.level(game).goal))+'</p>'+
    choice('rest',icon('camp'),t('Rest','Отдых')+' · '+game.food,t('Spend one provision to restore the party away from enemies.','Вдали от врагов потратьте порцию еды и восстановите отряд.'))+
    choice('save',icon('save'),t('Save game','Сохранить игру'))+choice('load',icon('book'),t('Load game','Загрузить игру'))+
    group(btn('export','down',t('Export','Экспорт'))+btn('import','up',t('Import','Импорт'))+btn('settings','settings',t('Settings','Настройки'))+btn('home','exit',t('Main menu','В меню')))+group(primary('close',t('Resume','Продолжить'))));
}
function settings(){
  const range=(k,a,b)=>'<input aria-label="'+k+'" data-set="'+k+'" type="range" min="'+a+'" max="'+b+'" step=".05" value="'+prefs[k]+'">';
  show('settings',t('Settings','Настройки'),line(t('Language','Язык'),btn('lang','globe',t('English','Русский')))+line(t('Effects volume','Громкость'),range('volume',0,1))+
    line(t('Text size','Размер текста'),range('text',.85,1.25))+line(t('Brightness','Яркость'),range('bright',.75,1.5))+
    line(t('Mini-map','Мини-карта'),btn('mini','atlas',prefs.mini?t('Show','Показана'):t('Hide','Скрыта')))+
    statsSetting()+'<div class="eyebrow">'+t('Select a key to reassign','Нажмите клавишу для переназначения')+'</div>'+
    '<div class="gear">'+moves().map((m,i)=>btn('remap:'+i,'',m+' · '+keyName(prefs.keys[i]))).join('')+'</div>'+group(primary('close',t('Done','Готово'))+btn('resetKeys','',t('Reset keys','Сбросить клавиши'))));
}
function help(){
  const rows=[
    [prefs.keys.map(keyName).join(' '),t('Turn, advance, strafe and back up','Повороты, шаг вперёд, вбок и назад')],
    ['1–4  ·  Space',t('Attack with a hero or the best available weapon','Атака героем или лучшим доступным оружием')],
    ['⇧ 1–4',t('Choose a spell or class ability','Заклинания и способности класса')],
    ['I',t('Select a portrait for the pack and potions','Нажмите на портрет для доступа к вещам и зельям')],
    ['M / G',t('Use or take an object one step ahead','Действие с предметом перед собой')],
    ['Tab · J',t('Map and notes · Journal','Карта и заметки · Дневник')],
    ['C · F2',t('Camp and save · Pause','Лагерь и сохранение · Пауза')],
    ['.',t('Wait a turn','Пропустить ход')]
  ];
  show('help',t('Controls','Управление'),'<p>'+t('Moving, attacking and waiting advance time. Turn freely. Face an enemy to attack. Alternate heroes while they recover.','Время идёт при шагах, атаках и ожидании. Повороты свободны. Для удара повернитесь к врагу. Чередуйте героев, пока они восстанавливаются.')+'</p>'+rows.map(([k,s])=>line(s,'<kbd>'+k+'</kbd>')).join('')+
    '<p>'+t('Save slots follow this device. Use Export at camp to carry the party and map to another browser.','Ячейки сохраняются на устройстве. Для переноса отряда и карты откройте экспорт в лагере.')+'</p>');
}
function journal(){
  const l=R.level(game);
  show('journal',tr(l.name),'<p>'+esc(tr(l.story))+'</p><h3>'+esc(tr(l.goal))+'</h3><div class="eyebrow">'+t('Objectives left','Осталось целей')+' · '+R.pending(l)+'</div><div class="list">'+game.log.slice().reverse().map(row=>'<p>'+esc(tr(row))+'</p>').join('')+'</div>'+group(btn('map','atlas',t('View map','Карта'))+btn('chapter','moon',t('Chapter','Глава'))));
}
function replace(action){
  if(!auto)return false;
  show('confirm',t('New expedition','Новый поход'),'<p>'+t('A new party replaces the autosave. Your six manual slots will stay intact.','Новый отряд заменит автосохранение. Шесть ручных ячеек сохранятся.')+'</p>'+group(primary(action,t('Begin','Начать'))+btn('close','',t('Cancel','Отмена'))));
  return true;
}
async function chooseFile(file){
  try{
    const next=await Chronicle.importGame(file);if(!next)return;
    incoming=next;show('import',t('Import party','Импорт отряда'),'<p>'+esc(tr(R.level(next).name))+' · '+next.turns+'</p><p>'+t('This replaces the autosave.','Импорт заменит автосохранение.')+'</p>'+primary('accept',t('Load','Загрузить')));
  }catch{toast(t('Choose a valid version 2 save.','Нужно сохранение версии 2.'))}
}
let incoming;
async function action(code){
  const [a,k]=code.split(':'),i=Number(k);
  if(a==='none')return;
  if(a!=='sound')Music.play('tick');
  switch(a){
    case 'close':close();break;
    case 'statsYes':case 'statsNo':stats?.choose(a==='statsYes');break;
    case 'statsSwitch':stats?.choose(stats.state()!=='on');break;
    case 'quick':if(!replace('fresh'))start(R.create(),'new');break;
    case 'fresh':start(R.create(),'new');break;
    case 'new':party=R.defaults.map(row=>row.slice());creator();break;
    case 'begin':if(!replace('custom'))start(R.create(party,difficulty),'new');break;
    case 'custom':start(R.create(party,difficulty),'new');break;
    case 'faces':index=i;show('faces',t('Portrait','Портрет'),'<div class="faces">'+Array.from({length:59},(_,n)=>portrait(n,'face:'+n,String(n+1))).join('')+'</div>'+group(btn('creator','',t('Back','Назад'))));break;
    case 'face':party[index][1]=i;creator();break;
    case 'creator':creator();break;
    case 'classes':show('classes',t('Classes','Классы'),R.roles.map(r=>line(tr(r[0]),'<small>'+r[1]+' HP · '+r[2]+' MP<br>'+r[6].map(n=>tr(R.spells[n][0])).join(' · ')+'</small>')).join('')+group(primary('creator',t('Back','Назад'))));break;
    case 'intro':case 'ending':film(a==='ending',i||0);break;
    case 'home':await checkpoint();stats?.end();game=null;close();auto=await Chronicle.load(0);refresh();break;
    case 'continue':case 'resume':{const s=await Chronicle.load(a==='continue'?0:i);if(s)start(s);break}
    case 'lang':prefs.lang=t('ru','en');refresh();if(modal==='settings')settings();break;
    case 'sound':prefs.sound=!prefs.sound;apply();tools();Music.play('tick');break;
    case 'mini':prefs.mini=!prefs.mini;refresh();settings();break;
    case 'full':if(mac)await mac.toggleFullscreen();else if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();break;
    case 'browser':if(mac)await mac.openBrowser();break;
    case 'help':help();break;
    case 'settings':settings();break;
    case 'remap':remap=i;toast(t('Press a letter key','Нажмите буквенную клавишу'));break;
    case 'resetKeys':prefs.keys=['KeyQ','KeyW','KeyE','KeyA','KeyS','KeyD'];refresh();settings();break;
    case 'pause':case 'camp':camp(a==='pause');break;
    case 'map':close();map();break;
    case 'journal':journal();break;
    case 'chapter':eventDialog({modal:'chapter'});break;
    case 'use':play('use');break;
    case 'step':actionStep(i);break;
    case 'answer':close();play('use',0,i);break;
    case 'best':best();break;
    case 'attack':play('attack',i);break;
    case 'rest':close();play('rest');break;
    case 'wait':play('wait');break;
    case 'bag':bag(i);break;
    case 'spells':spells(i);break;
    case 'cast':close();play('cast',index,i);break;
    case 'drink':case 'ether':case 'un':case 'equip':
      play(a==='un'?'unequip':a,index,a==='un'?k:i);if(modal==='bag')bag(index);else spells(index);break;
    case 'load':case 'save':await slots(a==='save');break;
    case 'write':show('name',t('Save to slot ','Сохранить в ячейку ')+i,'<input id="saveName" aria-label="'+t('Name','Название')+'" maxlength="45" value="'+esc(tr(R.level(game).name))+'">'+group(primary('commit:'+i,t('Save','Сохранить'))+btn('save','',t('Cancel','Отмена'))));$('saveName').select();break;
    case 'commit':await Chronicle.save(i,game,$('saveName').value.trim()||tr(R.level(game).name));close();toast(t('Saved','Игра сохранена'));break;
    case 'export':await Chronicle.download(game);break;
    case 'import':if(mac)await chooseFile();else $('file').click();break;
    case 'accept':start(incoming);incoming=null;break;
  }
}
const act=code=>action(code).catch(e=>{console.error(e);toast(t('Could not complete the action.','Не удалось выполнить действие.'))});
document.addEventListener('click',e=>{const el=e.target.closest('[data-action]');if(el&&!mapping)act(el.dataset.action)});
$('scene').addEventListener('click',()=>act(R.object(game)&&R.around(game,R.sight(game)[0]||{x:999,y:999})!==1?'use':'best'));
document.addEventListener('contextmenu',e=>{const button=e.target.closest('.hands button');if(button){e.preventDefault();act(button.dataset.action)}});
$('file').onchange=()=>{const f=$('file').files[0];if(f)chooseFile(f);$('file').value=''};
panel.oncancel=e=>{e.preventDefault();if(modal!=='defeat'&&!(modal==='film'&&game?.won))close()};
panel.oninput=e=>{
  const {set,name,role}=e.target.dataset,value=e.target.value;
  if(set){prefs[set]=+value;if(set==='volume')prefs.sound=true;apply();tools()}
  if(name!==undefined)party[+name][0]=value.trim()||R.defaults[+name][0];
  if(role!==undefined)party[+role][2]=+value;
  if(e.target.id==='difficulty')difficulty=+value;
};
document.addEventListener('keydown',e=>{
  if(mapping&&!document.querySelector('#atlas[open]'))mapping=false;
  if(mapping||e.metaKey||e.ctrlKey||e.altKey)return;
  const code=e.code;
  if(remap>=0&&/^Key[A-Z]$/.test(code)){
    e.preventDefault();
    if(['KeyI','KeyC','KeyM','KeyG','KeyJ'].includes(code)){toast(t('This key is reserved.','Клавиша занята.'));return}
    const old=prefs.keys.indexOf(code);if(old>=0)prefs.keys[old]=prefs.keys[remap];prefs.keys[remap]=code;
    refresh();settings();return;
  }
  if(panel.open){
    if(modal==='name'&&code==='Enter'){e.preventDefault();panel.querySelector('.primary').click()}
    if(modal==='film'&&['Space','Enter','ArrowRight'].includes(code)){e.preventDefault();if(!e.repeat)panel.querySelector('.primary').click()}
    if(modal==='pause'&&code==='F2'){e.preventDefault();close()}
    return;
  }
  if(code==='F1'){e.preventDefault();act('help');return}
  if(!game)return;
  const i=prefs.keys.indexOf(code);
  const op=i>=0?'step:'+i:/^Digit[1-4]$/.test(code)?(e.shiftKey?'spells:':'attack:')+(Number(code.slice(-1))-1):
    ({KeyI:'bag:0',KeyC:'camp',KeyJ:'journal',KeyM:'use',KeyG:'use',Period:'wait',Tab:'map',Space:'best',F2:'pause',Escape:'pause',ArrowUp:'step:1',ArrowDown:'step:4',ArrowLeft:'step:0',ArrowRight:'step:2'})[code];
  if(op){e.preventDefault();if(!e.repeat)act(op)}
});
addEventListener('macfullscreenchange',tools);document.addEventListener('fullscreenchange',tools);
addEventListener('macbrowseropen',()=>{if(game&&!panel.open&&!mapping)camp(true)});
refresh();
Chronicle.load(0).then(s=>{auto=s;if(!game&&!panel.open)refresh()}).catch(()=>toast(t('Autosave unavailable.','Автосохранение недоступно.')));
