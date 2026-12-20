// Penghubung LAN: menyediakan "room" yang sama dengan versi online, lewat WebSocket ke server.js
{
let ws,aku='',siap=false,saya={},coba=0,snap=[];const P=new Map(),fp=[],fc=[];
const buat=()=>{snap=[...P].map(([p,d])=>({peer:p,kind:'viewer',sameTab:p===aku,presence:d}));for(const f of fp)f({peers:snap})};
const ganti=y=>{siap=y;for(const f of fc)f(y)};
function sambung(){ws=new WebSocket((location.protocol=='https:'?'wss://':'ws://')+location.host+'/ws');
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.me){P.clear();aku=m.me;P.set(aku,saya);for(const[p,d]of m.semua)P.set(p,d);coba=0;buat();ws.send(JSON.stringify({d:saya}));ganti(true);return}if(m.bye)P.delete(m.p);else P.set(m.p,m.d);buat()};
 ws.onclose=()=>{if(siap){P.clear();P.set(aku,saya);buat();ganti(false)}setTimeout(sambung,Math.min(5000,500*2**coba++))}}
const room={peers:()=>snap,async presence(x){saya={...saya,...x};for(const k in saya)if(saya[k]===null)delete saya[k];if(aku)P.set(aku,saya);if(siap&&ws.readyState==1)ws.send(JSON.stringify({d:saya}))},onPeers(f){fp.push(f);queueMicrotask(()=>f({peers:snap}))},onConnection(f){fc.push(f);queueMicrotask(()=>f(siap))}};
window.claude={use:async n=>n=='room'?room:null};sambung();
// Di komputer server: tampilkan alamat dan kode QR untuk HP
addEventListener('load',async()=>{if(!/^(localhost|127\.|\[::1\])/.test(location.hostname))return;try{const{alamat}=await(await fetch('/info')).json(),a=alamat[0],k=document.getElementById('lan');if(!a){k.hidden=false;k.textContent='Sambungkan komputer ini ke WiFi supaya HP bisa ikut.';return}
 const q=qrcode(0,'M');q.addData(a);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x} ${y}h1v1h-1z`;
 k.innerHTML=`<svg viewBox="-2 -2 ${n+4} ${n+4}" role="img" aria-label="Kode QR alamat game"><path fill="#fff" d="M-2-2h${n+4}v${n+4}h-${n+4}z"/><path fill="#3A1715" d="${d}"/></svg><span>Pindai dengan HP di WiFi yang sama, atau buka<b></b></span>`;k.querySelector('b').textContent=a;k.hidden=false}catch(e){}})
}
