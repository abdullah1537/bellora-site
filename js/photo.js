/* Bellora · her own photo in the mirror.
   PRIVACY — a condition of this site: the photo is read, aligned and shown inside this page's memory only.
   No upload, no storage, no download, no analytics. It is wiped when she taps delete, when the page is
   refreshed, closed or put away in the back/forward cache, and after ten idle minutes. */
(function(){
const IW=1638,IH=2048,IDLE=6e5,SHARP=.20,SOFT=.085;
const $=i=>document.getElementById(i),cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v);};
const lum=(r,g,b)=>.2126*r+.7152*g+.0722*b,LUT=Float32Array.from({length:256},(_,i)=>Math.pow(i/255,2.2)),enc=v=>255*Math.pow(cl(v),1/2.2);
const I={
  lipO:[61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146],lipI:[78,191,80,81,82,13,312,311,310,415,308,324,318,402,317,14,87,178,88,95],
  oval:[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109],
  L:{up:[133,173,157,158,159,160,161,246,33],lo:[33,7,163,144,145,153,154,155,133],lid:[190,56,28,27,29,30,247],lid2:[189,221,222,223,224,225,113],und:[112,26,22,23,24,110,25],bu:[107,66,105,63,70],bl:[55,65,52,53,46]},
  R:{up:[362,398,384,385,386,387,388,466,263],lo:[263,249,390,373,374,380,381,382,362],lid:[414,286,258,257,259,260,467],lid2:[413,441,442,443,444,445,342],und:[341,256,252,253,254,339,255],bu:[336,296,334,293,300],bl:[285,295,282,283,276]}};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;},cx=c=>c.getContext('2d',{willReadFrequently:true}),kill=(...a)=>a.forEach(c=>{if(c&&c.getContext){c.width=c.height=0;}});
class Say extends Error{}
/* ---------- face finder: runs on her device, files come from this site only ---------- */
let LM=null;
function lib(){return LM||(LM=(async()=>{const B=new URL('js/vision/',document.baseURI).href,v=await import(B+'vision.js');
  return v.FaceLandmarker.createFromOptions({wasmLoaderPath:B+'vision_wasm_internal.js',wasmBinaryPath:B+'vision_wasm_internal.wasm'},{baseOptions:{modelAssetPath:B+'face_landmarker.task',delegate:'CPU'},runningMode:'IMAGE',numFaces:4,minFaceDetectionConfidence:.45,minFacePresenceConfidence:.45});})().catch(e=>{LM=null;throw e;}));}
const G=(f,m)=>who==='m'?m:f;
async function decode(f){let i,u;try{i=await createImageBitmap(f,{imageOrientation:'from-image'});}catch(e){
    u=URL.createObjectURL(f);try{i=new Image();i.src=u;await i.decode();}catch(e){URL.revokeObjectURL(u);throw new Say(/hei[cf]/i.test(f.type+f.name)?G('صورتك بصيغة HEIC وهذا المتصفح ما يفتحها. اضغطي «تصوير الحين»، أو احفظيها بصيغة JPG.','صورتك بصيغة HEIC وهذا المتصفح ما يفتحها. اضغط «تصوير الحين»، أو احفظها بصيغة JPG.'):G('ما قدرنا نفتح الصورة. جرّبي صورة ثانية.','ما قدرنا نفتح الصورة. جرّب صورة ثانية.'));}}
  const w=i.width||i.naturalWidth,h=i.height||i.naturalHeight,k=Math.min(1,2800/Math.max(w,h)),c=cv(Math.round(w*k),Math.round(h*k)),g=cx(c);g.imageSmoothingQuality='high';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);if(i.close)i.close();else i.src='';if(u)URL.revokeObjectURL(u);return c;}
const eyeC=(p,s)=>{const a=[...I[s].up,...I[s].lo];return[a.reduce((q,i)=>q+p[i][0],0)/a.length,a.reduce((q,i)=>q+p[i][1],0)/a.length];};
function find(lm,src,W,H){const span=f=>{const a=eyeC(f,'L'),b=eyeC(f,'R');return Math.hypot(a[0]-b[0],a[1]-b[1]);},big=r=>Math.max(0,...r.map(span)),pts=(c,inv)=>lm.detect(c).faceLandmarks.map(f=>f.map(q=>inv(q.x*c.width,q.y*c.height))),run=(w,h,fn,inv)=>{const c=cv(Math.round(w),Math.round(h));fn(cx(c));const r=pts(c,inv);kill(c);return r;};
  let r=pts(src,(x,y)=>[x,y]);const m=Math.min(W,H);if(big(r)>m*.07)return r;const keep=n=>{if(big(n)>big(r)*1.15)r=n;return big(r)>0;};
  /* the face fills the picture: step back */
  if(keep(run(W,H,g=>{g.fillStyle='#8a7f7c';g.fillRect(0,0,W,H);g.drawImage(src,W*.22,H*.22,W*.56,H*.56);},(x,y)=>[(x-W*.22)/.56,(y-H*.22)/.56])))return r;
  /* a dark picture: lift it for the search only */
  if(keep(run(W,H,g=>{g.drawImage(src,0,0);g.globalCompositeOperation='screen';for(let i=0;i<2;i++)g.drawImage(src,0,0);},(x,y)=>[x,y])))return r;
  /* the face is far: look closer, part by part */
  for(const z of[.5,.32]){const st=z/2;for(let y=0;y<=1-z+.01;y+=st)for(let x=0;x<=1-z+.01;x+=st)keep(run(W*z*1.4,H*z*1.4,g=>g.drawImage(src,-W*x*1.4,-H*y*1.4,W*1.4,H*1.4),(a,b)=>[a/1.4+W*x,b/1.4+H*y]));if(r.length)return r;}
  /* saved sideways */
  for(const[w,h,t,inv]of[[H,W,g=>{g.translate(H,0);g.rotate(Math.PI/2);},(x,y)=>[y,H-x]],[H,W,g=>{g.translate(0,W);g.rotate(-Math.PI/2);},(x,y)=>[W-y,x]],[W,H,g=>{g.translate(W,H);g.rotate(Math.PI);},(x,y)=>[W-x,H-y]]])if(keep(run(w,h,g=>{t(g);g.drawImage(src,0,0);},inv)))return r;
  return r;}
/* how clear the picture is around the eyes: fine detail against broad detail. A blurred or tiny face has almost no fine detail */
function clear_(bm,mx,my,D){const w=300,h=190,q=w/(D*1.9),c=cv(w,h),g=cx(c);g.imageSmoothingQuality='high';g.setTransform(q,0,0,q,w/2-mx*q,h*.42-my*q);g.drawImage(bm,0,0);const d=g.getImageData(0,0,w,h).data,Y=new Float32Array(w*h);for(let i=0;i<Y.length;i++)Y[i]=.2126*d[i*4]+.7152*d[i*4+1]+.0722*d[i*4+2];kill(c);
  const bl=(A,r)=>{const o=new Float32Array(w*h),t=new Float32Array(w*h),n=2*r+1;for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(let k=-r;k<=r;k++)s+=A[y*w+cl(x+k,0,w-1)];t[y*w+x]=s/n;}for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(let k=-r;k<=r;k++)s+=t[cl(y+k,0,h-1)*w+x];o[y*w+x]=s/n;}return o;};
  const a=bl(Y,1),b=bl(a,4);let e=0,m=0,t=0,v=0;for(let i=0;i<Y.length;i++){e+=(Y[i]-a[i])**2;m+=(a[i]-b[i])**2;t+=Y[i]/Y.length;}for(let i=0;i<Y.length;i++)v+=(Y[i]-t)**2;[Y,a,b].forEach(v=>v.fill(0));return[Math.sqrt(e/Math.max(1,m)),Math.sqrt(m/Math.max(1,v))];}
