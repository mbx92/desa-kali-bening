// Kegiatan memasak jiaozi (dari prototipe pertama), dipanggil dari desa lewat Masak.mulai(umur, selesai)
{
// ===== ANGKA TUNING: ubah di sini =====
const LV={
 3:{knead:5,roll:700,drag:false,order:false,pleats:3,tol:80,zone:[45,100],speed:16,hint:1.2},
 5:{knead:7,roll:1300,drag:true,order:false,pleats:5,tol:52,zone:[55,86],speed:17,hint:2.6},
 7:{knead:9,roll:2000,drag:true,order:true,pleats:7,tol:40,zone:[64,80],speed:22,hint:5}};
const $=i=>document.getElementById(i),cv=$('mc'),g=cv.getContext('2d'),T=Math.PI*2;
let selesai=()=>{},aktif=false;const NAMES=['Uleni','Giling','Isi','Lipat','Kukus'];
const calm=matchMedia('(prefers-reduced-motion: reduce)');
let W,H,u,ox,oy,lv=3,L=LV[3],step=-1,s={},parts=[],t=0,idle=0,joy=0,made=0,drag=null,run=null,ac=null,busy=0;
const C={x:0,y:70};
const runs=[],save=()=>{};
function size(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);
 const land=W>H;u=land?Math.min(W/760,H/530):Math.min(W/600,H/760);ox=W/2+(land&&H<=560?W*.05:0);oy=land?H/2+8*u:H*.56}
addEventListener('resize',size);size();
// ---- suara
function tone(f,d=.12,type='sine',v=.16,to){if(!window.SUARA)return;try{ac=ac||new (window.AudioContext||webkitAudioContext)();if(ac.state=='suspended')ac.resume();const o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(a).connect(ac.destination);o.start();o.stop(n+d)}catch(e){}}
const good=()=>[523,659,784].forEach((f,i)=>setTimeout(()=>tone(f,.2,'triangle'),i*90));
function speak(x){const q=window.speechSynthesis;if(!window.SUARA||!q)return;try{q.cancel();const m=new SpeechSynthesisUtterance(x);m.lang='id-ID';m.rate=.92;const v=q.getVoices().find(v=>/^id/i.test(v.lang));if(v)m.voice=v;q.speak(m)}catch(e){}}
function say(x){$('msay').textContent=x;speak(x)}
// ---- bantuan gambar
const circ=(x,y,r,f)=>{g.beginPath();g.arc(x,y,r,0,T);g.fillStyle=f;g.fill()};
const ell=(x,y,a,b,f,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,T);g.fillStyle=f;g.fill()};
const rr=(x,y,w,h,r,f)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=f;g.fill()};
const line=(p,c,w)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()};
const puff=(x,y,n,c,v=160)=>{if(calm.matches)n=Math.min(n,3);for(let i=0;i<n;i++){const a=Math.random()*T,k=v*(.4+Math.random()*.6);parts.push({x,y,vx:Math.cos(a)*k,vy:Math.sin(a)*k-60,l:.7,c,r:4+Math.random()*7})}};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// bahan
const ING=[{n:'ayam',x:-205,y:185},{n:'kubis',x:0,y:215},{n:'daun bawang',x:205,y:185}];
function food(i,x,y,k=1){g.save();g.translate(x,y);g.scale(k,k);
 if(i==0)[[-20,4],[4,-10],[20,8],[0,12],[-8,-6]].forEach(p=>{ell(p[0],p[1],15,10,'#E9A77F',p[0]);ell(p[0]-2,p[1]-3,8,4,'#F7C6A6',p[0])});
 if(i==1)[[-18,5],[14,-8],[18,10],[-2,-2],[-6,12]].forEach((p,j)=>{ell(p[0],p[1],16,11,j%2?'#A9D26B':'#CFE79A',p[0]/9);line([[p[0]-8,p[1]],[p[0]+8,p[1]]],'#F3FAD9',3)});
 if(i==2)[[-20,6],[0,-10],[18,6],[-4,10],[8,-2],[-14,-8]].forEach((p,j)=>{circ(p[0],p[1],9,j%2?'#2F9A4C':'#57B85A');circ(p[0],p[1],4,'#E9F7CF')});
 g.restore()}
