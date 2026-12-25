/* Bellora · Mirror studio — one live face shared by the cleansing ritual and the makeup try-on */
(function(){
const IW=1638,IH=2048,$=i=>document.getElementById(i),cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ss=t=>{t=cl(t);return t*t*(3-2*t);};
let PATH={"browL":[[738,690],[725,688],[712,686],[700,684],[687,682],[674,679],[662,677],[649,674],[636,671],[624,668],[611,665],[598,662],[586,659],[573,657],[560,656],[547,656],[534,657],[522,660],[509,664],[497,669],[485,675],[474,682],[463,688],[452,695]],"browR":[[890,692],[903,688],[915,685],[928,682],[941,680],[954,677],[967,675],[980,672],[992,669],[1005,666],[1018,663],[1030,660],[1043,658],[1056,656],[1070,655],[1083,655],[1096,657],[1108,659],[1121,663],[1134,667],[1145,673],[1157,679],[1168,687],[1178,695]],"kL":[[693,784],[687,776],[680,769],[673,762],[665,757],[656,752],[648,748],[639,744],[629,741],[620,739],[610,738],[600,739],[590,740],[581,742],[571,744],[562,747],[553,752],[544,756],[535,757],[526,755],[517,752],[508,748],[500,744]],"kR":[[931,785],[938,777],[945,770],[953,763],[962,758],[971,752],[980,748],[990,744],[1000,742],[1010,740],[1021,739],[1031,738],[1041,740],[1052,742],[1062,745],[1071,749],[1081,754],[1090,759],[1099,761],[1109,759],[1119,756],[1128,752],[1137,747]],"wL":[[541,782],[546,788],[552,792],[559,797],[566,800],[574,802],[581,804],[589,806],[597,807],[604,807],[612,807],[620,806],[628,805],[635,803],[643,802],[651,801],[659,800],[666,800],[674,800],[682,800]],"wR":[[1096,782],[1091,788],[1085,792],[1078,796],[1071,799],[1064,801],[1056,802],[1049,804],[1041,806],[1034,807],[1026,807],[1018,807],[1011,806],[1003,805],[996,804],[988,802],[981,801],[973,801],[966,801],[958,801]],"lip":[[648,1157],[665,1152],[683,1148],[700,1143],[717,1137],[734,1132],[751,1129],[769,1128],[787,1130],[804,1136],[821,1140],[838,1134],[856,1129],[873,1128],[891,1130],[908,1134],[926,1140],[943,1144],[960,1148],[978,1150],[994,1153],[983,1165],[972,1178],[963,1192],[952,1204],[940,1216],[928,1227],[914,1236],[900,1245],[885,1252],[870,1258],[854,1261],[837,1263],[821,1264],[804,1264],[788,1262],[771,1259],[756,1254],[740,1247],[726,1239],[712,1230],[700,1219],[689,1206],[680,1192],[671,1178],[660,1166]]};
const PEN={"301":{"w":76,"h":920,"tx":36.4,"c":"#6d5953"},"302":{"w":76,"h":913,"tx":34.7,"c":"#81655b"},"303":{"w":76,"h":910,"tx":34.5,"c":"#414245"},"304":{"w":76,"h":914,"tx":40.7,"c":"#75584f"},"101":{"w":76,"h":905,"tx":35.9,"c":"#303233"},"102":{"w":76,"h":916,"tx":35.7,"c":"#ffe7d0"},"103":{"w":76,"h":914,"tx":34.8,"c":"#695d5b"},"201":{"w":76,"h":974,"tx":37.2,"c":"#a37872"},"202":{"w":76,"h":971,"tx":36.8,"c":"#9b6761"},"203":{"w":76,"h":969,"tx":37.8,"c":"#833f4c"},"204":{"w":76,"h":967,"tx":36.1,"c":"#ad7d82"},"205":{"w":76,"h":917,"tx":39.2,"c":"#b6768a"},"206":{"w":76,"h":969,"tx":38.8,"c":"#7a6062"},"207":{"w":76,"h":970,"tx":36.1,"c":"#b07975"},"208":{"w":76,"h":963,"tx":39.6,"c":"#b13943"},"209":{"w":76,"h":916,"tx":39.0,"c":"#af646e"}};
const SKINS=[['فاتحة','#ebc3b0'],['حنطية فاتحة','#dfae95'],['حنطية','#d29478'],['سمراء','#a36b4b'],['داكنة','#744832']];
const REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
let VIEW={full:[.5,.5,1],brow:[818/IW,712/IH,1.72],kL:[640/IW,775/IH,2.55],kR:[998/IW,775/IH,2.55],kohl:[818/IW,775/IH,1.8],liner:[820/IW,1180/IH,2.5]};
let LIP={x0:664,x1:976,y:1192,h:46},GEO={cx:818,cy:890,rx:350,ry:500},PHOTO=null;const MODEL={PATH,VIEW,LIP,GEO};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),toHex=a=>'#'+a.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
const at=(pts,t)=>{t=cl(t)*(pts.length-1);const i=Math.min(pts.length-2,Math.floor(t)),f=t-i;return[mix(pts[i][0],pts[i+1][0],f),mix(pts[i][1],pts[i+1][1],f)];};

/* what each product leaves on the skin, taken from its page. Balm: make-up gone, skin moist. Foam: oil, impurities and last traces gone, skin fresh.
   Serums start from the washed skin and show about a month of steady use */
const LOOK={balm:{wet:.42,glow:.95,matte:0,pure:.10,care:[.25,0,0,0]},foam:{wet:.10,glow:.24,matte:1,pure:1,care:[.55,.08,.10,0]},base:{wet:.03,glow:.03,matte:.70,pure:.9,care:[.45,0,.05,0]},bare:{wet:.16,glow:.34,matte:.5,pure:.8,care:[.65,.10,.10,0]}},LK=['wet','glow','matte','pure','care'],zero={wet:0,glow:0,matte:0,pure:0,care:[0,0,0,0]};
const mixl=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>mix(v,b[i],k)):mix(a,b,k),take=s=>{const o={};LK.forEach(q=>o[q]=s[q]);return o;},wearL=(s,a,b,k)=>LK.forEach(q=>s[q]=mixl(a[q],b[q],k));
/* before | after line over a mirror: she drags it, or it moves by itself */
function divider(m,cmp,stop){const D={held:false},hb=cmp.querySelector('button');
  D.split=v=>{m.s.split=v;cmp.hidden=v<0;if(v>=0){cmp.style.setProperty('--x',v*100+'%');hb.setAttribute('aria-valuenow',Math.round(v*100));}const f=Host.face;if(v>=0&&f&&f.ready&&m.px()){f.draw();f.dirty=false;}else if(f)f.dirty=true;};
  const mv=e=>{const q=m.el.getBoundingClientRect();D.split(cl((e.clientX-q.left)/q.width,.03,.97));};
  m.el.addEventListener('pointerdown',e=>{if(cmp.hidden||cmp.classList.contains('auto')||e.target.closest('.pchip'))return;D.held=true;stop();m.el.setPointerCapture(e.pointerId);if(e.pointerType==='mouse'||hb.contains(e.target))mv(e);});m.el.addEventListener('pointermove',e=>{if(D.held)mv(e);});['pointerup','pointercancel','lostpointercapture'].forEach(n=>m.el.addEventListener(n,()=>{D.held=false;}));
  hb.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?.05:e.key==='ArrowLeft'?-.05:0;if(d){e.preventDefault();stop();D.split(cl(m.s.split+d,.03,.97));}});return D;}

