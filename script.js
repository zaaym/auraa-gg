const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null,rnd=(a,b)=>a+Math.random()*(b-a);
const icons=()=>{try{lucide.createIcons()}catch(e){}};icons();
function toast(m){const t=$('toast');t.textContent=m;t.style.opacity=1;clearTimeout(t._h);t._h=setTimeout(()=>t.style.opacity=0,2600)}

/* 3D tilt */
document.querySelectorAll('[data-tilt]').forEach(el=>{let tx=0,ty=0,x=0,y=0,id=0;
  const step=()=>{x+=(tx-x)*.16;y+=(ty-y)*.16;const d=Math.abs(tx-x)+Math.abs(ty-y);el.style.transform=d<.002&&!tx&&!ty?'':`perspective(1100px) rotateY(${x*6}deg) rotateX(${-y*6}deg) translateZ(8px)`;id=d<.002?0:requestAnimationFrame(step)};
  el.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=el.getBoundingClientRect();tx=(e.clientX-r.left)/r.width-.5;ty=(e.clientY-r.top)/r.height-.5;if(!id)id=requestAnimationFrame(step)});
  el.addEventListener('pointerleave',()=>{tx=ty=0;if(!id)id=requestAnimationFrame(step)})});

/* Audio */
let ac,muted=false;
function beep(f,d=.08,type='sine',v=.08,f2){if(muted)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start();o.stop(t+d)}catch(e){}}
const sfx={hit:()=>{beep(880,.09,'sine',.1,1760);beep(1320,.14,'triangle',.04)},miss:()=>beep(150,.2,'sawtooth',.05,60),go:()=>beep(1000,.16,'square',.04,1900),spawn:()=>beep(500,.04,'sine',.02),done:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.22,'triangle',.07),i*100))};
function noise(d=.12,v=.25,f=1800){if(muted)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const n=Math.floor(ac.sampleRate*d),bf=ac.createBuffer(1,n,ac.sampleRate),a=bf.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();fl.type='lowpass';fl.frequency.value=f;g.gain.value=v;s.buffer=bf;s.connect(fl).connect(g).connect(ac.destination);s.start()}catch(e){}}
sfx.shot=()=>{noise(.18,.32,2600);beep(130,.14,'sine',.22,45)};
$('mute').onclick=()=>{muted=!muted;$('mute').innerHTML=`<i data-lucide="${muted?'volume-x':'volume-2'}" class="w-4 h-4"></i>`;icons()};

/* GPU */
let G={r:'Unknown GPU',v:'',k:'generic'};
(function(){try{const c=document.createElement('canvas'),g=c.getContext('webgl')||c.getContext('experimental-webgl'),e=g.getExtension('WEBGL_debug_renderer_info');G.r=e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER);G.v=e?g.getParameter(e.UNMASKED_VENDOR_WEBGL):g.getParameter(g.VENDOR)}catch(e){}
  const s=(G.r+' '+G.v).replace(/ANGLE \(|\)/g,'');G.r=s.length>70?s.slice(0,70)+'…':s;
  G.k=/nvidia|geforce|rtx|gtx/i.test(s)?'nvidia':/amd|radeon/i.test(s)?'amd':/apple/i.test(s)?'apple':/intel|uhd|iris/i.test(s)?'intel':'generic';
  const hi=/rtx\s?[2-5]0\d\d|rx\s?[6-9]\d00|apple m[2-9]/i.test(s),lo=G.k==='intel'||/gtx\s?(9|10[0-5])\d|mx\d/i.test(s);G.t=hi?'High-end':lo?'Entry / iGPU':'Mid-range';
  $('gpu').textContent=G.r;$('gv').textContent={nvidia:'NVIDIA',amd:'AMD',apple:'Apple',intel:'Intel',generic:'Generic'}[G.k];$('gt').textContent=G.t})();