/* Catmull-Rom through points, n samples */
function curve(P,n){const Q=[],m=P.length-1;for(let i=0;i<n;i++){const t=i/(n-1)*m,k=Math.min(m-1,Math.floor(t)),f=t-k,a=P[Math.max(0,k-1)],b=P[k],c=P[k+1],d=P[Math.min(m,k+2)];Q.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*f+(2*a[j]-5*b[j]+4*c[j]-d[j])*f*f+(3*b[j]-a[j]-3*c[j]+d[j])*f*f*f)));}return Q;}
const ring=(P,n)=>{const m=P.length,Q=[];for(let i=0;i<n;i++){const t=i/n*m,k=Math.floor(t),f=t-k,a=P[(k+m-1)%m],b=P[k%m],c=P[(k+1)%m],d=P[(k+2)%m];Q.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*f+(2*a[j]-5*b[j]+4*c[j]-d[j])*f*f+(3*b[j]-a[j]-3*c[j]+d[j])*f*f*f)));}return Q;};
/* feathered polygon: only its shadow lands on the canvas, so every browser blurs it the same way */
function poly(g,rings,col,blur,k=1){g.save();g.shadowColor=col;g.shadowBlur=blur*2*k;g.shadowOffsetX=20000;g.fillStyle=col;g.beginPath();for(const P of rings){P.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0]*k-20000,p[1]*k));g.closePath();}g.fill('evenodd');g.restore();}
function line(g,P,col,w,blur){g.save();g.shadowColor=col;g.shadowBlur=blur*2;g.shadowOffsetX=20000;g.strokeStyle=col;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0]-20000,p[1]));g.stroke();g.restore();}
function line2(g,P,col,w,blur){line(g,P.map(p=>[p[0]*.5,p[1]*.5]),col,w*.5,blur);}
const grow=(P,k,dy=0)=>{const c=P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0]);return P.map(p=>[c[0]+(p[0]-c[0])*k,c[1]+(p[1]-c[1])*(k+dy)]);};
const box=(P,m)=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;P.forEach(p=>{a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1]);});a=Math.max(0,Math.floor(a-m));b=Math.max(0,Math.floor(b-m));return[a,b,Math.min(IW,Math.ceil(c+m))-a,Math.min(IH,Math.ceil(d+m))-b];};
/* smooth low-resolution copy with bilinear lookup, linear light */
function low(src,q){let c=src,w=IW,h=IH,made=[];while(w/2>=IW/q-1){w=Math.round(w/2);h=Math.round(h/2);const n=cv(w,h),g=cx(n);g.imageSmoothingQuality='high';g.drawImage(c,0,0,w,h);made.push(n);c=n;}
  const d=cx(c).getImageData(0,0,w,h).data,F=new Float32Array(w*h*3);for(let i=0;i<w*h;i++)for(let j=0;j<3;j++)F[i*3+j]=LUT[d[i*4+j]];kill(...made);
  const G=new Float32Array(F.length);for(let p=0;p<2;p++)for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let j=0;j<3;j++){const o=(p?G:F),t=(p?F:G),a=p?Math.max(0,y-1)*w+x:y*w+Math.max(0,x-1),b=p?Math.min(h-1,y+1)*w+x:y*w+Math.min(w-1,x+1);t[(y*w+x)*3+j]=(o[a*3+j]+2*o[(y*w+x)*3+j]+o[b*3+j])/4;}
  const out=[0,0,0];return(X,Y)=>{const x=cl(X/IW*w-.5,0,w-1.001),y=cl(Y/IH*h-.5,0,h-1.001),a=x|0,b=y|0,f=x-a,g=y-b,i=(b*w+a)*3,k=i+w*3;for(let j=0;j<3;j++)out[j]=(F[i+j]*(1-f)+F[i+3+j]*f)*(1-g)+(F[k+j]*(1-f)+F[k+3+j]*f)*g;return out;};}
const rnd=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s);},vn=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(rnd(a,b),rnd(a+1,b),u),mix(rnd(a,b+1),rnd(a+1,b+1),u),v);};
const near=(P,x,y)=>{let bd=1e9,bt=0;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dy=b[1]-a[1],t=cl(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)),d=(x-a[0]-dx*t)**2+(y-a[1]-dy*t)**2;if(d<bd){bd=d;bt=(i+t)/(P.length-1);}}return[Math.sqrt(bd),bt];};
const breath=()=>new Promise(r=>setTimeout(r,16));

