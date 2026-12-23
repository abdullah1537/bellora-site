/* Bellora · stands page — scroll film of the Color Wave stand + drag-to-rotate views of every other stand */
(function(){
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ss=t=>{t=cl(t);return t*t*(3-2*t);},io=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;},seg=(k,a,b)=>cl((k-a)/(b-a));
const pad=n=>String(n).padStart(2,'0'),load=(src,cb)=>{const i=new Image();i.decoding='async';i.onload=()=>cb&&cb(i);i.src=src;return i;},ok=i=>i&&i.complete&&i.naturalWidth;
/* nearest frame that has already arrived, so nothing ever flashes empty */
const near=(fr,i)=>{for(let d=0;d<fr.length;d++){if(ok(fr[i-d]))return fr[i-d];if(ok(fr[i+d]))return fr[i+d];}return null;};
/* load the middle and the ends first, then fill in between */
function frames(dir,n,cb){const fr=Array(n).fill(null),order=[];for(let st=n-1;st>=1;st=st>>1)for(let i=0;i<n;i+=st)if(!order.includes(i))order.push(i);let p=0;const next=()=>{if(p>=order.length)return;const i=order[p++];fr[i]=load(`img/st/${dir}-${pad(i)}.webp`,()=>{cb&&cb();next();});fr[i].onerror=next;};const s=order.indexOf((n-1)/2);if(s>0){order.splice(s,1);order.unshift((n-1)/2);}for(let q=0;q<4;q++)next();return fr;}
function drag(el,cb){let id=null,x=0;el.addEventListener('pointerdown',e=>{id=e.pointerId;x=e.clientX;el.setPointerCapture(id);el.classList.add('held');});el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;cb((e.clientX-x)/el.clientWidth);x=e.clientX;});const up=()=>{id=null;el.classList.remove('held');};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);}

/* four corners of the advert screen in every frame (x right, y down, fractions of the frame), measured from the 3D camera */
const SCREEN=/*SCR*/[[[0.45157,0.1181],[0.76086,0.12091],[0.76086,0.24926],[0.45157,0.25365]],[[0.43202,0.11816],[0.7562,0.12066],[0.7562,0.24965],[0.43202,0.25356]],[[0.41289,0.11824],[0.7502,0.12041],[0.7502,0.25005],[0.41289,0.25344]],[[0.39427,0.11833],[0.74288,0.12017],[0.74288,0.25042],[0.39427,0.25329]],[[0.37627,0.11845],[0.73427,0.11994],[0.73427,0.25079],[0.37627,0.2531]],[[0.35901,0.11858],[0.72437,0.1197],[0.72437,0.25114],[0.35901,0.2529]],[[0.34258,0.11874],[0.71323,0.11949],[0.71323,0.25149],[0.34258,0.25267]],[[0.32706,0.1189],[0.70092,0.11928],[0.70092,0.25181],[0.32706,0.2524]],[[0.31254,0.11908],[0.68746,0.11908],[0.68746,0.25212],[0.31254,0.25212]],[[0.29908,0.11928],[0.67294,0.1189],[0.67294,0.2524],[0.29908,0.25181]],[[0.28677,0.11949],[0.65742,0.11874],[0.65742,0.25267],[0.28677,0.25149]],[[0.27563,0.1197],[0.64099,0.11858],[0.64099,0.2529],[0.27563,0.25114]],[[0.26573,0.11994],[0.62373,0.11845],[0.62373,0.2531],[0.26573,0.25079]],[[0.25712,0.12017],[0.60573,0.11833],[0.60573,0.25329],[0.25712,0.25042]],[[0.2498,0.12041],[0.58711,0.11824],[0.58711,0.25344],[0.2498,0.25005]],[[0.2438,0.12066],[0.56798,0.11816],[0.56798,0.25356],[0.2438,0.24965]],[[0.23914,0.12091],[0.54843,0.1181],[0.54843,0.25365],[0.23914,0.24926]]]/*SCR*/;
/* CSS matrix that lays a w×h board on to a quad (tl,tr,br,bl) */
function quad(w,h,[p0,p1,p2,p3]){const dx1=p1[0]-p2[0],dx2=p3[0]-p2[0],sx=p0[0]-p1[0]+p2[0]-p3[0],dy1=p1[1]-p2[1],dy2=p3[1]-p2[1],sy=p0[1]-p1[1]+p2[1]-p3[1],D=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/D,q=(dx1*sy-sx*dy1)/D;
  const a=p1[0]-p0[0]+g*p1[0],b=p3[0]-p0[0]+q*p3[0],d=p1[1]-p0[1]+g*p1[1],e=p3[1]-p0[1]+q*p3[1];return`matrix3d(${a/w},${d/w},0,${g/w},${b/h},${e/h},0,${q/h},0,0,1,0,${p0[0]},${p0[1]},0,1)`;}

