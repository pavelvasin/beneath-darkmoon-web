(() => {
  "use strict";
  const image=new Image(),details=new Image();
  const extras=[7,9,12,13,14,15,16,34,43,45,50,51,53,54,58,61,64,68,69,70,75,76,77,79,81];
  const cache=new Map();
  // Each row gives a vertical range followed by [atlas index, left, right].
  const rows=[
    [0,112, [
      [0,42,84],[1,142,221],[2,256,335],[3,364,441],[4,474,560],[5,588,672],
      [46,693,789],[8,1055,1134],[6,1171,1256],[10,1281,1362],[11,1396,1476],
      [17,1856,1928],[18,1956,2043],[19,2079,2151]
    ]],
    [112,224, [
      [20,25,92],[21,129,219],[22,243,333],[23,356,441],[24,471,551],
      [25,581,671],[26,702,786],[27,819,892],[28,926,1016],[29,1041,1135],
      [30,1156,1249],[31,1274,1364],[32,1388,1479],[33,1511,1588],
      [35,1729,1825],[36,1848,1927],[38,1963,2042],[39,2080,2150]
    ]],
    [224,331, [
      [40,30,86],[41,145,204],[42,259,318],[44,363,441],
      [48,583,680],[47,702,786],[49,814,908],[60,1046,1129],
      [71,1158,1249],[72,1275,1366],[73,1394,1474],[74,1506,1589],
      [55,1625,1704],[56,1746,1804],[57,1862,1919],[78,1966,2040],[59,2069,2159]
    ]],
    [331,433, [
      [62,256,328],[63,359,442],[65,583,671],[66,706,789],[67,817,897],
      [87,940,1018],[88,1054,1129],[89,1161,1257],[90,1277,1364],
      [91,1401,1466],[92,1495,1571],[93,1589,1665],[94,1694,1741],
      [95,1772,1852],[96,1871,1953],[97,1972,2054],[98,2073,2159]
    ]],
    [433,546, [
      [80,37,89],[82,241,337],[83,354,448],[85,486,544],[86,486,544],
      [104,583,678],[105,711,772],[106,935,1011],[107,1051,1128],
      [108,1176,1233],[109,1288,1346],[110,1396,1470],[111,1513,1583],[99,1746,1816]
    ]],
    [546,655, [[100,46,72],[101,142,208],[102,251,326],[103,372,430]]]
  ];
  const boxes=new Map();
  for(const [top,bottom,cells] of rows) {
    for(const [id,left,right] of cells) boxes.set(id,[left-4,top,right-left+9,bottom-top]);
  }
  boxes.set(84,[806,0,104,112]);
  function item(id) {
    if(cache.has(id))return cache.get(id);
    const i=extras.indexOf(id),source=i>=0?details:image;
    if(i<0&&!boxes.has(id))return null;
    if(!source.hasAttribute('src')){
      source.decoding='async';
      source.src=i<0?'art/items.webp':'art/items2.webp';
    }
    if(!source.complete||!source.naturalWidth)return null;
    const edge=source.naturalWidth/5;
    const [left,top,w,h]=i<0?boxes.get(id):[Math.round(i%5*edge)+4,Math.round(Math.floor(i/5)*edge)+3,243,243];
    const src=document.createElement('canvas');
    src.width=w;
    src.height=h;
    const ctx=src.getContext('2d');
    ctx.drawImage(source,left,top,w,h,0,0,w,h);
    const frame=ctx.getImageData(0,0,w,h);
    const a=frame.data;
    for(let i=0;i<a.length;i+=4){
      const peak=Math.max(a[i],a[i+1],a[i+2]);
      const alpha=Math.max(0,Math.min(1,(peak-6)/36));
      a[i+3]=Math.round(255*alpha);
      if(alpha>0 && alpha<1)for(let k=i;k<i+3;k++)a[k]=Math.min(42,a[k]/alpha);
    }
    ctx.putImageData(frame,0,0);
    const icon=document.createElement('canvas');
    icon.width=icon.height=96;
    const dest=icon.getContext('2d');
    dest.imageSmoothingQuality='high';
    if(id===84){dest.shadowColor="#ff6e16";dest.shadowBlur=9}
    if(id===85||i>=0&&[7,9,12,13,14,15,16,43,45,54,58,64,68,77].includes(id)) {
      dest.translate(96,0);
      dest.scale(-1,1);
    }
    const scale=94/Math.max(w,h);
    dest.drawImage(src,(96-w*scale)/2,(96-h*scale)/2,w*scale,h*scale);
    cache.set(id,icon);
    return icon;
  }
  window.itemArt=item; image.onload=details.onload=()=>window.dispatchEvent(new Event("itemsready"));
})();
