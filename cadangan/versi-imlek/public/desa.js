{
// ===== ANGKA TUNING =====
const JALAN=5.2, TUMBUH=5, KAMERA={y:7.6,z:11.5};          // kecepatan jalan, detik kubis tumbuh, jarak kamera
const AWAL_MATANG=4, BUTUH_KUBIS=3;                          // kubis siap petik di awal, kubis untuk sekali masak
const $=i=>document.getElementById(i),PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),calm=matchMedia('(prefers-reduced-motion: reduce)');
let R;try{R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'})}catch(e){$('start').innerHTML='<h1>Desa Nenek Lin</h1><p>Perangkat ini belum bisa menampilkan 3D. Coba buka di browser atau HP lain.</p>';throw e}
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(44,1,.1,120);
const SIANG={sky:new THREE.Color('#9BD9F0'),h:1.7,s:2.3,hc:new THREE.Color('#FFFFFF')},MALAM={sky:new THREE.Color('#1E2A5A'),h:1.45,s:.5,hc:new THREE.Color('#8FA2FF')};
scene.background=SIANG.sky.clone();scene.fog=new THREE.Fog(SIANG.sky.clone(),26,62);
const hemi=new THREE.HemisphereLight('#FFFFFF','#B9A27A',1.7),sun=new THREE.DirectionalLight('#FFF1D0',2.3);scene.add(hemi,sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:50});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;
const gm=new THREE.DataTexture(new Uint8Array([130,200,255]),3,1,THREE.RedFormat);gm.needsUpdate=true;
const TM=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm,side:THREE.DoubleSide});
const GLOW=new THREE.MeshBasicMaterial({color:'#7FB6C9'}),LAMP=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm,emissive:'#FF3A1C',emissiveIntensity:.05});
// ---- pembuat bentuk: banyak potongan digabung jadi satu mesh
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h,s=12)=>new THREE.CylinderGeometry(a,b,h,s),sph=(r,a=14,b=10)=>new THREE.SphereGeometry(r,a,b),cone=(r,h,s=12)=>new THREE.ConeGeometry(r,h,s),cap=(r,h)=>new THREE.CapsuleGeometry(r,h,4,10),tor=(r,t,a=PI*2)=>new THREE.TorusGeometry(r,t,6,16,a);
const p=(g,c,x=0,y=0,z=0,o={})=>({g,c,x,y,z,r:o.r||[0,0,0],s:o.s||[1,1,1]});
function mk(parts,mat=TM,sh=true){const P=[],N=[],C=[],m=new THREE.Matrix4(),q=new THREE.Quaternion(),c=new THREE.Color();
 for(const a of parts){const g=a.g.index?a.g.toNonIndexed():a.g.clone();m.compose(V(a.x,a.y,a.z),q.setFromEuler(new THREE.Euler(...a.r)),V(...a.s));g.applyMatrix4(m);c.set(a.c);const n=g.attributes.position.count;for(const v of g.attributes.position.array)P.push(v);for(const v of g.attributes.normal.array)N.push(v);for(let i=0;i<n;i++)C.push(c.r,c.g,c.b)}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const o=new THREE.Mesh(G,mat);o.castShadow=o.receiveShadow=sh;return o}
function roof(w,d,h){const g=new THREE.PlaneGeometry(w,d,16,12);g.rotateX(-PI/2);const a=g.attributes.position;for(let i=0;i<a.count;i++){const z=Math.abs(a.getZ(i))/(d/2),x=Math.abs(a.getX(i))/(w/2),k=Math.max(z,(x-.62)/.38);a.setY(i,h*Math.pow(1-clamp(k,0,1),1.35)+h*.42*Math.pow(x,5)*Math.pow(z,4))}g.computeVertexNormals();return g}
// ---- tabrakan
const CIR=[],BOX=[];const block=(x,z,r)=>CIR.push({x,z,r}),wall=(x,z,w,d)=>BOX.push({x,z,w:w/2,d:d/2});
// ---- tanah & latar
{const g=[p(new THREE.CircleGeometry(70,48),'#8CCB5E',0,0,0,{r:[-PI/2,0,0]})],path=(x,z,w,d,a=0)=>g.push(p(new THREE.PlaneGeometry(w,d),'#EBCF97',x,.015+g.length*.0006,z,{r:[-PI/2,0,a]})),disk=(x,z,r,c)=>g.push(p(new THREE.CircleGeometry(r,32),c,x,.02+g.length*.0006,z,{r:[-PI/2,0,0]}));
 path(0,-7,2.6,16);path(0,7,2.6,10);path(-6,-4.2,12,2.2);path(6,-4.2,12,2.2);path(-7,4.6,10,1.8,.12);path(7,5,9,1.8,-.15);disk(0,0,5.4,'#D9B97E');disk(0,0,4.9,'#F0DBAE');disk(0,0,2.6,'#E2C48C');
 for(let i=0;i<70;i++){const a=rnd(0,PI*2),r=rnd(6.5,24),x=Math.cos(a)*r,z=Math.sin(a)*r;g.push(p(new THREE.CircleGeometry(rnd(.3,.9),8),i%2?'#7EBE52':'#9AD66B',x,.008,z,{r:[-PI/2,0,0]}))}
 scene.add(mk(g,TM,false)).children.at(-1).receiveShadow=true;
 const f=[],fc=['#FF8FA8','#FFD84D','#FFFFFF','#C78BE0'];for(let i=0;i<110;i++){const a=rnd(0,PI*2),r=rnd(6.4,21),x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x)<2||Math.abs(z+4.2)<1.6||(x<-7&&x>-15&&z>2&&z<9)||Math.hypot(x-11,z-6.5)<4.6)continue;f.push(p(cyl(.02,.02,.24,4),'#4E9A3C',x,.12,z),p(sph(.1,7,5),fc[i%4],x,.27,z,{s:[1,.6,1]}),p(sph(.045,5,4),'#F2A23A',x,.32,z))}scene.add(mk(f,TM,false));
 const h=[];for(let i=0;i<15;i++){const x=-49+i*7;h.push(p(sph(8,16,10),i%2?'#6DB257':'#7CC163',x,-2.5,-31-(i%3)*3,{s:[1,.75+.22*(i%3),.7]}))}
 for(let i=0;i<9;i++)h.push(p(cone(9,15+i%3*4,6),i%2?'#8FB8CF':'#A5C9DB',-48+i*12,4,-48),p(cone(3,5,6),'#F6FBFF',-48+i*12,9.6+i%3*2,-48));
 const wy=x=>3.6+Math.sin(x*.21)*1.1;for(let x=-44;x<44;x+=2){const y=wy(x),y2=wy(x+2);h.push(p(box(2.15,2.4,1.1),'#D8C29A',x+1,(y+y2)/2,-27,{r:[0,0,Math.atan2(y2-y,2)]}),p(box(.7,.5,1.2),'#C4AB7E',x+.5,y+1.35,-27),p(box(.7,.5,1.2),'#C4AB7E',x+1.6,y2+1.3,-27))}
 for(let x=-36;x<=36;x+=14.4)h.push(p(box(2.8,4.6,2),'#CDB588',x,wy(x)+.7,-26.8),p(box(3.2,.6,2.4),'#B89C6C',x,wy(x)+3.1,-26.8),p(box(.7,.9,.2),'#5A4630',x,wy(x)+1.8,-25.75));scene.add(mk(h,TM,false))}
// ---- rumah
function rangka(w,d,wc,rc){const h=2.9,q=[p(box(w+.8,.4,d+.8),'#BDB3A4',0,.2,0),p(box(w,h,d),wc,0,h/2+.4,0),p(box(w+.1,.35,d+.1),'#8E2F22',0,h+.3,0)];
 for(const i of[-1,-.34,.34,1])q.push(p(cyl(.16,.18,h,10),'#C9382A',i*w/2,h/2+.4,d/2+.1));
 q.push(p(box(1.5,2.1,.14),'#8E2F22',0,1.45,d/2+.03),p(box(.07,2,.2),'#5E1C14',0,1.45,d/2+.05),p(sph(.07),'#FFC94A',-.16,1.4,d/2+.16),p(sph(.07),'#FFC94A',.16,1.4,d/2+.16));
 for(const i of[-1,1])q.push(p(box(1.5,1.25,.1),'#8E2F22',i*w*.335,1.9,d/2+.02),p(box(.06,1.1,.2),'#8E2F22',i*w*.335,1.9,d/2+.06),p(box(1.3,.06,.2),'#8E2F22',i*w*.335,1.9,d/2+.06),p(box(.34,1.4,.06),'#C9382A',i*1.02,1.65,d/2+.08));
 q.push(p(roof(w+2.2,d+2.4,2.1),rc,0,h+.4,0),p(box(w*.62,.26,.34),'#3F5A63',0,h+2.45,0));for(const i of[-1,1])q.push(p(sph(.24,8,6),'#FFC94A',i*w*.32,h+2.66,0));return q}
function house(x,z,w,d,wc,rc){const o=mk(rangka(w,d,wc,rc));o.position.set(x,0,z);scene.add(o);const k=new THREE.Mesh(new THREE.PlaneGeometry(1.25,1),GLOW);for(const i of[-1,1]){const n=k.clone();n.position.set(x+i*w*.335,1.9,z+d/2+.1);scene.add(n)}wall(x,z,w+1,d+.9)}
house(-9,-11,7.4,4.6,'#FBEBC8','#4F7C82');house(9,-11,7.4,4.6,'#F6D9B8','#5B6FA0');
{const q=[];for(const i of[-1,1])q.push(p(cyl(.28,.32,5,12),'#C9382A',i*2.6,2.5,0),p(box(.95,.5,.95),'#BDB3A4',i*2.6,.25,0));q.push(p(box(6.4,.4,.45),'#8E2F22',0,4.2,0),p(box(5.6,.75,.3),'#14705A',0,4.75,0),p(box(2,.6,.36),'#FFC94A',0,4.75,0),p(roof(7.8,2,1),'#E0A83A',0,5.15,0));const o=mk(q);o.position.set(0,0,-13.5);scene.add(o);block(-2.6,-13.5,.6);block(2.6,-13.5,.6)}
// ---- tokoh
const KULIT=['#F6CDA9','#E0A679','#B97A50','#8A5535'],BAJU=['#E0483A','#2F8FD0','#F2A82C','#3FA86A','#B565C9'],TOPI=['tanpa','koki','petani','naga'];
function kepala(sk,hair,kind){const q=[p(sph(.46,20,14),sk,0,0,0,{s:[1,.94,.94]}),p(sph(.09,8,6),sk,-.45,-.02,0),p(sph(.09,8,6),sk,.45,-.02,0)];
 for(const i of[-1,1])q.push(p(sph(.07,10,8),'#2A1512',i*.17,.0,.41,{s:[1,1.3,.5]}),p(sph(.024,6,5),'#FFFFFF',i*.17+.02,.035,.45),p(sph(.07,8,6),'#F29A86',i*.28,-.13,.36,{s:[1,.65,.4]}));
 q.push(p(tor(.08,.018,PI),'#9A3B2C',0,-.12,.425,{r:[0,0,PI]}),p(new THREE.SphereGeometry(.5,20,12,0,PI*2,0,PI*.5),hair,0,.05,-.05,{r:[-.32,0,0]}),p(sph(.46,16,10),hair,0,.02,-.12,{s:[1.03,.98,.9]}));
 if(kind=='cepol')for(const i of[-1,1])q.push(p(sph(.19),hair,i*.36,.42,-.05),p(tor(.13,.04),'#E0483A',i*.31,.34,-.05,{r:[PI/2,i*.6,0]}));
 if(kind=='kuncir')q.push(p(sph(.15),'#E0483A',0,.22,-.5,{s:[1,1,.5]}),p(cap(.15,.35),hair,0,-.08,-.66,{r:[.35,0,0]}));
 if(kind=='ikal')for(let i=0;i<9;i++){const a=i/9*PI*2;q.push(p(sph(.17,8,6),hair,Math.cos(a)*.36,.32+Math.sin(i*2)*.05,Math.sin(a)*.34-.1))}
 if(kind=='nenek')q.push(p(sph(.22),hair,0,.5,-.15),p(cyl(.025,.025,.7,6),'#C9382A',0,.5,-.15,{r:[0,0,1.2]}),...[-1,1].map(i=>p(tor(.13,.022),'#C9382A',i*.17,0,.45)),p(box(.1,.03,.03),'#C9382A',0,.01,.46));
 if(kind=='pak')for(const i of[-1,1])q.push(p(cap(.035,.14),hair,i*.09,-.1,.44,{r:[0,0,i*1.15]}));
 return mk(q)}
function topi(k){if(k=='koki')return mk([p(cyl(.36,.34,.26,14),'#FFFFFF',0,.5,-.04),p(sph(.3),'#FFFFFF',-.18,.74,-.04),p(sph(.3),'#FFFFFF',.18,.74,-.04),p(sph(.32),'#FFFFFF',0,.82,-.04)]);
 if(k=='petani')return mk([p(cone(.86,.5,20),'#E5C271',0,.56,-.02),p(tor(.84,.03),'#B88F3E',0,.32,-.02,{r:[PI/2,0,0]})]);
 if(k=='naga')return mk([p(sph(.54,16,10),'#E0483A',0,.2,-.12,{s:[1,.85,.95]}),p(sph(.2),'#FFC94A',0,.6,.22),...[-1,1].flatMap(i=>[p(sph(.15),'#FFFFFF',i*.24,.56,.28),p(sph(.07),'#2A1512',i*.24,.57,.41),p(cone(.1,.42,8),'#FFC94A',i*.32,.82,-.1,{r:[-.3,0,-i*.4]}),p(sph(.15),'#3FA86A',i*.5,.35,-.1)])]);return null}
function orang({sk,hair,kind,baju,celana='#4A5A8A',rok,k=1,hat}){const o=new THREE.Group(),bd=new THREE.Group();o.add(bd);
 bd.add(mk([p(rok?cone(.46,.95,16):cap(.28,.3),baju,0,rok?.78:.74,0,{s:[1,1,.85]}),p(box(.07,.34,.05),'#FFC94A',.08,.86,rok?.24:.23,{r:[rok?-.3:0,0,.25]}),p(tor(.17,.045),'#FFC94A',0,1.06,0,{r:[PI/2,0,0]})]));
 const hd=new THREE.Group();hd.position.y=1.46;hd.add(kepala(sk,hair,kind));const t=topi(hat);if(t)hd.add(t);bd.add(hd);
 const arm=i=>{const a=new THREE.Group();a.position.set(i*.31,1,0);a.add(mk([p(cap(.095,.28),baju,i*.06,-.16,0,{r:[0,0,i*.3]}),p(sph(.105,10,8),sk,i*.13,-.4,0)]));bd.add(a);return a},leg=i=>{const a=new THREE.Group();a.position.set(i*.14,.46,0);a.add(mk([p(cap(.11,.2),celana,0,-.17,0),p(sph(.14,10,8),'#3A1715',0,-.38,.05,{s:[1,.62,1.35]})]));o.add(a);return a};
 o.userData={bd,hd,aL:arm(-1),aR:arm(1),lL:leg(-1),lR:leg(1),jt:rnd(0,9)};o.scale.setScalar(k);return o}