/* Telemetry */
const RATES=[60,75,90,100,120,144,165,170,180,240,360],ch=$('chart'),cc=ch.getContext('2d');let dts=[],last=performance.now(),fr=0,HZ=0,lastHZ=0;
let DPR=1;function fit(c){const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);DPR=d;c.width=r.width*d;c.height=r.height*d;c.getContext('2d').setTransform(d,0,0,d,0,0);return r}
function drawChart(){const w=ch.clientWidth,h=ch.clientHeight;cc.clearRect(0,0,w,h);if(dts.length<3)return;const tgt=HZ?1000/HZ:16.7,max=Math.max(tgt*2.4,12);
  cc.strokeStyle='rgba(107,114,128,.7)';cc.setLineDash([4,4]);cc.beginPath();const ty=h-(tgt/max)*h;cc.moveTo(0,ty);cc.lineTo(w,ty);cc.stroke();cc.setLineDash([]);
  const path=new Path2D(),n=dts.length;dts.forEach((v,i)=>{const x=i/239*w+(w-n/239*w),y=h-clamp(v/max,0,1)*h;i?path.lineTo(x,y):path.moveTo(x,y)});
  cc.shadowColor='rgba(20,22,26,.35)';cc.shadowBlur=8;cc.strokeStyle='#14161a';cc.lineWidth=2;cc.lineJoin='round';cc.stroke(path);cc.shadowBlur=0}
function updTel(){if(dts.length<30)return;const s=[...dts].sort((a,b)=>a-b),med=s[s.length>>1],raw=1000/med;let best=RATES.reduce((a,b)=>Math.abs(b-raw)<Math.abs(a-raw)?b:a);HZ=Math.abs(best-raw)/best<.08?best:Math.round(raw);
  const m=avg(dts),sd=Math.sqrt(avg(dts.map(v=>(v-m)**2))),low=s.slice(-Math.max(2,Math.ceil(s.length*.01))),sc=clamp(100-sd*14,0,100);
  $('hz').textContent=HZ;$('fps').textContent=raw.toFixed(0);$('ft').textContent=m.toFixed(1)+'ms';$('jt').textContent='±'+sd.toFixed(2);$('lw').textContent=(1000/avg(low)).toFixed(0);$('stb').style.width=sc+'%';$('stp').textContent=sc.toFixed(0)+'%';
  if(HZ!==lastHZ){lastHZ=HZ;renderHW();buildBat()}}

/* Arena */
const cv=$('arena'),cx=cv.getContext('2d',{alpha:false,desynchronized:true});let W=0,H=0,BG=null;
function buildBG(){BG=document.createElement('canvas');BG.width=W*DPR;BG.height=H*DPR;const b=BG.getContext('2d');b.scale(DPR,DPR);const hz=H*.4,vx=W/2;
  let g=b.createLinearGradient(0,0,0,hz);g.addColorStop(0,'#c4c9d0');g.addColorStop(1,'#e9ebef');b.fillStyle=g;b.fillRect(0,0,W,hz);
  g=b.createLinearGradient(0,hz,0,H);g.addColorStop(0,'#d7dbe0');g.addColorStop(1,'#8d949e');b.fillStyle=g;b.fillRect(0,hz,W,H-hz);
  b.fillStyle='rgba(20,22,26,.07)';for(let i=0;i<9;i++)b.fillRect(W*i/9,0,2,hz);
  g=b.createLinearGradient(0,hz*.14,0,hz*.34);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');b.fillStyle=g;b.fillRect(W*.1,hz*.14,W*.8,hz*.2);
  b.strokeStyle='rgba(255,255,255,.5)';b.lineWidth=2;for(let i=-7;i<=7;i++){b.beginPath();b.moveTo(vx+i*26,hz);b.lineTo(vx+i*W/5,H);b.stroke()}
  b.strokeStyle='rgba(20,22,26,.14)';b.lineWidth=1;for(let i=1;i<10;i++){const p=i/10,y=hz+(H-hz)*p*p;b.beginPath();b.moveTo(0,y);b.lineTo(W,y);b.stroke()}
  b.fillStyle='rgba(20,22,26,.2)';b.fillRect(0,hz-3,W,3);
  g=b.createRadialGradient(vx,H*.5,H*.3,vx,H*.5,W*.65);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,22,26,.38)');b.fillStyle=g;b.fillRect(0,0,W,H)}
