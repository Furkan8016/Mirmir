// The signed branch is used only by the verified release workflow.
import fs from 'node:fs'
import path from 'node:path'
const files=[]
function add(f,dest){
 const st=fs.lstatSync(f)
 if(st.isDirectory()){for(const n of fs.readdirSync(f).sort())add(path.join(f,n),dest+'/'+n);return}
 if(!st.isFile())throw new Error('Unexpected bundle entry')
 files.push([dest,fs.readFileSync(f).toString('base64'),st.mode & 0o100777])
}
const app=process.argv[2]
if(app){
 add(app,'Mirmir.app')
 if(!files.some(([p])=>p.endsWith('/_CodeSignature/CodeResources')))throw Error('No signature')
}else{
 for(const f of ['install.sh','mac/main.swift','mac/Info.plist','docs/desktop.html','docs/desktop.js','docs/life.js','docs/pet.js','docs/peynir.png'])add(f,'Kaynak/'+f)
}
fs.writeFileSync('docs/base.json',JSON.stringify({mode:app?'notarized':'local',files}))