const ac4=()=>Math.floor(Math.random()*4),gaya={rambut:ac4(),kulit:ac4(),baju:ac4(),topi:0};try{Object.assign(gaya,JSON.parse(localStorage.getItem('desa-gaya')||'{}'))}catch(e){}
const pl=new THREE.Group();scene.add(pl);let badan;
const rupa=g=>orang({sk:KULIT[g.kulit],hair:['#2A1512','#2A1512','#3B1F14','#4A2A18'][g.rambut],kind:['pendek','cepol','kuncir','ikal'][g.rambut],baju:BAJU[g.baju],hat:TOPI[g.topi]});
function buang(o){o.traverse(a=>a.geometry&&a.geometry.dispose())}
function dandan(){if(badan){pl.remove(badan);buang(badan)}badan=rupa(gaya);pl.add(badan);try{localStorage.setItem('desa-gaya',JSON.stringify(gaya))}catch(e){}}
dandan();const bawa=new THREE.Group();
const lin=orang({sk:'#F6CDA9',hair:'#D9DCE3',kind:'nenek',baju:'#7A4B9E',rok:true,k:1.12}),chen=orang({sk:'#E0A679',hair:'#2A1512',kind:'pak',baju:'#2F6FB0',k:1.28,celana:'#3A3A4A'});
lin.position.set(-7.4,0,-5.9);chen.position.set(7.6,0,-5.9);scene.add(lin,chen);const cLin={x:-7.4,z:-5.9,r:.6},cChen={x:7.6,z:-5.9,r:.6};CIR.push(cLin,cChen);
function gerak(o,sp,d){const u=o.userData;u.jt+=d*(2+sp*2.1);const a=Math.sin(u.jt*1.2)*Math.min(1,sp/3)*.75;u.lL.rotation.x=a;u.lR.rotation.x=-a;u.aL.rotation.x=u.jinjing?-.3:-a;u.aR.rotation.x=u.angkat?0:a;u.aR.rotation.z=u.lambai>0?2.5+Math.sin(t*12)*.35:u.angkat?1.4:0;u.lambai=Math.max(0,(u.lambai||0)-d);u.joget=Math.max(0,(u.joget||0)-d);u.bd.rotation.y=u.joget?Math.sin(u.joget*5)*.9:0;u.bd.rotation.z=u.joget?Math.sin(u.joget*10)*.16:0;if(u.joget){u.aL.rotation.z=-1.6+Math.sin(u.joget*10);u.aR.rotation.z=1.6+Math.sin(u.joget*10)}else u.aL.rotation.z=u.jinjing?-.3:0;u.bd.position.y=Math.abs(Math.sin(u.jt*1.2))*Math.min(1,sp/3)*.09;u.hd.rotation.z=Math.sin(u.jt*.6)*.05;u.lompat=Math.max(0,(u.lompat||0)-d*2);o.position.y=Math.sin(u.lompat*PI)*.7}
// ---- benda yang bisa disentuh
const IT=[];const add=o=>{o.r=o.r||1.9;o.s=o.s||.9;IT.push(o);return o};
// dapur luar Nenek
{const o=mk([p(box(2.6,.95,1.2),'#C77B4A',0,.47,0),p(box(2.8,.14,1.4),'#E9D3AE',0,1,0),p(box(.7,.45,.1),'#3A1715',-.6,.4,.62),p(box(.4,.2,.06),'#FF8B2E',-.6,.3,.66),p(cyl(.55,.55,.3,18),'#D99A4E',-.6,1.22,0),p(cyl(.55,.55,.3,18),'#C98443',-.6,1.53,0),p(cone(.62,.36,18),'#E0A55B',-.6,1.85,0),p(sph(.09),'#8A5220',-.6,2.05,0),p(cyl(.3,.2,.2,12),'#FFFFFF',.6,1.17,.2),p(cyl(.09,.09,.6,8),'#C98443',.75,1.15,-.3,{r:[0,0,PI/2]})]);o.position.set(-10.6,0,-6);scene.add(o);wall(-10.6,-6,3,1.6)}
// meja kerja Pak Chen
{const o=mk([p(box(2.6,.14,1.1),'#B8702A',0,.95,0),...[-1.1,1.1].flatMap(x=>[-.4,.4].map(z=>p(box(.14,.9,.14),'#8A5220',x,.45,z))),p(sph(.32,12,8),'#E0483A',-.6,1.3,0,{s:[1,.85,1]}),p(sph(.32,12,8),'#F2A82C',.15,1.3,.1,{s:[1,.85,1]}),p(cyl(.05,.05,1,6),'#D9B97E',.8,1.08,0,{r:[0,.4,PI/2]}),p(cyl(.05,.05,1,6),'#D9B97E',.85,1.1,.2,{r:[0,-.2,PI/2]})]);o.position.set(10.7,0,-6);scene.add(o);wall(10.7,-6,2.8,1.4)}
// meja bundar
const meja=mk([p(cyl(1.5,1.5,.14,28),'#B5432B',0,.85,0),p(cyl(.22,.4,.8,12),'#8E2F22',0,.4,0),p(cyl(.75,.75,.06,24),'#E9A24C',0,.95,0)]);scene.add(meja);block(0,0,1.75);
const hidang=new THREE.Group(),PIRING=[-.35,.35,0].map((x,i)=>mk([p(cyl(.3,.2,.07,14),'#FFFFFF',x,1.02,[.1,.1,-.4][i]),...[0,1,2].map(j=>p(sph(.12,10,6),'#FFF0D2',x+[-.1,.1,0][j],1.1,[.1,.1,-.4][i]+[0,0,.1][j],{s:[1.2,.75,.8]}))]));
hidang.add(...PIRING,mk([0,1,2,3,4].map(i=>p(cyl(.15,.09,.12,10),'#5FA8D8',Math.cos(i*1.256)*1.15,.98,Math.sin(i*1.256)*1.15))));hidang.visible=false;scene.add(hidang);
let piring=0;function saji(n){piring=n;hidang.visible=n>0;PIRING.forEach((o,i)=>o.visible=i<n)}
add({k:'meja',p:V(0,.9,0),r:2.6,s:1.3,f(){pl_jump();if(piring){makan();aksi(3);tulis('h',piring-1);catat('makan jiaozi');sapa(badan,piring?'Nyam, enak!':'Nyam! Jiaozinya habis. Masak lagi, yuk!')}else sapa(badan,'Mejanya kosong. Masak dengan Nenek Lin, yuk!')}});
// gong
const gong=new THREE.Group();{gong.add(mk([p(cyl(.1,.1,2.3,8),'#C9382A',-1,1.15,0),p(cyl(.1,.1,2.3,8),'#C9382A',1,1.15,0),p(box(2.5,.16,.2),'#8E2F22',0,2.3,0)]));const d=mk([p(cyl(.72,.72,.12,26),'#E8B53A',0,-.95,0,{r:[PI/2,0,0]}),p(cyl(.28,.28,.2,18),'#FFD76B',0,-.95,0,{r:[PI/2,0,0]}),p(cyl(.02,.02,.4,4),'#3A1715',-.35,-.2,0),p(cyl(.02,.02,.4,4),'#3A1715',.35,-.2,0)]);d.position.y=2.3;gong.add(d);gong.d=d;gong.position.set(3.6,0,-2.6);gong.rotation.y=-.35;scene.add(gong);block(3.6,-2.6,.9)}
add({k:'gong',p:V(3.6,1.3,-2.6),r:2,s:1.1,ef(){gong.sw=1.6;tone(98,2.2,'sine',.4,82);tone(196,1.6,'triangle',.14);puff(V(3.6,1.4,-2.4),10,'#FFD76B')},f(){this.ef();aksi(5,'gong');pl_jump();if(gelap){const usai=untai.visible;tulis('g',0);if(usai)for(let i=0;i<3;i++)tulis('t'+i,0);sapa(badan,'Selamat pagi! Hari baru!')}else{const pesta=piring>0&&tiang.every(a=>a.ada);tulis('g',pesta?2:1);if(pesta)catat('pesta');else sapa(badan,'Selamat malam, desa!')}}});
// lampion
function lampion(c='#E0483A',k=1){const o=mk([p(sph(.42,14,10),c,0,-.5,0,{s:[1,.84,1]}),p(cyl(.2,.2,.1,10),'#FFC94A',0,-.14,0),p(cyl(.2,.2,.1,10),'#FFC94A',0,-.86,0),p(cyl(.015,.015,.2,4),'#3A1715',0,-.02,0),p(cyl(.05,.02,.4,6),'#FFC94A',0,-1.1,0)],LAMP);o.scale.setScalar(k);return o}
const halo=new THREE.MeshBasicMaterial({color:'#FFB347',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
const POS=[[-4.6,3.2],[4.6,3.2],[-3.8,-3.1]],tiang=POS.map(([x,z],i)=>{const o=mk([p(cyl(.1,.14,3.6,10),'#8E2F22',0,1.8,0),p(box(1.2,.12,.12),'#8E2F22',.45,3.5,0),p(sph(.16),'#FFC94A',0,3.68,0)]);const s=x>0?-1:1;o.scale.x=s;o.position.set(x,0,z);scene.add(o);block(x,z,.45);const h=new THREE.Mesh(new THREE.CircleGeometry(2.6,24),halo);h.rotation.x=-PI/2;h.position.set(x+s*.95,.05,z);h.visible=false;scene.add(h);
 return add({k:'tiang'+i,nm:'lampion',p:V(x+s*.5,2.3,z),r:1.7,s:1.2,ada:null,hl:h,g:[x+s*.95,3.45,z],f(){if(this.ada){this.sw=1.5;tone(660+i*110,.3,'sine',.15);tulis('t'+i,this.w%3+1);return}if(!lampu){sapa(badan,'Tiang ini butuh lampion. Minta ke Pak Chen, yuk!');return}lampu--;tulis('t'+i,1+Math.floor(Math.random()*3));isiBawa();if(tiang.every(a=>a.ada))sapa(badan,'Cantik sekali!')},
  taruh(v){if(this.ada)scene.remove(this.ada);this.ada=null;this.w=v;h.visible=!!v;if(!v)return;const l=lampion(['#E0483A','#F2A82C','#B565C9'][v-1]);l.position.set(...this.g);scene.add(l);this.ada=l;if(bermain&&!diam){this.sw=1.5;nyanyi();puff(V(...this.g),12,'#FFC94A')}}})});
// kebun
{const q=[p(box(7.4,.16,5.2),'#B07A4A',0,.08,0)];for(let i=0;i<8;i++)for(const z of[-2.75,2.75])q.push(p(box(.14,.7,.14),'#FFFFFF',-3.7+i*1.057,.35,z));for(const z of[-2.75,2.75])if(z<0)q.push(p(box(7.5,.1,.08),'#FFFFFF',0,.5,z));const o=mk(q.filter(a=>!(a.z>0)));o.position.set(-11.2,0,5.6);scene.add(o)}
const DAUN=()=>mk([p(sph(.34,12,8),'#BEE07A',0,.3,0),...[0,1,2,3,4].map(i=>p(sph(.3,10,6),i%2?'#6FBF4A':'#86CF5C',Math.cos(i*1.256)*.26,.22,Math.sin(i*1.256)*.26,{s:[1,.85,.5],r:[0,-i*1.256+PI/2,0]}))]);
const PETAK=[];for(let i=0;i<6;i++){const x=-13.4+(i%3)*2.2,z=4.5+Math.floor(i/3)*2.2,tn=mk([p(cyl(.8,.9,.16,14),'#8A5A34',0,.2,0)]);tn.position.set(x,0,z);scene.add(tn);const kb=DAUN(),tu=mk([p(cyl(.03,.03,.25,5),'#4E9A3C',0,.12,0),p(sph(.1,8,5),'#7CC95A',-.09,.26,0,{s:[1.3,.5,.8]}),p(sph(.1,8,5),'#7CC95A',.09,.26,0,{s:[1.3,.5,.8]})]);for(const o of[kb,tu]){o.position.set(x,.26,z);o.visible=false;scene.add(o)}
 PETAK.push(add({k:'petak'+i,nm:'kebun',p:V(x,.5,z),r:1.35,s:.85,st:0,kb,tu,set(s){this.st=s;tu.visible=s==1||s==2;kb.visible=s==2||s==3;if(s==3){kb.scale.setScalar(1);tu.visible=false}if(s==2){this.g=0;kb.scale.setScalar(.01)}},
  f(){if(this.st==3){tulis('p'+i,0);tone(220,.18,'triangle',.25,520);puff(this.p,10,'#8A5A34');pl_jump();dapat('kubis');catat('petik kubis');if(S.tas.kubis==BUTUH_KUBIS)sapa(badan,'Sudah 3 kubis! Bisa dimasak atau dijual.');ubah()}else if(this.st==0){tulis('p'+i,1);tone(330,.15,'triangle',.2);puff(this.p,6,'#8A5A34');catat('tanam benih');sapa(badan,'Benih ditanam. Sentuh lagi untuk menyiram.')}else if(this.st==1){tulis('p'+i,2);hujan(this.p);catat('siram');for(let i=0;i<5;i++)setTimeout(()=>tone(700+Math.random()*500,.08,'sine',.08),i*70)}else sapa(badan,'Sabar, masih tumbuh.')}}))}
// kolam
{const q=[p(cyl(4.1,4.2,.2,30),'#BDB3A4',0,.08,0),p(cyl(3.7,3.7,.22,30),'#5EC1DE',0,.1,0)];for(let i=0;i<5;i++){const a=i*1.3+.4;q.push(p(cyl(.42,.42,.04,12),'#4FAE5A',Math.cos(a)*2.7,.24,Math.sin(a)*2.5));if(i%2)q.push(p(sph(.2,8,6),'#FF9DBB',Math.cos(a)*2.7,.36,Math.sin(a)*2.5,{s:[1,.8,1]}))}const o=mk(q);o.position.set(11,0,6.5);scene.add(o);block(11,6.5,4.3)}
const bebek=()=>mk([p(sph(.34,12,8),'#FFFFFF',0,.2,0,{s:[.85,.75,1.15]}),p(sph(.2,10,8),'#FFFFFF',0,.58,.28),p(cone(.1,.22,8),'#F2982C',0,.56,.5,{r:[PI/2,0,0]}),p(sph(.03,6,5),'#2A1512',-.1,.64,.42),p(sph(.03,6,5),'#2A1512',.1,.64,.42),p(cone(.14,.25,6),'#FFFFFF',0,.34,-.4,{r:[-1,0,0]})]),
ayam=()=>mk([p(sph(.26,12,8),'#E9A24C',0,.36,0,{s:[.9,.9,1.1]}),p(sph(.16,10,8),'#F2B866',0,.68,.18),p(cone(.06,.14,6),'#F2D03A',0,.67,.36,{r:[PI/2,0,0]}),p(sph(.07,6,5),'#E0483A',0,.85,.16,{s:[.5,1,1.4]}),p(cone(.14,.34,6),'#B8602A',0,.5,-.3,{r:[-.7,0,0]}),p(sph(.025,6,5),'#2A1512',-.09,.72,.29),p(sph(.025,6,5),'#2A1512',.09,.72,.29),p(cyl(.02,.02,.2,4),'#F2982C',-.08,.1,0),p(cyl(.02,.02,.2,4),'#F2982C',.08,.1,0)]),
kucing=()=>mk([p(cap(.2,.36),'#F2F2F2',0,.34,0,{r:[PI/2,0,0]}),p(sph(.24,12,10),'#F2F2F2',0,.58,.36),p(cone(.09,.18,4),'#3A3A44',-.13,.82,.34),p(cone(.09,.18,4),'#3A3A44',.13,.82,.34),p(sph(.14,8,6),'#3A3A44',.08,.46,-.12,{s:[1.1,.8,1.4]}),p(cap(.045,.4),'#3A3A44',0,.6,-.42,{r:[-.5,0,0]}),p(sph(.035,6,5),'#2A1512',-.09,.6,.57),p(sph(.035,6,5),'#2A1512',.09,.6,.57),p(sph(.03,6,5),'#F29A86',0,.53,.6),...[-.1,.1].flatMap(x=>[-.18,.18].map(z=>p(cyl(.05,.05,.24,6),'#F2F2F2',x,.12,z)))]);
const HEWAN=[];function hewan(mkf,k,x,z,rad,sp,bunyi,kolam){const o=mkf();o.position.set(x,kolam?.2:0,z);scene.add(o);const h={o,hx:x,hz:z,rad,sp,tx:x,tz:z,w:rnd(0,3),kolam};h.it=add({k,nm:k.replace(/\d/,''),p:o.position,r:kolam?99:1.6,jauh:kolam,s:.7,ef(){h.lon=1;bunyi();puff(o.position.clone().add(V(0,.6,0)),6,kolam?'#BFEAF7':'#FFFFFF')},f(){this.ef();aksi(5,k);if(k=='kucing'){h.ikut=14;sapaDi(o,'Meong!')}else{const a=rnd(0,PI*2);h.tx=h.hx+Math.cos(a)*rad;h.tz=h.hz+Math.sin(a)*rad;h.w=0;h.lari=1.5}}});HEWAN.push(h)}
const kwek=()=>{tone(420,.1,'sawtooth',.08,300);setTimeout(()=>tone(400,.12,'sawtooth',.08,280),140)},petok=()=>[0,90,180].forEach((d,i)=>setTimeout(()=>tone(700+i*120,.07,'square',.05,900),d)),meong=()=>tone(620,.4,'sawtooth',.06,380);
hewan(bebek,'bebek1',10,6,2.2,.7,kwek,1);hewan(bebek,'bebek2',12.2,7.4,1.6,.6,kwek,1);hewan(ayam,'ayam1',-3.5,8.5,2.6,1.4,petok);hewan(ayam,'ayam2',-5.6,9.5,2.4,1.3,petok);hewan(ayam,'ayam3',5.5,9,2.4,1.5,petok);hewan(kucing,'kucing',-5,-6.6,1.4,1.2,meong);
// pohon persik
const POHON=[];[[-15.5,-3],[-7.5,12.5],[7.6,12.2],[15.6,-2.5],[-17.5,10],[9.5,13],[17.5,3.5],[-11.5,13],[-17,-9],[17,-9],[-3.9,-11.5],[3.9,-11.5],[-13.9,36],[-13.9,52],[13.9,36],[-28,37],[13.9,52],[28,37]].forEach(([x,z],i)=>{const a=['#FFB3C7','#FF9DB8','#FFC6D4'],pk=i<12?i%3!=2:i>15,c=pk?a:['#5FB24C','#74C25C','#4FA043'],o=mk([p(cyl(.2,.32,1.9,8),'#8A5A34',0,.95,0),p(cyl(.1,.14,1,6),'#8A5A34',.4,1.7,0,{r:[0,0,-.8]}),p(sph(1.05,12,9),c[0],0,2.7,0),p(sph(.8,12,9),c[1],.8,2.35,.2),p(sph(.8,12,9),c[2],-.75,2.4,.1),p(sph(.7,12,9),c[2],.1,3.4,-.1)]);o.position.set(x,0,z);scene.add(o);block(x,z,.6);POHON.push(add({k:'pohon'+i,nm:'pohon',p:V(x,1.9,z),r:1.8,s:1.2,o,ef(){this.sw=1;tone(300,.3,'triangle',.12,180);puff(V(x,2.9,z),16,c[0],1);if(t>=(this.cd||0)){this.cd=t+6;for(let n=pk?1:2;n--;)buah(x,z,pk?'persik':'kayu')}},f(){this.ef();aksi(5,this.k)}}))});
{const q=[];for(let i=0;i<52;i++){const a=i/52*PI*2,r=23+Math.sin(i*5)*1.4,x=Math.cos(a)*r,z=Math.sin(a)*r;if(z<-12&&Math.abs(x)<5||z>8&&Math.abs(x)<5)continue;if(z>8){q.push(p(sph(1,10,7),i%2?'#5FAE4E':'#74C25C',x*.92,.2,z*.92,{s:[1.5,.75,1]}));continue}const c=i%3?'#5FAE4E':'#74C25C';q.push(p(cyl(.25,.35,1.6,6),'#7A5030',x,.8,z),p(sph(1.5,10,7),c,x,2.6,z),p(sph(1.05,9,6),'#86CE68',x+.7,3.4,z))}const o=mk(q);o.castShadow=false;scene.add(o)}
// rak topi
{const o=mk([p(cyl(.07,.1,2,8),'#8A5220',0,1,0),p(box(1.5,.1,.1),'#8A5220',0,1.5,0),p(cyl(.4,.45,.1,14),'#8A5220',0,.05,0)]);const a=topi('koki'),b=topi('petani'),c=topi('naga');a.scale.setScalar(.75);b.scale.setScalar(.75);c.scale.setScalar(.7);a.position.set(-.7,1.15,0);b.position.set(0,1.6,0);c.position.set(.75,1.3,0);o.add(a,b,c);o.position.set(3.4,0,6.2);scene.add(o);block(3.4,6.2,.5)}
add({k:'topi',nm:'ganti topi',p:V(3.4,1.4,6.2),r:1.7,s:1.1,f(){gaya.topi=(gaya.topi+1)%4;dandan();isiBawa();simpanS();pl_jump();tone(520,.15,'triangle',.2,780);puff(pl.position.clone().add(V(0,1.8,0)),8,'#FFC94A');sapa(badan,['Tanpa topi!','Aku koki!','Aku petani!','Aku naga! Raaa!'][gaya.topi])}});
// ---- partikel
const PN=260,pg=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.1,0),new THREE.MeshBasicMaterial(),PN);pg.frustumCulled=false;scene.add(pg);const PS=Array.from({length:PN},()=>({l:0,p:V(),v:V(),k:1,g:6})),dm=new THREE.Object3D();let pi_=0;for(let i=0;i<PN;i++)pg.setColorAt(i,new THREE.Color('#fff'));
function part(x,y,z,vx,vy,vz,l,c,k=1,gr=6){const i=pi_++%PN,a=PS[i];a.p.set(x,y,z);a.v.set(vx,vy,vz);a.l=a.m=l;a.k=k;a.g=gr;pg.setColorAt(i,new THREE.Color(c));pg.instanceColor.needsUpdate=true}
function puff(o,n,c,slow){if(calm.matches)n=Math.min(n,4);for(let i=0;i<n;i++)part(o.x+rnd(-.4,.4)*(slow?2.6:1),o.y+rnd(-.2,.3),o.z+rnd(-.4,.4)*(slow?2.6:1),rnd(-2,2)*(slow?.4:1),slow?rnd(-.5,.5):rnd(1,3.6),rnd(-2,2)*(slow?.4:1),slow?2.4:.8,c,slow?.8:1,slow?1.2:7)}
const hujan=o=>{for(let i=0;i<18;i++)setTimeout(()=>part(o.x+rnd(-.5,.5),2,o.z+rnd(-.5,.5),0,-2,0,.5,'#5EC1DE',.8,10),i*35)};
const BUAH=[];function buah(x,z,j){if(BUAH.length>15)scene.remove(BUAH.shift().o);const o=BARANG[j].m();o.scale.setScalar(1.2);const a=rnd(0,PI);o.position.set(x+Math.cos(a)*1.1,2.4,z+Math.abs(Math.sin(a))*1.1+.3);scene.add(o);BUAH.push({o,j,v:0,t:25})}
function roket(){const x=rnd(-9,9),y=rnd(8.5,13),z=rnd(-20,-15),c=['#FF5B4A','#FFD84D','#6BE3A0','#7CC4FF','#FF9DE0'][Math.floor(Math.random()*5)];tone(160,.5,'sawtooth',.05,60);const n=calm.matches?10:34;for(let i=0;i<n;i++){const a=rnd(0,PI*2),b=Math.acos(rnd(-1,1)),s=rnd(3.2,4.4);part(x,y,z,Math.cos(a)*Math.sin(b)*s,Math.cos(b)*s,Math.sin(a)*Math.sin(b)*s,1.5,c,2.1,1.6)}}
// ---- suara
let ac=null;function tone(f,d=.12,type='sine',v=.16,to){if(!window.SUARA)return;try{ac=ac||new (window.AudioContext||webkitAudioContext)();if(ac.state=='suspended')ac.resume();const o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(a).connect(ac.destination);o.start();o.stop(n+d)}catch(e){}}
const PEN=[294,330,370,440,494,587,659,740],nyanyi=()=>[587,740,880].forEach((f,i)=>setTimeout(()=>tone(f,.28,'triangle',.16),i*100));let mus=0,mi=3;
function musik(d){mus-=d;if(mus>0)return;mus=[.42,.42,.84,.42,1.26][Math.floor(Math.random()*5)];mi=clamp(mi+Math.floor(rnd(-2,3)),0,7);tone(PEN[mi],.9,'triangle',.045)}
function ucap(x){const s=window.speechSynthesis;if(!window.SUARA||!s)return;try{s.cancel();const m=new SpeechSynthesisUtterance(x);m.lang='id-ID';m.rate=.95;const v=s.getVoices().find(v=>/^id/i.test(v.lang));if(v)m.voice=v;s.speak(m)}catch(e){}}
// ---- keadaan permainan
let diam=false,bermain=false,t=0,tj=null,arahK=null,hold=null,masak=false,lampu=0,diKebun=false,gelap=false,mal=0,kembang=0,run=null,runs=[],sp=null;
try{runs=JSON.parse(localStorage.getItem('desa-runs')||'[]')}catch(e){}
const simpan=()=>{try{localStorage.setItem('desa-runs',JSON.stringify(runs.slice(-30)))}catch(e){}};
const catat=n=>{if(run)run.s[n]=(run.s[n]||0)+1};
function pl_jump(){badan.userData.lompat=1}
const makan=()=>puff(V(0,1.3,0),8,'#FFF0D2');
function sapaDi(o,x){sp={o,t:Math.max(2.8,x.length*.075)};$('sapa').textContent=x;$('sapa').hidden=false}
function sapa(o,x){sapaDi(o===badan?pl:o,x);ucap(x)}
// keranjang bambu berisi hasil panen di tangan kiri, pikulan lampion di tangan kanan
const LETAK=[[-.15,.1],[.15,.1],[0,-.15]];
const keranjang=()=>mk([p(cyl(.36,.26,.32,16),'#D9A95B',0,.16,0),p(cyl(.32,.32,.02,16),'#8A5A34',0,.325,0),p(tor(.36,.035),'#B8772F',0,.32,0,{r:[PI/2,0,0]}),p(tor(.315,.02),'#B8772F',0,.16,0,{r:[PI/2,0,0]}),p(tor(.265,.03),'#B8772F',0,.02,0,{r:[PI/2,0,0]}),p(tor(.34,.03,PI),'#B8772F',0,.32,0,{r:[0,PI/2,0]})]);
function muat(g,o,isi,nl,kr){const nk=isi.length;buang(g);g.clear();o.userData.bd.add(g);if(nk||kr){const b=keranjang();for(let i=0;i<nk;i++){const k=BARANG[JB[isi[i]]].m();k.position.set(LETAK[i][0],.3,LETAK[i][1]);b.add(k)}b.position.set(-.66,.14,.14);g.add(b)}if(nl){const b=mk([p(cyl(.035,.035,1.9,8),'#B8C46A',0,0,0,{r:[PI/2,0,0]})]);b.position.set(.74,1.1,0);for(let i=0;i<nl;i++){const l=lampion(undefined,.5);l.position.z=[.72,-.72,0][i];b.add(l)}g.add(b)}o.userData.angkat=nl?1:0;o.userData.jinjing=nk||kr?1:0}
const bawaKeranjang=()=>diKebun||isiKeranjang().length?1:0;
function isiBawa(){muat(bawa,badan,isiKeranjang(),lampu,bawaKeranjang())}
function malam(x){gelap=x;if(bermain&&!diam)tone(x?440:330,.8,'sine',.1,x?220:660)}
// penanda: rumah yang siap dibangun atau dipalu, dan tiang kosong saat membawa lampion
const dekat=()=>{const r=S.rumah;if(S.lot>=0&&(r[0]?r[1]<PALU:S.tas.kayu>=BIAYA[0].k))return RM.p;if(!lampu)return null;const a=tiang.filter(a=>!a.ada).sort((a,b)=>a.p.distanceTo(pl.position)-b.p.distanceTo(pl.position))[0];return a&&a.p};
function mulaiMasak(){masak=true;lepasAnalog();setTimeout(()=>kirim(true),0);const lama=performance.now();catat('memasak');sp=null;$('sapa').hidden=true;Masak.mulai(ok=>{masak=false;last=performance.now();if(run)run.masak=(run.masak||0)+Math.round((last-lama)/1000);if(ok){S.tas.kubis=Math.max(0,S.tas.kubis-BUTUH_KUBIS);tulis('h',3);ubah();nyanyi();pl_jump();lin.userData.lambai=2.5;catat('jiaozi matang');sapa(lin,'Jiaozinya matang! Ayo makan di meja bundar.')}kirim(true)})}
// ---- obrolan: sapaan dan cerita Imlek bergantian tiap disentuh
const CERITA={lin:['Nǐ hǎo! Petik 3 kubis di kebun, lalu kita masak jiaozi.','Nǐ hǎo artinya halo!','Saat Imlek, keluarga pulang dan makan malam bersama.','Bentuk jiaozi mirip emas zaman dulu. Lambang rezeki!'],chen:['Desa kita terang sekali! Bunyikan gong, yuk!','Merah itu warna kebahagiaan.','Menurut cerita, monster Nian takut warna merah dan suara keras.','Lampion dibuat dari bambu dan kertas.']};
const cerita=(o,k)=>{o.n=(o.n??-1)+1;sapa(o,CERITA[k][o.n%CERITA[k].length])};
add({k:'lin',nm:'Nenek Lin',p:lin.position,h:1.1,r:2.1,s:1.2,f(){lin.userData.lambai=1.6;if(S.tas.kubis>=BUTUH_KUBIS){sapa(lin,'Kubisnya segar! Ayo kita masak jiaozi!');setTimeout(()=>bermain&&!masak&&S.tas.kubis>=BUTUH_KUBIS&&mulaiMasak(),1900)}else if(S.tas.kubis)sapa(lin,`Wah, kubis! Kurang ${BUTUH_KUBIS-S.tas.kubis} lagi, ya.`);else cerita(lin,'lin')}});
add({k:'chen',nm:'Pak Chen',p:chen.position,h:1.3,r:2.1,s:1.3,f(){chen.userData.lambai=1.6;const n=tiang.filter(a=>!a.ada).length;if(!n)cerita(chen,'chen');else if(lampu)sapa(chen,'Gantung lampionnya di tiang alun-alun, ya!');else{lampu=n;isiBawa();nyanyi();pl_jump();catat('ambil lampion');sapa(chen,n>1?`Ini ${n} lampion. Gantung di tiang, ya!`:'Ini lampionnya. Gantung di tiang, ya!')}}});
// ---- pesta
const untai=new THREE.Group();{for(let i=0;i<16;i++){const a=i/16*PI*2,l=lampion(['#E0483A','#F2A82C'][i%2],.6);l.position.set(Math.cos(a)*6.2,4.1-Math.abs(Math.sin(a*4))*.35,Math.sin(a)*5);untai.add(l)}untai.visible=false;scene.add(untai)}
function pesta(){kembang=24;lin.userData.joget=chen.userData.joget=5;nyanyi();sapa(lin,'Xīnnián kuàilè! Selamat tahun baru!')}
// ===== RUMAH, KEBUN, TERNAK, DAN TOKO =====
// Tiap pemain punya satu lahan di selatan desa. Isinya (S) disimpan di perangkat pemain,
// lalu ringkasannya disiarkan supaya teman bisa melihatnya. h: harga jual, b: harga beli, d: detik.
const daun=(n,r,h,y)=>Array.from({length:n},(_,i)=>p(cone(.06,h,6),i%2?'#5DAA45':'#7CC95A',Math.cos(i/n*PI*2)*r,y,Math.sin(i/n*PI*2)*r,{r:[Math.sin(i/n*PI*2)*.5,0,-Math.cos(i/n*PI*2)*.5]}));
const BARANG={
 kubis:{n:'Kubis',h:3,m:()=>{const g=new THREE.Group(),k=DAUN();k.scale.setScalar(.45);g.add(k);return g}},
 lobak:{n:'Lobak',h:8,m:()=>mk([p(sph(.2),'#FFFFFF',0,.19,0,{s:[1,1.1,1]}),p(sph(.15),'#F3C6DA',0,.3,0),...daun(5,.07,.26,.48)])},
 wortel:{n:'Wortel',h:16,m:()=>mk([p(cone(.16,.48,12),'#F28A2E',0,.24,0,{r:[PI,0,0]}),...daun(4,.05,.26,.58)])},
 stroberi:{n:'Stroberi',h:28,m:()=>mk([p(sph(.2),'#E0384A',0,.22,0,{s:[1,1.15,1]}),...[0,1,2,3,4,5].map(i=>p(sph(.025,5,4),'#FFE08A',Math.cos(i*1.05)*.185,.2+(i%2)*.09,Math.sin(i*1.05)*.185)),...daun(5,.09,.18,.44)])},
 labu:{n:'Labu',h:55,m:()=>mk([...[0,1,2,3,4].map(i=>p(sph(.2),i%2?'#F0932B':'#E67E22',Math.cos(i*1.256)*.12,.2,Math.sin(i*1.256)*.12,{s:[1,.95,1]})),p(cyl(.035,.05,.16,6),'#4E7A35',0,.44,0,{r:[0,0,.2]})])},
 persik:{n:'Persik',h:2,m:()=>mk([p(sph(.2,10,8),'#FF9A6B',0,.2,0),p(sph(.16,8,6),'#FFC08A',-.06,.25,.06),p(sph(.08,6,4),'#4E9A3C',.05,.4,0,{s:[1.6,.4,.8]})])},
 telur:{n:'Telur',h:14,m:()=>mk([p(sph(.17),'#FFF1D6',0,.2,0,{s:[1,1.25,1]})])},
 wol:{n:'Wol',h:32,m:()=>mk([p(sph(.2),'#FFF8F0',0,.2,0),...[0,1,2,3,4,5].map(i=>p(sph(.1,8,6),'#FFFFFF',Math.cos(i*1.05)*.16,.2+(i%2)*.1,Math.sin(i*1.05)*.16))])},
 susu:{n:'Susu',h:48,m:()=>mk([p(cyl(.14,.15,.34,14),'#FFFFFF',0,.17,0),p(cyl(.07,.13,.12,14),'#FFFFFF',0,.4,0),p(cyl(.08,.08,.06,12),'#3B8FD0',0,.48,0),p(cyl(.152,.152,.1,14),'#8CC8F0',0,.18,0)])},
 kayu:{n:'Kayu',h:2,m:()=>mk([[0,.1,-.11],[0,.1,.11],[0,.28,0]].flatMap(a=>[p(cyl(.1,.1,.5,10),'#A8703C',...a,{r:[0,0,PI/2]}),p(cyl(.075,.075,.52,10),'#E8C898',...a,{r:[0,0,PI/2]})]))}};