/* ---------- photo → aligned face, her natural version, makeup masks and pencil paths ---------- */
async function build(file,step){
  if(file.type&&!/^image\//.test(file.type))throw new Say(G('هذا مو ملف صورة. اختاري صورة لوجهك.','هذا مو ملف صورة. اختر صورة لوجهك.'));
  step('نفتح الصورة على جهازك');const[lm,bm]=await Promise.all([lib(),decode(file)]),bw=bm.width,bh=bm.height,k=Math.min(1,1600/Math.max(bw,bh)),W=Math.round(bw*k),H=Math.round(bh*k);
  const src=cv(W,H);{const g=cx(src);g.imageSmoothingQuality='high';g.drawImage(bm,0,0,W,H);}step('ندور ملامح وجهك');await breath();
  let fs;const junk=[src,bm];const drop=()=>kill(...junk);
  try{
    fs=find(lm,src,W,H).map(f=>f.map(p=>[p[0]/k,p[1]/k]));if(!fs.length)throw new Say(G('ما لقينا وجه واضح في الصورة. جرّبي صورة وجهك فيها قريب وقدام الكاميرا.','ما لقينا وجه واضح في الصورة. جرّب صورة وجهك فيها قريب وقدام الكاميرا.'));
    const span=f=>{const a=eyeC(f,'L'),b=eyeC(f,'R');return Math.hypot(a[0]-b[0],a[1]-b[1]);};fs.sort((a,b)=>span(b)-span(a));
    if(fs[1]&&span(fs[1])>span(fs[0])*.86)throw new Say(G('في أكثر من وجه قريب بالصورة. اختاري صورة لك لوحدك.','في أكثر من وجه قريب بالصورة. اختر صورة لك لوحدك.'));
    const a=eyeC(fs[0],'L'),b=eyeC(fs[0],'R'),D=span(fs[0]),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(D<52)throw new Say(G('وجهك بعيد مرة في الصورة، فما توضح النتيجة. قرّبي الكاميرا وجرّبي صورة أوضح.','وجهك بعيد مرة في الصورة، فما توضح النتيجة. قرّب الكاميرا وجرّب صورة أوضح.'));
    const sharp=clear_(bm,mx,my,D);if(sharp[0]<SHARP||sharp[1]<SOFT)throw new Say(G('جودة الصورة ضعيفة وملامح الوجه مو واضحة. حاولي تاخذين صورة أوضح: إضاءة زينة، ويدك ثابتة، والعدسة نظيفة.','جودة الصورة ضعيفة وملامح الوجه مو واضحة. حاول تاخذ صورة أوضح: إضاءة زينة، ويدك ثابتة، والعدسة نظيفة.'));
    /* no warping, no levelling of a natural tilt: only a clearly tipped picture is turned upright. The frame closes in on the face and stays inside the picture */
    const tilt=Math.atan2(b[1]-a[1],b[0]-a[0]),th=Math.abs(tilt)<.24?0:-tilt,co=Math.cos(th),si=Math.sin(th),ac=Math.abs(co),as=Math.abs(si),s=cl(Math.max((IW*ac+IH*as)/bw,(IW*as+IH*ac)/bh),420/D,900/D),z=s*D/386,ey0=mix(890,985,cl((z-1)/.6))-116*z,hx=(IW*ac+IH*as)/2/s,hy=(IW*as+IH*ac)/2/s;
    let ox=mx+si*(IH/2-ey0)/s,oy=my+co*(IH/2-ey0)/s;const lim=IW*.17/s;ox=cl(cl(ox,Math.min(hx,bw-hx),Math.max(hx,bw-hx)),ox-lim,ox+lim);oy=cl(cl(oy,Math.min(hy,bh-hy),Math.max(hy,bh-hy)),oy-lim,oy+lim);
    const A=s*co,Bq=s*si,ex=IW/2-(A*ox-Bq*oy),ey=IH/2-(Bq*ox+A*oy),T=p=>[A*p[0]-Bq*p[1]+ex,Bq*p[0]+A*p[1]+ey];
    let P=fs[0].map(T);const q=(P[1][0]-P[234][0])/(P[454][0]-P[1][0]);if(q>3.4||q<.294||q<0)throw new Say(G('وجهك ملفوف على جنب. خليه مقابل الكاميرا وجرّبي مرة ثانية.','وجهك ملفوف على جنب. خله مقابل الكاميرا وجرّب مرة ثانية.'));
    if(Math.min(...[10,152,234,454].map((i,j)=>{const p=fs[0][i];return[p[1],bh-p[1],p[0],bw-p[0]][j];}))<-D*.28)throw new Say(G('الصورة قريبة مرة ووجهك مقصوص. بعّدي الكاميرا شوي عشان يبان وجهك كامل.','الصورة قريبة مرة ووجهك مقصوص. بعّد الكاميرا شوي عشان يبان وجهك كامل.'));
    const f=cv(IW,IH),g=cx(f),t2=cv(IW,IH);junk.push(t2);
    /* where the picture ends before the frame does, its own edge colour carries on softly */
    {const e=cv(16,16),x=cx(e);x.imageSmoothingQuality='high';x.drawImage(src,0,0,16,16);const d=x.getImageData(0,0,16,16).data,c=[0,0,0];let n=0;for(let y=0;y<16;y++)for(let i=0;i<16;i++)if(y<1||i<1||i>14){const o=(y*16+i)*4;for(let j=0;j<3;j++)c[j]+=d[o+j];n++;}g.fillStyle=`rgb(${c.map(v=>Math.round(v/n))})`;g.fillRect(0,0,IW,IH);kill(e);}
    const h=cx(t2);h.imageSmoothingQuality='high';h.setTransform(A,Bq,-Bq,A,ex,ey);h.drawImage(bm,0,0);h.globalCompositeOperation='destination-out';const E=Math.min(bw,bh)*.05,cor=[[0,0],[IW,0],[0,IH],[IW,IH]].map(([x,y])=>[(co*(x-ex)+si*(y-ey))/s,(-si*(x-ex)+co*(y-ey))/s]);
    for(const[x0,y0,x1,y1,rx,ry,rw,rh,out]of[[0,0,E,0,-2,-2,E+2,bh+4,c=>c[0]<-1],[bw,0,bw-E,0,bw-E,-2,E+2,bh+4,c=>c[0]>bw+1],[0,0,0,E,-2,-2,bw+4,E+2,c=>c[1]<-1],[0,bh,0,bh-E,-2,bh-E,bw+4,E+2,c=>c[1]>bh+1]]){if(!cor.some(out))continue;const l=h.createLinearGradient(x0,y0,x1,y1);l.addColorStop(0,'#000');l.addColorStop(1,'rgba(0,0,0,0)');h.fillStyle=l;h.fillRect(rx,ry,rw,rh);}
    g.drawImage(t2,0,0);kill(bm);step('نجهّز مرايتك');await breath();const ea=T(a),near_=c=>Math.hypot(eyeC(c,'L')[0]-ea[0],eyeC(c,'L')[1]-ea[1]);
    /* second look on the aligned face: tighter points */
    const sm=cv(IW/2,IH/2);junk.push(sm);const sg=cx(sm);sg.imageSmoothingQuality='high';sg.drawImage(f,0,0,IW/2,IH/2);const r2=lm.detect(sm).faceLandmarks;if(r2.length){const c=r2.map(z=>z.map(v=>[v.x*IW,v.y*IH])).sort((u,v)=>near_(u)-near_(v))[0];if(near_(c)<70*z)P=c;}
    const out=await paint(f,P,junk,z);out.q={sharp:sharp.map(v=>+v.toFixed(3)),span:Math.round(D),z:+z.toFixed(2)};drop();return out;
  }catch(e){drop();throw e;}
}
/* her own marks, half size: how much darker a point is than the skin on both sides of it.
   Dark in every direction = spot, dark across only = line, wide and soft = patch. Closing never goes above the skin around, so nothing is lightened */
function close4(Y,w,h,r){const lo=new Float32Array(w*h).fill(9),hi=new Float32Array(w*h),A=new Float32Array(w*h),B=new Float32Array(w*h);
  for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){const n=dx&&dy?Math.round(r*.72):r,o=dy*w+dx;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,a=Math.min(n,dx?x:n,dy>0?y:dy<0?h-1-y:n),b=Math.min(n,dx?w-1-x:n,dy>0?h-1-y:dy<0?y:n);let v=Y[i];for(let k=-a;k<=b;k++){const t=Y[i+k*o];if(t>v)v=t;}A[i]=v;}
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,a=Math.min(n,dx?x:n,dy>0?y:dy<0?h-1-y:n),b=Math.min(n,dx?w-1-x:n,dy>0?h-1-y:dy<0?y:n);let v=A[i];for(let k=-a;k<=b;k++){const t=A[i+k*o];if(t<v)v=t;}if(v<lo[i])lo[i]=v;if(v>hi[i])hi[i]=v;}}
  A.fill(0);B.fill(0);return[lo,hi];}
