// Draw at native pixel resolution. Each pose has 12 frames.
const defaults={name:'Peynir',kind:'cat',coat:'#292734',bib:'#fff9ef',eye:'#baca77',pattern:'tux',bell:true,size:220}
function sprite(p,a,n){
 const w=96,h=88,g=Array(w*h).fill(null),t=n*Math.PI/6,s=Math.sin(t),c=Math.cos(t),r=Math.round
 const ink='#1b162a',f=p.coat,b=p.pattern==='solid'?f:p.bib,dog=p.kind==='dog',rabbit=p.kind==='bunny'
 const tint=(col,k)=>'#'+col.slice(1).match(/../g).map(x=>Math.max(0,Math.min(255,parseInt(x,16)+k)).toString(16).padStart(2,'0')).join('')
 const dark=tint(f,-20),light=tint(f,22),shade=tint(b,-32)
 function rect(x,y,u,v,col){for(let i=r(y);i<r(y)+v;i++)for(let j=r(x);j<r(x)+u;j++)if(i>=0&&j>=0&&i<h&&j<w)g[i*w+j]=col}
 function oval(x,y,u,v,col){for(let i=-v;i<=v;i++){let k=r(u*Math.sqrt(1-i*i/(v*v)));rect(x-k,y+i,2*k+1,1,col)}}
 function line(x,y,X,Y,k,col){let m=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)));for(let i=0;i<=m;i++)oval(x+(X-x)*i/m,y+(Y-y)*i/m,k,k,col)}
 const sit=['sit','groom','scratch','wag'].includes(a),sleep=a==='sleep',stretch=a==='stretch',play=a==='play'||a==='groom',walk=a==='walk',jump=a==='jump'
 let lift=jump?r((rabbit?24:29)*Math.max(0,s)):0, floor=81-lift, hx=sit?48:61,hy=floor-(sit?42:sleep?12:stretch?18+r(c*2):play?23+r(3*s):33+r(Math.abs(s)*2)), hip=sit?43:32,top=floor-(stretch?29:sleep?12:sit?15:20+r(Math.abs(s)*2))
 // Flexible tail and far paws
 if(dog){let end=top-13+(a==='wag'?9:4)*Math.sin(t*2);line(hip-8,top,hip-24,end,3,f)}else if(rabbit)oval(hip-14,top-2,6,6,b)
 else{
 let x=hip-7,y=top
 for(let i=1;i<=24;i++){let q=i/24,X=hip-7-(sit||sleep?18:21)*Math.sin(q*1.85),Y=top+(sit||sleep?11*Math.sin(q*2)+s*q*2:7*q-29*q*q+s*6*q*q);line(x,y,X,Y,3,i>19&&p.pattern==='patch'?b:f);x=X;y=Y}
 if(sit||sleep)line(x,y,hip+1,floor-2,3,f)
 }
 function leg(x,y,phase,front,far){if(a==='bridge'){line(x,y,x+(front?6:-4),floor+2,3,far?shade:b);return}
 let angle=t+phase,endX=x+(walk?7*Math.cos(angle):stretch&&front?19:sleep&&front?9:jump?(front?8:-8):0),endY=floor-2-(walk?Math.max(0,5*Math.sin(angle)):0)
 if(play&&front&&!far){endX=77;endY=floor-6-7*Math.max(s,0)}
 let midX=(x+endX)/2+(front?-2:3),midY=(y+endY)/2
 line(x,y,midX,midY,4,far?dark:f);line(midX,midY,endX,endY,3,far?shade:b);oval(endX+1,endY,4,2,far?shade:b)
 }
 if(!sit&&!sleep){leg(hip+4,top,Math.PI,false,true);leg(56,hy+11,0,true,true)}
 let breast=sit?48:56,by=sit?floor-24:sleep?floor-10:stretch?floor-12:hy+14
 line(hip,top,breast,by,11,f);oval(hip,top,13,12,f);oval(breast,by,11,11,b)
 line(hip-4,top-8,breast-4,by-8,2,light)
 if(p.pattern==='tux'||p.pattern==='patch')line(hip+1,top-11,hip+6,top-6,2,b)
 if(p.pattern==='tabby')for(let i=0;i<3;i++)line(hip+i*6,top-10,hip+2+i*6,top-4,1,dark)
 if(sit){oval(36,floor-11,10,10,f);oval(35,floor-2,6,2,b);leg(55,by,0,true,true);leg(44,by,0,true,false);if(a==='groom'||a==='scratch')line(44,by,35+(a==='groom'?11:0),hy+6+r(3*s),3,b)}
 else if(sleep){oval(42,floor-8,22,8,f);oval(58,floor-2,9,2,b);line(21,floor-9,44,floor-3,3,light)}
 else{leg(hip-3,top,0,false,false);leg(53,by,Math.PI,true,false)}
 if(p.bell&&!sleep){line(hx-9,hy+10,hx+8,hy+11,1,'#b12542');oval(hx+2,hy+14,3,3,'#de3447');rect(hx+1,hy+12,2,2,'#ffb16f');rect(hx+1,hy+15,3,1,ink)}
 // Ears, face and asymmetric blaze
 for(let j of [-1,1]){
 let x=hx+11*j
 if(dog)oval(x+4*j,hy-3,5,11,dark)
 else if(rabbit){oval(x-j*3,hy-15,5,13,f);oval(x-j*3,hy-16,2,9,'#f5999b')}
 else for(let k=0;k<=14;k++){let X=x+j*(3-k*.26),Y=hy-18+k+(j===1&&n===3?2:0);rect(X-r(k*.45),Y,1+2*r(k*.45),1,f);if(k>4)rect(X-r(k*.26),Y,1+2*r(k*.26),1,'#d48289')}
 }
 oval(hx,hy,15,12,f);oval(hx,hy+6,13,6,b)
 if(p.pattern==='tux'||p.pattern==='patch')for(let k=0;k<15;k++)rect(hx-1-Math.floor(k/3),hy-10+k,2+2*Math.floor(k/3),1,b)
 if(p.pattern==='patch')oval(hx-8,hy-2,6,6,b)
 for(let j of [-1,1]){
 let x=hx+j*8
 if(sleep||n===10){rect(x-3,hy,7,2,light);rect(x-2,hy+1,5,1,ink)}
 else{oval(x,hy-1,4,5,ink);oval(x,hy-1,3,4,p.eye);oval(x+(sit?0:1),hy-1,2,3,ink);rect(x-1,hy-4,2,2,'#ffffff')}
 if(!dog&&!rabbit){rect(hx+j*15-3,hy+5,7,1,shade);rect(hx+j*16-2,hy+8,5,1,shade)}
 }
 rect(hx-2,hy+3,5,2,dog?ink:'#ef8890');rect(hx-1,hy+5,3,1,'#a65369')
 rect(hx,hy+6,1,1,ink);rect(hx-2,hy+7,2,1,ink);rect(hx+1,hy+7,2,1,ink)
 if(a==='play'){oval(84+4*c,75-7*Math.max(0,s),6,6,'#f85b6c');oval(82+4*c,72-7*Math.max(0,s),2,1,'#ffd679')}
 if(sleep)for(let i=0;i<2;i++){let x=72+i*8,y=51-i*9+r(2*s);rect(x,y,5,1,ink);rect(x,y+4,5,1,ink);for(let k=1;k<4;k++)rect(x+4-k,y+k,1,1,ink)}
 let data=new Uint8ClampedArray(w*h*4)
 g.forEach((v,i)=>{if(!v&&[i-1,i+1,i-w,i+w].some(k=>g[k]))v=ink;if(v){let z=parseInt(v.slice(1),16);data.set([z>>16,(z>>8)&255,z&255,255],4*i)}})
 return data
}
