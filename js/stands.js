/* Bellora · stands page — scroll film of the Color Wave stand + drag-to-rotate views of every other stand */
(function(){
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ss=t=>{t=cl(t);return t*t*(3-2*t);},io=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;},seg=(k,a,b)=>cl((k-a)/(b-a));
const pad=n=>String(n).padStart(2,'0'),load=(src,cb)=>{const i=new Image();i.decoding='async';i.onload=()=>cb&&cb(i);i.src=src;return i;},ok=i=>i&&i.complete&&i.naturalWidth;
/* nearest frame that has already arrived, so nothing ever flashes empty */
const near=(fr,i)=>{for(let d=0;d<fr.length;d++){if(ok(fr[i-d]))return fr[i-d];if(ok(fr[i+d]))return fr[i+d];}return null;};
/* load the middle and the ends first, then fill in between */
function frames(dir,n,cb){const fr=Array(n).fill(null),order=[];for(let st=n-1;st>=1;st=st>>1)for(let i=0;i<n;i+=st)if(!order.includes(i))order.push(i);let p=0;const next=()=>{if(p>=order.length)return;const i=order[p++];fr[i]=load(`img/st/${dir}-${pad(i)}.webp`,()=>{cb&&cb();next();});fr[i].onerror=next;};const s=order.indexOf((n-1)/2);if(s>0){order.splice(s,1);order.unshift((n-1)/2);}for(let q=0;q<4;q++)next();return fr;}
function drag(el,cb){let id=null,x=0;el.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;id=e.pointerId;x=e.clientX;el.setPointerCapture(id);el.classList.add('held');});el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;cb((e.clientX-x)/el.clientWidth);x=e.clientX;});const up=()=>{id=null;el.classList.remove('held');};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);}

/* ---- drag-to-rotate exhibit */
function Spin(el,n,REDUCE){
  const cv=el.querySelector('canvas'),c=cv.getContext('2d'),sets={};let dir=el.dataset.f,prev=null,fade=1,pos=.5,target=.5,vis=false,touched=false,key='',t0=0;
  const size=()=>{const s=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight;if(w&&(cv.width!==Math.round(w*s)||cv.height!==Math.round(h*s))){cv.width=Math.round(w*s);cv.height=Math.round(h*s);}key='';};
  const need=()=>{if(!sets[dir])sets[dir]=frames(dir,n);};
  drag(el,d=>{touched=true;target=cl(target+d*1.15);});
  el.tabIndex=0;el.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){touched=true;target=cl(target+d/(n-1));e.preventDefault();}});
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis){need();size();}},{rootMargin:'50% 0px'}).observe(el);
  addEventListener('resize',size);
  /* finish buttons next to the stand */
  const box=el.closest('.ex');box&&box.querySelectorAll('.fin button').forEach((b,_,all)=>b.addEventListener('click',()=>{if(b.dataset.f===dir)return;all.forEach(o=>o.setAttribute('aria-pressed',o===b));prev=dir;dir=b.dataset.f;fade=0;need();}));
  const put=(im,al)=>{const s=Math.min(cv.width/im.naturalWidth,cv.height/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s,x=(cv.width-w)/2,y=cv.height-h;c.globalAlpha=al;c.drawImage(im,x,y,w,h);c.globalAlpha=1;return[x,y,w,h];};
  return now=>{if(!vis||!sets[dir])return;if(!t0)t0=now;if(!touched&&!REDUCE)target=.5+.36*Math.sin((now-t0)/2600);pos+=(target-pos)*.14;const i=Math.round(pos*(n-1)),im=near(sets[dir],i);
    if(im&&fade<1)fade=REDUCE?1:Math.min(1,fade+.055);const old=prev&&fade<1?near(sets[prev],i):null,k=(im?im.src:'')+fade;if((!im&&!old)||k===key||!cv.width)return;key=k;
    c.clearRect(0,0,cv.width,cv.height);c.imageSmoothingQuality='high';if(old)put(old,1);if(!im)return;put(im,old?ss(fade):1);if(fade>=1)prev=null;};
}