function marks(N,oval,at,E,lipO,sl){const W=IW/2,H=IH/2,[bx,by,bw,bh]=box(oval,8).map(v=>Math.floor(v/2)),grab=(q,m)=>{const c=cv(q[2],q[3]),g=cx(c);g.imageSmoothingQuality='high';g.drawImage(m,q[0],q[1],q[4],q[5],0,0,q[2],q[3]);const d=g.getImageData(0,0,q[2],q[3]).data,Y=new Float32Array(q[2]*q[3]);for(let i=0;i<Y.length;i++)Y[i]=(.2126*d[i*4]+.7152*d[i*4+1]+.0722*d[i*4+2])/255;kill(c);return Y;};
  /* where to look: open skin only. Eyes, brows, nose, lips and the edge of the face keep their own shadows */
  const Mk=cv(W,H),m=cx(Mk);m.fillStyle='#000';m.fillRect(0,0,IW,IH);poly(m,[grow(oval,.93)],'#fff',14,.5);E.forEach(e=>{poly(m,[grow(e.eye,1.16,.24)],'#000',7,.5);poly(m,[grow(ring([...e.bu,...e.bl.slice().reverse()],60),1.05,.18)],'#000',7,.5);});poly(m,[grow(lipO,1.05,.04)],'#000',7,.5);
  poly(m,[grow(ring(at([168,122,174,198,209,49,48,64,98,97,2,326,327,294,278,279,429,420,399,351]),90),1.05,.03)],'#000',9,.5);poly(m,[ring(at([98,97,2,326,327,267,0,37]),60)],'#000',9,.5);
  const md=m.getImageData(bx,by,bw,bh).data,Y=grab([bx*2,by*2,bw,bh,bw*2,bh*2],N),[lo,hi]=close4(Y,bw,bh,11);
  const q=4,sw=Math.ceil(bw/q),sh=Math.ceil(bh/q),y4=grab([bx*2,by*2,sw,sh,bw*2,bh*2],N),[l4]=close4(y4,sw,sh,13),pt=new ImageData(sw,sh);let pv=y4.map((v,i)=>{const t=1-v/Math.max(.02,l4[i]);return cl(4*ss(.015,.05,t)*t,0,.62);});
  for(let n=0;n<2;n++)pv=pv.map((_,i)=>{const x=i%sw,y=(i-x)/sw;let t=0,k=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const X=x+a,Y=y+b;if(X<0||Y<0||X>=sw||Y>=sh)continue;t+=pv[Y*sw+X];k++;}return t/k;});for(let i=0;i<sw*sh;i++){pt.data[i*4]=255*pv[i];pt.data[i*4+3]=255;}
  const pc=cv(sw,sh);cx(pc).putImageData(pt,0,0);const pb=cv(bw,bh),pg=cx(pb);pg.imageSmoothingQuality='high';pg.drawImage(pc,0,0,bw,bh);const pd=pg.getImageData(0,0,bw,bh).data;
  const D=cv(W,H),g=cx(D);g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,W,H);const o=g.getImageData(bx,by,bw,bh),d=o.data;
  for(let i=0;i<bw*bh;i++){const w=md[i*4]/255;if(w<.004)continue;const y=Math.max(.02,Y[i]),s=1-y/Math.max(y,lo[i]),l=1-y/Math.max(y,hi[i]),sp=s*ss(.012,.045,s)*(1-ss(.42,.55,s)),ln=Math.max(0,l-s)*ss(.012,.045,l-s)*(1-ss(.42,.55,l));d[i*4]=255*cl(sp*2,0,1)*w;d[i*4+1]=255*cl(ln*2,0,1)*w;d[i*4+2]=pd[i*4]*w;}
  g.putImageData(o,bx,by);[Y,lo,hi,y4,l4,pv].forEach(a=>a.fill(0));kill(Mk,pc,pb);return D;}
/* a man's beard and moustache: hair is dense and dark, a spot stands alone. The serum works on the skin around it, never on the hair */
function beard(px,P,E,lipO,oval,sl){const q=8,w=Math.floor(IW/q),h=Math.floor(IH/q),T=new Float32Array(w*h),L=new Float32Array(w*h),top=Math.min(...E.map(e=>Math.max(...e.und.map(p=>p[1])))),[bx,by,bW,bH]=box(oval,24),x0=Math.max(0,Math.floor(bx/q)),x1=Math.min(w,Math.ceil((bx+bW)/q)),y0=Math.max(0,Math.floor(Math.max(by,top)/q)),y1=Math.min(h,Math.ceil((by+bH)/q));
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){let s=0,lo=9;for(let b=0;b<q;b+=2)for(let a=0;a<q;a+=2){let v=0;for(let j=0;j<4;j++){const o=((y*q+b+(j>>1))*IW+x*q+a+(j&1))*4;v+=.2126*LUT[px[o]]+.7152*LUT[px[o+1]]+.0722*LUT[px[o+2]];}v/=4;s+=v/16;if(v<lo)lo=v;}L[y*w+x]=s/sl;T[y*w+x]=1-lo/Math.max(s,.004);}
  const[mx,my,mw,mh]=box(lipO,6),mouth=(x,y)=>x*q>mx&&x*q<mx+mw&&y*q>my&&y*q<my+mh,av=(A,R)=>{const o=new Float32Array(w*h);for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){let s=0,k=0;for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const X=x+a,Y=y+b;if(X<x0||X>=x1||Y<y0||Y>=y1||mouth(X,Y))continue;s+=A[Y*w+X];k++;}o[y*w+x]=k?s/k:A===L?1:0;}return o;},t=av(T,4),l=av(L,4),m0=t.map((v,i)=>Math.max(ss(.125,.20,v),ss(.38,.24,l[i]))),m=av(m0,4),d=new ImageData(w,h);
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*w+x;d.data[i*4+2]=66*ss(.02,.62,m[i]);d.data[i*4+3]=255;}
  const c=cv(w,h);cx(c).putImageData(d,0,0);const K=cv(IW/2,IH/2),k=cx(K);k.imageSmoothingQuality='high';k.drawImage(c,0,0,IW/2,IH/2);poly(k,[grow(lipO,1.02,.02)],'#000',5,.5);kill(c);[T,L,t,l,m0,m,d.data].forEach(a=>a.fill(0));return K;}
/* where the forehead really ends: walk up from the brow until the skin stops at the hair, a scarf or the wall */
function crown(P,l8,sl){const O=I.oval.map(i=>P[i].slice()),C=[(P[234][0]+P[454][0])/2,P[168][1]],H0=P[152][1]-P[10][1],top=[28,29,30,31,32,33,34,35,0,1,2,3,4,5,6,7,8],dir=[];
  let e=top.map(i=>{const p=O[i],l=Math.hypot(p[0]-C[0],p[1]-C[1]),u=Math.max(0,(C[1]-p[1])/l);let x=(p[0]-C[0])/l*.7,y=(p[1]-C[1])/l;const n=Math.hypot(x,y);x/=n;y/=n;dir.push([x,y]);if(u<.2)return 0;
    let v0=0,c0=null,far=0,miss=0;for(let t=-H0*.07;t<H0*.36*u;t+=6){const X=p[0]+x*t,Y=p[1]+y*t;if(Y<6||X<6||X>IW-6)break;const c=l8(X,Y),v=lum(c[0],c[1],c[2])||.001,h=[c[0]/v,c[2]/v];if(!c0){v0=v;c0=h;continue;}
      const br=v>v0?1.6:1,ok=v/v0>.60&&v/v0<2&&v/sl>.25&&Math.abs(h[0]-c0[0])<.20*br&&Math.abs(h[1]-c0[1])<.24*br;if(ok){miss=0;far=t;v0=mix(v0,v,.16);c0=[mix(c0[0],h[0],.12),mix(c0[1],h[1],.12)];}else if(++miss>4)break;}return Math.max(0,far);});
  const at=(a,i)=>a[cl(i,0,a.length-1)];e=e.map((v,i)=>[at(e,i-1),v,at(e,i+1)].sort((a,b)=>a-b)[1]);for(let n=0;n<2;n++)e=e.map((v,i)=>Math.min(v*1.15+6,(at(e,i-1)+2*v+at(e,i+1))/4));
  top.forEach((i,j)=>{const d=Math.max(0,e[j]);O[i]=[O[i][0]+dir[j][0]*d,O[i][1]+dir[j][1]*d];});return O;}
