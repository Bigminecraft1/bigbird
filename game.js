const W=400,H=600,GROUND=80,PIPE_W=66,CAP_H=26;
const MAXFALL=5.2;let GRAV=.26,JUMP=-5.8;
const cv=document.getElementById('c'),ctx=cv.getContext('2d'),hud=document.getElementById('hud'),msg=document.getElementById('msg');
const dpr=Math.min(window.devicePixelRatio||1,3);
cv.width=W*dpr;cv.height=H*dpr;
const MODES={
  easy:{name:'קל',gap:178,min:152,speed:1.5,gf:.79,ramp:.02,space:137,grav:.18,jump:-4.95,mf:3.8},
  normal:{name:'רגיל',gap:160,min:128,speed:1.75,gf:.8,ramp:.03,space:119,grav:.2,jump:-5.1,mf:4.2},
  hard:{name:'קשה',gap:130,min:104,speed:2.7,ramp:.04,space:82,grav:.31,jump:-6.1}
};
let mode='normal',bests={easy:0,normal:0,hard:0};
try{const m=localStorage.getItem('flappyMode');if(MODES[m])mode=m;for(const k in bests)bests[k]=+localStorage.getItem('flappyBest_'+k)||0}catch(e){}
// איפוס חד-פעמי של כל השיאים (פעם אחת לכל שחקן, בגרסה הזו)
try{if(localStorage.getItem('flappyRecReset')!=='1'){for(const k in bests){bests[k]=0;localStorage.removeItem('flappyBest_'+k)}localStorage.removeItem('flappyRuns');localStorage.setItem('flappyRecReset','1')}}catch(e){}
const M=()=>MODES[mode];
const SKINS=[
  {id:'orange',name:'כתום',need:0},
  {id:'blue',name:'כחול',need:5,c:'#4aa3ff',d:'#2a6fd0'},
  {id:'pink',name:'ורוד',need:10,c:'#ff7eb6',d:'#d94c8a'},
  {id:'green',name:'ירוק',need:15,c:'#5ed68a',d:'#2f9e5a'},
  {id:'purple',name:'סגול',need:20,c:'#a67bff',d:'#6d45d1'},
  {id:'gold',name:'זהב',need:30,c:'#ffd23f',d:'#e0a210',acc:'spark'},
  {id:'king',name:'מלך',need:50,c:'#3b4a8c',d:'#232e63',acc:'crown'}
];
const topScore=()=>Math.max(...Object.values(bests));
let skinId='orange';
try{const s=localStorage.getItem('flappySkin'),k=SKINS.find(x=>x.id===s);if(k&&k.need<=topScore())skinId=s}catch(e){}
function applySkinPal(){const s=SKINS.find(k=>k.id===skinId);if(s&&s.c){pal['--bird']=s.c;pal['--bird-dk']=s.d}}
function accDraw(x,a,tt){
  const tri=(c,p)=>{x.fillStyle=c;x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fill()};
  const dot=(c,cx,cy,r)=>{x.fillStyle=c;x.beginPath();x.arc(cx,cy,r,0,7);x.fill()};
  const rect=(c,a1,b1,w,h)=>{x.fillStyle=c;x.fillRect(a1,b1,w,h)};
  const orb=(c,n,rx,ry,r)=>{for(let i=0;i<n;i++){const k=tt/12+i*6.283/n;dot(c,Math.cos(k)*rx,Math.sin(k)*ry,r)}};
  const orbT=(ch,c,n,rx,ry,sz)=>{x.font='bold '+sz+'px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=c;for(let i=0;i<n;i++){const k=tt/12+i*6.283/n;x.fillText(ch,Math.cos(k)*rx,Math.sin(k)*ry)}};
  if(a==='crown')tri('#ffd23f',[-8,-12,-8,-23,-3,-17,0,-25,3,-17,8,-23,8,-12]);
  else if(a==='spark')orb('rgba(255,255,255,.9)',3,27,21,2.5);
  else if(a==='halo'){x.strokeStyle='#ffe66d';x.lineWidth=3;x.beginPath();x.ellipse(0,-20,10,3.5,0,0,7);x.stroke()}
  else if(a==='tophat'){rect('#1d1d1f',-11,-14,22,3);rect('#1d1d1f',-7,-27,14,13);rect('#c1121f',-7,-17,14,3)}
  else if(a==='cap'){x.fillStyle='#e63946';x.beginPath();x.arc(0,-12,10,Math.PI,0);x.fill();rect('#fff',-11,-13,22,3);dot('#fff',0,-23,3.5)}
  else if(a==='shades'){rect('#111',2,-9,13,7);rect('rgba(255,255,255,.7)',4,-8,3,1.5)}
  else if(a==='bow'){tri('#ff4d8d',[0,-14,-9,-21,-9,-9]);tri('#ff4d8d',[0,-14,9,-21,9,-9]);dot('#ffb3d1',0,-14,2.5)}
  else if(a==='horns'){tri('#9d0208',[-9,-12,-6,-24,-2,-13]);tri('#9d0208',[2,-13,6,-24,9,-12])}
  else if(a==='flower'){for(let i=0;i<5;i++){const k=i*1.2566;dot('#ff9ecb',-2+Math.cos(k)*4,-19+Math.sin(k)*4,3)}dot('#ffd23f',-2,-19,2.5)}
  else if(a==='wizard'){tri('#5a189a',[-11,-12,0,-28,11,-12]);rect('#3c096c',-13,-14,26,3);dot('#ffd23f',0,-20,2)}
  else if(a==='bandana'){rect('#d90429',-12,-12,24,5);tri('#d90429',[-12,-10,-21,-15,-19,-6]);dot('#fff',-4,-9.5,1);dot('#fff',3,-9.5,1)}
  else if(a==='antenna'){x.strokeStyle='#555';x.lineWidth=2;x.beginPath();x.moveTo(0,-14);x.lineTo(0,-24);x.stroke();dot(Math.floor(tt/10)%2?'#ff0054':'#ffd166',0,-25,3)}
  else if(a==='leaf'){x.fillStyle='#38b000';x.beginPath();x.ellipse(-3,-19,3.5,7,-.5,0,7);x.fill();x.beginPath();x.ellipse(3,-18,3,6,.7,0,7);x.fill()}
  else if(a==='medal'){tri('#e63946',[-7,-2,-2,-2,-4,5]);tri('#e63946',[1,-2,6,-2,3,5]);dot('#ffd23f',-2,7,5);dot('#fff3b0',-2,7,2.5)}
  else if(a==='target'){dot('#fff',2,6,5.5);dot('#e63946',2,6,4);dot('#fff',2,6,2.5);dot('#e63946',2,6,1.2)}
  else if(a==='pickaxe'){x.strokeStyle='#8b5a2b';x.lineWidth=2.5;x.beginPath();x.moveTo(0,-12);x.lineTo(0,-27);x.stroke();rect('#cfcfcf',-9,-30,18,4);rect('#9a9a9a',-9,-28,3,4);rect('#9a9a9a',6,-28,3,4)}
  else if(a==='redstone')orb('#ff2b2b',4,27,21,2.6);
  else if(a==='gem'){tri('#17c964',[0,-27,-6,-20,0,-13,6,-20]);tri('#8dffc0',[0,-27,-6,-20,0,-20])}
  else if(a==='pixels'){rect('#8b5a2b',-4,1,4,4);rect('#5fbf6a',0,5,4,4);rect('#5fbf6a',-8,5,4,4);rect('#8b5a2b',4,0,3,3);rect('#3d7a2a',-10,-4,3,3)}
  else if(a==='blocks'){for(let i=0;i<3;i++){const k=tt/12+i*2.094;rect('#ffd23f',Math.cos(k)*27-2.5,Math.sin(k)*21-2.5,5,5)}}
  else if(a==='hoodie'){x.save();x.beginPath();x.ellipse(0,0,17,14,0,0,7);x.clip();rect('#1e9bff',0,-15,18,30);x.restore();
    rect('#00b84a',0,-15,8,17);rect('#1e9bff',8,-15,8,17);rect('#ffd400',2,-13,12,13);
    rect('#111',4,-11,2,4);rect('#111',10,-11,2,4);rect('#111',4,-4,1.5,1.5);rect('#111',10.5,-4,1.5,1.5);rect('#111',5.5,-3,5,1.5);
    rect('#111',1,5,1.5,6);rect('#111',8,5,1.5,6);rect('#fff',1,10,1.5,2);rect('#fff',8,10,1.5,2)}
  else if(a==='hearts')orbT('♥','#ff4d8d',3,27,21,10);
  else if(a==='snow')orb('#bdeaff',4,28,22,2.2);
  else if(a==='stars')orbT('★','#ffd23f',3,27,21,11);
  else if(a==='bolt')tri('#ffd60a',[2,-27,-4,-19,0,-19,-3,-12,5,-21,1,-21]);
  else if(a==='flame'){for(let i=0;i<3;i++){const h=9+Math.sin(tt/3+i*2)*3,cx=-6+i*6;tri(i%2?'#ffb700':'#ff4800',[cx-3.5,-12,cx,-12-h,cx+3.5,-12])}}
}
function drawAcc(){
  const s=SKINS.find(k=>k.id===skinId);if(!s||!s.acc)return;
  ctx.save();ctx.translate(bird.x,bird.y);ctx.rotate(bird.rot);accDraw(ctx,s.acc,t);ctx.restore();
}
function drawSkin(cv,s){
  const x=cv.getContext('2d'),c=s.c||pal['--bird'],d=s.d||pal['--bird-dk'];
  x.clearRect(0,0,64,64);x.save();x.translate(30,38);x.scale(1.3,1.3);
  x.fillStyle=c;x.beginPath();x.ellipse(0,0,17,14,0,0,7);x.fill();
  x.fillStyle='#fff';x.beginPath();x.arc(8,-5,6.5,0,7);x.fill();
  x.fillStyle='#16323a';x.beginPath();x.arc(10,-5,3,0,7);x.fill();
  x.fillStyle='#ffd23f';x.beginPath();x.moveTo(15,-1);x.lineTo(26,3);x.lineTo(15,8);x.fill();
  x.fillStyle=d;x.beginPath();x.ellipse(-9,2,11,5.5,.4,0,7);x.fill();
  if(s.acc)accDraw(x,s.acc,10);
  x.restore();
}
function openSkins(){
  const top=topScore();
  const o=document.createElement('div');o.id='gal';o.onpointerdown=e=>e.stopPropagation();
  o.innerHTML=`<div class='card gp'><h1>הסקינים שלי</h1><p>השיא הגבוה ביותר שלכם: ${top}</p><div class='grid'>${SKINS.map(s=>{const ok=s.need<=top;return `<button class='sk ${s.id===skinId?'on':''}' ${ok?'':'disabled'}><canvas width='64' height='64' style='${ok?'':'filter:grayscale(1) brightness(.55)'}'></canvas><span>${s.name}</span><small>${ok?(s.id===skinId?'נבחר':'פתוח'):'🔒 '+s.need+' נקודות'}</small></button>`}).join('')}</div><button class='close' onclick='closeSkins()'>סגירה</button></div>`;
  document.getElementById('stage').appendChild(o);
  o.querySelectorAll('.sk').forEach((b,i)=>{drawSkin(b.querySelector('canvas'),SKINS[i]);b.onclick=()=>{if(SKINS[i].need>top)return;skinId=SKINS[i].id;try{localStorage.setItem('flappySkin',skinId)}catch(e){}readPal();o.remove();openSkins()}});
}
function closeSkins(){const o=document.getElementById('gal');if(o){o.remove();showReady()}}
function applyMode(){GRAV=M().grav;JUMP=M().jump}
applyMode();
function setMode(m){mode=m;try{localStorage.setItem('flappyMode',m)}catch(e){}applyMode();showReady()}
function showReady(){
  const btn=k=>`<button class="${k===mode?'on':''}" onpointerdown="event.stopPropagation()" onclick="setMode('${k}')">${MODES[k].name}</button>`;
  msg.innerHTML=`<div class="card">
    <div class="menu-logo">🐦</div>
    <div class="menu-kicker">BIGMINECRAFT • ARCADE</div>
    <h1>ציפור מפרפרת</h1>
    <p>אתגרו את עצמכם, אספו מטבעות והתחמקו מהצינורות!</p>
    <button class="menu-play" onpointerdown="event.stopPropagation()" onclick="flap()">▶ מתחילים לשחק</button>
    <div class="menu-stats">
      <div class="menu-stat"><b>${bests[mode]}</b><small>השיא שלכם · ${M().name}</small></div>
      <div class="menu-stat"><b>🪙 ${wallet}</b><small>יתרת מטבעות</small></div>
    </div>
    <p><b>בחרו רמת קושי</b></p><div class="modes">${btn('easy')}${btn('normal')}${btn('hard')}</div>
    <div class="modes menu-actions">
      <button onpointerdown="event.stopPropagation()" onclick="openSkins()">🎨 חנות</button>
      <button onpointerdown="event.stopPropagation()" onclick="openBoard()">🏆 שיאים</button>
      <button onpointerdown="event.stopPropagation()" onclick="openAch()">🎖️ הישגים</button>
      <button onpointerdown="event.stopPropagation()" onclick="openPow()">⚡ כוחות</button>
      <button onpointerdown="event.stopPropagation()" onclick="openMiss()">📅 משימות</button>
      <button onpointerdown="event.stopPropagation()" onclick="openSet()">⚙️ הגדרות</button>
    </div>
    <p class="credit">הקישו על המסך או לחצו על רווח כדי לקפוץ</p>
    <p class="credit">נוצר באהבה על ידי bigminecraft</p>
  </div>`;
}
let pal={};
function readPal(){const s=getComputedStyle(document.documentElement);
  ['--sky-top','--sky-bot','--cloud','--hill1','--hill2','--pipe','--pipe-hi','--pipe-dk','--ground','--ground-dk','--grass','--bird','--bird-dk']
  .forEach(k=>pal[k]=s.getPropertyValue(k).trim());applyTheme();applySkinPal();}
readPal();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',readPal);

// --- sound ---
let ac=null;
function beep(f1,f2,dur,type='square',vol=.08){if(!cfg.sfx)return;vol*=cfg.vol;
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();
    const o=ac.createOscillator(),g=ac.createGain();o.type=type;
    o.frequency.setValueAtTime(f1,ac.currentTime);o.frequency.exponentialRampToValueAtTime(f2,ac.currentTime+dur);
    g.gain.setValueAtTime(vol,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+dur);
    o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+dur);}catch(e){}
}

