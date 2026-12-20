const assert = require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
let sandbox={Image:class{},document:{createElement:()=>({getContext:()=>({putImageData(){}})})},ImageData:class{}}
const {Life,defaults,cells}=vm.runInNewContext(['pet','life'].map(k=>fs.readFileSync('docs/'+k+'.js','utf8')).join('\n')+'\n;({Life,defaults,cells})',sandbox)
const ctx={clearRect(){},translate(){},scale(){},save(){},restore(){},drawImage(){}}
let env={size:220,w:1200,h:800,pointer:620,edges:[{id:'1',l:290,r:770,y:446}]}
for(const [x,y,w,h] of cells)assert(x>=0&&y>=0&&x+w<=1254&&y+h<=1254)
for(const kind of ['cat','dog']){
 const pet=new Life({...defaults,kind,extra:['sit','walk']})
 pet.update(.02,env)
 for(const state of pet.pool()){
  const a=new Life({...defaults,kind})
  a.update(.04,env);a.start(state,env)
  for(let n=0;n<100;n++){a.update(.04,env);a.paint(ctx,480)}
 }
 if(kind==='cat'){
  pet.start('bridge',env)
  for(let i=0;i<65;i++)pet.update(.04,env)
  assert.equal(pet.state,'bridge');assert.equal(pet.y,446)
  const none={...env,edges:[]}
  for(let i=0;i<32;i++)pet.update(.04,none)
  assert.equal(pet.y,0)
 }else{assert(!pet.pool().includes('bridge'));assert(pet.pool().includes('sniff'))}
 let seen=new Set()
 for(let i=0;i<40000;i++){
  if(!(i%509))pet.call(env)
  pet.update(.04,env)
  seen.add(pet.state)
  assert(Number.isFinite(pet.x+pet.y))
  assert(pet.x>=0&&pet.x<=env.w&&pet.y>=0&&pet.y<env.h)
 }
 console.log(kind,seen.size,[...seen].join(' '))
}

const simulate=(pet,seconds,env,hz=60)=>{
 for(let i=0;i<Math.ceil(seconds*hz);i++)pet.update(1/hz,env)
}
for(let hz of [25,60,120]){
 const e={...env,pointerY:40}
 const pet=new Life({...defaults,hero:true})
 simulate(pet,.2,e,hz)
 e.pointer=920
 simulate(pet,.5,e,hz)
 assert(pet.follow&&pet.x>600)
 const x=pet.x
 e.pointer=290
 simulate(pet,.04,e,hz)
 assert(Math.abs(pet.x-x)<30)
 simulate(pet,4,e,hz)
 assert(Math.abs(pet.x-290)<3)
 simulate(pet,65,e,hz)
 assert.equal(pet.state,'sleep')
 assert(pet.scale<.6&&Math.min(pet.x,e.w-pet.x)<65)
 e.pointer=950
 simulate(pet,2,e,hz)
 assert.equal(pet.state,'sleep')
 pet.call(e)
 simulate(pet,.7,e,hz)
 assert.equal(pet.state,'stretch')
 simulate(pet,4.95,e,hz)
 assert(pet.x>900&&pet.scale>.999)
 pet.nap(e)
 simulate(pet,9,e,hz)
 assert.equal(pet.state,'sleep')
 assert(pet.x>1130)
 console.log('Tracking, braking, quiet sleep, wake-up, corners OK at',hz)
}
const wake=new Life({...defaults,hero:true})
simulate(wake,.1,env)
wake.action('bridge',env)
simulate(wake,3,env)
assert.equal(wake.state,'bridge')
wake.nap(env);simulate(wake,11,env)
assert.equal(wake.state,'sleep')
assert.equal(wake.y,0)
wake.call(env);simulate(wake,1,env)
assert.equal(wake.state,'stretch')
console.log('Window to nap to wake passed')
