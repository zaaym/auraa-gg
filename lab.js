/* ===== AIMROX Benchmark Lab ===== */
const GPUS=[['GTX 1650',45],['GTX 1660 Super',68],['RTX 2060',88],['RTX 3050',62],['RTX 3060',100],['RTX 3060 Ti',130],['RTX 3070',150],['RTX 3080',200],['RTX 4060',115],['RTX 4060 Ti',140],['RTX 4070',185],['RTX 4070 Super',215],['RTX 4080',300],['RTX 4090',420],['RTX 5070',240],['RTX 5080',340],['RTX 5090',520],['RX 6500 XT',50],['RX 6600',95],['RX 6700 XT',135],['RX 7600',110],['RX 7700 XT',170],['RX 7800 XT',210],['RX 7900 XT',290],['RX 9070 XT',300],['Arc A380',35],['Arc B580',130],['Integrated graphics (iGPU)',18]];
const CPUS=[['Ryzen 5 1600',55],['Core i5-8400',65],['Core i5-10400F',80],['Ryzen 5 3600',85],['Core i3-12100F',90],['Ryzen 5 5600',100],['Ryzen 5 5600X',105],['Core i5-12400F',105],['Core i5-13400F',115],['Core i7-12700K',130],['Ryzen 5 7600',140],['Core i5-13600K',150],['Ryzen 7 5800X3D',150],['Core i7-13700K',165],['Ryzen 9 7950X',175],['Core i9-14900K',185],['Ryzen 7 7800X3D',200],['Ryzen 7 9800X3D',230]];
/* id, name, genre, colour A, colour B, GPU-fps (RTX 3060, 1080p High), CPU-fps (Ryzen 5 5600), tip */
const GM=[
['rdr2','Red Dead Redemption 2','Open world','#8a4a22','#1c1209',70,120,'Keep shadows and volumetrics on Medium. They cost the most FPS for the least visible change.'],
['fh6','Forza Horizon 6','Racing','#d9534f','#2a0f3a',80,110,'Leave ray tracing off for top FPS and switch on DLSS, FSR or XeSS.'],
['gta5','Grand Theft Auto V','Open world','#3a7d44','#0b1f10',125,170,'Grass Quality and MSAA are the big FPS drains. Lower them first.'],
['aw2','Alan Wake 2','Horror','#2a6a58','#050c0a',36,90,'Use upscaling on mid-range cards, keep path tracing off and Mesh Quality on Medium.'],
['cp77','Cyberpunk 2077','Open world','#e0cf1d','#6a1b9a',56,105,'Ray tracing off, Crowd Density Medium, upscaler on Quality.'],
['val','Valorant','Tactical shooter','#e5484d','#1a0b0d',330,320,'Turn off Vignette and Bloom, set Material and Texture to Low, cap FPS above your Hz.'],
['cs2','Counter-Strike 2','Tactical shooter','#e8a33d','#1a1308',170,230,'Shadows on Medium and low anti-aliasing. This game depends mostly on your CPU.'],
['apex','Apex Legends','Battle royale','#d9382f','#1f0c0b',140,190,'Ambient Occlusion off, Texture Streaming High, Anisotropic 4x.'],
['cod','Call of Duty: Warzone','Battle royale','#6b7f45','#0c1008',100,150,'Texture Resolution Normal and World Motion Blur off.'],
['bmw','Black Myth: Wukong','Action RPG','#c8942c','#171006',34,85,'Use Medium with DLSS/FSR Balanced. Ray tracing is extremely heavy.'],
['fn','Fortnite','Battle royale','#6c5ce7','#0b0a1a',110,140,'Performance Mode gives the best FPS. Turning Nanite off helps mid PCs.'],
['bg3','Baldur’s Gate 3','RPG','#8e5bd1','#120a1d',78,95,'Shadow and Fog Quality on Medium. The big city in Act 3 is CPU heavy.']];
const RES=['1080p','1440p','4K'],RESF={'1080p':1,'1440p':1.75,'4K':3.3},QG={Low:1.6,Medium:1.25,High:1,Ultra:.78},UPF={Off:1,Quality:1.3,Balanced:1.45,Performance:1.65};
const opt=a=>a.map((x,i)=>`<option value="${i}">${Array.isArray(x)?x[0]:x}</option>`).join(''),sel=(id,a,d)=>{$(id).innerHTML=opt(a);$(id).value=d};
sel('lg',GPUS,4);sel('lc',CPUS,5);sel('lr',['8 GB','16 GB','32 GB or more'],1);sel('lres',RES,0);sel('lq',Object.keys(QG),2);sel('lu',Object.keys(UPF),0);
(function(){let gi=-1,bl=0;const s=G.r.replace(/\((TM|R)\)/g,'');GPUS.forEach((x,i)=>{if(x[0].length>bl&&new RegExp(x[0].replace(/\s+/g,'\\s?'),'i').test(s)){gi=i;bl=x[0].length}});if(gi<0&&G.k==='intel')gi=GPUS.length-1;if(gi>=0)$('lg').value=gi;
  $('lgh').textContent=gi>=0?`Auto-selected from your browser: ${G.r}`:`Your browser reports “${G.r}”. Please choose your card manually.`;
  $('lch').textContent=`Browsers cannot read the CPU name. Yours reports ${navigator.hardwareConcurrency||'?'} threads, so please choose it.`})();