// ===== sound engine: richer, more satisfying effects =====
let sfxBus=null;
function getAC(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac}catch(e){return null}}
function sfxOut(){const a=getAC();if(!a)return null;if(!sfxBus){sfxBus=a.createDynamicsCompressor();sfxBus.threshold.value=-20;sfxBus.knee.value=20;sfxBus.ratio.value=8;sfxBus.connect(a.destination)}return sfxBus}
function tone(f,d,o){o=o||{};if(!cfg.sfx)return;const a=getAC(),out=sfxOut();if(!a||!out)return;
  try{const st=a.currentTime+(o.at||0),v=(o.v==null?.1:o.v)*cfg.vol,os=a.createOscillator(),g=a.createGain();
    os.type=o.type||'sine';os.frequency.setValueAtTime(f,st);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,st+d);
    g.gain.setValueAtTime(.0001,st);g.gain.linearRampToValueAtTime(Math.max(v,.0002),st+(o.a||.006));g.gain.exponentialRampToValueAtTime(.0001,st+d);
    os.connect(g).connect(out);os.start(st);os.stop(st+d+.03)}catch(e){}}
function noise(d,o){o=o||{};if(!cfg.sfx)return;const a=getAC(),out=sfxOut();if(!a||!out)return;
  try{const st=a.currentTime+(o.at||0),v=(o.v==null?.1:o.v)*cfg.vol,n=Math.max(1,Math.floor(a.sampleRate*d)),buf=a.createBuffer(1,n,a.sampleRate),dt=buf.getChannelData(0);
    for(let i=0;i<n;i++)dt[i]=Math.random()*2-1;
    const src=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();src.buffer=buf;
    fl.type=o.ft||'lowpass';fl.frequency.setValueAtTime(o.f||1200,st);if(o.to)fl.frequency.exponentialRampToValueAtTime(o.to,st+d);fl.Q.value=o.q||1;
    g.gain.setValueAtTime(.0001,st);g.gain.linearRampToValueAtTime(Math.max(v,.0002),st+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0001,st+d);
    src.connect(fl).connect(g).connect(out);src.start(st);src.stop(st+d+.02)}catch(e){}}
function seq(ns,step,o){o=o||{};ns.forEach((m,i)=>tone(440*Math.pow(2,(m-69)/12),o.d||.18,Object.assign({},o,{at:(o.at||0)+i*step})))}
const SFX={
  flap(){noise(.1,{ft:'bandpass',f:500,to:1800,q:.9,v:.05,a:.02});tone(360,.1,{to:640,v:.05})},
  score(){tone(784,.14,{type:'triangle',v:.09});tone(1175,.22,{type:'triangle',v:.09,at:.07});tone(1568,.18,{v:.03,at:.07})},
  coin(v){v=v||1;
    if(v>=100){seq([84,88,91,96,100,103,108],.045,{type:'triangle',v:.07,d:.3});tone(2093,.6,{v:.04,at:.3});return}
    if(v>=20){seq([76,83,88,95],.05,{type:'triangle',v:.08,d:.22});tone(3136,.3,{v:.03,at:.2});return}
    if(v>=10){seq([76,83,88],.055,{type:'triangle',v:.08,d:.2});return}
    if(v>=5){seq([83,90],.06,{type:'triangle',v:.08,d:.2});return}
    tone(1319,.1,{type:'square',v:.04});tone(1760,.3,{type:'square',v:.04,at:.07});tone(1760,.35,{v:.05,at:.07})},
  perfect(){const k=Math.min(combo||1,8);seq([76+k,80+k,83+k,88+k],.045,{type:'triangle',v:.07,d:.2,at:.1});noise(.15,{ft:'highpass',f:6000,v:.025,at:.1})},
  milestone(){seq([72,76,79,84,88,91,96],.07,{type:'triangle',v:.09,d:.3});seq([60,64,67,72],.07,{v:.07,d:.5});noise(.5,{ft:'highpass',f:5000,v:.03,at:.35})},
  item(k){if(k==='star')seq([72,76,79,84,88,91],.05,{type:'square',v:.04,d:.18});
    else if(k==='slow'){tone(900,.5,{to:200,v:.1});tone(450,.5,{to:100,type:'triangle',v:.06})}
    else{tone(300,.4,{to:900,type:'sawtooth',v:.04});tone(600,.4,{to:1800,type:'triangle',v:.06,at:.05});tone(2000,.3,{v:.03,at:.3})}},
  shield(){noise(.25,{ft:'bandpass',f:2500,to:400,q:2,v:.12});tone(180,.3,{to:60,type:'sawtooth',v:.1});tone(880,.7,{v:.06,at:.04});tone(1320,.6,{v:.04,at:.06});tone(1760,.5,{v:.03,at:.08})},
  over(){noise(.35,{ft:'lowpass',f:900,to:80,v:.22});tone(260,.5,{to:50,type:'sawtooth',v:.12});seq([67,64,60,55],.13,{type:'triangle',v:.09,d:.3,at:.15})},
  record(){seq([72,76,79,84,79,84,88,91,96],.09,{type:'triangle',v:.09,d:.35,at:.7});noise(.6,{ft:'highpass',f:5000,v:.03,at:1.2})},
  bossIn(){[0,.45,.9].forEach(a=>{tone(110,.35,{to:80,type:'sawtooth',v:.13,at:a});tone(165,.35,{to:120,type:'square',v:.05,at:a})});noise(1.3,{ft:'lowpass',f:200,v:.15})},
  bossShot(){tone(240,.2,{to:90,type:'sawtooth',v:.07});noise(.12,{ft:'lowpass',f:1500,to:300,v:.06})},
  pew(){tone(1100,.07,{to:500,type:'square',v:.018})},
  bossHit(){tone(320,.09,{to:140,type:'square',v:.06});noise(.07,{ft:'bandpass',f:1800,q:1.5,v:.05})},
  boom(){noise(.9,{ft:'lowpass',f:2500,to:60,v:.3});tone(150,.8,{to:30,type:'sawtooth',v:.2});tone(90,.9,{to:25,v:.25})},
  win(){seq([60,64,67,72,76,79,84],.08,{type:'triangle',v:.1,d:.4,at:.2});seq([72,76,79,84,88,91,96],.08,{type:'square',v:.03,d:.3,at:.2});noise(.8,{ft:'highpass',f:5500,v:.035,at:.7})},
  buy(){tone(1568,.12,{type:'square',v:.04});tone(2093,.12,{type:'square',v:.04,at:.07});tone(3136,.4,{v:.07,at:.14});noise(.08,{ft:'highpass',f:7000,v:.04,at:.14})},
  deny(){tone(200,.12,{type:'square',v:.07});tone(150,.2,{type:'square',v:.07,at:.1})},
  ach(){seq([79,84,88,91],.09,{type:'triangle',v:.09,d:.35});tone(1568,.6,{v:.05,at:.4})},
  click(){tone(900,.04,{type:'triangle',v:.035,to:600})}
};

