/* Bellora · stands page — scroll film of the official stand + drag-to-rotate views of every stand */
(function(){
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ss=t=>{t=cl(t);return t*t*(3-2*t);},io=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;},seg=(k,a,b)=>cl((k-a)/(b-a));
const pad=n=>String(n).padStart(2,'0'),load=(src,cb)=>{const i=new Image();i.decoding='async';i.onload=()=>cb&&cb(i);i.src=src;return i;},ok=i=>i&&i.complete&&i.naturalWidth;
/* nearest frame that has already arrived, so nothing ever flashes empty */
const near=(fr,i)=>{for(let d=0;d<fr.length;d++){if(ok(fr[i-d]))return fr[i-d];if(ok(fr[i+d]))return fr[i+d];}return null;};
/* load the middle and the ends first, then fill in between */
function frames(dir,n,cb){const fr=Array(n).fill(null),order=[];for(let st=n-1;st>=1;st=st>>1)for(let i=0;i<n;i+=st)if(!order.includes(i))order.push(i);let p=0;const next=()=>{if(p>=order.length)return;const i=order[p++];fr[i]=load(`img/st/${dir}-${pad(i)}.webp`,()=>{cb&&cb();next();});fr[i].onerror=next;};const s=order.indexOf((n-1)/2);if(s>0){order.splice(s,1);order.unshift((n-1)/2);}for(let q=0;q<4;q++)next();return fr;}
function drag(el,cb){let id=null,x=0;el.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;id=e.pointerId;x=e.clientX;el.setPointerCapture(id);el.classList.add('held');});el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;cb((e.clientX-x)/el.clientWidth);x=e.clientX;});const up=()=>{id=null;el.classList.remove('held');};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);}

/* ---- drag-to-rotate exhibit */
const FN={real:25};   /* the pink stand turns with the same pictures as the film */
function Spin(el,n,REDUCE){
  const cv=el.querySelector('canvas'),c=cv.getContext('2d'),sets={};let dir=el.dataset.f,prev=null,fade=1,pos=.5,target=.5,vis=false,touched=false,key='',t0=0;
  const size=()=>{const s=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight;if(w&&(cv.width!==Math.round(w*s)||cv.height!==Math.round(h*s))){cv.width=Math.round(w*s);cv.height=Math.round(h*s);}key='';};
  const need=()=>{if(!sets[dir])sets[dir]=frames(dir,FN[dir]||n);};
  drag(el,d=>{touched=true;target=cl(target+d*1.15);});
  el.tabIndex=0;el.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){touched=true;target=cl(target+d/(n-1));e.preventDefault();}});
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis){need();size();}},{rootMargin:'50% 0px'}).observe(el);
  addEventListener('resize',size);
  /* finish buttons next to the stand */
  const box=el.closest('.ex');box&&box.querySelectorAll('.fin button').forEach((b,_,all)=>b.addEventListener('click',()=>{if(b.dataset.f===dir)return;all.forEach(o=>o.setAttribute('aria-pressed',o===b));prev=dir;dir=b.dataset.f;fade=0;need();}));
  const put=(im,al)=>{const s=Math.min(cv.width/im.naturalWidth,cv.height/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s,x=(cv.width-w)/2,y=cv.height-h;c.globalAlpha=al;c.drawImage(im,x,y,w,h);c.globalAlpha=1;return[x,y,w,h];};
  return now=>{if(!vis||!sets[dir])return;if(!t0)t0=now;if(!touched&&!REDUCE)target=.5+.36*Math.sin((now-t0)/2600);pos+=(target-pos)*.14;const at=f=>near(f,Math.round(pos*(f.length-1))),im=at(sets[dir]);
    if(im&&fade<1)fade=REDUCE?1:Math.min(1,fade+.055);const old=prev&&fade<1?at(sets[prev]):null,k=(im?im.src:'')+fade;if((!im&&!old)||k===key||!cv.width)return;key=k;
    c.clearRect(0,0,cv.width,cv.height);c.imageSmoothingQuality='high';if(old)put(old,1);if(!im)return;put(im,old?ss(fade):1);if(fade>=1)prev=null;};
}

