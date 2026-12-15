(()=>{
// Victoria Harbour at night, in the 1120 × 342 coordinates of the window.
function drawHarbour(ctx) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0,0,1120,342); ctx.clip();
  let seed = 911214;
  const rand = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  const r = (a,b) => a+(b-a)*rand(), pick = arr => arr[Math.floor(rand()*arr.length)];
  const ink = '#0c1c3b', gold = '#ffd76a', cream = '#fff4ac', ice = '#acf0de';
  const light = [gold, cream, '#fdad4c', gold, '#ffd988', cream, ice];
  const box = (x,y,w,h,c) => { ctx.fillStyle=c; ctx.fillRect(x,y,w,h) };
  const shape = (points,c) => {
    ctx.beginPath(); ctx.moveTo(points[0], points[1]);
    for(let i=2; i<points.length; i+=2) ctx.lineTo(points[i],points[i+1]);
    ctx.closePath(); ctx.fillStyle=c; ctx.fill();
  };
  ctx.lineCap='round';
  const dab = (x,y,dx,dy,w,c) => {
    ctx.strokeStyle=c; ctx.lineWidth=w;
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+dx,y+dy); ctx.stroke();
  };
  // Two undulating ridgelines, with broken, sloping strokes of colour.
  function hills(ridge,palette) {
    const h = x => {
      let i=1;
      while (i<ridge.length-1 && x>ridge[i][0]) i++;
      const [a,u]=ridge[i-1], [b,v]=ridge[i];
      return u+(v-u)*(x-a)/(b-a)+1.5*Math.sin(x*.081)+.95*Math.cos(x*.21);
    };
    const outline = [0,277];
    for(let x=0;x<=1120;x+=4) outline.push(x,h(x));
    shape([...outline,1120,277], palette[0]);
    for(let i=0;i<2000;i++) {
      const x=r(0,1120), d=r(5,21), off=rand()**1.55*61;
      dab(x,h(x)+off,d,h(x+d)-h(x)+r(-1.5,2),r(.6,3.2),pick(palette));
    }
  }
  hills([[0,210],[100,201],[170,207],[249,187],[344,173],[371,174],[487,202],[520,198],[605,218],[704,196],[814,213],[962,182],[1030,199],[1120,179]],
        ['#203966','#244679','#225481','#377597','#1b3e6c','#185071']);
  hills([[0,227],[78,214],[143,231],[224,212],[281,205],[344,187],[388,192],[485,221],[537,212],[620,240],[773,212],[845,222],[947,210],[1060,226],[1120,205]],
        ['#102848','#153359','#16515e','#13294c','#15425c','#1a6b70']);
  for(const x of [333,345,350]) {
    const y=x===345?160:166;
    dab(x,y,0,176-y,1.1,ink); box(x-1,y,2,2,'#ffb967');
  }
  dab(331,176,25,0,2.3,cream);
  // Recessed towers and nearer facades, lit in loose, uneven clusters.
  function tower(x,y,w,far) {
    const side=w*.24, pitch=far?4:5.7;
    const c = far?pick(['#194665','#28527b','#156479']):pick([ink,'#112445','#183663','#102c4e','#142b49']);
    box(x,y,w,276-y,c);
    box(x,y,side,276-y,far?'#367799':'#1d5072');
    if(rand()<.52) box(x+w*.25,y-r(2,6),w*.56,6,c);
    dab(x,y+.5,w*.9,r(-1,1),1.4,far?'#6ba5b2':pick(light));
    for(let j=x+1;j<x+w-1;j+=pitch) {
      const lit=rand();
      for(let k=y+3;k<273;k+=pitch) {
        if(rand()<.34) continue;
        const on=rand()<lit*.65;
        dab(j,k,r(1,2.7),r(-.6,.5),r(1.2,3.3),on?pick(light):pick(['#42759a','#39969a','#254d7e']));
      }
    }
  }
  for(let x=-4; x<1120;) {
    const w=r(10,23); tower(x,r(205,240)+7*Math.sin(x/44),w,true); x+=w-1;
  }
  for(let x=-4;x<1120;) {
    const w=r(15,34); tower(x,r(214,253)-12*Math.cos(x/39),w,false); x+=w+r(-2,5);
  }
  // Bank of China Tower, Central Plaza and the curved crown of Two IFC.
  shape([570,275,570,201,587,183,587,210,603,224,603,275],ink);
  for(const x of [582,587]) dab(x,189,0,-22,1.4,ice);
  for(const [x,y,d,h] of [[570,201,17,-18],[587,183,0,80],[570,202,33,46],[570,248,17,-25],[587,209,16,15],[570,202,0,56],[603,224,0,38],[586,225,17,0]])
    dab(x,y,d,h,1.7,ice);
  tower(748,194,26,false);
  shape([746,195,761,173,776,195], '#367595');
  dab(761,173,0,-19,1.4,gold); dab(747,195,14,-21,1.8,cream);
  dab(761,174,14,21,2,ice); dab(747,196,28,0,2.7,gold);
  shape([973,275,974,190,977,166,983,156,998,156,1004,166,1007,190,1008,275],ink);
  for(let i=-3;i<=3;i++) {
    const x=990+i*4.8, top=158+i*i*1.7;
    dab(x,top,0,268-top,2,pick(['#2a7c95','#4d97b3','#2f61a2']));
    for(let y=top+7;y<266;y+=5) if(rand()<.39) dab(x-1,y,2,.2,1.7,pick(light));
  }
  for(const s of [-1,1]) {
    dab(990,156,s*8,0,2.8,cream); dab(990+s*8,156,s*6,12,2,gold);
    dab(990+s*14,168,s*3,24,2,ice);
  }
  // Quayside, dark water, reflected light and the two decks of the ferry.
  box(0,264,1120,13,ink);
  for(let i=0;i<410;i++) dab(r(0,1120),r(265,274),r(1,7),r(-.5,.5),r(.7,3),pick(light));
  box(0,276,1120,66,'#0e3863');
  for(let i=0;i<2020;i++) {
    const y=r(277,343);
    dab(r(-10,1120),y,r(3,16)+(y-276)/7,r(-1.7,1.7),r(.9,3.5),pick(['#2e639c','#19396a','#22799a','#144d81','#142c55','#277f99']));
  }
  for(const x of [38,102,165,242,331,382,498,541,587,664,760,818,882,920,991,1043,1103]) {
    const tint=pick([gold,'#e39955',ice,'#57d4cf']),depth=r(22,72);
    for(let i=0;i<35;i++) {
      const v=rand()**2,d=5+v*12;
      dab(x+r(-d,d)-4,277+depth*v,r(2,14),r(-1,1),r(.8,2.5),rand()>.3?tint:cream);
    }
  }
  function ferry(x,y,k) {
    ctx.save(); ctx.translate(x,y); ctx.scale(k,k);
    dab(-47,1,110,0,2.8,ice); dab(-37,5,72,0,1.8,'#5accbd');
    shape([-43,-12,43,-12,36,0,-36,0],'#103032');
    box(-39,-20,78,10,'#27867a'); box(-35,-29,70,10,cream);
    box(-11,-35,22,7,'#285249'); dab(0,-35,0,-9,1.7,cream); box(0,-44,9,4,'#ee7148');
    for(let j=-6;j<=6;j++) {
      box(j*5-1.5,-27,3,5,pick(['#367383','#a5692d','#cd8c28']));
      box(j*5-1.5,-17,3,4,pick(light));
    }
    dab(-39,-20,78,0,2,cream); dab(-41,-10,82,0,2.2,gold);
    ctx.restore();
  }
  ferry(722,320,1); ferry(68,306,.52);
  ctx.restore();
}