function calc(g,gpu,cpu,ram,res,q,up){const esp=g[2]==='Tactical shooter',upf=1+(UPF[up]-1)*(esp?.3:1),gf=g[5]*(gpu/100)/RESF[res]*QG[q]*upf,cf=g[6]*(cpu/100)*(ram<1?.8:1)*(q==='Low'?1.06:q==='Ultra'?.96:1),f=Math.min(gf,cf),bn=gf<cf?'GPU':'CPU';return{g,fps:Math.round(f),bn,low:Math.round(f*(bn==='CPU'?.74:.84))}}
const cur=()=>({gpu:GPUS[+$('lg').value],cpu:CPUS[+$('lc').value],ram:+$('lr').value,res:RES[+$('lres').value],q:Object.keys(QG)[+$('lq').value],up:Object.keys(UPF)[+$('lu').value]});
const rowsFor=(gs,cs)=>{const c=cur();return GM.map(g=>calc(g,gs,cs,c.ram,c.res,c.q,c.up))},mean=r=>r.reduce((a,x)=>a+x.fps,0)/r.length;
let LAB=null,ran=false;

function cards(){$('games').innerHTML=GM.map((g,i)=>`<div class="glass !rounded-2xl overflow-hidden" id="gc${i}"><div class="tile" style="background:linear-gradient(135deg,${g[3]},${g[4]})"><span class="mono">${g[1].replace(/[^A-Za-z0-9 ]/g,'').split(' ').filter(w=>w.length>2||/\d/.test(w)).slice(0,2).map(w=>w[0]).join('')}</span><img src="img/${g[0]}.jpg" alt="" onerror="this.remove()" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"><div class="cap"><b class="text-sm">${g[1]}</b><span class="chip" style="background:rgba(0,0,0,.4);color:#fff;border-color:rgba(255,255,255,.25)">${g[2]}</span></div></div><div class="p-4"><div class="flex items-end justify-between"><div class="disp text-4xl font-bold"><span class="fpsn">--</span><small class="text-xs mut"> FPS</small></div><span class="chip bn">--</span></div><div class="h-1.5 rounded-full bg-black/10 mt-3 overflow-hidden"><div class="bar h-full rounded-full" style="width:0;background:linear-gradient(90deg,#9aa3ae,#14161a);transition:width .9s"></div></div><div class="flex justify-between text-[11px] mut mt-1"><span class="low">1% low --</span><span class="vd">--</span></div><p class="text-xs mut mt-3 leading-relaxed">${g[7]}</p></div></div>`).join('')}
function show(i,r,anim){const el=$('gc'+i),n=el.querySelector('.fpsn'),tg=Math.max(HZ||60,60),v=r.fps>=(HZ||60)*.95?`Maxes your ${HZ||60}Hz`:r.fps>=60?'Smooth 60+':r.fps>=30?'Playable':'Too low: lower settings';
  el.querySelector('.bn').textContent=r.bn+' limited';el.querySelector('.low').textContent='1% low ~'+r.low;el.querySelector('.vd').textContent=v;el.querySelector('.bar').style.width=Math.min(100,r.fps/tg*100)+'%';
  if(!anim){n.textContent=r.fps;return}const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/700);n.textContent=Math.round(r.fps*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(t0)}