function rs(){const r=fit(cv);W=r.width;H=r.height;buildBG();fit(ch)}addEventListener('resize',rs);rs();
const S={mode:null,st:'idle',tg:null,n:0,hit:0,miss:0,rt:[],eff:[],mx:W/2,my:H*.5,path:0,sx:0,sy:0,rounds:0,rms:[],txt:'',allRef:[],allFlick:[],allEff:[],accH:0,accM:0},TOT=20,RND=5;
let parts=[],prev={x:W/2,y:H/2},XC='#14161a',cfg={};
const GUN={rec:0,flash:0,ang:0},FX={tr:[],holes:[],cas:[],rings:[],shake:0,bloom:0,hm:0};
const gp=()=>({x:W*.74,y:H*1.03,L:H*.4}),tip=()=>{const p=gp(),d=p.L-GUN.rec*22;return{x:p.x+d*Math.sin(GUN.ang),y:p.y-d*Math.cos(GUN.ang)}};
const hud=()=>{$('hm').textContent=S.mode?(S.mode==='flick'?'Flick':'Reflex'):'Ready';$('hp').textContent=S.mode==='reflex'?`${S.rounds} / ${RND}`:`${S.n} / ${TOT}`};
function start(m){S.mode=m;S.n=S.hit=S.miss=S.rounds=0;S.rt=[];S.eff=[];S.rms=[];S.tg=null;$('ov').classList.add('hidden');document.body.classList.add('playing');hud();
  if(m==='flick'){S.st='play';setTimeout(spawn,500)}else waitRound()}
function spawn(){const z=Math.random(),r=17+z*30,hz=H*.4;let x,y,k=0;do{x=rnd(r+40,W-r-40);y=hz*.95+(H*.66-hz*.95)*Math.pow(z,.8)}while(Math.hypot(x-prev.x,y-prev.y)<130&&k++<20);prev={x,y};S.tg={x,y,r,t0:performance.now(),life:1800};S.path=0;S.sx=S.mx;S.sy=S.my;sfx.spawn()}
function waitRound(){S.st='wait';S.txt='';clearTimeout(S.to);S.to=setTimeout(()=>{S.st='go';S.t0=performance.now();sfx.go()},rnd(1300,3800))}
function burst(x,y,c,n=22){for(let i=0;i<n;i++){const a=rnd(0,6.28),v=rnd(1,5);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c})}}
function shoot(x,y,hit){const p=gp(),t=tip();GUN.rec=1;GUN.flash=1;FX.shake=1;FX.bloom=1;sfx.shot();FX.tr.push({a:t.x,b:t.y,x,y,l:1});FX.cas.push({x:p.x-16,y:p.y-p.L*.42,vx:rnd(2,4),vy:rnd(-6,-3),r:0,l:1});
  if(hit)FX.hm=1;else{FX.holes.push({x,y,l:1});if(FX.holes.length>30)FX.holes.shift();burst(x,y,'90,96,106',8)}}
function press(e){const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;S.mx=x;S.my=y;if(!S.mode)return;
  if(S.mode==='flick'&&S.st==='play'){const t=S.tg;if(t){const h=Math.hypot(x-t.x,y-t.y)<=t.r;shoot(x,y,h);if(h){const rt=performance.now()-t.t0,st=Math.hypot(S.sx-x,S.sy-y),ef=clamp(S.path>4?st/S.path:1,0,1);S.rt.push(rt);S.eff.push(ef);S.hit++;S.n++;sfx.hit();burst(t.x,t.y,'20,22,26');FX.rings.push({x:t.x,y:t.y,r:t.r,l:1});$('sr').textContent=rt.toFixed(0);next()}else{S.miss++;sfx.miss()}}else shoot(x,y,false)}
  else if(S.mode==='reflex'){shoot(x,y,S.st==='go');if(S.st==='wait'){clearTimeout(S.to);S.st='early';sfx.miss();setTimeout(waitRound,1100)}else if(S.st==='go'){const ms=performance.now()-S.t0;S.rms.push(ms);S.rounds++;S.txt=ms.toFixed(0);S.st='show';sfx.hit();$('sr').textContent=ms.toFixed(0);hud();setTimeout(()=>S.rounds>=RND?finish():waitRound(),1000)}}
  stats()}