let state,bird,pipes,score,frame,t,shake,parts,clouds,overAt=0,flash=0;
clouds=Array.from({length:5},(_,i)=>({x:i*90,y:50+Math.random()*180,s:.5+Math.random()*.7}));
const ITM={star:['⭐','כוכב! אי-פגיעוּת ל-5 שניות','#ffd23f'],slow:['❄️','האטה! הכל איטי ל-5 שניות','#8fe3ff'],mag:['🧲','מגנט על! אוסף מטבעות מרחוק','#ff7a7a']};
function grab(k){stats.items=(stats.items||0)+1;if(k==='star')starT=300;else if(k==='slow')slowT=300;else magT=420;toast(ITM[k][0]+' '+ITM[k][1]);SFX.item(k);burst(bird.x,bird.y,14,ITM[k][2]);check()}
function perfect(b){stats.perfect=(stats.perfect||0)+1;const g=b*(pw.x3?3:hasX2()?2:1);wallet+=g;stats.coins+=g;runCoins+=g;coinCollectFx(g);missCoin(g);SV('flappyCoins',wallet);upW();ft.push({x:bird.x,y:bird.y-28,l:55,s:'מושלם! +'+g+(combo>1?' 🔥×'+combo:''),c:'#ffd23f'});SFX.perfect();burst(bird.x,bird.y,8,'#ffd23f');check()}
function milestone(){const b=score/2;wallet+=b;stats.coins+=b;SV('flappyCoins',wallet);upW();toast('🎉 '+score+' נקודות! בונוס +'+b+' 🪙');for(let i=0;i<36;i++)parts.push({x:W/2,y:H/3,vx:(Math.random()-.5)*9,vy:(Math.random()-1)*7,l:50+Math.random()*30,c:'hsl('+Math.floor(Math.random()*360)+',90%,60%)'});SFX.milestone();check()}
function drawItems(){for(const it of items){const y=it.y+Math.sin(t/10+it.x/40)*5;ctx.save();ctx.globalAlpha=.35+.2*Math.sin(t/6);ctx.fillStyle=ITM[it.k][2];ctx.beginPath();ctx.arc(it.x,y,20,0,7);ctx.fill();ctx.restore();ctx.font='26px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(ITM[it.k][0],it.x,y+1)}}
function drawFx(){
  drawBar();
  if(starT>0&&(starT>60||Math.floor(t/5)%2)){ctx.save();ctx.strokeStyle='hsl('+(t*10)%360+',95%,60%)';ctx.lineWidth=4;ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(bird.x,bird.y,bird.r+8,0,7);ctx.stroke();ctx.restore()}
  const fx=[[starT,300,'⭐'],[slowT,300,'❄️'],[magT,420,'🧲']].filter(f=>f[0]>0);
  fx.forEach((f,i)=>{const y=64+i*26;ctx.font='18px sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(f[2],14,y);ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(40,y-4,70,8);ctx.fillStyle='#fff';ctx.fillRect(40,y-4,70*f[0]/f[1],8)});
  if(combo>=2&&state==='play'){ctx.font='bold 16px sans-serif';ctx.textAlign='right';ctx.fillStyle='#fff';ctx.strokeStyle='rgba(0,0,0,.4)';ctx.lineWidth=3;ctx.strokeText('🔥 רצף ×'+combo,W-14,H-GROUND-12);ctx.fillText('🔥 רצף ×'+combo,W-14,H-GROUND-12)}
  ft.forEach(f=>{ctx.globalAlpha=Math.min(1,f.l/20);ctx.font='bold 18px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=3;ctx.strokeText(f.s,f.x,f.y);ctx.fillStyle=f.c;ctx.fillText(f.s,f.x,f.y)});ctx.globalAlpha=1}
function gapSize(){return Math.max(M().min,M().gap-score*1.5)*(pw.wide?1.15:1)}
var boss=null,bossPend=false,bossN=0,nextBoss=50,bshots=[],pshots=[],pcd=0,freeSh=false,items=[],ft=[],starT=0,slowT=0,magT=0,combo=0;function reset(){boss=null;bossPend=false;bossN=0;nextBoss=50;bshots=[];pshots=[];pcd=0;freeSh=!!pw.start;items=[];ft=[];starT=slowT=magT=combo=0;inv=0;runCoins=0;paused=false;{const z=document.getElementById('pz');if(z)z.style.display='none'}bird={x:110,y:H/2-GROUND/2,v:0,r:14,rot:0};pipes=[];score=0;frame=0;t=0;shake=0;parts=[];flash=0;hud.textContent='0';state='ready';
  showReady();}
function burst(x,y,n,col){for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*4,vy:(Math.random()-.8)*4,l:30+Math.random()*20,c:col})}
function flap(){if(document.getElementById('gal'))return;if(paused){togglePause();return}
  if(state==='over'){if(performance.now()-overAt<600)return;reset();return}
  if(state==='ready'){state='play';msg.innerHTML='';document.getElementById('pz').style.display='block'}
  bird.v=JUMP;SFX.flap();burst(bird.x-8,bird.y+6,4,'#fff');
}
function gameOver(){setTimeout(onEnd,0);document.getElementById('pz').style.display='none';
  state='over';overAt=performance.now();shake=12;flash=1;SFX.over();
  burst(bird.x,bird.y,18,pal['--bird']);
  const prevTop=topScore();const nb=score>bests[mode]&&score>0;if(nb){bests[mode]=score;try{localStorage.setItem('flappyBest_'+mode,score)}catch(e){}}
  if(nb)SFX.record();const unl=SKINS.filter(s=>s.need>prevTop&&s.need<=topScore());const medal=score>=30?'🥇':score>=20?'🥈':score>=10?'🥉':'';
  msg.innerHTML=`<div class="card">${medal?`<div class="medal">${medal}</div>`:''}<h1>הפסדתם</h1><p>ניקוד: ${score}</p><p>שיא במצב ${M().name}: ${bests[mode]}${nb?' 🎉 שיא חדש!':''}</p>${unl.length?`<p>🎁 סקין חדש: ${unl.map(s=>s.name).join(', ')}</p>`:''}<div class="modes" style="margin:8px 0"><button onpointerdown="event.stopPropagation()" onclick="shareScore()">📤 שתפו</button></div><p>הקישו כדי לשחק שוב</p><p class="credit">קרדיט: bigminecraft</p></div>`;
}
function update(){
  t++;const sp=(M().speed+Math.min(score*M().ramp,1))*(pw.slow?.88:1)*(slowT>0?.6:1);
  clouds.forEach(c=>{c.x-=c.s*.3;if(c.x<-80)c.x=W+40});
  if(state==='ready'){bird.y=H/2-GROUND/2+Math.sin(t/14)*8;bird.rot=0;return}
  parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=(p.g==null?.15:p.g);p.l--});parts=parts.filter(p=>p.l>0);ft.forEach(f=>{f.y-=.6;f.l--});ft=ft.filter(f=>f.l>0);
  if(shake>0)shake*=.85;if(flash>0)flash-=.06;
  if(state==='over'){if(bird.y<H-GROUND-bird.r){bird.v=Math.min(bird.v+GRAV*1.6,9);bird.y+=bird.v;bird.rot=Math.min(bird.rot+.1,1.5)}return}
  frame++;if(starT>0)starT--;if(slowT>0)slowT--;if(magT>0)magT--;
  if(inv>0)inv--;trailTick();bird.v=Math.min(bird.v+GRAV,M().mf||MAXFALL);bird.y+=bird.v;
  bird.rot+=((Math.max(-.45,Math.min(1.1,bird.v*.13)))-bird.rot)*.2;
  if(frame%M().space===1&&!bossPend&&!boss){const g=gapSize();
    const mv=(mode==='hard'&&score>=8&&Math.random()<.6)||(mode==='normal'&&score>=25&&Math.random()<.4),amp=mv?(mode==='hard'?28:18):0,base=70+amp+Math.random()*(H-GROUND-g-140-2*amp);
    pipes.push({x:W+10,top:base,base,amp,ph:Math.random()*6.28,mv,gap:g,passed:false,coin:Math.random()<.8,cv:rollCoin()});
    if(Math.random()<.14)items.push({x:W+10+PIPE_W/2+M().space*sp/2,y:150+Math.random()*(H-GROUND-300),k:['star','slow','mag'][Math.floor(Math.random()*3)]})}
  for(const it of items){it.x-=sp;if(Math.hypot(bird.x-it.x,bird.y-it.y)<bird.r+16){it.dead=true;grab(it.k)}}
  items=items.filter(i=>!i.dead&&i.x>-30);
  for(const p of pipes){
    p.x-=sp;if(p.mv)p.top=p.base+Math.sin(frame/38+p.ph)*p.amp;
    if(p.coin&&Math.hypot(bird.x-(p.x+PIPE_W/2),bird.y-(p.top+p.gap/2))<bird.r+11+(magT>0?110:hasMagnet()?45:0)){p.coin=false;gotCoin(p.cv)}
    if(!p.passed&&p.x+PIPE_W<bird.x-bird.r){p.passed=true;score++;hud.textContent=score;hud.classList.add('pop');setTimeout(()=>hud.classList.remove('pop'),120);SFX.score();if(Math.abs(bird.y-(p.top+p.gap/2))<p.gap*.14){combo++;stats.bestCombo=Math.max(stats.bestCombo||0,combo);perfect(combo>=5?2:1)}else combo=0;if(score%10===0)milestone();if(score===nextBoss)bossPend=true}
    const inX=bird.x+bird.r-3>p.x&&bird.x-bird.r+3<p.x+PIPE_W;
    if(inX&&(bird.y-bird.r+3<p.top||bird.y+bird.r-3>p.top+p.gap)){if(starT>0||useShield())continue;gameOver();return}
  }
  pipes=pipes.filter(p=>p.x>-PIPE_W-10);
  if(bossTick())return;
  if(bird.y+bird.r>=H-GROUND){bird.y=H-GROUND-bird.r;if(starT>0||useShield()){bird.v=JUMP}else gameOver()}
  if(bird.y-bird.r<0){bird.y=bird.r;bird.v=0}
}

// ===== boss =====
function bossHP(){return 10+bossN*5}
function bossTick(){
  if(bossPend&&!boss&&!pipes.length){const h=bossHP();boss={x:W+90,y:(H-GROUND)/2,hp:h,max:h,ph:0,cd:80,hit:0,dead:0,in:true};bossPend=false;toast('⚠️ בוס מתקרב!');SFX.bossIn();shake=8}
  if(!boss)return false;
  const b=boss,sl=slowT>0?.6:1;
  if(b.dead){b.dead--;b.y+=2.5;b.x+=Math.sin(t)*2;if(t%3===0)burst(b.x+(Math.random()-.5)*60,b.y+(Math.random()-.5)*60,3,['#ff7a1a','#ffd23f','#fff'][t%3]);
    if(b.dead<=0)bossWin();return false}
  if(b.hit>0)b.hit--;
  if(b.in){b.x-=2;if(b.x<=W-75)b.in=false}else{b.ph+=.028*sl;b.y=(H-GROUND)/2+Math.sin(b.ph)*(150+Math.min(bossN,3)*10)}
  if(!b.in){b.cd-=sl;if(b.cd<=0){b.cd=Math.max(42,(mode==='easy'?96:mode==='hard'?66:80)-bossN*8);
    const sp=(mode==='easy'?2.6:mode==='hard'?3.8:3.2),base=Math.atan2(bird.y-b.y,bird.x-(b.x-30)),ang=bossN>0?[-.28,0,.28]:[0];
    ang.forEach(a=>bshots.push({x:b.x-34,y:b.y,vx:Math.cos(base+a)*sp,vy:Math.sin(base+a)*sp,r:9}));SFX.bossShot()}}
  pcd--;if(pcd<=0&&!b.in){pcd=20;SFX.pew();pshots.push({x:bird.x+18,y:bird.y,vx:7.5,r:5})}
  for(const s of pshots){s.x+=s.vx;if(!b.in&&Math.abs(s.x-b.x)<44&&Math.abs(s.y-b.y)<50){s.dead=true;b.hp--;b.hit=6;burst(s.x,s.y,5,'#ffd23f');SFX.bossHit();
    if(b.hp<=0){b.dead=70;bshots=[];pshots=[];burst(b.x,b.y,30,'#ff7a1a');shake=14;SFX.boom();break}}}
  pshots=pshots.filter(s=>!s.dead&&s.x<W+20);
  for(const s of bshots){s.x+=s.vx*sl;s.y+=s.vy*sl;
    if(Math.hypot(bird.x-s.x,bird.y-s.y)<bird.r+s.r-3){s.dead=true;if(starT>0||useShield())continue;gameOver();return true}}
  bshots=bshots.filter(s=>!s.dead&&s.x>-20&&s.x<W+20&&s.y>-20&&s.y<H);
  if(!b.dead&&Math.hypot(bird.x-b.x,bird.y-b.y)<bird.r+34){if(!(starT>0||useShield())){gameOver();return true}}
  return false
}
function bossWin(){
  const g=50+bossN*25;boss=null;bshots=[];pshots=[];bossN++;nextBoss+=50;wallet+=g;stats.coins+=g;stats.bosses=(stats.bosses||0)+1;SV('flappyCoins',wallet);SV('flappyStats',stats);upW();
  toast('🏆 ניצחתם את הבוס! +'+g+' 🪙');SFX.win();
  for(let i=0;i<40;i++)parts.push({x:W/2,y:H/3,vx:(Math.random()-.5)*10,vy:(Math.random()-1)*8,l:50+Math.random()*30,c:'hsl('+Math.floor(Math.random()*360)+',90%,60%)'});
  check()
}
function drawBoss(){
  for(const s of pshots){ctx.fillStyle='#fff';ctx.strokeStyle='#ffd23f';ctx.lineWidth=2;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,7);ctx.fill();ctx.stroke()}
  for(const s of bshots){ctx.save();ctx.globalAlpha=.4;ctx.fillStyle='#ff4d2a';ctx.beginPath();ctx.arc(s.x,s.y,s.r+6+Math.sin(t/3)*2,0,7);ctx.fill();ctx.restore();ctx.fillStyle='#ff7a1a';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,7);ctx.fill();ctx.fillStyle='#ffe066';ctx.beginPath();ctx.arc(s.x,s.y,s.r*.5,0,7);ctx.fill()}
  if(!boss)return;
  const b=boss,hue=(280+bossN*55)%360,col=b.hit>0?'#ffffff':'hsl('+hue+',55%,48%)',dk=b.hit>0?'#ffdede':'hsl('+hue+',55%,32%)';
  ctx.save();ctx.translate(b.x,b.y);if(b.dead)ctx.rotate(Math.sin(t/2)*.3);
  const fl=Math.sin(t/5)*.5;
  ctx.fillStyle=dk;[-1,1].forEach(k=>{ctx.save();ctx.translate(0,-6);ctx.rotate(k*(.5+fl*.4));ctx.beginPath();ctx.ellipse(0,-34,16,38,0,0,7);ctx.fill();ctx.restore()});
  ctx.fillStyle=dk;ctx.beginPath();ctx.moveTo(-26,-30);ctx.lineTo(-34,-58);ctx.lineTo(-12,-38);ctx.fill();ctx.beginPath();ctx.moveTo(26,-30);ctx.lineTo(34,-58);ctx.lineTo(12,-38);ctx.fill();
  ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.arc(3,5,40,0,7);ctx.fill();
  ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,0,40,0,7);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.2)';ctx.beginPath();ctx.ellipse(0,18,26,14,0,0,7);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-15,-8,9,0,7);ctx.arc(11,-8,9,0,7);ctx.fill();
  const dx=Math.max(-3,Math.min(3,(bird.x-b.x)/60)),dy=Math.max(-3,Math.min(3,(bird.y-b.y)/60));
  ctx.fillStyle=b.dead?'#999':'#d01515';ctx.beginPath();ctx.arc(-15+dx,-8+dy,4.5,0,7);ctx.arc(11+dx,-8+dy,4.5,0,7);ctx.fill();
  ctx.strokeStyle='#16323a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-26,-22);ctx.lineTo(-7,-14);ctx.moveTo(24,-22);ctx.lineTo(5,-14);ctx.stroke();
  ctx.fillStyle='#16323a';ctx.beginPath();ctx.moveTo(-18,14);ctx.lineTo(18,14);ctx.lineTo(12,28);ctx.lineTo(-12,28);ctx.fill();
  ctx.fillStyle='#fff';for(let i=-2;i<=1;i++){ctx.beginPath();ctx.moveTo(i*8+2,14);ctx.lineTo(i*8+10,14);ctx.lineTo(i*8+6,21);ctx.fill()}
  ctx.restore()
}
function drawBar(){
  if(state==='ready')return;
  const x=110,w=180,y=88,h=16;let f,lab,c1,c2;
  if(boss||bossPend){
    if(boss){f=Math.max(0,boss.hp/boss.max);lab='בוס '+Math.max(0,boss.hp)+'/'+boss.max}else{f=1;lab='הבוס מתקרב...'}
    c1='#ff4d4d';c2='#a81c1c'}
  else{const prev=nextBoss-50;f=Math.min(1,(score-prev)/50);lab=(score-prev)+'/50';c1='#ffd23f';c2='#e0a210'}
  ctx.save();ctx.globalAlpha=.95;
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.roundRect(x-3,y-3,w+6,h+6,10);ctx.fill();
  const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c1);g.addColorStop(1,c2);
  if(f>0){ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,y,Math.max(h,w*f),h,8);ctx.fill()}
  if(!boss&&!bossPend&&f>=.8&&Math.floor(t/8)%2){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x-3,y-3,w+6,h+6,10);ctx.stroke()}
  ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=3;ctx.strokeText(lab,x+w/2,y+h/2+1);ctx.fillStyle='#fff';ctx.fillText(lab,x+w/2,y+h/2+1);
  ctx.font='22px sans-serif';ctx.fillText('👹',x+w+22,y+h/2+1);
  ctx.restore()
}
function hills(off,base,amp,col,k){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,H);
  for(let x=0;x<=W;x+=10)ctx.lineTo(x,base-Math.sin((x+off)/k)*amp-Math.sin((x+off)/(k*.47))*amp*.4);
  ctx.lineTo(W,H);ctx.fill()}