function summary(rows){const c=cur(),base=mean(rows),gpuN=rows.filter(r=>r.bn==='GPU').length;
  const ng=GPUS.filter(x=>x[1]>=c.gpu[1]*1.35).sort((a,b)=>a[1]-b[1])[0],nc=CPUS.filter(x=>x[1]>=c.cpu[1]*1.3).sort((a,b)=>a[1]-b[1])[0];
  const gg=ng?mean(rowsFor(ng[1],c.cpu[1]))/base-1:0,cg=nc?mean(rowsFor(c.gpu[1],nc[1]))/base-1:0;
  let up=Math.max(gg,cg)<.05?'Your PC is well balanced. An upgrade would give very little.':gg>=cg?`Upgrade the GPU to a ${ng[0]}: about +${Math.round(gg*100)}% average FPS.`:`Upgrade the CPU to a ${nc[0]}: about +${Math.round(cg*100)}% average FPS.`;
  LAB={avg:Math.round(base)};$('sumAvg').textContent=LAB.avg+' FPS';$('sumBn').textContent=gpuN>=6?`Mostly GPU limited (${gpuN} of ${rows.length} games)`:`Mostly CPU limited (${rows.length-gpuN} of ${rows.length} games)`;$('sumUp').textContent=up;$('sum').classList.remove('hidden')}
function runBench(){ran=true;$('bBtn').disabled=true;$('sum').classList.add('hidden');cards();icons();const rows=rowsFor(cur().gpu[1],cur().cpu[1]);let i=0;(function nx(){if(i<rows.length){$('bProg').style.width=((i+1)/rows.length*100)+'%';show(i,rows[i],true);i++;sfx.spawn();setTimeout(nx,320)}else{summary(rows);$('bBtn').disabled=false;setTimeout(()=>$('bProg').style.width='0',600)}})()}
$('bBtn').onclick=runBench;
['lg','lc','lr','lres','lq','lu'].forEach(id=>$(id).onchange=()=>{if(!ran)return;const rows=rowsFor(cur().gpu[1],cur().cpu[1]);rows.forEach((r,i)=>show(i,r,false));summary(rows)});
cards();

/* Real GPU stress test */
$('stBtn').onclick=()=>{const b=$('stBtn'),out=$('stRes');b.disabled=true;out.textContent='Running…';
  const c=document.createElement('canvas');c.width=960;c.height=540;const gl=c.getContext('webgl');if(!gl){out.textContent='WebGL is not available in this browser.';b.disabled=false;return}
  const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram();
  gl.attachShader(pr,mk(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,'precision highp float;uniform float t;void main(){vec2 u=gl_FragCoord.xy/540.;float a=0.;for(int i=0;i<160;i++){float f=float(i)*.07+t;a+=sin(u.x*9.+f)*cos(u.y*7.-f*1.3)/(1.+float(i)*.02);u+=vec2(sin(a),cos(a))*.003;}gl_FragColor=vec4(.5+.5*sin(a),.5+.5*cos(a*1.7),.5,1.);}'));
  gl.linkProgram(pr);gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  const ut=gl.getUniformLocation(pr,'t'),px=new Uint8Array(4),ms=[],T0=performance.now();
  (function tick(){const now=performance.now();if(now-T0>3000){const m=ms.slice(5),a=avg(m),sd=Math.sqrt(avg(m.map(v=>(v-a)**2))),th=Math.floor(m.length/3),f=avg(m.slice(0,th)),e=avg(m.slice(-th)),pts=Math.round(5000/a),st=clamp(100-sd/a*200,0,100)|0;
      out.textContent=`${pts} points · ${a.toFixed(1)} ms per frame · stability ${st}% · ${e/f>1.08?'GPU slowed down during the test (possible overheating)':'no slowdown detected'}`;$('stBar').style.width='0';window.histAdd&&histAdd('gpu',pts);b.disabled=false;return}
    $('stBar').style.width=((now-T0)/30)+'%';const t0=performance.now();gl.uniform1f(ut,now/1000);gl.drawArrays(gl.TRIANGLES,0,3);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);ms.push(performance.now()-t0);setTimeout(tick,0)})()};

/* Mouse polling-rate tester */
let P=null;const PR=[125,250,500,1000,2000,4000,8000];
$('pBtn').onclick=()=>{if(!MouseEvent.prototype.getCoalescedEvents&&!PointerEvent.prototype.getCoalescedEvents){$('pRes').textContent='This browser hides raw mouse events. Try Chrome or Edge.';return}
  P={cnt:0,w:performance.now(),peak:0};$('pRes').textContent='Move your mouse in fast circles…';$('pBtn').disabled=true;
  setTimeout(()=>{const r=P.peak,n=PR.reduce((a,b)=>Math.abs(Math.log(b/r))<Math.abs(Math.log(a/r))?b:a);$('pRes').textContent=P.peak?`About ${n} Hz (peak ${Math.round(r)} events per second)`:'No movement detected. Try again.';P=null;$('pBtn').disabled=false;window.POLL=n},5000)};
$('pad').addEventListener('pointermove',e=>{if(!P)return;P.cnt+=e.getCoalescedEvents?e.getCoalescedEvents().length:1;const n=performance.now();if(n-P.w>=1000){const r=P.cnt/((n-P.w)/1000);P.peak=Math.max(P.peak,r);$('pRes').textContent='Live: '+Math.round(r)+' Hz';P.cnt=0;P.w=n}});

