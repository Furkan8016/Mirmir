// Store only. The executable, the signing metadata and the user's data stay separate.
const table=Uint32Array.from({length:256},(_,x)=>{
 for(let i=0;i<8;i++)x=(x>>>1)^((x&1)?0xedb88320:0)
 return x>>>0
})
function zipStore(entries){
 const files=[],central=[],enc=new TextEncoder()
 let offset=0
 for(const [path,value,mode=0o100644] of entries){
  if(!/^[A-Za-z0-9_.\/-]+$/.test(path)||path.startsWith('/')||path.split('/').includes('..'))throw Error('invalid path')
  const name=enc.encode(path),data=typeof value==='string'?enc.encode(value):value
  let crc=-1
  for(let b of data)crc=(crc>>>8)^table[(crc^b)&255]
  const head=new Uint8Array(30),d=new DataView(head.buffer)
  d.setUint32(0,0x04034b50,true);d.setUint16(4,20,true);d.setUint16(6,2048,true)
  d.setUint16(12,0x5c21,true);d.setUint32(14,~crc,true)
  d.setUint32(18,data.length,true);d.setUint32(22,data.length,true);d.setUint16(26,name.length,true)
  const dir=new Uint8Array(46),v=new DataView(dir.buffer)
  v.setUint32(0,0x02014b50,true);v.setUint16(4,0x0314,true)
  dir.set(head.subarray(4),6);v.setUint32(38,mode<<16,true);v.setUint32(42,offset,true)
  files.push(head,name,data);central.push(dir,name);offset+=30+name.length+data.length
 }
 const end=new Uint8Array(22),tail=new DataView(end.buffer)
 tail.setUint32(0,0x06054b50,true);tail.setUint16(8,entries.length,true);tail.setUint16(10,entries.length,true)
 tail.setUint32(12,central.reduce((a,b)=>a+b.length,0),true);tail.setUint32(16,offset,true)
 return new Blob([...files,...central,end],{type:'application/zip'})
}
function buildPet(profile,base,folder){
 const native=base.mode==='notarized'
 const payload=JSON.stringify(profile)
 if(payload.length>7900000)throw Error('profile size')
 const files=base.files.map(([path,encoded,mode])=>[folder+'/'+path,Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)),mode])
 const cmd='cd ~/Downloads/'+folder+' && /bin/bash Kaynak/install.sh'
 if(native){
  files.push([folder+'/Mirmir.json',payload])
 }else{
  files.push([folder+'/Kaynak/profile.json',payload])
  files.push([folder+'/ONCE-BENI-OKU.txt','Mırmır · macOS 13+\n\nPaketi İndirilenler klasöründe açtıysan Terminal’de aşağıdaki komutu çalıştır.\n\n'+cmd+'\n\nBaşka yerde açtıysan Terminal’e cd ve bir boşluk yazıp bu klasörü sürükle, Enter’a bas. Ardından /bin/bash Kaynak/install.sh çalıştır.\n\nKaynak klasörüne profilin dahil edildi. Kodları inceleyebilirsin. Apple geliştirici araçları gerekirse kurulumdan sonra aynı komutu tekrarla. Uygulama yerel olarak derlenir. Apple noter onayı yoktur. Güvenlik ayarlarını değiştirme.\nÜst menüdeki pati ile uygulamadan çıkabilirsin.\n\nGÜNCELLEME\nMırmır’ı kapat. Yeni indirmedeki komutu çalıştır. Tanınan eski kopyalar kullanıcı klasöründeki Applications içinden Çöp Sepeti’ne taşınır. /Applications içindekilere dokunulmaz.\n\nKALDIRMA\nPati menüsü → Mırmır’ı kaldır… → Kaldır. Eski sürümde bu seçenek yoksa önce kapatıp Finder’da Uygulamalar klasöründeki Mirmir veya Mirmir2 uygulamasını Çöp Sepeti’ne taşı. İndirdiğin arşivi ve açılmış klasörünü ayrıca silebilirsin.\n\nhttps://furkan8016.github.io/Mirmir/'])
 }
 return {file:zipStore(files),cmd}
}