function pipe(x,y,h,flip){
  const g=ctx.createLinearGradient(x,0,x+PIPE_W,0);
  g.addColorStop(0,pal['--pipe-dk']);g.addColorStop(.18,pal['--pipe-hi']);g.addColorStop(.42,pal['--pipe']);g.addColorStop(.8,pal['--pipe']);g.addColorStop(1,pal['--pipe-dk']);
  ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(x+7,y,PIPE_W,h);
  ctx.fillStyle=g;ctx.fillRect(x,y,PIPE_W,h);
  ctx.fillStyle='rgba(255,255,255,.22)';ctx.fillRect(x+8,y,5,h);
  ctx.fillStyle='rgba(0,0,0,.12)';ctx.fillRect(x+PIPE_W-15,y,6,h);
  ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=2;ctx.strokeRect(x,y,PIPE_W,h);
  const cy=flip?y+h-CAP_H:y;
  ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(x,flip?cy-7:cy+CAP_H,PIPE_W,7);
  ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.roundRect(x-2,cy+3,PIPE_W+10,CAP_H,6);ctx.fill();
  ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x-5,cy,PIPE_W+10,CAP_H,6);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.3)';ctx.fillRect(x+4,cy+4,5,CAP_H-8);
  ctx.strokeStyle='rgba(0,0,0,.4)';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x-5,cy,PIPE_W+10,CAP_H,6);ctx.stroke();
}
function drawPolish(){
  const v=ctx.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.78);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(8,20,40,.34)');ctx.fillStyle=v;ctx.fillRect(-20,-20,W+40,H+40);
  const l=ctx.createLinearGradient(0,0,0,H*.35);l.addColorStop(0,'rgba(255,255,255,.18)');l.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=l;ctx.fillRect(-20,-20,W+40,H*.35+20);
  const d=ctx.createLinearGradient(0,H-GROUND,0,H);d.addColorStop(0,'rgba(255,255,255,.14)');d.addColorStop(1,'rgba(0,0,0,.3)');ctx.fillStyle=d;ctx.fillRect(-20,H-GROUND,W+40,GROUND);
}
// ===== blocky voxel-style worlds =====
const isBlk=()=>themeId==='blocks'||themeId==='blocks2';
var bgT=0;
function hn(a,b){let h=(Math.imul(a|0,374761393)+Math.imul(b|0,668265263))>>>0;h=Math.imul(h^(h>>>13),1274126177)>>>0;return((h^(h>>>16))>>>0)/4294967296}
function mtn(off,col,seed,amp,base,cap){const i0=Math.floor(off/20);
  for(let i=-1;i<=W/20+1;i++){const c=i0+i,x=c*20-off;let h=base+amp*(.5+.5*Math.sin(c*.13+seed))+amp*.6*hn(c>>1,seed);h=Math.round(h/20)*20;
    ctx.fillStyle=col[0];ctx.fillRect(x,H-GROUND-h,20.5,h);ctx.fillStyle=col[1];ctx.fillRect(x,H-GROUND-h,20.5,20);
    if(cap&&h>=cap){ctx.fillStyle='#fff';ctx.fillRect(x,H-GROUND-h,20.5,20)}}}
function trees(off,pine){const i0=Math.floor(off/40),y=H-GROUND;
  for(let i=-2;i<=W/40+2;i++){const c=i0+i;if(hn(c,11)>.22)continue;const x=c*40-off+hn(c,5)*10,pn=pine===2?hn(c,2)<.5:pine;
    if(pn){ctx.fillStyle='#5a3a1e';ctx.fillRect(x+15,y-20,10,20);[['#1f5f3a',40,y-40],['#2a7a48',30,y-60],['#37995a',20,y-80]].forEach(([k,w,yy])=>{ctx.fillStyle=k;ctx.fillRect(x+20-w/2,yy,w,20)})}
    else{ctx.fillStyle='#7a5230';ctx.fillRect(x+15,y-30,10,30);ctx.fillStyle='#2f8f3f';ctx.fillRect(x,y-60,40,30);ctx.fillRect(x+10,y-80,20,20);ctx.fillStyle='#3fae50';ctx.fillRect(x+4,y-56,10,10);ctx.fillRect(x+24,y-70,8,8);ctx.fillStyle='#237033';ctx.fillRect(x+26,y-44,10,10)}}}
function house(off){const i0=Math.floor(off/200),y=H-GROUND;
  for(let i=-1;i<=W/200+1;i++){const c=i0+i;if(hn(c,21)>.5)continue;const x=c*200-off+hn(c,4)*80;
    ctx.fillStyle='#a67c4a';ctx.fillRect(x,y-50,70,50);ctx.fillStyle='#8c6236';for(let k=0;k<5;k++)ctx.fillRect(x,y-42+k*10,70,2);
    ctx.fillStyle='#7a2e2e';ctx.fillRect(x-8,y-62,86,12);ctx.fillRect(x+4,y-74,62,12);ctx.fillRect(x+16,y-86,38,12);
    ctx.fillStyle='#4a2e18';ctx.fillRect(x+10,y-30,18,30);ctx.fillStyle='#ffe066';ctx.fillRect(x+42,y-38,16,16);ctx.fillStyle='#4a2e18';ctx.fillRect(x+49,y-38,2,16);ctx.fillRect(x+42,y-31,16,2)}}