async function paint(f,P,junk,zf=1){
  const at=a=>a.map(i=>P[i]),g=cx(f),im=g.getImageData(0,0,IW,IH),px=im.data;
  /* her skin tone, from forehead and cheeks: middle of the readings, so shine and shadow do not count */
  const S=[];for(const i of[50,280,205,425,151,108,337,117,346]){const[x0,y0]=P[i];for(let y=-24;y<=24;y+=3)for(let x=-24;x<=24;x+=3){const X=Math.round(x0+x),Y=Math.round(y0+y);if(X<0||Y<0||X>=IW||Y>=IH)continue;const o=(Y*IW+X)*4,r=LUT[px[o]],G=LUT[px[o+1]],b=LUT[px[o+2]];S.push([lum(r,G,b),r,G,b]);}}
  S.sort((a,b)=>a[0]-b[0]);const M=S.slice(Math.floor(S.length*.38),Math.ceil(S.length*.82)),sk=[1,2,3].map(j=>M.reduce((a,p)=>a+p[j],0)/M.length),sl=lum(...sk);if(!(sl>.012))throw new Say(G('الصورة مظلمة. جرّبي صورة بإضاءة أوضح.','الصورة مظلمة. جرّب صورة بإضاءة أوضح.'));
  const E=['L','R'].map(s=>{const e=I[s],up=at(e.up),lo=at(e.lo),inn=up[0],ou=up[8],w=Math.hypot(ou[0]-inn[0],ou[1]-inn[1]),sg=s==='L'?-1:1,dir=[(ou[0]-inn[0])/w,(ou[1]-inn[1])/w];return{s,up,lo,inn,ou,w,sg,dir,lid:at(e.lid),lid2:at(e.lid2),und:at(e.und),bu:at(e.bu),bl:at(e.bl),eye:ring([...up,...lo.slice(1,-1)],80)};});
  /* the white of her eyes tells how bright the room is, so balm and foam sit in the same light */
  const wh=[];E.forEach(e=>{for(let i=0;i<9;i++)for(let j=1;j<6;j++){const u=e.up[Math.min(8,i)],l=e.lo[8-i]||e.lo[0],x=Math.round(mix(u[0],l[0],j/6)),y=Math.round(mix(u[1],l[1],j/6)),o=(y*IW+x)*4;wh.push(lum(LUT[px[o]],LUT[px[o+1]],LUT[px[o+2]]));}});wh.sort((a,b)=>a-b);const ex=cl(Math.pow((wh[Math.floor(wh.length*.84)]||.4)/.34,.6),.42,1);
  const lipO=ring(at(I.lipO),90),lipI=ring(at(I.lipI),70),l8=low(f,8),ov=crown(P,l8,sl),oval=ring(ov,120);
  /* ---- region weights, half size */
  const Z=cv(IW/2,IH/2),z=cx(Z);z.fillStyle='#000';z.fillRect(0,0,IW,IH);z.globalCompositeOperation='lighter';E.forEach(e=>poly(z,[[...curve(e.up,20),...curve(e.lid2,20).reverse()]],'#f00',9,.5));poly(z,[lipO,lipI],'#0f0',5,.5);poly(z,[grow(oval,.985)],'#00f',26,.5);z.globalCompositeOperation='source-over';E.forEach(e=>poly(z,[e.eye],'#000',1.4,.5));
  const zd=z.getImageData(0,0,IW/2,IH/2).data,zw=IW/2;junk.push(Z);
  /* where make-up sits around the eyes: liner and wing above, kohl below and on the water line, filled brows */
  const Y2=cv(IW/2,IH/2),y2=cx(Y2);junk.push(Y2);y2.fillStyle='#000';y2.fillRect(0,0,IW,IH);y2.globalCompositeOperation='lighter';
  E.forEach(e=>{const n0=[-e.dir[1]*e.sg,e.dir[0]*e.sg],up=n0[1]<0?n0:[-n0[0],-n0[1]],off=(e.upv0=up,(P_,k)=>P_.map(p=>[p[0]+up[0]*e.w*k,p[1]+up[1]*e.w*k])),U=[...curve(e.up,20),[e.ou[0]+e.dir[0]*e.w*.34+up[0]*e.w*.10,e.ou[1]+e.dir[1]*e.w*.34+up[1]*e.w*.10]],D=[[e.ou[0]+e.dir[0]*e.w*.10,e.ou[1]+e.dir[1]*e.w*.10],...curve(e.lo,20)];
    {const w0=U.map((p,i)=>{const k=i<20?.034*Math.min(1,(20-i)/3):-.05;return[p[0]+up[0]*e.w*k,p[1]+up[1]*e.w*k];});poly(y2,[[...w0,...off(U,.17).reverse()]],'#f00',4,.5);}poly(y2,[[...D,...off(D,-.13).reverse()]],'#0f0',5,.5);
    y2.globalCompositeOperation='source-over';poly(y2,[grow(e.eye,.985)],'#000',1.2,.5);y2.globalCompositeOperation='lighter';line2(y2,curve(e.lo,24),'#00f',e.w*.035,1.2);});
  const yd=y2.getImageData(0,0,IW/2,IH/2).data;y2.globalCompositeOperation='source-over';y2.fillStyle='#000';y2.fillRect(0,0,IW,IH);E.forEach(e=>poly(y2,[grow(ring([...e.bu,...e.bl.slice().reverse()],60),1.02,.10)],'#f00',5,.5));y2.globalCompositeOperation='lighter';poly(y2,[grow(lipO,1.16,.16),lipI],'#0f0',7,.5);E.forEach(e=>{const a=[e.ou[0]+e.dir[0]*e.w*.03,e.ou[1]+e.dir[1]*e.w*.03],q=(x,y)=>[a[0]+e.dir[0]*e.w*x+e.upv0[0]*e.w*y,a[1]+e.dir[1]*e.w*x+e.upv0[1]*e.w*y];poly(y2,[[q(0,-.05),q(.30,.01),q(.38,.21),q(.12,.15),q(0,.09)]],'#00f',6,.5);});const bd=y2.getImageData(0,0,IW/2,IH/2).data;const l32=low(f,32);await breath();
  /* ---- natural version: lids, lips and shine go back to her own skin; never lighter than her tone, no reshaping */
  const N=cv(IW,IH),ng=cx(N);ng.drawImage(f,0,0);const[bx,by,bW,bH]=box(oval,40),nd=ng.getImageData(bx,by,bW,bH),n=nd.data;
  let L=[0,0,0],Lc=0;const[lx,ly,lw,lh]=box(lipO,16);for(let y=ly;y<ly+lh;y+=2)for(let x=lx;x<lx+lw;x+=2){if(zd[((y>>1)*zw+(x>>1))*4+1]>170){const o=(y*IW+x)*4;for(let j=0;j<3;j++)L[j]+=LUT[px[o+j]];Lc++;}}L=L.map(v=>v/Math.max(1,Lc));
  const Ll=lum(...L)||.05,nat=[sk[0]*.78,sk[1]*.54,sk[2]*.57],nl=lum(...nat),dv=Math.hypot(L[0]/Ll-nat[0]/nl,L[1]/Ll-nat[1]/nl,L[2]/Ll-nat[2]/nl)+Math.abs(Math.log(Ll/nl))*.6,lm_=ss(.35,1.0,dv),tgt=L.map((v,j)=>mix(v,nat[j],lm_*.80));
  const ck=sk.map(v=>v/sl),lv=L.map((v,j)=>v/Ll-ck[j]),l2=Math.max(.03,lv[0]**2+lv[1]**2+lv[2]**2),tl=lum(...tgt),lx_=L.map((v,j)=>v/Ll-tgt[j]/tl);
  /* skin right next to each eye: what the liner is taken back to */
  E.forEach(e=>{const m=(Q,lo)=>{const c=[0,0,0];Q.forEach(p=>{const v=l8(p[0],p[1]);for(let j=0;j<3;j++)c[j]+=v[j]/Q.length;});const y=lum(...c)||.01,t=cl(y,sl*lo,sl*.92);return[0,1,2].map(j=>mix(c[j]/y,ck[j],.7)*t);};
    e.ru=m(e.lid.slice(1,-1).map((p,i)=>[(p[0]+e.lid2[i+1][0])/2,(p[1]+e.lid2[i+1][1])/2]),.58);e.rl=m(e.und.slice(1,-1),.62);const q=(x,y)=>[e.ou[0]+e.dir[0]*e.w*x+e.upv0[0]*e.w*y,e.ou[1]+e.dir[1]*e.w*x+e.upv0[1]*e.w*y];{const a=m([q(.60,.04),q(.52,.34),q(.46,-.20)],.66);e.rw=a.map((v,j)=>(v+e.ru[j])/2);}});
  const mx0=(E[0].inn[0]+E[1].inn[0])/2,side=X=>E[X<mx0===E[0].inn[0]<E[1].inn[0]?0:1],pk=(a,b,c)=>Math.log(Math.max(a,.002)*Math.max(c,.002)/Math.max(b,.002)**2),pk0=pk(...sk);
  /* how much is she wearing? a bare face is left as it is, natural shadows are never touched */
  E.forEach(e=>e.n=[0,0,0,0,0,0,0,0]);for(let y=0;y<bH;y+=2)for(let x=0;x<bW;x+=2){const X=x+bx,Y=y+by,zi=((Y>>1)*zw+(X>>1))*4,o=(y*bW+x)*4,e=side(X);let v=-1;const f_=(w,i,ref)=>{if(w>150){if(v<0)v=lum(LUT[n[o]],LUT[n[o+1]],LUT[n[o+2]]);e.n[i*2]++;if(i<3?v/lum(...ref)<.36:1)e.n[i*2+1]+=i<3?1:v/sl;}};f_(bd[zi+2],0,e.rw);f_(yd[zi],1,e.ru);f_(yd[zi+1],2,e.rl);f_(bd[zi],3);}
  E.forEach(e=>{const q=i=>e.n[i*2+1]/Math.max(1,e.n[i*2]);e.q=[q(0),q(1),q(2),q(3)];e.w1=ss(.32,.47,q(1));e.w0=ss(.10,.26,q(0))*(1-ss(.48,.70,q(0)))*e.w1;e.w2=ss(.14,.23,q(2));e.w3=ss(.29,.20,q(3));if(who==='m')e.w0=e.w1=e.w2=e.w3=0;});const wm=who==='m'?0:1;
  for(let y=0;y<bH;y++){const Y=y+by;for(let x=0;x<bW;x++){const X=x+bx,zi=((Y>>1)*zw+(X>>1))*4,wo=zd[zi+2]/255,wu=yd[zi]/255,wd=yd[zi+1]/255,ww=yd[zi+2]/255;if(wo<.01&&wu<.01&&wd<.01&&ww<.01&&bd[zi+2]<3&&bd[zi+1]<3)continue;const wl=wm*zd[zi]/255,wp=wm*zd[zi+1]/255,wb=wm*bd[zi]/255,wx=wm*bd[zi+1]/255,wo2=bd[zi+2]/255,o=(y*bW+x)*4;let r=LUT[n[o]],G=LUT[n[o+1]],b=LUT[n[o+2]];
    if(wp>.01||wx>.01){const y0=lum(r,G,b)||.004,t=((r/y0-ck[0])*lv[0]+(G/y0-ck[1])*lv[1]+(b/y0-ck[2])*lv[2])/l2,m=Math.max(wp,wx*lm_*.9),h=cl(t,0,1.4)*m,k=mix(1,tl/Ll,cl(t)*m);r=Math.max(.0005,(r-y0*h*lx_[0])*k);G=Math.max(.0005,(G-y0*h*lx_[1])*k);b=Math.max(.0005,(b-y0*h*lx_[2])*k);}
    const c=l8(X,Y),c0=c[0],c1=c[1],c2=c[2],cm=lum(c0,c1,c2)||.01,pd=pk(c0,c1,c2)-pk0,e=side(X);
    /* eyeshadow */
    if(wl>.01){const m=wl*(1-wu*.25)*Math.max(ss(.24,.62,Math.abs(pd)),ss(.14,.38,c2/cm-ck[2]),ss(.22,.09,cm/sl)*.6)*.70,t=Math.max(cm,Math.min(sl*.52,cm*1.7));r*=mix(1,cl(ck[0]*t/Math.max(c0,.004),.45,3),m);G*=mix(1,cl(ck[1]*t/Math.max(c1,.004),.45,3),m);b*=mix(1,cl(ck[2]*t/Math.max(c2,.004),.45,3),m);const yr=lum(r,G,b),h=m*.5;r=mix(r,ck[0]*yr,h);G=mix(G,ck[1]*yr,h);b=mix(b,ck[2]*yr,h);}
    /* liner and kohl: only what is much darker than the skin beside it, lashes stay */
    if(wu>.01||wd>.01||ww>.01||wo2>.01){const R=wo2>.25?e.rw:wu>=wd?e.ru:e.rl,ry=lum(...R),y0=lum(r,G,b)||.002,v=y0/ry,mw=wo2*e.w0*ss(.80,.45,v),m=Math.max(wu*.9*e.w1*ss(.80,.30,v),wd*.85*e.w2*ss(.85,.35,v),mw);if(m>.004){/* lifted, never painted over: lashes, creases and pores stay where they are */
        const yn=y0*Math.min(4,Math.pow(Math.max(v,.02),-(m===mw?.84:.44)*m)),h=m*.7;r=mix(r/y0,R[0]/ry,h)*yn;G=mix(G/y0,R[1]/ry,h)*yn;b=mix(b/y0,R[2]/ry,h)*yn;}
      if(ww>.01){const q=ww*.24*e.w2*ss(.30,.06,lum(r,G,b)/sl);r=mix(r,sk[0]*.74,q);G=mix(G,sk[1]*.50,q);b=mix(b,sk[2]*.52,q);}}
    /* pencil in the brows */
    if(wb>.01){const q=wb*.22*e.w3*ss(.44,.12,cm/sl),k=mix(1,cl(sl*.62/cm,1,2.6),q),y0=lum(r,G,b)*k,h=wb*e.w3*.28;r=mix(r*k,y0*mix(1,ck[0],.5),h);G=mix(G*k,y0*mix(1,ck[1],.5),h);b=mix(b*k,y0*mix(1,ck[2],.5),h);}
    /* blush, contour and shine on the skin */
    const w=wo*(1-zd[zi+1]/255)*(1-wl)*(1-wb)*(1-bd[zi+1]/255);if(w>.01){const pn=ss(.13,.42,pd),q0=.12*w*(1-pn)*ss(.45,.8,cm/sl),q1=.72*w*pn*ss(.30,.60,cm/sl),t=Math.max(cm,mix(cm,sl*.95,pn*.85));
      r*=mix(1,cl(ck[0]*cm/Math.max(c0,.004),.82,1.16),q0);G*=mix(1,cl(ck[1]*cm/Math.max(c1,.004),.82,1.16),q0);b*=mix(1,cl(ck[2]*cm/Math.max(c2,.004),.82,1.16),q0);
      r*=mix(1,cl(ck[0]*t/Math.max(c0,.004),.6,1.8),q1);G*=mix(1,cl(ck[1]*t/Math.max(c1,.004),.6,1.8),q1);b*=mix(1,cl(ck[2]*t/Math.max(c2,.004),.6,1.8),q1);
      const kr=ss(.16,.52,pk(r,G,b)-pk0)*ss(.10,.28,pd)*w*.45;if(kr>.01){const yr=lum(r,G,b);r=mix(r,ck[0]*yr,kr);G=mix(G,ck[1]*yr,kr);b=mix(b,ck[2]*yr,kr);}const y1=lum(r,G,b)/sl;if(y1>1.35){const d=mix(1,(1.35+(y1-1.35)*.62)/y1,w);r*=d;G*=d;b*=d;}}
    n[o]=enc(r);n[o+1]=enc(G);n[o+2]=enc(b);}if(y%240===239)await breath();}
  ng.putImageData(nd,bx,by);await breath();
  /* ---- pencil paths */
  const PATH={},put=(k,a)=>PATH[k]=a;const br=E.map(e=>{const mid=e.bu.map((p,i)=>[(p[0]+e.bl[i][0])/2,(p[1]+e.bl[i][1])/2]);put('brow'+e.s,curve(mid,24));return ring([...e.bu,...e.bl.slice().reverse()],60);});
  E.forEach(e=>{const c=Math.cos(.36*-e.sg*-1),n0=[-e.dir[1]*e.sg,e.dir[0]*e.sg];const up=n0[1]<0?n0:[-n0[0],-n0[1]];e.upv=up;const wd=[e.dir[0]*.94+up[0]*.34,e.dir[1]*.94+up[1]*.34];e.tip=[e.ou[0]+wd[0]*e.w*.25,e.ou[1]+wd[1]*e.w*.25];
    e.k=curve([...e.up.slice(0,8),[mix(e.up[8][0],e.up[7][0],.15)+up[0]*e.w*.03,mix(e.up[8][1],e.up[7][1],.15)+up[1]*e.w*.03],e.tip],40);put('k'+e.s,curve(e.k.map(p=>[p[0]+up[0]*e.w*.03,p[1]+up[1]*e.w*.03]),23));put('w'+e.s,curve(e.lo.slice(0,8),20));});
  PATH.lip=[...lipO,lipO[0]];const lb=box(lipO,0),LIP={x0:lb[0]+16,x1:lb[0]+lb[2]-16,y:lb[1]+lb[3]*.52,h:lb[3]*.34};
  /* ---- mask A: skin, lips, brows */
  const a=cv(IW,IH),ag=cx(a);ag.fillStyle='#000';ag.fillRect(0,0,IW,IH);ag.globalCompositeOperation='lighter';poly(ag,[oval],'#f00',22);poly(ag,[lipO,lipI],'#0f0',3);
  const T=cv(IW,IH),tg=cx(T);junk.push(T);
  E.forEach((e,i)=>{const B=box(br[i],26),K=cv(B[2],B[3]),kg=cx(K);kg.fillStyle='#000';kg.fillRect(0,0,B[2],B[3]);kg.globalCompositeOperation='lighter';const mv=p=>[p[0]-B[0],p[1]-B[1]];poly(kg,[grow(br[i],1.0).map(mv)],'#f00',4);poly(kg,[grow(br[i],1.05,.22).map(mv)],'#0f0',7);const d=kg.getImageData(0,0,B[2],B[3]),q=d.data;
    for(let y=0;y<B[3];y++)for(let x=0;x<B[2];x++){const o=(y*B[2]+x)*4,p=q[o]/255,p2=q[o+1]/255;let v=0;if(p2>.01){const X=x+B[0],Y=y+B[1],j=(Y*IW+X)*4,c=l32(X,Y),ref=Math.max(lum(c[0],c[1],c[2]),sl*.72),hr=ss(.12,.62,1-lum(LUT[px[j]],LUT[px[j+1]],LUT[px[j+2]])/ref),st=vn((X*.92+e.sg*Y*-.55)*.34,(Y*.80-e.sg*X*.10)*.075);v=Math.max(p*(.34+.34*st+.42*hr),p2*hr*.92);}
      q[o]=0;q[o+1]=0;q[o+2]=255*cl(v);q[o+3]=255;}kg.putImageData(d,0,0);ag.drawImage(K,B[0],B[1]);kill(K);});
  if(who==='m'){const K=beard(px,P,E,lipO,oval,sl);ag.drawImage(K,0,0,IW,IH);kill(K);}
  /* ---- mask B: upper kohl, lower lash line, order of appearance */
  const b=cv(IW,IH),bg=cx(b);bg.fillStyle='#000';bg.fillRect(0,0,IW,IH);bg.globalCompositeOperation='lighter';
  E.forEach(e=>{const m=e.k.length-1,th=t=>e.w*(t<.80?mix(.016,.078,ss(0,.78,t)):mix(.078,.004,Math.pow((t-.80)/.20,.8))),top=e.k.map((p,i)=>{const h=th(i/m);return[p[0]+e.upv[0]*h,p[1]+e.upv[1]*h];}),bot=e.k.map((p,i)=>{const h=i/m<.8?e.w*.010:0;return[p[0]-e.upv[0]*h,p[1]-e.upv[1]*h];});poly(bg,[[...top,...bot.reverse()]],'#f00',1.7);line(bg,curve(e.lo.slice(0,8),40),'#0f0',e.w*.046,1.5);});
  const ord=(B,fn)=>{const d=new ImageData(B[2],B[3]),q=d.data;for(let y=0;y<B[3];y++)for(let x=0;x<B[2];x++){const o=(y*B[2]+x)*4;q[o+2]=255*cl(fn(x+B[0],y+B[1]));q[o+3]=255;}tg.putImageData(d,B[0],B[1]);bg.drawImage(T,B[0],B[1],B[2],B[3],B[0],B[1],B[2],B[3]);};
  E.forEach((e,i)=>{const R=i===1;ord(box(br[i],30),(x,y)=>(R?.53:.02)+.45*near(PATH['brow'+e.s],x,y)[1]);
    const B=box([...e.k,...e.lo],Math.round(e.w*.13)),kp=curve(e.k,16),wp=curve(e.lo.slice(0,8),12);if(B[1]<box(br[i],30)[1]+box(br[i],30)[3]){const d=box(br[i],30)[1]+box(br[i],30)[3]-B[1];B[1]+=d;B[3]-=d;}
    ord(B,(x,y)=>{const u=near(kp,x,y),w=near(wp,x,y);return u[0]<=w[0]?(R?.51:.01)+.22*u[1]:(R?.77:.27)+.21*w[1];});});await breath();
  {const lp=[];for(let i=0;i<=45;i++)lp.push(PATH.lip[Math.round(i/45*(PATH.lip.length-1))]);ord(box(lipO,24),(x,y)=>{const u=near(lp,x,y);return u[0]<9?.01+.55*u[1]:.6+.38*cl((x-LIP.x0)/(LIP.x1-LIP.x0));});}
  /* ---- mask C: lip light, lip edge, where balm and foam may go */
  const C=cv(IW,IH),cg=cx(C);cg.fillStyle='#800000';cg.fillRect(0,0,IW,IH);{const d=ng.getImageData(lx,ly,lw,lh),q=d.data;let s=0,k=0;for(let y=0;y<lh;y++)for(let x=0;x<lw;x++)if(zd[(((y+ly)>>1)*zw+((x+lx)>>1))*4+1]>150){const o=(y*lw+x)*4;s+=lum(LUT[q[o]],LUT[q[o+1]],LUT[q[o+2]]);k++;}s=s/Math.max(1,k)||.1;
    for(let y=0;y<lh;y++)for(let x=0;x<lw;x++){const o=(y*lw+x)*4,w=ss(.1,.7,zd[(((y+ly)>>1)*zw+((x+lx)>>1))*4+1]/255),v=lum(LUT[q[o]],LUT[q[o+1]],LUT[q[o+2]])/s;q[o]=255*cl(mix(.5,cl(v,.25,1.9)*.5,w));q[o+1]=q[o+2]=0;}cg.putImageData(d,lx,ly);}
  tg.globalCompositeOperation='source-over';tg.fillStyle='#000';tg.fillRect(0,0,IW,IH);poly(tg,[ring(ov.map((p,i)=>{const c=[(P[234][0]+P[454][0])/2,P[168][1]],k=i<=8||i>=28?1:.955;return[c[0]+(p[0]-c[0])*(k===1?.992:k),c[1]+(p[1]-c[1])*(k===1?1.022:k)];}),120)],'#00f',17);const nb=at([98,240,64,48,115,220]),nc=at([327,460,294,278,344,440]),dot=(p,rx,ry)=>Array.from({length:24},(_,i)=>[p[0]+rx*Math.cos(i*.2618),p[1]+ry*Math.sin(i*.2618)]),mid=Q=>[Q.reduce((u,p)=>u+p[0]/Q.length,0),Q.reduce((u,p)=>u+p[1]/Q.length,0)];
  E.forEach(e=>poly(tg,[grow(e.eye,1.34,.42)],'#000',10));poly(tg,[grow(lipO,1.10,.06)],'#000',9);[P[79],P[309]].forEach(p=>poly(tg,[dot([p[0],p[1]+4],26*zf,15*zf)],'#000',7));
  /* hair or a scarf over the face stays dry */
  {const q=8,w=Math.floor(IW/q),h=Math.floor(IH/q),K=cv(w,h),kg=cx(K),d=new ImageData(w,h);const X0=(P[234][0]+P[454][0])/2,RX=(P[454][0]-P[234][0])/2,bt=Math.min(...[105,334,66,296].map(i=>P[i][1])),nz=P[1][1];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x*q+4,Y=y*q+4,c=l8(X,Y),L0=lum(c[0],c[1],c[2])/sl,up=ss(bt+110,bt-50,Y),sd=ss(.62,.82,Math.abs(X-X0)/RX),b=who==='m'?ss(nz+40,nz-140,Y):1;d.data[(y*w+x)*4+3]=255*Math.max(ss(.32,.15,L0)*up,ss(.27,.12,L0)*sd)*b;}kg.putImageData(d,0,0);tg.imageSmoothingEnabled=true;tg.drawImage(K,0,0,IW,IH);kill(K);}
  cg.globalCompositeOperation='lighter';cg.drawImage(T,0,0);line(cg,PATH.lip,'#0c0',5,3);
  const hx=v=>'#'+v.map(q=>Math.round(enc(q)).toString(16).padStart(2,'0')).join('');const m2=k=>mid([...PATH[k+'L'],...PATH[k+'R']]),bm=m2('brow'),em=m2('k'),kl=mid([...E[0].k]),kr=mid([...E[1].k]),lc=mid(lipO);
  const D=marks(N,oval,at,E,lipO,sl),vz=v=>Math.max(1.12,v/zf),tp=Math.min(ov[0][1],ov[1][1],ov[35][1]);
  return{f,n:N,a,b,c:C,d:D,skin:hx(sk),lip:tgt,ex,PATH,LIP,VIEW:{full:[.5,.5,1],brow:[bm[0]/IW,(bm[1]+30)/IH,vz(1.72)],kL:[kl[0]/IW,(kl[1]+8)/IH,vz(2.55)],kR:[kr[0]/IW,(kr[1]+8)/IH,vz(2.55)],kohl:[em[0]/IW,(em[1]+8)/IH,vz(1.8)],liner:[lc[0]/IW,(lc[1]-15)/IH,vz(2.5)]},
    GEO:{cx:(P[234][0]+P[454][0])/2,cy:(tp+P[152][1])/2,rx:(P[454][0]-P[234][0])/2,ry:(P[152][1]-tp)/2}};
}

