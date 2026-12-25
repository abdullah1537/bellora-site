/* Bellora · her own photo in the mirror.
   PRIVACY — a condition of this site: the photo is read, aligned and shown inside this page's memory only.
   No upload, no storage, no download, no analytics. It is wiped when she taps delete, when the page is
   refreshed, closed or put away in the back/forward cache, and after ten idle minutes. */
(function(){
const IW=1638,IH=2048,IDLE=6e5,SHARP=.145,SOFT=.06;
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
/* light and sharpness of the whole picture. It is only lifted when the whites of the eyes and the brightest points of the face are both dark, so a deep skin in good light stays exactly as it is */
function tidy(f,P,sharp,s){const g=cx(f),im=g.getImageData(0,0,IW,IH),d=im.data,W=[];[[33,133,159,145,158,153,160,144],[263,362,386,374,385,380,387,373]].forEach(q=>{const a=P[q[0]],b=P[q[1]];for(const[u,l]of[[2,3],[4,5],[6,7]])for(let j=1;j<6;j++)for(const t of[-.34,-.2,0,.2,.34]){const c=[mix(P[q[u]][0],P[q[l]][0],j/6)+(b[0]-a[0])*t,mix(P[q[u]][1],P[q[l]][1],j/6)+(b[1]-a[1])*t],o=(cl(Math.round(c[1]),0,IH-1)*IW+cl(Math.round(c[0]),0,IW-1))*4;W.push([lum(LUT[d[o]],LUT[d[o+1]],LUT[d[o+2]]),LUT[d[o]],LUT[d[o+1]],LUT[d[o+2]]]);}});
  W.sort((a,b)=>a[0]-b[0]);const w=W.slice(Math.floor(W.length*.78),Math.floor(W.length*.92)),m=[0,1,2,3].map(j=>w.reduce((u,v)=>u+v[j],0)/w.length),L=[];{const x0=P[234][0],x1=P[454][0],y0=P[10][1],y1=P[152][1];for(let y=y0;y<y1;y+=6)for(let x=x0;x<x1;x+=6){const X=(x-(x0+x1)/2)/(x1-x0)*2,Y=(y-(y0+y1)/2)/(y1-y0)*2;if(X*X+Y*Y>.92||x<0||y<0||x>=IW||y>=IH)continue;const o=((y|0)*IW+(x|0))*4;L.push(lum(LUT[d[o]],LUT[d[o+1]],LUT[d[o+2]]));}L.sort((a,b)=>a-b);}
  const hi=L[Math.floor(L.length*.985)]||.5,need=Math.min(.27/Math.max(m[0],.002),.36/Math.max(hi,.002)),gain=cl(need,1,9),Gn=gain<1.12?1:gain,k=.42;if(need>16)throw new Say(G('الصورة مظلمة مرة. جرّبي صورة في إضاءة أحسن.','الصورة مظلمة مرة. جرّب صورة في إضاءة أحسن.'));
  const tb=[0,1,2].map(c=>{const t=new Uint8ClampedArray(256);for(let i=0;i<256;i++){const v=LUT[i]*Gn,y=v<k?v:k+(1-k)*(1-Math.exp(-(v-k)/(1-k)));t[i]=Gn>1?enc(y):i;}return t;});
  const am=ss(.36,.20,sharp)*1.15+.10,B=[Math.max(2,Math.min(5,s*1.5)),Math.max(5,Math.min(12,s*3.6))].map(q=>{const w=Math.round(IW/q),h=Math.round(IH/q),a=cv(w,h),b=cv(IW,IH),x=cx(a),y=cx(b);x.imageSmoothingQuality=y.imageSmoothingQuality='high';x.drawImage(f,0,0,w,h);y.drawImage(a,0,0,IW,IH);const e=y.getImageData(0,0,IW,IH).data;kill(a,b);return e;});
  for(let i=0;i<d.length;i+=4){const y=.3*d[i]+.59*d[i+1]+.11*d[i+2],a=y-(.3*B[0][i]+.59*B[0][i+1]+.11*B[0][i+2]),b=y-(.3*B[1][i]+.59*B[1][i+1]+.11*B[1][i+2]),n=v=>Math.abs(v)<1.5?0:v-Math.sign(v)*1.5,e=cl(am*(n(a)*1.1+n(b)*.42),-26,20);for(let c=0;c<3;c++)d[i+c]=tb[c][cl(Math.round(d[i+c]+e),0,255)];}
  B.forEach(a=>a.fill(0));g.putImageData(im,0,0);}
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
    const tilt=Math.atan2(b[1]-a[1],b[0]-a[0]),th=Math.abs(tilt)<.24?0:-tilt,co=Math.cos(th),si=Math.sin(th),ac=Math.abs(co),as=Math.abs(si),s=cl(Math.max((IW*ac+IH*as)/bw,(IW*as+IH*ac)/bh),490/D,980/D),z=s*D/386,ey0=mix(890,985,cl((z-1)/.6))-116*z,hx=(IW*ac+IH*as)/2/s,hy=(IW*as+IH*ac)/2/s;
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
    step('نوضّح الصورة');await breath();tidy(f,P,sharp[0],s);await breath();const out=await paint(f,P,junk,z);out.q={sharp:sharp.map(v=>+v.toFixed(3)),span:Math.round(D),z:+z.toFixed(2)};drop();return out;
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
  let dp=new Float32Array(bw*bh),dq=new Float32Array(bw*bh),lp=new Float32Array(bw*bh),lq=new Float32Array(bw*bh);for(let i=0;i<bw*bh;i++){const y=Math.max(.02,Y[i]);dp[i]=md[i*4]<2?0:ss(.34,.52,1-y/Math.max(y,hi[i]));lp[i]=md[i*4]<2?0:Math.max(0,y/Math.max(y,lo[i])-y/Math.max(y,hi[i]));}
  const soft=(A,B,R)=>{for(let n=0;n<2;n++)for(const[X,Y_,ox]of[[bw,bh,1],[bh,bw,bw]]){const oy=ox===1?bw:1;for(let y=0;y<Y_;y++){let t=0;for(let x=-R;x<X;x++){if(x+R<X)t+=A[y*oy+(x+R)*ox];if(x-R-1>=0)t-=A[y*oy+(x-R-1)*ox];if(x>=0)B[y*oy+x*ox]=t/(2*R+1);}}[A,B]=[B,A];}return A;};dp=soft(dp,dq,6);lp=soft(lp,lq,5);
  for(let i=0;i<bw*bh;i++){const w=md[i*4]/255;if(w<.004)continue;const y=Math.max(.02,Y[i]),s=1-y/Math.max(y,lo[i]),l=1-y/Math.max(y,hi[i]),dz=1-.78*ss(.02,.22,dp[i]),fl=1-.85*ss(.018,.055,lp[i]),sp=s*ss(.012,.045,s)*dz*fl,ln=Math.max(0,l-s)*ss(.012,.045,l-s)*dz;d[i*4]=255*cl(sp*2,0,1)*w;d[i*4+1]=255*cl(ln*2,0,1)*w;d[i*4+2]=pd[i*4]*w*fl;}
  g.putImageData(o,bx,by);[Y,lo,hi,y4,l4,pv,dp,dq,lp,lq].forEach(a=>a.fill(0));kill(Mk,pc,pb);return D;}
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
/* ---------- colour helpers: linear light ↔ Lab ---------- */
const lab=(r,g,b)=>{const f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,x=f((.4124*r+.3576*g+.1805*b)/.9505),y=f(.2126*r+.7152*g+.0722*b),z=f((.0193*r+.1192*g+.9505*b)/1.089);return[116*y-16,500*(x-y),200*(y-z)];};
const unlab=(L,a,b)=>{const y=(L+16)/116,i=t=>t>.206893?t*t*t:(t-16/116)/7.787,X=.9505*i(y+a/500),Y=i(y),Z=1.089*i(y-b/200);return[3.2406*X-1.5372*Y-.4986*Z,-.9689*X+1.8758*Y+.0415*Z,.0557*X-.2040*Y+1.0570*Z].map(v=>Math.max(.0008,v));};
/* a smooth map of the face made only from the points that count; the gaps are filled from the skin around them */
function field(px,B,q,wf,st=2){const w=Math.ceil(IW/q)+1,h=Math.ceil(IH/q)+1,lv=[[new Float32Array(w*h*4),w,h]];{const F=lv[0][0],full=(q/st)**2*.30;for(let y=B[1];y<B[1]+B[3];y+=st)for(let x=B[0];x<B[0]+B[2];x+=st){const o=(y*IW+x)*4,r=LUT[px[o]],g=LUT[px[o+1]],b=LUT[px[o+2]],k=wf(x,y,r,g,b);if(k>.01){const i=((y/q|0)*w+(x/q|0))*4;F[i]+=r*k;F[i+1]+=g*k;F[i+2]+=b*k;F[i+3]+=k;}}
    for(let i=0;i<F.length;i+=4){const k=F[i+3];if(k>0){const s=Math.min(1,k/full)/k;F[i]*=s;F[i+1]*=s;F[i+2]*=s;F[i+3]=Math.min(1,k/full);}}}
  while(lv[lv.length-1][1]>2||lv[lv.length-1][2]>2){const[F,a,b]=lv[lv.length-1],c=Math.ceil(a/2),d=Math.ceil(b/2),N=new Float32Array(c*d*4);for(let y=0;y<b;y++)for(let x=0;x<a;x++){const i=(y*a+x)*4,j=((y>>1)*c+(x>>1))*4;for(let k=0;k<4;k++)N[j+k]+=F[i+k];}for(let j=0;j<N.length;j+=4){const k=N[j+3];if(k>1){for(let t=0;t<4;t++)N[j+t]/=k;}}lv.push([N,c,d]);}
  for(let l=lv.length-1;l>0;l--){const[C,cw,ch]=lv[l],[F,a,b]=lv[l-1];for(let y=0;y<b;y++)for(let x=0;x<a;x++){const i=(y*a+x)*4,m=1-F[i+3];if(m<.001)continue;const X=cl(x/2-.25,0,cw-1),Y=cl(y/2-.25,0,ch-1),x0=X|0,y0=Y|0,x1=Math.min(cw-1,x0+1),y1=Math.min(ch-1,y0+1),fx=X-x0,fy=Y-y0;let s=0;const v=[0,0,0];for(const[u,t,k]of[[x0,y0,(1-fx)*(1-fy)],[x1,y0,fx*(1-fy)],[x0,y1,(1-fx)*fy],[x1,y1,fx*fy]]){const j=(t*cw+u)*4,g=k*C[j+3];s+=g;for(let e=0;e<3;e++)v[e]+=k*C[j+e];}if(s>1e-5){for(let e=0;e<3;e++)F[i+e]+=v[e]/s*m;F[i+3]=1;}}}
  let F=lv[0][0];const G=new Float32Array(F.length);for(let p=0;p<4;p++){const o=p%2?G:F,t=p%2?F:G;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,a=p%2?(Math.max(0,y-1)*w+x)*4:(y*w+Math.max(0,x-1))*4,b=p%2?(Math.min(h-1,y+1)*w+x)*4:(y*w+Math.min(w-1,x+1))*4;for(let k=0;k<4;k++)t[i+k]=(o[a+k]+2*o[i+k]+o[b+k])/4;}}
  const out=[0,0,0];return(X,Y)=>{const x=cl(X/q-.5,0,w-1.001),y=cl(Y/q-.5,0,h-1.001),a=x|0,b=y|0,f=x-a,g=y-b,i=(b*w+a)*4,k=i+w*4;for(let j=0;j<3;j++)out[j]=(F[i+j]*(1-f)+F[i+4+j]*f)*(1-g)+(F[k+j]*(1-f)+F[k+4+j]*f)*g;return out;};}