function sun(x,y,col,glow){ctx.fillStyle=glow;ctx.fillRect(x-40,y-40,80,80);ctx.fillStyle=col;ctx.fillRect(x-28,y-28,56,56)}
function bclouds(){ctx.fillStyle='rgba(255,255,255,.9)';clouds.forEach(c=>{const s=c.s*1.2;ctx.fillRect(c.x,c.y,80*s,18*s);ctx.fillRect(c.x+14*s,c.y-14*s,48*s,16*s)})}
function drawBlockBG(){const o=bgT;
  if(themeId==='blocks'){sun(320,90,'#fff3a0','rgba(255,240,150,.35)');bclouds();mtn(o*.25,['#8fcf8a','#a5e09f'],1,40,40,0);mtn(o*.6+90,['#5fae5a','#78c872'],4,30,20,0);trees(o*1.6,0)}
  else{
    for(let i=0;i<26;i++){if((Math.floor(t/20)+i)%4===0)continue;ctx.fillStyle='rgba(255,255,255,'+(.4+.5*hn(i,3))+')';ctx.fillRect((hn(i,1)*W)|0,(hn(i,2)*H*.4)|0,3,3)}
    sun(300,210,'#ffd36b','rgba(255,170,80,.35)');bclouds();
    mtn(o*.15,['#7a6aa8','#9a8cc8'],2,60,100,160);mtn(o*.35+50,['#473a7c','#5f5196'],5,50,60,0);mtn(o*.7+20,['#2e5c3e','#3f7a52'],8,25,20,0);
    house(o*1.3);trees(o*1.6,2);
    for(let i=0;i<14;i++){const x=((hn(i,7)*W+Math.sin(t/40+i)*20-o*.5)%W+W)%W,y=H-GROUND-30-hn(i,8)*180+Math.sin(t/25+i*2)*10;ctx.fillStyle=(Math.floor(t/12)+i)%3?'rgba(255,240,120,.9)':'rgba(255,240,120,.3)';ctx.fillRect(x|0,y|0,4,4)}}}
function drawBlockGround(){const y0=H-GROUND,o=bgT*2.4*(M().gf||1),i0=Math.floor(o/10),l2=themeId==='blocks2';
  for(let ci=-1;ci<=W/10+1;ci++){const c=i0+ci,x=c*10-o;
    for(let r=0;r<8;r++){const y=y0+r*10,n=hn(c,r+40);let col;
      if(r<2){col=n<.3?'#5aa832':n<.65?'#6cc13d':'#7bd44a'}
      else if(r<5){col=n<.3?'#7a4c24':n<.7?'#8b5a2b':'#9a6633'}
      else{col=n<.3?'#6e6e6e':n<.7?'#7d7d7d':'#8c8c8c';if(l2){const q=hn(c,r+200);if(q<.04)col='#2b2b2b';else if(q<.06)col='#f5d442';else if(q<.075)col='#5ce6e0';else if(q<.09)col='#d33a3a'}}
      ctx.fillStyle=col;ctx.fillRect(x,y,10.5,10.5)}
    if(l2&&hn(c,300)<.07){ctx.fillStyle='#3a9a2a';ctx.fillRect(x+4,y0-3,2,3);ctx.fillStyle=hn(c,301)<.5?'#ff5a6e':'#ffe14d';ctx.fillRect(x+3,y0-7,4,4)}}
  ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(0,y0,W,2)}
function draw(){
  ctx.setTransform(dpr,0,0,dpr,0,0);
  if(shake>.5)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,pal['--sky-top']);g.addColorStop(1,pal['--sky-bot']);
  ctx.fillStyle=g;ctx.fillRect(-20,-20,W+40,H+40);
  if(['day','sunset','beach','winter'].includes(themeId)){const sg=ctx.createRadialGradient(300,110,5,300,110,240);sg.addColorStop(0,'rgba(255,248,210,.6)');sg.addColorStop(1,'rgba(255,248,210,0)');ctx.fillStyle=sg;ctx.fillRect(0,0,W,H)}
  ctx.fillStyle=pal['--cloud'];
  if(!isBlk())clouds.forEach(c=>{ctx.beginPath();[[0,0,22],[22,-8,28],[50,0,22],[26,6,24]].forEach(([dx,dy,r])=>{ctx.moveTo(c.x+dx*c.s+r*c.s,c.y+dy*c.s);ctx.arc(c.x+dx*c.s,c.y+dy*c.s,r*c.s,0,7)});ctx.fill()});
  if(state!=='over')bgT=t;
  if(isBlk())drawBlockBG();else{hills(t*.25,H-GROUND-40,26,pal['--hill1'],70);
  hills(t*.6+90,H-GROUND-10,20,pal['--hill2'],45)}
  for(const p of pipes){pipe(p.x,-10,p.top+10,true);pipe(p.x,p.top+p.gap,H-GROUND-(p.top+p.gap),false);if(p.coin)drawCoin(p.x+PIPE_W/2,p.top+p.gap/2,p.cv)}
  drawItems();drawBoss();
  const gx=-((t*(state==='over'?0:2.4*(M().gf||1)))%28);
  ctx.fillStyle=pal['--ground'];ctx.fillRect(-20,H-GROUND,W+40,GROUND);
  ctx.fillStyle=pal['--grass'];ctx.fillRect(-20,H-GROUND,W+40,12);
  ctx.fillStyle=pal['--ground-dk'];ctx.fillRect(-20,H-GROUND+12,W+40,4);
  for(let x=gx;x<W+28;x+=28){ctx.beginPath();ctx.moveTo(x,H-GROUND+12);ctx.lineTo(x+14,H-GROUND+12);ctx.lineTo(x+4,H-GROUND+28);ctx.lineTo(x-10,H-GROUND+28);ctx.fill()}
  if(isBlk())drawBlockGround();
  parts.forEach(p=>{ctx.globalAlpha=Math.max(0,p.l/40);if(p.e){ctx.font='13px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.e,p.x,p.y)}else if(p.sq){ctx.fillStyle=p.c;ctx.fillRect(p.x-3,p.y-3,6,6)}else{ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,3,0,7);ctx.fill()}});ctx.globalAlpha=1;
  // bird
  ctx.save();ctx.translate(bird.x,bird.y);ctx.rotate(bird.rot);
  ctx.fillStyle='rgba(0,0,0,.15)';ctx.beginPath();ctx.ellipse(2,4,bird.r+3,bird.r,0,0,7);ctx.fill();
  const bg=ctx.createLinearGradient(0,-bird.r,0,bird.r);bg.addColorStop(0,pal['--bird']);bg.addColorStop(1,pal['--bird-dk']);
  ctx.fillStyle=bg;ctx.beginPath();ctx.ellipse(0,0,bird.r+3,bird.r,0,0,7);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.28)';ctx.lineWidth=1.5;ctx.stroke();
  ctx.fillStyle='rgba(255,246,214,.55)';ctx.beginPath();ctx.ellipse(1,5,10,6,0,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.4)';ctx.beginPath();ctx.ellipse(-3,-8,7,3,-.4,0,7);ctx.fill();ctx.fillStyle='rgba(255,110,130,.35)';ctx.beginPath();ctx.arc(4,3,3,0,7);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(8,-5,6.5,0,7);ctx.fill();
  ctx.fillStyle='#16323a';ctx.beginPath();ctx.arc(10,-5,3,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(11,-6,1.1,0,7);ctx.fill();
  ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.moveTo(15,-1);ctx.lineTo(26,3);ctx.lineTo(15,8);ctx.closePath();ctx.fill();
  const flapA=state==='over'?0.4:Math.sin(t/(state==='play'?2.2:5))*.9;
  ctx.fillStyle=pal['--bird-dk'];ctx.save();ctx.translate(-6,2);ctx.rotate(flapA);ctx.beginPath();ctx.ellipse(-3,0,11,5.5,0,0,7);ctx.fill();ctx.restore();
  ctx.restore();
  drawAcc();drawShield();drawPolish();drawFx();if(flash>0){ctx.fillStyle=`rgba(255,255,255,${flash*.7})`;ctx.fillRect(-20,-20,W+40,H+40)}
}
function loop(){if(!paused)update();draw();requestAnimationFrame(loop)}
function input(e){e.preventDefault();flap()}
document.getElementById('stage').addEventListener('pointerdown',input);
addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();flap()}});
// ===== coins, shop, achievements, settings, leaderboard, music =====
const LS=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let cfg=Object.assign({sfx:true,music:true,vol:.8,mvol:.5},LS('flappyCfg',{}));
let wallet=LS('flappyCoins',0),owned=LS('flappyOwned',[]),ach=LS('flappyAch',[]),runs=Object.assign({easy:[],normal:[],hard:[]},LS('flappyRuns',{})),stats=Object.assign({games:0,coins:0},LS('flappyStats',{}));
const wal=document.getElementById('wal'),upW=()=>wal.textContent='🪙 '+wallet;upW();
SKINS.push({id:'lava',name:'להבה',price:40,c:'#ff5b3a',d:'#b8260f'},{id:'ice',name:'קרח',price:60,c:'#8fe3ff',d:'#3aa8d6',acc:'spark'},{id:'ninja',name:'נינג׳ה',price:80,c:'#2b2b36',d:'#111118'},{id:'diamond',name:'יהלום',price:150,c:'#7df9ff',d:'#18b8d8',acc:'spark'},{id:'royal',name:'מלכותי',price:250,c:'#b5179e',d:'#6a0a5e',acc:'crown'});
// ---- סקינים חדשים ----
// 5 סקינים שמשיגים בדרכים שונות
SKINS.push(
{id:'trophy',name:'כורה אבן',c:'#9a9a9a',d:'#5c5c5c',acc:'pickaxe',how:'8 הישגים',prog:()=>Math.min(ach.length,8)+'/8',cond:()=>ach.length>=8},
{id:'sunbird',name:'רדסטון',c:'#c1121f',d:'#6a040f',acc:'redstone',how:'רצף 3 ימים',prog:()=>Math.min(stats.streak||0,3)+'/3',cond:()=>(stats.streak||0)>=3},
{id:'archer',name:'אמרלד',c:'#17c964',d:'#0b7a3b',acc:'gem',how:'20 מעברים מושלמים',prog:()=>Math.min(stats.perfect||0,20)+'/20',cond:()=>(stats.perfect||0)>=20},
{id:'veteran',name:'בלוק דשא',c:'#6aa84f',d:'#4a7a36',acc:'pixels',how:'40 משחקים',prog:()=>Math.min(stats.games||0,40)+'/40',cond:()=>(stats.games||0)>=40},
{id:'tycoon',name:'כורה זהב',c:'#e9b500',d:'#8a6500',acc:'blocks',how:'אספו 600 מטבעות',prog:()=>Math.min(stats.coins||0,600)+'/600',cond:()=>(stats.coins||0)>=600}
);
// 20 סקינים נוספים: 14 בקנייה במטבעות ו-6 לפי ניקוד
SKINS.push(
{id:'cherry',name:'דובדבן',price:30,c:'#e63946',d:'#a4161a',acc:'leaf'},
{id:'lemon',name:'לימון',price:35,c:'#f4e04d',d:'#c9a800',acc:'shades'},
{id:'candy',name:'סוכריה',price:45,c:'#ffb3de',d:'#8fa8ff',acc:'bow'},
{id:'grape',name:'ענב',price:50,c:'#7b2cbf',d:'#4a1580'},
{id:'storm',name:'סערה',price:55,c:'#6c7a89',d:'#3b4654',acc:'bolt'},
{id:'ocean',name:'אוקיינוס',price:60,c:'#0077b6',d:'#023e8a'},
{id:'flamingo',name:'פלמינגו',price:70,c:'#ff85a1',d:'#e0457b',acc:'flower'},
{id:'robot',name:'רובוט',price:90,c:'#b0bec5',d:'#607d8b',acc:'antenna'},
{id:'devil',name:'שדון',price:110,c:'#d00000',d:'#6a040f',acc:'horns'},
{id:'angel',name:'מלאך',price:130,c:'#ffffff',d:'#cbd5e1',acc:'halo'},
{id:'wizard',name:'קוסם',price:180,c:'#4361ee',d:'#1d2d8a',acc:'wizard'},
{id:'pirate',name:'פיראט',price:200,c:'#6b4423',d:'#3b2412',acc:'bandana'},
{id:'cyber',name:'סייבר',price:300,c:'#00f5d4',d:'#0b8f7c',acc:'shades'},
{id:'galaxy',name:'גלקסיה',price:500,c:'#3c096c',d:'#10002b',acc:'stars'},
{id:'sunset',name:'שקיעה',need:25,c:'#ff9e00',d:'#c9184a',acc:'spark'},
{id:'minty',name:'מנטה',need:35,c:'#80ffdb',d:'#38b2ac',acc:'leaf'},
{id:'shadow',name:'צל',need:40,c:'#1a1a2e',d:'#0a0a14',acc:'shades'},
{id:'phoenix',name:'עוף החול',need:60,c:'#ff6b00',d:'#d00000',acc:'flame'},
{id:'prism',name:'פריזמה',need:75,c:'#ff70a6',d:'#70d6ff',acc:'hearts'},
{id:'platinum',name:'פלטינה',need:100,c:'#f8f9fa',d:'#adb5bd',acc:'crown'}
);
SKINS.push({id:'smiley',name:'חיוכון',price:10000,c:'#00b84a',d:'#007a30',acc:'hoodie'});
// סקין אישי: נפתח ברכישה חד-פעמית, ואפשר לעצב את הצבעים שלו בכל עת.
const customSkin=Object.assign({c:'#39b9ff',d:'#1768bd',acc:'spark'},LS('flappyCustomSkin',{}));
const customSkinItem={id:'custom',name:'הסקין שלי',price:100000,c:customSkin.c,d:customSkin.d,acc:customSkin.acc};
SKINS.push(customSkinItem);
function syncCustomSkin(){customSkinItem.c=customSkin.c;customSkinItem.d=customSkin.d;customSkinItem.acc=customSkin.acc}
function buyCustomSkin(){if(owned.includes('custom')){openCustomEditor();return}if(wallet<100000){toast('צריך 100,000 מטבעות כדי ליצור סקין אישי');return}wallet-=100000;owned.push('custom');SV('flappyOwned',owned);SV('flappyCoins',wallet);upW();skinId='custom';localStorage.setItem('flappySkin','custom');readPal();toast('🎨 הסקין האישי נפתח! עכשיו אפשר לעצב אותו');openCustomEditor()}
function saveCustomSkin(){customSkin.c=document.getElementById('customMain').value;customSkin.d=document.getElementById('customDark').value;customSkin.acc=document.getElementById('customAcc').value;SV('flappyCustomSkin',customSkin);syncCustomSkin();readPal();toast('✨ הסקין האישי נשמר!')}
function openCustomEditor(){if(!owned.includes('custom')){buyCustomSkin();return}panel('🎨 מעצב הסקין האישי',`<p>בחרו צבעים ואביזר לציפור שלכם</p><div style='display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:right;margin:14px 0'><label>צבע גוף<br><input id='customMain' type='color' value='${customSkin.c}' style='width:100%;height:46px;border:0;background:transparent'></label><label>צבע כנף<br><input id='customDark' type='color' value='${customSkin.d}' style='width:100%;height:46px;border:0;background:transparent'></label></div><label>אביזר<br><select id='customAcc' style='width:100%;padding:10px;border-radius:12px;margin:6px 0 12px;font:inherit'><option value=''>ללא</option><option value='crown'>כתר</option><option value='spark'>ניצוצות</option><option value='halo'>הילה</option><option value='tophat'>כובע</option><option value='shades'>משקפי שמש</option><option value='bow'>פפיון</option><option value='wizard'>כובע קוסם</option><option value='bolt'>ברק</option><option value='stars'>כוכבים</option><option value='flame'>להבות</option></select></label><div class='modes'><button class='on' onclick='saveCustomSkin()'>💾 שמירת עיצוב</button><button onclick="skinId='custom';localStorage.setItem('flappySkin','custom');readPal();toast('הסקין האישי נבחר')">לבחור סקין</button></div>`);
 document.getElementById('customAcc').value=customSkin.acc||'';
}

