/* Bellora · FaceGL — renders the model photo with real shade colours.
   Pigment is laid under the photo's own light (texture and shading survive), and its
   depth and warmth follow the chosen skin tone so nothing turns grey on deep skin. */
(function(){
const IW=1638,IH=2048,BASE=(window.BELLORA_BASE||'');
const VS='attribute vec2 p;varying vec2 q;void main(){q=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FS=`
precision highp float;
varying vec2 q;
uniform sampler2D uF,uA,uB,uC,uM,uN;
uniform vec4 uV;            /* cx,cy,visible width and height in image uv */
uniform sampler2D uD;       /* demonstration marks on the model: spots, fine lines, dryness */
uniform vec4 uCareA;uniform vec3 uNeedA,uNeedB;uniform float uWetA,uAll,uSplit;uniform vec3 uK[4]; /* before state, and where the drops have landed */
uniform vec3 uT,uBr,uKo,uLi;
uniform vec4 uP,uPP;        /* reveal: brow, kohl above, lip, kohl below · and the shade that was there before */
uniform vec3 uKl,uBrP,uKoP,uKlP,uLiP;
uniform vec2 uGl,uMat,uPure;uniform float uSO; /* dew, less shine, impurities (before, after) · split against the first photo */
uniform float uCream,uMilk,uFoam,uWet,uTime,uBare,uHasM,uPhoto,uClean,uEx,uOrig;
uniform vec4 uCare;         /* clear skin, dark spots, fine lines, plump dew */
const vec3 W=vec3(.2126,.7152,.0722);
const vec3 R=vec3(.650,.300,.189);
float lum(vec3 c){return dot(c,W);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+17.3));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return s;}
float rev(float p,float s){return smoothstep(s-.018,s+.018,p*1.05-.02);}
/* translucent pigment: never lighter than the skin allows, takes on its warmth */
const vec3 LT=vec3(1.08,1.,.90); /* warm studio light on the pigment, deep skin only */
vec3 pig(vec3 P,float lim){P*=LT;float ls=lum(uT),lp=max(lum(P),1e-4);float dk=clamp(1.-ls/lum(R),0.,1.);
  vec3 ch=uT/ls;vec3 w=P*mix(vec3(1.),ch,.40+.42*dk);w*=lp/max(lum(w),1e-4);
  float mx=lim*ls*pow(clamp(lp/.15,.05,1.),.42);return w*min(1.,mx/lp);}
/* wet foam: packed soap domes → normal.xy, height, id */
vec4 bub(vec2 p,float sc,float t){p*=sc;vec2 i=floor(p),f=fract(p);vec4 b=vec4(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));float h=h21(i+g+sc);
    vec2 o=g+.5+.38*vec2(sin(h*40.+t),cos(h*57.+t*.8))-f;float R=.36+.36*fract(h*7.3),z=R*R-dot(o,o);
    if(z>0.){z=sqrt(z);if(z>b.z)b=vec4(-o/R,z,h);}}
  return b;}
/* on a customer's photo uD holds her own marks (how much darker than the skin around them): spots, lines, patches; K says how far to soften each */
vec3 K=vec3(0.);
vec3 src(vec2 v,float m){vec3 a=texture2D(uF,v).rgb;if(uPhoto<.5)return a;a=mix(a,texture2D(uN,v).rgb,m);
  if(K.x+K.y+K.z>0.){vec3 d=texture2D(uD,v).rgb*vec3(.5,.5,.25)*K;d/=1.-d;a*=1.+(d.x+d.z)*vec3(.56,1.11,1.58)+d.y*vec3(.74,1.06,1.24);}return a;}