const JB=Object.keys(BARANG);
const TANAMAN=[{j:'lobak',b:0,d:15},{j:'wortel',b:5,d:25},{j:'stroberi',b:10,d:40},{j:'labu',b:20,d:70}];
const domba=()=>mk([p(sph(.36),'#FFF8F0',0,.55,0,{s:[.9,.85,1.15]}),...[0,1,2,3,4,5,6].map(i=>p(sph(.17,8,6),'#FFFFFF',Math.cos(i*.9)*.24,.68+(i%2)*.08,Math.sin(i*.9)*.32)),p(sph(.19),'#5A4A48',0,.68,.46,{s:[.85,1,1]}),...[-1,1].flatMap(i=>[p(sph(.035,6,5),'#FFFFFF',i*.08,.73,.63),p(sph(.07,6,5),'#5A4A48',i*.2,.72,.42,{s:[1.5,.6,.8]}),...[-.2,.2].map(z=>p(cyl(.055,.055,.3,6),'#5A4A48',i*.16,.15,z))])]),
 sapi=()=>mk([p(cap(.36,.5),'#FFFFFF',0,.75,0,{r:[PI/2,0,0]}),p(sph(.2),'#3A3A44',.24,.9,.1,{s:[.8,1,1.2]}),p(sph(.2),'#3A3A44',-.22,.85,-.3,{s:[.8,1,1.1]}),p(sph(.27),'#FFFFFF',0,1.1,.66),p(sph(.17),'#F5B5A8',0,1.02,.86,{s:[1.15,.8,.8]}),p(sph(.1),'#F2A0A0',0,.42,-.15),...[-1,1].flatMap(i=>[p(sph(.04,6,5),'#2A1512',i*.13,1.18,.88),p(cone(.05,.18,6),'#E9D3AE',i*.15,1.38,.62),p(sph(.09,6,5),'#3A3A44',i*.3,1.16,.6,{s:[1.4,.6,.7]}),...[-.3,.3].map(z=>p(cyl(.08,.08,.44,8),'#FFFFFF',i*.2,.22,z))])]);