/* ---------- shared live face ---------- */
const Host={face:null,cur:null,list:[],err:false,
  add(m){this.list.push(m);const io=new IntersectionObserver(e=>{m.r=e[0].intersectionRatio;m.on=e[0].isIntersecting;if(m.on){m.el.classList.add('near');this.boot();}this.pick();},{rootMargin:'60% 0px',threshold:[0,.1,.25,.4,.55,.7,.85,1]});io.observe(m.el);},
  boot(){if(this.p)return this.p;return this.p=(async()=>{try{const cv=document.createElement('canvas');cv.className='live';this.list[0].el.prepend(cv);const f=new BelloraFace(cv);await f.init();this.face=f;for(const m of this.list){this.claim(m);this.snap(m);}this.pick();this.loop();}catch(e){console.warn('studio',e);this.err=true;document.documentElement.classList.add('nostudio');}})();},
  pick(){if(!this.face)return;const b=this.list.filter(m=>m.on).sort((a,b)=>b.r-a.r)[0];if(b&&b!==this.cur&&(!this.cur||!this.cur.on||b.r>this.cur.r+.12))this.claim(b);},
  snap(m){const c=m.still,g=c.getContext('2d'),f=this.face;if(this.cur!==m)return;f.draw();c.width=f.cv.width;c.height=f.cv.height;g.drawImage(f.cv,0,0);},
  claim(m){const f=this.face;if(this.cur===m)return;if(this.cur)this.snap(this.cur);this.cur=m;m.el.prepend(m.still);m.still.after(f.cv);f.s=m.s;f.view=m.view;f.mc=m.mask||null;f.md=true;f.size();},
  loop(){let last=performance.now();const t=n=>{const dt=Math.min(.05,(n-last)/1000);last=n;const m=this.cur;if(m&&m.on)m.tick(dt,n);const f=this.face;if(f.live&&m.on){this.sl=dt>.036?(this.sl||0)+1:Math.max(0,(this.sl||0)-1);if(this.sl>24&&(f.q||1)>.45){f.q=(f.q||1)*.75;this.sl=0;f.size();}}else if(!f.live&&(f.q||1)<1){f.q=1;this.sl=0;f.size();}requestAnimationFrame(t);};requestAnimationFrame(t);}
};
class Mirror{
  constructor(el,s){this.el=el;this.still=document.createElement('canvas');this.still.className='still';this.view={cx:.5,cy:.5,s:1};this.to=VIEW.full;this.r=0;
    this.s=Object.assign({skin:SKINS[2][1],brow:PEN[303].c,kohl:PEN[101].c,lip:PEN[208].c,kl:PEN[101].c,p:[0,0,0,0],pp:[0,0,0,0],split:-1,so:0,glow:0,matte:0,pure:0,cream:0,milk:0,foam:0,wet:0,bare:0,clean:0,orig:0,care:[0,0,0,0]},s);}
  move(dt,sp=4.2){const v=this.view,t=this.to,k=REDUCE?1:1-Math.exp(-dt*sp);const d=Math.abs(v.cx-t[0])+Math.abs(v.cy-t[1])+Math.abs(v.s-t[2]);if(d>.0004){v.cx=mix(v.cx,t[0],k);v.cy=mix(v.cy,t[1],k);v.s=mix(v.s,t[2],k);Host.face.dirty=true;}}
  px(){return Host.cur===this;}
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function tween(ms,fn){return new Promise(r=>{const t0=performance.now();(function f(n){const k=cl((n-t0)/ms);fn(k);k<1?requestAnimationFrame(f):r();})(t0);});}

/* ---------- makeup try-on ---------- */
function tryOn(P,o){
  const byCode=c=>P.find(p=>p.code===c),T={brow:'304',kohl:'101',liner:'202'},IDX={brow:[0],kohl:[1,3],liner:[2]},COL=[['brow','browP'],['kohl','kohlP'],['lip','lipP'],['kl','klP']];
  /* kohl sits in two places. Black and brown go above and below; beige opens the eye from below only and leaves the line above as it is */
  let K={u:'101',l:'101'};const parts=t=>t==='kohl'&&T.kohl==='102'?[3]:IDX[t],code_=i=>i===0?T.brow:i===2?T.liner:i===1?K.u:K.l;
  const m=new Mirror($('mirT'),{skin:SKINS[2][1]}),pen=$('tpen');let tab='brow',tok=0,penS={a:0,x:0,y:0,r:0,ta:0};
  const setShade=t=>{parts(t).forEach(i=>m.s[COL[i][0]]=PEN[T[t]].c);if(Host.face)Host.face.dirty=true;};['brow','kohl','liner'].forEach(setShade);
  /* where the pencil tip sits for a reveal value s */
  function tip(t,s){let x,y;
    if(t==='brow'){if(s<=.47)[x,y]=at(PATH.browL,(s-.02)/.45);else if(s<.53){const a=at(PATH.browL,1),b=at(PATH.browR,0),k=ss((s-.47)/.06);x=mix(a[0],b[0],k);y=mix(a[1],b[1],k)-Math.sin(k*Math.PI)*40;}else[x,y]=at(PATH.browR,(s-.53)/.45);y+=Math.sin(s*210)*7;}
    else if(t==='kohl'){if(s<=.23)[x,y]=at(PATH.kL,(s-.01)/.22);else if(s<.27){const a=at(PATH.kL,1),b=at(PATH.wL,0),k=ss((s-.23)/.04);x=mix(a[0],b[0],k);y=mix(a[1],b[1],k);}else if(s<=.48)[x,y]=at(PATH.wL,(s-.27)/.21);else if(s<.51){const a=at(PATH.wL,1),b=at(PATH.kR,0),k=ss((s-.48)/.03);x=mix(a[0],b[0],k);y=mix(a[1],b[1],k);}else if(s<=.73)[x,y]=at(PATH.kR,(s-.51)/.22);else if(s<.77){const a=at(PATH.kR,1),b=at(PATH.wR,0),k=ss((s-.73)/.04);x=mix(a[0],b[0],k);y=mix(a[1],b[1],k);}else[x,y]=at(PATH.wR,(s-.77)/.21);}
    else{if(s<=.56)[x,y]=at(PATH.lip,(s-.01)/.55);else{const k=cl((s-.6)/.38);x=mix(LIP.x0,LIP.x1,k);y=LIP.y+Math.sin(k*46)*(LIP.h*Math.sin(Math.PI*cl(k*.9+.05)));}}
    return[x,y];}
  function placePen(x,y,t){penS.x=x;penS.y=y;const side=ss((x-700)/240);penS.r=t==='liner'?mix(34,-40,side):mix(48,-48,side);}
  function drawPen(dt){if(!m.px())return;penS.a+=(penS.ta-penS.a)*(1-Math.exp(-dt*9));if(penS.a<.01&&!penS.ta){pen.style.visibility='hidden';return;}
    const[cx,cy,sc]=Host.face.at(penS.x,penS.y),q=PEN[pen.dataset.c],w=46*sc,k=w/q.w,off=(1-penS.a)*70;
    pen.style.visibility='visible';pen.style.opacity=penS.a;pen.style.width=w+'px';pen.style.height=q.h*k+'px';pen.style.transformOrigin=`${q.tx*k}px 0`;
    pen.style.transform=`translate3d(${cx-q.tx*k}px,${cy+off}px,0) rotate(${penS.r}deg)`;}
  let last=null;
  m.tick=dt=>{m.move(dt);drawPen(dt);};
  async function apply(t,quick){const id=++tok,ok=()=>id===tok;const ix=parts(t),code=T[t],low=t==='kohl'&&code==='102';
    m.s.bare=0;$('ba').setAttribute('aria-pressed','false');pen.dataset.c=code;pen.src='img/pen-'+code+'.webp';
    m.to=t==='kohl'?VIEW.kL:VIEW[t];placePen(...tip(t,low?.26:.01),t);
    /* the shade before stays where it is until the pencil goes over it */
    ix.forEach(i=>{const[c,q]=COL[i];if(m.s.p[i]>=.5||!m.s.pp[i])m.s[q]=m.s[c];m.s.pp[i]=m.s.p[i]>0||m.s.pp[i]?1:0;m.s.p[i]=0;});if(t==='kohl')K=low?{u:m.s.p[1]>0||m.s.pp[1]?K.u:null,l:code}:{u:code,l:code};setShade(t);ui();
    await wait(REDUCE?0:620);if(!ok())return false;penS.ta=1;await wait(REDUCE?0:260);if(!ok())return false;
    const dur=REDUCE?1:t==='kohl'?(low?2300:3300):t==='brow'?2700:2900;
    await tween(dur,k=>{if(!ok())return;let s;if(low)s=k<.46?mix(.26,.49,k/.46):k<.54?mix(.49,.76,(k-.46)/.08):mix(.76,1,(k-.54)/.46);else s=mix(0,1,k);
      const[x,y]=tip(t,s);placePen(x,y,t);ix.forEach(i=>m.s.p[i]=(s+.02)/1.05);if(t==='kohl')m.to=s>.485?VIEW.kR:VIEW.kL;Host.face.dirty=true;});
    if(!ok())return false;ix.forEach(i=>{m.s.p[i]=1;m.s.pp[i]=0;});Host.face.dirty=true;penS.ta=0;if(t==='kohl')m.to=VIEW.kohl;await wait(quick?500:1100);if(!ok())return false;m.to=VIEW.full;await wait(quick?500:750);return ok();}
  const list=t=>P.filter(p=>p.type===t).sort((a,b)=>a.code.localeCompare(b.code)),shortName=p=>p.name.split(/[–-]/).pop().trim();
  function ui(){const p=byCode(T[tab]);
    document.querySelectorAll('#ttabs button').forEach(b=>{const on=b.dataset.t===tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);});
    const two=tab==='kohl'&&K.u!==K.l,on_=c=>tab==='kohl'?K.u===c||K.l===c:c===T[tab];
    $('tshades').innerHTML=list(tab).map(x=>`<button type="button" data-c="${x.code}" class="${on_(x.code)?'on':''}" aria-pressed="${on_(x.code)}"><i style="background:${PEN[x.code].c}"></i><b>${x.code}${two&&on_(x.code)?`<u>${K.u===x.code?'فوق':'تحت'}</u>`:''}</b><span>${o.esc(shortName(x))}</span></button>`).join('')+(tab==='kohl'?'<p class="thint">الأسود والبني فوق العين وتحتها. والبيج تحت بس، وتقدرين تجمعينه مع اللي فوق.</p>':'');
    $('tsel').innerHTML=`<img src="${o.esc(p.img)}" alt=""><div><h3>${o.esc(p.name)}</h3><p>${o.esc(p.sub)}</p></div><div class="tbx">${o.pbox(p)}</div>`;
    const L=[...new Set([T.brow,K.u,K.l,T.liner].filter(Boolean))].map(byCode),sum=L.reduce((a,x)=>a+x.price,0);
    $('look').innerHTML=`<div class="lk">${L.map(x=>`<span><i style="background:${PEN[x.code].c}"></i>${x.code}</span>`).join('')}</div>${o.addB(L,`إضافة الإطلالة للسلة · ${o.money(sum)} ر.س`,'line')}`;}
  $('tskins').innerHTML=SKINS.map(([n,c],i)=>`<button type="button" data-i="${i}" aria-label="بشرة ${n}"><i style="background:${c}"></i><span>${n}</span></button>`).join('');
  let si=2;const skinUI=()=>document.querySelectorAll('#tskins button').forEach((b,i)=>{b.classList.toggle('on',i===si);b.setAttribute('aria-pressed',i===si);});skinUI();
  $('tskins').onclick=e=>{const b=e.target.closest('button');if(!b)return;si=+b.dataset.i;skinUI();const a=hex(m.s.skin),z=hex(SKINS[si][1]);const id=tryOn.sk=(tryOn.sk||0)+1;tween(REDUCE?1:650,k=>{if(id!==tryOn.sk)return;const h=toHex(a.map((v,i)=>mix(v,z[i],ss(k))));if(PHOTO)return;Host.list.forEach(x=>x.s.skin=h);if(Host.face)Host.face.dirty=true;});};
  const settle=()=>{for(const t in T)if(t!==tab)IDX[t].forEach(i=>{const c=code_(i);if(c&&m.s.p[i]<1){m.s[COL[i][0]]=PEN[c].c;m.s.p[i]=1;m.s.pp[i]=0;}});};
  $('ttabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;tab=b.dataset.t;ui();if(Host.face&&!busy){m.to=VIEW[tab];clearTimeout(tryOn.z);tryOn.z=setTimeout(()=>{if(!busy)m.to=VIEW.full;},1800);}};
  let busy=false;
  $('tshades').onclick=async e=>{const b=e.target.closest('button');if(!b||!Host.face)return;auto=false;T[tab]=b.dataset.c;ui();settle();busy=true;const r=await apply(tab);if(r)busy=false;
    if(innerWidth<=860){const y=$('mirT').getBoundingClientRect();if(y.top<-60||y.bottom>innerHeight*1.3)$('mirT').scrollIntoView({behavior:'smooth',block:'center'});}};
  $('ba').onclick=()=>{const on=$('ba').getAttribute('aria-pressed')!=='true';$('ba').setAttribute('aria-pressed',on);const a=m.s.bare;tween(420,k=>{m.s.bare=mix(a,on?1:0,ss(k));if(Host.face)Host.face.dirty=true;});};
  ui();let auto=true,ran=false,seen=false,gen=0;
  async function demo(){if(ran||!seen||PHOTO&&PHOTO.man)return;ran=true;const id=gen;await Host.boot();if(!Host.face)return;await wait(500);if(id!==gen||!auto)return;busy=true;
    for(const t of['brow','kohl','liner']){if(!auto||id!==gen)return;tab=t;ui();if(!await apply(t,true))return;}busy=false;}
  new IntersectionObserver(en=>{seen=en[0].isIntersecting;demo();},{threshold:.4}).observe(m.el);
  /* new face in the mirror: start from a clean look */
  tryOn.reset=()=>{gen++;tok++;ran=false;auto=true;busy=false;penS.a=penS.ta=0;pen.style.visibility='hidden';m.s.p=[0,0,0,0];m.s.pp=[0,0,0,0];K=T.kohl==='102'?{u:null,l:'102'}:{u:T.kohl,l:T.kohl};m.s.bare=0;$('ba').setAttribute('aria-pressed','false');m.s.clean=PHOTO?1:0;wearL(m.s,zero,PHOTO?LOOK.bare:zero,1);Host.list.forEach(x=>x.s.skin=PHOTO?PHOTO.skin:SKINS[si][1]);m.to=VIEW.full;m.view.cx=m.view.cy=.5;m.view.s=1;tab='brow';ui();demo();};
  Host.add(m);window.__try={m,apply,T,ui,get K(){return K;},setTab:t=>{tab=t;ui();}};
}

/* ---------- cleansing ritual on the skin ---------- */
function wash(P,o){
  const MW=410,MH=512,mk=document.createElement('canvas');mk.width=MW;mk.height=MH;const g=mk.getContext('2d',{willReadFrequently:false});
  const m=new Mirror($('mirW'),{p:[1,1,1,1],cream:1,foam:1,so:1});m.mask=mk;
  const ring=$('wring'),bt=$('wbot'),steps=[...document.querySelectorAll('#wsteps li')],bar=$('wbar');
  let step=0,cov=new Set(),run=0,manual=0,pos=null,prev=null,held=false,tool=0,done=false,flow=false,touched=0;['pointerdown','wheel','touchmove','keydown'].forEach(t=>addEventListener(t,()=>touched=performance.now(),{passive:true}));
  const cells=()=>{const a=[];for(let y=0;y<9;y++)for(let x=0;x<7;x++)if(((x*.909-2.727)/3)**2+((y-4)/4.76)**2<1)a.push(x+','+y);return new Set(a);},CELLS=cells();
  const cell=(x,y)=>Math.round(((x-GEO.cx)/GEO.rx*350+318)/106)+','+Math.round(((y-GEO.cy)/GEO.ry*500+420)/105);
  function reset(){g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,MW,MH);up();cov.clear();m.s.milk=0;m.s.orig=0;wearL(m.s,zero,zero,1);dv.split(-1);m.s.p=PHOTO?[0,0,0,0]:[1,1,1,1];m.s.skin=PHOTO?PHOTO.skin:m.s.skin;m.s.cream=1;m.s.foam=1;done=false;says('');}
  const wend=$('wend').firstElementChild,says=t=>{if(t)wend.textContent=t;$('wend').classList.toggle('on',!!t);},cmp=$('wcmp'),dv=divider(m,cmp,()=>{sweep++;});let sweep=0;
  /* before and after of her own face, side by side */
  async function show(ok,stay){const id=++sweep,go=()=>ok()&&id===sweep;cmp.classList.toggle('auto',!stay);if(REDUCE){dv.split(.5);if(!stay){await wait(1500);if(ok())dv.split(-1);}return;}
    await tween(1000,k=>{if(go())dv.split(mix(1,.5,ss(k)));});if(!go())return;await wait(stay?500:1100);if(!go())return;if(stay)await tween(1700,k=>{if(go()&&!dv.held)dv.split(.5+.17*Math.sin(k*Math.PI*2)*(1-k*.3));});else{await tween(800,k=>{if(go())dv.split(mix(.5,1,ss(k)));});if(ok())dv.split(-1);}}
  const up=()=>{if(Host.face&&m.px())Host.face.mask(mk);};
  function stamp(x,y){const X=x/IW*MW,Y=y/IH*MH,z=PHOTO?Math.max(1,(GEO.rx/350+GEO.ry/500)/2):1;const dab=(R,c)=>{R*=z;const q=g.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,c[0]);q.addColorStop(.55,c[1]);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(X-R,Y-R,R*2,R*2);};
    g.globalCompositeOperation='lighter';if(step===1){dab(30,['rgba(255,0,0,.20)','rgba(255,0,0,.09)']);dab(27,['rgba(0,255,0,.34)','rgba(0,255,0,.20)']);}else dab(35,['rgba(0,0,255,.24)','rgba(0,0,255,.11)']);
    const c=cell(x,y);if(CELLS.has(c))cov.add(c);}
  function rub(x,y){if(prev){const d=Math.hypot(x-prev[0],y-prev[1]),n=Math.min(40,Math.ceil(d/22));for(let i=1;i<=n;i++)stamp(mix(prev[0],x,i/n),mix(prev[1],y,i/n));}else stamp(x,y);prev=[x,y];up();}
  function rinse(k){const y0=k*1.4*MH-90;g.globalCompositeOperation='multiply';for(let x=0;x<MW;x+=5){const yo=y0+Math.sin(x*.021+1)*34+Math.sin(x*.053+k*3)*16+Math.sin(x*.11)*7;if(yo<=-44)continue;const q=g.createLinearGradient(0,yo-44,0,yo+44);q.addColorStop(0,'rgb(0,255,0)');q.addColorStop(1,'rgb(255,255,255)');g.fillStyle='rgb(0,255,0)';if(yo>44)g.fillRect(x,0,5,yo-44);g.fillStyle=q;g.fillRect(x,yo-44,5,88);}up();}
  /* circular massage path: forehead → eyes → cheeks → mouth → chin */
  const path=t=>{const y=mix(PHOTO?418:462,1335,t),hw=322*Math.sqrt(Math.max(PHOTO?.40:.12,1-((y-880)/520)**2));const w=t*Math.PI*2*(PHOTO?6.2:5.2);return[GEO.cx+(Math.sin(w)*hw+Math.cos(w*4.1)*44)*GEO.rx/350,GEO.cy+(y-890+Math.sin(w*4.1)*46)*GEO.ry/500];};
  const setStep=n=>{step=n;prev=null;steps.forEach((l,i)=>{l.classList.toggle('on',i===n-1);l.classList.toggle('ok',i<n-1);});};
  const prog=k=>bar.style.setProperty('--k',k);
  async function rubStep(n,id,from){setStep(n);cov.clear();tool=n===1?1:2;const need=n===1?.93:.9;let t=0,lt=performance.now(),jump=true;
    await new Promise(res=>{(function f(now){if(id!==run)return res();const dt=Math.min(60,now-lt);lt=now;
      if(m.on){if(!held&&now-manual>2600){if(jump){prev=null;jump=false;}t=Math.min(1,t+dt/(n===1?5400:4800));const q=path(t);pos=q;rub(q[0],q[1]);}else jump=true;}
      const c=cl(cov.size/(CELLS.size*need));prog((n===1?0:.5)+c*.35);if(t>=1||c>=1)return res();requestAnimationFrame(f);})(lt);});
    tool=0;if(id!==run)return;
    /* the last bare spots fill in, so the cream reaches the hairline, the temples and the jaw on every face */
    let k0=0;await tween(REDUCE?1:620,k=>{if(id!==run)return;const d=Math.round((k-k0)*(n===1?235:255));if(d<1)return;k0=k;g.globalCompositeOperation='lighter';g.fillStyle=n===1?`rgb(${d},0,0)`:`rgb(0,0,${d})`;g.fillRect(0,0,MW,MH);up();});}
  async function play(from=1){const id=++run,ok=()=>id===run;manual=0;held=false;$('wplay').hidden=true;if(from===1)reset();else if(from===3){g.globalCompositeOperation='source-over';g.fillStyle='rgb(0,255,0)';g.fillRect(0,0,MW,MH);up();wearL(m.s,zero,LOOK.balm,1);m.s.orig=0;dv.split(-1);says('');}
    if(from<=1){m.to=[.5,.44,1.16];await rubStep(1,id);if(!ok())return;
      g.globalCompositeOperation='lighter';g.fillStyle='rgb(0,255,0)';g.fillRect(0,0,MW,MH);up();await wait(350);if(!ok())return;}
    if(from<=2){setStep(2);if(from===2){reset();g.globalCompositeOperation='source-over';g.fillStyle='rgb(200,255,0)';g.fillRect(0,0,MW,MH);up();}
      await tween(2000,k=>{if(ok()){m.s.milk=ss(k);prog(.35+k*.08);if(Host.face)Host.face.dirty=true;}});if(!ok())return;await wait(300);
      await tween(1700,k=>{if(ok()){rinse(ss(k));wearL(m.s,zero,LOOK.balm,ss(k*1.3-.3));prog(.43+k*.07);}});if(!ok())return;m.s.milk=0;m.to=VIEW.full;says(PHOTO&&PHOTO.man?'الشوائب راحت، والبشرة مترطبة':'المكياج راح، والبشرة مترطبة');await wait(REDUCE?300:1500);if(!ok())return;says('');await show(ok,false);if(!ok())return;m.to=[.5,.44,1.16];}
    if(from<=3){await wait(250);if(!ok())return;await rubStep(3,id);if(!ok())return;await wait(450);}
    if(!ok())return;setStep(4);if(from===4){g.globalCompositeOperation='source-over';g.fillStyle='rgb(0,255,200)';g.fillRect(0,0,MW,MH);up();}
    const L0=from===4?LOOK.balm:take(m.s);await tween(2300,k=>{if(ok()){rinse(ss(k));wearL(m.s,L0,LOOK.foam,ss(k*1.2-.2));prog(.85+k*.15);}});if(!ok())return;
    m.to=VIEW.full;done=true;steps.forEach(l=>{l.classList.add('ok');l.classList.remove('on');});$('wplay').hidden=false;$('wnext').hidden=false;says('بشرة نظيفة ونقية');await wait(REDUCE?300:1500);if(!ok())return;says('');await show(ok,true);if(!ok())return;
    if(flow&&PHOTO){flow=false;const t0=performance.now();await wait(3000);if(ok()&&m.on&&m.r>.55&&touched<t0&&!document.hidden)$('serum').scrollIntoView({behavior:REDUCE?'auto':'smooth'});}}
  m.tick=(dt,n)=>{m.move(dt,3);const f=Host.face;f.live=!done&&step>0&&!REDUCE;
    const show=(e,on)=>{const a=+(e.dataset.a||0),b=a+((on?1:0)-a)*(1-Math.exp(-dt*8));e.dataset.a=b;e.style.opacity=b;e.style.visibility=b<.01?'hidden':'visible';};
    show(ring,tool===1);show(bt,tool===2);if(pos){const[x,y,sc]=f.at(pos[0],pos[1]);ring.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
      const h=m.el.clientHeight*.80,w=h*492/1701;bt.style.height=h+'px';bt.style.width=w+'px';bt.style.transformOrigin='88% 11%';bt.style.transform=`translate3d(${x-w*.88}px,${y-h*.11}px,0) rotate(${24+Math.sin(n/160)*2.5}deg)`;}};
  const el=m.el,ev=e=>{const r=el.getBoundingClientRect();return Host.face.from(e.clientX-r.left,e.clientY-r.top);};
  el.addEventListener('pointerdown',e=>{if(!Host.face||!tool||e.target.closest('button'))return;held=true;manual=performance.now();prev=null;pos=ev(e);rub(...pos);});
  el.addEventListener('pointermove',e=>{if(!Host.face||!tool)return;if(e.pointerType==='mouse'&&!held&&e.buttons===0){if(performance.now()-manual>2600&&!el.dataset.hover)return;}
    if(!held&&e.pointerType!=='mouse')return;manual=performance.now();pos=ev(e);rub(...pos);});
  addEventListener('pointerup',()=>{held=false;prev=null;});addEventListener('pointercancel',()=>{held=false;prev=null;});
  el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){el.dataset.hover=1;prev=null;}});el.addEventListener('pointerleave',()=>{delete el.dataset.hover;prev=null;});
  steps.forEach((l,i)=>l.querySelector('button').onclick=async()=>{await Host.boot();if(Host.face){Host.claim(m);play(i+1);}});
  $('wplay').onclick=()=>play(1);
  wash.reset=()=>{run++;tool=0;step=0;pos=null;reset();$('wnext').hidden=true;$('wplay').hidden=false;prog(0);steps.forEach(l=>l.classList.remove('on','ok'));m.to=VIEW.full;m.view.cx=m.view.cy=.5;m.view.s=1;};
  wash.start=()=>{ran=flow=true;Host.claim(m);play(1);};
  reset();let ran=false;
  new IntersectionObserver(async(en,ob)=>{if(!en[0].isIntersecting||ran)return;ran=true;ob.disconnect();await Host.boot();if(!Host.face)return;await wait(700);if(!run)play(1);},{threshold:.45}).observe(el);
  Host.add(m);window.__wash={m,play,get step(){return step;},get done(){return done;}};
}
/* ---------- serum stage: get to know the three, try them on the face, choose one or two ----------
   every claim below is taken from the product pages of the store */
