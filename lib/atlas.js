/* North-up field map. Exploration, annotations and discovered features live with the floor. */
(() => {
'use strict';
const dirs=[[0,-1],[1,0],[0,1],[-1,0]], key=(x,y)=>x+','+y;
const parse=id=>id.split(',').map(Number);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=n=>String(n+1).padStart(2,'0'), coords=id=>parse(id).map(fmt).join(' · ');
const floorTile=(l,x,y)=>l.grid[y]?.[x]==='.';
const blocks=o=>(o.type==='door'||o.type==='secret')&&!o.used;

// Trace between cell centers. A diagonal cannot cut the inside corner of two walls.
function visible(ax,ay,bx,by,stop){
  let x=ax,y=ay;
  const dx=Math.abs(bx-ax),dy=Math.abs(by-ay),sx=Math.sign(bx-ax),sy=Math.sign(by-ay);
  for(let i=0,j=0;i<dx||j<dy;){
    const cross=(1+2*i)*dy-(1+2*j)*dx;
    if(!cross && stop(x+sx,y) && stop(x,y+sy))return false;
    if(cross<=0){x+=sx;i++}
    if(cross>=0){y+=sy;j++}
    if(x===bx&&y===by)return true;
    if(stop(x,y))return false;
  }
  return true;
}
function explore(s){
  const l=s.levels[s.floor];
  l.seen ||= {}; l.visited ||= {}; l.notes ||= {}; l.hazards ||= {};
  const shut=new Set(l.objects.filter(blocks).map(o=>key(o.x,o.y)));
  const stop=(x,y)=>!floorTile(l,x,y)||shut.has(key(x,y));
  const [vx,vy]=dirs[s.dir], [rx,ry]=dirs[(s.dir+1)%4];
  for(let d=-1;d<=4;d++)for(let side=-2;side<=2;side++){
    if((d<0 && side) || Math.abs(side)>Math.max(1,d))continue;
    const x=s.x+d*vx+side*rx,y=s.y+d*vy+side*ry;
    if(!floorTile(l,x,y)||!visible(s.x,s.y,x,y,stop))continue;
    const k=key(x,y);
    l.seen[k]=true;
    if(d<=1)l.hazards[k]=true;
  }
  l.visited[key(s.x,s.y)]=l.seen[key(s.x,s.y)]=true;
}
const marks={
  arrow:['Your party','Ваш отряд','#ffdc92','M12 2 21 21 12 16 3 21Z'],
  door:['Door','Дверь','#ffd397','M4 21h16M6 21V9a6 6 0 1 1 12 0v12M14 13h1'],
  trap:['Trap','Ловушка','#ff987b','M2 20 12 3l10 17H2ZM12 9v5M12 17v.2'],
  exit:['Passage','Переход','#8be7c9','M10 3H4v18h6M8 12h13M15 6l6 6-6 6'],
  up:['Stairs back','Назад','#7fdad3','M2 20H8V15H13V10H18V5H22M3 11 11 3M4 3H11V10'],
  chest:['Treasure','Сундук','#fad492','M3 20V9Q3 5 7 5H17Q21 5 21 9V20ZM3 12H21M10 12V15H14V12M7 6V20M17 6V20'],
  npc:['Traveler','Странник','#a3d6fa','M8 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21Q4 14 12 14T20 21Z'],
  lever:['Lever','Рычаг','#bcd9f3','M5 20h14M8 17h8l2 3H6ZM12 17l4-9M14 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0'],
  rune:['Rune','Руна','#d4b3ff','M12 2 20 12 12 22 4 12ZM12 9v6'],
  shrine:['Shrine','Святилище','#94e4bc','M3 21H21M5 18H19M9 18V12H15V18M6 12H18M12 2V8M9 5H15'],
  sign:['Inscription','Надпись','#e0d5b5','M12 20V14M12 5V3M4 5H17L21 10L17 14H4ZM8 9H15'],
  portal:['Portal','Портал','#b4baff','M4 21V11C4 0 20 0 20 11V21ZM8 21V11C8 4 16 4 16 11V21'],
  secret:['Hidden room','Тайник','#eac486','M3 12Q12-1 21 12Q12 25 3 12ZM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0'],
  loot:['Loot','Добыча','#ebdda2','M8 8 6 3 12 5 18 3 16 8Q27 22 12 21Q-3 22 8 8ZM8 8H16'],
  note:['Pin','Метка','#ffcc68','M12 22V14M6 8l6-6 6 6-6 6Z'],
  star:['Return here','Вернуться','#ffda90','M12 2 15 9 22 9 16 14 18 21 12 17 6 21 8 14 2 9 9 9Z'],
  puzzle:['Puzzle','Загадка','#d7a9ff','M6 9C6-1 23 2 17 11L12 15M12 19v1'],
  danger:['Danger','Опасность','#ff9273','M5 4 18 17M19 4 6 17M17 13 13 17M7 13 11 17M3 20 7 16M21 20 17 16'],
  center:['Center on party','К отряду','','M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 1v6m0 10v6M1 12h6m10 0h6M12 11v2'],
  fit:['Fit explored area','Показать открытую область','','M3 9V3H9M15 3H21V9M3 15V21H9M15 21H21V15'],
  minus:['Zoom out','Уменьшить','','M4 12h16'],plus:['Zoom in','Увеличить','','M4 12h16M12 4v16'],
  close:['Close map','Закрыть карту','','M5 5l14 14M19 5 5 19'],
  erase:['Remove marker','Удалить метку','','M4 6h16M10 3h4M6 6l1 15h10l1-15M10 10v7M14 10v7']
};
const allowed=['note','star','puzzle','danger','chest','door','exit','shrine'];
const symbols={};
function ink(ctx,k,x,y,size,dir=0){
  if(!Object.prototype.hasOwnProperty.call(marks,k))return;
  const p=symbols[k] ||= new Path2D(marks[k][3]);
  ctx.save();ctx.translate(x,y);ctx.rotate(dir*Math.PI/2);ctx.scale(size/24,size/24);ctx.translate(-12,-12);
  ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#061114';ctx.lineWidth=5;ctx.stroke(p);
  ctx.strokeStyle=marks[k][2];ctx.lineWidth=2.1;
  if(k==='arrow'||k==='note'){ctx.fillStyle=k==='arrow'?marks.arrow[2]:'#9c5229';ctx.fill(p)}
  ctx.stroke(p);ctx.restore();
}
function known(level){
  const found=new Map();
  for(const o of level.objects){
    const id=key(o.x,o.y);
    if(!level.seen[id]||!Object.prototype.hasOwnProperty.call(marks,o.type))continue;
    if(o.type==='secret'&&!o.used)continue;
    if(o.type==='trap'&&!level.hazards?.[id]&&!o.used)continue;
    if(o.used && ['loot','npc','rune','trap'].includes(o.type))continue;
    found.set(id,o);
  }
  return found;
}
function paint(canvas,s,floor,cx,cy,scale,small=false,selected=null,lang='en'){
  const l=s.levels[floor];
  const w=small?canvas.width:canvas.clientWidth,h=small?canvas.height:canvas.clientHeight;
  if(!w||!h)return;
  const dpr=small?1:Math.min(3,window.devicePixelRatio||1);
  if(!small){
    const width=Math.round(w*dpr),height=Math.round(h*dpr);
    if(canvas.width!==width)canvas.width=width;
    if(canvas.height!==height)canvas.height=height;
  }
  const c=canvas.getContext('2d');
  c.save();
  c.clearRect(0,0,canvas.width,canvas.height);
  c.setTransform(dpr,0,0,dpr,0,0);
  const u=scale, ox=w/2-cx*u,oy=h/2-cy*u;
  if(small){
    const bg=c.createLinearGradient(0,0,w,h);
    bg.addColorStop(0,'#131d1fd9');bg.addColorStop(1,'#041013f2');c.fillStyle=bg;c.fillRect(0,0,w,h);
  }
  c.strokeStyle=small?'#afc5b721':'#afc5b713';c.lineWidth=1;c.beginPath();
  const x1=Math.floor(-ox/u),x2=Math.ceil((w-ox)/u),y1=Math.floor(-oy/u),y2=Math.ceil((h-oy)/u);
  for(let i=x1;i<=x2;i++){const x=ox+i*u;c.moveTo(x,0);c.lineTo(x,h)}
  for(let j=y1;j<=y2;j++){const y=oy+j*u;c.moveTo(0,y);c.lineTo(w,y)}
  c.stroke();
  if(u>22&&!small){
    c.fillStyle='#96aea434';
    for(let i=x1;i<=x2;i++)for(let j=y1;j<=y2;j++)if(i%2===0&&j%2===0){
      c.fillRect(ox+i*u-2,oy+j*u-.5,4,1);c.fillRect(ox+i*u-.5,oy+j*u-2,1,4);
    }
  }
  const view=[],features=known(l);
  for(let i=Math.max(0,x1);i<x2;i++)for(let j=Math.max(0,y1);j<y2;j++){
    const id=key(i,j);
    if(!l.seen[id])continue;
    const x=ox+i*u,y=oy+j*u,walk=!!l.visited[id];
    view.push({i,j,x,y,id});
    const tint=c.createLinearGradient(x,y,x+u,y+u);
    tint.addColorStop(0,walk?'#568881':'#304d53');tint.addColorStop(1,walk?'#2b5e5a':'#213940');
    c.fillStyle=tint;c.fillRect(x,y,u+.3,u+.3);c.strokeStyle='#bad4b52e';c.strokeRect(x,y,u,u);
    if(walk&&!small){
      c.fillStyle='#b8dbce94';c.beginPath();c.arc(x+u/2,y+u/2,Math.min(2,u*.08),0,Math.PI*2);c.fill();
    }
  }
  c.lineCap='round';
  for(const {i,j,x,y} of view){
    const corners=[[x,y],[x+u,y],[x+u,y+u],[x,y+u]];
    dirs.forEach(([dx,dy],n)=>{
      if(l.seen[key(i+dx,j+dy)])return;
      const wall=!floorTile(l,i+dx,j+dy);
      c.beginPath();c.moveTo(...corners[n]);c.lineTo(...corners[(n+1)%4]);
      c.strokeStyle=wall?'#dbba81':'#93cabead';c.lineWidth=wall?clamp(u*.074,1.5,4):1.5;
      if(!wall)c.setLineDash([u*.09,u*.13]);
      c.stroke();c.setLineDash([]);
    });
  }
  for(const {x,y,i,j,id} of view){
    const a=x+u/2,b=y+u/2,here=s.floor===floor&&s.x===i&&s.y===j,mark=features.get(id),note=l.notes[id];
    if(here){
      c.save();c.shadowColor='#ffd991';c.shadowBlur=14;c.fillStyle='#1e3532';c.strokeStyle='#ffdb97';c.lineWidth=1.4;
      c.beginPath();c.arc(a,b,u*.44,0,Math.PI*2);c.fill();c.stroke();c.restore();ink(c,'arrow',a,b,u*.69,s.dir);
    }else if(mark){
      c.save();
      if(mark.used&&['door','chest','lever','shrine'].includes(mark.type))c.globalAlpha=.49;
      ink(c,mark.type,a,b,Math.min(40,u*.82));c.restore();
    }
    if(note){
      const f=(mark||here) ? .31 : 0;
      ink(c,note.type,a+u*f,b-u*f,Math.min(36,u*(f ? .62 : .83)));
    }
    if(id===selected){
      c.strokeStyle='#fff0c3';c.lineWidth=2;c.strokeRect(x+2,y+2,u-4,u-4);
    }
  }
  if(small){
    c.fillStyle='#080f14dc';c.beginPath();c.arc(w-29,29,22,0,Math.PI*2);c.fill();
    c.fillStyle='#ffe1a4';c.font='bold 28px Lora, Georgia, serif';c.textAlign='center';c.fillText(lang==='ru'?'С':'N',w-29,39);
  }
  c.restore();
}
const stamps=new WeakMap();
function mini(canvas,s,lang){
  const l=s.levels[s.floor];
  if(!l.seen)explore(s);
  const id=[s.floor,s.x,s.y,s.dir,lang,canvas.width,canvas.height,Object.keys(l.seen).length,
    l.objects.map(o=>Number(!!o.used)).join(''),JSON.stringify(l.notes)].join('|');
  const prev=stamps.get(canvas);
  if(prev?.id===id&&prev.level===l)return;
  paint(canvas,s,s.floor,s.x+.5,s.y+.5,Math.min(canvas.width,canvas.height)/7,true,null,lang);
  stamps.set(canvas,{id,level:l});
}

function open(s,lang,done){
  if(document.querySelector('dialog#atlas'))return;
  explore(s);
  const T=(en,ru)=>lang==='ru'?ru:en;
  const modal=document.createElement('dialog');
  modal.id='atlas';modal.setAttribute('aria-labelledby','map-location');
  const by=id=>modal.querySelector('#'+id);
  const label=k=>T(marks[k][0],marks[k][1]);
  const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" style="color:'+(marks[k][2]||'currentColor')+'"><path d="'+marks[k][3]+'"/></svg>';
  const tool=(k,shortcut='')=>'<button type="button" data-tool="'+k+'" title="'+label(k)+'" aria-label="'+label(k)+'">'+svg(k)+shortcut+'</button>';
  const options=allowed.map(k=>'<option value="'+k+'">'+label(k)+'</option>').join('');

  modal.innerHTML=`
    <div class="map-head">
      <div><div class="map-tag">${T('Expedition map','Карта экспедиции')}</div><h2 id="map-location"></h2></div>
      <select id="map-level" aria-label="${T('Explored levels','Открытые уровни')}"></select>
      ${tool('close','<kbd>Tab</kbd>')}
    </div>
    <div class="map-layout">
      <section class="map-surface">
        <canvas id="map-paper" tabindex="0" aria-label="${T('Explored area','Открытая область')}"></canvas>
        <div class="map-compass"><span>${T("N","С")}</span><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="21"/><path d="M32 1 38 26 60 32 38 38 32 61 26 38 4 32 26 26Z"/><path fill="currentColor" d="M32 1 32 32 26 26Z"/></svg></div>
        <div id="map-progress"></div>
        <div class="map-tools">${tool('minus')}${tool('plus')}${tool('fit')}${tool('center')}</div>
      </section>
      <aside class="map-rail">
        <div class="map-tag">${T('Legend','Обозначения')}</div>
        <div class="map-legend" id="map-legend"></div>
        <form id="map-edit">
          <div class="map-selection"><strong id="map-what"></strong><span id="map-xy"></span></div>
          <select id="map-kind" aria-label="${T('Marker type','Тип метки')}">${options}</select>
          <input type="text" id="map-text" maxlength="96" autocomplete="off" placeholder="${T('Write a note…','Написать заметку…')}" aria-label="${T('Note','Заметка')}">
          <div class="map-row"><button id="map-save" type="submit"></button><button type="button" id="map-delete" title="${T('Delete marker','Удалить метку')}" aria-label="${T('Delete marker','Удалить метку')}">${svg('erase')}</button></div>
          <span id="map-feedback" role="status"></span>
        </form>
        <div class="map-tag" id="notes-count"></div><div id="map-notes"></div>
        <p>${T('Select a revealed tile to mark it. Drag to pan. Scroll to zoom.','Выберите открытую клетку для метки. Перетаскивайте карту мышью. Колёсико меняет масштаб.')}</p>
      </aside>
    </div>`;

  const map=by('map-paper'),levels=by('map-level');
  let current=s.floor,l=s.levels[current],selected=null,cx=0,cy=0,unit=45,drag=null,pending=null;
  for(const [index,item] of s.levels.entries())if(item.seen&&Object.keys(item.seen).length){
    levels.add(new Option(fmt(index)+'   '+T(...item.name),index));
  }
  function repaint(){
    if(!modal.open||pending!==null)return;
    pending=requestAnimationFrame(()=>{
      pending=null;
      if(modal.open)paint(map,s,current,cx,cy,unit,false,selected,lang);
    });
  }
  function keepVisible(){
    cx=clamp(cx,0,l.grid[0].length);cy=clamp(cy,0,l.grid.length);
    repaint();
  }
  function fit(){
    const points=Object.keys(l.seen).map(parse);
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);
    cx=(a+b+1)/2;cy=(c+d+1)/2;
    unit=clamp(Math.min(map.clientWidth/(b-a+3),map.clientHeight/(d-c+4)),6,80);
    repaint();
  }
  function zoom(factor,x=0,y=0){
    const next=clamp(unit*factor,6,106);
    cx+=x*(1/unit-1/next);cy+=y*(1/unit-1/next);unit=next;
    keepVisible();
  }
  function select(id,center=false){
    if(!l.seen[id])return;
    selected=id;
    if(center){const [x,y]=parse(id);cx=x+.5;cy=y+.5}
    const object=known(l).get(id),note=l.notes[id];
    const here=current===s.floor&&id===key(s.x,s.y);
    by('map-what').textContent=object?label(object.type)+(object.used?' ✓':''):here?label('arrow'):l.visited[id]?T('Visited tile','Пройденная клетка'):T('Revealed tile','Открытая клетка');
    by('map-xy').textContent=coords(id);
    by('map-text').value=note?.text||'';
    by('map-kind').value=allowed.includes(note?.type)?note.type:'note';
    by('map-delete').hidden=!note;
    by('map-save').textContent=note?T('Update','Обновить'):T('Add marker','Добавить метку');
    by('map-feedback').textContent='';
    repaint();
  }
  function list(){
    const list=by('map-notes');
    list.replaceChildren();
    for(const [id,note] of Object.entries(l.notes)){
      if(!l.seen[id]||!allowed.includes(note?.type))continue;
      const button=document.createElement('button');
      button.type='button';
      button.innerHTML=svg(note.type)+'<span></span><small>'+coords(id)+'</small>';
      button.querySelector('span').textContent=note.text||label(note.type);
      button.onclick=()=>{select(id,true);map.focus()};
      list.append(button);
    }
    by('notes-count').textContent=T('Notes','Заметки')+' · '+list.childElementCount;
  }
  function setLevel(index,center=false){
    l=s.levels[index];current=index;levels.value=String(index);
    const party=s.floor===index;
    const seen=Object.keys(l.seen);
    by('map-location').textContent=T(...l.name);
    by('map-progress').textContent=T('Tiles visited','Пройдено клеток')+' · '+Object.keys(l.visited).length;
    const keys=new Set(['arrow','note']);
    for(const o of known(l).values())keys.add(o.type);
    by('map-legend').innerHTML=Array.from(keys,k=>'<span>'+svg(k)+label(k)+'</span>').join('')+
      '<span><i class="map-chip map-walk"></i>'+T('Visited','Пройдено')+'</span><span><i class="map-chip"></i>'+T('Scouted','Разведано')+'</span>';
    if(!center)fit();
    else unit=clamp(Math.min(map.clientWidth,map.clientHeight)/9,23,68);
    list();select(party?key(s.x,s.y):seen[0],center);
  }
  levels.onchange=()=>setLevel(+levels.value);
  for(const b of modal.querySelectorAll('[data-tool]'))b.onclick=()=>{
    switch(b.dataset.tool){
      case 'plus':zoom(1.25);break;
      case 'minus':zoom(.8);break;
      case 'fit':fit();break;
      case 'center':setLevel(s.floor,true);break;
      case 'close':modal.close();return;
    }
    map.focus();
  };
  by('map-edit').onsubmit=e=>{
    e.preventDefault();
    const type=by('map-kind').value,text=by('map-text').value.trim().slice(0,96);
    if(!text&&type==='note'){
      by('map-text').focus();by('map-feedback').textContent=T('Write a note or choose a symbol.','Напишите заметку или выберите символ.');return;
    }
    if(!l.seen[selected]||!allowed.includes(type))return;
    l.notes[selected]={type,text};list();select(selected);map.focus();
    by('map-feedback').textContent=T('Marker placed','Метка добавлена');
  };
  by('map-delete').onclick=()=>{delete l.notes[selected];list();select(selected);map.focus()};
  map.onpointerdown=e=>{
    if(e.button!==0||drag)return;
    map.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx,cy,moved:false};map.focus();
  };
  map.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<4)return;
    drag.moved=true;cx=drag.cx-dx/unit;cy=drag.cy-dy/unit;keepVisible();
  };
  map.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    if(!drag.moved){
      // A zoom or pan may still be waiting for the next animation frame.
      const r=map.getBoundingClientRect();
      const x=cx+(e.clientX-r.left-map.clientWidth/2)/unit;
      const y=cy+(e.clientY-r.top-map.clientHeight/2)/unit;
      select(key(Math.floor(x),Math.floor(y)));
    }
    drag=null;
  };
  map.onlostpointercapture=map.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null};
  map.addEventListener('wheel',e=>{
    e.preventDefault();zoom(e.deltaY>0 ? .9 : 1/.9,e.offsetX-map.clientWidth/2,e.offsetY-map.clientHeight/2);
  },{passive:false});
  modal.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='Escape'||(e.key==='Tab'&&e.target===map&&!e.shiftKey)){
      e.preventDefault();modal.close();return;
    }
    if(e.target!==map)return;
    if(e.key==='Enter'){e.preventDefault();by('map-text').focus();return}
    if(['=','-','+'].includes(e.key)){e.preventDefault();zoom(e.key==='-' ? .8 : 1.25);return}
    const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
    if(d!==-1){
      e.preventDefault();
      const [x,y]=parse(selected);select(key(x+dirs[d][0],y+dirs[d][1]),true);
    }
  });
  document.body.append(modal);modal.showModal();setLevel(s.floor);map.focus();
  let oldWidth=map.clientWidth,oldHeight=map.clientHeight;
  const resize=new ResizeObserver(()=>{
    if(!modal.open)return;
    const w=map.clientWidth,h=map.clientHeight;
    if(w===oldWidth&&h===oldHeight)return;
    if(oldWidth&&oldHeight)unit=clamp(unit*Math.min(w,h)/Math.min(oldWidth,oldHeight),6,106);
    oldWidth=w;oldHeight=h;repaint();
  });
  modal.addEventListener('close',()=>{
    if(pending!==null)cancelAnimationFrame(pending);
    resize.disconnect();modal.remove();done?.();
  },{once:true});
  resize.observe(map);
}
globalThis.Atlas={explore,mini,open};
})();
