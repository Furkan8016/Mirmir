// Shared simulation. All distances are in points, times in seconds.
const labels={walk:'Dolaşıyor',sit:'Etrafı izliyor',groom:'Patisini temizliyor',scratch:'Kaşınıyor',stretch:'Geriniyor',rest:'Dinleniyor',sleep:'Uyuyor',roll:'Sırtüstü yatıyor',hunt:'Pusuya yattı',leap:'Atlıyor',bridge:'Köprü kurdu',dangle:'Patilerini sarkıttı',sniff:'Kokluyor',play:'Oynuyor',wag:'Kuyruğunu sallıyor',watch:'Seni izliyor',portrait:'Mola verdi'}
const atlas=new Image();atlas.src='peynir.png'
const cells=[
 [0,43,311,231,260],[314,43,312,231,260],[630,43,310,231,260],[942,43,312,231,260],
 [43,316,209,306,610],[361,312,207,310,610],[670,323,227,299,610],[966,332,278,290,610],
 [2,637,310,286,907],[316,682,302,212,880],[637,708,293,202,895],[947,658,306,267,916],
 [0,1008,309,201,1188],[316,974,311,221,1175],[631,957,308,248,1104],[947,982,302,216,1104]]
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)}
class Life{
 constructor(p){
  this.p=p;this.x=0;this.y=0;this.dir=1;this.t=0;this.state='sit';this.duration=2
  this.queue=[];this.id='';this.portraits=[];this.follow=0;this.v=0;this.phase=0
  this.scale=1;this.quiet=0;this.cycle=0;this.snoozing=false;this.calm=false
  for(let url of p.portraits||[]){let img=new Image();img.src=url;this.portraits.push(img)}
 }
 get dog(){return this.p.kind==='dog'}
 get hero(){return this.p.hero===true}
 pool(){
  return ['walk','sit','rest','sleep','stretch','play','watch','hunt','leap'].concat(
   this.dog?['sniff','wag','scratch']:['groom','scratch','roll','bridge','dangle'],this.portraits.length?['portrait']:[])
 }
 bound(x,e){return clamp(x,e.size*.415,e.w-e.size*.415)}
 // Poses are linked by intent. No random jumps between the floor and a window.
 pose(a,time){
  this.last=this.state;this.state=a;this.t=0;this.duration=time
  if(a!=='walk')this.v=0
 }
 face(dx){if(Math.abs(dx)>1)this.dir=Math.sign(dx)}
 go(x,e,follow=false){
  this.goal=this.bound(x,e);this.follow=follow?1:0
  this.pose('walk',Infinity)
 }
 start(a,e){
  if(a==='sleep'){this.nap(e);return}
  if(a==='bridge'||a==='dangle'){
   let edges=e.edges.filter(b=>b.r-b.l>=e.size*.7&&b.y>10&&b.y<e.h-e.size*.65)
   edges.sort((i,j)=>Math.abs((i.l+i.r)/2-this.x)-Math.abs((j.l+j.r)/2-this.x))
   const edge=edges.find(b=>b.id===this.id)||edges[0]
   if(!edge){this.pose('rest',3);return}
   if(this.id!==edge.id){
    this.queue.unshift('leap',a)
    this.target={id:edge.id,x:this.bound((edge.l+edge.r)/2,e),y:edge.y}
    this.face(this.target.x-this.x)
    this.pose('hunt',.74);return
   }
   this.pose(a,a==='bridge'?4:5);return
  }
  if(a==='walk'){this.go(e.w*(this.x<e.w*.5?.72:.28),e);return}
  if(a==='leap'){
   this.dest=this.target||{x:this.bound(this.x+this.dir*e.size*(this.id?.5:1.05),e),y:0,id:''}
   this.target=null;this.fromX=this.x;this.fromY=this.y
   this.face(this.dest.x-this.x)
   this.pose(a,clamp(.43+Math.hypot(this.dest.x-this.x,this.dest.y-this.y)/e.size*.14,.55,1.25))
   return
  }
  if(a==='portrait')this.photo=this.portraits[this.cycle%this.portraits.length]
  this.pose(a,({stretch:1.45,hunt:.8,rest:4.6,watch:2.3,sit:3.8,groom:3.2,roll:4,play:2.6,scratch:2.5})[a]||2.4)
 }
 action(a,e){
  this.quiet=0;this.queue=[];this.target=null;this.snoozing=false;this.follow=0
  if(this.y>0||this.id){this.queue=[a];this.start('leap',e)}
  else this.start(a,e)
 }
 nap(e){
  this.queue=[];this.follow=0;this.target=null;this.snoozing=true
  this.side=this.x<=e.w/2?1:-1
  this.corner=this.side>0?0:e.w
  if(this.id||this.y>0){this.queue=['bed'];this.start('leap',e)}
  else this.go(this.corner,e)
 }
 call(e){
  const asleep=this.state==='sleep'||this.snoozing
  this.snoozing=false;this.quiet=0;this.target=null;this.queue=[];this.follow=0
  this.lock=e.pointer??this.x
  this.lure=this.lock
  if(asleep)this.queue.push('stretch')
  this.queue.push('come')
  if(this.y>0||this.id){this.start('leap',e);return}
  this.face(this.lock-this.x)
  this.pose(asleep?'rest':'watch',asleep?.48:.27)
 }
 next(e){
  if(this.snoozing){
   if(this.state==='leap'){this.queue=[];this.go(this.corner,e);return}
   if(this.state==='walk'){this.dir=this.side;this.pose('rest',1.1);return}
   this.pose('sleep',Infinity);return
  }
  if(this.id&&!['bridge','dangle','leap'].includes(this.queue[0])){
   if(!this.queue.length&&this.state==='bridge')this.start('dangle',e)
   else this.start('leap',e)
   return
  }
  if(!this.queue.length){
   if(this.calm||this.quiet>=40){this.nap(e);return}
   const routines=this.dog?[['walk','sniff','wag','sit'],['play','watch','rest'],['walk','sniff','rest']]:
    [['walk','sit','groom','rest'],['bridge','dangle','leap','stretch'],['walk','watch','scratch','rest']]
   this.queue=[...routines[this.cycle%routines.length]]
   if(this.cycle%2===0&&this.p.extra?.length)this.queue.push(...this.p.extra)
   if(this.cycle%3===2&&this.portraits.length)this.queue.push('portrait')
   this.cycle++
  }
  const a=this.queue.shift()
  if(a==='come'){this.go(this.lure,e,true);return}
  this.start(a,e)
 }
 update(dt,e){
  if(!this.ready){
   this.x=e.w*.48;this.ready=true;this.prevPointer=e.pointer;this.lure=e.pointer??this.x
   if(this.calm)this.nap(e)
  }
  dt=clamp(dt,0,.1);this.t+=dt;this.quiet+=dt
  const dx=(e.pointer??this.x)-this.x
  const near=e.pointer!=null&&e.pointer>=0&&e.pointer<=e.w&&
   (e.pointerY==null||Math.abs(e.pointerY-this.y)<e.size*1.15)
  const moved=e.pointer!=null&&Math.abs(e.pointer-(this.prevPointer??e.pointer))>2
  if(moved)this.prevPointer=e.pointer
  if(this.state==='sleep'){
   const k=smooth(this.t/1.3)
   this.scale=1-.43*k
   this.x=this.side>0?e.size*.415*this.scale:e.w-e.size*.415*this.scale
   return
  }
  this.scale+= (1-this.scale)*(1-Math.exp(-5*dt))
  if(this.id&&this.state!=='leap'){
   const edge=e.edges.find(b=>b.id===this.id)
   if(!edge||edge.y>e.h-e.size*.62||edge.y<=0||edge.r-edge.l<e.size*.7){
    this.queue=[];this.target=null;this.start('leap',e)
   }else{
    const k=1-Math.exp(-18*dt)
    this.x+=((edge.l+edge.r)/2-this.x)*k;this.y+=(edge.y-this.y)*k
   }
  }
  if(!this.calm&&!this.snoozing&&near&&moved&&!this.id){
   if(this.follow)this.lure=e.pointer
   else if(['sit','watch','rest','walk'].includes(this.state)&&!this.queue.includes('come')&&Math.abs(dx)>e.size*.28){
    this.queue=[];this.quiet=0;this.lure=e.pointer
    this.go(e.pointer,e,true)
   }
  }
  if(this.follow&&near&&moved){this.lure=e.pointer;this.quiet=0}
  if(this.state==='walk'){
   if(this.follow)this.goal=this.bound(this.lure,e)
   if(this.snoozing)this.goal=this.bound(this.side>0?0:e.w,e)
   this.goal=this.bound(this.goal,e)
   const gap=this.goal-this.x
   const vmax=e.size*(this.follow?1.37:.78),accel=e.size*3.8
   const desired=Math.sign(gap)*Math.min(vmax,Math.sqrt(2*accel*Math.abs(gap)),Math.abs(gap)*6)
   this.v+=clamp(desired-this.v,-accel*dt,accel*dt)
   if(Math.abs(this.v)>e.size*.065)this.face(this.v)
   let step=this.v*dt
   if(step*gap>=0&&Math.abs(step)>Math.abs(gap))step=gap
   this.x+=step
   this.phase=(this.phase+Math.abs(step)/(e.size*.47))%1
   if(Math.abs(gap)<1.4&&Math.abs(this.v)<e.size*.11){
    if(this.follow){this.follow=0;this.pose(this.dog?'wag':'sit',3.4)}
    else this.next(e)
   }
  }else if(this.state==='leap'){
   const k=Math.min(1,this.t/this.duration)
   this.x=this.fromX+(this.dest.x-this.fromX)*smooth(k)
   const arc=Math.min(e.size*.32,Math.max(0,e.h-Math.max(this.fromY,this.dest.y)-e.size*.55))
   this.y=this.fromY+(this.dest.y-this.fromY)*k+4*k*(1-k)*arc
   if(k>=1){this.id=this.dest.id;this.next(e)}
  }else if(this.t>=this.duration)this.next(e)
  this.x=clamp(this.x,e.size*.415*this.scale,e.w-e.size*.415*this.scale)
 }
 paint(ctx,size){
  ctx.clearRect(0,0,size,size);ctx.save()
  const a=this.state,t=this.t,p=this.p
  ctx.translate(size/2,size*.78);ctx.scale(this.dir*this.scale,this.scale)
  const breath=Math.sin(t*(a==='sleep'?1.65:2.4))*size*.003
  if(a==='portrait'&&this.photo?.naturalWidth){
   let k=size*.7/Math.max(this.photo.width,this.photo.height)
   ctx.drawImage(this.photo,-this.photo.width*k/2,-this.photo.height*k,this.photo.width*k,this.photo.height*k)
  }else if(this.hero&&atlas.naturalWidth){
   const stride=this.phase*4
   const f={walk:Math.floor(stride),sit:4,watch:5,groom:t%1.6<1.3?6:4,scratch:7,stretch:8,rest:9,sleep:11,roll:11,hunt:12,leap:13,bridge:14,dangle:15,play:t%2<1?12:8}[a]??4
   const k=size/375
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
   const draw=(i,alpha)=>{
    let [x,y,w,h,base]=cells[i]
    ctx.globalAlpha=alpha
    const dy=a==='walk'?Math.abs(Math.sin(this.phase*Math.PI*2))*size*.009:0
    ctx.drawImage(atlas,x,y,w,h,-w*k/2,(y-base)*k+breath-dy,w*k,h*k)
   }
   if(a==='walk'){
    const blend=smooth((stride%1-.68)/.32)
    draw(f,1-blend*blend);if(blend)draw((f+1)%4,blend)
   }else if(a==='sleep'&&t<1.45){
    const blend=smooth((t-.9)/.55);draw(10,1-blend*blend);if(blend)draw(11,blend)
   }else draw(f,1)
  }else{
   const tmp=this.tmp||(this.tmp=document.createElement('canvas'))
   const pose={sniff:'stretch',watch:'sit',roll:'sleep',leap:'walk',rest:'sleep',hunt:'stretch',dangle:'bridge',portrait:'sit'}[a]||a
   const n=a==='walk'?Math.floor(this.phase*12):Math.floor(t*7)%12
   if(this.frame!==pose+n||this.palette!==p.coat+p.bib+p.eye+p.pattern){
    tmp.width=96;tmp.height=88;this.frame=pose+n;this.palette=p.coat+p.bib+p.eye+p.pattern
    tmp.getContext('2d').putImageData(new ImageData(sprite(p,pose,n),96,88),0,0)
   }
   let w=size*.9*(p.ratio||1),h=size*.825
   ctx.imageSmoothingEnabled=false
   ctx.drawImage(tmp,-w/2,-h*(pose==='bridge'?.76:.93)+breath,w,h)
  }
  ctx.restore()
 }
}