const TERNAK=[{n:'Ayam',b:30,d:45,j:'telur',m:ayam,u:()=>petok()},{n:'Domba',b:80,d:70,j:'wol',m:domba,u:()=>tone(360,.45,'sawtooth',.06,300)},{n:'Sapi',b:120,d:90,j:'susu',m:sapi,u:()=>tone(170,.7,'sawtooth',.08,120)}];
const jerami=()=>mk([0,1,2,3,4,5,6].map(i=>p(cone(.05,.5,5),i%2?'#E8C25A':'#8CC95A',(i-3)*.05,.25,(i%3-1)*.05,{r:[0,0,(3-i)*.13]})));
const BIAYA=[{k:3,b:0,n:'Bangun gubuk'},{k:6,b:60,n:'Rumah genting'},{k:10,b:150,n:'Rumah bertingkat'}]; // kayu dan koin tiap tingkat
const WDINDING=['#FBEBC8','#F6B9A8','#BFE3D0','#BBD3F2','#E3C8F0'],WATAP=['#4F7C82','#C9382A','#5B6FA0','#3F8F5A','#E0A83A'],PALU=4,MAKS_TERNAK=4,MAKS_HIAS=24;
const HIASAN=[
 {n:'Pagar',b:5,m:()=>mk([...[-.42,.42].map(x=>p(box(.12,.7,.12),'#FFFFFF',x,.35,0)),...[.25,.52].map(y=>p(box(1,.1,.07),'#FFFFFF',0,y,0))])},
 {n:'Bunga',b:5,m:()=>mk([[-.25,.1,'#FF8FA8'],[.2,.2,'#FFD84D'],[0,-.2,'#C78BE0'],[.28,-.18,'#FFFFFF']].flatMap(([x,z,c])=>[p(cyl(.025,.025,.35,5),'#4E9A3C',x,.17,z),p(sph(.14,8,6),c,x,.38,z,{s:[1,.6,1]}),p(sph(.06,6,5),'#F2A23A',x,.45,z)]))},
 {n:'Lampu taman',b:15,r:.25,m:()=>{const g=mk([p(cyl(.06,.09,1.7,8),'#8E2F22',0,.85,0),p(box(.55,.08,.08),'#8E2F22',.2,1.7,0)]),l=lampion(undefined,.5);l.position.set(.4,1.68,0);g.add(l);return g}},
 {n:'Bangku',b:20,r:.45,m:()=>mk([p(box(1,.1,.4),'#C98443',0,.42,0),p(box(1,.35,.08),'#C98443',0,.75,-.18),...[-.4,.4].map(x=>p(box(.1,.42,.36),'#8A5220',x,.21,0))])},
 {n:'Pohon bunga',b:25,r:.3,m:()=>mk([p(cyl(.09,.14,.9,8),'#8A5A34',0,.45,0),p(sph(.5),'#FFB3C7',0,1.25,0),p(sph(.36),'#FF9DB8',.32,1.1,.1),p(sph(.36),'#FFC6D4',-.3,1.15,.05)])},
 {n:'Kolam kecil',b:40,r:.45,m:()=>mk([p(cyl(.52,.55,.16,18),'#BDB3A4',0,.08,0),p(cyl(.42,.42,.17,18),'#5EC1DE',0,.09,0),p(cyl(.12,.12,.03,10),'#4FAE5A',.15,.19,.1),p(sph(.06,6,5),'#FF9DBB',.15,.23,.1)])}];
// ---- simpanan pemain
const num=(v,a,b,c=0)=>Number.isFinite(v)?clamp(v,a,b):c,bul=(v,a,b,c=0)=>Math.round(num(v,a,b,c)),larik=(x,m)=>Array.isArray(x)?x.slice(0,m):[];
const S={};
function muatS(x){x=x&&typeof x=='object'?x:{};
 S.koin=bul(x.koin,0,999999,20);S.tas={};for(const k of JB)S.tas[k]=bul(x.tas&&x.tas[k],0,999);const r=larik(x.rumah,4);S.rumah=[bul(r[0],0,3),bul(r[1],0,PALU,PALU),bul(r[2],0,4),bul(r[3],0,4)];
 const pt=larik(x.petak,6);S.petak=[];for(let i=0;i<6;i++){const a=larik(pt[i],3);S.petak.push([bul(a[0],-1,3,-1),bul(a[1],0,2),num(a[2],0,9e15)]);if(S.petak[i][0]<0)S.petak[i][1]=0} // [tanaman, 1 benih 2 disiram, waktu]
 S.ternak=larik(x.ternak,MAKS_TERNAK).map(a=>larik(a,3)).map(a=>[bul(a[0],0,2),bul(a[1],0,1),num(a[2],0,9e15)]);               // [jenis, 0 lapar 1 sudah makan, waktu]
 S.hias=larik(x.hias,MAKS_HIAS).map(a=>larik(a,3)).map(a=>[bul(a[0],0,5),num(a[1],-6,6),num(a[2],-6,6)]);S.lot=bul(x.lot,-1,7,-1)}
const bacaGaya=g=>{g=g&&typeof g=='object'?g:{};return{rambut:bul(g.rambut,0,3),kulit:bul(g.kulit,0,3),baju:bul(g.baju,0,4),topi:bul(g.topi,0,3)}};
const baca=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},tulisL=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
muatS(baca('desa-lahan'));
// P: pemain yang dipilih. Tiap perubahan dicatat dulu di browser (salinan), lalu dikirim ke server.
// Kalau server sempat mati, salinan yang lebih baru dipakai saat profil dibuka lagi.
let P=null,lokal=false,gayaUbah=false;
const api=async(u,b)=>{const c=new AbortController(),w=setTimeout(()=>c.abort(),7000);try{const r=await fetch(u,{cache:'no-store',signal:c.signal,...(b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{})}),j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(j.pesan||'Server sedang bermasalah.'),{kode:r.status});return j}catch(e){throw e.kode?e:Object.assign(Error('Server tidak menjawab. Cek WiFi, lalu coba lagi.'),{kode:0})}finally{clearTimeout(w)}};
async function kirimSimpan(p){if(p.sibuk||!p.kotor||!p.sesi)return;clearTimeout(p.tunda);p.sibuk=true;p.kotor=false;const sesi=p.sesi;let jeda=800;try{await api(`/pemain/${p.id}/simpan`,{sesi,urut:p.urut,data:p.data});p.gagal=0;if(!p.kotor)tulisL('desa-salinan-'+p.id,null)}catch(e){if(e.kode==409||e.kode==404){if(p.sesi===sesi){p.sesi=null;p.kotor=false;if(P===p&&bermain)terambil(e.message)}}else{p.kotor=true;p.gagal=(p.gagal||0)+1;jeda=3000}}
 p.sibuk=false;$('luring').hidden=!(P===p&&bermain&&p.gagal);if(p.kotor)p.tunda=setTimeout(()=>kirimSimpan(p),jeda)}
const simpanS=()=>{if(lokal)return tulisL('desa-lahan',S);const p=P;if(!p||!p.sesi)return;p.urut++;p.data=JSON.parse(JSON.stringify({...S,gaya}));tulisL('desa-salinan-'+p.id,{sesi:p.sesi,urut:p.urut,data:p.data});if(!p.kotor){p.kotor=true;if(!p.sibuk)p.tunda=setTimeout(()=>kirimSimpan(p),800)}};
// halaman ditutup atau layar HP mati: kirim sisa perubahan saat itu juga
const buruBuru=()=>{const p=P;if(p&&p.sesi&&(p.kotor||p.sibuk)&&navigator.sendBeacon)navigator.sendBeacon(`/pemain/${p.id}/simpan`,new Blob([JSON.stringify({sesi:p.sesi,urut:p.urut,data:p.data})],{type:'application/json'}))};
addEventListener('pagehide',buruBuru);document.addEventListener('visibilitychange',()=>{if(document.hidden)buruBuru()});
const tahapP=a=>a[0]<0?0:a[1]<2?1:Date.now()-a[2]>=TANAMAN[a[0]].d*1000?3:2,tahapT=a=>!a[1]?0:Date.now()-a[2]>=TERNAK[a[0]].d*1000?2:1;
const ringkasLahan=()=>S.lot<0?null:{n:S.lot,r:S.rumah,p:S.petak.map(a=>[a[0],tahapP(a)]),t:S.ternak.map(a=>[a[0],tahapT(a)]),h:S.hias};
// data dari perangkat lain selalu dibatasi dulu
function bacaLahan(o){if(!o||typeof o!='object')return null;const n=bul(o.n,0,7,-1),r=larik(o.r,4);if(n<0)return null;return{n,r:[bul(r[0],0,3),bul(r[1],0,PALU,PALU),bul(r[2],0,4),bul(r[3],0,4)],p:Array.from({length:6},(_,i)=>{const a=larik(larik(o.p,6)[i],2),j=bul(a[0],-1,3,-1);return[j,j<0?0:bul(a[1],0,3)]}),t:larik(o.t,MAKS_TERNAK).map(a=>larik(a,2)).map(a=>[bul(a[0],0,2),bul(a[1],0,2)]),h:larik(o.h,MAKS_HIAS).map(a=>larik(a,3)).map(a=>[bul(a[0],0,5),num(a[1],-6,6),num(a[2],-6,6)])}}
// setiap perubahan milik pemain lewat sini
function ubah(){simpanS();$('koin').lastElementChild.textContent=S.koin;isiBawa();segarLahan();kirim(true)}
const dapat=(j,n=1)=>{S.tas[j]=Math.min(999,S.tas[j]+n)},isiKeranjang=()=>{const a=[];for(let i=0;i<3&&a.length<3;i++)for(const k of JB)if(k!='kayu'&&S.tas[k]>i&&a.length<3)a.push(JB.indexOf(k));return a};
const bunyiKoin=()=>[880,1175].forEach((f,i)=>setTimeout(()=>tone(f,.16,'triangle',.14),i*80));
// ---- area lahan: 8 kavling, 2 baris
const KAV=[];for(const z of[32,48])for(const x of[-7,7,-21,21])KAV.push({i:KAV.length,x,z,js:{},g:{},hewan:[],cir:[],kotak:(BOX.push({x:x-2.6,z:z-3.6,w:-9,d:-9}),BOX.at(-1))});
const RX=-2.6,RZ=-3.6,PX=i=>-4.5+(i%3)*1.9,PZ=i=>1.7+Math.floor(i/3)*1.9;
{const g=[],jl=(x,z,w,d)=>g.push(p(new THREE.PlaneGeometry(w,d),'#EBCF97',x,.03+g.length*.0008,z,{r:[-PI/2,0,0]}));jl(0,17.5,2.6,16);jl(0,40,2.6,32);jl(0,40,56,2.4);jl(0,56,56,2.2);
 for(const k of KAV)g.push(p(new THREE.PlaneGeometry(12,12),'#A3D873',k.x,.026,k.z,{r:[-PI/2,0,0]}),p(new THREE.PlaneGeometry(5.6,3.8),'#D9C08C',k.x+RX,.034,k.z+RZ,{r:[-PI/2,0,0]}));scene.add(mk(g,TM,false)).children.at(-1).receiveShadow=true;
 const s=[],sm=(x,z,k=1)=>s.push(p(sph(1,10,7),s.length%2?'#5FAE4E':'#74C25C',x,.15,z,{s:[1.5*k,.7*k,k]}));for(let x=-29;x<=29;x+=2.2){if(Math.abs(x)>3)sm(x,23.6);sm(x,58.4)}for(let z=26;z<58;z+=2.6)for(const x of[-30.2,30.2]){sm(x,z);if(s.length%3==0)s.push(p(cyl(.25,.35,1.6,6),'#7A5030',x*1.07,.8,z),p(sph(1.5,10,7),'#74C25C',x*1.07,2.6,z),p(sph(1.05,9,6),'#86CE68',x*1.07+.7,3.4,z))}
 scene.add(mk(s))}
// toko Bibi Mei
const mei=orang({sk:'#F0BE95',hair:'#2A1512',kind:'cepol',baju:'#3FA86A',rok:true,k:1.1});mei.position.set(-4.6,0,12);scene.add(mei);
{const q=[p(box(3.4,.9,1),'#C77B4A',0,.45,0),p(box(3.6,.12,1.2),'#E9D3AE',0,.95,0)];for(const x of[-1.65,1.65])q.push(p(cyl(.07,.07,2.9,8),'#8E2F22',x,1.45,-.9),p(cyl(.07,.07,2.6,8),'#8E2F22',x,1.3,.5));for(let i=0;i<6;i++)q.push(p(box(.64,.1,2.1),i%2?'#FFF6E3':'#E0483A',-1.6+i*.64,2.82,-.2,{r:[.2,0,0]}));
 const o=mk(q);[['labu',-1.2],['wortel',-.6],['telur',.1],['stroberi',.65],['susu',1.2]].forEach(([k,x])=>{const b=BARANG[k].m();b.position.set(x,1,.1);o.add(b)});o.position.set(-4.6,0,13.2);scene.add(o);wall(-4.6,12.7,3.6,2)}
// ---- rumah
function rumahku([l,,dn,at]){const g=new THREE.Group(),wd=WDINDING[dn],wa=WATAP[at];
 if(l<2){g.add(mk([p(box(3.2,.2,2.6),'#BDB3A4',0,.1,0),p(box(2.8,1.7,2.2),wd,0,1.05,0),...[-1.4,1.4].flatMap(x=>[-1.1,1.1].map(z=>p(cyl(.1,.1,1.8,8),'#8A5220',x,1.1,z))),p(box(.85,1.3,.1),'#8A5220',-.5,.85,1.12),p(sph(.05),'#FFC94A',-.2,.85,1.2),p(box(.75,.65,.08),'#8A5220',.75,1.2,1.1),p(new THREE.ConeGeometry(2.45,1.35,4),wa,0,2.5,0,{r:[0,PI/4,0],s:[1,1,.85]})]));const k=new THREE.Mesh(new THREE.PlaneGeometry(.58,.48),GLOW);k.position.set(.75,1.2,1.16);g.add(k);return g}
 const q=rangka(7.4,4.6,wd,wa),jd=[[-1,1.9,2.4],[1,1.9,2.4]].map(a=>[a[0]*2.48,a[1],a[2]]);
 if(l==3){q.push(p(box(4.4,2.4,3),wd,0,5,0),p(box(4.5,.25,3.1),'#8E2F22',0,6.1,0),p(roof(6.2,5,1.6),wa,0,6.15,0),p(box(2.6,.2,.3),'#3F5A63',0,7.75,0));for(const i of[-1,1])q.push(p(box(1.2,1,.1),'#8E2F22',i*1.1,5.2,1.5));jd.push([-1.1,5.2,1.57,.8],[1.1,5.2,1.57,.8])}
 g.add(mk(q));for(const[x,y,z,s=1]of jd){const k=new THREE.Mesh(new THREE.PlaneGeometry(1.25*s,s),GLOW);k.position.set(x,y,z);g.add(k)}
 if(l==3)for(const i of[-1,1]){const a=lampion(undefined,.9);a.position.set(i*2.1,3,3);g.add(a)}g.scale.setScalar(.62);return g}