/* ---------- her face without make-up ----------
   Lipstick, liner, shadow and blush go back to the colour of her own bare skin and lips. Shape, folds, pores,
   lashes and moles stay; a face that wears nothing is left as it is, and nothing gets lighter than her own tone */
async function natural(f,px,P,E,lipO,lipI,oval,sk,sl,zd,yd,bd,l8){
  const at=a=>a.map(i=>P[i]),wm=who==='m'?0:1,zw=IW/2,bxs=box(oval,40),[bx,by,bW,bH]=bxs,N=cv(IW,IH),ng=cx(N);ng.drawImage(f,0,0);const nd=ng.getImageData(bx,by,bW,bH),n=nd.data,zi=(x,y)=>((y>>1)*zw+(x>>1))*4,ck=sk.map(v=>v/sl);
  /* inside the eye: never touched */
  const Y=cv(IW/2,IH/2),y3=cx(Y);y3.fillStyle='#000';y3.fillRect(0,0,IW,IH);E.forEach(e=>{e.mc=[(e.inn[0]+e.ou[0])/2,(e.inn[1]+e.ou[1])/2];poly(y3,[grow(e.eye,.97)],'#fff',2.6,.5);});
  const zn=(()=>{const c=cv(IW/2,IH/2),g=cx(c);g.fillStyle='#000';g.fillRect(0,0,IW,IH);g.globalCompositeOperation='lighter';E.forEach(e=>{const u=curve(e.up,24),o=(x,y)=>[e.ou[0]+e.dir[0]*e.w*x+e.upv0[0]*e.w*y,e.ou[1]+e.dir[1]*e.w*x+e.upv0[1]*e.w*y];poly(g,[[u[12],u[14],u[17],u[20],e.ou,o(.02,-.07),o(.20,-.08),o(.34,.02),o(.40,.20),o(.26,.25),o(.05,.20),...[23,20,17,14,12].map(i=>[u[i][0]+e.upv0[0]*e.w*.17,u[i][1]+e.upv0[1]*e.w*.17])]],'#f00',e.w*.05,.5);line2(g,u,'#0f0',e.w*.036,e.w*.010);line2(g,curve(e.lo,24),'#0f0',e.w*.020,e.w*.008);});const d=g.getImageData(0,0,IW/2,IH/2).data;kill(c);return d;})();
  const ie=(()=>{const d=y3.getImageData(0,0,IW/2,IH/2).data,m=new Float32Array(d.length);for(let i=0;i<d.length;i+=4)m[i]=d[i]<6?0:d[i]/255;return m;})();kill(Y);
  /* bare skin around: no lids, lips, brows, liner, hair; blush only counts for its light, not its colour */
  const pk=(a,b,c)=>Math.log(Math.max(a,.002)*Math.max(c,.002)/Math.max(b,.002)**2),pk0=pk(...sk),open=(x,y)=>{const i=zi(x,y);return zd[i+2]/255*(1-Math.min(1,(zd[i]+yd[i]*2+yd[i+1]*2+bd[i]*2+bd[i+1]*3+bd[i+2]*3+zd[i+1]*3)/255));};
  const S=field(px,bxs,24,(x,y,r,g,b)=>{const w=open(x,y);if(w<.05)return 0;const v=lum(r,g,b)/sl;return w*ss(.30,.55,v)*(1-ss(1.5,2.2,v))*(1-wm*.985*ss(.05,.18,pk(r,g,b)-pk0));});await breath();
  /* the lids by themselves, without the dark of liner and lashes */
  const lw_=(x,y)=>{const i=zi(x,y);return Math.max(zd[i],yd[i])/255*(1-bd[i]/255);},L1=field(px,bxs,12,(x,y)=>{const w=lw_(x,y);return w<.3?0:w;},2),Ld=field(px,bxs,12,(x,y,r,g,b)=>{const w=lw_(x,y);if(w<.3)return 0;const s=L1(x,y),m=lum(s[0],s[1],s[2]);return w*ss(.85,1.15,lum(r,g,b)/m)+.002;},1);await breath();
  /* liner runs along the lid, lashes run across it. The dark is read along the eye to find how thick the line is; then the skin above it,
     with the roots of the lashes, comes down to the lid edge where it sits on a bare eye. Nothing is painted over */
  const mx0=(E[0].inn[0]+E[1].inn[0])/2,side=X=>E[X<mx0===E[0].inn[0]<E[1].inn[0]?0:1],Yl=(x,y)=>{x=cl(Math.round(x),1,IW-2);y=cl(Math.round(y),1,IH-2);let v=0;for(const[a,b]of[[0,0],[2,0],[-2,0],[0,2],[0,-2]]){const o=(cl(y+b,0,IH-1)*IW+cl(x+a,0,IW-1))*4;v+=lum(LUT[px[o]],LUT[px[o+1]],LUT[px[o+2]])/5;}return Math.log(Math.max(.002,v));};
  const NT=72,ND=40,sm1=(A_,r)=>A_.map((v,i)=>{let s=0,k=0;for(let j=-r;j<=r;j++){const u=i+j;if(u<0||u>=A_.length)continue;const z=r+1-Math.abs(j);s+=A_[u]*z;k+=z;}return s/k;});
  const lidY=(X,Y_)=>{const s=S(X,Y_),sy=lum(s[0],s[1],s[2]),c=Ld(X,Y_),cy=lum(c[0],c[1],c[2]);return Math.max(sy*.42,Math.min(cy,sy));};
  const norm=(e,C,sg)=>sm1(C.map((p,i)=>{const a=C[Math.max(0,i-2)],b=C[Math.min(C.length-1,i+2)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];if((n[0]*e.upv0[0]+n[1]*e.upv0[1])*sg<0)n=[-n[0],-n[1]];return n;}).map(n=>Math.atan2(n[1],n[0])),4).map(a=>[Math.cos(a),Math.sin(a)]);
  const low_=(e,C,Q,D0,D1,win)=>{const raw=new Float32Array(NT*ND),L_=new Float32Array(NT*ND);for(let i=0;i<NT;i++)for(let j=0;j<ND;j++){const d=mix(D0,D1,j/(ND-1))*e.w;raw[i*ND+j]=Yl(C[i][0]+Q[i][0]*d,C[i][1]+Q[i][1]*d);}for(let j=0;j<ND;j++)for(let i=0;i<NT;i++){const a=[];for(let k=-win;k<=win;k++){const u=i+k;if(u>=0&&u<NT)a.push(raw[u*ND+j]);}a.sort((x,y)=>x-y);L_[i*ND+j]=a[Math.floor(a.length*.62)];}return L_;};
  const pos=(T,x,y)=>{let bd_=1e9,bi=0,bt=0;const C=T.C;for(let i=0;i<C.length-1;i++){const a=C[i],b=C[i+1],dx=b[0]-a[0],dy=b[1]-a[1],t=cl(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)),ex=x-a[0]-dx*t,ey=y-a[1]-dy*t,d=ex*ex+ey*ey;if(d<bd_){bd_=d;bi=i;bt=t;}}const q=[mix(T.Q[bi][0],T.Q[bi+1][0],bt),mix(T.Q[bi][1],T.Q[bi+1][1],bt)],c=[mix(C[bi][0],C[bi+1][0],bt),mix(C[bi][1],C[bi+1][1],bt)];return[bi+bt,((x-c[0])*q[0]+(y-c[1])*q[1])/1,q,Math.sqrt(bd_)];};
  const TC=.74;E.forEach(e=>{const u=curve(e.up,40),ex=[1,2,3,4,5,6].map(k=>[e.ou[0]+e.dir[0]*e.w*.058*k+e.upv0[0]*e.w*.0045*k*k,e.ou[1]+e.dir[1]*e.w*.058*k+e.upv0[1]*e.w*.0045*k*k]),U=[...curve(u,Math.round(NT*TC)),...curve([e.ou,...ex],NT-Math.round(NT*TC)+1).slice(1)],D=curve(e.lo,NT),QU=norm(e,U,1),QD=norm(e,D,-1),A0=-.14,A1=.24,LU=low_(e,U,QU,A0,A1,4),LD=low_(e,D,QD,0,.20,4),dU=j=>mix(A0,A1,j/(ND-1)),dD=j=>.20*j/(ND-1);
    let bU=[],aU=[],bD=[];for(let i=0;i<NT;i++){const p=U[i],q=QU[i],t=i/(NT-1),j0=Math.round((0-A0)/(A1-A0)*(ND-1)),thr=j=>{const d=dU(j)*e.w,X=p[0]+q[0]*d,Y_=p[1]+q[1]*d,s=S(X,Y_);return Math.log(t<TC?lidY(X,Y_):lum(s[0],s[1],s[2])*.88)-.62;},dark=j=>LU[i*ND+j]<thr(j);
      if(t<=TC+.02){let j=j0+1;if(!dark(j)&&!dark(j+1))bU.push(0);else{while(j<ND-1&&(dark(j)||dark(Math.min(ND-1,j+1))))j++;bU.push(dU(j));}aU.push(0);}
      else{let m=-1,mv=0;for(let j=Math.max(0,j0-9);j<=Math.min(ND-1,j0+11);j++){const v=thr(j)-LU[i*ND+j];if(v>mv){mv=v;m=j;}}if(m<0){bU.push(0);aU.push(0);}else{let a=m,b=m;while(a>0&&dark(a-1))a--;while(b<ND-1&&dark(b+1))b++;if(dU(b)-dU(a)>.21){a=b=j0;}bU.push(dU(b)+.006);aU.push(dU(a)-.006);}}
      const pd=D[i],qd=QD[i],dk=j=>{const d=dD(j)*e.w,s=S(pd[0]+qd[0]*d,pd[1]+qd[1]*d);return LD[i*ND+j]<Math.log(lum(s[0],s[1],s[2])*.86)-.62;};let j=1;if(!dk(1)&&!dk(2))bD.push(0);else{while(j<ND-1&&(dk(j)||dk(Math.min(ND-1,j+1))))j++;bD.push(dD(j));}}
    const med=A_=>A_.map((v,i)=>{const a=A_.slice(Math.max(0,i-3),i+4).sort((x,y)=>x-y);return a[a.length>>1];});bU=sm1(med(bU),3).map(v=>Math.min(v,.19));aU=sm1(med(aU),2);bD=sm1(med(bD),3).map(v=>Math.min(v,.15));
    e.TU={C:U,Q:QU};e.TD={C:D,Q:QD};e.bU=bU;e.aU=aU;e.bD=bD;const av=(A_,a,b)=>{let v=0,k=0;for(let i=Math.round(a*NT);i<b*NT;i++){v+=A_[i];k++;}return v/k;};e.q=[av(bU,.1,.68),av(bD,.15,.85),av(bU.map((v,i)=>v-aU[i]),.78,.95)].map(v=>+v.toFixed(3));e.w1=wm*ss(.045,.085,e.q[0]);e.w2=wm*ss(.028,.060,e.q[1]);e.w0=wm*ss(.02,.05,e.q[2])*Math.max(e.w1,.7*e.w2);
    let k=0,v=0;const B=box([...e.bu,...e.bl],4);for(let y=B[1];y<B[1]+B[3];y+=3)for(let x=B[0];x<B[0]+B[2];x+=3)if(bd[zi(x,y)]>150){const o=(y*IW+x)*4,s=S(x,y);k++;v+=lum(LUT[px[o]],LUT[px[o+1]],LUT[px[o+2]])/lum(s[0],s[1],s[2]);}v/=Math.max(1,k);e.q.push(+v.toFixed(2));e.w3=wm*ss(.42,.24,v);});await breath();
  /* skin around the outer corner, for the wing: only the light points count */
  const Wf=field(px,bxs,8,(x,y,r,g,b)=>{const i=zi(x,y);if(ie[i]>.05||zd[i+2]<40)return 0;const s=S(x,y),r_=lum(r,g,b)/lum(s[0],s[1],s[2]);return ss(1.45,1.15,r_)*ss(.70,.92,lum(r,g,b)/lum(s[0],s[1],s[2]))*(1-bd[i]/255)+.0005;},2);await breath();
  /* hair at the temple stays hair: how dark it is around the corner, the line itself not counted */
  const Hr=(()=>{const q=16,w=Math.ceil(IW/q)+1,h=Math.ceil(IH/q)+1,A=new Float32Array(w*h).fill(-1),R=new Float32Array(w*h);E.forEach(e=>{const y0=Math.max(0,Math.floor((e.ou[1]-e.w*.7)/q)),y1=Math.min(h-1,Math.ceil((e.ou[1]+e.w*.7)/q));for(let y=y0;y<=y1;y++)for(let x=0;x<w;x++){let v=0,k=0;for(let b=2;b<q;b+=4)for(let a=2;a<q;a+=4){const X=Math.min(IW-1,x*q+a),Y=Math.min(IH-1,y*q+b),i=zi(X,Y),u=((X-e.mc[0])*e.dir[0]+(Y-e.mc[1])*e.dir[1])/e.w;if(u<.74||u>1.5||zn[i]>60||bd[i]>30)continue;const o=(Y*IW+X)*4;k++;if(lum(LUT[px[o]],LUT[px[o+1]],LUT[px[o+2]])/sl<.20)v++;}if(k)A[y*w+x]=v/k;}});
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=0,k=0;for(let b=-6;b<=6;b++)for(let a=-6;a<=6;a++){const c=x+a,d=y+b;if(c<0||d<0||c>=w||d>=h||A[d*w+c]<0)continue;const g=1/(1+a*a+b*b);v+=A[d*w+c]*g;k+=g;}R[y*w+x]=v/Math.max(k,.35);}
    return(x,y)=>{const X=cl(x/q-.5,0,w-1.01),Y=cl(y/q-.5,0,h-1.01),a=X|0,b=Y|0,f=X-a,g=Y-b,i=b*w+a;return(R[i]*(1-f)+R[i+1]*f)*(1-g)+(R[i+w]*(1-f)+R[i+w+1]*f)*g;};})();
  /* the move itself */
  const get=(x,y,o,out)=>{x=cl(x,0,IW-1.01);y=cl(y,0,IH-1.01);const a=x|0,b=y|0,f=x-a,g=y-b,i=(b*IW+a)*4,j=i+IW*4;for(let k=0;k<3;k++)out[o+k]=(px[i+k]*(1-f)+px[i+4+k]*f)*(1-g)+(px[j+k]*(1-f)+px[j+4+k]*f)*g;};
  if(wm)E.forEach(e=>{if(e.w1<.01&&e.w2<.01)return;const R=e.w,x0=Math.max(bx,Math.floor(e.mc[0]-R)),x1=Math.min(bx+bW,Math.ceil(e.mc[0]+R)),y0=Math.max(by,Math.floor(e.mc[1]-R*.62)),y1=Math.min(by+bH,Math.ceil(e.mc[1]+R*.5)),L_=(A_,t)=>{const i=Math.min(NT-2,t|0);return mix(A_[i],A_[i+1],t-i);};
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const ia=ie[zi(x,y)];if(ia>.98)continue;const sx=((x-e.mc[0])*e.dir[0]+(y-e.mc[1])*e.dir[1])/R;const u=pos(e.TU,x,y),t=u[0]/(NT-1),wing=t>TC+.004;let d=u[1]/R,src=d,q=u[2],w=0;
      if(wing)continue;if(d>=0){const b=L_(e.bU,u[0]),k=e.w1*ss(0,.10,t)*ss(.46,.20,sx+Math.max(0,d)*.55),D1=.34,n=Math.min(b,.036+.012*Math.sin(Math.PI*t/TC));if(b>n&&d<D1){src=d<n?b-(n-d):b+(d-n)*(D1-b)/(D1-n);w=k;}}
      else{const v=pos(e.TD,x,y),d2=v[1]/R;if(d2<0)continue;const tt=v[0]/(NT-1),b=L_(e.bD,v[0]),n=Math.min(b,.026),D1=.30;d=d2;q=v[2];src=d;if(b>n&&d<D1){src=d<n?b-(n-d):b+(d-n)*(D1-b)/(D1-n);w=e.w2*ss(.02,.18,tt)*ss(.98,.80,tt);}}w*=1-ia;
      if(w>.002&&src!==d){const m=(src-d)*R*w;get(x+q[0]*m,y+q[1]*m,((y-by)*bW+x-bx)*4,n);}}});
  await breath();
  /* her lips: the colour bare lips have on this skin tone. Close to it already = her own lips, left alone */
  let L=[0,0,0],Lc=0;const lb=box(lipO,16),[lx,ly,lw,lh]=lb;for(let y=ly;y<ly+lh;y+=2)for(let x=lx;x<lx+lw;x+=2)if(zd[zi(x,y)+1]>170){const o=(y*IW+x)*4,r=LUT[px[o]],g=LUT[px[o+1]],b=LUT[px[o+2]];L[0]+=r;L[1]+=g;L[2]+=b;Lc++;}L=L.map(v=>v/Math.max(1,Lc));
  const A=lab(...sk),La=lab(...L),dp=cl((A[0]-38)/32),aS=Math.min(A[1],20),nA=[A[0]-mix(8,19,dp),aS*.55+16.5+4*ss(76,88,A[0]),Math.min(A[2],28)*.48+8],dE=Math.hypot(Math.max(0,nA[0]-La[0])*.55,Math.max(0,La[1]-nA[1]),(La[2]-nA[2])*(La[1]>nA[1]-3?.7:.3))+Math.max(0,5-Math.hypot(La[0]-A[0],La[1]-A[1]))*2,lm_=wm*ss(4.5,9,dE),keep=mix(1,.12,lm_),tL=[0,1,2].map(j=>mix(nA[j],La[j],keep)),tgt=unlab(...tL),Ll=lum(...L)||.05,tl=lum(...tgt);
  /* the lips' own relief, without the flat shine of lipstick */
  const lf=field(px,[Math.max(0,lx-8),Math.max(0,ly-8),lw+16,lh+16],12,(x,y)=>zd[zi(x,y)+1]>120?zd[zi(x,y)+1]/255:0,1);
  for(let y=0;y<bH;y++){const Y_=y+by;for(let x=0;x<bW;x++){const X=x+bx,i=zi(X,Y_),wo=zd[i+2]/255,wl=wm*zd[i]/255,wp=wm*zd[i+1]/255,wb=wm*bd[i]/255,wx=wm*bd[i+1]/255,wu=yd[i]/255,wd=yd[i+1]/255,ww=yd[i+2]/255,wg=bd[i+2]/255;if(wo<.01&&wx<.01&&wp<.01&&(Math.abs(X-side(X).mc[0])>side(X).w*1.05||Math.abs(Y_-side(X).mc[1])>side(X).w*.5))continue;
    const o=(y*bW+x)*4;let r=LUT[n[o]],G=LUT[n[o+1]],b=LUT[n[o+2]];const s=S(X,Y_),s0=s[0],s1=s[1],s2=s[2],sy=lum(s0,s1,s2)||.01,e=side(X);
    /* lipstick, and what bled over the edge */
    if(lm_>.01&&(wp>.01||wx>.01)){const y0=lum(r,G,b),t=lf(X,Y_),ty=lum(t[0],t[1],t[2])||.01,q=wp*lm_;if(q>.004){let d=cl(y0/ty,.2,3);d=d>1?1+(d-1)*.42:Math.pow(d,.86);const sh=Math.pow(cl(ty/Ll,.3,2),.55)*d;r=mix(r,tgt[0]*sh,q);G=mix(G,tgt[1]*sh,q);b=mix(b,tgt[2]*sh,q);}
      const u=wx*(1-wp)*lm_;if(u>.004){const y1=lum(r,G,b)||.004,pe=ss(.06,.26,pk(r,G,b)-pk(s0,s1,s2)),h=u*pe,yy=y1*mix(1,cl(sy*.86/y1,1,1.6),h*.7);r=mix(r*yy/y1,s0/sy*yy,h);G=mix(G*yy/y1,s1/sy*yy,h);b=mix(b*yy/y1,s2/sy*yy,h);}}
    /* eye shadow: the lid takes back the colour of the skin around it, its fold keeps its shade */
    let lr=s0*.90,lg=s1*.86,lb_=s2*.86;
    if(wl>.01||wu>.01||wg>.01){const c=Ld(X,Y_),cy=lum(c[0],c[1],c[2])||.01,dc=Math.abs(Math.log((c[0]/cy)/(s0/sy)))*1.4+Math.abs(Math.log((c[1]/cy)/(s1/sy)))+Math.abs(Math.log((c[2]/cy)/(s2/sy)))*.8,m=Math.max(ss(.10,.42,dc),ss(.62,.34,cy/sy)),ty=mix(cy,Math.max(cy,sy*mix(.70,.86,cl(cy/sy))),m),T=[s0/sy*1.02,s1/sy*.985,s2/sy*.985],h=mix(.25,.92,m);
      lr=mix(c[0]/cy,T[0],h)*ty;lg=mix(c[1]/cy,T[1],h)*ty;lb_=mix(c[2]/cy,T[2],h)*ty;const k=wl*m*(1-wu*.2);if(k>.004){r*=mix(1,cl(lr/Math.max(c[0],.004),.5,3.2),k);G*=mix(1,cl(lg/Math.max(c[1],.004),.5,3.2),k);b*=mix(1,cl(lb_/Math.max(c[2],.004),.5,3.2),k);const y1=lum(r,G,b),z=k*.45*ss(.35,.7,y1/ty);r=mix(r,lr/ty*y1,z);G=mix(G,lg/ty*y1,z);b=mix(b,lb_/ty*y1,z);}}
    /* what is left of the line turns from black to the soft brown of bare lashes */
    let lk=0;{const k=Math.max(wu*e.w1,wd*e.w2,wg*e.w0);if(k>.01&&ie[i]<.5){const y0=lum(r,G,b)||.002,v=y0/sy,q=k*ss(.62,.18,v)*.36,h=k*ss(.8,.2,v)*.7;lk=k*ss(.8,.4,v);const yn=Math.exp(mix(Math.log(y0),Math.log(sy*.62),q));r=mix(r/y0,s0/sy*1.02,h)*yn;G=mix(G/y0,s1/sy*.96,h)*yn;b=mix(b/y0,s2/sy*.93,h)*yn;}}
    /* the wing past the corner: skin from right next to it */
    const wz=zn[i]/255*Math.max(e.w1,e.w2*.8);if(wz>.01&&ie[i]<.9){const f=Wf(X,Y_),fy=lum(f[0],f[1],f[2])||.01,y0=lum(r,G,b),v=y0/fy,m=wz*(1-ie[i])*Math.max(ss(.93,.70,v),ss(1.06,1.22,v))*(1-zn[i+1]/255*.62)*ss(.75,.40,Hr(X,Y_));f[0]=mix(f[0],s0/sy*fy,.7);f[1]=mix(f[1],s1/sy*fy,.7);f[2]=mix(f[2],s2/sy*fy,.7);if(m>.004){const g=1+(vn(X*.33,Y_*.33)-.5)*.07+(vn(X*.9,Y_*.9)-.5)*.05;r=mix(r,f[0]*g,m);G=mix(G,f[1]*g,m);b=mix(b,f[2]*g,m);lk=Math.max(lk,m);}}
    if(ww>.01&&e.w2>.01){const q=ww*.45*e.w2*ss(.34,.08,lum(r,G,b)/sl);r=mix(r,sk[0]*.62,q);G=mix(G,sk[1]*.46,q);b=mix(b,sk[2]*.46,q);}
    /* pencil in the brows: lighter and warmer, the hairs stay */
    if(wb>.01&&e.w3>.01){const y0=lum(r,G,b)||.002,v=y0/sy,q=wb*e.w3*.30*ss(.62,.16,v),yn=Math.exp(mix(Math.log(y0),Math.log(sy*.55),q)),h=wb*e.w3*.34;r=mix(r/y0,mix(1,s0/sy,.6),h)*yn;G=mix(G/y0,mix(1,s1/sy,.6),h)*yn;b=mix(b/y0,mix(1,s2/sy,.6),h)*yn;}
    /* blush, bronzer and powder shine on open skin */
    const w=wm*wo*(1-wl)*(1-Math.min(1,wb*1.2))*(1-zd[i+1]/255)*(1-wx*.6)*(1-Math.max(wu,wd,wg))*(1-lk);if(w>.01){const c=l8(X,Y_),c0=c[0],c1=c[1],c2=c[2],cm=lum(c0,c1,c2)||.01,dv=cm/sy,pe=pk(c0,c1,c2)-pk(s0,s1,s2),m=w*ss(.0,.085,pe)*ss(.25,.55,dv),t=dv<1?mix(cm,sy*Math.pow(dv,.45),m):cm;
      if(m>.004){r*=mix(1,cl(s0/sy*t/Math.max(c0,.004),.5,2),m);G*=mix(1,cl(s1/sy*t/Math.max(c1,.004),.5,2),m);b*=mix(1,cl(s2/sy*t/Math.max(c2,.004),.5,2),m);}
      const y1=lum(r,G,b)/sl;if(y1>1.35){const d=mix(1,(1.35+(y1-1.35)*.62)/y1,w);r*=d;G*=d;b*=d;}}
    n[o]=enc(r);n[o+1]=enc(G);n[o+2]=enc(b);}if(y%240===239)await breath();}
  ng.putImageData(nd,bx,by);
  return{N,ng,tgt,worn:{lip:+lm_.toFixed(2),dE:+dE.toFixed(1),eye:E.map(e=>e.q),w:E.map(e=>[e.w1,e.w2,e.w3,e.w0].map(v=>+v.toFixed(2))),A:A.map(Math.round),La:La.map(Math.round),nA:nA.map(Math.round)}};}