function next(){S.tg=null;hud();if(S.n>=TOT)return finish();setTimeout(spawn,rnd(150,350))}
function stats(){const b=Math.min(...S.allRef,...S.rms,...S.allFlick,...S.rt);if(isFinite(b))$('sb').textContent=b.toFixed(0);if(S.accH+S.accM+S.hit+S.miss>0)$('sa').textContent=((S.accH+S.hit)/(S.accH+S.accM+S.hit+S.miss)*100).toFixed(0);const e=avg([...S.allEff,...S.eff]);if(e!=null)$('ss').textContent=(e*100).toFixed(0)}
function finish(){sfx.done();document.body.classList.remove('playing');S.st='idle';S.tg=null;const m=S.mode;S.mode=null;window.histAdd&&histAdd(m==='reflex'?'rt':'fl',avg(m==='reflex'?S.rms:S.rt));S.allRef.push(...S.rms);S.allFlick.push(...S.rt);S.allEff.push(...S.eff);S.accH+=S.hit;S.accM+=S.miss;
  const items=m==='flick'?[['Avg flick',avg(S.rt).toFixed(0)+'ms'],['Accuracy',(S.hit/Math.max(1,S.hit+S.miss)*100).toFixed(0)+'%'],['Stability',(avg(S.eff)*100).toFixed(0)+'%']]:[['Average',avg(S.rms).toFixed(0)+'ms'],['Best',Math.min(...S.rms).toFixed(0)+'ms'],['Rounds',RND]];
  $('res').innerHTML=items.map(i=>`<div class="glass !rounded-2xl p-3"><div class="lbl">${i[0]}</div><div class="disp text-xl">${i[1]}</div></div>`).join('');$('res').classList.remove('hidden');$('ovt').textContent='Session complete';$('ovs').textContent='Your pro-config has been recalibrated.';$('ov').classList.remove('hidden');hud();stats();profile()}
cv.addEventListener('pointerdown',press);
cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(S.tg)S.path+=Math.hypot(x-S.mx,y-S.my);S.mx=x;S.my=y});
const rr=(x,y,w,h,r)=>{cx.beginPath();cx.roundRect?cx.roundRect(x,y,w,h,r):cx.rect(x,y,w,h);cx.fill()};
function drawGun(k){const p=gp();GUN.ang+=(clamp(Math.atan2(S.mx-p.x,p.y-S.my),-1,.35)-GUN.ang)*Math.min(1,.22*k);GUN.rec*=Math.pow(.84,k);GUN.flash*=Math.pow(.6,k);
  cx.save();cx.translate(p.x,p.y);cx.rotate(GUN.ang);cx.translate(0,GUN.rec*22);const L=p.L,w=H*.045;
  let g=cx.createLinearGradient(-w,0,w,0);g.addColorStop(0,'#16181c');g.addColorStop(.5,'#656b75');g.addColorStop(1,'#14161a');
  cx.fillStyle='#2b2f36';rr(-w*.75,L*.1,w*1.5,L*.9,w*.3);
  cx.fillStyle=g;cx.fillRect(-w*.16,-L,w*.32,L*.5);cx.fillRect(-w*.06,-L-w*.3,w*.12,w*.32);
  rr(-w*.55,-L*.62,w*1.1,L*.72,w*.2);cx.fillStyle='#8a909a';cx.fillRect(-w*.3,-L*.6,w*.6,w*.1);
  cx.fillStyle='#1d2025';cx.save();cx.translate(w*.15,0);cx.rotate(.2);rr(-w*.3,0,w*.6,L*.3,w*.1);cx.restore();rr(-w*.26,-L*.06,w*.52,L*.28,w*.08);
  cx.restore()}