/* ---- drag-to-rotate exhibit */
function Spin(el,n,REDUCE){
  const cv=el.querySelector('canvas'),c=cv.getContext('2d'),ad=el.querySelector('.ad'),sets={};let dir=el.dataset.f,prev=null,fade=1,pos=.5,target=.5,vis=false,touched=false,key='',t0=0;
  const size=()=>{const s=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight;if(w&&(cv.width!==Math.round(w*s)||cv.height!==Math.round(h*s))){cv.width=Math.round(w*s);cv.height=Math.round(h*s);}key='';};
  const need=()=>{if(!sets[dir])sets[dir]=frames(dir,n);};
  drag(el,d=>{touched=true;target=cl(target+d*1.15);});
  el.tabIndex=0;el.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){touched=true;target=cl(target+d/(n-1));e.preventDefault();}});
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis){need();size();}if(ad)ad.classList.toggle('run',vis);},{rootMargin:'50% 0px'}).observe(el);
  addEventListener('resize',size);
  /* finish buttons next to the stand */
  const box=el.closest('.ex');box&&box.querySelectorAll('.fin button').forEach((b,_,all)=>b.addEventListener('click',()=>{if(b.dataset.f===dir)return;all.forEach(o=>o.setAttribute('aria-pressed',o===b));prev=dir;dir=b.dataset.f;fade=0;need();}));
  const put=(im,al)=>{const s=Math.min(cv.width/im.naturalWidth,cv.height/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s,x=(cv.width-w)/2,y=cv.height-h;c.globalAlpha=al;c.drawImage(im,x,y,w,h);c.globalAlpha=1;return[x,y,w,h];};
  return now=>{if(!vis||!sets[dir])return;if(!t0)t0=now;if(!touched&&!REDUCE)target=.5+.36*Math.sin((now-t0)/2600);pos+=(target-pos)*.14;const i=Math.round(pos*(n-1)),im=near(sets[dir],i);
    if(im&&fade<1)fade=REDUCE?1:Math.min(1,fade+.055);const old=prev&&fade<1?near(sets[prev],i):null,k=(im?im.src:'')+fade;if((!im&&!old)||k===key||!cv.width)return;key=k;
    c.clearRect(0,0,cv.width,cv.height);c.imageSmoothingQuality='high';if(old)put(old,1);if(!im)return;const r=put(im,old?ss(fade):1);if(fade>=1)prev=null;
    if(ad&&SCREEN){const q=SCREEN[sets[dir].indexOf(im)],s=cv.clientWidth/cv.width;if(q)ad.style.transform=quad(640,360,q.map(p=>[cv.offsetLeft+(r[0]+p[0]*r[2])*s,cv.offsetTop+(r[1]+p[1]*r[3])*s]));ad.style.visibility=q?'visible':'hidden';}};
}

