/* Bellora · Double cleansing scene — ingredients → mango dive → cream → jar closes → foam → brush bottle */
(function(){
const FS=`
precision highp float;
#define TURN 7.6
uniform vec2 uR;uniform float uT,uMix,uRad,uJar,uFoam,uOpen,uSpin,uMilk,uSh;uniform vec2 uC,uO,uE;uniform vec3 uI0,uI1,uI2;uniform float uRb;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.46;}return s;}
vec2 warp(vec2 p){return vec2(fbm(p+vec2(0.,uT*.03)),fbm(p+vec2(5.2,1.3-uT*.025)));}
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c)*p;}
/* cream surface height: folded swirl → smooth spiral once it settles in the jar */
float H(vec2 p){
  float r=length(p),tw=uSpin*exp(-r*1.5);vec2 q=rot(p,tw);
  vec2 w=warp(q*1.7);float f=fbm(q*1.5+w*2.3);
  float fold=pow(.5+.5*sin(f*13.+w.x*4.),1.6)*.55+f*.7;
  float a=atan(p.y,p.x);float rr=r/max(uRad,.001);
  float sp=.5+.5*cos(rr*15.-a+fbm(p*3.)*.9);sp=pow(sp,1.4)*(1.-smoothstep(.55,1.,rr))*.8+(1.-rr*rr)*.5+f*.16;
  return mix(fold,sp,uJar);}
vec4 bubL(vec2 p,float s,float t){ /* returns normal.xy, dome z, hash */
  p*=s;vec2 i=floor(p),f=fract(p);vec4 b=vec4(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));float h=h21(i+g+s);
    vec2 o=g+.5+.38*vec2(sin(h*40.+t),cos(h*57.+t*.8))-f;float R=.34+.36*fract(h*7.3);float d=dot(o,o);float z=R*R-d;
    if(z>0.){z=sqrt(z);if(z>b.z)b=vec4(-o/R,z,h);}}
  return b;}
vec4 rib(vec2 P,vec3 I,vec3 c){ /* I = start radius, start angle, progress */
  float r=length(P);if(I.z<=.001||r>I.x)return vec4(0.);
  float s=1.-pow(max(r,1e-4)/I.x,.8696);float g=I.z-s;if(g<0.)return vec4(0.);
  float a=atan(P.y,P.x)-(I.y-TURN*pow(s,1.5));a=mod(a+3.14159,6.28318)-3.14159;
  float w=(.052*smoothstep(0.,.10,g)*(1.-.45*smoothstep(.1,.9,g))+.012)*(.85+.3*vn(vec2(s*9.,I.y)))*smoothstep(0.,.05,g+.01)*smoothstep(.74,.30,g)*smoothstep(0.,.07,s)+.0006;
  float d=a*r/w;if(abs(d)>1.)return vec4(0.);
  float h=sqrt(1.-d*d);vec3 n=normalize(vec3(P/max(r,1e-3)*0.+vec2(-P.y,P.x)/max(r,1e-3)*d,h+.25));float df=dot(n,normalize(vec3(-.45,.62,.66)));
  vec3 col=mix(c*c*vec3(.95,.80,.66),c,smoothstep(-.1,.8,df))+pow(max(dot(n,normalize(vec3(-.24,.34,1.))),0.),60.)*.45;
  return vec4(min(col,1.),smoothstep(1.,.86,abs(d))*smoothstep(.74,.52,g));}
void main(){
  vec2 P=(gl_FragCoord.xy-.5*uR)/min(uR.x,uR.y);
  vec4 O=vec4(0.);
  if(uRb>.001){vec4 b=rib(P,uI0,vec3(.955,.80,.58));O=mix(O,vec4(b.rgb,1.),b.a);b=rib(P,uI1,vec3(.97,.47,.12));O=mix(O,vec4(b.rgb,1.),b.a);b=rib(P,uI2,vec3(1.,.945,.85));O=mix(O,vec4(b.rgb,1.),b.a);O*=uRb;}
  /* ---- cream */
  if(uRad>.001){
    vec2 p=P-uC;float r=length(p),a=atan(p.y,p.x);
    float wob=(1.-uJar)*(vn(vec2(cos(a),sin(a))*1.7+vec2(7.,uT*.25))*.30+vn(vec2(cos(a),sin(a))*4.5+vec2(2.,uT*.4))*.08-.10)*smoothstep(0.,.25,uRad);
    float R=uRad*(1.+wob);float aa=1.6/min(uR.x,uR.y);
    float in_=1.-smoothstep(R-aa,R+aa,r);
    if(uJar>.01){ /* shadow + plain white jar edge */
      float Ro=uRad*1.105;vec2 sp=p-vec2(.05,-.06)*uRad;float sh=1.-smoothstep(Ro*.78,Ro*1.42,length(sp));O=vec4(vec3(.23,.10,.14),1.)*sh*.26*uJar*uSh;
      float ring=1.-smoothstep(Ro-aa,Ro+aa,r);float t=clamp((r-uRad)/(Ro-uRad),0.,1.);vec2 n=p/max(r,1e-3);
      float lit=dot(n,normalize(vec2(-.5,.8)));vec3 rc=vec3(.985,.975,.98)*(.90+.10*sin(t*3.14159))+lit*.05*(t-.5)*2.;rc-=.10*smoothstep(.82,1.,t);
      O=mix(O,vec4(rc,1.),ring*uJar);}
    if(in_>0.){
      float e=.0045;float h0=H(p),hx=H(p+vec2(e,0)),hy=H(p+vec2(0,e));
      float lip=smoothstep(R,R*.86,r);vec2 g=vec2(hx-h0,hy-h0)/e;
      vec3 N=normalize(vec3(-g*.30,1.));N.xy+=(p/max(r,1e-3))*(1.-lip)*.55*(1.-uJar);N=normalize(N);
      vec3 L=normalize(vec3(-.45,.62,.66));float df=dot(N,L);
      vec2 q=rot(p,uSpin*exp(-r*1.5));vec2 w=warp(q*1.7);float m1=fbm(q*2.1+w*3.1),m2=fbm(q*2.6-w*2.7+4.),m3=fbm(q*3.+w*3.5+9.);
      vec3 mango=vec3(.98,.60,.10),shea=vec3(1.,.955,.875),car=vec3(.95,.42,.14),alm=vec3(.93,.79,.60);
      vec3 c=mix(mango,shea,smoothstep(.40,.56,m1));c=mix(c,car,smoothstep(.58,.68,m2)*.8);c=mix(c,alm,smoothstep(.55,.66,m3)*.8);
      vec3 base=mix(vec3(.985,.655,.135),vec3(1.,.735,.235),smoothstep(.3,.7,m1));base=mix(base,vec3(1.,.965,.93),uMilk);
      c=mix(c,base,uMix);
      vec3 sha=mix(c*c*vec3(.97,.90,.62),c,mix(.42,.56,uMix));
      vec3 col=mix(sha,c*1.03,smoothstep(-.15,.95,df));
      vec3 V=vec3(0,0,1),Hh=normalize(L+V);float s=max(dot(N,Hh),0.);
      col+=vec3(1.,.97,.92)*(pow(s,22.)*.15+pow(s,130.)*mix(.40,.20,uMix));
      col*=1.-.30*smoothstep(R*.86,R,r)*uJar;
      col=mix(col,vec3(1.,.93,.85),(1.-lip)*.25*(1.-uJar));
      O=mix(O,vec4(min(col,1.),1.),in_);}
  }
  /* ---- foam */
  if(uFoam>.001){
    float asp=uR.y/min(uR.x,uR.y)*.5;vec2 p=P;
    float cv0=mix(-asp-.35,asp+.35,uFoam)+.14*fbm(vec2(p.x*3.,uT*.2))-p.y;
    vec2 d=(p-uO)/uE;float od=0.;
    vec2 fl=vec2(0.,-uT*.012);
    vec4 b1=bubL(p+fl,6.5,uT*.5),b2=bubL(p*1.02+fl*.8+3.,15.,uT*.6),b3=bubL(p+fl*.6+8.,34.,uT*.7);
    od=(pow(pow(abs(d.x),2.6)+pow(abs(d.y),2.6),.3846)-uOpen*(.86+.34*fbm(p*3.2+uT*.05)))*min(uE.x,uE.y)+(b1.z*.055+b2.z*.030+b3.z*.014);
    float op=uOpen<=.001?1.:smoothstep(-.004,.010,od);
    float cov=smoothstep(-.004,.012,cv0-(b1.z*.07+b2.z*.034+b3.z*.015)+.05);
    float big=step(.80,b1.w)*step(.01,b1.z);
    vec3 n=vec3(0,0,1);vec3 base=vec3(.985,.955,.97);
    vec3 L=normalize(vec3(-.45,.65,.62));
    float hill=fbm(p*2.6+fl*2.),hx=fbm((p+vec2(.02,0))*2.6+fl*2.),hy=fbm((p+vec2(0,.02))*2.6+fl*2.);
    vec3 Nh=normalize(vec3(-(hx-hill)*14.,-(hy-hill)*14.,1.));
    vec3 n3=normalize(vec3(b3.xy,max(b3.z*2.2,.25))),n2=normalize(vec3(b2.xy,max(b2.z*2.2,.25)));
    n=normalize(Nh+vec3(n3.xy*.42,0.)+vec3(n2.xy*.55,0.)*step(.35,b2.w));
    float df=dot(n,L);
    vec3 col=mix(vec3(.94,.845,.89),vec3(1.),smoothstep(-.1,.85,df));
    float e3=length(b3.xy),e2=length(b2.xy);
    col-=vec3(.05,.09,.07)*smoothstep(.72,1.,e3)*step(.001,b3.z)*.8;
    col+=smoothstep(.30,.0,length(b3.xy-vec2(-.35,.42)))*.10*step(.001,b3.z);
    if(b2.w>.35&&b2.z>0.){col-=vec3(.06,.11,.09)*smoothstep(.74,1.,e2);col+=smoothstep(.24,.0,length(b2.xy-vec2(-.38,.44)))*.35;}
    if(big>.5){float e1=length(b1.xy);vec3 gl=col*1.0;gl=mix(gl,vec3(1.,.97,.985),.28);gl-=vec3(.10,.17,.13)*smoothstep(.70,1.,e1)*.9;gl+=smoothstep(.17,.03,length(b1.xy-vec2(-.42,.46)))*.8;gl+=smoothstep(.9,.98,e1)*(1.-smoothstep(.98,1.,e1))*.25;gl+=vec3(.10,.03,.08)*smoothstep(.35,.9,e1)*dot(b1.xy,vec2(.5,-.6));col=gl;}
    col*=mix(.93,1.,smoothstep(0.,.10,od));
    float A=cov*op;O=mix(O,vec4(min(col,1.),1.),A);
    /* few loose bubbles floating in the opening */
    if(uOpen>.05&&od<0.){vec4 b=bubL(p+vec2(0.,-uT*.03),5.,uT*.4);if(b.w>.80&&b.z>0.){float e1=length(b.xy);float al=(.10+.55*smoothstep(.72,1.,e1)*(1.-smoothstep(.97,1.,e1))+smoothstep(.16,.03,length(b.xy-vec2(-.42,.46)))*.9)*cov*smoothstep(0.,-.12,od);O=O*(1.-al)+vec4(vec3(1.,.96,.98)*al,al);}}
  }
  gl_FragColor=O;
}`;
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ss=t=>{t=cl(t);return t*t*(3-2*t);},io=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;},seg=(k,a,b)=>cl((k-a)/(b-a));
const ING=[
 {n:'زيت اللوز',e:'Almond Oil',b:'نعومة ومرونة',t:'يساعد على تنعيم البشرة والمحافظة على مرونتها.',i:'almond',c:'#99642c',w:.98,r:-9},
 {n:'مستخلص الجزر',e:'Carrot Extract',b:'مضادات أكسدة',t:'يحتوي على مركبات مضادة للأكسدة تساهم في العناية بالبشرة.',i:'carrot',c:'#c5530f',w:1,r:8},
 {n:'زبدة الشيا',s:'من بذور الشيا',e:'Shea Butter',b:'ترطيب وراحة',t:'تساعد على ترطيب البشرة وتنعيمها والمحافظة على راحتها أثناء التنظيف.',i:'shea',c:'#80602f',w:1,r:-6},
 {n:'زبدة المانجو',e:'Mango Butter',b:'تغذية وملمس أنعم',t:'تساهم في تغذية البشرة وتحسين ملمسها وتقليل الإحساس بالجفاف.',i:'mango-cut',c:'#b96a00',w:1.08,r:7}];
/* leaves only rush past between the shots, never over the text */
const LEAF=[[-.95,-.80,.022,.092,40,1],[.95,.86,.030,.104,-150,0],[-1.0,.82,.040,.112,95,0],[.92,-.84,.048,.118,-60,1],[-.95,-.82,.262,.335,10,1],[1.0,.84,.272,.350,200,0],[-.9,.86,.284,.366,130,1],[.86,-.86,.296,.378,-30,1]];
const TURN=7.6,back=t=>{t=cl(t)-1;return 1+t*t*(2.1*t+1.1);};
/* the ingredient shots take less scrolling than the rest of the scene */
const pace=x=>x<.27?x/.27*.36:.36+(x-.27)/.73*.64;
window.BelloraRitual=function(root,P,opt){
  const $=s=>root.querySelector(s),st=$('.stage'),cv=$('canvas'),REDUCE=opt.reduce;
  const fly=$('.fly');
  fly.innerHTML=LEAF.map((l,i)=>`<img class="lf" src="img/ing-leaf${l[5]?'-b':''}.webp" alt="" loading="lazy" decoding="async">`).join('')+ING.map(g=>`<div class="ig"><img src="img/ing-${g.i}.webp" alt="${g.n}" loading="lazy" decoding="async"></div>`).join('')+`<p class="ihead">المكونات الرئيسية وفوائدها</p>`+ING.map(g=>`<div class="il" style="--c:${g.c}"><em>${g.e}</em><h3>${g.n}${g.s?`<small>${g.s}</small>`:''}</h3><b>${g.b}</b><p>${g.t}</p></div>`).join('');
  const lf=[...fly.querySelectorAll('.lf')],ig=[...fly.querySelectorAll('.ig')],il=[...fly.querySelectorAll('.il')],ih=fly.querySelector('.ihead'),pop=ING.map(()=>({on:false,t:-1e9}));
  const lid=$('.lid'),jarT=$('.rp1'),foT=$('.rp2'),bot=$('.fbot'),tit=$('.rtit'),cap=$('.rcap'),hot=$('.hot');
  let gl=null,u={};
  function initGL(){gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl){root.classList.add('nogl');return;}
    const mk=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x;};
    try{const pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,VS));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
      ['uR','uT','uMix','uRad','uJar','uFoam','uOpen','uSpin','uMilk','uSh','uC','uO','uE','uI0','uI1','uI2','uRb'].forEach(n=>u[n]=gl.getUniformLocation(pr,n));}
    catch(e){console.warn(e);gl=null;root.classList.add('nogl');}
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;});}
  let W=0,H=0,mob=false,q=1;
  function size(){W=st.clientWidth;H=st.clientHeight;if(!W||!H)return;mob=W<=860;const cap=(mob?5.2e5:1.15e6)*q;const s=Math.min(Math.min(devicePixelRatio||1,1.6),Math.sqrt(cap/(W*H)));cv.width=Math.round(W*s);cv.height=Math.round(H*s);}
  size();addEventListener('resize',size);
  const reveal=(el,k)=>{const its=el._i||(el._i=[...el.children]);el.style.visibility=k<=.001?'hidden':'visible';el.style.pointerEvents=k>.6?'auto':'none';its.forEach((c,i)=>{const t=ss(cl(k*(1+its.length*.10)-i*.10));c.style.opacity=t;c.style.transform=`translate3d(0,${(1-t)*34}px,0)`;});};
  let sm=0,first=true,slow=0,lt=0;
  function draw(now){
    const r=root.getBoundingClientRect(),k0=cl(-r.top/(r.height-innerHeight));const jump=first||REDUCE;sm=jump||Math.abs(k0-sm)>.25?k0:sm+(k0-sm)*.12;first=false;const k=pace(sm),T=REDUCE?4:now/1000%600;
    const M=Math.min(W,H);
    /* title */
    const enter=cl(1-r.top/innerHeight);const tk=k<.03?ss((enter-.45)/.5):1-ss(seg(k,.045,.085));tit.style.opacity=tk;tit.style.transform=`translate3d(0,${(1-ss((enter-.45)/.5))*50}px,0) scale(${1+seg(k,.03,.09)*.55})`;tit.style.visibility=tk<=.002?'hidden':'visible';
    /* leaves rushing past */
    lf.forEach((e,i)=>{const L=LEAF[i],t=seg(k,L[2],L[3]);if(t<=0||t>=1){e.style.visibility='hidden';return;}const D=mix(mob?.98:1.5,.36,Math.pow(t,.85)),s=1/D;e.style.visibility='visible';e.style.opacity=ss(t*4.5)*ss((1-t)*6);
      e.style.transform=`translate3d(${L[0]*W*.36*s}px,${L[1]*H*.50*s}px,0) translate(-50%,-50%) scale(${s*(mob?.8:.95)}) rotate(${L[4]+t*46}deg)`;});
    /* ingredients: four quick landings, then they melt and spiral into the mango */
    const sw=seg(k,.252,.348),dive=ss(seg(k,.336,.386)),rb=[],fade=1-ss(seg(k,.248,.274));let lastT=-1e9;
    const hk=ss(seg(k,.066,.088))*fade;ih.style.opacity=hk;ih.style.visibility=hk<.01?'hidden':'visible';
    ING.forEach((g,i)=>{const e=ig[i],l=il[i],q=pop[i],want=k>.074+i*.011,mango=i===3;
      if(want!==q.on){q.on=want;q.t=jump||k>.2?-1e9:want?Math.max(now,lastT+170):now;}if(q.on)lastT=Math.max(lastT,q.t);
      const dt=(now-q.t)/1000,v=q.on?back(dt/.62):0,o=q.on?ss(dt/.22):1-ss(dt/.2);
      if(o<=.002||k>.40){e.style.visibility=l.style.visibility='hidden';if(!mango)rb.push([1,0,0]);return;}
      const cx0=mob?(i%2?-.245:.245)*W:[.345,.115,-.115,-.345][i]*Math.min(W,1560),cy0=mob?(i<2?-.262:.128)*H:(i%2?-.095:-.145)*H;
      const sz=(mob?Math.min(W*.35,H*.165):Math.min(W*.185,H*.33))*g.w;let x=cx0,y=cy0,S=mix(2.1,1,v),a=g.r+(1-v)*-26+(REDUCE?0:Math.sin(T*1.1+i*2)*1.4),op=o;
      if(mango){const c=io(sw*1.35);x*=1-c;y=mix(y,mob?-H*.02:0,c);S*=mix(1,mob?1.9:1.75,c);S=mix(S,Math.max(W,H)/sz*3.6,Math.pow(dive,2.2));a*=1-c;}
      else{const p=cl((sw-i*.05)/.86),r0=Math.hypot(cx0,cy0),t0=Math.atan2(-cy0,cx0),r=r0*Math.pow(1-p,1.15),th=t0-TURN*Math.pow(p,1.5);
        x=r*Math.cos(th);y=-r*Math.sin(th);S*=mix(1,.22,ss(p));a+=p*p*300;op*=1-ss((p-.62)/.24);rb.push([r0/M,t0,cl(p*1.02)]);}
      e.style.visibility=op<.01?'hidden':'visible';e.style.zIndex=mango&&dive>0?3:mango?1:2;e.style.width=sz+'px';e.style.opacity=op;
      e.style.transform=`translate3d(${x}px,${y+(REDUCE?0:Math.sin(T*1.3+i*1.7)*4*(1-sw))}px,0) translate(-50%,-50%) scale(${S}) rotate(${a}deg)`;
      const lk=(q.on?ss((dt-.16)/.34):o)*fade;l.style.visibility=lk<.01?'hidden':'visible';l.style.opacity=lk;
      const cw=mob?W*.44:Math.min(W,1560)*.208;l.style.width=cw+'px';l.style.left=W/2+cx0-cw/2+'px';l.style.top=H/2+(mob?cy0+H*.092:H*.075)+'px';l.style.transform=`translate3d(0,${(1-lk)*22}px,0)`;});
    /* cream → jar */
    const inn=seg(k,.360,.398),mx=ss(seg(k,.390,.480)),jar=io(seg(k,.482,.552)),close=io(seg(k,.556,.625)),side=ss(seg(k,.610,.660)),out=ss(seg(k,.765,.805));
    const jr=mob?.335:.300,cover=Math.hypot(W,H)/M*.62;const Rj=jr*(mob?1-.10*side:1);
    const rad=k<.360||k>.83?0:jar<=0?cover*Math.pow(inn,1.5):Math.exp(mix(Math.log(cover),Math.log(Rj),jar));
    const cx=mob?0:-.235*W/M*side,cy=(mob?.20*H/M:0)*side+(mob?0:.0);
    /* lid */
    const lk=k>.55&&k<.84;lid.style.visibility=lk?'visible':'hidden';lid.style.zIndex=k>.70?2:4;
    if(lk){const d=Rj*1.115*2*M;lid.style.width=d+'px';const lift=1-close;lid.style.opacity=ss(seg(k,.552,.572));
      lid.style.transform=`translate3d(${cx*M}px,${-cy*M-lift*H*.42}px,0) translate(-50%,-50%) scale(${1+lift*.55}) rotate(${-lift*300+side*0}deg)`;
      lid.style.filter=`drop-shadow(${10+lift*30}px ${14+lift*70}px ${16+lift*40}px rgba(110,60,70,${.26-lift*.10}))`;}
    const jk=ss(seg(k,.628,.690))*(1-ss(seg(k,.752,.780)));reveal(jarT,jk);
    const ck=ss(seg(k,.405,.430))*(1-ss(seg(k,.480,.505)));cap.style.opacity=ck;cap.style.visibility=ck<.01?'hidden':'visible';cap.style.transform=`translate(-50%,-50%) translateY(${(1-ck)*24}px)`;
    /* foam */
    const fo=ss(seg(k,.762,.835)),op=io(seg(k,.838,.895)),fk=ss(seg(k,.880,.935));
    const fx=mob?0:-.235*W/M,fy=mob?.205*H/M:0;
    bot.style.visibility=k>.832?'visible':'hidden';if(k>.832){const bh=mob?H*.40:H*.74;bot.style.height=bh+'px';const t=io(seg(k,.835,.905));bot.style.transform=`translate3d(${fx*M}px,${-fy*M+(1-t)*H*.16+(REDUCE?0:Math.sin(T*.9)*5)}px,0) translate(-50%,-50%) rotate(${(1-t)*-14}deg) scale(${mix(.8,1,t)})`;}
    reveal(foT,fk);
    st.style.setProperty('--w',ss(seg(k,.10,.30))*(1-ss(seg(k,.55,.66))));st.style.setProperty('--f',fo);
    const rbk=sw>0&&k<.40?1-ss(seg(k,.350,.384)):0;
    if(gl&&(rbk>0||(rad>0&&k<=.70)||fo>0)){cv.style.visibility='visible';const t0=performance.now();gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(u.uR,cv.width,cv.height);gl.uniform1f(u.uT,T);gl.uniform1f(u.uMix,mx*.96);gl.uniform1f(u.uRad,k>.70?0:rad);gl.uniform1f(u.uSh,1-ss(seg(k,.628,.69)));gl.uniform1f(u.uJar,jar<=0?0:ss((jar-.35)/.6));
      gl.uniform1f(u.uRb,rbk);if(rbk>0)rb.forEach((v,i)=>gl.uniform3f(u['uI'+i],v[0],v[1],v[2]));gl.uniform1f(u.uFoam,fo);gl.uniform1f(u.uOpen,op);gl.uniform2f(u.uE,W/M*(mob?.60:.485),H/M*(mob?.50:.455));gl.uniform1f(u.uSpin,(1-mx)*2.2+mx*5.5*(1-jar*.6));gl.uniform1f(u.uMilk,0);gl.uniform2f(u.uC,cx,cy);gl.uniform2f(u.uO,fx*(1-op),fy*(1-op)+H/M*.045*op);gl.drawArrays(gl.TRIANGLES,0,3);}
    else cv.style.visibility='hidden';
    /* keep it fluid on slower phones: drop the internal resolution when frames run long */
    const dt=now-lt;lt=now;if(dt>40&&dt<400&&root.dataset.q!=='off'){if(++slow>14&&q>.34){q*=.72;slow=0;size();}}else slow=Math.max(0,slow-.5);
  }
  let vis=false,ini=false;
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis){size();if(!ini){ini=true;initGL();}}first=true;},{rootMargin:'60% 0px'}).observe(root);
  (function loop(n){if(vis)draw(n);requestAnimationFrame(loop);})(performance.now());
};
})();