function checkSkins(){const u=(stats.us=stats.us||[]),n=SKINS.filter(k=>k.cond&&k.cond()&&!u.includes(k.id));if(!n.length)return;n.forEach(k=>u.push(k.id));SV('flappyStats',stats);SFX.ach();toast('🎁 סקין חדש נפתח: '+n.map(k=>k.name).join(', '))}
function check(){check0();checkSkins()}
syncCustomSkin();
const isCr=false;
const have=s=>isCr?true:s.creator?false:s.cond?s.cond():s.price?owned.includes(s.id):s.need<=topScore();
try{const sv=localStorage.getItem('flappySkin'),k=SKINS.find(x=>x.id===sv);if(k&&have(k))skinId=sv;readPal()}catch(e){}
function toast(s){if(/^(אין מספיק|צריך|🔒)|המקסימום/.test(s))SFX.deny();const d=document.createElement('div');d.className='toast';d.textContent=s;document.getElementById('stage').appendChild(d);setTimeout(()=>d.remove(),3200)}
const COINCOL={1:['#ffd23f','#c98a00'],5:['#4cd964','#1f8a35'],10:['#4aa8ff','#1d5fb0'],15:['#b05cff','#6a24b8'],20:['#ff4d4d','#a81c1c'],100:['rainbow','#fff']};
function rollCoin(){const L=pw.luck,r=Math.random();if(r<(L?.0005:.0001))return 100;
 if(mode==='easy')return Math.random()<(L?.15:0)?5:1;
 if(mode==='normal')return Math.random()<(L?.3:.15)?10:5;
 const q=Math.random();return q<(L?.16:.08)?20:q<(L?.45:.3)?15:10}

function coinCollectFx(amount){
  const stage=document.getElementById('stage'),walletEl=document.getElementById('wal');
  if(!stage||!walletEl)return;
  const sr=stage.getBoundingClientRect(),cr=cv.getBoundingClientRect(),wr=walletEl.getBoundingClientRect();
  const sx=cr.left-sr.left+(bird.x/W)*cr.width, sy=cr.top-sr.top+(bird.y/H)*cr.height;
  const tx=wr.left-sr.left+wr.width*.52, ty=wr.top-sr.top+wr.height*.5;
  const coin=document.createElement('div');coin.className='coin-fly';coin.textContent='🪙';
  coin.style.left=sx+'px';coin.style.top=sy+'px';coin.style.transform='translate(-50%,-50%) scale(.5)';
  stage.appendChild(coin);
  const label=document.createElement('div');label.className='coin-fly-label';label.textContent='+'+amount;
  label.style.left=sx+'px';label.style.top=(sy-22)+'px';label.style.transform='translate(-50%,-50%)';
  stage.appendChild(label);
  if(coin.animate){
    coin.animate([
      {transform:'translate(-50%,-50%) scale(.35) rotate(-35deg)',opacity:0},
      {transform:'translate(-50%,-50%) scale(1.35) rotate(18deg)',opacity:1,offset:.22},
      {left:tx+'px',top:ty+'px',transform:'translate(-50%,-50%) scale(.55) rotate(420deg)',opacity:.15}
    ],{duration:620,easing:'cubic-bezier(.2,.75,.25,1)',fill:'forwards'}).onfinish=()=>coin.remove();
    label.animate([
      {transform:'translate(-50%,-50%) scale(.7)',opacity:0},
      {transform:'translate(-50%,-85%) scale(1.1)',opacity:1,offset:.25},
      {transform:'translate(-50%,-170%) scale(.8)',opacity:0}
    ],{duration:560,easing:'ease-out',fill:'forwards'}).onfinish=()=>label.remove();
  }else{coin.remove();label.remove()}
  walletEl.classList.remove('coin-bump');void walletEl.offsetWidth;walletEl.classList.add('coin-bump');
  setTimeout(()=>walletEl.classList.remove('coin-bump'),420);
}