/* ---- scroll film. Points are fractions of the frame (x right, y down), measured from the 3D camera */
const N=25,AR=880/1376,PT={l:.28846,r:.71154,t:.04454,h:.14817,p:.3439,c:.5051,b:.96565,pen:.24258,care:.4268,mono:.69507},HI={x0:.27,x1:.73,y0:.015,y1:.56};
window.BelloraStands=function(root,opt){
  const REDUCE=opt.reduce,$=s=>root.querySelector(s),sec=$('#sx'),st=sec.querySelector('.stage'),cv=st.querySelector('canvas'),c=cv.getContext('2d'),svg=st.querySelector('svg'),cap=[...st.querySelectorAll('.scap')],tit=st.querySelector('.stit'),hint=st.querySelector('.shint');
  let W=0,H=0,mob=false,S=1,fr=null,off=null,hi=null,sm=0,first=true,vis=false,lit=0,litOn=false,litT=0,turn=0,turnT=0;
  const size=()=>{W=st.clientWidth;H=st.clientHeight;if(!W)return;mob=W<=860;S=Math.min(devicePixelRatio||1,mob?2.2:1.7);cv.width=Math.round(W*S);cv.height=Math.round(H*S);svg.setAttribute('viewBox',`0 0 ${W} ${H}`);};
  drag(st,d=>{if(sm>.88||sm<.02)turnT=cl(turnT+d*1.3,-1,1);});
  const L=(k,a,b)=>svg.querySelector(k).setAttribute(a,b);
  function draw(now){
    const r=sec.getBoundingClientRect(),k0=cl(-r.top/(r.height-innerHeight));sm=first||REDUCE||Math.abs(k0-sm)>.3?k0:sm+(k0-sm)*.12;first=false;const k=sm;if(!W)return;
    /* lights: a short start-up flicker, then steady */
    const want=k>.085;if(want!==litOn){litOn=want;litT=now;}const lt=(now-litT)/1000;const L1=REDUCE?1:lt<.10?lt/.10*.7:lt<.20?.15:lt<.30?.85:lt<.42?.35:ss((lt-.42)/.4)*.65+.35;lit=litOn?L1:Math.max(0,1-lt/.35);if(litOn&&k>.3)lit=1;
    if(k<.86&&k>.03)turnT=0;turn+=(turnT-turn)*.12;
    /* camera keys: focus x,y (frame), zoom, anchor x,y (stage) */
    const hF=mob?H*.74:Math.min(H*.845,(H-160)/.95),yF=mob?Math.min(.56,(H-82-.466*hF)/H):.51,av=H-408,zE=mob?Math.min(.74,av/(.931*hF)):1,yE=mob?(139+av/2)/H:.52,tx=mob?.5:.33,zP=(mob?W*.94:W*.44)/(hF*AR*.372),ay=mob?.36:.54;
    const K=[[0,.5,.5,mob?.80:.94,.5,mob?.655:.56],[.10,.5,.5,1,.5,yF],[.40,.5,.5,1,.5,yF],[.545,.5,.5,1,.5,yF],[.635,.5,PT.pen,zP,tx,ay],[.705,.5,PT.pen,zP*1.05,tx,ay],[.775,.5,PT.care,zP,tx,ay],[.835,.5,PT.care,zP*1.05,tx,ay],[.915,.5,.5,1,mob?.5:.36,yE],[1,.5,.5,1,mob?.5:.36,yE]];
    let i=0;while(i<K.length-2&&k>K[i+1][0])i++;const A=K[i],B=K[i+1],t=io(seg(k,A[0],B[0]));const m=q=>mix(A[q],B[q],t);
    let z=Math.exp(mix(Math.log(A[3]),Math.log(B[3]),t));if(mob&&k>.835)z*=mix(1,zE,ss(seg(k,.835,.915)));const h=hF*z,w=h*AR,x=m(4)*W-m(1)*w,y=m(5)*H-m(2)*h+(1-ss(seg(-r.top/innerHeight,-.75,-.02)))*H*.12*(k<=0?1:0);
    /* rotation: from three-quarter to front, free again at the end */
    let a=-1+io(seg(k,.115,.385));a=cl(a+turn*(k>.86?1:k<.03?.6:0),-1,1);const im=near(fr,Math.round((a+1)/2*(N-1)));
    c.setTransform(S,0,0,S,0,0);c.clearRect(0,0,W,H);c.imageSmoothingQuality='high';
    if(im){const base=a<-.96&&ok(off)?off:null;if(base&&lit<1){c.drawImage(base,x,y,w,h);c.globalAlpha=lit;}c.drawImage(im,x,y,w,h);c.globalAlpha=1;
      const hz=ss(seg(z,1.12,1.6));if(hz>0&&ok(hi)&&Math.abs(a)<.02){c.globalAlpha=hz;c.drawImage(hi,x+HI.x0*w,y+HI.y0*h,(HI.x1-HI.x0)*w,(HI.y1-HI.y0)*h);c.globalAlpha=1;}}
    st.style.setProperty('--lit',lit);st.style.setProperty('--gx',(x+w/2)+'px');st.style.setProperty('--gy',(y+h*.985)+'px');st.style.setProperty('--gw',w*.62+'px');st.style.setProperty('--gz',cl(1.6-z*.6));
    /* title */
    const tk=mob?1-ss(seg(k,.015,.055)):1-ss(seg(k,.10,.17));tit.style.opacity=tk;tit.style.visibility=tk<.01?'hidden':'visible';tit.style.transform=`translate3d(0,${-(1-tk)*60}px,0)`;
    /* dimension lines draw themselves over the front view */
    const d=ss(seg(k,.392,.415))*(1-ss(seg(k,.545,.575)));svg.style.opacity=d;svg.style.visibility=d<.01?'hidden':'visible';
    if(d>0){const X=v=>x+v*w,Y=v=>y+v*h,p=q=>io(seg(k,.392+q*.012,.430+q*.012)),gx=X(PT.l)-(mob?22:46),rx=X(PT.r)+(mob?16:42),by=Y(PT.b)+(mob?30:28);
      const line=(n,x1,y1,x2,y2,q)=>{const e=svg.querySelector(n),mx=(x1+x2)/2,my=(y1+y2)/2,v=p(q),g=e.children,dx=(x2-x1)/2*v,dy=(y2-y1)/2*v,vert=x1===x2;
        const set=(o,a,b,cc,dd)=>{o.setAttribute('x1',a);o.setAttribute('y1',b);o.setAttribute('x2',cc);o.setAttribute('y2',dd);};set(g[0],mx-dx,my-dy,mx+dx,my+dy);if(vert){set(g[1],x1-7,my-dy,x1+7,my-dy);set(g[2],x1-7,my+dy,x1+7,my+dy);}else{set(g[1],mx-dx,y1-7,mx-dx,y1+7);set(g[2],mx+dx,y1-7,mx+dx,y1+7);}
        g[3].style.opacity=ss(v*2-1);return[mx,my,g[3]];};
      const tr=(o,X_,Y_)=>o.setAttribute('transform',`translate(${X_} ${Y_})`);let q;
      q=line('.dH',gx,Y(PT.t),gx,Y(PT.b),0);tr(q[2],mob?gx-10:gx-18,q[1]);
      q=line('.dW',X(PT.l),by,X(PT.r),by,1);tr(q[2],q[0],by+(mob?26:30));
      [['.d1',PT.t,PT.h],['.d2',PT.h,PT.p],['.d3',PT.p,PT.c],['.d4',PT.c,PT.b]].forEach(([n,a_,b_],j)=>{q=line(n,rx,Y(a_)+3,rx,Y(b_)-3,2+j);tr(q[2],rx+(mob?10:20),q[1]);});}
    const w3=[[.615,.70],[.755,.835],[.905,2]];cap.forEach((e,j)=>{const v=ss(seg(k,w3[j][0],w3[j][0]+.035))*(1-ss(seg(k,w3[j][1],w3[j][1]+.03)));e.style.opacity=v;e.style.visibility=v<.01?'hidden':'visible';e.style.pointerEvents=v>.6?'auto':'none';e.style.transform=`translate3d(0,${(1-v)*30}px,0)`;});
    const hk=k>.93?1:0;hint.style.opacity=hk*(Math.abs(turnT)>.04?0:1);st.style.cursor=hk?'grab':'';
  }
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis){size();if(!fr){off=load('img/st/wave-off.webp');fr=frames('wave',N);const go=()=>{hi=hi||load('img/st/wave-hi.webp');};setTimeout(go,900);}first=true;}},{rootMargin:'40% 0px'}).observe(sec);
  addEventListener('resize',size);
  const spins=[...root.querySelectorAll('.spin')].map(e=>Spin(e,17,REDUCE));
  (function loop(n){if(root.classList.contains('on')){if(vis)draw(n);spins.forEach(f=>f(n));}requestAnimationFrame(loop);})(performance.now());
};
})();
