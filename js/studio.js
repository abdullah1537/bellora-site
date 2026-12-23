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
    this.s=Object.assign({skin:SKINS[2][1],brow:PEN[303].c,kohl:PEN[101].c,lip:PEN[208].c,p:[0,0,0],wl:0,cream:0,milk:0,foam:0,wet:0,bare:0,clean:0},s);}
  move(dt,sp=4.2){const v=this.view,t=this.to,k=REDUCE?1:1-Math.exp(-dt*sp);const d=Math.abs(v.cx-t[0])+Math.abs(v.cy-t[1])+Math.abs(v.s-t[2]);if(d>.0004){v.cx=mix(v.cx,t[0],k);v.cy=mix(v.cy,t[1],k);v.s=mix(v.s,t[2],k);Host.face.dirty=true;}}
  px(){return Host.cur===this;}
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function tween(ms,fn){return new Promise(r=>{const t0=performance.now();(function f(n){const k=cl((n-t0)/ms);fn(k);k<1?requestAnimationFrame(f):r();})(t0);});}

/* ---------- makeup try-on ---------- */
function tryOn(P,o){
  const byCode=c=>P.find(p=>p.code===c),T={brow:'304',kohl:'101',liner:'202'},IDX={brow:0,kohl:1,liner:2},KEY={brow:'brow',kohl:'kohl',liner:'lip'};
  const m=new Mirror($('mirT'),{skin:SKINS[2][1]}),pen=$('tpen');let tab='brow',tok=0,penS={a:0,x:0,y:0,r:0,ta:0};
  const setShade=t=>{m.s[KEY[t]]=PEN[T[t]].c;if(t==='kohl')m.s.wl=T.kohl==='102'?1:0;if(Host.face)Host.face.dirty=true;};['brow','kohl','liner'].forEach(setShade);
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
  async function apply(t,quick){const id=++tok,ok=()=>id===tok;const i=IDX[t],code=T[t],wl=code==='102';
    m.s.bare=0;$('ba').setAttribute('aria-pressed','false');pen.dataset.c=code;pen.src='img/pen-'+code+'.webp';
    m.to=t==='kohl'?VIEW.kL:VIEW[t];const s0=t==='kohl'&&wl?.26:.01;placePen(...tip(t,s0),t);
    /* fade the previous shade out before drawing the new one */
    if(m.s.p[i]>0){const old=m.s.p[i];await tween(260,k=>{if(ok())m.fadeOut=k;});if(!ok())return false;}
    m.s.p[i]=0;setShade(t);Host.face.dirty=true;
    await wait(REDUCE?0:520);if(!ok())return false;penS.ta=1;await wait(REDUCE?0:260);if(!ok())return false;
    const dur=REDUCE?1:t==='kohl'?(wl?2300:3300):t==='brow'?2700:2900;
    await tween(dur,k=>{if(!ok())return;let s;if(t==='kohl'&&wl)s=k<.46?mix(.26,.49,k/.46):k<.54?mix(.49,.76,(k-.46)/.08):mix(.76,1,(k-.54)/.46);else s=mix(0,1,k);
      const[x,y]=tip(t,s);placePen(x,y,t);m.s.p[i]=(s+.02)/1.05;if(t==='kohl')m.to=s>.485?VIEW.kR:VIEW.kL;Host.face.dirty=true;});
    if(!ok())return false;m.s.p[i]=1;Host.face.dirty=true;penS.ta=0;if(t==='kohl')m.to=VIEW.kohl;await wait(quick?500:1100);if(!ok())return false;m.to=VIEW.full;await wait(quick?500:750);return ok();}
  const list=t=>P.filter(p=>p.type===t).sort((a,b)=>a.code.localeCompare(b.code)),shortName=p=>p.name.split(/[–-]/).pop().trim();
  function ui(){const p=byCode(T[tab]);
    document.querySelectorAll('#ttabs button').forEach(b=>{const on=b.dataset.t===tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);});
    $('tshades').innerHTML=list(tab).map(x=>`<button type="button" data-c="${x.code}" class="${x.code===T[tab]?'on':''}" aria-pressed="${x.code===T[tab]}"><i style="background:${PEN[x.code].c}"></i><b>${x.code}</b><span>${o.esc(shortName(x))}</span></button>`).join('');
    $('tsel').innerHTML=`<img src="${o.esc(p.img)}" alt=""><div><h3>${o.esc(p.name)}</h3><p>${o.esc(p.sub)}</p><div class="row"><b>${o.esc(p.price)} <small>${o.esc(p.cur)}</small></b><button class="btn" type="button" id="toAdd">أضيفي إلى السلة</button><a href="#p-${o.esc(p.id)}">التفاصيل</a></div></div>`;
    $('toAdd').onclick=()=>o.add(p.id,1);
    const L=['brow','kohl','liner'].map(t=>byCode(T[t])),sum=L.reduce((a,x)=>a+x.price,0);
    $('look').innerHTML=`<div class="lk">${L.map(x=>`<span><i style="background:${PEN[x.code].c}"></i>${x.code}</span>`).join('')}</div><button type="button" id="lookAdd"><span>أضيفي الإطلالة كاملة</span><b>${o.money(sum)} ر.س</b></button>`;
    $('lookAdd').onclick=()=>L.forEach(x=>o.add(x.id,1));}
  $('tskins').innerHTML=SKINS.map(([n,c],i)=>`<button type="button" data-i="${i}" aria-label="بشرة ${n}"><i style="background:${c}"></i><span>${n}</span></button>`).join('');
  let si=2;const skinUI=()=>document.querySelectorAll('#tskins button').forEach((b,i)=>{b.classList.toggle('on',i===si);b.setAttribute('aria-pressed',i===si);});skinUI();
  $('tskins').onclick=e=>{const b=e.target.closest('button');if(!b)return;si=+b.dataset.i;skinUI();const a=hex(m.s.skin),z=hex(SKINS[si][1]);const id=tryOn.sk=(tryOn.sk||0)+1;tween(REDUCE?1:650,k=>{if(id!==tryOn.sk)return;const h=toHex(a.map((v,i)=>mix(v,z[i],ss(k))));if(PHOTO)return;Host.list.forEach(x=>x.s.skin=h);if(Host.face)Host.face.dirty=true;});};
  const settle=()=>{for(const t in T)if(t!==tab&&m.s.p[IDX[t]]<1){const i=IDX[t];setShade(t);m.s.p[i]=1;}};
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
  tryOn.reset=()=>{gen++;tok++;ran=false;auto=true;busy=false;penS.a=penS.ta=0;pen.style.visibility='hidden';m.s.p=[0,0,0];m.s.bare=0;$('ba').setAttribute('aria-pressed','false');m.s.clean=PHOTO?1:0;Host.list.forEach(x=>x.s.skin=PHOTO?PHOTO.skin:SKINS[si][1]);m.to=VIEW.full;m.view.cx=m.view.cy=.5;m.view.s=1;tab='brow';ui();demo();};
  Host.add(m);window.__try={m,apply,T,ui,setTab:t=>{tab=t;ui();}};
}