// A small, seeded night painting. Render once, then reveal it through the glass.
function paintSky(ctx) {
  let seed = 58023;
  const random=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const pick=a=>a[Math.floor(random()*a.length)];
  const {sin,cos,PI}=Math, turn=2*PI;
  const backdrop=ctx.createLinearGradient(0,0,0,270);
  backdrop.addColorStop(0,'#10194b');backdrop.addColorStop(.54,'#2159a1');backdrop.addColorStop(1,'#528eaa');
  ctx.fillStyle=backdrop;ctx.fillRect(0,0,1120,342);
  ctx.lineCap='round';
  function daub(x,y,theta,len,width,paint,a,bend=0){
    const dx=cos(theta)*len/2,dy=sin(theta)*len/2;
    ctx.globalAlpha=a;
    ctx.strokeStyle=paint;ctx.lineWidth=width;
    ctx.beginPath();ctx.moveTo(x-dx,y-dy);ctx.quadraticCurveTo(x-dy*bend,y+dx*bend,x+dx,y+dy);ctx.stroke();
  }
  const blue=['#132657','#1e3381','#4071ae','#3667b2','#2f4999','#171d57','#5d90cd'];
  const turquoise=['#4c9ec6','#70c0d5','#a3d5da','#538ecd','#8bb9d7','#2874b5'];
  const froth=['#c6e6de','#f2edc2','#a6d4da','#91c4df','#aad4ea'];
  const gold=['#ffcb50','#fff496','#ffd966','#ffe79c','#ffeecb'];
  for(let i=0;i<10010;i++){
    const x=random()*1120,y=random()*260;
    const a=.36*sin((x+y*.35)/84)+.16*cos(x/32-y/37);
    daub(x,y,a,5+random()*15,.6+random()*2.9,pick(y>185?turquoise:blue),.15+random()*.51,.1);
  }
  // Parallel short, broken brush marks follow the wind; each ribbon curls back into itself.
  function wind(path,w){
    const curve=document.createElementNS('http://www.w3.org/2000/svg','path');
    curve.setAttribute('d',path);
    const length=curve.getTotalLength();
    const samples=Array.from({length:Math.ceil(length)},(_,i)=>{
      const p=curve.getPointAtLength(i),q=curve.getPointAtLength(i+1);
      return [p.x,p.y,Math.atan2(q.y-p.y,q.x-p.x)];
    });
    for(let j=0;j<3;j++){
      for(let i=0;i<length*1.8;i++){
        const idx=Math.floor(random()*length),[x,y,angle]=samples[idx];
        const t=idx/length;
        const r=(random()*2-1)*[1,.68,.3][j],d=(w*(.9+.14*sin(idx/57))*(1-Math.pow(t,5)) + 1)*r;
        const col=j===2&&random()<.48?froth:j===0&&Math.abs(r)>.56?blue:turquoise;
        daub(x-sin(angle)*d,y+cos(angle)*d,angle+.09*(random()-.5),
          (5+random()*18)*(1-.7*Math.pow(t,8)),.6+random()*2,pick(col),.28+random()*.58,.14);
      }
    }
  }
  wind('M-28 120 C61 94 80 147 160 141 C230 137 234 42 321 49 C397 55 363 125 309 116 C264 108 285 63 319 76 Q344 87 317 93',26);
  wind('M-22 178 C91 142 124 222 229 158 S366 164 427 119 Q488 75 431 58 C383 44 372 98 409 98 Q446 96 425 80',18);
  wind('M418 171 C525 140 567 232 685 147 S891 156 954 101 S1067 52 1154 83',12);
  wind('M1137 165 C1042 104 969 200 871 164 S761 63 673 63 C606 63 593 131 658 137 C723 142 733 83 676 86 C644 88 645 119 677 110',23);
  wind('M348 -26 C426 40 472 13 539 65 S615 154 571 149 C537 148 524 115 550 104 Q573 98 569 120',12);
  function light(x,y,r,moon=false){
    ctx.save();ctx.translate(x,y);ctx.scale(1.16,.862);ctx.translate(-x,-y);
    ctx.globalAlpha=1;
    const halo=ctx.createRadialGradient(x,y,0,x,y,r*3.2);
    halo.addColorStop(0,'#fff379');halo.addColorStop(.28,'#efc965cc');halo.addColorStop(.65,'#97c8bb66');halo.addColorStop(1,'#65a5c000');
    ctx.fillStyle=halo;ctx.fillRect(x-r*3.2,y-r*3.2,6.4*r,6.4*r);
    for(let i=0;i<r*46;i++){
      const a=random()*turn,rad=random()*2.75*r;
      daub(x+cos(a)*rad,y+sin(a)*rad,a+PI/2,2+random()*r*.62,.5+random()*1.8,pick(rad<r*1.55?gold:froth),.19+.65*(1-rad/(r*3)),-.27);
    }
    ctx.globalAlpha=1;
    ctx.fillStyle='#fff6a2';ctx.beginPath();ctx.arc(x,y,r*.86,0,turn);ctx.fill();
    ctx.fillStyle='#ffca3c';ctx.beginPath();ctx.arc(x,y,r*.61,0,turn);ctx.fill();
    if(moon){
      ctx.beginPath();ctx.arc(x+10,y-7,r*.81,0,turn);ctx.fillStyle='#879d9d';ctx.fill();
      for(let i=0;i<290;i++){
        const a=random()*turn,rad=random()*r*.79;
        daub(x+10+cos(a)*rad,y-7+sin(a)*rad,a+PI/2,random()*7,.7+random()*1.6,pick(['#aad1b3','#728f9e','#5e81a3','#ffd687']),.73,-.35);
      }
    }
    ctx.restore();
  }
  [[46,35,9],[139,72,18],[213,24,7],[236,102,5],[313,87,4],[373,24,8],[483,85,10],[568,24,13],[754,39,9],[786,98,6],[881,65,31,true],[998,38,11],[1065,111,13],[1102,27,5]].forEach(s=>light(...s));
  ctx.globalAlpha=1;
  drawHarbour(ctx);
}