function bowl(i,x,y){ell(x,y+22,58,14,'rgba(58,23,21,.18)');g.beginPath();g.moveTo(x-56,y-8);g.quadraticCurveTo(x-46,y+34,x,y+34);g.quadraticCurveTo(x+46,y+34,x+56,y-8);g.fillStyle='#fff';g.fill();line([[x-47,y+10],[x+47,y+10]],'#2F6FB0',5);ell(x,y-8,56,17,'#E3EDF3');food(i,x,y-12,1.12)}
function dumpling(x,y,k,pl,cook=0){g.save();g.translate(x,y);g.scale(k,k);ell(0,14,140,20,'rgba(58,23,21,.16)');
 g.beginPath();g.moveTo(-138,0);g.bezierCurveTo(-130,-150,130,-150,138,0);g.quadraticCurveTo(0,40,-138,0);g.fillStyle=cook?'#FFE9BF':'#FFF3DC';g.fill();g.strokeStyle='#DDBB85';g.lineWidth=5;g.stroke();
 if(cook)ell(0,-34,74,32,'rgba(120,180,80,.28)');
 for(const a of pl){const px=Math.cos(a)*118,py=Math.sin(a)*100+4;line([[px,py],[px*.72,py*.66+2]],'#C99F62',7);circ(px,py,11,'#FFF9EA')}
 g.restore()}
function nenek(x,y,k){const b=joy>0&&!calm.matches?Math.abs(Math.sin(t*10))*10:0;g.save();g.translate(x,y-b);g.scale(k,k);
 ell(0,74,82,62,'#7A4B9E');line([[-14,34],[0,52],[14,34]],'#F5D06B',6);circ(0,-76,24,'#D9DCE3');ell(0,-18,66,58,'#D9DCE3');circ(-60,4,11,'#EDBE98');circ(60,4,11,'#EDBE98');ell(0,2,58,52,'#F6CDA9');
 g.beginPath();g.moveTo(-58,-8);g.quadraticCurveTo(-46,-62,0,-60);g.quadraticCurveTo(46,-62,58,-8);g.quadraticCurveTo(30,-38,0,-38);g.quadraticCurveTo(-30,-38,-58,-8);g.fillStyle='#D9DCE3';g.fill();line([[-18,-92],[20,-66]],'#C9382A',6);
 [-23,23].forEach(e=>{circ(e,2,17,'#fff');g.beginPath();g.arc(e,2,17,0,T);g.strokeStyle='#C9382A';g.lineWidth=4;g.stroke();if(joy>0||(t%4)<.12){g.beginPath();g.arc(e,5,7,Math.PI,T);g.strokeStyle='#3A1715';g.lineWidth=4;g.stroke()}else circ(e+(drag?Math.max(-4,Math.min(4,drag.x/50)):0),3,6,'#3A1715')});line([[-6,0],[6,0]],'#C9382A',4);
 g.beginPath();g.arc(0,22,joy>0?14:11,.2,Math.PI-.2);g.strokeStyle='#A8432F';g.lineWidth=4;g.lineCap='round';g.stroke();ell(-40,22,9,6,'#F2A58E');ell(40,22,9,6,'#F2A58E');g.restore()}
function hand(x,y,dn){g.save();g.translate(x,y);g.scale(dn?.92:1,dn?.92:1);if(dn){g.beginPath();g.arc(0,0,30,0,T);g.strokeStyle='rgba(20,112,90,.75)';g.lineWidth=6;g.stroke()}
 g.rotate(-.35);g.fillStyle='#fff';g.strokeStyle='#3A1715';g.lineWidth=5;g.beginPath();g.moveTo(-11,4);g.quadraticCurveTo(0,-14,11,4);g.lineTo(12,42);g.quadraticCurveTo(48,42,50,62);g.lineTo(46,96);g.quadraticCurveTo(40,112,22,112);g.lineTo(0,112);g.quadraticCurveTo(-18,108,-28,82);g.lineTo(-36,62);g.quadraticCurveTo(-34,48,-12,64);g.closePath();g.fill();g.stroke();g.restore()}