function drawArena(t,dt){const k=dt/16.67;cx.drawImage(BG,0,0,W,H);cx.save();FX.shake*=Math.pow(.8,k);if(FX.shake>.02)cx.translate(rnd(-1,1)*FX.shake*5,rnd(-1,1)*FX.shake*4);
  FX.holes=FX.holes.filter(h=>h.l>0);FX.holes.forEach(h=>{h.l-=dt/6000;cx.fillStyle=`rgba(20,22,26,${h.l*.8})`;cx.beginPath();cx.arc(h.x,h.y,3.2,0,6.3);cx.fill();cx.strokeStyle=`rgba(255,255,255,${h.l*.6})`;cx.lineWidth=1;cx.beginPath();cx.arc(h.x,h.y,5,0,6.3);cx.stroke()});
  const T=S.tg;
  if(T&&S.st==='play'){const age=performance.now()-T.t0,q=age/T.life;if(q>=1){S.miss++;S.n++;sfx.miss();burst(T.x,T.y,'229,72,77');next();stats()}else{
    const pop=Math.min(1,age/140),r=T.r*(.3+.7*pop*(2-pop));
    cx.fillStyle='rgba(20,22,26,.2)';cx.beginPath();cx.ellipse(T.x,T.y+r*1.35,r*.95,r*.24,0,0,6.3);cx.fill();
    cx.strokeStyle='rgba(20,22,26,.8)';cx.lineWidth=2.5;cx.beginPath();cx.arc(T.x,T.y,r+9,-1.57,-1.57+6.28*(1-q));cx.stroke();
    cx.shadowColor='rgba(20,22,26,.35)';cx.shadowBlur=20;const sg=cx.createRadialGradient(T.x-r*.35,T.y-r*.4,r*.1,T.x,T.y,r);sg.addColorStop(0,'#f6f7f9');sg.addColorStop(.4,'#6b7280');sg.addColorStop(1,'#14161a');cx.fillStyle=sg;cx.beginPath();cx.arc(T.x,T.y,r,0,6.3);cx.fill();cx.shadowBlur=0;
    cx.fillStyle='rgba(255,255,255,.75)';cx.beginPath();cx.ellipse(T.x-r*.3,T.y-r*.4,r*.2,r*.11,-.6,0,6.3);cx.fill()}}
  FX.rings=FX.rings.filter(r=>r.l>0);FX.rings.forEach(r=>{r.l-=dt/260;cx.strokeStyle=`rgba(20,22,26,${r.l})`;cx.lineWidth=3*r.l;cx.beginPath();cx.arc(r.x,r.y,r.r*(1+(1-r.l)*1.6),0,6.3);cx.stroke()});
  if(S.mode==='reflex'){const go=S.st==='go';if(go){cx.fillStyle='rgba(20,22,26,.93)';cx.fillRect(-10,-10,W+20,H+20)}
    cx.textAlign='center';cx.fillStyle=go?'#ffffff':S.st==='early'?'#e5484d':S.st==='show'?'#14161a':'#6b7280';cx.font='700 '+(S.st==='show'?72:42)+'px "Space Grotesk",sans-serif';cx.fillText(S.st==='wait'?'WAIT…':go?'CLICK!':S.st==='early'?'TOO EARLY':S.txt+' ms',W/2,H*.4+14)}
  FX.tr=FX.tr.filter(q=>q.l>0);FX.tr.forEach(q=>{q.l-=dt/110;const g=cx.createLinearGradient(q.a,q.b,q.x,q.y);g.addColorStop(0,`rgba(255,160,50,${q.l})`);g.addColorStop(1,'rgba(255,160,50,0)');cx.strokeStyle=g;cx.lineWidth=2.4;cx.beginPath();cx.moveTo(q.a,q.b);cx.lineTo(q.x,q.y);cx.stroke()});
  parts=parts.filter(p=>p.l>0);parts.forEach(p=>{p.x+=p.vx*k;p.y+=p.vy*k;p.vy+=.08*k;p.l-=.03*k;cx.fillStyle=`rgba(${p.c},${p.l})`;cx.beginPath();cx.arc(p.x,p.y,2.5*p.l+.5,0,6.3);cx.fill()});
  FX.cas=FX.cas.filter(c=>c.l>0);FX.cas.forEach(c=>{c.x+=c.vx*k;c.y+=c.vy*k;c.vy+=.35*k;c.r+=.4*k;c.l-=dt/700;cx.save();cx.translate(c.x,c.y);cx.rotate(c.r);cx.fillStyle=`rgba(212,168,74,${c.l})`;cx.fillRect(-4,-1.5,8,3);cx.restore()});
  drawGun(k);const tp=tip();
  if(GUN.flash>.05){const f=GUN.flash,rg=cx.createRadialGradient(tp.x,tp.y,0,tp.x,tp.y,70*f+10);rg.addColorStop(0,'rgba(255,255,240,.95)');rg.addColorStop(.3,'rgba(255,205,110,.8)');rg.addColorStop(1,'rgba(255,160,40,0)');cx.fillStyle=rg;cx.fillRect(tp.x-90,tp.y-90,180,180);
    cx.strokeStyle=`rgba(255,226,150,${f})`;cx.lineWidth=2;for(let i=0;i<6;i++){const a=rnd(0,6.28),l=rnd(30,80)*f;cx.beginPath();cx.moveTo(tp.x,tp.y);cx.lineTo(tp.x+Math.cos(a)*l,tp.y+Math.sin(a)*l);cx.stroke()}
    cx.fillStyle=`rgba(255,236,190,${f*.14})`;cx.fillRect(-10,-10,W+20,H+20)}
  cx.restore();
  FX.bloom*=Math.pow(.9,k);FX.hm*=Math.pow(.85,k);const x=S.mx,y=S.my,go=S.mode==='reflex'&&S.st==='go',a=4+FX.bloom*9;
  [[4.5,'#ffffff'],[2,go?'#ffffff':XC]].forEach(([w,c])=>{cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();[[-a-8,-a],[a,a+8]].forEach(([p,q])=>{cx.moveTo(x+p,y);cx.lineTo(x+q,y);cx.moveTo(x,y+p);cx.lineTo(x,y+q)});cx.stroke()});
  cx.fillStyle=go?'#fff':XC;cx.fillRect(x-1,y-1,2,2);
  if(FX.hm>.03){cx.lineWidth=2.5;cx.strokeStyle=`rgba(229,72,77,${FX.hm})`;[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([u,v])=>{cx.beginPath();cx.moveTo(x+u*8,y+v*8);cx.lineTo(x+u*16,y+v*16);cx.stroke()})}}