function bagian(L,k,isi,buat){const js=isi==null?'':JSON.stringify(isi);if((L.js[k]||'')===js)return false;L.js[k]=js;if(L.g[k]){scene.remove(L.g[k]);buang(L.g[k]);L.g[k]=null}if(isi!=null){const g=L.g[k]=new THREE.Group();g.position.set(L.x,0,L.z);buat(g);scene.add(g)}return true}
function gambarLahan(L,o,warna){
 bagian(L,'papan',warna||'kosong',g=>g.add(mk([p(cyl(.06,.08,1.1,8),'#8A5220',0,.55,5.5),p(box(1.1,.62,.1),'#8A5220',0,1.05,5.55),p(box(.96,.48,.1),warna||'#E9D3AE',0,1.05,5.58),...(warna?[p(box(.3,.22,.1),'#FFF6E3',0,1,5.61),p(new THREE.ConeGeometry(.26,.16,4),'#FFF6E3',0,1.18,5.61,{r:[0,PI/4,0],s:[1,1,.3]})]:[])])));
 bagian(L,'dasar',o?1:null,g=>{const q=[p(box(6,.12,4.2),'#B07A4A',-2.6,.05,2.65)];for(const[x,z,w,d]of[[3.3,-.5,4.5,0],[1.05,2.2,0,5.4],[5.55,2.2,0,5.4],[2.2,4.9,2.3,0]]){q.push(p(box(w||.07,.08,d||.07),'#FFFFFF',x,.42,z),p(box(w||.07,.08,d||.07),'#FFFFFF',x,.2,z));const n=Math.ceil((w||d)/1.1);for(let i=0;i<=n;i++)q.push(p(box(.12,.6,.12),'#FFFFFF',x+(w?(i/n-.5)*w:0),.3,z+(d?(i/n-.5)*d:0)))}q.push(p(box(1,.3,.45),'#8A5220',4.7,.15,0),p(box(.85,.1,.32),'#E8C25A',4.7,.3,0));for(let i=0;i<6;i++)q.push(p(cyl(.72,.8,.14,14),'#8A5A34',PX(i),.14,PZ(i)));g.add(mk(q))});
 if(bagian(L,'rumah',o&&o.r,g=>{if(!o.r[0]){g.add(mk([...[-1,1].flatMap(x=>[-1,1].map(z=>p(box(.14,.5,.14),'#E0483A',RX+x*1.6,.25,RZ+z*1.3))),p(box(3.2,.05,.05),'#FFFFFF',RX,.42,RZ+1.3),p(box(3.2,.05,.05),'#FFFFFF',RX,.42,RZ-1.3)]));return}
  const a=rumahku(o.r),s=(o.r[1]+1)/(PALU+1);a.scale.y*=s;a.position.set(RX,0,RZ);g.add(a);if(o.r[1]<PALU)g.add(mk([...[-2.7,2.7].flatMap(x=>[p(cyl(.07,.07,3.4,6),'#C98443',RX+x,1.7,RZ+1.9),p(cyl(.07,.07,3.4,6),'#C98443',RX+x,1.7,RZ-1.4)]),p(box(5.6,.1,.4),'#E3BE87',RX,1.5,RZ+1.9),p(box(5.6,.1,.4),'#E3BE87',RX,2.9,RZ+1.9)]))})){const l=o?o.r[0]:0;L.kotak.w=l?l<2?1.6:2.6:-9;L.kotak.d=l?l<2?1.3:1.65:-9}
 bagian(L,'kebun',o&&o.p,g=>{L.tumbuh=[];o.p.forEach(([j,s],i)=>{if(!s)return;let a;if(s==1)a=mk([p(cyl(.03,.03,.25,5),'#4E9A3C',0,.12,0),p(sph(.1,8,5),'#7CC95A',-.09,.26,0,{s:[1.3,.5,.8]}),p(sph(.1,8,5),'#7CC95A',.09,.26,0,{s:[1.3,.5,.8]})]);else{a=BARANG[TANAMAN[j].j].m();a.scale.setScalar(s==3?1.7:.8);L.tumbuh[i]=a;if(s==2)g.add(Object.assign(mk([p(cyl(.6,.6,.02,14),'#6E4526',0,.215,0)],TM,false),{}).translateX(PX(i)).translateZ(PZ(i)))}a.position.set(PX(i),.2,PZ(i));g.add(a)})});
 bagian(L,'hias',o&&o.h,g=>{CIR.splice(0,CIR.length,...CIR.filter(c=>c.L!==L));for(const[j,x,z]of o.h){const a=HIASAN[j].m();a.position.set(x,0,z);g.add(a);if(HIASAN[j].r)CIR.push({x:L.x+x,z:L.z+z,r:HIASAN[j].r,L})}});if(!o)CIR.splice(0,CIR.length,...CIR.filter(c=>c.L!==L));
 if(bagian(L,'ternak',o&&o.t.map(a=>a[0]),g=>{g.position.set(0,0,0);L.hewan=o.t.map(([j],i)=>{const b=TERNAK[j].m(),x=L.x+2.2+(i%2)*2.2,z=L.z+1.2+(i>>1)*2;b.position.set(x,0,z);b.rotation.y=rnd(0,6);g.add(b);return{j,o:b,x,z,w:rnd(0,3),s:-1,tanda:null,lon:0}})})&&!o)L.hewan=[];
 if(o)o.t.forEach(([j,s],i)=>{const h=L.hewan[i];if(h.s==s)return;h.s=s;if(h.tanda){L.g.ternak.remove(h.tanda);buang(h.tanda)}h.tanda=s==1?null:s?BARANG[TERNAK[j].j].m():jerami();if(h.tanda)L.g.ternak.add(h.tanda)})}
function segarLahan(){const isi=Array(8).fill(null);if(bermain){const dipakai=new Map();for(const a of teman.values())if(a.lahan)dipakai.set(a.lahan.n,a);
  // dua pemain memilih kavling yang sama: yang nomor urutnya lebih besar pindah
  const b=dipakai.get(S.lot);if(S.lot<0||b&&b.peer<aku()){const k=KAV.findIndex(k=>!dipakai.has(k.i));if(k>=0&&k!=S.lot){S.lot=k;simpanS();kirim(true)}}
  for(const[n,a]of dipakai)isi[n]=[a.lahan,a.baju];if(S.lot>=0)isi[S.lot]=[ringkasLahan(),BAJU[gaya.baju]]}
 KAV.forEach((L,i)=>{const n=isi[i];gambarLahan(L,n&&n[0],n&&n[1]);L.teman=!!n&&i!=S.lot});
 const L=KAV[S.lot];if(!L)return;RM.p.set(L.x+RX,1,L.z+RZ+2.5);KBN.forEach((a,i)=>a.p.set(L.x+PX(i),.5,L.z+PZ(i)));TRN.forEach((a,i)=>a.p=L.hewan[i]?L.hewan[i].o.position:JAUH)}
const JAUH=V(999,0,999);
// ---- yang bisa disentuh di lahan sendiri
const RM=add({k:'rumahku',nm:'rumahku',p:V(999,0,999),r:1.7,s:1.8,f(){const r=S.rumah;if(r[0]&&r[1]<PALU){r[1]++;tone(240,.07,'square',.12,160);setTimeout(()=>tone(520,.06,'square',.06),60);puff(this.p.clone().add(V(0,1,-.6)),8,'#E3BE87');pl_jump();catat('memalu');ubah();if(r[1]==PALU){nyanyi();puff(this.p.clone().add(V(0,2,0)),24,'#FFC94A');sapa(badan,r[0]==1?'Hore! Ini rumahku!':'Wah, rumahku makin besar!')}else sapa(badan,`Tok tok! ${PALU-r[1]} kali lagi.`)}else bangun()}});
const KBN=[0,1,2,3,4,5].map(i=>add({k:'kebunku'+i,nm:'kebunku',p:V(999,0,999),r:1.3,s:.8,f(){const a=S.petak[i],s=tahapP(a);if(!s)return benih(i);if(s==1){a[1]=2;a[2]=Date.now();hujan(this.p);catat('siram kebunku');for(let i=0;i<5;i++)setTimeout(()=>tone(700+Math.random()*500,.08,'sine',.08),i*70);return ubah()}if(s==2)return sapa(badan,`Sabar, ${Math.ceil(TANAMAN[a[0]].d-(Date.now()-a[2])/1000)} detik lagi.`);const j=TANAMAN[a[0]].j;dapat(j);S.petak[i]=[-1,0,0];tone(220,.18,'triangle',.25,520);puff(this.p,10,'#8A5A34');pl_jump();catat('panen '+BARANG[j].n.toLowerCase());sapa(badan,`Dapat ${BARANG[j].n.toLowerCase()}!`);ubah()}}));
const TRN=[0,1,2,3].map(i=>add({k:'ternakku'+i,nm:'ternakku',p:JAUH,r:1.5,s:.7,f(){const a=S.ternak[i],h=KAV[S.lot].hewan[i];if(!a||!h)return;const T=TERNAK[a[0]],s=tahapT(a);h.lon=1;T.u();if(!s){a[1]=1;a[2]=Date.now();puff(h.o.position.clone().add(V(0,.8,0)),8,'#E8C25A');catat('memberi makan');sapa(badan,'Makan yang banyak, ya!')}else if(s==2){dapat(T.j);a[1]=0;pl_jump();bunyiKoin();catat('ambil '+BARANG[T.j].n.toLowerCase());sapa(badan,`Dapat ${BARANG[T.j].n.toLowerCase()}!`)}else{puff(h.o.position.clone().add(V(0,1.2,0)),5,'#FF6F91',1);return sapa(badan,`${T.n}ku sayang!`)}ubah()}}));
for(const L of KAV)add({k:'papan'+L.i,nm:'papan rumah',p:V(L.x,.9,L.z+5.5),r:1.8,s:.8,f(){if(L.i==S.lot)bangun();else sapa(badan,L.teman?'Ini rumah temanku!':'Tanah ini masih kosong.')}});
add({k:'mei',nm:'Bibi Mei',p:V(-4.6,1.2,13.4),h:.3,r:2.2,s:1.5,f(){mei.userData.lambai=1.6;toko('Selamat datang! Mau jual atau beli?')}});
// ---- gambar barang untuk tombol, dipotret sekali dari model 3D-nya
const IKON={};function potret(G,wajah){try{const r=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true}),s=new THREE.Scene(),c=new THREE.PerspectiveCamera(30,1,.05,80),l=new THREE.DirectionalLight('#FFF1D0',2.2);r.setSize(120,120,false);l.position.set(3,6,5);s.add(new THREE.HemisphereLight('#FFFFFF','#B9A27A',1.8),l);
  for(const j in G){const o=G[j]();s.add(o);if(wajah){c.position.set(.5,1.7,3.5);c.lookAt(0,1.62,0)}else{const b=new THREE.Box3().setFromObject(o),m=b.getCenter(V()),u=b.getSize(V()).length();c.position.set(m.x+u*.8,m.y+u*.7,m.z+u*1.7);c.lookAt(m)}r.render(s,c);IKON[j]=r.domElement.toDataURL();s.remove(o);buang(o)}r.dispose();r.forceContextLoss()}catch(e){console.warn('ikon',e)}}
function ikon(k){if(!IKON.siap){IKON.siap=1;const G={koin:()=>mk([p(cyl(.4,.4,.1,24),'#FFC94A',0,.4,0,{r:[PI/2,0,0]}),p(cyl(.28,.28,.12,24),'#F0B02E',0,.4,0,{r:[PI/2,0,0]})]),dinding:()=>mk([p(box(.9,.6,.2),'#F6B9A8',0,.3,0),p(cyl(.22,.18,.4,14),'#3B8FD0',.45,.2,.4)]),atap:()=>mk([p(roof(1.6,1.2,.6),'#C9382A')]),angkat:()=>mk([p(box(.5,.5,.5),'#C98443',0,.25,0),p(cone(.3,.35,4),'#14705A',0,.95,0),p(box(.16,.3,.16),'#14705A',0,.7,0)])};
  for(const j of JB)G[j]=BARANG[j].m;TERNAK.forEach((a,i)=>G['ternak'+i]=a.m);HIASAN.forEach((a,i)=>G['hias'+i]=a.m);BIAYA.forEach((_,i)=>G['rumah'+i]=()=>rumahku([i+1,PALU,S.rumah[2],S.rumah[3]]));
potret(G)}return IKON[k]||''}
// ---- panel: daftar kartu bergambar. kartu = {i:gambar, n:nama, x:keterangan, f:aksi, off:alasan belum bisa}
let panel=false,taruh=null;
function buka(judul,pesan,isi){panel=true;tj=hold=null;lepasAnalog();for(const k in KY)delete KY[k];const e=$('panel'),y=e.hidden?0:e.scrollTop;$('judul').textContent=judul;$('pesan').textContent=pesan;$('pkoin').textContent=S.koin;
 $('kartu').replaceChildren(...isi.filter(a=>a[1].length).flatMap(([j,xs])=>{const h=document.createElement('h3'),g=document.createElement('div');h.textContent=j;g.className='kt';for(const a of xs){const b=document.createElement(a.f?'button':'div'),m=document.createElement('img'),n=document.createElement('b'),x=document.createElement('span');m.src=ikon(a.i);m.alt='';n.textContent=a.n;x.textContent=a.x||'';b.append(m,n,x);if(a.off)b.className='off';if(a.f)b.onclick=()=>{if(a.off){tone(200,.15,'triangle',.15);$('pesan').textContent=a.off;ucap(a.off);return}a.f()};g.append(b)}return[h,g]}));e.hidden=false;e.scrollTop=y}
function tutup(){panel=false;$('panel').hidden=true}
const kurang=b=>S.koin<b?`Koinnya kurang ${b-S.koin}. Jual hasil panen dulu, yuk!`:'';
function toko(pesan){const ada=JB.filter(k=>S.tas[k]>0),hasil=ada.filter(k=>k!='kayu'),semuaH=hasil.reduce((n,k)=>n+S.tas[k]*BARANG[k].h,0);
 const jual=(ks,satu)=>{let n=0;for(const k of ks){const m=satu?1:S.tas[k];n+=m*BARANG[k].h;S.tas[k]-=m}S.koin+=n;catat('berjualan');bunyiKoin();ubah();toko(`Terima kasih! Kamu dapat ${n} koin.`)};
 buka('Toko Bibi Mei',ada.length?pesan:pesan+' Belum ada barang untuk dijual.',[['Jual',[...(hasil.length?[{i:'koin',n:'Jual semua',x:`+${semuaH} koin`,f:()=>jual(hasil)}]:[]),...ada.map(k=>({i:k,n:`${BARANG[k].n} (${S.tas[k]})`,x:`+${BARANG[k].h} koin`,f:()=>jual([k],1)}))]],
 ['Beli hewan',TERNAK.map((a,i)=>({i:'ternak'+i,n:a.n,x:`${a.b} koin`,off:S.ternak.length>=MAKS_TERNAK?'Kandangmu sudah penuh.':kurang(a.b),f(){S.koin-=a.b;S.ternak.push([i,0,0]);catat('beli '+a.n.toLowerCase());a.u();ubah();toko(`${a.n} sudah ada di kandangmu. Jangan lupa diberi makan!`)}}))]])}
function benih(i){buka('Mau tanam apa?','Pilih benihnya, lalu siram.',[['Benih',TANAMAN.map((a,j)=>({i:a.j,n:BARANG[a.j].n,x:a.b?`${a.b} koin`:'Gratis',off:kurang(a.b),f(){S.koin-=a.b;S.petak[i]=[j,1,0];tutup();tone(330,.15,'triangle',.2);puff(KBN[i].p,6,'#8A5A34');catat('tanam '+BARANG[a.j].n.toLowerCase());sapa(badan,'Benih ditanam. Sentuh lagi untuk menyiram.');ubah()}}))]])}
function bangun(pesan='Rumah dan halaman ini milikmu.'){const r=S.rumah,l=r[0],B=BIAYA[l],isi=[];
 if(r[1]<PALU)isi.push(['Rumah',[{i:'rumah'+(l-1),n:'Sedang dibangun',x:'Sentuh rumahnya',off:'Tutup ini, lalu sentuh rumahnya untuk memalu.',f(){}}]]);
 else isi.push(['Rumah',[...(B?[{i:'rumah'+l,n:B.n,x:`${B.k} kayu`+(B.b?`, ${B.b} koin`:''),off:S.tas.kayu<B.k?`Kayunya kurang ${B.k-S.tas.kayu}. Goyang pohon hijau untuk dapat kayu.`:kurang(B.b),f(){S.tas.kayu-=B.k;S.koin-=B.b;r[0]++;r[1]=0;catat('bangun rumah');tutup();nyanyi();ubah();if(pl.position.distanceTo(RM.p)>6||Math.abs(pl.position.z-RM.p.z+2.5)<2.2)pl.position.set(RM.p.x,0,RM.p.z+.9);sapa(badan,'Ayo palu rumahnya! Sentuh rumahnya.')}}]:[]),...(l?[{i:'dinding',n:'Cat dinding',x:'Gratis',f(){r[2]=(r[2]+1)%5;tone(520,.1,'triangle');ubah();tutup();sapa(badan,'Warna baru!')}},{i:'atap',n:'Cat atap',x:'Gratis',f(){r[3]=(r[3]+1)%5;tone(520,.1,'triangle');ubah();tutup();sapa(badan,'Warna baru!')}}]:[])]]);
 isi.push(['Hiasan halaman',[...HIASAN.map((a,j)=>({i:'hias'+j,n:a.n,x:`${a.b} koin`,off:S.hias.length>=MAKS_HIAS?'Halamanmu sudah penuh hiasan.':kurang(a.b),f(){tutup();mulaiTaruh(j)}})),...(S.hias.length?[{i:'angkat',n:'Angkat hiasan',x:'Koin kembali',f(){tutup();mulaiTaruh(-1)}}]:[])]]);buka('Rumahku',pesan,isi)}