// Both canvases cover the glass only. All cutouts use the 1774 × 887
// master coordinates, so the scene and silhouettes stay aligned at any size.
const glass=document.getElementById('glass');
const dayGlass=document.getElementById('dayGlass');
const daylight=document.getElementById('daylight');
const pane={x:913,y:68,w:591,h:243};
let sky, lastFrame='base';
const drawn = new WeakMap();
const silhouettes = {
  ears: 'M1194 320Q1193 301 1198 304L1222 320L1233 323Q1250 296 1254 302Q1258 303 1267 328Z',
  cat: 'M902 169L920 181Q937 179 949 196C976 213 979 265 953 268L935 271Q927 285 938 293L931 299Q931 306 915 304L924 318L901 327Z M1214 324L1229 311Q1242 281 1246 288L1251 314Q1296 291 1283 318L1277 328Z',
  solder: 'M898 170Q938 183 956 228C998 238 1001 299 967 311L936 324L895 327Z',
  plant: 'M974 57L1107 54Q1134 102 1095 118L1089 106L1087 125L1096 134L1090 142L1078 165L1059 164L1057 181Q1084 170 1110 186L1143 201Q1159 194 1174 207L1198 211Q1205 198 1226 207L1244 205L1255 209L1279 204L1306 200L1333 195L1355 202L1362 215Q1393 222 1385 264L1377 291C1403 282 1420 268 1449 274L1449 281C1422 275 1396 295 1372 303L1367 314Q1333 311 1307 284L1313 271Q1297 252 1314 232L1305 228L1284 236L1282 245L1260 250Q1240 277 1206 271L1182 277Q1140 269 1104 276L1097 325L901 325L904 302L931 229Q878 203 918 159Q949 126 960 89Z',
  handle: 'M1358 221Q1378 229 1378 252L1342 237L1352 229L1358 229Z M1317 263Q1306 251 1318 235L1329 240Z'
};
// Keep both layers registered to the current pose, including mid-transition.
function fillWindow(pose,night) {
  const shape = pose==='computer' || pose==='dog' ? 'base' : pose;
  lastFrame=shape;
  if (daylight.naturalWidth) paintPane(dayGlass,daylight,shape);
  if (night && !sky) {
    sky=document.createElement('canvas');
    sky.width=2240;sky.height=684;
    const ctx=sky.getContext('2d');
    ctx.scale(2,2);
    paintSky(ctx);
  }
  if (sky) paintPane(glass,sky,shape);
}
daylight.addEventListener('load',()=>paintPane(dayGlass,daylight,lastFrame),{once:true});