const SER={
 '2004031838':{k:'C',n:'فيتامين سي',ac:'#b8620a',t:'للتصبغات والبهتان',b:['يقلل مظهر التصبغات وآثار الحبوب والبقع الداكنة','يوحّد مظهر لون البشرة ويقلل البهتان','يعزز إشراقة البشرة ونضارتها'],f:'للبشرة الباهتة وغير المتجانسة في اللون. قوامه خفيف وما يترك إحساس دهني.',sun:['إذا استخدمتيه الصباح، كمّلي بواقي شمس SPF 30 أو أعلى.','إذا استخدمته الصباح، كمّل بواقي شمس SPF 30 أو أعلى.']},
 '522012410':{k:'B',n:'الباكوتشيول',ac:'#7440b0',t:'للخطوط الرفيعة والمرونة',b:['يقلل مظهر التجاعيد والخطوط الرفيعة','يحسّن مظهر مرونة البشرة ونعومتها','يعزز نضارة البشرة ويحسّن ملمسها'],f:'للعناية بعلامات تقدم سن البشرة. مكوّن نباتي بديل للريتينول.',sun:['إذا استخدمتيه الصباح، كمّلي بواقي شمس مناسب.','إذا استخدمته الصباح، كمّل بواقي شمس مناسب.']},
 '1608267579':{k:'H',n:'الهيالورونيك',ac:'#1f6fae',t:'للجفاف ونقص الترطيب',b:['يرطّب البشرة على ثلاثة مستويات','يعوّض الرطوبة ويقلل مظهر خطوط الجفاف','يعطي البشرة مظهر أكثر امتلاء وإشراق'],f:'لمختلف أنواع البشرة، وخاصة الجافة والمختلطة. وللدهنية ترطيب خفيف بدون ملمس زيتي.',sun:''}};
