const vm=require('node:vm'), assert=require('node:assert/strict'),fs=require('node:fs')
const build=vm.runInNewContext(fs.readFileSync('docs/pack.js','utf8')+'\nbuildPet',{Blob,TextEncoder,atob})
const b=JSON.parse(fs.readFileSync('docs/base.json','utf8'))
const p={name:'Peynir',kind:'cat',hero:true,size:220,extra:['bridge','groom'],portraits:[]}
async function test(){
 const r=build(p,b,'Mirmir-test')
 assert(r.cmd.includes('Mirmir-test'))
 const buf=Buffer.from(await r.file.arrayBuffer())
 fs.writeFileSync(process.argv[2],buf)
 const dog={...p,hero:false,kind:'dog',name:'Örnek 🐾',extra:['sniff','wag'],portraits:['data:image/png;base64,AAAA']}
 const z=Buffer.from(await build(dog,b,'Mirmir-test').file.arrayBuffer())
 assert(z.includes(Buffer.from(JSON.stringify(dog))))
 assert(!z.includes(Buffer.from(JSON.stringify(p))))
 assert.throws(()=>build(p,{files:[['../bad','',0]]},'demo'))
 assert.throws(()=>build({...p,name:'a'.repeat(8000000)},b,'demo'))
 console.log('Checked', b.mode, 'package and separate cat/dog data')
}
test().catch(e=>{console.error(e);process.exitCode=1})