/* what care does to the look of skin: blotches, spots and fine lines get softer; pores, light and shape stay as they are */
vec3 care(vec2 u,float m,vec4 k){
  vec2 e=1./vec2(${IW}.,${IH}.);vec3 g=src(u,m),S=g,M=g,B=g;float y=lum(g),ws=1.,wm=1.,wb=1.;
  for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 d=vec2(cos(a),sin(a));vec3 t=src(u+d*e*3.6,m);float w=smoothstep(.20,.05,abs(lum(t)-y));S+=t*w;ws+=w;
    t=src(u+d.yx*e*12.,m);w=smoothstep(.17,.04,abs(lum(t)-y));M+=t*w;wm+=w;t=src(u+d*e*27.,m);w=smoothstep(.15,.03,abs(lum(t)-y));B+=t*w;wb+=w;}
  S/=ws;M/=wm;B=(B+M*wm)/(wb+wm);vec3 mid=S-B,fine=g-S;float dn=step(lum(mid),0.);
  g-=mid*clamp((uPhoto>.5?k.x*.46+k.y*.16+k.z*.20:k.x*mix(.48,.74,dn)+k.y*dn*.42+k.z*.16),0.,.92)*(uPhoto>.5?.84:1.);g-=fine*step(lum(fine),0.)*k.z*(uPhoto>.5?.46:.42);return g;}