function paintPane(surface,view,shape) {
  if (drawn.get(surface)===shape) return;
  const {x,y,w,h}=pane;
  const ctx=surface.getContext('2d');
  ctx.save();
  ctx.scale(surface.width/w,surface.height/h);
  ctx.translate(-x,-y);
  ctx.clearRect(x,y,w,h);
  ctx.drawImage(view,x,y,w,h);
  ctx.globalCompositeOperation='destination-out';
  ctx.lineJoin='round';ctx.lineWidth=1.5;
  const cut=key=>{const p=new Path2D(silhouettes[key]);ctx.fill(p);ctx.stroke(p)};
  if (shape!=='cat') cut('ears');
  if (shape!=='base') cut(shape);
  if (shape==='plant') {
    ctx.globalCompositeOperation='source-over';
    ctx.clip(new Path2D(silhouettes.handle));ctx.drawImage(view,x,y,w,h);
  }
  ctx.restore();
  drawn.set(surface,shape);
}

const studio = document.querySelector('.studio');
const frames = [...document.querySelectorAll('[data-frame]')];
const controls = [...document.querySelectorAll('[data-pick]')];
const reset = document.querySelector('#reset');
const lamp = studio.querySelector('.lamp');
const descriptions = {
  base: 'Elsie faces her laptop at a workbench between a corkboard and a harbour window.',
  computer: 'Two traces start moving on the laptop’s oscilloscope.',
  dog: 'The Shiba closes its eyes as Elsie pats its head. Little hearts float up.',
  cat: 'The Siamese cat closes its eyes and smiles over a treat. Little music notes float up.',
  solder: 'Elsie leans over the board to solder a connection.',
  plant: 'Elsie gets up to water the little seedling.'
};
// Mouse previews last only while hovering. Taps and keyboard activation persist.
let selected='base', night=false, hovered=null;
let leaveTimer;
function showDesk(){
  const action=hovered?.dataset.pick;
  const current=action || selected;
  studio.dataset.pose=current;
  const frame=current==='computer'?'base':current;
  for(const img of frames) img.classList.toggle('show',img.dataset.frame===frame);
  fillWindow(current,night);
  studio.classList.toggle('night',night);
  controls.forEach(button=>{
    const action=button.dataset.pick;
    button.setAttribute('aria-pressed',String(action==='time'?night:current===action));
  });
  lamp.setAttribute('aria-label',night?'Turn off the lamp and show daylight':'Turn on the lamp and show the starry sky');
  reset.hidden=selected==='base' || !!hovered;
  document.getElementById('announce').textContent=descriptions[current]+(night?' A starry night over Victoria Harbour.':' A sunny day over Victoria Harbour.');
}
function clearPreview(){
  clearTimeout(leaveTimer);
  hovered=null;
}
function choose(action){
  clearPreview();
  if(action==='time') night=!night;
  else selected=selected===action?'base':action;
  showDesk();
}
for(const button of controls){
  const action=button.dataset.pick;
  button.addEventListener('click',e=>{
    if(e.detail && hovered===button && action!=='time') return;
    choose(action);
  });
  if(action==='time' || action==='base') continue;
  button.addEventListener('pointerenter',e=>{
    if(e.pointerType!=='mouse') return;
    clearPreview();
    hovered=button;
    selected='base';
    showDesk();
  });
  function leave(e){
    if(e.pointerType!=='mouse') return;
    if(hovered!==button) return;
    clearTimeout(leaveTimer);
    leaveTimer=setTimeout(()=>{hovered=null;showDesk()},55);
  }
  button.addEventListener('pointerleave',leave);
  button.addEventListener('pointercancel',leave);
}
window.addEventListener('blur',()=>{clearPreview();showDesk()});
reset.addEventListener('click',()=>{
  const focusReturn=reset.matches(':focus-visible');
  choose('base');
  if(focusReturn) studio.querySelector('.laptop').focus({preventScroll:true});
});
studio.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&(hovered||selected!=='base')){e.preventDefault();reset.click()}
});
showDesk();

})();
