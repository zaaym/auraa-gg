/* ===== AIMROX extras · Made by Zaaym ===== */
/* Scroll reveal (replays the shine on the signature only while visible) */
const io=new IntersectionObserver(es=>es.forEach(e=>{const t=e.target;if(e.isIntersecting)t.classList.add('in');else if(t.classList.contains('sigbig'))t.classList.remove('in')}),{threshold:.08});
document.querySelectorAll('.fade,.sigbig').forEach(el=>io.observe(el));

/* Scroll progress bar, one update per frame */
const sp=document.createElement('div');sp.id='sp';document.body.appendChild(sp);let sq=0;
addEventListener('scroll',()=>{if(sq)return;sq=requestAnimationFrame(()=>{sq=0;sp.style.transform=`scaleX(${scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)})`})},{passive:true});

/* Performance mode (remembered) */
const LK='aimrox_lite',setLite=on=>{document.body.classList.toggle('lite',on);try{localStorage.setItem(LK,on?1:'')}catch(e){}};
$('lite').onclick=()=>{const on=!document.body.classList.contains('lite');setLite(on);toast(on?'Performance mode on':'Performance mode off')};
try{if(localStorage.getItem(LK))setLite(true)}catch(e){}
setTimeout(()=>{if(!document.body.classList.contains('lite')&&+$('fps').textContent<50)toast('Choppy? Try performance mode (top right)')},6000);

/* Keyboard shortcuts */
addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
  if(k==='1'&&!S.mode)start('flick');else if(k==='2'&&!S.mode)start('reflex');else if(k==='m')$('mute').click();else if(k==='escape')pxEnd()});

/* Ping & jitter: timed requests to Cloudflare's nearest edge (first one warms the connection and is dropped) */
$('pgB').onclick=async()=>{const b=$('pgB'),s=[];b.disabled=true;$('pgj').textContent='Testing…';
  for(let i=0;i<9;i++){const t=performance.now();try{await fetch('https://www.cloudflare.com/cdn-cgi/trace?'+Math.random(),{mode:'no-cors',cache:'no-store'});s.push(performance.now()-t)}catch(e){}}
  b.disabled=false;s.shift();if(s.length<3){$('pgj').textContent='Could not reach the test server. Check your connection and try again.';return}
  const a=avg(s),j=avg(s.slice(1).map((v,i)=>Math.abs(v-s[i])));$('pgv').textContent=a.toFixed(0);
  $('pgj').textContent=`Jitter ${j.toFixed(0)} ms · best ${Math.min(...s).toFixed(0)} ms · ${a<40?'Great for competitive play':a<80?'Good':a<150?'Playable':'Laggy: try wired Ethernet'}`;toast('Ping '+a.toFixed(0)+' ms')};

/* Click speed (CPS) */
let C=null;const cpEnd=()=>{C.run=false;const v=C.n/5;$('cpv').textContent=v.toFixed(1)+' CPS';$('cpn').textContent=`${C.n} clicks in 5 s · ${v<5?'Casual':v<8?'Quick':v<11?'Fast':'Elite'}. Click again to retry.`;sfx.done()};
$('cpad').onpointerdown=e=>{e.preventDefault();if(!C||!C.run){C={n:0,run:true};setTimeout(cpEnd,5000);$('cpn').textContent='Keep clicking!'}C.n++;$('cpv').textContent=C.n;sfx.spawn()};

/* Dead pixel test */
const PXC=['#000','#fff','#f00','#0f0','#00f'],px=$('px');let pi=-1;
function pxEnd(){if(pi<0)return;pi=-1;px.style.display='none';if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
function pxNext(){pi++;if(pi>=PXC.length)return pxEnd();px.style.background=PXC[pi];px.style.display='block'}
$('pxB').onclick=()=>{if(px.requestFullscreen)px.requestFullscreen().catch(()=>{});pxNext()};px.onclick=pxNext;
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)pxEnd()});

/* Eye-break timer (20-20-20), based on timestamps so it stays accurate in background tabs */
let EB=null;const fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
$('ebB').onclick=()=>{if(EB){clearInterval(EB.h);EB=null;$('ebB').textContent='Start timer';$('ebT').textContent='20:00';$('ebS').textContent='Every 20 minutes, look 20 feet away for 20 seconds.';return}
  EB={end:Date.now()+1200000,look:0};$('ebB').textContent='Stop timer';$('ebS').textContent='Timer running. Keep this tab open.';
  EB.h=setInterval(()=>{const s=Math.max(0,Math.ceil((EB.end-Date.now())/1000));$('ebT').textContent=fmt(s);if(s)return;
    if(!EB.look){EB.look=1;EB.end=Date.now()+20000;$('ebS').textContent='Look at something 20 feet away.';toast('Eye break: look 20 feet away for 20 seconds');sfx.go()}
    else{EB.look=0;EB.end=Date.now()+1200000;$('ebS').textContent='Break done. Next one in 20 minutes.';sfx.done()}},500)};
icons();
