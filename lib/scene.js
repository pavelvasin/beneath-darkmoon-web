/* Perspective renderer for the painted world. Distances refer to tiles on the
   current floor. The view and its transient effects never mutate game state. */
(() => {
'use strict';
const W=1056,H=720,X=W/2,Y=295,TAU=Math.PI*2;
const make=(w=W,h=H)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const back=make(),ctx=back.getContext('2d'),atlas={
/* Pixel bounds of individual paintings, preceded by the alpha floor. */
"creatures0":[11,[11,68,421,310],[467,110,403,248],[910,83,402,297],[1357,50,376,348],[17,530,409,285],[465,530,398,277],[907,538,404,267],[1341,507,418,319]],
"creatures1":[8,[51,31,313,367],[446,62,435,305],[959,40,307,354],[1367,28,371,387],[36,488,371,363],[444,525,437,294],[935,500,348,355],[1361,486,379,388]],
"creatures2":[8,[98,6,230,425],[522,7,300,427],[990,7,234,423],[1385,7,293,429],[103,450,227,429],[522,451,297,428],[988,449,240,431],[1389,455,305,428]],
"creatures3":[8,[92,14,238,401],[520,14,314,392],[998,14,238,401],[1373,14,374,407],[115,455,225,413],[502,456,326,408],[988,456,234,411],[1388,455,317,413]],
"creatures4":[8,[27,14,385,397],[495,13,340,378],[931,13,356,369],[1355,13,391,380],[26,465,388,369],[506,465,345,364],[922,465,372,368],[1333,471,420,361]],
"creatures5":[8,[43,35,392,355],[468,48,410,340],[918,45,380,342],[1339,26,409,395],[44,465,376,392],[501,465,359,390],[908,469,397,385],[1338,459,419,411]],
"creatures6":[8,[125,10,199,391],[537,11,276,387],[989,10,239,388],[1387,10,317,402],[142,439,156,439],[547,445,236,422],[1030,440,165,437],[1449,434,205,444]],
"creatures7":[8,[125,3,198,429],[521,29,286,397],[1016,2,196,426],[1414,68,314,365],[126,464,197,407],[504,468,306,396],[1006,464,203,405],[1409,475,269,400]],
"creatures8":[179,[47,44,342,355],[489,48,348,351],[950,40,316,367],[1367,48,377,364],[130,491,182,349],[447,535,437,259],[1040,492,161,344],[1423,491,273,346]],
"creatures9":[8,[47,21,357,392],[476,18,384,395],[920,18,376,389],[1359,14,392,405],[111,444,231,424],[533,468,292,400],[1005,466,228,404],[1385,466,329,407]],
"creatures10":[155,[98,16,245,390],[500,18,331,382],[989,20,243,374],[1387,13,341,398],[58,459,321,387],[462,464,402,377],[925,460,344,387],[1360,459,372,395]],
"creatures11":[8,[127,9,191,422],[547,10,276,424],[988,11,213,420],[1422,10,258,424],[86,462,260,411],[484,465,347,377],[955,472,284,395],[1392,456,321,404]],
"creatures12":[184,[30,31,349,377],[434,75,450,305],[944,39,339,365],[1346,40,406,381],[15,525,416,284],[465,528,398,283],[915,516,390,294],[1346,493,414,322]],
"creatures13":[8,[72,68,304,309],[522,64,301,311],[954,69,310,305],[1351,60,404,322],[104,485,243,312],[497,535,328,257],[978,484,251,312],[1364,488,379,350]],
"strides0":[8,[10,143,428,240],[485,40,376,350],[894,121,426,254],[1353,57,405,351],[8,532,433,265],[466,463,403,377],[893,530,434,270],[1361,464,391,376]],
"strides1":[202,[87,12,310,425],[507,13,318,429],[953,0,328,439],[1384,5,344,434],[0,447,405,434],[489,443,342,444],[964,446,314,441],[1383,443,329,444]],
"strides2":[8,[74,10,337,375],[484,8,386,399],[955,18,340,352],[1343,13,388,341],[16,465,423,391],[447,451,431,416],[909,457,399,406],[1341,449,423,420]],
"strides3":[8,[70,12,328,423],[514,13,324,423],[971,7,260,425],[1414,4,259,432],[72,460,307,424],[523,446,275,439],[958,461,308,422],[1394,449,311,435]],
"strides4":[148,[33,51,379,349],[462,44,404,366],[909,113,413,228],[1425,44,304,365],[12,527,428,315],[462,478,398,391],[946,465,370,402],[1400,445,358,432]],
"strides5":[8,[64,22,357,381],[473,12,356,406],[908,28,384,377],[1380,4,349,406],[76,459,334,403],[467,452,336,422],[916,471,374,381],[1378,451,355,409]],
"strides6":[8,[15,100,429,297],[457,30,421,384],[899,29,404,334],[1354,41,391,377],[43,527,384,281],[494,459,357,369],[886,538,413,228],[1410,444,287,390]],
"cameos":[8,[74,7,299,437],[504,11,357,422],[1030,5,142,439],[1386,5,330,434],[82,477,280,374],[554,461,225,410],[1020,457,178,417],[1380,512,342,299]],
"wolf":[8,[79,21,264,444],[436,69,533,345],[1015,73,509,343],[101,510,227,480],[480,504,450,467],[1071,504,399,462]],
"fixtures":[8,[25,23,282,278],[336,24,274,276],[638,23,285,278],[951,24,279,278],[25,334,282,274],[333,333,282,283],[641,335,279,274],[949,334,281,274],[27,640,277,283],[328,690,289,229],[638,639,285,283],[965,637,248,288],[46,943,237,293],[372,950,198,272],[645,944,266,292],[949,948,281,281]],
"relics":[87,[45,22,223,277],[349,7,245,293],[681,5,207,298],[1024,4,151,296],[23,332,266,275],[320,374,301,207],[714,329,136,286],[991,327,228,282],[59,636,197,298],[368,634,201,301],[707,628,153,307],[1015,634,163,288],[33,964,249,265],[349,951,242,292],[676,954,214,283],[957,954,280,287]],
"relics2":[87,[45,0,270,307],[405,7,223,308],[646,19,275,282],[938,36,305,279],[11,369,292,200],[325,351,290,232],[636,331,294,284],[956,322,287,295],[57,634,200,301],[376,632,189,302],[624,636,277,306],[938,633,218,309],[21,952,267,287],[346,974,250,249],[653,1028,261,154],[950,975,294,250]]
};
const sheets=new Map(),cels=new Map();
let layout=null,prepared=null,actors=[],lights=[],visible=[],lanes=[];
const waitingForMounts=new Set();
const propSheets=['fixtures','relics','relics2'];
const forestSide=make(),forestMask = forestSide.getContext('2d');
const forestPanels=new Map();
const unit=v=>Math.min(1,Math.max(0,v));
const load=(name,priority='auto')=>{
  if(!sheets.has(name)){
    const image=new Image();
    image.fetchPriority=priority;
    image.decoding='async';
    // Only paintings mounted on the cached background can invalidate it.
    image.onload=()=>{if(waitingForMounts.delete(name))layout=null};
    image.src='art/'+name+'.webp';
    sheets.set(name,image);
  }
  const im=sheets.get(name);
  return im.complete&&im.naturalWidth ? im : null;
};
function sprite(name,index){
  const key=name+'/'+index;
  if(cels.has(key))return cels.get(key);
  const source=load(name),bounds=atlas[name][index+1];
  if(!source||!bounds)return;
  const [x,y,w,h]=bounds,art=make(w,h),c=art.getContext('2d');
  c.drawImage(source,x,y,w,h,0,0,w,h);
  const level=atlas[name][0];
  if(level>8){
    const p=c.getImageData(0,0,w,h),v=p.data;
    for(let i=3;i<v.length;i+=4){
      const matte=v[i]<241 ? unit((197-Math.min(v[i-3],v[i-2],v[i-1]))/55) : 1;
      v[i]=255*matte*unit((v[i]-level)/(246-level));
    }
    c.putImageData(p,0,0);
  }
  if(cels.size>75)cels.delete(cels.keys().next().value);
  cels.set(key,art);
  return art;
}
const prop=id=>sprite(propSheets[id>>4],id%16);
function creature(id,pose){
  if(id===28)return sprite('wolf',pose);
  if(pose===2||pose===4)return sprite('strides'+(id>>2),id%4*2+Number(pose===4));
  return sprite('creatures'+(id>>1),id%2*4+[0,1,1,2,3,3][pose]);
}
function paint(c,art,x,y,w,h,anchor=1){
  if(!art)return;
  const scale=Math.min(w/art.width,h/art.height);
  const u=art.width*scale,v=art.height*scale;
  c.drawImage(art,x-u/2,y-anchor*v,u,v);
}
// Canvas gradients use the transform at paint time. All glows share a unit circle.
const gradients=new Map();
let vignette;
function glow(c,x,y,w,h,color,power=1,mode='screen'){
  if(power<=0||w<=0||h<=0)return;
  c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=unit(power);
  c.globalCompositeOperation=mode;
  let g=gradients.get(color);
  if(!g){
    g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');
    gradients.set(color,g);
  }
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
const shade=(c,x,y,w,h,alpha=.86)=>glow(c,x,y,w,h,'#000207',alpha,'source-over');
function segment(c,x,y,a,b,color,width){
  c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function poly(c,p){
  c.beginPath();c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath();
}
const palette={FOREST:'#ace1cf',DUNG:'#edac70',AZURE:'#8fcdff',MEZZ:'#ffe1a6',CRIMSON:'#ff9956',SILVER:'#cbdcff'};
const dX=[0,1,0,-1],dY=[-1,0,1,0];
const blocked=o=>o&&(o.type==='door'||o.type==='secret')&&!o.used;
function view(s,f){
  const a=dX[s.dir],b=dY[s.dir],rows=f.grid;
  const at=(d,l)=>({x:s.x+a*d-b*l,y:s.y+b*d+a*l});
  const wall=(d,l)=>{const {x,y}=at(d,l);return (rows[y]?.[x]??'#')==='#'};
  return {at,wall};
}
// Leafy silhouettes should fade into the neighbouring tile. Edges are
// softened once on generation of the scene and never on each animation tick.
// The same alpha edge applies to both variants of both grove paintings.
let edgeMask;
function forestEdge(w,h){
  if(edgeMask?.width===w&&edgeMask.height===h)return edgeMask.data;
  const data=new Uint8ClampedArray(w*h);
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
    const rim=Math.min(x,w-x,y*.71,(h-y)*1.16);
    const q=unit((rim+Math.sin(y*.037+x*.09)*6+Math.sin(y*.16+x*.07)*7)/(w*.13));
    data[i]=q*q*(3-2*q)*255;
  }
  edgeMask={width:w,height:h,data};
  return data;
}
function forestFace(im,variant){
  const id=im.src+variant;
  if(forestPanels.has(id))return forestPanels.get(id);
  const w=im.width/2,h=im.height/2;
  const board=make(w,h),mask=board.getContext('2d');
  mask.drawImage(im,w*variant+3,h+4,w-7,h-8,0,0,w,h);
  const frame=mask.getImageData(0,0,w,h),v=frame.data;
  const alpha=forestEdge(w,h);
  for(let i=3;i<v.length;i+=4)v[i]=alpha[i>>2];
  mask.putImageData(frame,0,0);forestPanels.set(id,board);return board;
}
function grove(im){
  const w=im.width/2,h=im.height/2;
  forestMask.save();
  forestMask.globalCompositeOperation='source-in';
  forestMask.drawImage(im,w+3,4,w-8,h-8,0,0,W,H);
  forestMask.restore();
  ctx.drawImage(forestSide,0,0);
}
// The inner side panel in each painting is already in perspective. Reproject
// its height onto a projected tile edge, clamping at the near clipping plane.
function side(im,d,l,sign,forest){
  const offset=2*l+sign;
  if(offset*sign<=0)return;
  const near=Math.max(.5,d),far=d+1;
  const x0=Math.max(-3,Math.min(W+3,X+432*offset/near));
  const x1=Math.max(-3,Math.min(W+3,X+432*offset/far));
  if(Math.abs(x1-x0)<1)return;
  const left=Math.min(x0,x1)-1,right=Math.max(x0,x1)+1,k=Math.abs(offset);
  const upper=x=>Y-(forest?425:252)*Math.abs(x-X)/(432*k);
  const lower=x=>Y+(forest?386:363)*Math.abs(x-X)/(432*k);
  if(forest&&k===1){
    const alpha=(color)=>'rgba(255,255,255,'+color+')';
    const edge=Math.min(65,580/(d+1));
    // Accumulate each depth's overhanging branches. The graphic is shared
    // across all depth bands, so adjacent trunks have continuous bark.
    const l=Math.max(-edge,left-edge),r=Math.min(W+edge,right+edge);
    const u=Math.min(upper(left),upper(right))-73;
    const b=Math.max(lower(left),lower(right))+39;
    const g=forestMask.createLinearGradient(l,0,r,0);
    const pad=Math.min(.49,(edge*1.45)/(r-l));
    g.addColorStop(0,alpha(0));g.addColorStop(pad,alpha(1));
    g.addColorStop(1-pad,alpha(1));g.addColorStop(1,alpha(0));
    forestMask.fillStyle=g;
    for(let y=u;y<b;y+=9){
      forestMask.globalAlpha=unit(Math.min((b-y)/98,(y-u)/120));
      const flutter=Math.sin(y*.06)*3+Math.sin(y*.02)*5;
      forestMask.fillRect(l+flutter,y,r-l,9.6);
    }
    forestMask.globalAlpha=1;return;
  }
  ctx.save();
  poly(ctx,[left,upper(left)-2,right,upper(right)-2,right,lower(right)+2,left,lower(left)+2]);
  ctx.clip();
  const w=im.width/2,h=im.height/2;
  // The outer panels show a more oblique view. Using a paint strip for
  // each plane prevents a side hall from borrowing the main hall's depth.
  if(k===1){
    ctx.drawImage(im,w+4,4,w-8,h-8,0,0,W,H);
  }else{
    const n=Math.ceil((right-left)/7);
    for(let i=0;i<n;i++){
      const x=left+(right-left)*i/n,t=upper(x),u=lower(x);
      const px=unit((x-X)/offset/432*d*(d+1)-d);
      const sw=w*Math.max(.03,1/n);
      ctx.drawImage(im,(w-sw)*px,h+4,sw,h-8,x,t,(right-left)/n+1.5,u-t);
    }
  }
  ctx.fillStyle='rgba(4,9,18,'+Math.min(.76,(k>1?.32:0)+d*.06)+')';ctx.fillRect(left,0,right-left,H);
  const end=x1-sign*.8;
  segment(ctx,end,upper(end),end,lower(end),'#070505aa',Math.max(1,5/far));
  segment(ctx,end-sign*3/far,upper(end),end-sign*3/far,lower(end),'#ffe4b535',Math.max(.7,1.6/far));
  ctx.restore();
}
function face(im,d,l,seed,forest){
  const w=im.width/2,h=im.height/2,z=1/(d+1),x=X+(l-.5)*864*z,y=Y-252*z;
  const top=forest?Math.max(-10,y-144*z):y;
  const bottom=Y+(forest?385:363)*z;
  const u=864*z;
  if(forest){
    const panel=forestFace(im,Math.abs(seed%2));
    const overhang=114*z;
    ctx.drawImage(panel,x-overhang,top-overhang,u+2*overhang,bottom-top+1.6*overhang);
    shade(ctx,x+u/2,top+(bottom-top)*.58,u*.78,(bottom-top)*.69,.25+d*.06);
    return;
  }
  ctx.save();
  ctx.drawImage(im,Math.abs(seed%2)*w+4,h+5,w-9,h-10,x-1,top-1,u+2,bottom-top+2);
  const shadow=ctx.createLinearGradient(0,top,0,bottom);
  shadow.addColorStop(0,'#06091255');shadow.addColorStop(.24,'#00071000');
  shadow.addColorStop(.83,'#0007100a');shadow.addColorStop(1,'#02020c77');
  ctx.fillStyle=shadow;ctx.fillRect(x-1,top-1,u+2,bottom-top+2);
  ctx.fillStyle='rgba(3,8,16,'+Math.min(.79,.02+d*.14)+')';ctx.fillRect(x-1,top-1,u+2,bottom-top+2);
  shade(ctx,x+u*.5,bottom,u*.68,21*z,.64);
  ctx.restore();
}
function architecture(s,f,im){
  const {at,wall}=view(s,f),forest=f.theme==='FOREST';
  const w=im.width/2,h=im.height/2;
  ctx.drawImage(im,3,3,w-6,h-6,0,0,W,H);
  if(forest)forestMask.clearRect(0,0,W,H);
  for(let d=6;d>=0;d--){
    const span=Math.ceil((d+1)*X/864+.5);
    for(let l=-span;l<=span;l++){
      if(wall(d,l))continue;
      const {x,y}=at(d,l),seed=Math.abs(73*x+41*y+s.floor*23);
      if(wall(d+1,l))face(im,d,l,seed,forest);
      for(const sign of [-1,1])if(wall(d,l+sign))side(im,d,l,sign,forest);
    }
  }
  // Mask the distant vanishing point and blend the forest canopy.
  if(forest){
    grove(im);
    shade(ctx,X,0,W,130,.38);
    glow(ctx,250,15,330,310,'#b8e2ea',.12);
  }
  const key=Math.abs(s.x*53+s.y*7+s.dir*13);
  glow(ctx,key%2?740:296,157,440,366,palette[f.theme]||'#ffbc83',.086);
}
function mount(c,id,x,y,z,tilt=0){
  c.save();c.translate(x,y);c.transform(.73*z,tilt*z,0,z,0,0);
  shade(c,0,-40,85,134,.72);
  const painting=prop(id);
  if(!painting)waitingForMounts.add(propSheets[id>>4]);
  paint(c,painting,0,0,122,186);
  c.restore();
}
function decorate(s,f){
  const {at,wall}=view(s,f);
  const forest=f.theme==='FOREST';
  lanes=[];lights=[];visible=[];
  let cutoff=6;
  for(let d=1;d<=6;d++){
    if(wall(d,0)){cutoff=d-1;break}
    const {x,y}=at(d,0);
    if(f.objects.some(o=>o.x===x&&o.y===y&&blocked(o))){cutoff=d;break}
  }
  // Ambient wall furniture sticks to world coordinates, even after turning.
  if(!forest)for(let d=Math.min(cutoff,3);d>=1;d--)for(const sign of [-1,1]){
    const {x,y}=at(d,0),hash=Math.abs(x*43+y*113+s.floor*19+sign*13);
    if(!wall(d,sign)||hash%4===1)continue;
    const z=1/(d+.41),u=X+428*sign*z,v=Y+16*z;
    if(hash%3===0){
      const group={MEZZ:[19,14],AZURE:[29,42],SILVER:[25,40],CRIMSON:[43,24],DUNG:[15,19]};
      mount(ctx,(group[f.theme]||[15,19])[hash%2],u,v+40*z,z,-.12*sign);
    }else{
      mount(ctx,17,u,v,z,-.12*sign);
      lights.push({x:u,y:v-110*z,z});
      glow(ctx,u,v-92*z,200*z,235*z,'#ff9d43',.32);
    }
  }
  for(let d=cutoff;d>=1;d--){
    const {x,y}=at(d,0),z=1/(d+.36),base=Y+363*z;
    for(const o of f.objects)if(o.x===x&&o.y===y)visible.push({d,z,base,o});
    lanes.push({x,y,d,z,base});
  }
  // Side targets are shown when the two intervening squares are both open.
  for(let d=3;d>=2;d--)for(const l of [-1,1]){
    if(cutoff<d||wall(d,l)||wall(d-1,l)||wall(d-1,0))continue;
    const {x,y}=at(d,l),z=1/(d+.36),base=Y+363*z,dx=864*l*z;
    if(!wall(1,l)&&!wall(2,l)){
      lanes.push({x,y,d,z,base,dx});
      for(const o of f.objects)if(o.x===x&&o.y===y&&!blocked(o))visible.push({d,z,base,o,dx});
    }
  }
}
function flare(c,x,y,z,t){
  const p=.86+.09*Math.sin(t*.017+x)+.055*Math.sin(t*.029-y);
  glow(c,x,y,150*z*p,174*z*p,'#ff802f',.31*p);
  glow(c,x,y,42*z*p,78*z*p,'#ffbb40',.5*p);
  for(let i=0;i<5;i++){
    const a=(t/1100+i*.198+x)%1;
    glow(c,x+Math.sin(t*.004+i)*17*z,y-92*a*z,3*z,6*z,'#ffdc6f',1-a);
  }
}
function gradient(c,x,y,x1,y1,colors){
  const shade=c.createLinearGradient(x,y,x1,y1);
  colors.forEach((color,i)=>shade.addColorStop(i/(colors.length-1),color));
  return shade;
}
function chest(c,lift){
  // Curved lid and solid brass straps, with inset boards in the lower box.
  const wood=['#492617','#905327','#642e17','#301918'];
  const brass=['#6b401c','#ffd183','#845122','#281e1d','#926337'];
  const box=(x,y,w,h,colors,vertical=false)=>{
    c.fillStyle=gradient(c,x,y,x+(vertical?0:w),y+(vertical?h:0),colors);
    c.fillRect(x,y,w,h);c.strokeStyle='#180f10';c.lineWidth=2;c.strokeRect(x,y,w,h);
  };
  box(-130,-103,260,100,wood,true);
  for(let i=0;i<3;i++){
    const v=-89+29*i;
    for(let k=0;k<12;k++){
      c.beginPath();c.moveTo(-124,v+k);c.quadraticCurveTo(-50+7*k,v+Math.sin(k)*19,126,v+k);
      c.strokeStyle=k%3?'#2a130e66':'#edbb6738';c.lineWidth=1;c.stroke();
    }
    segment(c,-125,v+13,125,v+13,'#291518',2);
  }
  for(const x of [-123,-81,63,105]){
    box(x,-103,18,102,brass);
    for(const v of [-94,-51,-10])glow(c,x+8,v,5,5,'#fff1c2',.86);
  }
  c.save();c.translate(0,-106-lift*37);c.scale(1,1+lift*.37);
  c.beginPath();c.moveTo(-134,0);c.quadraticCurveTo(-134,-82,-119,-83);
  c.lineTo(119,-83);c.quadraticCurveTo(134,-82,134,0);c.closePath();
  c.fillStyle=gradient(c,0,-82,0,0,['#301916','#a76435','#d99f53','#824019','#392322']);
  c.fill();c.clip();
  for(const x of [-124,-82,60,102]){
    box(x,-84,22,84,brass);
    for(const v of [-65,-18])glow(c,x+10,v,5,5,'#fff1c2',.84);
  }
  box(-134,-10,268,10,brass,true);
  if(lift){c.fillStyle='rgba(20,14,16,'+(lift*.9)+')';c.fillRect(-119,-72,238,60)}
  c.restore();
  if(lift){
    box(-129,-106-37*lift,258,38*lift,['#0b0809','#1e1010','#392523'],true);
  }
  paint(c,prop(12),0,-60,48,58);
}
function sigil(c,x,y,r,t,color,flat=1,points=6){
  c.save();c.translate(x,y);c.scale(1,flat);c.rotate(t*.00034);
  c.strokeStyle=color;c.lineWidth=Math.max(1,r*.014);c.globalAlpha*=.83;
  for(const scale of [1,.91,.64]){c.beginPath();c.arc(0,0,r*scale,0,TAU);c.stroke()}
  for(let i=0;i<points;i++){
    c.rotate(TAU/points);
    poly(c,[-r*.48,r*.31,0,r*.94,r*.48,r*.31,0,r*.52]);c.stroke();
    glow(c,0,r*.95,r*.12,r*.12,color,.9);
  }
  c.restore();
}
function gate(c,f,o,d,t,fx){
  const lift=o.used?unit(fx?.type==='open'&&d===1?(t-fx.start)/570:1):0;
  const ease=lift*lift*(3-2*lift),r=1/d;
  c.save();c.translate(X,Y);c.scale(r,r);
  if(o.type==='secret'){
    const im=load(f.theme);
    if(im&&lift<1){
      const w=im.width/2,h=im.height/2;
      c.globalAlpha=1-ease;
      c.drawImage(im,4,h+5,w-9,h-10,-434,-253,868,618);
      paint(c,prop(22),212,95,75,83);
      glow(c,212,55,92,85,'#ffbe6b',.16+.12*Math.sin(t*.003));
    }
  }else{
    const brass=['#130e0b','#8b6433','#e2b675','#745535','#2d211c'];
    for(const sign of [-1,1]){
      c.save();c.scale(sign,1);
      c.fillStyle=gradient(c,282,0,430,0,['#251b17','#503825','#2a201d','#1f1712']);
      c.fillRect(280,-252,154,616);
      const im=load(f.theme);
      if(im){
        c.save();c.globalAlpha=.84;
        c.drawImage(im,3,im.height/2+6,im.width*.103,im.height/2-11,280,-252,154,616);
        c.restore();
      }
      c.fillStyle=gradient(c,272,0,345,0,brass);c.fillRect(272,-229,73,593);
      for(let i=0;i<8;i++){
        const y=-218+i*74;
        segment(c,276,y,341,y,'#211914',4);
        segment(c,276,y+3,341,y+3,'#f7d79977',1);
        poly(c,[294,y+37,309,y+18,324,y+37,309,y+56]);
        c.fillStyle='#30211799';c.fill();
      }
      c.restore();
    }
    c.fillStyle=gradient(c,0,-253,0,-192,brass);c.fillRect(-434,-253,868,61);
    c.fillStyle='#231713';c.fillRect(-300,-211,600,18);
    if(lift<1){
      const grill=(o.x*7+o.y*3)%3===0;
      c.beginPath();c.rect(-278,-193,556,558);c.clip();
      c.fillStyle='rgba(4,7,9,'+(.67*(1-ease))+')';c.fillRect(-278,-193,556,558);
      const art=prop(grill?1:0);
      if(art&&grill)c.drawImage(art,-290,-203-593*ease,580,579);
      else if(art)for(const sign of [-1,1]){
        const w=art.width/2;
        c.drawImage(art,sign<0?0:w,0,w,art.height,(sign<0?-289:0)+291*ease*sign,-200,289,570);
      }
      if(!art){c.fillStyle='#282324';c.fillRect(-278,-193-558*ease,556,558)}
      if(!o.used&&o.lock){
        paint(c,prop(20),0,76,156,156,.5);
        glow(c,0,76,121,121,'#ff4031',.5+.18*Math.sin(t*.003));
        sigil(c,0,76,99,-t,'#ffb972',1,5);
        paint(c,prop(46),0,81,79,54,.5);
      }else if(!o.used)paint(c,prop(22),0,141,60,76);
      segment(c,-279,360,279,360,'#ffc775',3.5);
    }
  }
  c.restore();
}
function arch(c,o,t){
  const up=o.type==='up',portal=o.type==='portal';
  const color = portal?'#b096ff':up?'#82d7f0':'#ffd282';
  const path=new Path2D('M-165 0 V-277 A165 165 0 0 1 165 -277 V0 Z');
  c.save();c.fillStyle='#050814';c.fill(path);
  c.strokeStyle='#20191d';c.lineWidth=47;c.stroke(path);
  c.strokeStyle=gradient(c,0,-465,0,0,['#e4bf81','#443443','#988a78','#463331']);c.lineWidth=32;c.stroke(path);
  c.lineWidth=2;c.strokeStyle=color;c.stroke(path);c.clip(path);
  if(!portal){
    for(let k=0;k<14;k++){
      const y=up?-260+18*k:-144+11*k;
      const w=68+k*8;
      c.fillStyle=gradient(c,0,y,0,y+18,up?['#6c7984','#384049','#0b1119']:['#997349','#352721','#0d101c']);
      c.fillRect(-w,y,2*w,18);
      segment(c,-w,y,w,y,color+'66',1.6);
    }
  }
  glow(c,0,-275,245,308,color,.3);
  sigil(c,0,-280,101,t,color,1,8);
  if(!portal){
    const y=up?-306:-254,a=up?44:-44;
    segment(c,-34,y+a,0,y,color,7);segment(c,34,y+a,0,y,color,7);
    segment(c,0,y+a,0,y,color,6);
  }else paint(c,prop(45),0,-280,147,147,.5);
  c.restore();
  glow(c,0,-240,273,280,color,.11);
  glow(c,0,0,285,40,color,.35);
}
function object(c,entry,f,t,fx){
  const {d,z,o,base,dx=0}=entry;
  if(o.type==='door'||o.type==='secret'){gate(c,f,o,d,t,fx);return}
  if(o.used&&['loot','npc','rune','trap'].includes(o.type))return;
  c.save();c.translate(X+dx,base);c.scale(z,z);
  if(d>1)c.globalAlpha*=1-(d-1)*.087;
  const pulse=.68+Math.sin(t*.003)*.19;
  shade(c,0,-4,183,34);
  switch(o.type){
    case 'npc':
      paint(c,sprite('cameos',Math.abs(o.art??o.x+o.y)%3),0,0,362,437);
      glow(c,0,-467,56,56,'#ffd87b',pulse*.65);
      break;
    case 'rune':
      sigil(c,0,-18,207,t,'#66dbfb',.2);
      glow(c,0,-145,178,170,'#434dff',pulse);
      paint(c,prop(45),0,-158+Math.sin(t*.003)*11,149,149,.5);
      sigil(c,0,-160,106,t,'#78e4ff');
      break;
    case 'chest':
      chest(c,o.used?fx?.type==='open'?unit((t-fx.start)/380):1:0);
      if(!o.used)glow(c,0,-107,97,8,'#ffc451',pulse);
      break;
    case 'lever':
      paint(c,prop(31),0,0,210,193);
      c.save();c.translate(0,-170);if(o.used)c.scale(-1,1);
      paint(c,prop(23),0,0,125,162);c.restore();
      break;
    case 'shrine':
      paint(c,prop(33),0,0,268,445);
      if(!o.used){
        glow(c,0,-245,227,299,'#5affca',.3*pulse);
        sigil(c,0,-9,170,t,'#61ffd1',.19,8);
      }
      break;
    case 'trap':
      if(d<=1)sigil(c,0,-8,242,t*.3,'#fe6349',.2,3);
      else paint(c,prop(9),0,0,199,62);
      break;
    case 'loot':
      paint(c,sprite('cameos',7),0,-26+Math.sin(t*.004)*8,96,103);
      glow(c,0,-50,131,113,'#ffda64',pulse*.6);
      break;
    case 'exit':case 'portal':case 'up':arch(c,o,t);break;
    case 'torch':
      paint(c,prop(26),0,0,166,362);flare(c,0,-301,1.3,t);break;
    case 'sign':
      paint(c,prop(31),0,0,227,250);
      glow(c,0,-210,128,89,'#ffc07c',.36);
      break;
    default:paint(c,prop(16),0,0,184,240);
  }
  if(d===1&&!o.used&&!['trap','torch'].includes(o.type)){
    const y=-({exit:493,portal:493,up:493,npc:480,lever:366,shrine:478,chest:238,rune:307,sign:278}[o.type]||175)+6*Math.sin(t*.003);
    glow(c,0,y,32,32,'#ffd276',pulse*.47);
    poly(c,[0,y-12,9,y,0,y+12,-9,y]);c.fillStyle='#241911';c.fill();c.lineWidth=2;c.strokeStyle='#ffdf93';c.stroke();
    poly(c,[0,y-6,4,y,0,y+6,-4,y]);c.fillStyle='#ffdaa2';c.fill();
  }
  c.restore();
}
const flying=new Set([8,9,16,23,25,27]);
const sizes=[249,228,379,414,440,448,450,441,389,256,404,477,485,465,451,459,337,332,534,457,460,403,455,382,554,210,405,210,306];
const attacking=new Set(['fire','frost','bolt','hit']);
function opponent(c,{d,z,e,base,dx=0},t,fx,front){
  const id=e.art,elapsed=t-fx?.start;
  const flight=flying.has(id),action=front&&fx&&elapsed>=0&&elapsed<520;
  const striking=action&&fx.type==='enemy',wounded=action&&attacking.has(fx.type);
  const period=t+137*id,breath=Math.sin(period*.0034);
  const stride=((period/450)|0)%16;
  let pose=0;
  if(striking)pose=elapsed<136?4:elapsed<436?5:2;
  else if(d>1||dx){
    // Distant patrols take two steps, turn, then watch the passage again.
    if(!e.alert&&stride<5)pose=[1,2,3,2,1][stride];
    else if(stride<2)pose=stride+1;
  }
  else if(stride===11&&!wounded)pose=4;
  const art=creature(id,pose)||creature(id,0);
  if(!art)return;
  const lunge=striking?Math.max(0,Math.sin((elapsed-72)*.008)):0;
  const recoil=wounded?Math.sin(elapsed*.006)*.092:0;
  const size=z*(1+.23*lunge-recoil);
  const w=size*(id===24?772:601),h=sizes[id]*size;
  const x=X+dx+(wounded?(1-elapsed/520)*Math.sin(elapsed*.07)*13:0);
  const y=base-(flight?z*(102+15*breath):0)+25*lunge;
  c.save();c.translate(x,y);
  if(dx>0||(d>1&&!e.alert&&(stride===3||stride===4)))c.scale(-1,1);
  const aspect=art.width/art.height;
  const aw=Math.min(w,h*aspect),ah=Math.min(h,w/aspect);
  shade(c,0,base-y,aw*.71,Math.max(14*z,ah*.09),flight?.45:.94);
  if(id===27||id===23||e.freeze>0)glow(c,0,-ah*.53,aw*.94,ah*.85,'#6ed1ff',.35+breath*.14);
  c.globalAlpha*=Math.max(.5,1-(d-1)*.105);
  c.drawImage(art,-aw/2,-ah*(1+.008*breath),aw,ah*(1+.008*breath));
  if(wounded)glow(c,0,-ah*.56,aw*.74,ah*.55,'#ff7438',.6*unit(1-elapsed/320));
  if(e.freeze>0)sigil(c,0,-ah*.38,.48*ah,t*.2,'#bae6ff');
  c.restore();
}
function combat(c,fx,t,nearest){
  if(!fx)return;
  const age=t-fx.start,u=age/740;
  if(!(u>=0&&u<1))return;
  const {type,amount}=fx;
  if(type==='open'||type==='step')return;
  const bless=type==='heal'||type==='ward',enemy=type==='enemy',swing=type==='hit';
  const color={bolt:'#96baff',heal:'#67ffc4',ward:'#ffdf98',fire:'#ff6020',frost:'#9deaff',enemy:'#ef3b26',hit:'#ffdf97'}[type]||'#ffdec1';
  const x=X,y=nearest?nearest.base-(sizes[nearest.e.art]*.57+(flying.has(nearest.e.art)?102:0))*nearest.z:348;
  c.save();c.globalAlpha=unit((1-u)*2.9);c.lineCap='round';c.lineJoin='round';
  if(bless||enemy){
    const rim=c.createRadialGradient(X,360,157,X,360,615);
    rim.addColorStop(0,color+'00');rim.addColorStop(1,color+'ac');
    c.fillStyle=rim;c.fillRect(0,0,W,H);
  }
  if(bless){
    sigil(c,X,384,110+u*221,t,color,1,8);
    for(let i=0;i<7;i++)glow(c,85+i*142,700-u*400,30,296,color,.36);
  }else if(swing||enemy){
    for(let i=0;i<(enemy?3:1);i++){
      const sx=x-215+i*56,sy=y-154-i*13,amp=unit(u*4);
      c.beginPath();c.moveTo(sx,sy);
      c.quadraticCurveTo(sx+45*amp,sy+174*amp,sx+390*amp,sy+284*amp);
      c.strokeStyle=color;c.shadowBlur=25;c.shadowColor=color;c.lineWidth=9*(1-u);c.stroke();
      c.strokeStyle='#fff8db';c.lineWidth=2;c.stroke();c.shadowBlur=0;
    }
  }else{
    const approach=unit(u*3),tx=872+(x-872)*approach,ty=737+(y-737)*approach;
    const radius=92*(1.2-.6*approach);
    if(type==='bolt'){
      let ax=891,ay=H;
      for(let i=1;i<=14;i++){
        const bx=891+(tx-891)*i/14+(i===14?0:Math.sin(t*.047+i*43)*21);
        const by=H+(ty-H)*i/14;
        c.shadowColor=color;c.shadowBlur=16;
        segment(c,ax,ay,bx,by,color,11);segment(c,ax,ay,bx,by,'#f8ffff',3);
        ax=bx;ay=by;
      }
      c.shadowBlur=0;
    }else{
      for(let i=0;i<9;i++){
        const q=Math.max(0,approach-i*.027);
        glow(c,872+(x-872)*q,737+(y-737)*q,radius,radius,color,.8-i*.08);
      }
    }
    glow(c,tx,ty,radius,radius,'#ffffcc',.96);
    if(type==='frost')sigil(c,tx,ty,64+u*107,t*4,color);
  }
  const start=bless?0:swing||enemy?.1:.28;
  if(u>=start){
    const a=(u-start)/(1-start);
    if(!bless){
      glow(c,x,y,247,253,color,.92*(1-a));glow(c,x,y,133,77,'#fffacc',1-a);
      glow(c,x,y,341,5,'#ffffce',1-a);
    }
    c.globalCompositeOperation='lighter';
    for(let i=0;i<33;i++){
      const phi=i*2.4+fx.hero*.13||i*2.4,r=(.07+Math.sqrt(a))*(89+(i*97)%232);
      const px=x+Math.cos(phi)*r,py=y+Math.sin(phi)*r*.65+(bless?-1:1)*121*a*a;
      const end=3+Math.cos(phi*21)*9;
      segment(c,px,py,px+Math.cos(phi)*end,py+Math.sin(phi)*end,i%4?color:'#fffced',2+i%3);
    }
  }
  c.globalCompositeOperation='source-over';
  if(amount>0){
    c.textAlign='center';c.font='bold 61px Lora, Georgia, serif';
    const value=(bless?'+':'\u2212')+amount,py=enemy?630-u*85:Math.max(114,y-65)-u*90;
    c.lineWidth=7;c.strokeStyle='#160e0d';c.strokeText(value,x,py);
    c.fillStyle=enemy?'#ff8069':bless?'#a5ffdc':'#fff1c1';c.fillText(value,x,py);
  }
  c.restore();
}
// Retain only the current floor's actors and theme, plus shared small props.
function prepare(s){
  const floor=s.levels[s.floor];
  if(floor===prepared)return;
  prepared=floor;layout=null;
  const keep=new Set([...propSheets,'cameos',floor.theme,floor.theme+'2']);
  for(const e of floor.enemies){
    if(e.art===28)keep.add('wolf');
    else{keep.add('creatures'+(e.art>>1));keep.add('strides'+(e.art>>2))}
  }
  for(const name of sheets.keys())if(!keep.has(name))sheets.delete(name);
  for(const key of cels.keys())if(!keep.has(key.split('/')[0]))cels.delete(key);
  if(floor.theme!=='FOREST')forestPanels.clear();
  load(floor.theme,'high');
  for(const e of floor.enemies)if(e.hp>0&&Math.abs(s.x-e.x)+Math.abs(s.y-e.y)<=5){
    load(e.art===28?'wolf':'creatures'+(e.art>>1));
  }
}
function placeActors(f){
  actors=[];
  for(const lane of lanes)for(const e of f.enemies){
    if(e.x===lane.x&&e.y===lane.y&&e.hp>0)actors.push({...lane,e});
  }
  actors.sort((a,b)=>a.d-b.d);
  layout.enemies=f.enemies.map(e=>({e,x:e.x,y:e.y,alive:e.hp>0}));
}
function changedEnemy(state,i){
  const e=state.e;
  return layout.floor.enemies[i]!==e||state.x!==e.x||state.y!==e.y||state.alive!==(e.hp>0);
}
function changedGate(gate){return gate.closed!==blocked(gate.object)}
function draw(canvas,s,timeMs,fx=null){
  const f=s?.levels?.[s.floor];if(!f||!canvas)return;
  prepare(s);
  const c=canvas.getContext('2d'),t=Number.isFinite(timeMs)?timeMs:performance.now();
  const theme=f.theme,alt=((s.x*29+s.y*13+s.floor*19)%7)<2;
  const primary=load(theme),im=alt?(load(theme+'2')||primary):primary;
  if(!im){
    // Distinguish an in-flight image from an unavailable theme. Never strand
    // the player on a blank canvas if one of the two variants fails.
    if(sheets.get(theme).complete){
      const fallback=load(theme+'2','high');
      if(!fallback)return sheets.get(theme+'2').complete?'missing':'loading';
      return render(c,canvas,s,f,t,fx,fallback);
    }
    return 'loading';
  }
  return render(c,canvas,s,f,t,fx,im);
}
function render(c,canvas,s,f,t,fx,im){
  const theme=f.theme;
  c.save();c.scale(canvas.width/W,canvas.height/H);
  if(!layout||layout.im!==im||layout.x!==s.x||layout.y!==s.y||layout.dir!==s.dir||
    layout.floor!==f||layout.gates.some(changedGate)){
    waitingForMounts.clear();
    architecture(s,f,im);decorate(s,f);
    layout={x:s.x,y:s.y,dir:s.dir,im,floor:f,gates:f.objects
      .filter(o=>o.type==='door'||o.type==='secret').map(object=>({object,closed:blocked(object)}))};
    placeActors(f);
  }else if(layout.enemies.length!==f.enemies.length||layout.enemies.some(changedEnemy)){
    placeActors(f);
  }
  if(fx?.type==='step'){
    const phase=unit((t-fx.start)/180);
    c.translate(0,3*Math.sin(phase*Math.PI));
    c.translate(X,Y);c.scale(1.03-.03*phase,1.03-.03*phase);c.translate(-X,-Y);
  }
  c.drawImage(back,0,0,W,H);
  for(const {x,y,z} of lights)flare(c,x,y,z,t);
  const nearest=actors.find(a=>!a.dx&&a.e.hp>0);
  for(let d=6;d>0;d--){
    for(const p of visible)if(p.d===d)object(c,p,f,t,fx);
    for(const a of actors)if(a.d===d&&a.e.hp>0)opponent(c,a,t,fx,a===nearest);
  }
  if(theme==='FOREST'){
    for(let i=0;i<26;i++){
      const px=(i*1597+Math.sin(i+t*.00042)*40+60)%W;
      const py=140+(i*337)%437+Math.sin(i*.4+t*.00076)*29;
      const power=.24+.2*Math.sin(t*.002+i*7);
      glow(c,px,py,9,9,'#f4ff97',power);glow(c,px,py,2.7,2.7,'#fcffc5',power*2);
    }
  }
  if(!vignette){
    vignette=c.createRadialGradient(X,338,185,X,338,679);
    vignette.addColorStop(0,'#01030b00');vignette.addColorStop(.71,'#00070f20');vignette.addColorStop(1,'#00040aba');
  }
  c.fillStyle=vignette;c.fillRect(0,0,W,H);combat(c,fx,t,nearest);
  c.restore();
  return 'ready';
}
window.Scene=Object.freeze({draw,prepare});
})();