/* which areas really carry uneven tone or fine lines, strongest first. Nothing is reported where nothing is found */
function reading(D,P,E,C){const g=cx(D),W=D.width,H=D.height,cc=cv(W,H),ck_=cx(cc);ck_.drawImage(C,0,0,W,H);fw=Math.abs(P[454][0]-P[234][0])/2,m=(x,y,rx,ry)=>{const X=Math.max(0,Math.round(x/2-rx*fw)),Y=Math.max(0,Math.round(y/2-ry*fw)),w=Math.min(W-X,Math.round(rx*2*fw)),h=Math.min(H-Y,Math.round(ry*2*fw));if(w<4||h<4)return[0,0];const d=g.getImageData(X,Y,w,h).data,q=ck_.getImageData(X,Y,w,h).data;let c=0,b=0,n=0;for(let i=0;i<d.length;i+=4){const o=q[i+2]>200?1:0;n+=o;c+=o*(d[i]*.7+d[i+2]*.5)/255;b+=o*d[i+1]/255;}return n<d.length/16?[0,0]:[c/n,b/n];},
  two=(p,q,rx,ry)=>{const a=m(...p,rx,ry),b=m(...q,rx,ry);return[Math.max(a[0],b[0]),Math.max(a[1],b[1])];},A={fh:m(...P[151],.26,.09),ey:two([E[0].ou[0],E[0].ou[1]+.06*2*fw],[E[1].ou[0],E[1].ou[1]+.06*2*fw],.10,.10),ck:two(P[50],P[280],.12,.13),mo:two(P[206],P[426],.09,.11),ch:m(...P[199],.14,.07)};
  const top=(i,t)=>Object.keys(A).filter(k=>A[k][i]>t).sort((x,y)=>A[y][i]-A[x][i]);const pt=(...L)=>L.map(p=>[p[0]/IW,p[1]/IH]),ax=i=>[E[i].ou[0]+E[i].dir[0]*E[i].w*.12,E[i].ou[1]+E[i].w*.20];kill(cc);return{at:{fh:pt(P[151]),ey:pt(ax(0),ax(1)),ck:pt(P[50],P[280]),mo:pt(P[206],P[426]),ch:pt(P[199])},C:top(0,.050),B:top(1,.040)};}