let tU=0,tC=0;function loop(t){const raw=t-last,dt=Math.min(50,raw);last=t;fr++;if(fr>8&&raw<120){dts.push(raw);if(dts.length>240)dts.shift()}if(t-tU>250){tU=t;updTel()}if(t-tC>33){tC=t;drawChart()}drawArena(t,dt);requestAnimationFrame(loop)}

/* Profile */
function setC(c){XC=c;xhair()}
function xhair(){const{g=4,l=6,th=2,dot=1}=cfg,s=120,c=s/2,o=a=>`<rect x="${a[0]}" y="${a[1]}" width="${a[2]}" height="${a[3]}" fill="${XC}"/>`;
  $('xh').innerHTML=`<svg width="96" height="96" viewBox="0 0 ${s} ${s}" style="filter:drop-shadow(0 0 1.5px #fff)">${[o([c-g*3-l*3,c-th*1.5,l*3,th*3]),o([c+g*3,c-th*1.5,l*3,th*3]),o([c-th*1.5,c-g*3-l*3,th*3,l*3]),o([c-th*1.5,c+g*3,th*3,l*3])].join('')}${dot?`<circle cx="${c}" cy="${c}" r="${th*1.6}" fill="${XC}"/>`:''}</svg>`;
  $('xp').textContent=`Inner ${l} · Gap ${g} · Thickness ${th} · Centre dot ${dot?'on':'off'}`}