/* Progress history */
const HK='aura_hist',hget=()=>{try{return JSON.parse(localStorage.getItem(HK))||[]}catch(e){return[]}};
window.histAdd=(k,v)=>{if(!isFinite(v))return;try{localStorage.setItem(HK,JSON.stringify([...hget(),{k,v:Math.round(v)}].slice(-80)))}catch(e){}drawHist()};
function drawHist(){const c=$('hc'),x=c.getContext('2d'),w=c.clientWidth,h=c.clientHeight,H2=hget(),rt=H2.filter(a=>a.k==='rt'),fl=H2.filter(a=>a.k==='fl'),gp2=H2.filter(a=>a.k==='gpu');fit(c);x.clearRect(0,0,w,h);
  const all=[...rt,...fl].map(a=>a.v);$('hs').textContent=(rt.length?`Reflex best ${Math.min(...rt.map(a=>a.v))}ms · `:'')+(gp2.length?`GPU test best ${Math.max(...gp2.map(a=>a.v))} pts`:rt.length?'':'No sessions yet. Play a drill to start your history.');
  if(all.length<2)return;const mn=Math.min(...all)-20,mx=Math.max(...all)+20;
  [[rt,'#14161a'],[fl,'#9aa3ae']].forEach(([s,col])=>{if(s.length<2)return;x.strokeStyle=col;x.lineWidth=2;x.beginPath();s.forEach((a,i)=>{const px=8+i/(s.length-1)*(w-16),py=h-8-(a.v-mn)/(mx-mn)*(h-16);i?x.lineTo(px,py):x.moveTo(px,py)});x.stroke();s.forEach((a,i)=>{const px=8+i/(s.length-1)*(w-16),py=h-8-(a.v-mn)/(mx-mn)*(h-16);x.fillStyle=col;x.beginPath();x.arc(px,py,3,0,6.3);x.fill()})})}
$('hClr').onclick=()=>{try{localStorage.removeItem(HK)}catch(e){}drawHist();toast('History cleared')};drawHist();addEventListener('resize',drawHist);

/* Share card */
$('shBtn').onclick=()=>{const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');let g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,'#fafafb');g.addColorStop(1,'#cfd4db');x.fillStyle=g;x.fillRect(0,0,1080,1350);
  x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.roundRect(60,60,960,1230,48);x.fill();x.strokeStyle='rgba(20,22,26,.12)';x.lineWidth=2;x.stroke();
  x.fillStyle='#14161a';x.textAlign='left';x.font='700 44px "Space Grotesk",sans-serif';x.fillText('AIMROX',120,150);x.fillStyle='#6b7280';x.font='400 24px Inter,sans-serif';x.fillText('ESPORTS TELEMETRY & REFLEX LAB',120,190);
  x.fillStyle='#14161a';x.font='700 96px "Space Grotesk",sans-serif';x.fillText($('tier').textContent,120,350);x.fillStyle='#6b7280';x.font='400 32px Inter,sans-serif';x.fillText($('score').textContent,120,402);
  const ts=[['Reaction',$('sr').textContent+' ms'],['Flick accuracy',$('sa').textContent+' %'],['Mouse stability',$('ss').textContent+' %'],['Display',$('hz').textContent+' Hz'],['Valorant sens',$('ve').textContent],['Avg FPS (12 games)',LAB?LAB.avg+' FPS':'--']];
  ts.forEach((t,i)=>{const px=120+(i%2)*450,py=470+Math.floor(i/2)*190;x.fillStyle='rgba(20,22,26,.05)';x.beginPath();x.roundRect(px,py,420,160,28);x.fill();x.fillStyle='#6b7280';x.font='400 24px Inter,sans-serif';x.fillText(t[0].toUpperCase(),px+28,py+50);x.fillStyle='#14161a';x.font='700 54px "Space Grotesk",sans-serif';x.fillText(t[1],px+28,py+120)});
  x.fillStyle='#6b7280';x.font='400 26px Inter,sans-serif';x.fillText('GPU  '+G.r.slice(0,52),120,1100);x.fillText('Mouse polling  '+(window.POLL?window.POLL+' Hz':'not tested'),120,1146);x.fillStyle='#14161a';x.font='700 30px "Space Grotesk",sans-serif';x.fillText('Made by Zaaym',120,1230);
  c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='AIMROX_card.png';document.body.appendChild(a);a.click();a.remove();toast('Card saved as image')})};
icons();