// ---- catatan
const rec=()=>run.steps[run.steps.length-1];
const hit=()=>{idle=0;const r=rec();if(r&&r.first==null)r.first=+r.t.toFixed(1)};
const miss=x=>{const r=rec();if(r)r.miss++;tone(190,.16,'sine',.12,140);if(x)say(x)};
function win(){busy=1;joy=1.3;good();puff(C.x,C.y-40,16,'#FFC94A',260);const r=rec(),me=run;r.ok=true;r.t=+r.t.toFixed(1);setTimeout(()=>{if(run!==me||step<0)return;busy=0;go(step+1)},step==4?2300:1150)}
const pts=()=>Array.from({length:L.pleats},(_,i)=>Math.PI+Math.PI*(.1+.8*i/(L.pleats-1)));
const pp=a=>({x:C.x+Math.cos(a)*118*1.15,y:C.y+50+(Math.sin(a)*100+4)*1.15});
// ---- lima langkah
const S=[
{say:'Tepuk-tepuk adonannya!',in(){s={n:0,sq:0}},
 down(p){if(dist(p,C)>165)return;hit();s.n++;s.sq=1;tone(150+s.n*18,.14,'sine',.25,90);puff(p.x,p.y,6,'#fff');if(s.n>=L.knead)win()},
 up_(d){s.sq=Math.max(0,s.sq-d*4)},
 draw(){const k=s.n/L.knead,q=Math.sin(s.sq*Math.PI)*.2,R=96;g.save();g.translate(C.x,C.y);g.scale(1+q,1-q);ell(0,64,104,22,'rgba(58,23,21,.16)');g.beginPath();for(let i=0;i<=40;i++){const a=i/40*T,r=R+(1-k)*(Math.sin(a*5)*13+Math.sin(a*3+1)*10);g[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r*.86)}g.closePath();g.fillStyle='#FFF3DC';g.fill();g.strokeStyle='#DDBB85';g.lineWidth=5;g.stroke();ell(-30,-34,26,14,'#fff',-.4);g.restore()},
 hint(h){const d=h%.8<.35;hand(C.x+10,C.y-(d?10:45),d)}},
{say:'Giling sampai lebar!',in(){s={w:0,px:C.x,py:C.y,r:0}},
 down(p){drag=p;s.px=p.x;s.py=p.y},
 move(p,q){const d=dist(p,q);s.px=p.x;s.py=p.y;s.r+=(p.x-q.x+p.y-q.y)/18;if(Math.abs(p.x)<260&&Math.abs(p.y-C.y)<190&&s.w<L.roll){s.w+=d;if(s.w>50)hit();else idle=0;if(Math.random()<.12){tone(240+s.w/8,.06,'triangle',.05);puff(p.x,p.y,1,'#fff',70)}if(s.w>=L.roll)win()}},
 draw(){const k=Math.min(1,s.w/L.roll),R=92+k*68;ell(C.x,C.y+10,R+6,R*.8+6,'rgba(58,23,21,.14)');ell(C.x,C.y,R,R*.8,'#DDBB85');ell(C.x,C.y-4,R-4,R*.8-4,'#FFF3DC');if(!busy){g.save();g.translate(Math.max(-150,Math.min(150,s.px)),Math.max(C.y-130,Math.min(C.y+130,s.py)));rr(-190,-11,380,22,11,'#8A5220');rr(-140,-24,280,48,20,'#C98443');line([[-118,-9+Math.sin(s.r)*6],[118,-9+Math.sin(s.r)*6]],'#E8AE6C',6);g.restore()}},
 hint(h){const x=Math.sin(h*3)*80;hand(C.x+10,C.y+x,true)}},
{say:'',in(){s={in:[],fly:[],ord:L.order?[0,1,2].sort(()=>Math.random()-.5):null,card:3.5};say(lv==3?'Sentuh mangkuknya!':lv==5?'Geser isinya ke adonan!':'Ingat urutan resepnya, lalu geser!')},
 down(p){const i=ING.findIndex((b,j)=>!s.in.includes(j)&&!s.fly.some(f=>f.i==j)&&dist(p,{x:b.x,y:b.y})<78);if(i<0)return;idle=0;tone(330,.08,'triangle');if(!L.drag){hit();s.fly.push({i,k:0})}else{drag=p;s.g=i}},
 up(p){if(s.g==null)return;const i=s.g;s.g=null;if(dist(p,{x:C.x,y:C.y-30})<170&&p.y<C.y+85){if(s.ord&&s.ord[s.in.length]!=i){s.card=3;miss('Hampir! Lihat resepnya lagi.');return}hit();this.add(i)}},
 add(i){s.in.push(i);tone(420+s.in.length*110,.16,'triangle');puff(C.x,C.y-30,7,['#F7C6A6','#A9D26B','#57B85A'][i]);if(s.in.length==3)win()},
 up_(d){if(!drag||s.card>0)s.card-=d;for(const f of s.fly){f.k+=d*2.6}const f=s.fly.find(f=>f.k>=1);if(f){s.fly.splice(s.fly.indexOf(f),1);this.add(f.i)}},
 draw(){ell(C.x,C.y-24,150,106,'#DDBB85');ell(C.x,C.y-28,146,102,'#FFF3DC');s.in.forEach((i,j)=>food(i,C.x+[-32,32,0][j],C.y+[-42,-42,-16][j],1.25));ING.forEach((b,i)=>{if(s.in.includes(i)||s.g==i||s.fly.some(f=>f.i==i)){ell(b.x,b.y+22,58,14,'rgba(58,23,21,.08)');return}bowl(i,b.x,b.y+(calm.matches?0:Math.sin(t*3+i)*3))});
  for(const f of s.fly){const b=ING[f.i];food(f.i,b.x+(C.x-b.x)*f.k,b.y+(C.y-30-b.y)*f.k-Math.sin(f.k*Math.PI)*90,1.4)}
  if(s.g!=null&&drag)food(s.g,drag.x,drag.y-14,1.7);
  if(s.ord&&s.card>0){rr(-170,C.y-150,340,104,20,'#3A1715');rr(-164,C.y-144,328,92,16,'#FFC94A');s.ord.forEach((i,j)=>{const x=-108+j*108;circ(x,C.y-98,38,'#fff');food(i,x,C.y-98,1.1);if(j)line([[x-60,C.y-106],[x-52,C.y-98],[x-60,C.y-90]],'#3A1715',6)})}},
 hint(h){const i=s.ord?s.ord[s.in.length]:[0,1,2].find(j=>!s.in.includes(j)&&!s.fly.some(f=>f.i==j));if(i==null)return;const b=ING[i];if(!L.drag)hand(b.x+6,b.y-(h%.8<.35?0:30),h%.8<.35);else{const k=Math.min(1,(h%1.7)/1.1);hand(b.x+(C.x-b.x)*k,b.y+(C.y-30-b.y)*k,true)}}},
{say:'Lipat adonannya ke atas!',in(){s={f:0,fold:false,done:[]}},
 down(p){drag=p;s.y0=p.y;if(s.fold)this.pl(p);else if(lv==3&&dist(p,C)<190)s.auto=true},
 pl(p){const P=pts();const i=P.findIndex((a,j)=>!s.done.includes(j)&&dist(p,pp(a))<L.tol);if(i<0)return;if(L.order&&i!=s.done.length){if(!s.w){s.w=1;miss('Mulai dari kiri, satu per satu.');setTimeout(()=>s.w=0,900)}return}idle=0;s.done.push(i);tone(440+s.done.length*70,.13,'triangle',.2);puff(pp(P[i]).x,pp(P[i]).y,5,'#FFC94A',110);if(s.done.length==P.length)win()},
 move(p){if(s.fold)this.pl(p);else{s.f=Math.max(s.f,Math.min(1,(s.y0-p.y)/130));if(s.f>.15)hit()}},
 up(){if(!s.fold&&s.f<.75&&!s.auto)s.back=true},
 up_(d){if(s.auto){hit();s.f+=d*1.8}else if(s.back){s.f-=d*3;if(s.f<=0){s.f=0;s.back=false}}if(!s.fold&&(s.f>=.98||(s.f>=.75&&!drag))){s.fold=true;s.f=1;tone(300,.2,'sine',.2,520);say(lv==7?'Cubit lipatannya dari kiri ke kanan!':'Sentuh semua titiknya!')}},
 draw(){if(!s.fold){const k=s.f,y=C.y;g.beginPath();g.ellipse(C.x,y,158,118,0,Math.PI,T);g.fillStyle='#FFF3DC';g.fill();g.strokeStyle='#DDBB85';g.lineWidth=5;g.stroke();const e=118*(1-2*k),isi=()=>[0,1,2].forEach(i=>food(i,C.x+[-34,34,0][i],y-22+[0,0,18][i],1.2));if(e<0)isi();g.beginPath();g.ellipse(C.x,y,158,Math.abs(e),0,0,Math.PI,e<0);g.fillStyle=e<0?'#FBE6C2':'#FFF3DC';g.fill();g.stroke();if(e>=0){isi()}return}
  const P=pts();dumpling(C.x,C.y+50,1.15,s.done.map(i=>P[i]));P.forEach((a,i)=>{if(s.done.includes(i))return;const q=pp(a),nx=!L.order||i==s.done.length,r=(nx&&!calm.matches?Math.sin(t*6)*3:0)+(lv==3?28:19);circ(q.x,q.y,r+4,'#fff');circ(q.x,q.y,r,nx?'#14705A':'#9CC4B6');if(L.order){g.fillStyle='#fff';g.font='800 22px Nunito,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(i+1,q.x,q.y+1)}})},
 hint(h){if(!s.fold){const k=Math.min(1,(h%1.6)/1);hand(C.x,C.y+100-k*170,true)}else{const P=pts(),i=P.findIndex((_,j)=>!s.done.includes(j));if(i>=0){const q=pp(P[i]);hand(q.x,q.y,h%.8<.4)}}}},
{say:'',in(){s={c:0,lid:0,w:0};say(lv==3?'Tunggu hijau, lalu buka tutupnya!':'Buka tutupnya saat jarum di warna hijau!')},
 down(p){if(Math.abs(p.x)>225||p.y<-110||p.y>240||s.open)return;idle=0;if(s.c>=L.zone[0]&&s.c<=L.zone[1]){hit();s.open=true;puff(0,10,18,'#fff',220);win()}else{s.w=1;if(lv==3)tone(260,.1,'triangle');else miss(s.c<L.zone[0]?'Belum matang, sabar ya.':'Kelewat! Tunggu sebentar lagi.')}},
 up_(d){if(s.open){s.lid=Math.min(1,s.lid+d*3);return}s.w=Math.max(0,s.w-d*3);s.c+=L.speed*d;if(lv==3)s.c=Math.min(100,s.c);else if(s.c>100){s.c=25;rec().miss++}if(Math.random()<d*9*(s.c/100))parts.push({x:(Math.random()-.5)*240,y:-30,vx:(Math.random()-.5)*20,vy:-70,l:1,c:'rgba(255,255,255,.7)',r:12})},
 draw(){const j=Math.sin(s.w*20)*s.w*7;ell(0,205,200,24,'rgba(58,23,21,.2)');rr(-180,70,360,130,26,'#B87430');for(let y=92;y<190;y+=30)line([[-176,y],[176,y]],'#8A5220',5);ell(0,72,180,44,'#D99A4E');ell(0,72,160,34,'#F4D9A4');dumpling(0,86,.82,pts(),1);
  g.save();g.translate(j+s.lid*235,s.lid*-70);g.rotate(s.lid*.5);g.globalAlpha=1-s.lid*.25;g.beginPath();g.moveTo(-186,74);g.quadraticCurveTo(-170,-52,0,-58);g.quadraticCurveTo(170,-52,186,74);g.quadraticCurveTo(0,122,-186,74);g.fillStyle='#E0A55B';g.fill();g.strokeStyle='#8A5220';g.lineWidth=5;g.stroke();[-.55,0,.55].forEach(a=>line([[a*300,82-Math.abs(a)*22],[a*120,-46]],'#C98443',5));rr(-30,-84,60,30,13,'#8A5220');g.restore();
  if(!s.open){const x=-190,w=380,y=222;rr(x-8,y-8,w+16,42,21,'#3A1715');rr(x,y,w,26,13,'#F4D9A4');rr(x+w*L.zone[0]/100,y,w*(L.zone[1]-L.zone[0])/100,26,10,'#2FA36B');const q=x+w*s.c/100;g.beginPath();g.moveTo(q-15,y-24);g.lineTo(q+15,y-24);g.lineTo(q,y+8);g.closePath();g.fillStyle='#C9382A';g.fill();g.strokeStyle='#fff';g.lineWidth=4;g.stroke()}},
 hint(h){if(s.c>=L.zone[0]&&s.c<=L.zone[1])hand(0,h%.6<.3?0:-28,h%.6<.3)}}
];
function dots(){$('mdots').innerHTML=NAMES.slice(1).map((_,i)=>`<i class="${i+1==step?'on':i+1<step?'ok':''}">${i+1}</i>`).join('')}
function go(i){drag=null;idle=0;step=i;dots();if(i==5){keluar(true);return}
 run.steps.push({t:0,first:null,miss:0,ok:false});save();S[i].in();if(S[i].say)say(S[i].say)}
function mulai(l,f){selesai=f;lv=l;L=LV[l];parts=[];busy=0;joy=0;run={lv,steps:[],done:false};$('masak').hidden=false;size();aktif=true;frame.l=0;go(1);requestAnimationFrame(frame)}
function keluar(ok){step=-1;busy=0;aktif=false;run=null;try{speechSynthesis.cancel()}catch(e){}$('masak').hidden=true;selesai(ok)}
$('mhome').onclick=()=>keluar(false);
// ---- input: jari kedua (telapak) tidak mengganggu jari pertama
const P=e=>({x:(e.clientX-ox)/u,y:(e.clientY-oy)/u});let pid=null;
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(step<0||step>4||busy)return;const p=P(e);if(pid!=null&&step!=0)return;pid=e.pointerId;try{cv.setPointerCapture(pid)}catch(x){}S[step].down(p)});
cv.addEventListener('pointermove',e=>{if(e.pointerId!=pid||!drag||busy)return;const p=P(e),q=drag;drag=p;S[step]?.move?.(p,q)});
const end=e=>{if(e.pointerId!=pid)return;pid=null;if(drag&&!busy)S[step]?.up?.(P(e));drag=null};
cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);addEventListener('contextmenu',e=>e.preventDefault());
// ---- gambar latar
function back(){const ty=oy-70*u;g.fillStyle='#C9382A';g.fillRect(0,0,W,ty);g.strokeStyle='#B32C20';g.lineWidth=3;const q=64*u;for(let y=ty%q-q;y<ty;y+=q){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}for(let x=ox%q-q;x<W;x+=q){g.beginPath();g.moveTo(x,0);g.lineTo(x,ty);g.stroke()}
 g.fillStyle='#E9A24C';g.fillRect(0,ty,W,H);g.fillStyle='#B8702A';g.fillRect(0,ty,W,10*u)}
function frame(now){const d=Math.min(.05,(now-(frame.l||now))/1000);frame.l=now;t+=d;joy=Math.max(0,joy-d);
 if(step>=0){g.save();back();g.translate(ox,oy);g.scale(u,u);
  [-250,250].forEach((x,i)=>{line([[x,-400],[x,-222]],'#7A1C13',4);const w=calm.matches?0:Math.sin(t*1.5+i)*4;ell(x+w,-190,38,32,'#FFC94A');ell(x+w,-190,20,32,'#FFDB80');rr(x+w-18,-226,36,10,4,'#7A1C13');rr(x+w-18,-164,36,10,4,'#7A1C13');line([[x+w,-154],[x+w*1.5,-128]],'#7A1C13',5)});
  nenek(0,-150,.95);ell(0,C.y+46,286,158,'#B8702A');ell(0,C.y+34,286,156,'#F8D796');ell(0,C.y+34,262,138,'#FBE3B2');
  for(let i=0;i<Math.min(made,3);i++)dumpling(-228+i*18,-92-i*16,.24,pts(),1);
  const o=S[Math.min(step,4)];if(step<5&&!busy){rec().t+=d;idle+=d}o.up_?.(d);o.draw();
  for(const p of parts){p.x+=p.vx*d;p.y+=p.vy*d;p.l-=d;g.globalAlpha=Math.max(0,Math.min(1,p.l*2));circ(p.x,p.y,p.r,p.c)}g.globalAlpha=1;parts=parts.filter(p=>p.l>0);
  if(step<5&&!busy&&!drag&&idle>L.hint)o.hint(idle-L.hint);g.restore()}
 if(aktif)requestAnimationFrame(frame)}
window.Masak={mulai,lihat:()=>({step,busy,s,L,ox,oy,u,pts:pts().map(pp)})};
}