function profile(){const rf=avg(S.allRef),fl=avg(S.allFlick),ms=rf??(fl?fl*.55:null),tot=S.accH+S.accM,acc=tot?S.accH/tot:null,stab=S.allEff.length?avg(S.allEff):null,cal=ms!=null||acc!=null;
  const R=ms??265,A=acc??.7,ST=stab??.6,sc=Math.round(clamp((300-R)/150,0,1)*40+clamp(A,0,1)*35+clamp(ST,0,1)*25);
  $('tier').textContent=!cal?'Uncalibrated':sc>=85?'Apex Operator':sc>=70?'Elite Duelist':sc>=50?'Rising Contender':'Foundation Class';
  $('score').textContent=cal?`Aura score ${sc}/100 · ${R.toFixed(0)}ms reaction`:'Showing baseline pro defaults';
  let v=280+(R<230?10:R>300?-10:0)+(ST>.8?15:ST<.5?-20:0)+(A<.6?-15:A>.85?10:0);v=clamp(Math.round(v/5)*5,200,380);
  const dpi=+$('dpi').value,c2=v*3.18,cm=2.54*360/(0.07*v);
  $('ve').textContent=v+' eDPI';$('vs').textContent=`Sens ${(v/dpi).toFixed(3)} @ ${dpi} DPI`;$('ce').textContent=Math.round(c2)+' eDPI';$('cs').textContent=`Sens ${(c2/dpi).toFixed(2)} @ ${dpi} DPI`;$('cm').textContent=`≈ ${cm.toFixed(0)} cm per 360° (Valorant)`;
  cfg=A<.6?{g:5,l:6,th:3,dot:1}:sc>=85?{g:3,l:5,th:2,dot:0}:{g:4,l:6,th:2,dot:1};xhair();
  const tp=[R<240?'Fast reflexes: aggressive peeks suit you.':'Hold angles and pre-aim instead of chasing.',ST<.6?'Your aim path is wobbly: try bigger arm sweeps.':'Clean aim paths: keep your sensitivity steady.'];if(HZ&&HZ<120)tp.push(`Your display runs at ${HZ}Hz. A 144Hz+ monitor is a real upgrade.`);
  $('tips').innerHTML=tp.map(t=>'• '+t).join('<br>');window._v=v;renderHW();buildBat()}

/* Optimizer lesson */
const GPUTXT={nvidia:['NVIDIA graphics card','Open the NVIDIA Control Panel, set “Power management mode” to “Prefer maximum performance”, and turn “Low Latency Mode” to Ultra. These two switches keep your card awake and reduce input delay.'],amd:['AMD graphics card','Open AMD Software, turn on “Radeon Anti-Lag” and turn off “Radeon Chill”. Anti-Lag lowers input delay; Chill limits FPS to save power, which you do not want while gaming.'],intel:['Intel integrated graphics','Your graphics share memory with the CPU, so be gentle: lower the in-game resolution scale, set textures to Low, and keep your graphics driver updated.'],apple:['Apple graphics','This script is built for Windows, so it will not help much on Apple hardware. Use it only if you run Windows (for example through Boot Camp).'],generic:['Graphics card not identified','We could not identify your brand, so only the universal steps are used. Keep your graphics driver up to date from the manufacturer’s website.']};
function renderHW(){const hz=HZ||60;$('hw').textContent=`${G.r} · ${hz}Hz display · ${G.t}`;
  const STEPS=[
   ['shield-check','Create a safety restore point','Windows takes a snapshot of its settings before anything changes.','If you ever dislike a change, you can go back to exactly how things were. It costs no FPS and gives you peace of mind.'],
   ['battery-charging','Switch to the High-Performance power plan','Tells your PC to stop saving energy and to let the processor run at full speed when a game asks for it.','Games stutter when the processor slows down to save power. This keeps speed steady, so your frame times stay smooth.'],
   ['gamepad-2','Turn on Game Mode and stop background recording','Game Mode gives your game priority. The Xbox “Game DVR” recorder, which silently films your gameplay, is switched off.','Recording in the background uses your graphics card and memory all the time. Turning it off frees both for the game.'],
   ['mouse-pointer-2','Remove mouse acceleration','Makes the cursor move the same distance for the same hand movement, no matter how fast you move.','Your muscle memory only works when the mouse behaves the same every time. This matches the sensitivity numbers in your pro-config. Sign out and in once to apply.'],
   ['layers','Reduce Windows animations','Switches off fading and sliding effects in menus and windows.','These effects use a little graphics power and make Windows feel slower. Without them, everything responds instantly.'],
   ['trash-2','Clean temporary files and refresh internet addresses','Deletes junk files that programs leave behind, and clears your saved list of website addresses (DNS).','Junk files waste disk space. A fresh address list can fix random connection hiccups and ping spikes.'],
   ['cpu',GPUTXT[G.k][0]+' tips','Reminders tailored to your hardware (this part is a checklist for you, not automatic).',GPUTXT[G.k][1]]];
  $('steps').innerHTML=STEPS.map((s,n)=>`<div class="glass !rounded-2xl p-5"><div class="flex items-center justify-between mb-3"><span class="num">${n+1}</span><i data-lucide="${s[0]}" class="w-5 h-5 mut"></i></div><h3 class="font-semibold mb-2 leading-snug">${s[1]}</h3><p class="text-sm mut leading-relaxed mb-2"><b class="ink">What it does:</b> ${s[2]}</p><p class="text-sm mut leading-relaxed"><b class="ink">Why it helps:</b> ${s[3]}</p></div>`).join('');icons()}