function bukaTas(){buka('Isi tasku','Jual hasilnya ke Bibi Mei di desa.',[['Barang',JB.filter(k=>S.tas[k]>0).map(k=>({i:k,n:BARANG[k].n,x:`${S.tas[k]} buah`}))]]);if(!JB.some(k=>S.tas[k]))$('pesan').textContent='Tasmu masih kosong. Goyang pohon atau petik hasil kebun, yuk!'}
// ---- menaruh hiasan: bayangan mengikuti langkah pemain
const sorot=new THREE.Mesh(new THREE.RingGeometry(.5,.66,24),new THREE.MeshBasicMaterial({color:'#FFFFFF',depthWrite:false}));sorot.rotation.x=-PI/2;sorot.visible=false;scene.add(sorot);
function mulaiTaruh(j){selesaiTaruh();taruh={j,o:j<0?null:HIASAN[j].m()};if(taruh.o)scene.add(taruh.o);sorot.visible=true;$('taruh').hidden=false;$('alat').hidden=true;bukaEmote(false);$('emo').hidden=true;const L=KAV[S.lot];if(Math.abs(pl.position.x-L.x)>6||Math.abs(pl.position.z-L.z)>6.8)pl.position.set(L.x+.5,0,L.z-.2);sapa(badan,j<0?'Dekati hiasan yang mau diangkat.':'Jalan ke tempat yang kamu suka.')}
function selesaiTaruh(){if(!taruh)return;if(taruh.o){scene.remove(taruh.o);buang(taruh.o)}taruh=null;sorot.visible=false;$('taruh').hidden=true;$('alat').hidden=$('emo').hidden=!bermain}
function tempatTaruh(){const L=KAV[S.lot],x=pl.position.x+Math.sin(pl.rotation.y)*1.1-L.x,z=pl.position.z+Math.cos(pl.rotation.y)*1.1-L.z;
 if(taruh.j<0){let b=-1,d=1.6;S.hias.forEach((a,i)=>{const k=Math.hypot(a[1]-x,a[2]-z);if(k<d){d=k;b=i}});return b<0?{x,z,ok:false}:{x:S.hias[b][1],z:S.hias[b][2],ok:true,i:b}}
 const X=Math.round(x*2)/2,Z=Math.round(z*2)/2,di=(a,b,c,d)=>X>a&&X<b&&Z>c&&Z<d;return{x:X,z:Z,ok:Math.abs(X)<=5.5&&Math.abs(Z)<=5.5&&!di(-5.7,.5,-5.9,-.9)&&!di(-6,.7,.2,5.1)&&!di(.7,5.9,-1,5.3)&&!(Math.abs(X)<1&&Z>4.6)&&!S.hias.some(a=>Math.hypot(a[1]-X,a[2]-Z)<.95)}}
function taruhSini(){if(!taruh)return;const a=tempatTaruh();if(!a.ok){tone(200,.15,'triangle',.15);return sapa(badan,taruh.j<0?'Belum ada hiasan di dekatku.':'Di sini tidak bisa. Coba tempat lain.')}
 if(taruh.j<0){S.koin+=HIASAN[S.hias[a.i][0]].b;S.hias.splice(a.i,1);bunyiKoin();ubah();if(!S.hias.length)selesaiTaruh();return}const H=HIASAN[taruh.j];S.koin-=H.b;S.hias.push([taruh.j,a.x,a.z]);catat('menghias rumah');tone(330,.15,'triangle',.2,500);puff(V(KAV[S.lot].x+a.x,.4,KAV[S.lot].z+a.z),8,'#FFC94A');ubah();if(S.koin<H.b||S.hias.length>=MAKS_HIAS){selesaiTaruh();sapa(badan,'Cantik sekali halamanku!')}}
$('xTaruh').onclick=selesaiTaruh;$('tutup').onclick=tutup;$('panel').onclick=e=>{if(e.target===$('panel'))tutup()};addEventListener('keydown',e=>{if(e.key=='Escape'){tutup();selesaiTaruh()}});$('tasku').onclick=bukaTas;
// tombol pulang: bolak-balik antara desa dan lahan sendiri
const diLahan=()=>pl.position.z>22;
$('pulang').onclick=()=>{const L=KAV[S.lot];if(!L)return;tj=hold=null;if(diLahan())pl.position.set(0,0,7.5);else pl.position.set(L.x+1,0,L.z+6.6);pl.rotation.y=PI;puff(pl.position.clone().add(V(0,1,0)),14,'#FFC94A');tone(440,.25,'triangle',.18,880);kamera(0,true);kirim(true)};
// ---- dijalankan tiap langkah
let cekLahan=0;
function tikLahan(d){gerak(mei,0,d);cekLahan-=d;const L=bermain&&KAV[S.lot];
 if(L&&cekLahan<0){cekLahan=.4;const o=ringkasLahan();if(JSON.stringify(o.p)!==L.js.kebun){o.p.forEach(([,s],i)=>{if(s==3&&L.tumbuh[i]){puff(KBN[i].p,8,'#BEE07A');tone(780,.2,'triangle',.14)}});segarLahan();kirim(true)}else if(o.t.some(([,s],i)=>L.hewan[i]&&L.hewan[i].s!=s)){segarLahan();kirim(true);tone(880,.2,'triangle',.12)}const kt=diLahan()?'Desa':'Rumahku',b=$('pulang').lastElementChild;if(b.textContent!=kt)b.textContent=kt}
 if(L&&L.tumbuh)S.petak.forEach((a,i)=>{if(L.tumbuh[i]&&tahapP(a)==2)L.tumbuh[i].scale.setScalar(.25+1.1*clamp((Date.now()-a[2])/1000/TANAMAN[a[0]].d,0,1))});
 for(const K of KAV){for(const h of K.hewan){const o=h.o;h.w-=d;h.lon=Math.max(0,h.lon-d*2);if(h.w<0){h.w=rnd(2,6);h.x=K.x+rnd(1.7,4.9);h.z=K.z+rnd(.4,4.3)}const x=h.x-o.position.x,z=h.z-o.position.z,n=Math.hypot(x,z);if(n>.1){const k=Math.min(n,d*.8);o.position.x+=x/n*k;o.position.z+=z/n*k;let a=Math.atan2(x,z)-o.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));o.rotation.y+=a*Math.min(1,d*5)}o.position.y=(n>.1?Math.abs(Math.sin(t*9))*.05:0)+Math.sin(h.lon*PI)*.5;if(h.tanda){h.tanda.position.set(o.position.x,[1.15,1.35,1.75][h.j]+Math.sin(t*3+h.x)*.08,o.position.z);h.tanda.rotation.y=t*1.5}}
  // rumah memendek kalau berada di antara kamera dan pemain
  const g=K.g.rumah;if(g){const z=K.z+RZ-pl.position.z,k=bermain&&z>.6&&z<12&&Math.abs(K.x+RX-pl.position.x)<4.6?.3:1;g.scale.y+=(k-g.scale.y)*Math.min(1,d*6)}}
 if(bermain)for(const b of BUAH)if(b.t>0&&b.t<24){const x=pl.position.x-b.o.position.x,z=pl.position.z-b.o.position.z,n=Math.hypot(x,z);if(n>5)continue;if(n>.7){b.o.position.x+=x/n*7*d;b.o.position.z+=z/n*7*d;continue} // barang jatuh melayang ke pemain terdekat
  b.t=-1;scene.remove(b.o);dapat(b.j);tone(660,.12,'triangle',.16,990);puff(b.o.position,5,'#FFC94A');if(b.j=='kayu'&&!S.rumah[0]&&S.tas.kayu==BIAYA[0].k)sapa(badan,'Kayunya cukup! Aku bisa bangun rumah.');ubah()}
 if(taruh){const a=tempatTaruh(),K=KAV[S.lot];sorot.position.set(K.x+a.x,.07,K.z+a.z);sorot.material.color.set(a.ok?'#FFFFFF':'#E0483A');if(taruh.o)taruh.o.position.set(K.x+a.x,.05+Math.sin(t*5)*.05,K.z+a.z)}}
function batas(o){const d=Math.hypot(o.x,o.z);if(d<=19.5)return;const a=[[o.x*19.5/d,o.z*19.5/d],[clamp(o.x,-2.4,2.4),clamp(o.z,15,26)],[clamp(o.x,-28.5,28.5),clamp(o.z,24.8,56.8)]].sort((a,b)=>Math.hypot(a[0]-o.x,a[1]-o.z)-Math.hypot(b[0]-o.x,b[1]-o.z))[0];o.x=a[0];o.z=a[1]}
// ---- masukan
const ray=new THREE.Raycaster(),pln=new THREE.Plane(V(0,1,0),0),nd=new THREE.Vector2(),tmp=V();
const tanah=e=>{nd.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(nd,cam);const o=V();if(!ray.ray.intersectPlane(pln,o)||o.distanceTo(pl.position)>40){o.copy(ray.ray.direction).setY(0).normalize().multiplyScalar(12).add(pl.position)}return o.setY(0)};
const layar=(v,h=0)=>{tmp.set(v.x,v.y+h,v.z).project(cam);return{x:(tmp.x+1)/2*innerWidth,y:(1-tmp.y)/2*innerHeight,z:tmp.z}};
function pilih(x,y){let b=null,bd=1;for(const i of IT){const s=layar(i.p,i.h||0);if(s.z>1)continue;const d=cam.position.distanceTo(i.p),rr=Math.max(34,i.s*innerHeight/(2*Math.tan(cam.fov*PI/360)*d)),k=Math.hypot(s.x-x,s.y-y)/rr;if(k<bd){bd=k;b=i}}return b}
let pid=null;const cv=$('c');
// analog: hanya saat layar mendatar. Muncul di bawah jempol, di mana saja pada sisi kiri layar.
const mendatar=matchMedia('(orientation:landscape)'),AN={x:0,z:0,id:null,cx:0,cy:0},JARI=46; // JARI: jarak geser penuh (piksel)
function geserAnalog(e){let x=(e.clientX-AN.cx)/JARI,y=(e.clientY-AN.cy)/JARI;const n=Math.hypot(x,y);if(n>1){x/=n;y/=n}$('kenop').style.transform=`translate(${x*JARI}px,${y*JARI}px)`;const m=Math.min(1,n),v=m<.16?0:.35+.65*(m-.16)/.84;AN.x=v&&x/m*v;AN.z=v&&y/m*v;if(v&&run&&run.gerak==null)run.gerak=+run.t.toFixed(1)}
function lepasAnalog(){AN.id=null;AN.x=AN.z=0;$('kenop').style.transform=$('analog').style.transform='';$('analog').classList.remove('pegang')}
function pegangAnalog(e){lepasAnalog();const b=$('analog').getBoundingClientRect(),r=b.width/2;AN.id=e.pointerId;AN.cx=clamp(e.clientX,r+6,innerWidth/2);AN.cy=clamp(e.clientY,r+6,innerHeight-r-6);$('analog').style.transform=`translate(${AN.cx-b.left-r}px,${AN.cy-b.top-r}px)`;$('analog').classList.add('pegang');geserAnalog(e)}
mendatar.addEventListener('change',()=>{lepasAnalog();pid=null;tj=hold=null});
cv.addEventListener('pointerdown',e=>{e.preventDefault();cv.focus({preventScroll:true});if(!bermain||masak||panel)return;bukaEmote(false);if(mendatar.matches){if(AN.id==null&&e.clientX<innerWidth/2){try{cv.setPointerCapture(e.pointerId)}catch(x){}pegangAnalog(e)}return}if(pid!=null)return;pid=e.pointerId;try{cv.setPointerCapture(pid)}catch(x){}const i=taruh?null:pilih(e.clientX,e.clientY);if(run&&run.gerak==null)run.gerak=+run.t.toFixed(1);if(i){tj={it:i};hold=null;cincin.position.set(i.p.x,.06,i.p.z);tone(440,.06,'sine',.08)}else{hold={e,t:0};tj={p:tanah(e)};cincin.position.copy(tj.p).setY(.06)}cincin.k=1});
cv.addEventListener('pointermove',e=>{if(e.pointerId===AN.id)return geserAnalog(e);if(e.pointerId==pid&&hold)hold.e=e});
const lepas=e=>{if(e.pointerId===AN.id)return lepasAnalog();if(e.pointerId!=pid)return;pid=null;if(hold&&hold.t>.35)tj=null;hold=null};cv.addEventListener('pointerup',lepas);cv.addEventListener('pointercancel',lepas);addEventListener('contextmenu',e=>e.preventDefault());
const KY={};addEventListener('keydown',e=>{if(!bermain||masak||panel)return;if(/^Arrow|^ $/.test(e.key))e.preventDefault();KY[e.key.toLowerCase()]=1;if(e.key==' '&&!e.repeat)lakukan()});addEventListener('keyup',e=>delete KY[e.key.toLowerCase()]);addEventListener('blur',()=>{for(const k in KY)delete KY[k];lepasAnalog()});
const cincin=new THREE.Mesh(new THREE.RingGeometry(.34,.5,24),new THREE.MeshBasicMaterial({color:'#FFFFFF',transparent:true,depthWrite:false}));cincin.rotation.x=-PI/2;cincin.k=0;scene.add(cincin);
const tanda=mk([p(cone(.32,.6,4),'#FFC94A',0,0,0,{r:[PI,0,0]}),p(box(.22,.35,.22),'#FFC94A',0,.42,0)],new THREE.MeshBasicMaterial({vertexColors:true}),false);scene.add(tanda);
function sentuh(i){tj=null;if(i.k=='lin'||i.k=='chen'){const s=pl.position.x<i.p.x-.2?-1:1;pl.position.x=i.p.x+s*1.45;pl.position.z=i.p.z+.75} // berdiri berdampingan supaya dua wajah terlihat
 const a=Math.atan2(i.p.x-pl.position.x,i.p.z-pl.position.z);if(!i.jauh)pl.rotation.y=a;catat(i.nm||i.k);i.f()}
function dorong(o,r){for(const c of CIR){const x=o.x-c.x,z=o.z-c.z,d=Math.hypot(x,z)||.01,m=c.r+r;if(d<m){o.x=c.x+x/d*m;o.z=c.z+z/d*m}}for(const b of BOX){const x=o.x-b.x,z=o.z-b.z,px=b.w+r-Math.abs(x),pz=b.d+r-Math.abs(z);if(px>0&&pz>0){if(px<pz)o.x+=Math.sign(x)*px;else o.z+=Math.sign(z)*pz}}batas(o)}
// ---- tombol aksi: mengikuti benda terdekat di depan pemain
const GB={Petik:'M4 11h16l-2 9H6zM7 11a5 6.5 0 0 1 10 0M9.5 14.500v2M14.500 14.500v2',Siram:'M12 3q6 7 6 11a6 6 0 0 1-12 0q0-4 6-11zM9.500 15q.5 2 2.500 2',Tanam:'M12 20v-9M12 12q-7 0-7-6 7 0 7 6M12 14q0-6 7-6 0 6-7 6M6 20h12',Goyang:'M12 21v-7M12 14a5.500 5.500 0 1 1 0-11 5.500 5.500 0 0 1 0 11M3 6q-2 3 0 6M21 6q2 3 0 6',Bicara:'M4 5h16v11h-9l-4 4v-4H4zM8.500 10.500h.1M12 10.500h.1M15.500 10.500h.1',Elus:'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z',Palu:'M7 4h10v5H7zM7 5Q4 5 3 8M12 9v12',Taruh:'M12 3v10M8 9.500l4 4 4-4M4 16v4h16v-4',Angkat:'M12 14V4M8 7.500l4-4 4 4M4 16v4h16v-4',
 Pakan:'M12 21V9M12 9q-3-2 0-6 3 4 0 6M12 14q-5 0-5-5 5 0 5 5M12 14q5 0 5-5-5 0-5 5M12 19q-5 0-5-5 5 0 5 5M12 19q5 0 5-5-5 0-5 5',Makan:'M3 12h18a9 8 0 0 1-18 0zM8 8q-1-2 0-4M12 8q-1-2 0-4M16 8q-1-2 0-4',Pukul:'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16M12 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4',Lampion:'M12 2v3M9 5h6M9 17h6M12 17v4M9 5a7 6.500 0 0 0 0 12M15 5a7 6.500 0 0 1 0 12M12 5v12',Topi:'M3 17h18M6 17q0-10 6-10t6 10',Rumah:'M3 12l9-8 9 8M6 10v10h12V10M10 20v-6h4v6',Lihat:'M2 12q10-13 20 0-10 13-20 0zM12 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4',Tos:'M8 13V5.500a1.500 1.500 0 0 1 3 0V11M11 4.500a1.500 1.500 0 0 1 3 0V11M14 6.500a1.500 1.500 0 0 1 3 0V15a6 6 0 0 1-6 6c-3 0-4-1.500-6.500-5.500a1.500 1.500 0 0 1 2.500-1.500L8 15'};