async function paint(f,P,junk,zf=1){
  const at=a=>a.map(i=>P[i]),g=cx(f),im=g.getImageData(0,0,IW,IH),px=im.data;
  /* her skin tone, from forehead and cheeks: middle of the readings, so shine and shadow do not count */
  const S=[],pq=(a,b,c)=>Math.log(Math.max(a,.002)*Math.max(c,.002)/Math.max(b,.002)**2),grp=[151,108,337,9,197,200,50,280,205,425,117,346].map(i=>{const G_=[],[x0,y0]=P[i];for(let y=-24;y<=24;y+=3)for(let x=-24;x<=24;x+=3){const X=Math.round(x0+x),Y=Math.round(y0+y);if(X<0||Y<0||X>=IW||Y>=IH)continue;const o=(Y*IW+X)*4,r=LUT[px[o]],G=LUT[px[o+1]],b=LUT[px[o+2]];G_.push([lum(r,G,b),r,G,b]);}const m=[1,2,3].map(j=>G_.reduce((u,q)=>u+q[j],0)/Math.max(1,G_.length));return{G_,k:pq(...m)};}),kb=grp.slice(0,6).map(q=>q.k).sort((a,b)=>a-b)[2];
  /* cheeks under blush do not tell her tone */
  grp.forEach((q,i)=>{if(q.k<kb+(i<6?.22:.12))S.push(...q.G_);});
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
  const{N,ng,tgt,worn}=await natural(f,px,P,E,lipO,lipI,oval,sk,sl,zd,yd,bd,l8),[lx,ly,lw,lh]=box(lipO,16);await breath();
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
  E.forEach(e=>{const m=e.k.length-1,th=t=>e.w*(t<.80?mix(.016,.078,ss(0,.78,t)):mix(.078,.004,Math.pow((t-.80)/.20,.8))),top=e.k.map((p,i)=>{const h=th(i/m);return[p[0]+e.upv[0]*h,p[1]+e.upv[1]*h];}),bot=e.k.map((p,i)=>{const h=i/m<.8?e.w*.010:0;return[p[0]-e.upv[0]*h,p[1]-e.upv[1]*h];});poly(bg,[[...top,...bot.reverse()]],'#f00',1.7);{const l=curve(e.lo.slice(0,8),40),h=t=>e.w*.0195*ss(-.04,.16,t)*mix(.45,1,ss(1.02,.72,t));poly(bg,[[...l.map((p,i)=>[p[0]+e.upv[0]*h(i/39),p[1]+e.upv[1]*h(i/39)]),...l.map((p,i)=>[p[0]-e.upv[0]*h(i/39),p[1]-e.upv[1]*h(i/39)]).reverse()]],'#0f0',1.7);}});
  const ord=(B,fn)=>{const d=new ImageData(B[2],B[3]),q=d.data;for(let y=0;y<B[3];y++)for(let x=0;x<B[2];x++){const o=(y*B[2]+x)*4;q[o+2]=255*cl(fn(x+B[0],y+B[1]));q[o+3]=255;}tg.putImageData(d,B[0],B[1]);bg.drawImage(T,B[0],B[1],B[2],B[3],B[0],B[1],B[2],B[3]);};
  E.forEach((e,i)=>{const R=i===1;ord(box(br[i],30),(x,y)=>(R?.53:.02)+.45*near(PATH['brow'+e.s],x,y)[1]);
    const B=box([...e.k,...e.lo],Math.round(e.w*.13)),kp=curve(e.k,16),wp=curve(e.lo.slice(0,8),12);if(B[1]<box(br[i],30)[1]+box(br[i],30)[3]){const d=box(br[i],30)[1]+box(br[i],30)[3]-B[1];B[1]+=d;B[3]-=d;}
    ord(B,(x,y)=>{const u=near(kp,x,y),w=near(wp,x,y);return u[0]<=w[0]?(R?.51:.01)+.22*u[1]:(R?.77:.27)+.21*w[1];});});await breath();
  {const lp=[];for(let i=0;i<=45;i++)lp.push(PATH.lip[Math.round(i/45*(PATH.lip.length-1))]);ord(box(lipO,24),(x,y)=>{const u=near(lp,x,y);return u[0]<9?.01+.55*u[1]:.6+.38*cl((x-LIP.x0)/(LIP.x1-LIP.x0));});}
  /* ---- mask C: lip light, lip edge, where balm and foam may go */
  const C=cv(IW,IH),cg=cx(C);cg.fillStyle='#800000';cg.fillRect(0,0,IW,IH);{const d=ng.getImageData(lx,ly,lw,lh),q=d.data;let s=0,k=0;for(let y=0;y<lh;y++)for(let x=0;x<lw;x++)if(zd[(((y+ly)>>1)*zw+((x+lx)>>1))*4+1]>150){const o=(y*lw+x)*4;s+=lum(LUT[q[o]],LUT[q[o+1]],LUT[q[o+2]]);k++;}s=s/Math.max(1,k)||.1;
    for(let y=0;y<lh;y++)for(let x=0;x<lw;x++){const o=(y*lw+x)*4,w=ss(.1,.7,zd[(((y+ly)>>1)*zw+((x+lx)>>1))*4+1]/255),v=lum(LUT[q[o]],LUT[q[o+1]],LUT[q[o+2]])/s;q[o]=255*cl(mix(.5,cl(v,.25,1.9)*.5,w));q[o+1]=q[o+2]=0;}cg.putImageData(d,lx,ly);}
  tg.globalCompositeOperation='source-over';tg.fillStyle='#000';tg.fillRect(0,0,IW,IH);const dl=P[1][0]-P[234][0],dr=P[454][0]-P[1][0],yaw=(dr-dl)/(dr+dl),wd=.10*(dl+dr)*ss(.12,.42,Math.abs(yaw)),edge=p=>{const c=P[1][0],o=(p[0]-c)*Math.sign(yaw);return o<0?-Math.sign(yaw)*wd*ss(P[152][1],P[14][1],p[1])*ss(P[10][1],P[105][1],p[1])*ss(0,.5,-o/Math.min(dl,dr)):0;};const area=()=>{tg.globalCompositeOperation='source-over';tg.fillStyle='#000';tg.fillRect(0,0,IW,IH);poly(tg,[ring(ov.map((p,i)=>{const c=[(P[234][0]+P[454][0])/2,P[168][1]],k=i<=8||i>=28?1:.955;return[c[0]+(p[0]-c[0])*(k===1?.992:k)+edge(p),c[1]+(p[1]-c[1])*(k===1?1.022:k)];}),120)],'#000080',17);};const nb=at([98,240,64,48,115,220]),nc=at([327,460,294,278,344,440]),dot=(p,rx,ry)=>Array.from({length:24},(_,i)=>[p[0]+rx*Math.cos(i*.2618),p[1]+ry*Math.sin(i*.2618)]),mid=Q=>[Q.reduce((u,p)=>u+p[0]/Q.length,0),Q.reduce((u,p)=>u+p[1]/Q.length,0)];
  /* half the value: cream, over lids and lips and never inside the eye or an open mouth. The other half: foam and care, away from eyes and lips */
  const gap=Math.abs(P[14][1]-P[13][1]),nose=()=>[P[79],P[309]].forEach(p=>poly(tg,[dot([p[0],p[1]+4],26*zf,15*zf)],'#000',7));
  /* hair or a scarf over the face stays dry */
  const K=(()=>{const q=8,w=Math.floor(IW/q),h=Math.floor(IH/q),K=cv(w,h),kg=cx(K),d=new ImageData(w,h),n=w*h,X0=(P[234][0]+P[454][0])/2,RX=(P[454][0]-P[234][0])/2,bt=Math.min(...[105,334,66,296].map(i=>P[i][1])),nz=P[1][1];
    const shape=L=>{const c=cv(w,h),x=cx(c);x.fillStyle='#000';x.fillRect(0,0,w,h);x.fillStyle='#fff';L.forEach(R=>{x.beginPath();R.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0]/q,p[1]/q));x.fill();});const v=x.getImageData(0,0,w,h).data;kill(c);return v;},IN=shape([ring(ov,120)]),FT=shape([...br.map(r=>grow(r,1.06,.35)),...E.map(e=>grow(e.eye,1.5,.7))]);
    const L=new Float32Array(n),R=new Float32Array(n),S=new Uint8Array(n),F=new Uint8Array(n);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const c=l8(x*q+4,y*q+4),v=lum(c[0],c[1],c[2]);L[i]=v/sl;R[i]=c[0]/Math.max(v,1e-4)*sl/sk[0];S[i]=v/sl>.24&&Math.abs(c[0]/v*sl/sk[0]-1)<.30&&Math.abs(c[2]/v*sl/sk[2]-1)<.42?1:0;}
    const run=(M,ok,seed)=>{const st=[];for(let i=0;i<n;i++)if(seed(i)){M[i]=1;st.push(i);}while(st.length){const i=st.pop(),x=i%w;for(const k of[x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(k>=0&&k<n&&!M[k]&&ok(k)){M[k]=1;st.push(k);}}};
    /* hair is dark and grows in from outside the face; brows and eyes stand on their own, and a shaded fold is still warm skin */
    const lim=i=>{const Y=(i/w|0)*q+4;return Y<bt+70?.30:Math.abs(i%w*q+4-X0)/RX>.5&&R[i]<.88?.17:0;},dk=i=>L[i]<lim(i)&&FT[i*4]<128;run(F,dk,i=>IN[i*4]<128&&dk(i));
    /* beyond the outline only skin that continues from the face */
    const G=new Uint8Array(n);run(G,i=>S[i]&&!F[i],i=>IN[i*4]>=128);
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const X=x*q+4,Y=y*q+4,up=ss(bt+110,bt-50,Y),b=who==='m'?ss(nz+40,nz-140,Y):1;d.data[i*4+3]=G[i]?255*Math.max(ss(.32,.15,L[i])*up,F[i]?ss(lim(i)*1.07,lim(i)*.6,L[i]):0)*b:255;}
    kg.putImageData(d,0,0);return K;})();
  cg.globalCompositeOperation='lighter';const put_=()=>{tg.globalCompositeOperation='source-over';tg.imageSmoothingEnabled=true;tg.drawImage(K,0,0,IW,IH);cg.drawImage(T,0,0);};
  area();nose();E.forEach(e=>poly(tg,[grow(e.eye,1.05,.06)],'#000',5));if(gap>14)poly(tg,[lipI],'#000',4);put_();
  area();nose();E.forEach(e=>poly(tg,[grow(e.eye,1.34,.42)],'#000',10));poly(tg,[grow(lipO,1.10,.06)],'#000',9);put_();kill(K);
  /* the high points of the face, where moisture catches the light */
  {const fw=P[454][0]-P[234][0],el=(c,rx,ry,an,v,bl)=>poly(cg,[Array.from({length:28},(_,i)=>{const x=rx*fw*Math.cos(i/28*6.2832),y=ry*fw*Math.sin(i/28*6.2832);return[c[0]+x*Math.cos(an)-y*Math.sin(an),c[1]+x*Math.sin(an)+y*Math.cos(an)];})],`rgb(0,${v},0)`,bl*fw),md2=(a,b,t)=>[mix(P[a][0],P[b][0],t),mix(P[a][1],P[b][1],t)];
    el(md2(117,50,.35),.105,.036,-.52,215,.030);el(md2(346,280,.35),.105,.036,.52,215,.030);poly(cg,[[...[168,6,197,195,5].map(i=>[P[i][0]-fw*.017,P[i][1]]),...[5,195,197,6,168].map(i=>[P[i][0]+fw*.017,P[i][1]])]],'rgb(0,170,0)',fw*.014);el(P[4],.024,.018,0,150,.014);el(md2(151,9,.25),.150,.050,0,120,.045);el([P[164][0],mix(P[164][1],P[0][1],.72)],.030,.010,0,110,.010);el(md2(199,200,.4),.055,.028,0,110,.024);el(md2(105,103,.10),.07,.016,-.12,80,.018);el(md2(334,332,.10),.07,.016,.12,80,.018);}
  line(cg,PATH.lip,'#0c0',5,3);
  const hx=v=>'#'+v.map(q=>Math.round(enc(q)).toString(16).padStart(2,'0')).join('');const m2=k=>mid([...PATH[k+'L'],...PATH[k+'R']]),bm=m2('brow'),em=m2('k'),kl=mid([...E[0].k]),kr=mid([...E[1].k]),lc=mid(lipO);
  const D=marks(N,oval,at,E,lipO,sl),read=reading(D,P,E,C),vz=v=>Math.max(1.12,v/zf),tp=Math.min(ov[0][1],ov[1][1],ov[35][1]);
  return{f,n:N,a,b,c:C,d:D,skin:hx(sk),lip:tgt,ex,read,PATH,LIP,VIEW:{full:[.5,.5,1],brow:[bm[0]/IW,(bm[1]+30)/IH,vz(1.72)],kL:[kl[0]/IW,(kl[1]+8)/IH,vz(2.55)],kR:[kr[0]/IW,(kr[1]+8)/IH,vz(2.55)],kohl:[em[0]/IW,(em[1]+8)/IH,vz(1.8)],liner:[lc[0]/IW,(lc[1]-15)/IH,vz(2.5)]},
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