function buildBat(){const hz=HZ||60;
  $('bat').textContent=`@echo off
:: ==========================================================
::  AIMROX FPS Optimizer  -  Made by Zaaym
::  Detected: ${G.r} | ${hz}Hz | Valorant eDPI ${window._v||280}
::  Lines starting with :: are notes for you. They do nothing.
:: ==========================================================
title AIMROX FPS Optimizer

:: Check that you opened this file as Administrator.
net session >nul 2>&1 || (echo Please right-click this file and choose "Run as administrator". & pause & exit /b)

:: STEP 1 - Make a restore point so you can undo everything.
echo [1/6] Creating a safety restore point...
powershell -NoProfile -Command "Checkpoint-Computer -Description 'AIMROX before tweaks' -RestorePointType MODIFY_SETTINGS" >nul 2>&1

:: STEP 2 - Run the processor at full speed when needed.
echo [2/6] Switching to the High-Performance power plan...
powercfg -setactive 8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c

:: STEP 3 - Prioritise games and stop background recording.
echo [3/6] Turning on Game Mode and turning off background recording...
reg add "HKCU\\Software\\Microsoft\\GameBar" /v "AutoGameModeEnabled" /t REG_DWORD /d 1 /f >nul
reg add "HKCU\\System\\GameConfigStore" /v "GameDVR_Enabled" /t REG_DWORD /d 0 /f >nul
reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\GameDVR" /v "AppCaptureEnabled" /t REG_DWORD /d 0 /f >nul

:: STEP 4 - Same hand movement = same cursor distance.
echo [4/6] Removing mouse acceleration...
reg add "HKCU\\Control Panel\\Mouse" /v "MouseSpeed" /t REG_SZ /d "0" /f >nul
reg add "HKCU\\Control Panel\\Mouse" /v "MouseThreshold1" /t REG_SZ /d "0" /f >nul
reg add "HKCU\\Control Panel\\Mouse" /v "MouseThreshold2" /t REG_SZ /d "0" /f >nul

:: STEP 5 - Fewer animations, snappier Windows.
echo [5/6] Reducing Windows animations...
reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\VisualEffects" /v "VisualFXSetting" /t REG_DWORD /d 2 /f >nul
reg add "HKCU\\Control Panel\\Desktop\\WindowMetrics" /v "MinAnimate" /t REG_SZ /d "0" /f >nul

:: STEP 6 - Remove junk files and refresh saved internet addresses.
echo [6/6] Cleaning temporary files and refreshing DNS...
del /q /f /s "%TEMP%\\*" >nul 2>&1
ipconfig /flushdns >nul

echo.
echo All done! Please restart your PC so every change applies.
echo ${hz>=144?'Tip: set your monitor to '+hz+'Hz in Windows Settings > Display > Advanced display.':'Tip: check Windows Settings > Display > Advanced display for your highest refresh rate.'}
pause`}

$('dpi').onchange=profile;
$('cp').onclick=async()=>{try{await navigator.clipboard.writeText($('bat').textContent);toast('Script copied')}catch(e){toast('Open “Advanced” and copy manually')}};
$('dl').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([$('bat').textContent.replace(/\r?\n/g,'\r\n')],{type:'application/octet-stream'}));a.download='AURA_GG_FPS_Optimizer.bat';document.body.appendChild(a);a.click();a.remove();toast('Downloading script…')};
profile();icons();requestAnimationFrame(t=>{last=t;loop(t)});