// nama aksi untuk sebuah benda; '' berarti sedang tidak bisa diapa-apakan
function namaAksi(i){const k=i.k;if(k.startsWith('petak'))return['Tanam','Siram','','Petik'][i.st];if(k.startsWith('kebunku'))return['Tanam','Siram','','Petik'][tahapP(S.petak[+k.slice(7)])];if(k.startsWith('ternakku')){const a=S.ternak[+k.slice(8)];return a?['Pakan','Elus','Petik'][tahapT(a)]:''}
 if(k.startsWith('pohon'))return'Goyang';if(k=='lin'||k=='chen'||k=='mei'||i.jauh)return'Bicara';if(k=='rumahku')return S.rumah[0]&&S.rumah[1]<PALU?'Palu':'Rumah';if(k.startsWith('papan'))return+k.slice(5)==S.lot?'Rumah':'Lihat';if(k.startsWith('tiang'))return'Lampion';if(k.startsWith('teman-'))return'Tos';return{gong:'Pukul',meja:'Makan',topi:'Topi'}[k]||'Elus'}
let sasaran=null,cekAksi=0,aksiKini=null;
const bidik=new THREE.Mesh(new THREE.RingGeometry(.62,.74,32),new THREE.MeshBasicMaterial({color:'#FFFFFF',transparent:true,opacity:.95,depthWrite:false}));bidik.rotation.x=-PI/2;bidik.visible=false;scene.add(bidik);
function cariSasaran(){let b=null,bs=1e9;for(const i of IT){const x=i.p.x-pl.position.x,z=i.p.z-pl.position.z,n=Math.hypot(x,z);if(n>(i.jauh?4.5:i.r+.45)||!namaAksi(i))continue;let a=Math.atan2(x,z)-pl.rotation.y;a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));
  // yang di depan didahulukan; teman, papan kosong, dan bebek paling akhir; sasaran lama sedikit diutamakan supaya tidak berkedip
  const s=n+a*.45+(i.jauh?3:i.k.startsWith('teman-')?1.2:i.k.startsWith('papan')?.5:0)-(i===sasaran?.25:0);if(s<bs){bs=s;b=i}}return b}
function segarAksi(d){cekAksi-=d;if(cekAksi<0){cekAksi=.08;const boleh=bermain&&!panel;sasaran=boleh&&!taruh?cariSasaran():null;const n=!boleh?null:taruh?(taruh.j<0?'Angkat':'Taruh'):sasaran?namaAksi(sasaran):'';if(n!==aksiKini&&n!=null){aksiKini=n;const b=$('aksi');b.classList.toggle('kosong',!n);b.setAttribute('aria-label',n||'Belum ada yang bisa disentuh');b.firstElementChild.firstElementChild.setAttribute('d',GB[n]||'M12 11a1 1 0 1 1 0 2 1 1 0 0 1 0-2');b.lastElementChild.textContent=n}}
 bidik.visible=!!sasaran&&bermain;if(sasaran){const k=sasaran.k,s=k=='meja'?2.7:k=='gong'?1.5:k=='rumahku'?1.3:1;bidik.position.set(sasaran.p.x,sasaran.jauh?.24:k.startsWith('petak')||k.startsWith('kebunku')?.3:.07,sasaran.p.z+(k=='mei'?.95:0));bidik.scale.setScalar(s*(1+Math.sin(t*5)*.05))}}
function lakukan(){if(!bermain||masak||panel)return;if(taruh)return taruhSini();const i=cariSasaran();if(!i){tone(200,.1,'triangle',.08);return}tj=hold=null;sentuh(i);cekAksi=0}
// pointerdown, bukan click: jempol kanan harus jalan walau jempol kiri masih memegang analog
const tekan=(b,f)=>{b.addEventListener('pointerdown',e=>{e.preventDefault();f()});b.addEventListener('click',e=>{if(!e.detail)f()})};
function bukaEmote(x){$('emo').classList.toggle('buka',x);$('senyum').setAttribute('aria-expanded',x)}
tekan($('aksi'),lakukan);tekan($('senyum'),()=>bukaEmote(!$('emo').classList.contains('buka')));
// ---- putaran utama
const size=()=>{const pr=Math.min(devicePixelRatio||1,1.5);R.setPixelRatio(pr);R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?56:44;cam.updateProjectionMatrix()};addEventListener('resize',size);size();
const look=V(0,1,0),cp=V(),cl=V();let last=performance.now(),macet=0,slow=0;
function langkah(d){t+=d;
 let sx=0,sz=0;const kx=(KY.arrowright||KY.d?1:0)-(KY.arrowleft||KY.a?1:0),kz=(KY.arrowdown||KY.s?1:0)-(KY.arrowup||KY.w?1:0);
 if(bermain){run.t+=d;if(hold){hold.t+=d;if(hold.t>.2)tj={p:tanah(hold.e)}}
  if(kx||kz){tj=null;const n=Math.hypot(kx,kz);sx=kx/n;sz=kz/n;if(run.gerak==null)run.gerak=+run.t.toFixed(1)}
  else if(AN.x||AN.z){tj=null;sx=AN.x;sz=AN.z}
  else if(tj){const g=tj.it?tj.it.p:tj.p,x=g.x-pl.position.x,z=g.z-pl.position.z,n=Math.hypot(x,z);if(tj.it&&n<tj.it.r)sentuh(tj.it);else if(tj.it&&tj.it.jauh)sentuh(tj.it);else if(!tj.it&&n<.15)tj=null;else{sx=x/n;sz=z/n;const k=Math.min(1,n/.5);sx*=k;sz*=k}}}
 const px=pl.position.x,pz=pl.position.z;if(sx||sz){pl.position.x+=sx*JALAN*d;pl.position.z+=sz*JALAN*d;dorong(pl.position,.4);
  // menggeser ke samping kalau menabrak lurus
  const mv=Math.hypot(pl.position.x-px,pl.position.z-pz);if(mv<JALAN*d*.35*Math.hypot(sx,sz)){macet+=d;const s=macet>1.2?-1:1;pl.position.x+=-sz*s*JALAN*d*.8;pl.position.z+=sx*s*JALAN*d*.8;dorong(pl.position,.4);if(macet>2.6&&tj){const i=tj.it;tj=null;macet=0;if(i&&Math.hypot(i.p.x-pl.position.x,i.p.z-pl.position.z)<i.r+1.4)sentuh(i)}}else macet=Math.max(0,macet-d*.5);
  const a=Math.atan2(sx,sz);let da=a-pl.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));pl.rotation.y+=da*Math.min(1,d*12);if(run)run.j+=mv}
 const kb=bermain&&Math.abs(pl.position.x+11.2)<4.4&&Math.abs(pl.position.z-5.6)<3.4||bermain&&diLahan();if(kb!=diKebun){diKebun=kb;isiBawa()} // keranjang keluar saat masuk kebun
 gerak(badan,JALAN*Math.hypot(sx,sz),d);segarAksi(d);
 for(const o of[lin,chen]){gerak(o,0,d);const x=pl.position.x-o.position.x,z=pl.position.z-o.position.z;if(Math.hypot(x,z)<6){let a=Math.atan2(x,z)-o.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));o.rotation.y+=a*d*4}else o.rotation.y*=1-d}
 gerakTeman(d);tikLahan(d);
 for(const h of HEWAN){const o=h.o;h.w-=d;h.lari=Math.max(0,(h.lari||0)-d);h.ikut=Math.max(0,(h.ikut||0)-d);let gx=h.tx,gz=h.tz,s=h.sp*(h.lari?3:1);if(h.ikut){gx=pl.position.x-Math.sin(pl.rotation.y)*1.3;gz=pl.position.z-Math.cos(pl.rotation.y)*1.3;s=4.6}else if(h.w<0){const a=rnd(0,PI*2),r=rnd(0,h.rad);h.tx=h.hx+Math.cos(a)*r;h.tz=h.hz+Math.sin(a)*r;h.w=rnd(2,6)}
  const x=gx-o.position.x,z=gz-o.position.z,n=Math.hypot(x,z);if(n>.15){const k=Math.min(s*d,n);o.position.x+=x/n*k;o.position.z+=z/n*k;if(!h.kolam)dorong(o.position,.25);const a=Math.atan2(x,z);let da=a-o.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));o.rotation.y+=da*Math.min(1,d*8);h.lk=(h.lk||0)+d*10}h.lon=Math.max(0,(h.lon||0)-d*2);o.position.y=(h.kolam?.2+Math.sin(t*2+h.hx)*.03:Math.abs(Math.sin(h.lk||0))*.05)+Math.sin(h.lon*PI)*.7}
 for(const a of PETAK)if(a.st==2){a.g+=d/TUMBUH;a.kb.scale.setScalar(clamp(a.g,.01,1));if(a.g>=1){tulis('p'+PETAK.indexOf(a),3);tone(780,.2,'triangle',.14);puff(a.p,8,'#BEE07A')}}
 for(const a of POHON){a.sw=Math.max(0,(a.sw||0)-d);a.o.rotation.z=Math.sin(t*26)*a.sw*.06;const x=a.p.x-pl.position.x,z=a.p.z-pl.position.z,k=bermain&&z>1.2&&z<12&&Math.abs(x)<4.2-z*.12?.38:1;a.o.scale.setScalar(a.o.scale.x+(k-a.o.scale.x)*Math.min(1,d*6))} // pohon mengecil kalau menutupi kamera
 for(const a of tiang)if(a.ada){a.sw=Math.max(0,(a.sw||0)-d);a.ada.rotation.z=Math.sin(t*1.6+a.p.x)*.05+Math.sin(t*9)*a.sw*.3}
 gong.sw=Math.max(0,(gong.sw||0)-d);gong.d.rotation.x=Math.sin(t*9)*gong.sw*.22;untai.children.forEach((l,i)=>l.rotation.z=Math.sin(t*1.5+i)*.08);
 for(const b of BUAH){b.t-=d;b.v-=12*d;b.o.position.y+=b.v*d;if(b.o.position.y<.05){b.o.position.y=.05;b.v=Math.abs(b.v)>1?-b.v*.45:0}if(b.t<0)scene.remove(b.o)}while(BUAH[0]&&BUAH[0].t<0)BUAH.shift();
 if(Math.random()<d*2.5)part(-11.2+rnd(-.2,.2),2.2,-6,rnd(-.2,.2),.9,0,1.5,'#FFFFFF',1.2,-.3);
 if(kembang>0&&mal>.6){kembang-=d;if(Math.random()<d*(calm.matches?.5:1.5))roket()}
 for(let i=0;i<PN;i++){const a=PS[i];if(a.l>0){a.l-=d;a.v.y-=a.g*d;a.p.addScaledVector(a.v,d);dm.position.copy(a.p);dm.scale.setScalar(Math.max(0,a.l/a.m)*a.k)}else dm.scale.setScalar(0);dm.updateMatrix();pg.setMatrixAt(i,dm.matrix)}pg.instanceMatrix.needsUpdate=true;
 // siang dan malam
 mal+=clamp((gelap?1:0)-mal,-d*.5,d*.5);scene.background.lerpColors(SIANG.sky,MALAM.sky,mal);scene.fog.color.copy(scene.background);hemi.color.lerpColors(SIANG.hc,MALAM.hc,mal);hemi.intensity=SIANG.h+(MALAM.h-SIANG.h)*mal;sun.intensity=SIANG.s+(MALAM.s-SIANG.s)*mal;LAMP.emissiveIntensity=.05+mal*.75;halo.opacity=mal*.3;GLOW.color.set('#7FB6C9').lerp(new THREE.Color('#FFD877'),mal);
 cincin.k=Math.max(0,cincin.k-d*1.6);cincin.material.opacity=cincin.k;cincin.scale.setScalar(1.6-cincin.k*.6);
 // penanda tujuan
 const g=bermain&&dekat();tanda.visible=!!g;$('arah').toggleAttribute('hidden',true);if(g){const hh=g===RM.p?3.4:4.3;tanda.position.set(g.x,hh+Math.sin(t*4)*.15,g.z);tanda.rotation.y=t*2;const s=layar(tanda.position),m=46;if(s.x<m||s.x>innerWidth-m||s.y<m||s.y>innerHeight-m||s.z>1){const a=Math.atan2(g.z-pl.position.z,g.x-pl.position.x),hw=innerWidth/2-44,hh2=innerHeight/2-84,k=Math.min(hw/Math.abs(Math.cos(a)||.01),hh2/Math.abs(Math.sin(a)||.01));$('arah').toggleAttribute('hidden',false);$('arah').style.transform=`translate(${innerWidth/2+Math.cos(a)*k}px,${innerHeight/2+Math.sin(a)*k}px) rotate(${a}rad)`}}
 if(bermain)musik(d)}
function kamera(d,j){const po=cam.aspect<1;if(!bermain){pl.rotation.y=Math.sin(t*.7)*.45;if(po){cp.set(0,2.1,pl.position.z+6.6);cl.set(0,.05,pl.position.z)}else{const x=1.75*Math.min(1.4,cam.aspect/1.9);cp.set(x,1.7,pl.position.z+5.2);cl.set(x,1.1,pl.position.z)}}
 else{const k=po?1.18:1;cp.set(pl.position.x,KAMERA.y*k,pl.position.z+KAMERA.z*k);cl.set(pl.position.x,1.1,pl.position.z-1.6);}
 const a=j?1:1-Math.exp(-d*(bermain?4.5:6));cam.position.lerp(cp,a);look.lerp(cl,a);cam.lookAt(look);sun.position.set(look.x+9,19,look.z+9);sun.target.position.copy(look)}
function frame(now){requestAnimationFrame(frame);const raw=(now-last)/1000;last=now;kirim();if(masak)return;const d=clamp(raw,0,.05)*(window.CEPAT||1);for(let k=0;k<(window.CEPAT||1);k++)langkah(d/(window.CEPAT||1));kamera(d);
 if(sp){sp.t-=d;const s=layar(sp.o.position,sp.o===pl?2.35:sp.o===lin||sp.o===chen?2.6:1.3);$('sapa').style.left=clamp(s.x,120,innerWidth-120)+'px';$('sapa').style.top=clamp(s.y,120,innerHeight)+'px';if(sp.t<0){sp=null;$('sapa').hidden=true}}
 R.render(scene,cam);slow=raw>.034?slow+1:Math.max(0,slow-1);if(slow>90&&R.shadowMap.enabled){R.shadowMap.enabled=false;TM.needsUpdate=LAMP.needsUpdate=true;R.setPixelRatio(1)}}