/* ---------- cleansing ritual on the skin ---------- */
function wash(P,o){
  const MW=410,MH=512,mk=document.createElement('canvas');mk.width=MW;mk.height=MH;const g=mk.getContext('2d',{willReadFrequently:false});
  const m=new Mirror($('mirW'),{p:[1,1,1],cream:1,foam:1});m.mask=mk;
  const ring=$('wring'),bt=$('wbot'),steps=[...document.querySelectorAll('#wsteps li')],bar=$('wbar');
  let step=0,cov=new Set(),run=0,manual=0,pos=null,prev=null,held=false,tool=0,done=false;
  const cells=()=>{const a=[];for(let y=0;y<9;y++)for(let x=0;x<7;x++)if(((x*.909-2.727)/3)**2+((y-4)/4.76)**2<1)a.push(x+','+y);return new Set(a);},CELLS=cells();
  const cell=(x,y)=>Math.round(((x-GEO.cx)/GEO.rx*350+318)/106)+','+Math.round(((y-GEO.cy)/GEO.ry*500+420)/105);
  function reset(){g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,MW,MH);up();cov.clear();m.s.milk=0;m.s.wet=0;m.s.p=PHOTO?[0,0,0]:[1,1,1];m.s.skin=PHOTO?PHOTO.skin:m.s.skin;m.s.cream=1;m.s.foam=1;done=false;$('wend').classList.remove('on');}
  const up=()=>{if(Host.face&&m.px())Host.face.mask(mk);};
  function stamp(x,y){const X=x/IW*MW,Y=y/IH*MH;const dab=(R,c)=>{const q=g.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,c[0]);q.addColorStop(.55,c[1]);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(X-R,Y-R,R*2,R*2);};
    g.globalCompositeOperation='lighter';if(step===1){dab(30,['rgba(255,0,0,.20)','rgba(255,0,0,.09)']);dab(27,['rgba(0,255,0,.34)','rgba(0,255,0,.20)']);}else dab(35,['rgba(0,0,255,.24)','rgba(0,0,255,.11)']);
    const c=cell(x,y);if(CELLS.has(c))cov.add(c);}
  function rub(x,y){if(prev){const d=Math.hypot(x-prev[0],y-prev[1]),n=Math.min(40,Math.ceil(d/22));for(let i=1;i<=n;i++)stamp(mix(prev[0],x,i/n),mix(prev[1],y,i/n));}else stamp(x,y);prev=[x,y];up();}
  function rinse(k){const y0=k*1.4*MH-90;g.globalCompositeOperation='multiply';for(let x=0;x<MW;x+=5){const yo=y0+Math.sin(x*.021+1)*34+Math.sin(x*.053+k*3)*16+Math.sin(x*.11)*7;if(yo<=-44)continue;const q=g.createLinearGradient(0,yo-44,0,yo+44);q.addColorStop(0,'rgb(0,255,0)');q.addColorStop(1,'rgb(255,255,255)');g.fillStyle='rgb(0,255,0)';if(yo>44)g.fillRect(x,0,5,yo-44);g.fillStyle=q;g.fillRect(x,yo-44,5,88);}up();}
  /* circular massage path: forehead → eyes → cheeks → mouth → chin */
  const path=t=>{const y=mix(462,1335,t),hw=322*Math.sqrt(Math.max(.12,1-((y-880)/520)**2));const w=t*Math.PI*2*5.2;return[GEO.cx+(Math.sin(w)*hw+Math.cos(w*4.1)*44)*GEO.rx/350,GEO.cy+(y-890+Math.sin(w*4.1)*46)*GEO.ry/500];};
  const setStep=n=>{step=n;prev=null;steps.forEach((l,i)=>{l.classList.toggle('on',i===n-1);l.classList.toggle('ok',i<n-1);});};
  const prog=k=>bar.style.setProperty('--k',k);
  async function rubStep(n,id,from){setStep(n);cov.clear();tool=n===1?1:2;const need=n===1?.93:.9;let t=0,lt=performance.now(),jump=true;
    await new Promise(res=>{(function f(now){if(id!==run)return res();const dt=Math.min(60,now-lt);lt=now;
      if(m.on){if(!held&&now-manual>2600){if(jump){prev=null;jump=false;}t=Math.min(1,t+dt/(n===1?6200:5600));const q=path(t);pos=q;rub(q[0],q[1]);}else jump=true;}
      const c=cl(cov.size/(CELLS.size*need));prog((n===1?0:.5)+c*.35);if(t>=1||c>=1)return res();requestAnimationFrame(f);})(lt);});
    tool=0;}
  async function play(from=1){const id=++run,ok=()=>id===run;manual=0;held=false;$('wplay').hidden=true;if(from===1)reset();else if(from===3){g.globalCompositeOperation='source-over';g.fillStyle='rgb(0,255,0)';g.fillRect(0,0,MW,MH);up();m.s.wet=0;$('wend').classList.remove('on');}
    if(from<=1){m.to=[.5,.44,1.16];await rubStep(1,id);if(!ok())return;
      g.globalCompositeOperation='lighter';g.fillStyle='rgb(0,255,0)';g.fillRect(0,0,MW,MH);up();await wait(350);if(!ok())return;}
    if(from<=2){setStep(2);if(from===2){reset();g.globalCompositeOperation='source-over';g.fillStyle='rgb(200,255,0)';g.fillRect(0,0,MW,MH);up();}
      await tween(2000,k=>{if(ok()){m.s.milk=ss(k);prog(.35+k*.08);if(Host.face)Host.face.dirty=true;}});if(!ok())return;await wait(300);
      await tween(1700,k=>{if(ok()){rinse(ss(k));prog(.43+k*.07);}});if(!ok())return;m.s.milk=0;}
    if(from<=3){await wait(250);if(!ok())return;await rubStep(3,id);if(!ok())return;await wait(450);}
    if(!ok())return;setStep(4);if(from===4){g.globalCompositeOperation='source-over';g.fillStyle='rgb(0,255,200)';g.fillRect(0,0,MW,MH);up();}
    await tween(2300,k=>{if(ok()){rinse(ss(k));m.s.wet=ss(k*1.2-.2);prog(.85+k*.15);}});if(!ok())return;
    m.to=VIEW.full;done=true;steps.forEach(l=>{l.classList.add('ok');l.classList.remove('on');});$('wend').classList.add('on');$('wplay').hidden=false;$('wnext').hidden=false;}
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
  $('wadd').onclick=()=>{o.add('722549823',1);o.add('1859316901',1);};
  wash.reset=()=>{run++;tool=0;step=0;pos=null;reset();$('wnext').hidden=true;$('wplay').hidden=false;prog(0);steps.forEach(l=>l.classList.remove('on','ok'));m.to=VIEW.full;m.view.cx=m.view.cy=.5;m.view.s=1;};
  wash.start=()=>{ran=true;Host.claim(m);play(1);};
  reset();let ran=false;
  new IntersectionObserver(async(en,ob)=>{if(!en[0].isIntersecting||ran)return;ran=true;ob.disconnect();await Host.boot();if(!Host.face)return;await wait(700);if(!run)play(1);},{threshold:.45}).observe(el);
  Host.add(m);window.__wash={m,play,get step(){return step;},get done(){return done;}};
}
/* swap the model for her photo (null puts the model back and wipes every copy) */
async function setPhoto(p,who){
  if(p){await Host.boot();if(!Host.face||!Host.face.ready)return false;try{Host.face.setPhoto(p);}catch(e){Host.face.clearPhoto();return false;}
    PHOTO={skin:p.skin,man:who==='m'};PATH=p.PATH;VIEW=p.VIEW;LIP=p.LIP;GEO=p.GEO;}
  else{PHOTO=null;({PATH,VIEW,LIP,GEO}=MODEL);if(Host.face)Host.face.clearPhoto();Host.list.forEach(m=>{m.still.width=m.still.height=0;});}
  const f=Host.face;wash.reset();tryOn.reset();if(f){f.dirty=true;Host.list.forEach(m=>{const c=m.still;c.width=c.height=0;});if(f.ready)f.draw();}
  words(!!(PHOTO&&PHOTO.man));return true;}
/* the ritual text speaks to him or to her */
function words(man){document.querySelectorAll('[data-man]').forEach(e=>{if(!e.dataset.her)e.dataset.her=e.textContent;e.textContent=man?e.dataset.man:e.dataset.her;});}
window.BelloraStudio={init(P,o){wash(P,o);tryOn(P,o);},Host,setPhoto,start:()=>wash.start(),get photo(){return !!PHOTO;}};
})();