/* ---- the collection: 40 stands in four families, and five mall booths. Sizes come from the 3D models. */
const DIM=/*DIM*/{a01:[47,49,160,162,20],a02:[47,49,160,148,20],a03:[50,48,172,132,20],a04:[52,71,180,64,20],a05:[81,35,186,372,25],a06:[60,61,180,151,24],a07:[93,43,170,100,22],a08:[94,41,172,144,14],a09:[102,43,176,144,9],a10:[96,36,169,468,15],b01:[93,41,193,428,13],b02:[92,39,186,214,22],b03:[62,63,200,96,12],b04:[62,63,204,217,12],b05:[94,39,184,312,22],b06:[90,41,190,278,22],b07:[74,39,195,100,19],b08:[90,39,180,278,22],b09:[102,56,176,330,16],b10:[137,45,182,164,20],c01:[99,47,162,220,30],c02:[88,43,213,261,24],c03:[74,73,182,80,14],c04:[96,45,194,46,30],c05:[63,45,161,27,26],c06:[106,49,169,72,36],c07:[120,41,194,100,16],c08:[69,69,190,144,14],c09:[103,41,181,96,51],c10:[66,67,186,80,13],d01:[80,47,192,192,19],d02:[91,43,203,128,19],d03:[80,43,176,228,22],d04:[105,41,168,220,24],d05:[84,47,195,228,24],d06:[99,43,178,174,22],d07:[76,77,195,96,15],d08:[100,43,174,192,19],d09:[68,51,184,138,18],d10:[99,45,184,126,9],e01:[400,400,312,756,72],e02:[400,400,343,444,84],e03:[320,240,322,564,30],e04:[500,500,277,640,0],e05:[500,500,429,282,39]}/*DIM*/,NF=17,NB=72;
const FAM={
  a:['مودرن','Modern','عشر أشكال مختلفة. كل قلم واقف في حفرة عميقة، ما يميل ولا يطيح، وينسحب بسهولة.'],
  b:['مجسم مكياج','Giant Makeup','قلم بيلورا بحجم كبير فوق الستاند، ومن بعيد يعرفون إنه مكياج.'],
  c:['مجسم عناية','Giant Skincare','السيروم والرغوة والبلسم بحجم كبير، ومن بعيد يعرفون إنها عناية.'],
  d:['اثنين في واحد','Two in One','منتج عناية وقلم مكياج جنب بعض مثل الأصحاب، ويبان إن بيلورا الاثنين.'],
  e:['البوثات','Booths','بوثات لنص المول، شكلها كامل من كل الجهات. اسحبوها ولفّوا حولها، وشوفوها من فوق.']};