/* ---- the collection: 49 stands in six families, and ten mall booths. Sizes come from the 3D models. */
const DIM=/*DIM*/{l10:[132,51,160,64,24,80,136],l09:[134,50,160,96,19,80,101],l08:[132,50,160,48,25,80,101],l07:[132,50,160,371,29,80,132],l06:[170,52,160,276,28,85,127],p02:[114,50,160,69,7,80,96],p01:[67,49,160,744,23,91,143],a03:[108,46,156,210,30,82,113],a04:[64,74,196,87,32,82,121],a05:[93,40,200,234,88,80,140],a06:[62,63,190,64,73,80,136],a07:[116,53,184,114,41,80,95],a09:[110,46,197,165,62,82,152],a10:[106,43,202,234,34,84,122],b01:[113,47,199,531,50,80,144],b02:[108,48,204,261,50,80,117],b03:[64,65,208,96,43,80,136],b04:[66,67,206,151,43,80,135],b05:[104,47,207,348,68,80,145],b06:[100,45,203,150,29,82,94],b07:[92,45,210,117,54,82,119],b08:[108,49,196,108,28,80,96],b09:[112,65,204,327,50,80,143],b10:[122,48,208,213,35,83,122],c01:[119,54,184,213,61,80,144],c02:[101,48,209,32,57,82,117],c03:[73,75,197,80,49,81,115],c04:[104,49,208,64,55,82,116],c05:[82,49,210,54,50,93,142],c06:[126,53,193,128,55,80,143],c07:[107,47,213,117,35,82,119],c08:[73,75,208,80,49,81,128],c09:[90,48,207,69,70,82,125],c10:[70,71,203,80,45,80,115],d01:[124,51,198,228,33,80,117],d02:[106,48,209,160,25,82,117],d03:[92,49,201,261,54,80,117],d04:[125,50,188,267,49,81,148],d05:[98,49,206,114,28,82,94],d06:[120,53,192,100,20,80,99],d07:[82,83,206,96,33,80,99],d08:[120,49,202,213,46,80,117],d09:[96,54,201,156,26,80,116],d10:[113,54,208,232,62,80,116],e01:[400,400,312,756,72],e02:[400,400,343,444,84],e03:[320,240,322,564,30],e04:[500,500,277,640,140],e05:[500,500,429,282,39],e06:[470,580,246,1251,132],e07:[500,420,336,1732,134],e08:[495,498,326,564,71],e09:[500,500,338,843,115],e10:[640,500,243,639,346],l01:[114,73,160,138,50,80,101],l02:[114,71,160,64,60,80,136],l03:[96,99,160,32,24,80,101],l04:[114,51,160,32,27,80,119],l05:[114,54,160,48,24,80,107]}/*DIM*/,NF=17,NB=72;
const FAM={
  l:['حرف B','The Letter B','شعار بيلورا نفسه بعشر أفكار، وكلها بارتفاع الستاند الرسمي 160 سم وتحتها 80 سم تخزين. أول ثلاثة من الجهتين.'],
  p:['البيانو والصورة','Piano & Photo','الستاند الرسمي بأفكار جديدة: الأقلام مثل مفاتيح البيانو، وشاشة تصوّر العميلة. وعلى الجنب رف صغير فيه مناديل بالماء وبلسم مفتوح للتجربة.'],
  a:['مودرن','Modern','سبعة أشكال مختلفة، والعناية والأقلام كلها بمستوى اليد والعين.'],
  b:['مجسم مكياج','Giant Makeup','قلم بيلورا بحجم كبير ينشاف من بعيد، وعند اليد كل الأقلام والعناية.'],
  c:['مجسم عناية','Giant Skincare','السيروم والرغوة والبلسم بحجم كبير، ومن بعيد يعرفون إن بيلورا عندها عناية.'],
  d:['اثنين في واحد','Two in One','منتج عناية وقلم مكياج جنب بعض مثل الأصحاب، ويبان إن بيلورا الاثنين.'],
  e:['البوثات','Booths','عشر بوثات لنص المول. من رقم 6 إلى 10 مفتوحة من فوق وبدون أعمدة، وقطعها قليلة عشان يسهل تركيبها. ورقم 6 و10 فيها مسار يمر على كل المنتجات.']};
