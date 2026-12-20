const ctx=document.querySelector('canvas').getContext('2d',{willReadFrequently:true})
let life,env,last=0
function receive(p){
 if(!p||!['cat','dog'].includes(p.kind))return
 const safe={...defaults,hero:p.hero===true&&p.kind==='cat',kind:p.kind,ratio:clamp(+p.ratio||1,.8,1.14),size:clamp(+p.size||220,135,340),extra:[],portraits:[]}
 for(let key of ['eye','coat','bib'])if(/^#[0-9a-f]{6}$/i.test(p[key]))safe[key]=p[key]
 if(['tux','patch','solid','tabby'].includes(p.pattern))safe.pattern=p.pattern
 if(Array.isArray(p.portraits))safe.portraits=p.portraits.slice(0,6).filter(x=>typeof x==='string'&&x.startsWith('data:image/png;base64,')&&x.length<1250000)
 life=new Life(safe)
 if(Array.isArray(p.extra))safe.extra=p.extra.filter(x=>life.pool().includes(x)).slice(0,16)
}
receive({...defaults,hero:true})
function desktop(data){
 env={...data,size:life.p.size}
 let now=performance.now();life.update(Math.min(.12,(now-last)/1000),env);last=now
 life.paint(ctx,512)
 const x=Math.floor(((env.pointer-life.x)/env.size+.5)*512)
 const y=Math.floor((.78-(env.pointerY-life.y)/env.size)*512)
 let hit=false
 if(x>=0&&x<512&&y>=0&&y<512){
  try{hit=ctx.getImageData(x,y,1,1).data[3]>32}
  catch{hit=Math.abs(x-256)<155*life.scale&&y>399-220*life.scale&&y<402}
 }
 window.webkit.messageHandlers.position.postMessage([life.x,life.y,env.size,hit?1:0])
}
function greet(){if(env)life.call(env)}

function sleepNow(){if(env)life.nap(env)}
