// Shared simulation. All distances are in points, times in seconds.
const labels={walk:'Dolaşıyor',sit:'Etrafı izliyor',groom:'Patisini temizliyor',scratch:'Kaşınıyor',stretch:'Geriniyor',rest:'Dinleniyor',sleep:'Uyuyor',roll:'Sırtüstü yatıyor',hunt:'Pusuya yattı',leap:'Atlıyor',bridge:'Köprü kurdu',dangle:'Patilerini sarkıttı',sniff:'Kokluyor',play:'Oynuyor',wag:'Kuyruğunu sallıyor',watch:'Seni izliyor',portrait:'Mola verdi'}
const atlas=new Image();atlas.src='peynir.png'
const cells=[
 [0,43,311,231,260],[314,43,312,231,260],[630,43,310,231,260],[942,43,312,231,260],
 [43,316,209,306,610],[361,312,207,310,610],[670,323,227,299,610],[966,332,278,290,610],
 [2,637,310,286,907],[316,682,302,212,880],[637,708,293,202,895],[947,658,306,267,916],
 [0,1008,309,201,1188],[316,974,311,221,1175],[631,957,308,248,1104],[947,982,302,216,1104]]
const pick=a=>a[Math.floor(Math.random()*a.length)]
const range=(a,b)=>a+Math.random()*(b-a)
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
class Life{
 constructor(p){
  this.p=p;this.x=0;this.y=0;this.dir=1;this.t=0;this.state='sit';this.duration=2;this.queue=[];this.first=true;this.follow=0;this.id='';this.portraits=[]
  for(let url of p.portraits||[]){let img=new Image();img.src=url;this.portraits.push(img)}
 }
 get dog(){return this.p.kind==='dog'}
 get hero(){return this.p.hero===true}
 pool(){
  const common=['walk','sit','rest','sleep','stretch','play','watch','hunt','leap']
  return common.concat(this.dog?['sniff','wag','scratch']:['groom','scratch','roll','bridge','dangle'],this.portraits.length?['portrait']:[])
 }
 start(a,env){
  const prev=this.state
  this.t=0;this.state=a;this.duration=range(2.4,5.4);this.mood=Math.random()
  if(a==='sleep')this.duration=range(7,17)
  if(a==='walk'){
   let delta=env.pointer==null?0:env.pointer-this.x
   if(this.follow>0&&Math.abs(delta)>10)this.dir=Math.sign(delta)
   if(this.x<env.w*.2)this.dir=1
   if(this.x>env.w*.8)this.dir=-1
   this.speed=range(0.32,.61)*env.size
   this.duration=range(2,6)
  }
  if(a==='portrait')this.photo=pick(this.portraits)
  if(a==='leap'){
   this.duration=.66;this.fromX=this.x;this.fromY=this.y
   this.dest=this.target||{x:clamp(this.x+this.dir*env.size*1.2,env.size*.4,env.w-env.size*.4),y:0,id:''}
   this.target=null;this.dir=this.dest.x>this.x?1:-1
  }
  if(a==='bridge'||a==='dangle'){
   const edges=env.edges.filter(e=>e.r-e.l>=env.size*.71&&e.y>10&&e.y<env.h-env.size*.65)
   const edge=edges.find(e=>e.id===this.id)||pick(edges)
   if(!edge){this.state='rest';return}
   if(this.id!==edge.id){
    this.target={id:edge.id,x:clamp((edge.l+edge.r)/2,env.size*.43,env.w-env.size*.43),y:edge.y}
    this.queue.unshift(a)
    if(prev==='hunt')this.start('leap',env)
    else{this.queue.unshift('leap');this.start('hunt',env)}
    return
   }
   this.duration=range(4,9)
  }
  if(a==='hunt')this.duration=range(.65,1.35)
 }
 next(env){
  let a=this.queue.shift()
  if(!a&&this.id)a=this.state==='bridge'?'dangle':'leap'
  if(!a&&this.state==='sleep')a='stretch'
  if(!a&&this.state==='hunt')a='leap'
  if(!a&&this.follow>0)a='walk'
  if(!a&&this.first){this.first=false;a=this.dog?'sniff':'bridge'}
  if(!a&&this.p.extra?.length&&Math.random()<.25){this.queue.push(...this.p.extra);a=this.queue.shift()}
  if(!a){
   let choices=this.pool().concat(['walk','walk','sit','rest'])
   if(new Date().getHours()>=22)choices.push('sleep','sleep')
   if(this.dog)choices.push('wag','sniff','play')
   if(this.state==='rest')choices.push('sleep','sleep')
   a=pick(choices.filter(x=>x!==this.state))
  }
  this.start(a,env)
 }
 call(env){
  this.queue=[];this.target=null;this.follow=4
  if(this.id){this.queue.push('walk');this.start('leap',env)}else{this.start('watch',env);this.duration=.6}
 }
 update(dt,e){
  if(!this.ready){this.x=e.w*.48;this.ready=true}
  this.t+=dt;this.follow-=dt
  if(this.id&&this.state!=='leap'){
   let edge=e.edges.find(edge=>edge.id===this.id)
   if(!edge||edge.y>e.h-e.size*.6||edge.r-edge.l<e.size*.71){this.queue=[];this.target=null;this.start('leap',e)}
   else{this.x=(edge.l+edge.r)/2;this.y=edge.y}
  }
  let a=this.state
  if(a==='walk'){
   if(this.follow>0&&e.pointer!=null){
    if(Math.abs(this.x-e.pointer)<e.size*.16){this.follow=0;this.start(this.dog?'wag':'sit',e);return}
    this.dir=Math.sign(e.pointer-this.x)
   }
   this.x+=this.speed*dt*this.dir
   if(this.x<e.size*.41||this.x>e.w-e.size*.41){this.dir*=-1;this.t=this.duration}
  }
  if(a==='leap'){
   let k=Math.min(1,this.t/this.duration)
   this.x=this.fromX+(this.dest.x-this.fromX)*k
   this.y=this.fromY+(this.dest.y-this.fromY)*k+4*k*(1-k)*e.size*.38
   if(k===1)this.id=this.dest.id
  }
  this.x=clamp(this.x,e.size*.4,e.w-e.size*.4)
  if(this.t>=this.duration)this.next(e)
 }
 paint(ctx,size){
  ctx.clearRect(0,0,size,size);ctx.save()
  const a=this.state,t=this.t,p=this.p
  ctx.translate(size/2,size*.78);ctx.scale(this.dir,1)
  const breath=Math.sin(t*3.2)*size*.003
  if(a==='portrait'&&this.photo?.naturalWidth){
   let k=size*.7/Math.max(this.photo.width,this.photo.height)
   ctx.drawImage(this.photo,-this.photo.width*k/2,-this.photo.height*k,this.photo.width*k,this.photo.height*k)
  }else if(this.hero&&atlas.naturalWidth){
   let f={walk:Math.floor(t*this.speed/size*14)%4,sit:t%4<2.6?4:5,watch:5,groom:t%1.35<1?6:4,scratch:t%1.85<1.45?7:5,stretch:8,rest:9,sleep:10,roll:11,hunt:12,leap:13,bridge:14,dangle:15,play:t%2<1?12:8}[a]??4
   let [x,y,w,h,base]=cells[f],k=size/375
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
   ctx.drawImage(atlas,x,y,w,h,-w*k/2,(y-base)*k+breath,w*k,h*k)
  }else{
   const tmp=this.tmp||(this.tmp=document.createElement('canvas'));tmp.width=96;tmp.height=88
   let pose={sniff:'stretch',watch:'sit',roll:'sleep',leap:'walk',rest:'sleep',hunt:'stretch',dangle:'bridge',portrait:'sit'}[a]||a
   let n=Math.floor(t*(a==='walk'?10:7))%12
   tmp.getContext('2d').putImageData(new ImageData(sprite(p,pose,n),96,88),0,0)
   let w=size*.9*(p.ratio||1),h=size*.825
   ctx.imageSmoothingEnabled=false
   ctx.drawImage(tmp,-w/2,-h*(pose==='bridge'?.76:.93)+breath,w,h)
  }
  ctx.restore()
 }
}