const SET={
a03:['شاشة النص','Center Screen','العناية على جهة والمكياج على الجهة الثانية، على نفس الارتفاع، والشاشة بينهم.',1],
a04:['مراية الشمس','Sun Mirror','مراية مضيئة، وتحتها الأقلام بنص دائرة، ثم العناية. تجرّب اللون وتشوفه في نفس المكان.'],
a05:['القوس','The Arch','مفتوح من الجهتين ومضيء من داخل: البلسم والرغوة، وفوقها السيرومات، وفوقها الأقلام.'],
a06:['المدوّر','Round Trays','العناية على صينيتين، والأقلام فوقها، وتاخذون المنتج من أي جهة.'],
a07:['التسريحة','The Vanity','ثلاث مرايات وشاشة، والأقلام في النص والعناية على الجهتين، مثل تسريحة البيت.',1],
a09:['حرف B','The Letter B','شعار بيلورا نفسه هو الستاند: السيرومات في القوس اللي فوق، والبلسم والرغوة والأقلام داخل الدائرة.'],
a10:['الشنطة','The Trunk','شنطة فاخرة مفتوحة: جهة للعناية والشاشة، وجهة للأقلام والمراية.',1],
l01:['مراية الحرف','The Mirror','من الجهتين: مراية مضيئة في الفتحة اللي فوق، والبلسم والرغوة في الدائرة، والأقلام والسيرومات على الجنبين.'],
l02:['نص مراية ونص أقلام','Half Mirror','من الجهتين: فوق نصها مراية ونصها أقلام، تجرّب اللون وتشوفه على طول. والدائرة للسيرومات، والبلسم والرغوة على الجنبين.'],
l03:['الشعار اللي يلف','Turning Emblem','من الجهتين على قاعدة مدوّرة: شعار بيلورا يلف داخل الفتحة اللي فوق، والعناية في الدائرة، والأقلام على الجنبين.'],
l04:['التاج','The Crown','الشعار طالع فوق الحرف ومكتوب تحته بيلورا. السيرومات والأقلام داخل الحرف، والبلسم والرغوة على الجهتين.'],
l05:['البلكونة','The Balcony','شاشة في الفتحة اللي فوق، والأقلام طالعة لقدام على صينية بنص دائرة، والعناية تحتها وعلى الجنبين.',1],
l06:['مراية الصورة','The Selfie Mirror','مراية كبيرة على شكل حرف B في النص، والأقلام على اليسار، والمكياج والعناية على اليمين. العميلة تتصور في المراية ويطلع الستاند كامل معاها.'],
l07:['بيانو الحرف','The Letter Piano','بيانو داخل الحرف: الكحل والحواجب في الفتحة اللي فوق، ومحددات الشفاه في الدائرة. وقدامه الأقلام الجاهزة بنفس الأرقام، والعناية على الجنبين.'],
l08:['المراية وتحتها الشاشة','Mirror Over Screen','مراية على مستوى الوجه داخل الحرف، وشاشة العروض تحته. الأقلام على جهة، والسيرومات على جهة، والبلسم والرغوة في الدائرة.',1],
l09:['الشاشة وجنبها المراية','Screen Beside Mirror','شاشة العروض داخل الحرف، وجنبه مراية طويلة وقدامها الأقلام. تختار اللون وتجرّبه وتشوفه في نفس المكان.',1],
l10:['خلفية المراية','Mirror Back','المراية ورا الحرف كله، وهي قطعتين منفصلة والفاصل مخفي ورا الحرف. لو انضربت وحدة تتغيّر لحالها.'],
p01:['البيانو','The Piano','الستاند الرسمي نفسه، وكل قلم له خانة ورقم مثل مفاتيح البيانو: الكحل والحواجب فوق، ومحددات الشفاه تحت. الخلفية لون واحد، فأي قلم جديد يدخل بدون تغيير. ومن ورا الخانات المربعة فيها الأقلام الجاهزة بنفس الرقم.'],
p02:['تصوّري مع بيلورا','Photo Moment','تكتب اسمها ورقمها وتضغط ابدئي، والكاميرا تعدّ لها. وبعد موافقتها توصلها الصورة على الواتساب بخلفية بيلورا، ومعها كود خصم للموقع.',1],
b01:['عمود القلم','Pencil Column','قلم شفاه بطول 192 سم وعليه مراية، وجنبه العناية وفوقها رفّين أقلام.'],
b02:['بوابة الأقلام','Pencil Gate','قلمين كبار مثل البوابة، وبينهم العناية والأقلام، والشاشة فوقهم.',1],
b03:['المقلمة','Pencil Cup','كوب كبير فيه خمسة أقلام، وعلى حافته كل الدرجات، وتحته العناية من كل جهة.'],
b04:['برج الكحل','Kohl Tower','قلم كحل في النص، والعناية والأقلام حوله على صواني مدوّرة.'],
b05:['خط الكحل','Kohl Line','القلم يرسم خط الكحل، ونفس الخط يلف حول رفوف الأقلام وينزل للعناية.',1],
b06:['العين','The Eye','حاجب كبير، وتحته عين هي المراية، وتحتها العناية والمكياج جنب بعض.'],
b07:['علبة الألوان','Color Box','الدرجات الـ16 كلها طالعة من فوق، وتحتها الشاشة والأقلام، ثم رف عناية بعرض الستاند.',1],
b08:['الشفاه','The Lips','شفاه حمراء محددة بالضوء، وتحتها الأقلام في النص والعناية على الجهتين.'],
b09:['جدار الأقلام','Pencil Wall','13 قلم كبير تسوي جدار مقوّس، وداخله المراية ورفّين أقلام، والعناية قدامها.'],
b10:['المروحة','The Fan','تسعة أقلام شفاه مفتوحة مثل المروحة، وتحتها رف كامل للعناية ورف للأقلام.'],
c01:['عمود فيتامين سي','Vitamin C Column','قارورة فيتامين سي بطول 162 سم، وجنبها العناية على رفّين والأقلام فوقها.'],
c02:['الرغوة والفقاعات','Foam Bubbles','الفرشاة تطلّع فقاعات فيها معلومات عن الرغوة، وتحتها رف عناية بعرض الستاند.',1],
c03:['البلسم المفتوح','Open Balm','القاعدة علبة البلسم والتخزين داخلها، والعناية مرصوصة على حافتها، وغطاها فوق كأنها توّها انفتحت.'],
c04:['منصة السيرومات','Serum Podium','السيرومات الثلاثة على منصة وفيتامين سي في النص، وتحتها خانتين للعناية وبينهم الشاشة.',1],
c05:['القطرة','The Drop','الستاند نفسه قطرة فيتامين سي، والعناية داخلها على رفّين والأقلام فوقها.'],
c06:['جناحين الهيالورونيك','Hyaluronic Wings','القارورة في النص، وعلى كل جهة جناح أزرق مضيء فيه العناية والأقلام.'],
c07:['الفرشاة تحكي','Talking Brush','فرشاة الرغوة بحجم كبير، وكل شعيرة طويلة توصل لمعلومة، وتحتها العناية والشاشة.',1],
c08:['برج البلسم','Balm Tower','ثلاث علب بلسم فوق بعض: العناية حول العلبة الكبيرة، والأقلام على اللي فوقها.'],
c09:['حديقة المانجو','Mango Garden','غطا البلسم وحوله مكوناته: المانجو والشيا واللوز والجزر، وتحته رفّين للعناية.'],
c10:['عمود الترطيب','Water Column','الهيالورونيك داخل عمود شفاف مليان فقاعات، والعناية تحته من كل جهة.'],
d01:['الحضن الذهبي','Golden Hug','فيتامين سي وقلم الكحل يضمّهم حزام ذهبي واحد. العناية جنب السيروم، والأقلام جنب القلم.'],
d02:['الرغوة والكحل','Foam & Kohl','الرغوة والكحل واقفين جنب بعض، وتحتهم خانة للعناية وخانة للمكياج وبينهم شاشة.',1],
d03:['البلسم والشفاه','Balm & Lips','غطا البلسم وقلم الشفاه داخل قوس مضيء، وتحتهم رف الأقلام ثم العناية.'],
d04:['الباكوتشيول والحواجب','Bakuchiol & Brow','السيروم بطول 144 سم وجنبه قلم الحواجب، والعناية على رفّين والأقلام تحتها.'],
d05:['نص ونص','Half & Half','نص أبيض للعناية، ونص وردي للمكياج، واسم بيلورا يجمعهم.',1],
d06:['القلب','The Heart','السيروم وقلم الشفاه قدام قلب مضيء، والعناية على جهة والأقلام على الجهة الثانية.'],
d07:['الطاولة المدوّرة','Round Table','الرغوة والقلم في النص، والأقلام والعناية حولهم من كل جهة.'],
d08:['بوابة المراية','Mirror Gate','السيروم من جهة والكحل من جهة، وبينهم العناية والأقلام والمراية والشاشة.',1],
d09:['صندوق الهدية','Gift Box','صندوق هدية مفتوح وغطاه فوق بشريطته، والسيروم والقلم وكل المنتجات داخله.'],
d10:['الجسر','The Bridge','برج للعناية وبرج للأقلام، واسم بيلورا جسر بينهم.'],
e01:['جزيرة القطرات','Drop Island','أربع كاونترات حول قارورة فيتامين سي، وقطرات السيروم معلّقة فوقها.'],
e02:['علبة البلسم','Balm Jar','الكاونتر علبة البلسم، وغطاها هو السقف، وينقرا من الدور الثاني.'],
e03:['عربة بيلورا','Bellora Cart','عربة هدايا أعمدتها أقلام بيلورا، وتشتغل من الجهتين.'],
e04:['بيت الأقلام','Pencil Pavilion','12 قلم بطول 258 سم تشيل السقف، وداخله بار تجربة بأربع مرايات، وفي الزوايا أربع كاونترات للعناية.'],
e05:['مسرح الرغوة','Foam Stage','شاشة مقوّسة كبيرة، وقدامها الرغوة وفقاعاتها طالعة فوقها. الجدار نفسه 2.76 متر.',1],
e06:['مسار B','The B Path','الكاونترات ترسم حرف B لما تشوفونها من فوق. العميلة تمشي داخله من رقم 1 إلى 4، وتمر على كل المنتجات لين توصل لجدار المكياج والمرايات.'],
e07:['الحجر الوردي','Rose Onyx','جدار حجر وردي مضيء، وقدامه كاونتر طويل وطاولتين تجربة بمرايات. واسم BELLORA ذهبي كبير على الأرض، ينقرا من الدور الثاني.'],
e08:['الصدفة','The Shell','ثلاث ألواح على شكل صدفة، ومعها لؤلؤة وسيروم الهيالورونيك وكاونترين. ومن فوق تنشاف الأرضية صدفة كبيرة وفيها حرف B ذهبي.'],
e09:['بوابة B','The B Gate','حرف B كبير برفوفه، ووراه قوس من الحجر الوردي، وكاونترين على الجنبين. وعلى الأرض حرف B ذهبي ينشاف من فوق.'],
e10:['الممشى','The Walk','طريق واحد مرسوم على الأرض يمر على كل المنتجات: إزالة المكياج، ثم تنظيف البشرة، ثم السيروم، ثم المكياج. ثلاث كاونترات مستقيمة وجدار واحد.']};
const IDS=Object.keys(SET),src=id=>`img/st/n/${id}.webp`,TW={l01:1,l02:1,l03:1,p01:1},cnt=id=>id[0]==='e'?NB:TW[id]?36:NF,mid=id=>id[0]==='e'?8:id==='p01'?2:TW[id]?4:12,no=id=>IDS.filter(i=>i[0]===id[0]).indexOf(id)+1;
/* pencils shown closed with their own cap, or some open to try and the rest closed */
const CAP={};'a03 a06 b02 b05 b08 b10 d01 d03 l04'.split(' ').forEach(i=>CAP[i]='الأقلام مقفلة بغطاها، مثل ما تنباع');'a04 a07 b01 b09 d08 l01 l02 l03 l08 l09 l10 p02'.split(' ').forEach(i=>CAP[i]='أقلام مفتوحة للتجربة، والباقي مقفل بغطاه');
'p01 l06 l07'.split(' ').forEach(i=>CAP[i]='أقلام البيانو مفتوحة للتجربة، والجاهزة في الخانات تحت نفس الرقم');
/* close looks shown next to the piano and the photo stand */
const NEAR=[['p01','piano','البيانو عن قرب','لكل قلم خانة ورقم'],['l07','stock','رقمها جاهز','تشوف الرقم وتاخذه بنفسها'],['p01','try','جرّبي وامسحي','مناديل بالماء وبلسم مفتوح']];
const m_=v=>(v/100).toLocaleString('en',{maximumFractionDigits:2});
const dims=id=>{const d=DIM[id];return!d?'':id[0]==='e'?`<bdi>${m_(d[0])} × ${m_(d[1])}</bdi> متر`:`ارتفاع ${d[2]} وعرض ${d[0]} سم`;};
/* all turning views of one stand arrive as one file, widest steps first, and show up while it is still loading */
const PACK=new Map();
function pack(id){
  if(PACK.has(id)){const k=PACK.get(id);PACK.delete(id);PACK.set(id,k);return k;}
  const k={fr:Array(cnt(id)).fill(null),url:[],on:null,ac:new AbortController(),dead:false};k.fr[mid(id)]=load(src(id),()=>k.on&&k.on());PACK.set(id,k);
  const add=(i,b)=>{if(k.fr[i]||k.dead)return;const u=URL.createObjectURL(new Blob([b],{type:'image/webp'}));k.url.push(u);k.fr[i]=load(u,()=>k.on&&k.on());};
  const go=async n=>{try{const q=await fetch(`img/st/n/${id}.bin`,{signal:k.ac.signal});if(!q.ok)throw 0;let B=new Uint8Array(+q.headers.get('content-length')||1<<20),len=0,h=null,at=0,j=0;
      const eat=()=>{const v=new DataView(B.buffer);if(!h){if(len<6)return;const c=v.getUint16(4,true);if(len<6+c*6)return;h=[];for(let i=0;i<c;i++)h.push([v.getUint16(6+i*6,true),v.getUint32(8+i*6,true)]);at=6+c*6;}while(j<h.length&&len>=at+h[j][1]){add(h[j][0],B.slice(at,at+h[j][1]));at+=h[j++][1];}};
      const put=c=>{if(len+c.length>B.length){const g=new Uint8Array(Math.max(B.length*2,len+c.length));g.set(B.subarray(0,len));B=g;}B.set(c,len);len+=c.length;eat();};
      if(q.body&&q.body.getReader){const rd=q.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;put(value);}}else put(new Uint8Array(await q.arrayBuffer()));
      if(!h||j<h.length)throw 0;}catch(e){if(!k.dead&&n<5)setTimeout(()=>go(n+1),500*2**n);}};go(0);
  if(PACK.size>5){const[o,d]=PACK.entries().next().value;PACK.delete(o);d.dead=true;d.ac.abort();d.url.forEach(u=>URL.revokeObjectURL(u));}
  return k;}