/* ---------- the sheet she sees ---------- */
const sheet=$('psheet');let who='f',on=false,idle=0,busy=0,back=null;
const say=t=>window.belloraToast&&belloraToast(t);
const msg=(t,c='')=>{const m=$('pmsg');m.textContent=t;m.className='pmsg '+c;};
function open(){back=document.activeElement;sheet.hidden=false;document.documentElement.classList.add('pso');requestAnimationFrame(()=>sheet.classList.add('on'));msg('');$('pbusy').hidden=true;$('ppick').hidden=false;pick(who);lib().catch(()=>{});$('px').focus({preventScroll:true});}
function close(){busy++;sheet.classList.remove('on');document.documentElement.classList.remove('pso');setTimeout(()=>{if(!sheet.classList.contains('on'))sheet.hidden=true;},260);if(back&&back.focus)back.focus({preventScroll:true});}
function pick(w){who=w;sheet.querySelectorAll('[data-who]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.who===w));$('pwho').textContent=w==='m'?'للرجال: البلسم، ثم الرغوة، ثم السيروم.':'للنساء: البلسم، ثم الرغوة، ثم السيروم، ثم أقلام الحواجب والكحل والشفاه.';}
function touch(){clearTimeout(idle);if(on)idle=setTimeout(()=>{clear();say('انحذفت صورتك تلقائيًا');},IDLE);}
/* wipe everything that ever held a pixel of the photo */
function clear(){clearTimeout(idle);busy++;['pfile','pcam'].forEach(i=>$(i).value='');if(!on)return;on=false;BelloraStudio.setPhoto(null);document.documentElement.classList.remove('hasphoto','isman');}
async function take(inp){const file=inp.files&&inp.files[0];if(!file)return;const id=++busy;$('ppick').hidden=true;$('pbusy').hidden=false;msg('');let p=null;const step=t=>{if(id===busy)$('pstep').textContent=t;};
  try{step('نجهّز المراية على جهازك');p=await build(file,step);inp.value='';const drop=()=>kill(p.f,p.n,p.a,p.b,p.c,p.d);if(id!==busy)return drop();
    if(on)BelloraStudio.setPhoto(null);const ok=await BelloraStudio.setPhoto(p,who);drop();if(id!==busy){BelloraStudio.setPhoto(null);return;}if(!ok)throw new Say('متصفحك ما يدعم المعاينة على صورتك. تقدرين تكملين بالموديل.');
    on=true;document.documentElement.classList.add('hasphoto');document.documentElement.classList.toggle('isman',who==='m');$('pskin').style.background=p.skin;touch();back=null;close();$('mirW').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});BelloraStudio.start();
  }catch(e){inp.value='';if(p)kill(p.f,p.n,p.a,p.b,p.c,p.d);if(id!==busy)return;if(!(e instanceof Say))console.warn('photo',e&&e.message);$('pbusy').hidden=true;$('ppick').hidden=false;msg(e instanceof Say?e.message:'ما اشتغلت المعاينة على هذا الجهاز. تقدرين تكملين بالموديل.','bad');}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-photo]');if(!b)return;const a=b.dataset.photo;if(a==='open')open();else if(a==='close')close();else if(a==='clear'){clear();say('انحذفت صورتك');}else if(a==='model'){clear();close();}});
sheet.addEventListener('click',e=>{const w=e.target.closest('[data-who]');if(w)pick(w.dataset.who);if(e.target===sheet)close();});
sheet.addEventListener('keydown',e=>{if(e.key==='Escape')close();if(e.key==='Tab'){const f=[...sheet.querySelectorAll('button,label[tabindex]')].filter(x=>x.offsetParent);const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}});
sheet.querySelectorAll('label[tabindex]').forEach(l=>l.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();l.click();}}));
[['wgo','serum'],['sgo','tryon']].forEach(([a,b])=>$(a).addEventListener('click',e=>{e.preventDefault();$(b).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}));
['pfile','pcam'].forEach(i=>{$(i).value='';$(i).addEventListener('change',e=>take(e.target));});
['pointerdown','keydown','scroll'].forEach(t=>addEventListener(t,touch,{passive:true}));
document.querySelectorAll('.mir').forEach(m=>['contextmenu','dragstart'].forEach(t=>m.addEventListener(t,e=>{if(on)e.preventDefault();})));
addEventListener('pagehide',clear);addEventListener('beforeunload',clear);addEventListener('pageshow',e=>{if(e.persisted)clear();});
window.BelloraPhoto={open,clear,get on(){return on;},build};
})();