const SID={C:'2004031838',B:'522012410',H:'1608267579'},IDS=Object.values(SID);
const BOTH={CH:'فيتامين سي لإشراقة ولون أوحد، والهيالورونيك لترطيب عميق وامتلاء.',BC:'فيتامين سي لمظهر التصبغات والبهتان، والباكوتشيول لمظهر الخطوط الرفيعة والمرونة.',BH:'الباكوتشيول لمظهر التجاعيد والنعومة، والهيالورونيك يعوّض الرطوبة ويهدّي خطوط الجفاف.'};
const SKQ=[['dry','جافة','الهيالورونيك مناسب خاصة للبشرة الجافة، يعوّض الرطوبة المفقودة.'],['mix','مختلطة','الهيالورونيك مناسب خاصة للبشرة المختلطة اللي تحتاج ترطيب إضافي.'],['oily','دهنية','الهيالورونيك يعطي البشرة الدهنية ترطيب خفيف بدون ملمس زيتي.'],['norm','عادية',''],['sens','حساسة','بشرتك حساسة، فالأفضل اختبار المنتج على منطقة صغيرة قبل أول استخدام.']];
const GOQ=[['C','تصبغات وآثار حبوب'],['C','بهتان ولون غير موحد'],['B','خطوط رفيعة وتجاعيد'],['B','مرونة ونعومة أقل'],['H','جفاف ونقص ترطيب']];
function serums(P,o){
  const m=new Mirror($('mirS'),{skin:SKINS[2][1]}),by=id=>P.find(p=>p.id===id),box=$('sdrop'),cards=$('scards'),quiz=$('squiz'),out=$('sout'),tag=$('sendt');
  let open='',pick=[],skin='',goal=[],tok=0;const NI={C:0,B:1,H:2},ST=['care','need','wet','glow','matte','pure'],cmp=$('scmp');
  /* the look of the skin: the washed skin, what each serum adds, and concerns still waiting. Concerns are drawn on the model only, never on a customer's photo */
  const look=(on,todo=[])=>{const b=PHOTO?LOOK.base:{wet:.1,glow:0,matte:0,pure:0,care:[.45,0,0,0]},t={care:b.care.slice(),wet:b.wet,need:[0,0,0],glow:b.glow,matte:b.matte,pure:b.pure};on.forEach(id=>{const k=SER[id].k,c=t.care,up=(i,v)=>{c[i]=Math.max(c[i],v);},g=v=>{t.glow=Math.max(t.glow,v);};if(k==='C'){up(0,1);up(1,1);up(3,.45);g(.42);t.wet=Math.max(t.wet,.30);}if(k==='B'){up(0,.9);up(2,1);up(3,.4);g(.30);t.wet=Math.max(t.wet,.30);}if(k==='H'){up(0,.75);up(2,.42);up(3,1);g(1);t.matte=.1;t.wet=Math.max(t.wet,.70);}});if(!PHOTO)todo.forEach(id=>{t.need[NI[SER[id].k]]=1;});return t;};
  /* reading her skin: rings settle on the places that really show something in the photo, then the drops go to work there */
  const WHERE={fh:'الجبهة',ey:'حول العين',ck:'الخدين',mo:'حول الفم',ch:'الذقن'},marked=k=>{const q=PHOTO&&PHOTO.read;return q?(k==='H'?['ck','fh']:q[k].slice(0,2)).flatMap(w=>q.at[w]):[];},rings=L=>{m.el.querySelectorAll('.rdot').forEach(e=>e.remove());L.forEach(([x,y],i)=>{const e=document.createElement('i');e.className='rdot';e._x=x*IW;e._y=y*IH;e.style.animationDelay=i*.09+'s';m.el.append(e);});seat();},seat=()=>{if(m.px()&&Host.face)m.el.querySelectorAll('.rdot').forEach(e=>{const[a,b]=Host.face.at(e._x,e._y);e.style.left=a+'px';e.style.top=b+'px';});};
  const found=k=>{const q=PHOTO&&PHOTO.read;if(!q)return'';if(k==='H')return'الترطيب يبان هنا';const L=q[k].slice(0,2).map(w=>WHERE[w]);return L.length?(k==='C'?'تفاوت لون: ':'خطوط رفيعة: ')+L.join(' و'):k==='C'?'لون متناسق، والفرق في الإشراقة':'بشرة ملساء، والفرق في النعومة';};
  const paint=()=>{if(Host.face)Host.face.dirty=true;};
  const setA=t=>{ST.forEach(q=>m.s[q+'A']=t[q]);paint();},setB=t=>{ST.forEach(q=>m.s[q]=t[q]);paint();},both=t=>{setA(t);setB(t);m.s.all=1;m.s.land=Array(12).fill(0);};
  const ease=(t,ms,ok)=>{const a={};ST.forEach(q=>a[q]=m.s[q]);return tween(REDUCE?1:ms,k=>{if(!ok())return;k=ss(k);const x={};ST.forEach(q=>x[q]=mixl(a[q],t[q],k));both(x);});};
  /* camera: on phones the window is wide, so the whole face down to the chin stays inside it */
  const wide=()=>m.el.clientWidth/m.el.clientHeight>.9,full=()=>wide()?[.5,(GEO.cy+20)/IH,1]:VIEW.full,cam=i=>wide()?[.5,i?(GEO.cy+80)/IH:0,1]:[.5,.45,1.14];
  const dv=divider(m,cmp,()=>{tok++;}),split=dv.split;
  const say=t=>{if(t)tag.textContent=t;$('send').classList.toggle('on',!!t);};
  /* the three serums share one cap; the tube shows each serum's own colour. Everything is loaded once and stays */
  const DR={};IDS.forEach(id=>{const S=o.srm[id],d=document.createElement('div'),q=document.createElement('div');d.className='sdp';q.className='sdd';d.innerHTML=`<img src="img/pip-${S.k}.png" alt=""><img src="img/cap-C.png" alt="">`;q.innerHTML=o.drop(S.c,'sd'+S.k);box.append(d,q);DR[id]={S,d,q};});
  const wipe=()=>{box.querySelectorAll('.sfilm').forEach(e=>e.remove());IDS.forEach(id=>{DR[id].d.style.opacity=DR[id].q.style.opacity=0;});};
  const seen=i=>i.complete&&i.naturalWidth?true:new Promise(r=>{const f=()=>r(true);i.addEventListener('load',f,{once:true});setTimeout(()=>r(!!i.naturalWidth),6000);});
  const spots=()=>[[GEO.cx,GEO.cy-GEO.ry*.50],[GEO.cx-GEO.rx*.52,GEO.cy+GEO.ry*.17],[GEO.cx+GEO.rx*.52,GEO.cy+GEO.ry*.17],[GEO.cx,GEO.cy+GEO.ry*.80]],REACH=[430,400,400,400],reach=i=>REACH[i]*(PHOTO?GEO.ry/470:1);
  async function dropper(id){const D=DR[id],C=o.srm[SID.C],[pp,cp]=D.d.children;if(!(await Promise.all([seen(pp),seen(cp)])).every(Boolean))return null;
    const W=m.el.clientWidth,H=m.el.clientHeight,c0=cam(0),zy=wide()?W/H>0?IW/IH/(W/H):1:1/c0[2],top=wide()?0:c0[1]-zy/2,room=(spots()[0][1]/IH-top)/zy*H-W*.045-4;
    let rw=W*.128*C.W/C.collar;const tall=w=>w*C.H/C.W*(C.split/C.H+o.pip.H*C.collar/o.pip.collar/C.H);rw*=Math.min(1,room/tall(rw));
    const rh=rw*C.H/C.W,capH=rh*C.split/C.H,pH=rh*o.pip.H*C.collar/o.pip.collar/C.H,pW=rw*o.pip.W*C.collar/o.pip.collar/C.W,dw=Math.max(17,W*.046);
    pp.style.cssText=`left:${rw*C.nx-pW/2}px;top:${capH-2}px;width:${pW}px;height:${pH}px`;cp.style.cssText=`left:0;top:0;width:${rw}px;height:${capH}px`;D.q.style.width=dw+'px';D.q.style.height=dw*1.4+'px';
    return{S:D.S,d:D.d,q:D.q,tx:rw*C.nx,ty:capH+pH*.975,W};}
  /* a drop lands, spreads, and the skin under it changes from that point outwards */
  function land(i,D,ok){const f=Host.face,s=spots()[i],[x,y,sc]=f.at(s[0],s[1]),e=document.createElement('i');e.className='sfilm'+(D.S.clear?' clr':'');const w=GEO.rx*sc*(i===3?1.15:1.5);e.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${w*.84}px;--c:${D.S.c[2]};--r:${D.S.ring}`;box.append(e);setTimeout(()=>e.remove(),2000);
    const k3=i*3;tween(1250,k=>{if(!ok())return;const L=m.s.land.slice();L[k3]=s[0];L[k3+1]=s[1];L[k3+2]=reach(i)*(1-Math.pow(1-k,2.4));m.s.land=L;paint();});}
  async function drip(id,ok){if(REDUCE||!Host.face||!m.px())return;const D=await dropper(id),f=Host.face;if(!D||!ok())return;let px=null;const put=(x,y,a=1)=>{D.d.style.transform=`translate3d(${x-D.tx}px,${y-D.ty}px,0)`;D.d.style.opacity=a;};
    for(const[i,s]of spots().entries()){if(!ok())break;m.to=cam(i);const fall=D.W*(i?.075:.045),g=()=>{const[x,y]=f.at(s[0],s[1]);return[x,y-fall];},a=px||[g()[0]+60,-40];
      await tween(i?420:520,k=>{if(!ok())return;const[x,y]=g();k=ss(k);put(mix(a[0],x,k),mix(a[1],y,k),i?1:k);});if(!ok())break;
      await tween(470,k=>{if(!ok())return;const[x,y]=g(),fl=cl((k-.55)/.45),h=(fall+4)*fl*fl,z=.3+.7*ss(cl(k/.5));put(x,y);D.q.style.opacity=1;D.q.style.transform=`translate3d(${x}px,${y+h-3}px,0) translate(-50%,-12%) scale(${z},${z*(1+.25*Math.sin(fl*Math.PI))})`;});D.q.style.opacity=0;if(!ok())break;px=g();
      land(i,D,ok);await wait(i===3?120:60);}
    if(px&&ok())await tween(320,k=>{if(ok())put(px[0]+40*k,px[1]-60*k,1-k);});}
  /* show these serums on the face: first the concern, then the drops, then before and after side by side */
  async function wear(ids,drops){const id=++tok,ok=()=>id===tok;split(-1);wipe();say('');rings([]);m.el.classList.remove('read');await Host.boot();if(!Host.face||!ok())return;Host.claim(m);if(!PHOTO&&ids.length)await Promise.race([Host.face.marks(),wait(5000)]);if(!ok())return;
    if(!ids.length){m.to=full();await ease(look([]),500,ok);return;}
    let done=ids.filter(i=>!drops.includes(i));
    if(drops.length){m.to=cam(0);await ease(look(done,drops),520,ok);if(!ok())return;say('قبل');await wait(REDUCE?0:500);
      for(const[n,d]of drops.entries()){if(!ok())return;const rest=drops.slice(n+1),nx=[...done,d];both(look(done,[d,...rest]));setB(look(nx,rest));m.s.all=0;const kk=SER[d].k;if(PHOTO&&!REDUCE){m.to=wide()?[.5,(GEO.cy+90)/IH,1]:VIEW.full;m.el.classList.add('read');say('نقرأ البشرة');await wait(1100);m.el.classList.remove('read');if(!ok())return;rings(marked(kk));say(found(kk));await wait(1900);if(!ok())return;}rings([]);say(SER[d].n);await drip(d,ok);if(!ok())return;await wait(REDUCE?0:450);await tween(REDUCE?1:800,k=>{if(ok()){m.s.all=ss(k);paint();}});if(!ok())return;both(look(nx,rest));done=nx;}}
    else await ease(look(ids),400,ok);
    if(!ok())return;say('');m.to=full();both(look(ids));setA(look([],ids));
    if(REDUCE){split(.5);return;}await tween(1000,k=>{if(ok())split(mix(1,.5,ss(k)));});if(!ok())return;await wait(500);await tween(1700,k=>{if(ok()&&!dv.held)split(.5+.17*Math.sin(k*Math.PI*2)*(1-k*.3));});}
  /* wording for her or for him */
  const g=(f,m)=>PHOTO&&PHOTO.man?m:f,sunny=s=>s.sun?g(...s.sun):'';
  function draw(){
    cards.innerHTML=IDS.map(id=>{const s=SER[id],on=pick.includes(id),op=open===id;return`<article class="srm${on?' on':''}${op?' op':''}" style="--ac:${s.ac}${s.k==='H'?';--bf:transparent':''}"><button type="button" class="sch" data-s="${id}" aria-expanded="${op}"><img src="img/bottle-${s.k}.png" alt=""><span><b>${s.n} <em>${o.esc(by(id).price)} ${o.esc(by(id).cur)}</em></b><small>${s.t}</small></span><i aria-hidden="true">${on?'✓':'+'}</i></button><div class="scb"><div><ul>${s.b.map(x=>`<li>${x}</li>`).join('')}</ul><p>${s.f}</p><div class="sca"><div class="pbb">${o.addB(by(id))}${o.buyA(by(id))}</div><button type="button" class="btn line" data-k="${id}" aria-pressed="${on}">${on?g('شيليه من اختياري','شيله من اختياري'):g('اختاريه لبشرتي','اختره لبشرتي')}</button></div></div></div></article>`;}).join('');
    const ks=pick.map(i=>SER[i].k).sort().join(''),sk=SKQ.find(q=>q[0]===skin);let h='';
    if(pick.length){const note=sk&&sk[2]&&(skin==='sens'||pick.includes(SID.H))?sk[2]:'',sug=pick.length===1?IDS.filter(i=>i!==pick[0]):[],sun=pick.map(i=>sunny(SER[i])).filter(Boolean).sort((a,b)=>b.length-a.length)[0];
      h=`<h3>${pick.length===2?'اختيارك: الاثنين مع بعض':'إيش يتحسن في بشرتك؟'}</h3>${pick.length===2?`<p class="sbo">${BOTH[ks]}</p>`:''}<div class="sgr">${pick.map(i=>`<div style="--ac:${SER[i].ac}${SER[i].k==='H'?';--bf:transparent':''}"><b>${SER[i].n}</b><ul>${SER[i].b.map(x=>`<li>${x}</li>`).join('')}</ul></div>`).join('')}</div><p class="snt">يبان الفرق مع الاستخدام المنتظم، تقريبًا خلال شهر، مو من يوم أو يومين.</p>${note?`<p class="snt">${note}</p>`:''}
      ${sug.length?`<div class="sug"><b>${g('تبين تضيفين الثاني؟','تبي تضيف الثاني؟')}</b>${sug.map(i=>`<button type="button" data-k="${i}" style="--ac:${SER[i].ac}"><i></i><span>${SER[i].n}<small>${SER[i].t}</small></span></button>`).join('')}</div>`:''}
      <p class="showto"><b>طريقة الاستخدام</b>${pick.length===2?'على وجه نظيف: 3 إلى 4 قطرات من الأول، وبعد ما يُمتص الثاني، وبعدهم مرطب يناسبك.':'على وجه نظيف: 3 إلى 4 قطرات على الوجه والرقبة، وبعد ما يُمتص مرطب يناسبك.'} ${g('ابعدي','ابعد')} عن منطقة العين.${sun?' '+sun:''}</p>
      <div class="prs">${pick.map(i=>o.prow(by(i))).join('')}</div>`;}
    out.innerHTML=h;out.hidden=!h;aside();}
  function drawQuiz(){quiz.innerHTML=`<fieldset><legend>بشرتك إيش؟</legend><div>${SKQ.map(q=>`<button type="button" data-q="${q[0]}" aria-pressed="${skin===q[0]}">${q[1]}</button>`).join('')}</div></fieldset><fieldset><legend>${g('إيش أكثر شيء تبين يتحسن؟','إيش أكثر شيء تبي يتحسن؟')} <small>واحد أو اثنين</small></legend><div>${GOQ.map((q,i)=>`<button type="button" data-g="${i}" aria-pressed="${goal.includes(i)}">${q[1]}</button>`).join('')}</div></fieldset>`;}
  function advise(){if(!skin||!goal.length)return;const ids=[...new Set(goal.map(i=>SID[GOQ[i][0]]))];if(ids.length<2&&skin==='dry'&&!ids.includes(SID.H))ids.push(SID.H);const nw=ids.filter(i=>!pick.includes(i));const same=ids.length===pick.length&&!nw.length;pick=ids;open='';draw();if(!same)wear(pick,nw.length?nw:[]);
    toMir();}
  /* phones: the mirror stays on top while the cards pass below, and steps aside for the long result */
  const small=()=>innerWidth<=860,toMir=()=>{if(small())scrollTo({top:scrollY+cards.getBoundingClientRect().top-$('mirS').offsetHeight-104,behavior:REDUCE?'auto':'smooth'});};
  const seeCard=()=>setTimeout(()=>{const c=cards.querySelector('.op');if(!c||!small())return;const t=94+$('mirS').offsetHeight,r=c.getBoundingClientRect();if(r.top<$('mirS').getBoundingClientRect().bottom||r.bottom>innerHeight-8)scrollBy({top:r.top-t,behavior:REDUCE?'auto':'smooth'});},REDUCE?30:430);
  const aside=()=>{const r=out.getBoundingClientRect();$('mirS').classList.toggle('away',small()&&!out.hidden&&r.top<innerHeight*.66);};addEventListener('scroll',aside,{passive:true});addEventListener('resize',aside);
  const mode=h=>{document.querySelectorAll('#smode button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.m==='help')===h));quiz.hidden=!h;if(h)drawQuiz();};
  $('smode').onclick=e=>{const b=e.target.closest('button');if(b)mode(b.dataset.m==='help');};
  quiz.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.q)skin=b.dataset.q;else{const i=+b.dataset.g;goal=goal.includes(i)?goal.filter(x=>x!==i):[...goal,i].slice(-2);}const f=b.dataset.q?`[data-q=${skin}]`:`[data-g="${b.dataset.g}"]`;drawQuiz();quiz.querySelector(f).focus({preventScroll:true});advise();};
  const toggle=id=>{if(pick.includes(id)){pick=pick.filter(i=>i!==id);draw();wear(pick,[]);return;}if(pick.length===2){pick=[pick[1]];o.toast('أكثر شيء سيرومين مع بعض');}pick=[...pick,id];draw();wear(pick,open===id&&pick.length===1?[]:[id]);};
  const foc=q=>{const e=$('serum').querySelector(q);if(e)e.focus({preventScroll:true});};
  cards.onclick=e=>{const k=e.target.closest('[data-k]'),s=e.target.closest('[data-s]');if(k){toggle(k.dataset.k);foc(`#scards [data-k="${k.dataset.k}"]`);}else if(s){const id=s.dataset.s,was=open===id;open=was?'':id;draw();foc(`#scards [data-s="${id}"]`);seeCard();if(!was)wear(pick.includes(id)?pick:[id],[id]);else wear(pick,[]);}};
  out.onclick=e=>{const k=e.target.closest('[data-k]');if(k){open='';toggle(k.dataset.k);toMir();}};
  m.tick=dt=>{m.move(dt,3.4);Host.face.live=false;seat();};
  serums.reset=()=>{tok++;open='';pick=[];skin='';goal=[];wipe();split(-1);say('');mode(false);draw();both(look([]));Object.assign(m.s,{p:[0,0,0,0],clean:PHOTO?1:0});rings([]);m.el.classList.remove('read');if(PHOTO)m.s.skin=PHOTO.skin;m.to=full();[m.view.cx,m.view.cy,m.view.s]=m.to;};
  serums.reset();Host.add(m);window.__ser={m,wear,look,state:()=>({open,pick,skin,goal})};
}

/* swap the model for her photo (null puts the model back and wipes every copy) */
async function setPhoto(p,who){
  if(p){await Host.boot();if(!Host.face||!Host.face.ready)return false;try{Host.face.setPhoto(p);}catch(e){Host.face.clearPhoto();return false;}
    PHOTO={skin:p.skin,man:who==='m',read:p.read};PATH=p.PATH;VIEW=p.VIEW;LIP=p.LIP;GEO=p.GEO;}
  else{PHOTO=null;({PATH,VIEW,LIP,GEO}=MODEL);if(Host.face)Host.face.clearPhoto();Host.list.forEach(m=>{m.still.width=m.still.height=0;});}
  const f=Host.face;wash.reset();serums.reset();tryOn.reset();if(f){f.dirty=true;Host.list.forEach(m=>{const c=m.still;c.width=c.height=0;});if(f.ready)f.draw();}
  words(!!(PHOTO&&PHOTO.man));return true;}
/* the ritual text speaks to him or to her */
function words(man){document.querySelectorAll('[data-man]').forEach(e=>{if(!e.dataset.her)e.dataset.her=e.textContent;e.textContent=man?e.dataset.man:e.dataset.her;});}
window.BelloraStudio={LOOK,init(P,o){wash(P,o);serums(P,o);tryOn(P,o);},Host,setPhoto,start:()=>wash.start(),get photo(){return !!PHOTO;}};
})();