void main(){
  vec2 u=uV.xy+(vec2(q.x,1.-q.y)-.5)*uV.zw;
  float og=uOrig;if(uSplit>=0.&&uSO>.5)og=max(og,step(uSplit,q.x));
  float M_clean=0.,M_cream=0.,M_foam=0.;vec3 m0=vec3(0.);if(uHasM>.5)m0=texture2D(uM,u).rgb*(1.-og);
  vec3 A=texture2D(uA,u).rgb,B=texture2D(uB,u).rgb,C=texture2D(uC,u).rgb;
  float cm=max(uClean,m0.g)*(1.-og);float CR=clamp(C.b*2.,0.,1.),FO=clamp(C.b*2.-1.,0.,1.);C.b=FO; /* cream goes over lids and lips, foam and care stay off them */float kk=1.;
  if(uSplit>=0.)kk=1.-step(uSplit,q.x);
  else if(uAll<1.){kk=uAll;vec2 pw=u*vec2(${IW}.,${IH}.);float wb=26.*(vn(pw*.016)-.5)+12.*(vn(pw*.05)-.5);for(int i=0;i<4;i++){float rr=uK[i].z;if(rr>1.)kk=max(kk,1.-smoothstep(rr*.80,rr,length(pw-uK[i].xy)+wb*min(1.,rr/120.)));}}
  vec4 ck=mix(uCareA,uCare,kk)*(1.-og);float dw_=mix(uGl.x,uGl.y,kk)*(1.-og),mt=mix(uMat.x,uMat.y,kk)*(1.-og),pu_=mix(uPure.x,uPure.y,kk)*(1.-og);vec3 nd=uPhoto>.5?vec3(0.):mix(uNeedA,uNeedB,kk);float wet=mix(uWetA,uWet,kk);float hr=smoothstep(.0,.25,A.b),cw=C.b*A.r*(1.-hr)*(1.-smoothstep(.1,.6,A.g));
  if(uPhoto>.5&&cm>.5)K=clamp(vec3(ck.y*.72+ck.z*.12+ck.w*.08+pu_*.24,ck.z*.74+ck.y*.06+ck.w*.36+pu_*.04,ck.y*.78+ck.z*.18+ck.w*.26+pu_*.16),0.,.88)*(1.-hr);
  vec3 c=src(u,cm); /* balm reveals the clean version of the photo */
  if(cw>.01&&max(max(ck.x,ck.y),ck.z)>.001){vec3 g=care(u,cm,ck);c=mix(c,g,cw);}
  float nm=max(max(nd.x,nd.y),nd.z);vec3 dm=vec3(0.);
  if(nm>.001){dm=texture2D(uD,u).rgb;dm.yz=dm.yz*2.-1.;float w=C.b*A.r;c+=(c-care(u,cm,vec4(.9,0.,1.,0.)))*(.9*nd.y+.7*nd.z+.5*nd.x)*w;}
  c=pow(max(c,0.),vec3(2.2));
  if(nm>.001){float w=A.r*C.b;
    c*=mix(vec3(1.),vec3(.60,.36,.235),dm.x*nd.x*.92);                                   /* spots and patches */
    float v=max(0.,-dm.y),l=max(0.,dm.y);c*=mix(vec3(1.),vec3(.50,.37,.31),v*nd.y*.95);c*=1.+l*nd.y*.26; /* fine lines */
    float dc=max(0.,-dm.z),dl=max(0.,dm.z);c*=mix(vec3(1.),vec3(.60,.47,.42),dc*nd.z*.60);c=mix(c,vec3(lum(c))*vec3(1.34,1.16,1.07),dl*nd.z*.42); /* dry flakes */
    float hi=lum(c)/lum(R),dull=.75*nd.x+.35*nd.y+1.*nd.z;c*=1.-(.05+.17*smoothstep(.95,1.9,hi))*dull*w;c=mix(c,vec3(lum(c))*vec3(1.48,.97,.68),.13*min(1.,dull)*w);}
  if(ck.y>.001){float y=lum(c),yt=lum(uT);c=mix(c,uT*(y/yt),.24*ck.y*cw*smoothstep(.35,.85,y/yt));} /* one even tone, same depth */
  /* ---- skin tone: the photo gives the light, the chosen tone gives the colour */
  float rl=lum(c)/(uPhoto>.5?lum(uT):lum(R)),ls=lum(uT),dk=clamp(1.-ls/lum(R),0.,1.);
  float lt=clamp(ls/lum(R)-1.,0.,1.);
  vec3 ch=c/R/max(rl,1e-3);ch=pow(ch,vec3(mix(.86,.38,dk)));
  float L=rl<1.?pow(rl,mix(1.,1.16,dk)):1.+(rl-1.)*mix(1.,.50,min(1.,lt*1.5));
  vec3 t=uT*ch*L;
  t+=vec3(1.,.70,.48)*smoothstep(1.0,1.9,rl)*dk*.050;
  t=mix(t,1.-.16*exp(-(t-.84)/.16),step(.84,t));
  if(uPhoto<.5&&dk>.05){vec2 k=vec2(5./${IW}.,5./${IH}.);float nb=max(max(texture2D(uA,u+vec2(k.x,0)).r,texture2D(uA,u-vec2(k.x,0)).r),max(texture2D(uA,u+vec2(0,k.y)).r,texture2D(uA,u-vec2(0,k.y)).r));
    A.r=mix(A.r,max(mix(A.r,smoothstep(0.,.5,A.r),smoothstep(1.05,1.3,length((u*vec2(${IW}.,${IH}.)-vec2(u.x<.4994?624.:1010.,774.))/vec2(112.,48.)))),nb*(1.-smoothstep(.12,.34,lum(c)))*smoothstep(.0,.12,c.r*.8-c.b+.05)*smoothstep(1.05,1.3,length((u*vec2(${IW}.,${IH}.)-vec2(u.x<.4994?624.:1010.,774.))/vec2(112.,48.)))),min(1.,dk*1.6));
    vec2 el=(u*vec2(${IW}.,${IH}.)-vec2(u.x<.4994?624.:1010.,774.))/vec2(104.,44.);c*=1.-.30*dk*(1.-smoothstep(.75,1.05,length(el)));}
  vec3 o=uPhoto>.5?c:mix(c,t,A.r);
  float qn=clamp(lum(o)/ls,0.,1.4);
  if(uHasM>.5){M_clean=m0.g;M_cream=m0.r*CR;M_foam=m0.b*C.b;}
  float keep=(1.-M_clean)*(1.-uBare);
  vec3 bare=o;
  /* ---- the pencils: on the skin each shade reads exactly as it does on the pencil. Only on deep skin a brown that is lighter than the skin takes a little of its warmth, so it never turns grey */
  float gy=smoothstep(.04,.46,dk);
  if((uP.x>0.||uPP.x>0.)&&A.b>.004){float mean=0.;for(int i=0;i<10;i++){float a=float(i)*2.4,r=sqrt(float(i)+.5)*5.2;mean+=lum(pow(texture2D(uF,u+vec2(cos(a)*1.7,sin(a)*.8)*r/vec2(${IW}.,${IH}.)).rgb,vec3(2.2)));}
    float y0=lum(pow(texture2D(uF,u).rgb,vec3(2.2))),hr_=clamp(pow((y0+.004)/(mean*.1+.004),.70),.42,1.45),lk=y0/max(lum(uBr),.01),un=.05+.31*smoothstep(.03,.15,lk)+.56*smoothstep(.30,1.05,lk);if(uPhoto<.5){hr_=mix(.62,1.22,smoothstep(.05,.95,qn));un=.90;}
    float wS=smoothstep(.86,.38,ls);vec3 sc_=uT/ls;
    #define BR(c) (mix(c,lum(c)*sc_,wS*.88*smoothstep(.03,.10,lum(c)))*mix(1.,.70,wS))
    vec3 b0=mix(BR(uBrP),pig(uBrP,.52)*.92,gy*.6)*hr_,b1=mix(BR(uBr),pig(uBr,.52)*.92,gy*.6)*hr_;
    o=mix(o,b0,A.b*uPP.x*un*keep);o=mix(o,b1,(uP.x<=0.?0.:A.b*rev(uP.x,B.b))*un*keep);}
  if(uP.y>0.||uPP.y>0.||uP.w>0.||uPP.w>0.){float kt=mix(.70,1.,qn),kx=uPhoto>.5?clamp(uEx*1.08,.55,1.)*.95:1.;
    #define NB(c) mix(c,lum(c)*vec3(1.04,1.,.97),.75*(1.-step(.05,lum(c))))
    #define KH(c0) KH_(NB(c0))
    #define KH_(c) (mix(c,mix(pig(c,.40),c*.8,step(lum(c),.05)),gy*(1.-step(.4,lum(c))))*mix(kt,kx,step(.4,lum(c))))
    o=mix(o,KH(uKoP),B.r*uPP.y*.96*keep);o=mix(o,KH(uKo),B.r*(uP.y<=0.?0.:rev(uP.y,B.b))*.96*keep);
    o=mix(o,KH(uKlP),B.g*uPP.w*.93*keep);o=mix(o,KH(uKl),B.g*(uP.w<=0.?0.:rev(uP.w,B.b))*.93*keep);}
  /* ---- lips: one even colour edge to edge, the lips' own light on top */
  if(uP.z>0.||uPP.z>0.){float D=C.r*2.,lt_=pow(clamp(D,.05,1.7),.92)*(1.-.10*C.g),lm=smoothstep(.12,.75,A.g)*.97*keep;vec3 sh=vec3(1.,.95,.94)*max(0.,D-1.22)*.10;
    o=mix(o,uLiP*lt_+sh,lm*uPP.z);o=mix(o,uLi*lt_+sh,lm*(uP.z<=0.?0.:rev(uP.z,B.b)));}
  if(uHasM>.5){
    vec2 e=vec2(1.6/${IW}.,1.6/${IH}.);vec2 pu=u*vec2(${IW}.,${IH}.)/100.;
    float form=mix(mix(.74,1.04,smoothstep(.25,1.5,rl)),.97,smoothstep(.0,.35,A.b));
    /* ---- balm: creamy, then milky once water touches it */
    if(uCream>.001&&M_cream>.003){
      vec2 w=vec2(fbm(pu*.55+uTime*.02),fbm(pu*.55+9.3));vec2 d=vec2(.07,0.);
      #define HC(p) (fbm((p)*.95+w*1.5)+.22*fbm((p)*vec2(3.4,1.3)+w*3.))
      float n0=HC(pu),n1=HC(pu+d.xy),n2=HC(pu+d.yx);
      float s1=texture2D(uM,u+vec2(e.x*5.,0)).r-texture2D(uM,u-vec2(e.x*5.,0)).r,s2=texture2D(uM,u+vec2(0,e.y*5.)).r-texture2D(uM,u-vec2(0,e.y*5.)).r;
      vec3 N=normalize(vec3(-(s1*1.5+(n1-n0)*5.5),-(s2*1.5+(n2-n0)*5.5),1.));
      float df=smoothstep(-.05,.95,dot(N,normalize(vec3(-.42,-.55,.72))));vec3 hv=normalize(vec3(-.24,-.32,1.));float sh=max(0.,dot(N,hv));
      vec3 cr=mix(vec3(.965,.335,.026),vec3(1.,.95,.905),uMilk);vec3 sd=mix(vec3(.80,.62,.45),vec3(.90,.74,.67),uMilk);
      vec3 col=mix(cr*sd,cr,df)*form+(pow(sh,24.)*.10+pow(sh,120.)*.26)*mix(1.,1.3,uMilk);
      float cov=smoothstep(.02,.62,M_cream*(.70+.55*n0))*mix(.95,.88,uMilk);
      float qo=smoothstep(.12,1.05,lum(o)/ls);col*=mix(vec3(1.),mix(vec3(.80,.55,.36),vec3(.84,.62,.50),uMilk),(1.-qo)*mix(.55,.80,uMilk));
      col*=mix(vec3(1.),vec3(1.,.92,.86),clamp((1.-form)*2.6,0.,1.));
      o=mix(o,col*uEx,cov*uCream);
    }
    /* ---- foam */
    if(uFoam>.001&&M_foam>.003){
      vec2 fp=pu+vec2(0.,uTime*.012);
      float n0=fbm(fp*.8),n1=fbm((fp+vec2(.1,0))*.8),n2=fbm((fp+vec2(0,.1))*.8);
      vec4 b1=bub(fp,1.5,uTime*.5),b2=bub(fp+3.,3.7,uTime*.6),b3=bub(fp+8.,8.5,uTime*.7);
      float s1=texture2D(uM,u+vec2(e.x*9.,0)).b*max(0.,texture2D(uC,u+vec2(e.x*9.,0)).b*2.-1.)-texture2D(uM,u-vec2(e.x*9.,0)).b*max(0.,texture2D(uC,u-vec2(e.x*9.,0)).b*2.-1.),s2=texture2D(uM,u+vec2(0,e.y*9.)).b*max(0.,texture2D(uC,u+vec2(0,e.y*9.)).b*2.-1.)-texture2D(uM,u-vec2(0,e.y*9.)).b*max(0.,texture2D(uC,u-vec2(0,e.y*9.)).b*2.-1.);
      vec3 Lf=normalize(vec3(-.42,-.62,.64));
      vec3 N=normalize(vec3(-s1*1.9-(n1-n0)*9.,-s2*1.9-(n2-n0)*9.,1.));N=normalize(N+vec3(b3.xy*.42,0.)+vec3(b2.xy*.55,0.)*step(.45,b2.w));
      float df=smoothstep(-.15,.88,dot(N,Lf));
      vec3 col=mix(vec3(.80,.60,.62),vec3(1.,.985,.985),df)*mix(.80,1.03,form);
      float e3=length(b3.xy),e2=length(b2.xy),e1=length(b1.xy);
      col-=vec3(.07,.12,.10)*smoothstep(.70,1.,e3)*step(.001,b3.z);col+=smoothstep(.32,.0,length(b3.xy-vec2(-.36,-.42)))*.10*step(.001,b3.z);
      if(b2.w>.45&&b2.z>0.){col-=vec3(.09,.15,.13)*smoothstep(.72,1.,e2);col+=smoothstep(.24,.0,length(b2.xy-vec2(-.38,-.44)))*.30;}
      if(b1.w>.78&&b1.z>0.){col=mix(col,vec3(1.,.95,.96),.22);col-=vec3(.13,.21,.18)*smoothstep(.70,1.,e1);col+=smoothstep(.17,.03,length(b1.xy-vec2(-.42,-.46)))*.6;col+=smoothstep(.90,.98,e1)*(1.-smoothstep(.98,1.,e1))*.2;}
      float cov=smoothstep(.0,.05,M_foam*(.80+.5*n0)-.36+b2.z*.20+b3.z*.12+b1.z*.16*step(.78,b1.w));
      col=mix(col*vec3(.94,.86,.86),col,smoothstep(.0,.35,M_foam*(.80+.5*n0)-.36));
      o=mix(o,clamp(col,0.,1.)*uEx,cov*uFoam*.96);
    }
  }
  /* ---- clean, dewy finish */
  float wt=wet*(1.-og),rs=rl;vec3 dew=mix(vec3(1.,.95,.92),uT/max(max(uT.r,uT.g),uT.b),.55*dk);
  if(uPhoto>.5&&max(max(wt,ck.w),max(dw_,mt))>.001&&A.r>.02){rs=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;rs+=lum(pow(src(u+vec2(cos(a),sin(a))*vec2(9./${IW}.,9./${IH}.),cm),vec3(2.2)));}rs=mix(rl,rs/8./ls,.8);}float sk=uPhoto>.5?1.-hr*.9:1.; /* no dew on brows or a beard */
  if(wt>.001){float g=smoothstep(.95,1.9,rs)*A.r*(1.-A.g);float pw_=uPhoto>.5?.62:1.;o+=dew*g*.16*wt*mix(1.,.6,dk)*sk*pw_;o=mix(o,o*1.05,A.r*wt*sk*pw_);}
  if(ck.w>.001){float g=smoothstep(.86,1.45,rs)*A.r*C.b;float pw_=uPhoto>.5?.60:1.;o+=dew*g*g*(.066+.040*ls)*ck.w*sk*pw_;o=mix(o,o*1.035,A.r*ck.w*sk*pw_);}
  /* less oily shine: only the glare goes down, the skin under it keeps its tone */
  if(mt>.001){float y=lum(o)/ls,z=y>1.12?(1.12+(y-1.12)*.45)/y:1.;float w=mt*A.r*(1.-A.g)*sk*(1.-hr)*C.b;o*=mix(1.,z,w);y=lum(o);o=mix(o,uT*(y/ls),w*.55*smoothstep(1.08,1.5,y/ls+(1.-z)));}
  /* moisture: light gathers softly on the high points of the face, stronger where the photo is already lit */
  if(dw_>.001){float h=C.g*(1.-smoothstep(.02,.3,A.g))*A.r*sk*smoothstep(.30,1.05,rs);o+=dew*h*dw_*(.050+.16*sqrt(ls))*(.78+.44*smoothstep(.9,1.3,rl))*(1.-.62*smoothstep(1.35,2.1,rl));o=mix(o,o*1.03,dw_*A.r*sk*(1.-A.g)*.8);}
  gl_FragColor=vec4(pow(clamp(o,0.,1.),vec3(1./2.2)),1.);
}`;
const lin=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255].map(v=>Math.pow(v,2.2));};
let IMG=null;
const loadImgs=()=>IMG||(IMG=Promise.all(['face','mk-a','mk-b','mk-c'].map(n=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=BASE+'img/'+n+'.webp'+(n==='mk-c'?'?v=7':'');}))));
class Face{
  constructor(cv,opt={}){this.cv=cv;this.opt=opt;this.view={cx:.5,cy:.5,s:1};this.dirty=true;this.ready=false;
    this.s={skin:'#d29478',brow:'#75584f',kohl:'#303233',lip:'#9b6761',p:[0,0,0,0],cream:0,milk:0,foam:0,wet:0,bare:0,clean:0};}
  async init(){
    const o={alpha:false,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:!!this.opt.keep};
    const gl=this.cv.getContext('webgl2',o)||this.cv.getContext('webgl',o);if(!gl)throw Error('no webgl');this.gl=gl;
    const im=await loadImgs();const two=typeof WebGL2RenderingContext!=='undefined'&&gl instanceof WebGL2RenderingContext;
    const mk=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x;};
    const pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,VS));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
    this.u={};['uF','uA','uB','uC','uM','uV','uT','uBr','uKo','uLi','uP','uPP','uKl','uBrP','uKoP','uKlP','uLiP','uGl','uMat','uPure','uSO','uCream','uMilk','uFoam','uWet','uTime','uBare','uHasM','uPhoto','uClean','uN','uEx','uOrig','uCare','uCareA','uNeedA','uNeedB','uWetA','uAll','uSplit','uK','uD'].forEach(n=>this.u[n]=gl.getUniformLocation(pr,n));
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
    this.tx=[];this.two=two;im.forEach((m,i)=>{gl.activeTexture(gl.TEXTURE0+i);const t=this.tx[i]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,m);
      const mip=two&&i===0;if(mip)gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.uniform1i(this.u[['uF','uA','uB','uC'][i]],i);});
    gl.activeTexture(gl.TEXTURE4);this.mt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.mt);
    [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR));[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE));
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array(3));gl.uniform1i(this.u.uM,4);
    this.blankN();gl.uniform1i(this.u.uN,5);
    gl.activeTexture(gl.TEXTURE6);this.td=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.td);[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR));[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE));gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([0,128,128]));gl.uniform1i(this.u.uD,6);
    this.ready=true;this.size();
    if('ResizeObserver'in window)new ResizeObserver(()=>{this.size();}).observe(this.cv);
    this.vis=true;new IntersectionObserver(e=>{this.vis=e[0].isIntersecting;this.dirty=true;}).observe(this.cv);
    this.cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.ready=false;});
    const loop=()=>{if(this.ready&&this.vis&&(this.dirty||this.live)){this.dirty=false;this.draw();}requestAnimationFrame(loop);};loop();return this;}
  /* customer photo: lives only in these textures, replaced by the model again on clear */
  blankN(){const gl=this.gl;gl.activeTexture(gl.TEXTURE5);if(this.tn)gl.deleteTexture(this.tn);const t=this.tn=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR));[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE));
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array(3));}
  /* unit 6: marks map, never mipmapped for a photo; without m it is emptied */
  flat(m){const gl=this.gl;gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,this.td);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);if(m)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,m);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([0,128,128]));}
  up(i,m){const gl=this.gl;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,i===5?this.tn:this.tx[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,m);if(this.two&&i===0)gl.generateMipmap(gl.TEXTURE_2D);}
  setPhoto(p){[p.f,p.a,p.b,p.c].forEach((m,i)=>this.up(i,m));this.up(5,p.n);this.mk=null;this.flat(p.d);this.photo={lip:p.lip,ex:p.ex||1};this.dirty=true;}
  async clearPhoto(){this.photo=null;if(!this.ready)return;const gl=this.gl,z=new Uint8Array(3);for(let i=0;i<4;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,this.tx[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,z);if(this.two&&i===0)gl.generateMipmap(gl.TEXTURE_2D);}this.mk=null;this.flat();this.blankN();this.draw();
    const im=await loadImgs();if(!this.photo)im.forEach((m,i)=>this.up(i,m));this.dirty=true;}
  /* the marks are fetched only when the serum stage needs them */
  marks(){return this.mk||(this.mk=new Promise(ok=>{let n=0;const go=()=>{const i=new Image();i.onload=()=>{if(this.photo){this.mk=null;return ok(false);}const gl=this.gl;gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,this.td);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);if(this.two){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}this.dirty=true;ok(true);};i.onerror=()=>n++<4?setTimeout(go,500*n):ok(false);i.src=BASE+'img/mk-d.webp'+(n?'?r='+n:'');};go();}));}
  size(){const r=this.cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2)*(this.q||1),w=Math.max(2,Math.round(r.width*d)),h=Math.max(2,Math.round(r.height*d));
    if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h;}this.dirty=true;if(this.ready)this.draw();}
  set(k,v){this.s[k]=v;this.dirty=true;}
  mask(cv){this.mc=cv;this.md=true;this.dirty=true;}
  draw(){const gl=this.gl,u=this.u,s=this.s,v=this.view;gl.viewport(0,0,this.cv.width,this.cv.height);
    if(this.mc&&this.md){gl.activeTexture(gl.TEXTURE4);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,this.mc);this.md=false;}
    const ar=this.cv.width/this.cv.height*IH/IW,z=1/v.s*Math.min(1,ar),zy=1/v.s*Math.min(1,1/ar);const cx=Math.min(1-z/2,Math.max(z/2,v.cx)),cy=Math.min(1-zy/2,Math.max(zy/2,v.cy));this.vc=[cx,cy,z,zy];
    gl.uniform4f(u.uV,cx,cy,z,zy);gl.uniform3fv(u.uT,lin(s.skin));gl.uniform3fv(u.uBr,lin(s.brow));gl.uniform3fv(u.uKo,lin(s.kohl));gl.uniform3fv(u.uLi,lin(s.lip));{const P4=[s.p[0]||0,s.p[1]||0,s.p[2]||0,s.p[3]||0];gl.uniform4fv(u.uP,P4);}gl.uniform4fv(u.uPP,s.pp||[0,0,0,0]);[['uKl',s.kl||s.kohl],['uBrP',s.browP||s.brow],['uKoP',s.kohlP||s.kohl],['uKlP',s.klP||s.kohl],['uLiP',s.lipP||s.lip]].forEach(([n,v])=>gl.uniform3fv(u[n],lin(v)));{const g=s.glow||0,m=s.matte||0,q=s.pure||0;gl.uniform2f(u.uGl,s.glowA===undefined?g:s.glowA,g);gl.uniform2f(u.uMat,s.matteA===undefined?m:s.matteA,m);gl.uniform2f(u.uPure,s.pureA===undefined?q:s.pureA,q);}gl.uniform1f(u.uSO,s.so||0);
    gl.uniform1f(u.uCream,s.cream);gl.uniform1f(u.uMilk,s.milk);gl.uniform1f(u.uFoam,s.foam);gl.uniform1f(u.uWet,s.wet);gl.uniform1f(u.uBare,s.bare);
    gl.uniform1f(u.uTime,(performance.now()/1000)%1000);gl.uniform1f(u.uHasM,this.mc?1:0);gl.uniform1f(u.uPhoto,this.photo?1:0);gl.uniform1f(u.uClean,s.clean||0);gl.uniform1f(u.uEx,this.photo?this.photo.ex:1);gl.uniform1f(u.uOrig,s.orig||0);gl.uniform4fv(u.uCare,s.care||[0,0,0,0]);gl.uniform4fv(u.uCareA,s.careA||s.care||[0,0,0,0]);gl.uniform3fv(u.uNeedB,s.need||[0,0,0]);gl.uniform3fv(u.uNeedA,s.needA||s.need||[0,0,0]);gl.uniform1f(u.uWetA,s.wetA===undefined?s.wet:s.wetA);gl.uniform1f(u.uAll,s.all===undefined?1:s.all);gl.uniform1f(u.uSplit,s.split===undefined?-1:s.split);gl.uniform3fv(u.uK,s.land||[0,0,0,0,0,0,0,0,0,0,0,0]);gl.drawArrays(gl.TRIANGLES,0,3);}
  /* image px → css px inside the canvas */
  at(x,y){const r=this.cv.getBoundingClientRect(),v=this.vc||[.5,.5,1,1];return[((x/IW-v[0])/v[2]+.5)*r.width,((y/IH-v[1])/v[3]+.5)*r.height,r.width/IW/v[2]];}
  from(px,py){const r=this.cv.getBoundingClientRect(),v=this.vc||[.5,.5,1,1];return[((px/r.width-.5)*v[2]+v[0])*IW,((py/r.height-.5)*v[3]+v[1])*IH];}
}
window.BelloraFace=Face;
})();
