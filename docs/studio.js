const $=id=>document.getElementById(id)
function park(){
 const ctx=$('park').getContext('2d')
 let seed=76
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function box(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.floor(x),Math.floor(y),w,h)}
 function disc(x,y,r,col){for(let j=-r;j<=r;j++){let dx=Math.round(Math.sqrt(r*r-j*j));box(x-dx,y+j,dx*2+1,1,col)}}
 for(let i=0;i<24;i++)box(0,i*6,320,6,'hsl('+(208+i*6.6)+' 92% '+(80+i*.6)+'%)')
 disc(238,65,30,'#ffdbb1');disc(238,65,26,'#fff2bd')
 for(let [x,y,k] of [[9,34,15],[80,59,8],[182,40,6],[294,52,14],[25,85,7],[190,83,10]]){
 for(let i=-3;i<=3;i++)disc(x+i*k*.81,y,k-Math.abs(i)*Math.floor(k/4),'#fff4e5')
 box(x-4*k,y,8*k,k+1,'#ffe1dc');box(x-5*k,y+k,10*k,2,'#fff2df');box(x+k,y+k+5,3*k,1,'#fff4de')}
 for(let [x,y] of [[126,38],[139,32],[151,41]])for(let j=-3;j<=3;j++)box(x+j,y-Math.floor(Math.abs(j)/2),1,1,'#795292')
 for(let i=0;i<320;i++){box(i,104+10*Math.sin(i/30)+5*Math.cos(i/15),1,50,'#b39bdb');box(i,118+11*Math.sin(i/39+4),1,44,'#8d83c4')}
 for(let i=0;i<70;i++){let x=rand()*320,y=132+rand()*8;disc(x,y,10,'#597e90');disc(x,y-5,8,'#74ada0')}
 box(0,139,320,53,'#a7d88b')
 for(let i=0;i<380;i++)box(rand()*320,140+rand()*52,1+Math.floor(rand()*7),1,rand()>.5?'#81c786':'#d6ea98')
 for(let x=0;x<320;x+=16){box(x,124,5,24,'#ba817e');box(x,122,4,23,'#ffdaaf');box(x,121,3,2,'#fff0cb')}
 box(0,130,320,5,'#cb9087');box(0,129,320,3,'#ffe0b1')
 for(let x of [10,309]){
 box(x-6,39,12,111,'#714163');box(x-4,62,4,85,'#975471')
 for(let j=0;j<32;j++){let X=x+(rand()-.5)*72,Y=rand()*78;disc(X,Y,19,'#bf6182');disc(X,Y-6,17,'#f58ba1');disc(X,Y-12,15,'#ffb1b1');disc(X-3,Y-16,7,'#ffcebc')}
 for(let j=0;j<22;j++){let X=x+(rand()-.5)*70,Y=145+rand()*5;disc(X,Y,10,'#347972');disc(X,Y-5,8,'#58a480');disc(X,Y-9,6,'#88c880')}
 }
 box(0,160,320,18,'#f8d49f');box(0,162,320,13,'#ffe6b4')
 for(let i=0;i<100;i++)box(rand()*320,161+rand()*16,2+Math.floor(rand()*6),1,'#f5cb9b')
 for(let i=0;i<72;i++){let x=rand()*320,y=rand()>.45?150+rand()*9:184+rand()*8;box(x,y,1,6,'#538d63');box(x-2,y+2,2,1,'#538d63');disc(x,y,2,['#fff8eb','#ff8a90','#fff8eb'][i%3]);box(x,y,1,1,'#eaa23d')}
}
park()
let p={...defaults,hero:true,size:220,ratio:1,extra:[],portraits:[]},life=new Life(p),paused=false,prev=0,u=null,uy=null,env,model
const scene=document.querySelector('.scene'),ctx=$('animal').getContext('2d')
function refresh(){
 $('title').textContent=p.name==='Peynir'?'Peynir’in dünyası':(p.name||'Dostum')
 for(let k of ['name','size','ratio','kind','pattern','coat','bib','eye'])$(k).value=p[k]
 $('custom').hidden=p.hero
 $('look').textContent=p.hero?'Peynir için fotoğraflardan özel çizimler hazırlandı.':'Arka plan ve açı tahmini etkileyebilir. Gerekirse oranları düzelt.'
 $('bridge').textContent=p.kind==='dog'?'Top oyna':'Köprü kur'
 $('extra').replaceChildren(...life.pool().map(a=>new Option(labels[a],a)))
 $('chain').textContent=p.extra.map(a=>labels[a]).join(' • ')
 $('palette').replaceChildren(...[p.coat,p.bib,p.eye].map(c=>{let i=document.createElement('i');i.style.background=c;return i}))
}
function loop(ms){
 requestAnimationFrame(loop)
 if(ms-prev<14)return
 let dt=Math.min(.09,(ms-prev)/1000);prev=ms
 let w=scene.clientWidth,h=scene.clientHeight,size=w*p.size/665
 env={w,h:h*.87,size,pointer:u??w*.53,pointerY:uy??h,edges:[{l:w*.07,r:w*.46,y:h*.31,id:'a'},{l:w*.55,r:w*.93,y:h*.23,id:'b'}]}
 if(!paused)life.update(dt,env)
 life.paint(ctx,480)
 Object.assign($('pet').style,{left:life.x+'px',top:(env.h-life.y-size*.78)+'px',width:size+'px'})
 const label=life.follow?'İmleci izliyor':life.state==='sleep'?'Uyuyor · Tıkla':life.snoozing?'Yatağına gidiyor':labels[life.state]
 if($('activity').textContent!==label)$('activity').textContent=label
 $('sleep').textContent=life.snoozing?'Uyandır':'Uyut'
}
function toggle(v){paused=v;$('pause').textContent=v?'▶':'Ⅱ';$('pause').setAttribute('aria-label',v?'Oynat':'Duraklat')}
$('pause').onclick=()=>toggle(!paused)
$('call').onclick=()=>{toggle(false);life.call(env)}
function point(e){
 const r=scene.getBoundingClientRect()
 u=e.clientX-r.left;uy=r.height*.87-(e.clientY-r.top)
 if(env){env.pointer=u;env.pointerY=uy}
}
scene.onpointermove=point
scene.onpointerleave=()=>{uy=Infinity}
scene.onclick=e=>{point(e);$('call').click()}
$('sleep').onclick=()=>{toggle(false);if(life.snoozing)life.call(env);else life.nap(env)}
$('pet').onclick=e=>{e.stopPropagation();toggle(false);life.call(env);let h=$('heart');h.style.left=life.x+'px';h.style.top=Math.max(18,env.h-life.y-env.size*.64)+'px';h.animate([{opacity:1},{opacity:0,transform:'translateY(-45px)'}],900)}
$('bridge').onclick=()=>{toggle(false);life.action(life.dog?'play':'bridge',env)}
$('add').onclick=()=>{if(p.extra.length<16)p.extra.push($('extra').value);refresh()}
$('clear').onclick=()=>{p.extra=[];refresh()}
$('name').oninput=e=>{p.name=e.target.value;$('title').textContent=p.name||'Dostum'}
for(let k of ['size','ratio','kind','pattern','coat','bib','eye'])$(k).oninput=e=>{
 p[k]=['size','ratio'].includes(k)?+e.target.value:e.target.value
 if(k==='kind'){p.hero=false;p.extra=[];life=new Life(p)}
 refresh()
}
$('reset').onclick=()=>location.reload()
let base=null,processing=false,lastCmd='',lastFile=''
async function loadPackage(){
 try{
  const r=await fetch('base.json',{cache:'no-cache'})
  if(!r.ok)throw Error()
  let b=await r.json()
  if(!Array.isArray(b.files)||!b.files.length||!['local','notarized'].includes(b.mode))throw Error()
  base=b
  $('mode').textContent=base.mode==='local'?'Mac · Apple çip · macOS 13+ · Deneme sürümü. Kurulumda Terminal’e bir komut yapıştırman gerekir.':'Apple çipli Mac · macOS 13+ · Tek ZIP dosyası'
  $('create').textContent='Masaüstüme getir'
 }catch{
  $('mode').textContent='Mac paketi yüklenemedi. İnternet bağlantını kontrol et.'
  $('create').textContent='Tekrar dene'
 }finally{$('create').disabled=processing}
}
function explain(download){
 const signed=base?.mode==='notarized'
 $('heading').textContent=download?'Paketi açalım':'Nasıl çalışır?'
 $('lead').textContent=download?lastFile+' için indirme başlatıldı. Safari ZIP’i otomatik açmış olabilir.':'Peynir hazır. İstersen kendi dostunun altı fotoğrafını tek seferde seçip önizlemeyi düzenle.'
 const steps=download?(signed?['İndirilenler’de ZIP’i aç.','Klasördeki Mirmir uygulamasına çift tıkla. İlk açılışta ayarlarının yüklenmesi için klasördeki dosyaları birlikte tut.']:['ZIP’i İndirilenler’de aç. Eski Mırmır çalışıyorsa önce pati menüsünden kapat. Klasördeki dosyalara dokunmana gerek yok.','Aşağıdaki komutu kopyala. ⌘ + Boşluk ile Terminal’i aç, yapıştır ve Enter’a bas.']):['Boyutu ayarla. Dostun hareketlerini kendisi seçer.','“Masaüstüme getir” ile sana özel tek bir Mac paketi indir.',signed?'ZIP’i açıp Mirmir’e çift tıkla.':'Mac’inde derlemek için indirme sonrası gösterilen tek komutu kullan.']
 $('steps').replaceChildren(...steps.map(s=>{let e=document.createElement('li');e.textContent=s;return e}))
 $('terminal').hidden=signed||!download
 $('command').textContent=lastCmd
 $('copy').textContent='Komutu kopyala'
 $('footer').textContent=signed?'Üst menüdeki patiyle dostunu çağırabilir veya uygulamayı kapatabilirsin.':'Bu sürüm Apple noter onaylı değil. Komut, paketteki kodu Mac’inde derler. Apple araçları istenirse kurduktan sonra aynı komutu tekrarla.'
 $('afterStar').hidden=!download; $('modal').showModal()
}
$('help').onclick=()=>explain(false)
$('close').onclick=()=>$('modal').close()
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(lastCmd);$('copy').textContent='Kopyalandı ✓'}catch{$('copy').textContent='Komutu seçip kopyala'}}
$('create').onclick=()=>{
 if(!base){$('create').disabled=true;loadPackage();return}
 if(processing)return
 try{
 const slug=(p.name||'Dostum').replaceAll('ı','i').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,22)||'Dostum'
 const folder='Mirmir-'+slug+'-Mac-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8,'0')
 const {file,cmd}=buildPet(p,base,folder)
 const a=document.createElement('a')
 lastCmd=cmd;lastFile=folder+'.zip'
 const url=URL.createObjectURL(file)
 a.href=url;a.download=lastFile;document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),60000)
 explain(true)
 }catch{$('status').textContent='Paket hazırlanamadı. Daha küçük fotoğraflarla tekrar dene.'}
}
loadPackage()
const median=xs=>xs.sort((a,b)=>a-b)[Math.floor(xs.length/2)]
function measure(c,mask){
 const w=c.width,h=c.height,ctx=c.getContext('2d'),im=ctx.getImageData(0,0,w,h),d=im.data
 let rows=[],l=w,r=0,b=0,t=h
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let i=(y*w+x)*4,ok=mask?mask.data[Math.floor(y*mask.height/h)*mask.width+Math.floor(x*mask.width/w)]>100:Math.abs(x/w-.5)<.27&&Math.abs(y/h-.5)<.27
  if(!ok){d[i+3]=0;continue}
  l=Math.min(l,x);r=Math.max(r,x);b=Math.max(b,y);t=Math.min(t,y)
  if(i%16===0)rows.push([d[i],d[i+1],d[i+2]])
 }
 if(rows.length<30)return null
 ctx.putImageData(im,0,0)
 let cut=document.createElement('canvas');cut.width=r-l+1;cut.height=b-t+1
 cut.getContext('2d').drawImage(c,-l,-t)
 rows.sort((a,b)=>a[0]+a[1]*2+a[2]-b[0]-b[1]*2-b[2])
 return {dark:rows[Math.floor(.18*rows.length)],light:rows[Math.floor(.83*rows.length)],ratio:cut.width/cut.height,photo:mask?cut.toDataURL():null}
}
async function analyse(files){
 const status=$('status')
 if(files.length!==6||files.some(f=>!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>20*1024*1024)){status.textContent='Birlikte 6 JPG, PNG veya WebP seç. Her biri en fazla 20 MB olabilir.';return}
 processing=true;for(let k of ['create','photos'])$(k).disabled=true
 try{
 $('thumbs').replaceChildren()
 const inputs=[]
 for(let f of files){
  let im=await createImageBitmap(f),s=420/Math.max(im.width,im.height),c=document.createElement('canvas')
  c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.close()
  let thumb=new Image();thumb.src=c.toDataURL('image/jpeg',.88);$('thumbs').append(thumb);inputs.push([c,thumb.src])
 }
 status.textContent='Tür ve siluet modeli yükleniyor. İlk kullanım biraz sürebilir.'
 try{
  if(!model){
   let lib=await import('https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2')
   lib.env.allowLocalModels=false;lib.env.backends.onnx.wasm.numThreads=1
   model=await lib.pipeline('image-segmentation','Xenova/detr-resnet-50-panoptic')
  }
 }catch{model=null}
 let hits=[],fallback=[]
 for(let [i,[c,url]] of inputs.entries()){
  status.textContent='Fotoğraf inceleniyor · '+(i+1)+' / 6'
  let m
  try{if(model)m=(await model(url,{threshold:.65})).filter(z=>['cat','dog'].includes(z.label)&&z.mask).sort((a,b)=>b.score-a.score)[0]}catch{}
  const sample=measure(c,m?.mask)
  if(sample){if(m)hits.push({...sample,kind:m.label});else fallback.push(sample)}
 }
 let cat=hits.filter(x=>x.kind==='cat').length,dog=hits.length-cat
 let confident=Math.max(cat,dog)>=3&&Math.abs(cat-dog)>=2
 let kind=confident?(dog>cat?'dog':'cat'):p.kind
 let rows=hits.filter(x=>x.kind===kind)
 if(!rows.length)rows=fallback
 if(!rows.length)throw Error()
 const rgb=k=>[0,1,2].map(j=>median(rows.map(x=>x[k][j])))
 const hex=v=>'#'+v.map(x=>x.toString(16).padStart(2,'0')).join('')
 let dark=rgb('dark'),light=rgb('light'),diff=light.reduce((s,x,i)=>s+x-dark[i],0)/3
 let side=rows.filter(x=>x.photo&&x.ratio>1.18&&x.ratio<2.9)
 Object.assign(p,{hero:false,kind,name:p.name==='Peynir'?'':p.name,coat:hex(dark),bib:hex(light),pattern:diff>125?'tux':diff>55?'patch':'solid',ratio:side.length?clamp(median(side.map(x=>x.ratio))/1.65,.8,1.14):1,portraits:rows.map(x=>x.photo).filter(Boolean),extra:[]})
 life=new Life(p);refresh()
 status.textContent=(confident?(kind==='dog'?'Köpek':'Kedi')+' algılandı. ':'Tür kesinleşmedi. Türünü sen seç. ')+(p.portraits.length?p.portraits.length+' siluet bulundu. ':'Siluet çıkarılamadı, merkez renkleri kullanıldı. ')+(side.length?'Gövde oranı yandan görünen siluetlerden tahmin edildi.':'Gövde oranını elle ayarlayabilirsin.')
 if(p.portraits.length)life.start('portrait',env)
 }catch{status.textContent='Bu fotoğraflar okunamadı. Altı net fotoğrafla tekrar dene.'}
 finally{processing=false;for(let k of ['create','photos'])$(k).disabled=false}
}
$('photos').onchange=e=>{analyse([...e.target.files]);e.target.value=''}
$('drop').ondragover=e=>e.preventDefault()
$('drop').ondrop=e=>{e.preventDefault();if(!$('photos').disabled)analyse([...e.dataTransfer.files])}
refresh();toggle(matchMedia('(prefers-reduced-motion: reduce)').matches);requestAnimationFrame(loop)