// ---- alur
function bersih(){lampu=0;tutup();selesaiTaruh();diKebun=gelap=untai.visible=false;kembang=0;saji(0);for(const a of tiang)a.taruh(0);for(const b of BUAH)scene.remove(b.o);BUAH.length=0;PETAK.forEach((a,i)=>a.set(i<AWAL_MATANG?3:0));isiBawa();segarLahan()}
function begin(){bermain=true;for(const a of teman.values())if(a.lahan&&a.lahan.n==S.lot)S.lot=-1;bersih();masuk();ubah();$('koin').hidden=$('alat').hidden=$('emo').hidden=$('aksi').hidden=$('analog').hidden=false;pl.position.set(teman.size?rnd(-1.5,1.5):0,0,7.5);run={at:Date.now(),t:0,j:0,gerak:null,s:{}};runs.push(run);$('start').hidden=true;$('home').hidden=$('snd').hidden=false;pl.rotation.y=PI;kirim(true);tone(520,.1,'triangle');setTimeout(()=>bermain&&sapa(badan,!S.rumah[0]?'Goyang pohon hijau untuk dapat kayu, lalu bangun rumah!':teman.size?'Halo, teman-teman!':'Ayo main di desa!'),700)}
function home(){if(run){simpan()}if(P)kirimSimpan(P);$('luring').hidden=true;bermain=false;bersih();pl.position.set(0,0,7.5);run=null;lepasAnalog();bukaEmote(false);sasaran=null;bidik.visible=false;$('aksi').hidden=$('analog').hidden=$('emo').hidden=$('koin').hidden=$('alat').hidden=$('sapa').hidden=true;sp=null;pid=null;tj=hold=null;kirim(true);$('start').hidden=false;$('home').hidden=$('snd').hidden=true;pl.rotation.y=0;try{speechSynthesis.cancel()}catch(e){}}
setInterval(()=>run&&simpan(),5000);
// ---- pilih pemain
const info=x=>{$('pinfo').textContent=x;$('pinfo').hidden=!x};
function tampilAwal(pilih){$('pilih').hidden=!pilih;$('siap').hidden=pilih;$('ganti').hidden=lokal||pilih}
function pakaiPemain(a){P={id:a.id,nama:a.nama,sesi:null,urut:0,kotor:false};gayaUbah=false;if(a.gaya)Object.assign(gaya,bacaGaya(a.gaya));dandan();isiBawa();tulisL('desa-pemain',a.id);$('halo').textContent=`Halo, ${a.nama}! Dandani tokohmu, lalu main.`;info('');tampilAwal(false)}
async function daftarPemain(otomatis){try{const xs=await api('/pemain'),ini=otomatis&&xs.find(a=>a.id===baca('desa-pemain'));if(ini)return pakaiPemain(ini);tampilAwal(true);const G={};xs.forEach(a=>{const gy=bacaGaya(a.gaya);a.f='w'+JSON.stringify(gy);if(!IKON[a.f])G[a.f]=()=>rupa(gy)});if(Object.keys(G).length)potret(G,true);
  const kartu=(gb,n,x,f)=>{const b=document.createElement('button'),i=document.createElement(gb?'img':'i'),t=document.createElement('b'),k=document.createElement('span');if(gb){i.src=gb;i.alt=''}else i.textContent='+';t.textContent=n;k.textContent=x;b.append(i,t,k);b.onclick=f;return b};
  $('daftar').replaceChildren(...xs.map(a=>kartu(IKON[a.f],a.nama,`${bul(a.koin,0,999999,20)} koin`,()=>pakaiPemain(a))),kartu('','Pemain baru','',()=>{$('baru').hidden=false;$('nama').focus()}));$('baru').hidden=xs.length>0;info('')
 }catch(e){if(e.kode==501||e.kode==404){lokal=true;$('halo').textContent='Dandani tokohmu, lalu bangun rumahmu di desa.';return tampilAwal(false)}tampilAwal(true);info(e.message);clearTimeout(daftarPemain.t);daftarPemain.t=setTimeout(()=>!bermain&&!P&&daftarPemain(otomatis),4000)}}
$('baru').onsubmit=async e=>{e.preventDefault();const b=$('baru').querySelector('button');if(b.disabled)return;b.disabled=true;try{
  // progres lama di perangkat ini (sebelum ada database) ikut pindah ke pemain pertama yang dibuat
  const lama=baca('desa-lahan');muatS(lama);const a=await api('/pemain',{nama:$('nama').value,data:{...S,gaya}});if(lama){tulisL('desa-lahan-lama',lama);tulisL('desa-lahan',null)}$('nama').value='';$('nama').blur();pakaiPemain({...a,gaya})}catch(e){info(e.message)}b.disabled=false};
$('ganti').onclick=()=>{P=null;daftarPemain(false)};
function terambil(x){if(masak)$('mhome').click();home();P=null;daftarPemain(false).then(()=>info(x))}
let membuka=false;$('mulai').onclick=async()=>{if(lokal)return begin();if(membuka||!P)return;membuka=true;info('');const p=P;try{const r=await api(`/pemain/${p.id}/buka`,{}),c=baca('desa-salinan-'+p.id),d=c&&c.sesi===r.sesiLama&&c.urut>r.urutLama?c.data:r.data;if(P!==p)return;muatS(d);if(!gayaUbah&&d.gaya)Object.assign(gaya,bacaGaya(d.gaya));gayaUbah=false;dandan();p.sesi=r.sesi;p.urut=0;begin()}catch(e){info(e.message);if(e.kode==404){P=null;daftarPemain(false).then(()=>info(e.message))}}finally{membuka=false}};
document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const k=b.dataset.d;gaya[k]=(gaya[k]+1)%{rambut:4,kulit:4,baju:5,topi:4}[k];gayaUbah=true;dandan();isiBawa();pl_jump();kirim(true);tone(440,.1,'triangle',.16,660)});
$('home').onclick=home;
$('snd').onclick=()=>{window.SUARA=!window.SUARA;$('wav').setAttribute('d',window.SUARA?'M17 9q3 3 0 6':'M17 9l5 6M22 9l-5 6');if(!window.SUARA)try{speechSynthesis.cancel()}catch(e){}};
const ringkas=()=>{if(!runs.length)return null;const r=runs.reduce((x,y)=>y.t>=x.t?y:x),mn=s=>Math.floor(s/60)+' mnt '+Math.round(s%60)+' dtk',top=Object.entries(r.s).sort((x,y)=>y[1]-x[1]);return{n:runs.length,b:[['Main terlama',mn(r.t+(r.masak||0))],['Mulai bergerak setelah',r.gerak==null?'belum':r.gerak+' dtk'],['Hal berbeda yang dicoba',top.length],['Jarak jalan',Math.round(r.j)+' m'],['Paling disukai',top.slice(0,3).map(x=>x[0]+' '+x[1]+'x').join(', ')||'belum ada'],...(r.bersama?[['Main bersama',mn(r.bersama)+', '+(r.maks||1)+' teman']]:[])]}};
$('toNote').onclick=()=>{const x=ringkas();$('log').innerHTML=x?`<h3>Main ${x.n} kali</h3><table>${x.b.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>`:'<p>Belum ada permainan. Catatan muncul setelah anak bermain di HP ini.</p>';$('copy').textContent='Salin catatan';$('note').hidden=false};$('close').onclick=()=>$('note').hidden=true;
$('copy').onclick=()=>{const c=ringkas(),x=c?`Main ${c.n}x\n`+c.b.map(r=>`- ${r[0]}: ${r[1]}`).join('\n'):'Belum ada permainan';Promise.resolve().then(()=>{if(navigator.clipboard)return navigator.clipboard.writeText(x);const a=document.createElement('textarea');a.value=x;document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();if(!ok)throw 0}).then(()=>$('copy').textContent='Tersalin',()=>$('copy').textContent='Gagal menyalin')};
// ===== MAIN BERSAMA =====
// Setiap HP menyiarkan posisi + salinan keadaan desa. Tiap isian desa = [nilai, versi, penulis];
// versi terbaru menang, jadi semua HP berakhir sama tanpa server sendiri.
let room=null,W={ep:0,k:{}},seq=0,ek=[0,0,''],kirimT=0,kirimS='';const teman=new Map();
const aku=()=>{const p=room&&room.peers().find(p=>p.sameTab);return p?p.peer:'a'};
function pasang(k,v){const i=+k.slice(1);if(k[0]=='p'&&PETAK[i])PETAK[i].set(clamp(v|0,0,3));else if(k[0]=='t'&&tiang[i]){tiang[i].taruh(clamp(v|0,0,3));if(lampu&&tiang.every(a=>a.ada)){lampu=0;isiBawa()}}
 else if(k=='g'){v=clamp(v|0,0,2);malam(v>0);untai.visible=v==2;if(!v)kembang=0;else if(!diam)v==2?pesta():kembang=12}else if(k=='h')saji(clamp(v|0,0,3))}
function tulisDiam(k,v){const o=W.k[k];W.k[k]=[v,(o?o[1]:0)+1,aku()]}
function tulis(k,v){tulisDiam(k,v);pasang(k,v);kirim(true)}
function dasar(ep){bersih();W={ep,k:{}};diam=true;for(let i=0;i<6;i++)tulis('p'+i,i<AWAL_MATANG?3:0);for(const k of['t0','t1','t2','g','h'])tulis(k,0);diam=false;kirim(true)}
function terima(w){if(!w||typeof w!='object'||!Number.isFinite(w.ep)||!w.k||w.ep<W.ep)return;if(w.ep>W.ep){bersih();W={ep:w.ep,k:{}};diam=true}
 for(const k of['p0','p1','p2','p3','p4','p5','t0','t1','t2','g','h']){const b=w.k[k],a=W.k[k];if(!Array.isArray(b)||!Number.isFinite(b[0])||!Number.isFinite(b[1]))continue;if(a&&(b[1]<a[1]||b[1]==a[1]&&String(b[2])<=String(a[2])))continue;W.k[k]=[b[0],b[1],String(b[2]).slice(0,24)];if(!a||a[0]!=b[0])pasang(k,b[0])}diam=false}
function masuk(){W={ep:0,k:{}};diam=true;for(const a of teman.values())terima(a.w);diam=false;if(!Object.keys(W.k).length)dasar(0)}
function kirim(paksa){if(!room)return;const n=performance.now();if(!paksa&&n-kirimT<90)return;const r2=v=>Math.round(v*100)/100;
 const d=bermain?{x:r2(pl.position.x),z:r2(pl.position.z),r:r2(pl.rotation.y),g:[gaya.rambut,gaya.kulit,gaya.baju,gaya.topi],k:isiKeranjang(),n:lampu,b:bawaKeranjang(),l:ringkasLahan(),m:masak?1:0,e:ek,w:W}:null,s=JSON.stringify(d);if(s===kirimS)return;kirimS=s;kirimT=n;room.presence({desa:d&&JSON.parse(s)}).catch(()=>{})}
// 1 lambai, 2 joget, 3 hati, 4 tos dengan teman, 5 menyentuh benda
function aksi(k,arg=''){ek=[++seq,k,arg];kirim(true)}
function tampil(o,k){const u=o.userData,at=o.parent.position.clone();if(k==1){u.lambai=1.8;tone(660,.12,'triangle',.12,880)}if(k==2){u.joget=2.6;[392,494,587,494].forEach((f,i)=>setTimeout(()=>tone(f,.16,'triangle',.12),i*150))}if(k==3){puff(at.add(V(0,2.2,0)),10,'#FF6F91',1);tone(784,.25,'sine',.14)}if(k==4){u.lompat=1;u.lambai=.7;puff(at.add(V(0,1.8,0)),14,'#FFC94A');nyanyi()}}
function perbarui(ps){const ada=new Set();for(const p of ps){const d=p.presence&&p.presence.desa;if(p.sameTab||p.kind!='viewer'||!d||typeof d!='object')continue;if(teman.size>=7&&!teman.has(p.peer))continue;ada.add(p.peer);let a=teman.get(p.peer);const g=Array.isArray(d.g)?d.g:[],gy={rambut:num(g[0],0,3)|0,kulit:num(g[1],0,3)|0,baju:num(g[2],0,4)|0,topi:num(g[3],0,3)|0},gs=JSON.stringify(gy);
  if(!a){a={peer:p.peer,o:new THREE.Group(),b:new THREE.Group(),k:0,n:-1,e:null,sp:0};a.o.position.set(num(d.x,-30,30),0,num(d.z,-20,60));a.o.add(a.b);scene.add(a.o);a.it=add({k:'teman-'+p.peer,nm:'tos teman',p:a.o.position,h:1,r:1.5,s:1.1,f(){tampil(badan,4);tampil(a.bd,4);aksi(4,p.peer)}});a.ic=document.createElement('div');a.ic.className='tm';a.ic.hidden=true;document.body.append(a.ic);teman.set(p.peer,a);if(bermain){nyanyi();setTimeout(()=>teman.has(p.peer)&&bermain&&!masak&&sapa(badan,'Temanku datang!'),300)}}
  if(a.gs!=gs){a.gs=gs;if(a.bd){a.o.remove(a.bd);buang(a.bd)}a.bd=rupa(gy);a.o.add(a.bd);a.ic.style.background=BAJU[gy.baju];a.n=-1}
  a.x=num(d.x,-30,30);a.z=num(d.z,-20,60);a.lahan=bacaLahan(d.l);a.baju=BAJU[gy.baju];a.r=num(d.r,-50,50);a.m=!!d.m;a.w=d.w;const isi=larik(d.k,3).map(v=>bul(v,0,JB.length-1)),k=isi.join(),n=num(d.n,0,3)|0,b=d.b?1:0;if(k!=a.k||n!=a.n||b!=a.kr){a.k=k;a.n=n;a.kr=b;muat(a.b,a.bd,isi,n,b)}
  const e=Array.isArray(d.e)?d.e:[0,0,''];if(a.e!=null&&e[0]!=a.e&&bermain&&!masak){if(e[1]==5){const i=IT.find(i=>i.k===e[2]);i&&i.ef&&i.ef()}else{tampil(a.bd,e[1]);if(e[1]==4&&e[2]===aku())tampil(badan,4)}}a.e=e[0];if(bermain)terima(d.w)}
 for(const[k,a]of teman)if(!ada.has(k)){scene.remove(a.o);buang(a.o);a.ic.remove();IT.splice(IT.indexOf(a.it),1);teman.delete(k)}
 segarLahan();status()}
function gerakTeman(d){for(const a of teman.values()){const o=a.o.position,x=a.x-o.x,z=a.z-o.z,n=Math.hypot(x,z);a.sp+=((n>.06?JALAN:0)-a.sp)*Math.min(1,d*10);if(n>5){o.x=a.x;o.z=a.z}else{const k=Math.min(1,d*9);o.x+=x*k;o.z+=z*k}let da=a.r-a.o.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));a.o.rotation.y+=da*Math.min(1,d*10);gerak(a.bd,a.sp,d);a.o.visible=bermain||Math.hypot(o.x-pl.position.x,o.z-pl.position.z)>3&&o.z<pl.position.z;if(a.m&&Math.random()<d*3)part(o.x,2.3,o.z,rnd(-.2,.2),.8,0,1,'#FFFFFF',1,-.3);
  const s=bermain&&!masak?layar(o,1):null,m=30,luar=s&&(s.x<0||s.x>innerWidth||s.y<0||s.y>innerHeight||s.z>1);a.ic.hidden=!luar;if(luar){const r=Math.atan2(o.z-pl.position.z,o.x-pl.position.x),k=Math.min((innerWidth/2-m)/Math.abs(Math.cos(r)||.01),(innerHeight/2-m-44)/Math.abs(Math.sin(r)||.01));a.ic.style.transform=`translate(${innerWidth/2+Math.cos(r)*k-22}px,${innerHeight/2+Math.sin(r)*k-22}px)`}}
 cincinku.visible=!!(bermain&&teman.size);cincinku.position.set(pl.position.x,.05,pl.position.z);if(run&&teman.size){run.bersama=(run.bersama||0)+d;run.maks=Math.max(run.maks||0,teman.size)}}
const cincinku=new THREE.Mesh(new THREE.RingGeometry(.5,.62,28),new THREE.MeshBasicMaterial({color:'#FFC94A',depthWrite:false}));cincinku.rotation.x=-PI/2;scene.add(cincinku);
let hub='tunggu';function status(){const n=teman.size;$('stat').textContent=hub=='ya'?(n?`${n} teman sudah ada di desa. Ayo menyusul!`:'Main bersama siap. Menunggu teman.'):hub=='tunggu'?'Menyambungkan main bersama…':'Main bersama tidak tersambung. Kamu tetap bisa main sendiri.';$('stat').className=hub=='ya'?'ok':''}
document.querySelectorAll('[data-e]').forEach(b=>tekan(b,()=>{const k=+b.dataset.e;bukaEmote(false);tampil(badan,k);aksi(k);catat(['','melambai','joget','kirim hati'][k])}));
status();(async()=>{let r=null;try{r=window.claude&&window.claude.use?await window.claude.use('room'):null}catch(e){}if(!r){hub='tidak';return status()}room=r;const putus=()=>{hub='tidak';perbarui([]);status()};r.onPeers(c=>perbarui(c.peers),putus);let tm;r.onConnection(y=>{clearTimeout(tm);if(y){hub='ya';kirimS='';kirim(true);status()}else tm=setTimeout(()=>{hub='tunggu';status()},2500)},putus)})();
bermain=false;bersih();pl.position.set(0,0,7.5);pl.rotation.y=0;kamera(0,true);requestAnimationFrame(frame);
daftarPemain(true);
window.__desa={lihat:()=>({W,P,lokal,teman:[...teman.values()].map(a=>({x:a.o.position.x,z:a.o.position.z,tx:a.x,tz:a.z,k:a.k,gs:a.gs,m:a.m})),dunia:[PETAK.map(a=>a.st),tiang.map(a=>!!a.ada),gelap,piring,untai.visible],bermain,S,panel,sasaran:sasaran&&sasaran.k,aksi:aksiKini,an:{...AN},taruh:!!taruh,kubis:S.tas.kubis,lahan:KAV.map(k=>k.js.rumah||''),lampu,masak,mal,x:pl.position.x,z:pl.position.z,tj:!!tj,run}),titik:k=>{const i=IT.find(i=>i.k==k);const s=layar(i.p,i.h||0);return[s.x,s.y,i.st]},info:()=>R.info.render}; // hanya untuk uji
}