function Gallery(root,REDUCE){
  const $=q=>root.querySelector(q),grid=$('#sgrid'),tabs=$('#stabs'),lead=$('#slead'),scr=$('#sscr'),vw=document.getElementById('sview'),V=q=>vw.querySelector(q),cv=V('canvas'),c=cv.getContext('2d');
  let fam='l',only=false,cur=null,fr=[],top=null,pos=0,target=0,t0=0,touched=false,key='',raf=0,back=null,isTop=false;
  tabs.innerHTML=Object.entries(FAM).map(([k,f])=>`<button type="button" role="tab" data-k="${k}">${f[0]}<small>${IDS.filter(i=>i[0]===k).length}</small></button>`).join('');
  const now0=()=>performance.now();
  const shown=()=>IDS.filter(i=>i[0]===fam&&(!only||SET[i][3]));
  function list(){tabs.querySelectorAll('button').forEach(b=>{const on=b.dataset.k===fam;b.setAttribute('aria-selected',on);b.classList.toggle('on',on);});lead.textContent=FAM[fam][2];scr.setAttribute('aria-pressed',only);grid.className='sgrid'+(fam==='e'?' booths':'');
    grid.style.setProperty('--cols',[7,8].includes(shown().length)?4:5);
    grid.innerHTML=shown().map(id=>{const s=SET[id];return`<button type="button" class="sc" data-id="${id}"><span class="si"><img src="${src(id)}" alt="${s[0]}" loading="lazy" decoding="async" width="${id[0]==='e'?840:690}" height="${id[0]==='e'?672:920}">${s[3]?'<i class="sbg">فيه شاشة</i>':TW[id]?`<i class="sbg">${id==='p01'?'قدام وورا':'من الجهتين'}</i>`:''}${id[0]==='e'?`<span class="tvw"><img src="img/st/n/${id}-top.webp" alt="${s[0]} من فوق" loading="lazy" decoding="async"><i>من فوق</i></span>`:''}</span><span class="sn"><em>${pad(no(id))}</em><b>${s[0]}</b><small>${dims(id)}</small></span></button>`;}).join('')+(fam==='p'&&!only?NEAR.map(n=>`<button type="button" class="sc dt" data-id="${n[0]}"><span class="si"><img src="img/st/n/near-${n[1]}.webp" alt="${n[2]}" loading="lazy" decoding="async" width="690" height="920"></span><span class="sn"><b>${n[2]}</b><small>${n[3]}</small></span></button>`).join(''):'');}
  tabs.onclick=e=>{const b=e.target.closest('button');if(!b)return;fam=b.dataset.k;list();b.scrollIntoView({block:'nearest',inline:'center',behavior:REDUCE?'auto':'smooth'});};
  tabs.addEventListener('keydown',e=>{const d=e.key==='ArrowLeft'?1:e.key==='ArrowRight'?-1:0;if(!d)return;const k=Object.keys(FAM),n=k[(k.indexOf(fam)+d+k.length)%k.length];fam=n;list();tabs.querySelector(`[data-k=${n}]`).focus();});
  scr.onclick=()=>{only=!only;list();};
  /* moving the mouse over a card turns the stand */
  if(matchMedia('(hover:hover)').matches&&!REDUCE){let hv=null,set={};grid.addEventListener('pointermove',e=>{const b=e.target.closest('.sc');if(!b||e.pointerType!=='mouse'||b.classList.contains('dt'))return;const id=b.dataset.id,n=cnt(id),im=b.querySelector('img');if(hv!==b){if(hv){const o=hv.querySelector('img');o.src=src(hv.dataset.id);}hv=b;set=pack(id).fr;}
      const r=b.getBoundingClientRect(),k=cl((e.clientX-r.left)/r.width),i=id[0]==='e'||TW[id]?Math.round(k*(n/3-1))*3:Math.round((1-k)*(n-1)/2)*2;if(ok(set[i])&&im.src!==set[i].src)im.src=set[i].src;});grid.addEventListener('pointerout',e=>{const b=e.target.closest('.sc');if(b&&!b.classList.contains('dt')&&!b.contains(e.relatedTarget)){b.querySelector('img').src=src(b.dataset.id);hv=null;}});}
  grid.onclick=e=>{const b=e.target.closest('.sc');if(b)location.hash='#stand-'+b.dataset.id;};
  /* ---- the viewer */
  const size=()=>{const s=Math.min(devicePixelRatio||1,2);cv.width=Math.round(cv.clientWidth*s);cv.height=Math.round(cv.clientHeight*s);key='';place();};
  /* height ruler beside the stand: closed storage under, goods at hand and eye level. Same camera as the pictures */
  const RU=V('.vr'),up=z=>.5+((z/100-1.36)*1.04+.325)/2.42;let rd=null;
  const rul=d=>{rd=d[5]&&d[0]<=150?d:null;/* a wide stand fills the picture; its heights are written below */RU.hidden=!rd;if(rd){RU.querySelector('.r1').textContent=rd[5];RU.querySelector('.r2').textContent=rd[6];place();}};
  function place(){if(!rd)return;const w=cv.clientWidth,h=cv.clientHeight,k=Math.min(w/690,h/920),iw=690*k,ih=920*k,Y=z=>up(z)*ih,b0=cv.parentNode.clientHeight-cv.offsetTop-h,x0=cv.offsetLeft+(w-iw)/2;RU.style.cssText=`left:${Math.max(10,x0-(w>iw+90?(w<700?48:30):0))}px;height:${Y(rd[6])-Y(0)}px;bottom:${b0+Y(0)}px`;RU.classList.toggle('tight',Y(rd[6])-Y(rd[5])<54);RU.classList.toggle('snug',Y(rd[6])-Y(rd[5])<26);RU.style.setProperty('--lo',(Y(rd[5])-Y(0))/(Y(rd[6])-Y(0))*100+'%');}
  function show(id){if(!SET[id])return false;const s=SET[id],n=cnt(id),first=!cur;cur=id;fam=id[0];if(only&&!s[3])only=false;list();
    V('.vn').textContent=`${FAM[fam][0]} ${pad(no(id))}`;V('.ve').textContent=s[1];V('h2').textContent=s[0];V('.vp').textContent=s[2];const d=DIM[id]||[];
    V('.vd').innerHTML=(fam==='e'?[['المساحة',d[0]?`<bdi>${m_(d[0])} × ${m_(d[1])}</bdi> <small>متر</small>`:''],['الارتفاع',d[2]?`${m_(d[2])} <small>متر</small>`:'']]:[['الارتفاع',d[2]?`${d[2]} <small>سم</small>`:''],['العرض',d[0]?`${d[0]} <small>سم</small>`:''],['العمق',d[1]?`${d[1]} <small>سم</small>`:'']]).map(([a,b])=>b?`<div><b>${b}</b><span>${a}</span></div>`:'').join('');
    V('.vc').innerHTML=d[3]?`<li><b>${d[3]}</b> قلم معروض</li>${d[4]?`<li><b>${d[4]}</b> ${d[5]?'منتج عناية معروض':'علبة عناية معروضة'}</li>`:''}${CAP[id]?`<li class="vk">${CAP[id]}</li>`:''}${d[5]?`<li class="vk">المنتجات من <b>${d[5]}</b> إلى <b>${d[6]}</b> سم عن الأرض، وتحتها تخزين مقفّل</li>`:''}`:'';V('.vs').hidden=!s[3];rul(d);V('.vt').hidden=fam!=='e';top_(false);
    vw.classList.toggle('booth',fam==='e');top=null;const pk=pack(id);fr=pk.fr;pk.on=()=>{if(cur===id)key='';};if(fam==='e')top=load(`img/st/n/${id}-top.webp`,()=>{key='';});
    pos=target=fam==='e'?0:TW[id]?mid(id)/n:mid(id)/(n-1);touched=false;t0=now0();
    if(first){back=document.activeElement;vw.hidden=false;document.documentElement.classList.add('pso');requestAnimationFrame(()=>{vw.classList.add('on');size();});V('.vx').focus({preventScroll:true});cancelAnimationFrame(raf);(function loop(){if(!cur)return;draw(now0());raf=requestAnimationFrame(loop);})();}else size();vw.scrollTop=0;return true;}
  function hide(){if(!cur)return;const id=cur;cur=null;fr=[];vw.classList.remove('on');document.documentElement.classList.remove('pso');setTimeout(()=>{if(!cur)vw.hidden=true;},260);const b=grid.querySelector(`[data-id=${id}]`)||back;if(b)b.focus({preventScroll:true});}
  const step=d=>{const L=shown(),i=L.indexOf(cur);history.replaceState(null,'','#stand-'+L[(i+d+L.length)%L.length]);show(L[(i+d+L.length)%L.length]);};
  const top_=v=>{isTop=v;const b=V('.vt');b.setAttribute('aria-pressed',v);b.textContent=v?'رجوع للتدوير':'من فوق';key='';};
  drag(V('.vspin'),d=>{if(isTop)top_(false);touched=true;if(fam==='e'||TW[cur])target-=d*(cur==='p01'?.8:TW[cur]?1.5:.9);else target=cl(target-d*1.2);});
  function draw(t){const n=fr.length,B=fam==='e'||!!TW[cur];const N=B?n:n-1,m=mid(cur)/N;
    /* one look around on opening, then it rests on a sharp picture until she drags it */
    if(!touched){if(REDUCE)target=m;else if(B){const k=cl((t-t0-500)/8000);const q=k<.5?2*k*k:1-2*(1-k)*(1-k);target=TW[cur]?m-(cur==='p01'?1:2)*q:-q;}else{const k=cl((t-t0-400)/3600);target=m+(1-m)*Math.sin(k*Math.PI*2)*(k<.5?1:1.7)*(1-k*.25);target=cl(target);}}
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
const N=25,AR=880/1376,PT={l:.29185,r:.70815,t:.03046,h:.13242,p:.32502,c:.48362,b:.93679,pen:.22532,care:.40659,mono:.67055},HI={x0:.27,x1:.73,y0:.015,y1:.56};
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
    st.style.setProperty('--lit',lit);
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
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis){size();if(!fr){off=load('img/st/real-off.webp');fr=frames('real',N);const go=()=>{hi=hi||load('img/st/real-hi.webp');};setTimeout(go,900);}first=true;}},{rootMargin:'40% 0px'}).observe(sec);
  addEventListener('resize',size);
  $('.pick').onclick=()=>$('#pick').scrollIntoView({behavior:REDUCE?'auto':'smooth'});
  const G=Gallery(root,REDUCE);window.BelloraStands.open=id=>G.show(id);window.BelloraStands.close=()=>G.hide();
  const spins=[...root.querySelectorAll('.spin')].map(e=>Spin(e,17,REDUCE));
  (function loop(n){if(root.classList.contains('on')){if(vis)draw(n);spins.forEach(f=>f(n));}requestAnimationFrame(loop);})(performance.now());
};
})();