function gotCoin(v){v=v||1;const g=v*(pw.x3?3:hasX2()?2:1);wallet+=g;stats.coins+=g;runCoins+=g;missCoin(g);SV('flappyCoins',wallet);upW();SFX.coin(v);burst(bird.x+20,bird.y,v>=10?12:5,v===100?'#ffffff':COINCOL[v][0]);if(v===100){shake=10;toast('🌈 מטבע 100! +'+g+' 🪙')}else if(v>=10)toast('+'+g+' 🪙');check()}
function drawCoin(x,y,v){v=v||1;const w=Math.max(.25,Math.abs(Math.cos(t/14))),c=COINCOL[v]||COINCOL[1],R=v>=100?16:v>=15?13:11;ctx.fillStyle=c[0]==='rainbow'?`hsl(${(t*8)%360},95%,60%)`:c[0];ctx.strokeStyle=c[1];ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,R*w,R,0,0,7);ctx.fill();ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y,R*w*.72,R*.72,0,0,7);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.ellipse(x-R*w*.3,y-R*.35,R*w*.16,R*.26,0,0,7);ctx.fill();ctx.strokeStyle=c[1];ctx.fillStyle=c[0]==='rainbow'?`hsl(${(t*8)%360},95%,60%)`:c[0];if(v>1&&w>.55){ctx.fillStyle='#fff';ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=2.5;ctx.font='bold '+(v>=100?11:10)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeText(v,x,y+1);ctx.fillText(v,x,y+1)}}
const ACH=[
 {id:'a1',n:'צעד ראשון',d:'עברו צינור אחד',f:()=>topScore()>=1},
 {id:'a2',n:'מתחילים להתחמם',d:'10 נקודות',f:()=>topScore()>=10},
 {id:'a3',n:'מקצוען',d:'25 נקודות',f:()=>topScore()>=25},
 {id:'a4',n:'אגדה',d:'50 נקודות',f:()=>topScore()>=50},
 {id:'a5',n:'אספן מטבעות',d:'אספו 50 מטבעות',f:()=>stats.coins>=50},
 {id:'a6',n:'עשירים',d:'אספו 200 מטבעות',f:()=>stats.coins>=200},
 {id:'a7',n:'לא מוותרים',d:'שחקו 20 משחקים',f:()=>stats.games>=20},
 {id:'a8',n:'אמיצים',d:'15 נקודות במצב קשה',f:()=>bests.hard>=15},
 {id:'a9',n:'קונים',d:'קנו סקין בחנות',f:()=>owned.length>0},
 {id:'a10',n:'צלף',d:'5 מעברים מושלמים ברצף',f:()=>(stats.bestCombo||0)>=5},
 {id:'a11',n:'אספן כוחות',d:'אספו 10 פריטים (⭐❄️🧲) במשחקים',f:()=>(stats.items||0)>=10},
 {id:'a12',n:'מיליונר',d:'אספו 1000 מטבעות',f:()=>stats.coins>=1000},
 {id:'a13',n:'על-אנושי',d:'75 נקודות',f:()=>topScore()>=75},
 {id:'a14',n:'צייד בוסים',d:'נצחו בוס',f:()=>(stats.bosses||0)>=1}
];
function check0(){const got=ACH.filter(a=>!ach.includes(a.id)&&a.f());if(!got.length)return;got.forEach(a=>ach.push(a.id));SFX.ach();wallet+=got.length*10;SV('flappyAch',ach);SV('flappyCoins',wallet);upW();toast('🎖️ הישג: '+got.map(a=>a.n).join(', ')+' (+'+got.length*10+' 🪙)')}
function onEnd(){stats.games++;missEnd();if(score>0){const r=runs[mode];r.push(score);r.sort((a,b)=>b-a);runs[mode]=r.slice(0,5);SV('flappyRuns',runs)}SV('flappyStats',stats);check()}
// panels
function panel(t,h){const o0=document.getElementById('gal');if(o0)o0.remove();const o=document.createElement('div');o.id='gal';o.onpointerdown=e=>e.stopPropagation();o.innerHTML=`<div class='card gp'><button class='close' onclick='closeSkins()'>✕ סגירה</button><h1>${t}</h1>${h}</div>`;document.getElementById('stage').appendChild(o)}
function openSkins(){
 panel('🎨 חנות וסקינים',`<p>🪙 ${wallet} מטבעות</p><div class='grid'>${SKINS.map((s,i)=>{const ok=have(s);return `<button class='sk ${s.id===skinId?'on':''}' onclick='pick(${i})'><canvas width='64' height='64' style='${ok||s.price?'':'filter:grayscale(1) brightness(.55)'}'></canvas><span>${s.name}</span><small>${ok?(s.id===skinId?'נבחר':'פתוח'):s.price?'🪙 '+s.price:s.how?'🔒 '+s.how+(s.prog?' ('+s.prog()+')':''):'🔒 '+s.need+' נקודות'}</small></button>`}).join('')}</div><p><b>🖼️ רקעים</b></p><div class='modes'>${THEMES.map(h=>`<button class='${h.id===themeId?'on':''}' onclick="setTheme('${h.id}')">${h.name}${h.price&&!owned.includes('bg_'+h.id)?' 🪙'+h.price:''}</button>`).join('')}</div>`);
 const shopExtra=document.createElement('div');shopExtra.style.cssText='margin:10px 0;padding:12px;border-radius:16px;background:linear-gradient(135deg,#fff0c2,#ffe0a0);color:#62420a';
 shopExtra.innerHTML=owned.includes('custom')?`<b>🎨 הסקין האישי שלכם מוכן לעיצוב</b><div class='modes'><button onclick='openCustomEditor()'>🖌️ עיצוב הסקין</button></div>`:`<b>✨ יוצרים סקין משלכם</b><p style='margin:5px 0;color:#78551a'>בחרו צבעים ואביזר ועצבו ציפור ייחודית משלכם.</p><button class='close' style='background:#9a5a00' onclick='buyCustomSkin()'>פתיחת מעצב · 100,000 🪙</button>`;
 document.querySelector('#gal .gp h1').after(shopExtra);
 document.querySelectorAll('#gal .sk canvas').forEach((c,i)=>drawSkin(c,SKINS[i]));
}
function pick(i){const s=SKINS[i];if(!have(s)){if(s.price&&wallet>=s.price){wallet-=s.price;owned.push(s.id);SV('flappyOwned',owned);SV('flappyCoins',wallet);upW();SFX.buy();check()}else{toast(s.price?'אין מספיק מטבעות':s.how?'🔒 '+s.how:'צריך '+s.need+' נקודות');return}}skinId=s.id;try{localStorage.setItem('flappySkin',skinId)}catch(e){}readPal();openSkins()}
function openAch(){panel('🎖️ הישגים',`<p>${ach.length}/${ACH.length}</p><div style='text-align:start'>${ACH.map(a=>`<p>${ach.includes(a.id)?'✅':'🔒'} <b>${a.n}</b><br><small>${a.d}</small></p>`).join('')}</div>`)}
function openBoard(m){m=m||mode;panel('🏆 השיאים שלי',`<div class='modes'>${Object.keys(MODES).map(k=>`<button class='${k===m?'on':''}' onclick="openBoard('${k}')">${MODES[k].name}</button>`).join('')}</div><p>שיא: <b>${bests[m]}</b></p><p>המשחקים הטובים שלי: ${runs[m].join(' · ')||'עדיין אין'}</p>`)}
// settings
function setCfg(k,v){cfg[k]=v;SV('flappyCfg',cfg);if(k==='music')cfg.music?startMusic():stopMusic();if(k==='mvol'&&mg)mg.gain.value=cfg.mvol*.6}
function tg(k){setCfg(k,!cfg[k]);openSet()}
function openSet(){
 const on=k=>`<button class='${cfg[k]?'on':''}' onclick="tg('${k}')">${cfg[k]?'פועל':'כבוי'}</button>`;
 panel('⚙️ הגדרות',`<p>אפקטים ${on('sfx')} מוזיקה ${on('music')}</p><p>עוצמת אפקטים<br><input type='range' min='0' max='1' step='.1' value='${cfg.vol}' oninput="setCfg('vol',+this.value)"></p><p>עוצמת מוזיקה<br><input type='range' min='0' max='1' step='.1' value='${cfg.mvol}' oninput="setCfg('mvol',+this.value)"></p><p><a href='https://youtube.com/@realbigminecraft?si=V5TRsf-3dpAcWcYH' target='_blank' rel='noopener' style='color:inherit;font-weight:700'>▶️ הערוץ שלי ביוטיוב</a></p><p><small>גרסה ${GAME_VERSION}</small></p><details style='margin-top:12px'><summary style='font-size:12px;opacity:.55;cursor:pointer'>מתקדם</summary><button onclick='resetAll(this)' style='margin-top:8px;font:inherit;font-size:13px;padding:6px 12px;border-radius:10px;border:1px solid var(--ink);background:transparent;color:var(--ink);opacity:.7'>איפוס התקדמות</button></details>`);
}
let rc=0;function resetAll(b){if(!rc){rc=1;b.textContent='לחצו שוב לאישור';return}['flappyCoins','flappyOwned','flappyStats','flappyPow','flappyTheme','flappyCustom','flappyAch','flappyRuns','flappySkin','flappyBest_easy','flappyBest_normal','flappyBest_hard'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});location.reload()}
// backgrounds
var THEMES=[{id:'day',name:'☀️ יום'},
{id:'sunset',name:'🌇 שקיעה',p:{'--sky-top':'#ff7e5f','--sky-bot':'#feb47b','--cloud':'#ffffff66','--hill1':'#c2566b','--hill2':'#8e3a59'}},
{id:'night',name:'🌙 לילה',p:{'--sky-top':'#0b1530','--sky-bot':'#2a3f7a','--cloud':'#ffffff18','--hill1':'#1d3358','--hill2':'#16284a'}},
{id:'winter',name:'❄️ חורף',p:{'--sky-top':'#a9c9e8','--sky-bot':'#f2f8ff','--hill1':'#dfeaf5','--hill2':'#c4d6e8','--ground':'#e9f1f8','--ground-dk':'#b9c9d8','--grass':'#ffffff'}},
{id:'beach',name:'🏖️ חוף',p:{'--sky-top':'#5cc8f2','--sky-bot':'#fff3c4','--hill1':'#9fe3d0','--hill2':'#6cc9b4','--ground':'#f4dc9a','--ground-dk':'#d1b36a','--grass':'#e9c97a'}},
{id:'space',name:'🚀 חלל',p:{'--sky-top':'#050818','--sky-bot':'#1a1040','--cloud':'#ffffff10','--hill1':'#2b1a5c','--hill2':'#1d1242','--ground':'#3a3350','--ground-dk':'#26203a','--grass':'#5b4b8a'}},
{id:'blocks',name:'⛏️ עולם קוביות',price:100,p:{'--sky-top':'#6fb7ff','--sky-bot':'#cfeaff'}},
{id:'blocks2',name:'🏰 עולם קוביות מושקע',price:1000,p:{'--sky-top':'#232a6e','--sky-bot':'#ff9f68','--pipe':'#8a8a8a','--pipe-hi':'#b9b9b9','--pipe-dk':'#575757'}}];
var themeId=LS('flappyTheme','day');
function applyTheme(){if(!THEMES)return;const h=THEMES.find(x=>x.id===themeId);if(h&&h.p)Object.assign(pal,h.p)}
function setTheme(id){const h=THEMES.find(x=>x.id===id);if(h&&h.price&&!owned.includes('bg_'+id)&&!isCr){if(wallet<h.price){toast('אין מספיק מטבעות');return}wallet-=h.price;owned.push('bg_'+id);SV('flappyOwned',owned);SV('flappyCoins',wallet);upW();SFX.buy()}themeId=id;SV('flappyTheme',id);readPal();openSkins()}
// power-ups shop
var inv=0;
const pw=Object.assign({shield:0,magnet:false,x2:false,trail:null,trails:[]},LS('flappyPow',{}));
const SHIELD_PRICE=100,SHIELD_MAX=10;
const hasMagnet=()=>isCr||pw.magnet,hasX2=()=>isCr||pw.x2;
const TRAILS=[{id:'fire',n:'🔥 אש',p:40},{id:'ice',n:'❄️ קרח',p:60},{id:'rainbow',n:'🌈 קשת',p:100}];
TRAILS.push({id:'smoke',n:'💨 עשן',p:50},{id:'hearts',n:'💖 לבבות',p:80},{id:'leaves',n:'🍃 עלים',p:90},{id:'stars',n:'⭐ כוכבים',p:120},{id:'notes',n:'🎵 תווים',p:150},{id:'electric',n:'⚡ חשמל',p:180},{id:'blocks',n:'⛏️ קוביות',p:200},{id:'galaxy',n:'🌌 גלקסיה',p:250});
const TX={
 hearts:()=>({e:'💗',vx:-1.1,vy:-.5,g:-.01,l:34}),
 stars:()=>({e:'⭐',vx:-1.3,vy:(Math.random()-.5)*1.2,g:0,l:30}),
 notes:()=>({e:Math.random()<.5?'🎵':'🎶',vx:-1.2,vy:-.4,g:-.01,l:36}),
 leaves:()=>({e:'🍃',vx:-1.1,vy:(Math.random()-.3)*.8,g:.03,l:40}),
 smoke:()=>{const v=Math.floor(150+Math.random()*80);return{c:'rgb('+v+','+v+','+v+')',vx:-.9,vy:-.3,g:-.02,l:34}},
 electric:()=>({c:Math.random()<.5?'#fff36b':'#7df9ff',vx:-1.5,vy:(Math.random()-.5)*3,g:0,l:20}),
 blocks:()=>({sq:1,c:['#5fbf6a','#8b5a2b','#a0a0a0','#3aa876'][Math.floor(Math.random()*4)],vx:-1.3,vy:Math.random()-.4,g:.05,l:30}),
 galaxy:()=>({c:'hsl('+(250+Math.random()*80)+',90%,'+(55+Math.random()*25)+'%)',vx:-1.4,vy:(Math.random()-.5)*1.6,g:0,l:32})
};
function useShield(){if(inv>0)return true;if(freeSh){freeSh=false;inv=100;shake=8;SFX.shield();toast('🛡️ המגן הציל אתכם!');return true}if(isCr||pw.shield>0){if(!isCr){pw.shield--;SV('flappyPow',pw)}inv=100;shake=8;SFX.shield();toast('🛡️ המגן הציל אתכם!');return true}return false}
function drawShield(){if(!(inv>0||isCr||pw.shield>0||freeSh)||state==='over')return;ctx.save();ctx.globalAlpha=inv>0?.35+.25*Math.sin(t):.28;ctx.strokeStyle='#7fd8ff';ctx.fillStyle='#bfeaff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(bird.x,bird.y,bird.r+11,0,7);ctx.fill();ctx.stroke();ctx.restore()}
function trailTick(){const k=pw.trail;if(!k||state!=='play')return;if(TX[k]){const o=TX[k]();o.x=bird.x-14;o.y=bird.y+(Math.random()-.5)*8;parts.push(o);return}const col=k==='rainbow'?`hsl(${(t*8)%360},90%,60%)`:k==='fire'?(Math.random()<.5?'#ff7a1a':'#ffd23f'):'#8fe3ff';parts.push({x:bird.x-14,y:bird.y+(Math.random()-.5)*8,vx:-1.2,vy:(Math.random()-.5)*.6,l:26,c:col})}
function upBtn(k,p){return (pw[k]||isCr)?`<button class='on'>✅ בבעלותכם</button>`:`<button onclick="buyPow('${k}',${p})">קנו ב-${p} 🪙</button>`}
function trailBtn(x){const own=isCr||pw.trails.includes(x.id);return `<button class='${pw.trail===x.id?'on':''}' onclick="trailAct('${x.id}',${x.p})">${x.n}${own?'':' 🪙'+x.p}</button>`}
function openPow(){
 const row=(n,d,b)=>`<div style='text-align:start;margin:12px 0'><b>${n}</b><br><small>${d}</small><div class='modes' style='justify-content:flex-start;margin:6px 0 0'>${b}</div></div>`;
 panel('⚡ כוחות',`<p>🪙 ${wallet} מטבעות</p>`+row('🛡️ מגן','מציל מהתנגשות אחת. יש לכם: '+(isCr?'∞':pw.shield+'/'+SHIELD_MAX),(!isCr&&pw.shield>=SHIELD_MAX?`<button class='on'>✅ מקסימום (${SHIELD_MAX}/${SHIELD_MAX})</button>`:`<button onclick="buyPow('shield',${SHIELD_PRICE})">קנו ב-${SHIELD_PRICE} 🪙</button>`))+row('🧲 מגנט מטבעות','אוסף מטבעות מרחוק',upBtn('magnet',350))+row('✨ מכפיל מטבעות','כל מטבע שווה שניים',upBtn('x2',500))+row('🍀 מזל','מטבעות נדירים מופיעים יותר, וגם סיכוי גבוה יותר למטבע 100',upBtn('luck',1000))+row('🪟 מרווח רחב','המעבר בין הצינורות רחב ב-15%',upBtn('wide',2000))+row('🐢 האטה','המשחק איטי ב-12%',upBtn('slow',3000))+row('🛡️ התחלה מוגנת','כל משחק מתחיל עם מגן חינם',upBtn('start',4000))+row('👑 מכפיל ×3','כל מטבע שווה פי שלושה (במקום ×2)',upBtn('x3',5000))+row('🌟 שובלים','אפקט מאחורי הציפור. לחיצה שנייה מכבה',TRAILS.map(trailBtn).join('')));
}
function buyPow(k,p){if(k==='shield'){p=SHIELD_PRICE;if(pw.shield>=SHIELD_MAX){toast('🛡️ יש לכם כבר '+SHIELD_MAX+' מגנים – זה המקסימום');return}}if(wallet<p){toast('אין מספיק מטבעות');return}wallet-=p;if(k==='shield')pw.shield++;else pw[k]=true;SV('flappyCoins',wallet);SV('flappyPow',pw);upW();SFX.buy();openPow()}
function trailAct(id,p){const own=isCr||pw.trails.includes(id);if(!own){if(wallet<p){toast('אין מספיק מטבעות');return}wallet-=p;pw.trails.push(id);SV('flappyCoins',wallet);upW();SFX.buy()}pw.trail=(pw.trail===id&&own)?null:id;SV('flappyPow',pw);openPow()}
// missions, daily reward, pause, share
var runCoins=0,paused=false;
const dk=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
const MISS=[
 {id:'m1',t:'עברו 10 צינורות במשחק אחד',g:10,r:15,k:'best'},
 {id:'m2',t:'עברו 25 צינורות במשחק אחד',g:25,r:40,k:'best'},
 {id:'m3',t:'אספו 5 מטבעות במשחק אחד',g:5,r:15,k:'run'},
 {id:'m4',t:'שחקו 3 משחקים',g:3,r:10,k:'games'},
 {id:'m5',t:'שחקו משחק במצב קשה',g:1,r:15,k:'hard'},
 {id:'m6',t:'אספו 15 מטבעות היום',g:15,r:20,k:'coins'}];
let dly=Object.assign({day:'',last:'',streak:0,ids:[],p:{},done:[]},LS('flappyDaily',{}));
function dayInit(){const today=dk(new Date());
 if(dly.day!==today){let h=0;for(const c of today)h=(h*31+c.charCodeAt(0))>>>0;dly.ids=[0,2,4].map(o=>MISS[(h+o)%MISS.length].id);dly.day=today;dly.p={};dly.done=[]}
 if(dly.last!==today){const y=dk(new Date(Date.now()-864e5));dly.streak=dly.last===y?dly.streak+1:1;dly.last=today;stats.streak=Math.max(stats.streak||0,dly.streak);SV('flappyStats',stats);const r=10+Math.min(dly.streak,7)*5;wallet+=r;SV('flappyCoins',wallet);upW();setTimeout(()=>toast('🎁 פרס יומי: +'+r+' 🪙 (רצף '+dly.streak+' ימים)'),600)}
 SV('flappyDaily',dly)}
function mp(k,v,add){dly.ids.forEach(id=>{const m=MISS.find(x=>x.id===id);if(!m||m.k!==k||dly.done.includes(id))return;dly.p[id]=add?(dly.p[id]||0)+v:Math.max(dly.p[id]||0,v);if(dly.p[id]>=m.g){dly.done.push(id);wallet+=m.r;SV('flappyCoins',wallet);upW();SFX.ach();toast('✅ משימה הושלמה! +'+m.r+' 🪙')}});SV('flappyDaily',dly)}
function missEnd(){dayInit();mp('best',score);mp('games',1,1);if(mode==='hard')mp('hard',1,1)}
function missCoin(g){mp('run',runCoins);mp('coins',g,1)}
function openMiss(){dayInit();panel('📅 משימות יומיות',`<p>רצף: ${dly.streak} ימים 🔥</p>`+dly.ids.map(id=>{const m=MISS.find(x=>x.id===id),d=dly.done.includes(id),p=Math.min(dly.p[id]||0,m.g);return `<div style='text-align:start;margin:10px 0'>${d?'✅':'⬜'} <b>${m.t}</b><br><small>${d?'הושלם':p+'/'+m.g} · פרס ${m.r} 🪙</small></div>`}).join('')+`<p><small>משימות חדשות מתחילות בכל יום</small></p>`)}
function togglePause(){if(state!=='play'&&!paused)return;paused=!paused;document.getElementById('pz').textContent=paused?'▶️':'⏸';msg.innerHTML=paused?'<div class="card"><h1>מושהה</h1><p>הקישו כדי להמשיך</p></div>':''}
function shareScore(){const tx='עברתי '+score+' צינורות במשחק ציפור מפרפרת! 🐦';try{if(navigator.share)navigator.share({text:tx});else{navigator.clipboard.writeText(tx);toast('📋 הועתק')}}catch(e){}}
addEventListener('keydown',e=>{if(e.code==='KeyP')togglePause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play'&&!paused)togglePause()});
dayInit();
// update check (for downloaded copies)
const GAME_VERSION=9,GAME_URL='';
function showUpd(){const d=document.createElement('div');d.className='toast';d.style.pointerEvents='auto';d.innerHTML=`🔄 יצאה גרסה חדשה! <a href='${GAME_URL}' target='_blank' rel='noopener' style='color:inherit'>לחצו כאן לעדכון</a>`;document.getElementById('stage').appendChild(d)}
async function chkUpd(b){b.textContent='בודקים...';try{const r=await fetch(GAME_URL,{cache:'no-store'});const m=(await r.text()).match(/GAME_VERSION=(\d+)/);if(m&&+m[1]>GAME_VERSION){b.textContent='⬆️ לחצו לעדכון';b.onclick=()=>window.open(GAME_URL,'_blank');return}if(m){b.textContent='✅ הגרסה עדכנית';return}}catch(e){}window.open(GAME_URL,'_blank');b.textContent='🔄 בדיקת עדכון'}
// background music (original synth loop)
let mg=null,mTimer=null,mStep=0,mNext=0;
const CH=[[261.63,329.63,392],[220,261.63,329.63],[174.61,220,261.63],[196,246.94,293.66]],PAT=[0,1,2,1,2,1,2,1];
function note(f,t0,d,type,v){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+.02);g.gain.exponentialRampToValueAtTime(.001,t0+d);o.connect(g).connect(mg);o.start(t0);o.stop(t0+d+.05)}
function startMusic(){if(!cfg.music||mTimer)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();if(!mg){mg=ac.createGain();mg.connect(ac.destination)}mg.gain.value=cfg.mvol*.6;mNext=ac.currentTime+.1;mTimer=setInterval(()=>{while(mNext<ac.currentTime+.6){const c=CH[(mStep>>3)%4],i=mStep%8;note(c[PAT[i]]*2,mNext,.35,'triangle',.07);if(i===0)note(c[0]/2,mNext,1.2,'sine',.12);mStep++;mNext+=.3}},200)}catch(e){}}
function stopMusic(){clearInterval(mTimer);mTimer=null}
addEventListener('pointerdown',startMusic);addEventListener('keydown',startMusic);
document.addEventListener('visibilitychange',()=>document.hidden?stopMusic():startMusic());
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('button'))SFX.click()});
reset();loop();