const SET={
a01:['موجة الألوان','Color Wave','الأقلام على ثلاث موجات، وتحتها العناية بنفس رصّة المحل.'],
a02:['لولب الألوان','Color Spiral','برج يلف باليد، والأقلام واقفة حوله في شريط عميق يمسكها.'],
a03:['شاشة النص','Center Screen','شاشة بالعرض في النص، وتحتها الأقلام واقفة على ثلاث درجات.',1],
a04:['مراية الشمس','Sun Mirror','مراية مضيئة، وقدامها الأقلام بنص دائرة. تجرّب اللون وتشوفه في نفس المكان.'],
a05:['القوس','The Arch','مفتوح من الجهتين ومضيء من داخل، فيكبّر المكان وما يسكّره.'],
a06:['المدوّر','Round Trays','صواني مدوّرة على عمود مضيء، وتاخذون المنتج من أي جهة.'],
a07:['التسريحة','The Vanity','ثلاث مرايات وشاشة في النص، والأقلام على السطح مثل تسريحة البيت.',1],
a08:['الدرج','The Steps','كل درجة لقسم: البلسم، ثم الرغوة والسيروم، ثم العيون، ثم الشفاه.'],
a09:['حرف B','The Letter B','شعار بيلورا نفسه هو الستاند، والمنتجات داخل دائرته.'],
a10:['الشنطة','The Trunk','شنطة فاخرة مفتوحة: جهة للأقلام، وجهة للشاشة والعناية.',1],
b01:['عمود القلم','Pencil Column','قلم شفاه بطول 186 سم، وعليه مراية، وجنبه جدار مضيء.'],
b02:['بوابة الأقلام','Pencil Gate','قلمين كبار مثل البوابة، وبينهم الشاشة والأقلام.',1],
b03:['المقلمة','Pencil Cup','كوب كبير فيه خمسة أقلام، وعلى حافته كل الدرجات للتجربة.'],
b04:['برج الكحل','Kohl Tower','قلم كحل في النص، والصواني المدوّرة حوله من كل جهة.'],
b05:['خط الكحل','Kohl Line','القلم يرسم خط الكحل، ونفس الخط يلف حول الرفوف.',1],
b06:['العين','The Eye','حاجب كبير، وتحته عين هي المراية، وجنبها قلم الحواجب.'],
b07:['علبة الألوان','Color Box','علبة طالعة منها الدرجات الـ16 كلها، وتحتها الشاشة والأقلام.',1],
b08:['الشفاه','The Lips','شفاه حمراء محددة بالضوء، وجنبها قلم الدرجة 208.'],
b09:['جدار الأقلام','Pencil Wall','13 قلم كبير تسوي جدار مقوّس، والرفوف والمراية داخله.'],
b10:['المروحة','The Fan','تسعة أقلام شفاه مفتوحة مثل المروحة.'],
c01:['عمود فيتامين سي','Vitamin C Column','قارورة فيتامين سي بطول 142 سم، وجنبها جدار برتقالي مضيء.'],
c02:['الرغوة والفقاعات','Foam Bubbles','الفرشاة تطلّع فقاعات، وفي الفقاعات معلومات عن الرغوة.',1],
c03:['البلسم المفتوح','Open Balm','القاعدة علبة البلسم، وغطاها فوق كأنها توّها انفتحت.'],
c04:['منصة السيرومات','Serum Podium','السيرومات الثلاثة على منصة، وفيتامين سي في النص.',1],
c05:['القطرة','The Drop','الستاند نفسه قطرة فيتامين سي، والمنتجات داخلها.'],
c06:['جناحين الهيالورونيك','Hyaluronic Wings','القارورة في النص، ولها جناحين مضيئة بالأزرق.'],
c07:['الفرشاة تحكي','Talking Brush','فرشاة الرغوة بحجم كبير، وكل شعيرة طويلة توصل لمعلومة.',1],
c08:['برج البلسم','Balm Tower','ثلاث علب بلسم فوق بعض، وبين كل علبتين رف مضيء.'],
c09:['حديقة المانجو','Mango Garden','غطا البلسم وحوله مكوناته: المانجو والشيا واللوز والجزر.'],
c10:['عمود الترطيب','Water Column','الهيالورونيك داخل عمود شفاف مليان فقاعات.'],
d01:['الحضن الذهبي','Golden Hug','فيتامين سي وقلم الكحل، وحزام ذهبي واحد يضمّهم.'],
d02:['الرغوة والكحل','Foam & Kohl','واقفين جنب بعض، والفقاعات طالعة من فوقهم.',1],
d03:['البلسم والشفاه','Balm & Lips','غطا البلسم وقلم الشفاه داخل قوس مضيء.'],
d04:['الباكوتشيول والحواجب','Bakuchiol & Brow','السيروم وقلم الحواجب، وجنبهم جدار بنفسجي مضيء.'],
d05:['نص ونص','Half & Half','نص أبيض للعناية، ونص وردي للمكياج، واسم بيلورا يجمعهم.',1],
d06:['القلب','The Heart','السيروم وقلم الشفاه قدام قلب مضيء.'],
d07:['الطاولة المدوّرة','Round Table','الرغوة والقلم في النص، والمنتجات حولهم من كل جهة.'],
d08:['بوابة المراية','Mirror Gate','السيروم من جهة، والكحل من جهة، وبينهم مراية.',1],
d09:['صندوق الهدية','Gift Box','صندوق هدية بشريطته، وفوقه السيروم والقلم والبلسم.'],
d10:['الجسر','The Bridge','برج للعناية وبرج للأقلام، واسم بيلورا جسر بينهم.'],
e01:['جزيرة القطرات','Drop Island','أربع كاونترات حول قارورة فيتامين سي، وقطرات السيروم معلّقة فوقها.'],
e02:['علبة البلسم','Balm Jar','الكاونتر علبة البلسم، وغطاها هو السقف، وينقرا من الدور الثاني.'],
e03:['عربة بيلورا','Bellora Cart','عربة هدايا أعمدتها أقلام بيلورا، وتشتغل من الجهتين.'],
e04:['بيت الأقلام','Pencil Pavilion','12 قلم بطول 258 سم تشيل السقف، وداخله بار تجربة بأربع مرايات.'],
e05:['مسرح الرغوة','Foam Stage','شاشة مقوّسة كبيرة، وقدامها الرغوة وفقاعاتها طالعة فوقها. الجدار نفسه 2.76 متر.',1]};
const IDS=Object.keys(SET),src=(id,i)=>`img/st/n/${id}-${pad(i)}.webp`,cnt=id=>id[0]==='e'?NB:NF,mid=id=>id[0]==='e'?8:12,no=id=>+id.slice(1);
const m_=v=>(v/100).toLocaleString('en',{maximumFractionDigits:2});
const dims=id=>{const d=DIM[id];return!d?'':id[0]==='e'?`<bdi>${m_(d[0])} × ${m_(d[1])}</bdi> متر`:`ارتفاع ${d[2]} وعرض ${d[0]} سم`;};
function Gallery(root,REDUCE){
  const $=q=>root.querySelector(q),grid=$('#sgrid'),tabs=$('#stabs'),lead=$('#slead'),scr=$('#sscr'),vw=document.getElementById('sview'),V=q=>vw.querySelector(q),cv=V('canvas'),c=cv.getContext('2d');
  let fam='a',only=false,cur=null,fr=[],top=null,pos=0,target=0,t0=0,touched=false,key='',raf=0,back=null,isTop=false;
  tabs.innerHTML=Object.entries(FAM).map(([k,f])=>`<button type="button" role="tab" data-k="${k}">${f[0]}<small>${IDS.filter(i=>i[0]===k).length}</small></button>`).join('');
  const now0=()=>performance.now();
  const shown=()=>IDS.filter(i=>i[0]===fam&&(!only||SET[i][3]));
  function list(){tabs.querySelectorAll('button').forEach(b=>{const on=b.dataset.k===fam;b.setAttribute('aria-selected',on);b.classList.toggle('on',on);});lead.textContent=FAM[fam][2];scr.setAttribute('aria-pressed',only);grid.className='sgrid'+(fam==='e'?' booths':'');
    grid.innerHTML=shown().map(id=>{const s=SET[id];return`<button type="button" class="sc" data-id="${id}"><span class="si"><img src="${src(id,mid(id))}" alt="${s[0]}" loading="lazy" decoding="async" width="${id[0]==='e'?840:690}" height="${id[0]==='e'?672:920}">${s[3]?'<i class="sbg">فيه شاشة</i>':''}</span><span class="sn"><em>${pad(no(id))}</em><b>${s[0]}</b><small>${dims(id)}</small></span></button>`;}).join('');}
  tabs.onclick=e=>{const b=e.target.closest('button');if(!b)return;fam=b.dataset.k;list();b.scrollIntoView({block:'nearest',inline:'center',behavior:REDUCE?'auto':'smooth'});};
  tabs.addEventListener('keydown',e=>{const d=e.key==='ArrowLeft'?1:e.key==='ArrowRight'?-1:0;if(!d)return;const k=Object.keys(FAM),n=k[(k.indexOf(fam)+d+k.length)%k.length];fam=n;list();tabs.querySelector(`[data-k=${n}]`).focus();});
  scr.onclick=()=>{only=!only;list();};
  /* moving the mouse over a card turns the stand */
  if(matchMedia('(hover:hover)').matches&&!REDUCE){let hv=null,set={};grid.addEventListener('pointermove',e=>{const b=e.target.closest('.sc');if(!b||e.pointerType!=='mouse')return;const id=b.dataset.id,n=cnt(id),im=b.querySelector('img');if(hv!==b){hv=b;set={};for(let i=0;i<n;i+=id[0]==='e'?3:2)load(src(id,i),x=>{set[i]=x.src;});}
      const r=b.getBoundingClientRect(),k=cl((e.clientX-r.left)/r.width),i=id[0]==='e'?Math.round(k*(n/3-1))*3:Math.round((1-k)*(n-1)/2)*2;if(set[i]&&im.src!==set[i])im.src=set[i];});grid.addEventListener('pointerout',e=>{const b=e.target.closest('.sc');if(b&&!b.contains(e.relatedTarget)){b.querySelector('img').src=src(b.dataset.id,mid(b.dataset.id));hv=null;}});}
  grid.onclick=e=>{const b=e.target.closest('.sc');if(b)location.hash='#stand-'+b.dataset.id;};
  /* ---- the viewer */
  const size=()=>{const s=Math.min(devicePixelRatio||1,2);cv.width=Math.round(cv.clientWidth*s);cv.height=Math.round(cv.clientHeight*s);key='';};
  function show(id){if(!SET[id])return false;const s=SET[id],n=cnt(id),first=!cur;cur=id;fam=id[0];if(only&&!s[3])only=false;list();
    V('.vn').textContent=`${FAM[fam][0]} ${pad(no(id))}`;V('.ve').textContent=s[1];V('h2').textContent=s[0];V('.vp').textContent=s[2];const d=DIM[id]||[];
    V('.vd').innerHTML=(fam==='e'?[['المساحة',d[0]?`<bdi>${m_(d[0])} × ${m_(d[1])}</bdi> <small>متر</small>`:''],['الارتفاع',d[2]?`${m_(d[2])} <small>متر</small>`:'']]:[['الارتفاع',d[2]?`${d[2]} <small>سم</small>`:''],['العرض',d[0]?`${d[0]} <small>سم</small>`:''],['العمق',d[1]?`${d[1]} <small>سم</small>`:'']]).map(([a,b])=>b?`<div><b>${b}</b><span>${a}</span></div>`:'').join('');
    V('.vc').innerHTML=d[3]?`<li><b>${d[3]}</b> قلم معروض</li>${d[4]?`<li><b>${d[4]}</b> علبة عناية معروضة</li>`:''}`:'';V('.vs').hidden=!s[3];V('.vt').hidden=fam!=='e';top_(false);
    vw.classList.toggle('booth',fam==='e');fr=Array(n).fill(null);top=null;const my=id,ord=[mid(id)];for(const g of fam==='e'?[12,6,3,1]:[4,2,1])for(let i=0;i<n;i+=g)if(!ord.includes(i))ord.push(i);let p=0;const next=()=>{if(cur!==my||p>=ord.length)return;const i=ord[p++];fr[i]=load(src(id,i),()=>{key='';next();});fr[i].onerror=next;};for(let q=0;q<6;q++)next();if(fam==='e')top=load(`img/st/n/${id}-top.webp`,()=>{key='';});
    pos=target=fam==='e'?0:mid(id)/(n-1);touched=false;t0=now0();
    if(first){back=document.activeElement;vw.hidden=false;document.documentElement.classList.add('pso');requestAnimationFrame(()=>{vw.classList.add('on');size();});V('.vx').focus({preventScroll:true});cancelAnimationFrame(raf);(function loop(){if(!cur)return;draw(now0());raf=requestAnimationFrame(loop);})();}else size();vw.scrollTop=0;return true;}
  function hide(){if(!cur)return;const id=cur;cur=null;fr=[];vw.classList.remove('on');document.documentElement.classList.remove('pso');setTimeout(()=>{if(!cur)vw.hidden=true;},260);const b=grid.querySelector(`[data-id=${id}]`)||back;if(b)b.focus({preventScroll:true});}
  const step=d=>{const L=shown(),i=L.indexOf(cur);history.replaceState(null,'','#stand-'+L[(i+d+L.length)%L.length]);show(L[(i+d+L.length)%L.length]);};
  const top_=v=>{isTop=v;const b=V('.vt');b.setAttribute('aria-pressed',v);b.textContent=v?'رجوع للتدوير':'من فوق';key='';};
  drag(V('.vspin'),d=>{if(isTop)top_(false);touched=true;if(fam==='e')target-=d*.9;else target=cl(target-d*1.2);});
  function draw(t){const n=fr.length,B=fam==='e';const N=B?n:n-1,m=mid(cur)/N;
    /* one look around on opening, then it rests on a sharp picture until she drags it */
    if(!touched){if(REDUCE)target=m;else if(B){const k=cl((t-t0-500)/8000);target=-(k<.5?2*k*k:1-2*(1-k)*(1-k));}else{const k=cl((t-t0-400)/3600);target=m+(1-m)*Math.sin(k*Math.PI*2)*(k<.5?1:1.7)*(1-k*.25);target=cl(target);}}
    else if(!V('.vspin').classList.contains('held'))target=Math.round(target*N)/N;
    pos+=(target-pos)*.16;if(Math.abs(target-pos)<4e-4)pos=target;let f=B?((pos%1)+1)%1*n:pos*(n-1);if(touched&&Math.abs(target-pos)*N<.12)f=Math.round(f);let i=Math.floor(f),k=f-i,a,b;if(B){i%=n;a=fr[i];b=fr[(i+1)%n];}else{a=fr[Math.min(n-1,i)];b=fr[Math.min(n-1,i+1)];}
    const q=ss((k-.5)/.2+.5);let A=q<1?a:b,C=q>0&&q<1?b:null,al=q;if(isTop&&ok(top)){A=top;C=null;}if(!ok(A)){A=near(fr,Math.round(f)%n);C=null;}if(C&&!ok(C))C=null;const s=A?A.src+(C?C.src+al.toFixed(2):''):'';if(!A||s===key||!cv.width)return;key=s;
    c.clearRect(0,0,cv.width,cv.height);c.imageSmoothingQuality='high';const z=Math.min(cv.width/A.naturalWidth,cv.height/A.naturalHeight),w=A.naturalWidth*z,h=A.naturalHeight*z,x=(cv.width-w)/2,y=cv.height-h;c.drawImage(A,x,y,w,h);if(C){c.globalAlpha=al;c.drawImage(C,x,y,w,h);c.globalAlpha=1;}}
  const close=()=>{if(location.hash.startsWith('#stand-'))history.replaceState(null,'','#stands');hide();};
  vw.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target===vw||b&&b.classList.contains('vx'))close();else if(b&&b.dataset.d)step(+b.dataset.d);else if(b&&b.classList.contains('vt')){top_(!isTop);}else if(e.target.closest('a')){hide();}});
  vw.addEventListener('keydown',e=>{if(e.key==='Escape')close();else if(e.key==='ArrowLeft')step(1);else if(e.key==='ArrowRight')step(-1);else if(e.key==='Tab'){const f=[...vw.querySelectorAll('button,a')].filter(x=>x.offsetParent),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}});
  addEventListener('resize',()=>{if(cur)size();});list();
  return{show,hide,fam(k){fam=k;list();}};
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
  const G=Gallery(root,REDUCE);window.BelloraStands.open=id=>G.show(id);window.BelloraStands.close=()=>G.hide();
  const spins=[...root.querySelectorAll('.spin')].map(e=>Spin(e,17,REDUCE));
  (function loop(n){if(root.classList.contains('on')){if(vis)draw(n);spins.forEach(f=>f(n));}requestAnimationFrame(loop);})(performance.now());
};
})();
