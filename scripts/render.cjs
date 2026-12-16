#!/usr/bin/env node
/* Local, deterministic vertical reel. No network, shell evaluation or external media. */
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events')
const {createCanvas,GlobalFonts,ImageData}=require('@napi-rs/canvas')
const knot=require('./knot.cjs')
const [input,output,mode='all']=process.argv.slice(2)
if(!input||!output||!['all','video','story','proof','card'].includes(mode))throw Error('node render.cjs story.json output-dir [all|video|story|proof|card]')
const d=JSON.parse(fs.readFileSync(input,'utf8'))
const requireThat=(ok,why)=>{if(!ok)throw Error(why)}
const str=v=>typeof v==='string'&&v.trim().length>0
const pair=x=>Array.isArray(x)&&x.length===2&&x.every(str)
const en=d.language==='en', L=(a,b)=>en?b:a
requireThat([d.creator,d.year,d.period,d.intro,d.intro2].every(str),'Missing creator, year, period or intro text')
requireThat(Array.isArray(d.groups)&&d.groups.length&&Array.isArray(d.scenes)&&d.scenes.at(-1)?.kind==='summary','Provide groups and a final summary')
const names=new Set()
for(const g of d.groups){
 requireThat(pair(g.title)&&Array.isArray(g.projects)&&g.projects.length>=1&&g.projects.length<=5&&g.projects.every(pair),'Use 1–5 name/description pairs and a two-line group title')
 for(const [name] of g.projects){const k=name.trim().toLowerCase();requireThat(!names.has(k),'Duplicate project '+name);names.add(k)}
}
for(const s of d.scenes){
 requireThat(['months','rank','orbit','receipt','balance','burst','summary'].includes(s.kind),'Unexpected scene')
 if(['summary','receipt','balance','burst'].includes(s.kind))requireThat(pair(s.title),'Missing two-line title')
 if(s.kind==='months')requireThat(s.series?.length===12&&s.series.every(a=>Number.isInteger(a)&&a>=0)&&s.series.reduce((a,b)=>a+b,0)===s.value,'Monthly counts must add up to value')
 if(['rank','months','orbit'].includes(s.kind))requireThat(Number.isFinite(s.value)&&s.value>=0,'Expected numeric value')
 if(s.kind==='rank')requireThat(s.rows?.length>0&&s.rows.length<=5&&s.rows.every(r=>str(r[0])&&Number.isFinite(r[1])&&r[1]>=0),'Use 1–5 rank rows')
 if(['balance','receipt','summary'].includes(s.kind))requireThat(s.rows?.length===(s.kind==='summary'?4:2)&&s.rows.every(pair),'Invalid label/value pairs')
 for(const field of ({months:['unit','headline','caption','note'],rank:['unit','headline','suffix'],orbit:['unit','headline','caption'],receipt:['headline','value','note'],balance:['headline','caption','note'],burst:['value','unit','caption','note'],summary:['note']})[s.kind])requireThat(str(s[field]),'Missing '+s.kind+' '+field)
}
const W=1080,H=1920,F=30,PI=Math.PI,T=2*PI
const paper='#f6f5ef',black='#15151a',ink='#1b182c',violet='#5a2bde',lilac='#cabaff',lime='#d4fc51',mint='#a9eed0'
const colors=[mint,lilac,lime,ink]
const defaults={months:[4.1,lilac],rank:[4.2,ink],orbit:[4.1,paper],receipt:[4.3,lime],balance:[4.7,paper],burst:[4.1,lilac],summary:[4.4,paper]}
const scenes=[{kind:'intro',bg:paper,frames:102},...d.groups.map((g,i)=>({...g,kind:'projects',bg:colors[i%4],frames:195,offset:d.groups.slice(0,i).reduce((n,p)=>n+p.projects.length,0)})),...d.scenes.map(s=>({...s,bg:defaults[s.kind][1],frames:Math.round(F*defaults[s.kind][0])}))]
const total=scenes.reduce((n,s)=>n+s.frames,0)
const canvas=createCanvas(W,H),c=canvas.getContext('2d')
for(const [face,alias] of [['bricolage-grotesque','Brico'],['dm-sans','DM']])requireThat(GlobalFonts.registerFromPath(path.resolve(__dirname,'../assets/'+face+'.woff2'),alias),'Missing font '+face)
const dir=path.resolve(output);fs.mkdirSync(dir,{recursive:true})
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-clamp(x))**4,sm=x=>clamp(x)**2*(3-2*clamp(x)),bounce=x=>1+2.3*(clamp(x)-1)**3+1.3*(clamp(x)-1)**2
const sin=Math.sin,cos=Math.cos,pad=n=>String(n).padStart(2,'0'),fmt=n=>Number(n).toLocaleString(en?'en-US':'es-MX')
let fg,alt,accent,t,u,bg
function group(x,y,rot,scale,fn){c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,scale);fn();c.restore()}
function rect(x,y,w,h,col,r=0){c.fillStyle=col;if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)}
function oval(x,y,w,h,col){c.beginPath();c.ellipse(x,y,w,h,0,0,T);c.fillStyle=col;c.fill()}
function star(x,y,r,col,a=0,n=4){group(x,y,a,1,()=>{for(let i=0;i<n;i++){rect(-r,-r*.115,r*2,r*.23,col,1);c.rotate(PI/n)}})}
function spark(x,y,r,col,a=0){group(x,y,a,r,()=>{c.beginPath();c.moveTo(0,-1);c.quadraticCurveTo(.055,-.055,1,0);c.quadraticCurveTo(.055,.055,0,1);c.quadraticCurveTo(-.055,.055,-1,0);c.quadraticCurveTo(-.055,-.055,0,-1);c.fillStyle=col;c.fill()})}
function txt(s,x,y,size,max=875,col=fg,align='left',body=false){
 c.font=(body?'500 ':'800 ')+size+'px '+(body?'DM':'Brico')
 const w=c.measureText(String(s)).width,scale=Math.min(1,max/Math.max(1,w))
 if(w>0&&scale*size<29&&size>=32)throw Error('Shorten this line for legibility: '+s)
 c.fillStyle=col;c.textAlign=align;c.textBaseline='alphabetic';c.fillText(String(s),x,y,max)
}
function rise(s,y,sz,delay=0,width=873,x=85,col=fg){
 const a=ease((t-delay)/.6);if(!a)return
 c.save();c.beginPath();c.rect(0,y-sz*1.05,W,sz*1.29);c.clip()
 txt(s,x,y+(1-a)*sz*1.25,sz,width,col);c.restore()
}
function headline(lines,size=124){lines.forEach((l,i)=>rise(l,395+i*size*.95,size,.08*i))}
function badge(s,x,y,w,h,a,fill=lime,rot=-.095){
 if(a<=0)return
 group(x,y,rot+.02*sin(t*2.8),bounce(a),()=>{rect(-w/2,-h/2,w,h,black,h*.5);rect(-w/2+4,-h/2+4,w-8,h-8,fill,h*.5);txt(s,0,h*.16,h*.46,w-55,black,'center')})
}
function rib(y,col,phase=0){
 for(let i=-3;i<27;i++){
  let f=i/24,p=phase+2.4*t+f*6
  group(f*W,y+52*sin(p),.65*sin(p+.9),1,()=>rect(-15,-106-35*cos(p),30,212+70*cos(p),col,15))
 }
}
const side=936,model=createCanvas(side,side),mc=model.getContext('2d')
function object(k,x,y,size,phase,scale=1){
 const pixels=knot(k,side,phase);mc.putImageData(new ImageData(pixels,side,side),0,0)
 group(x,y,.09*sin(phase*.72),scale,()=>c.drawImage(model,-size/2,-size/2,size,size))
}
function chrome(i,s,idx){
 star(115,187,31,fg,t*.48);txt(d.creator,164,203,49,555)
 txt(pad(i+1)+' / '+pad(scenes.length),943,201,36,198,fg,'right',true)
 const n=scenes.length,w=850/n
 for(let k=0;k<n;k++){rect(86+k*w,1581,w-6,6,bg===ink?'#534c6d':'#14141436',3);if(k<=i)rect(86+k*w,1581,(w-6)*(k===i?u:1),6,fg,3)}
 txt(d.period,86,1640,34,554,fg,'left',true)
 txt('BW / '+d.year,933,1640,34,254,fg,'right')
}
function cover(s){
 rise('Builder',452,174,-.25,576)
 rise('Wrapped',623,194,-.18,872)
 group(818,380,-.18+.035*sin(4*t),bounce((t+.01)/.58),()=>{
 oval(0,0,141,69,black);oval(0,0,137,65,lime);txt(d.year,0,28,83,242,black,'center')})
 const a=ease(t/.9)
 object(0,530,1021+115*(1-a),765+38*sin(u*3.4),.7+u*4.2,.67+.33*a)
 spark(165,826,70*(1+.17*sin(5*t)),black,.15*t);spark(100,913,31,violet);spark(878,1265,62,violet,-t*.25)
 rise(d.intro,1455,58,.32)
 const x=ease((t-.55)/.45);if(x)txt(d.intro2,86-255*(1-x),1520,45,845,black,'left',true)
}
function projectScene(s,i){
 const dark=bg===ink
 rise(s.title[0],395,113,0,709);rise(s.title[1],502,113,.08,858)
 star(878,359,59,alt,t*.9,4)
 const dist=s.projects.length===5?188:216
 const top=595
 s.projects.forEach(([name,desc],j)=>{
  const a=ease((t-.06-j*.098)/.43),y=top+j*dist
  if(!a)return
  const focus=sm((t-.82-j*1.02)/.15)-sm((t-1.72-j*1.02)/.23)
  group(-1100*(1-a),y,0,1,()=>{
   rect(85,0,855,2,fg)
   const col=dark?lime:violet
   if(focus>0)rect(85,4,855*focus,dist-8,dark?'#342b58':'#ffffff62')
   group(134,dist*.48,.07*sin(t*3+j),1,()=>{
    oval(0,0,43+3*focus,43+3*focus,focus>.2?col:fg)
    txt(pad(s.offset+j+1),0,13,39,61,focus>.2?(dark?ink:paper):bg,'center')
   })
   txt(name,206,dist*.45,66+focus*3,725,fg)
   txt(desc,207,dist*.45+59,41,724,fg,'left',true)
  })
 })
 rect(85,top+s.projects.length*dist,855*ease((t-.46)/.45),2,fg)
 rib(1860,dark?lime:violet,i)
}
function count(s){
 const val=fmt(Math.round(s.value*ease((t+.04)/1.12)))
 txt(val,72,600,291,875,alt)
 rise(s.unit,707,85,.12)
}
function months(s){
 count(s);rise(s.headline,814,59,.26)
 const high=Math.max(1,...s.series)
 const months=(en?'J F M A M J J A S O N D':'E F M A M J J A S O N D').split(' ')
 s.series.forEach((v,j)=>{
  const x=91+71*j,h=345*v/high*ease((t-.24-.065*j)/.75)
  rect(x,1242-h,59,Math.max(h,4),v===high?black:violet,7)
  txt(months[j],x+29,1298,34,64,black,'center')
  if(v===high)star(x+30,1192-h,32*ease((t-1.2)/.4),black,t*.8)
 })
 rise(s.caption,1425,56,1.12)
 badge(s.note,393,1502,619,86,(t-1.48)/.47,lime,-.03)
}
function rank(s){
 count(s);rise(s.headline,858,56,.34)
 const high=Math.max(1,...s.rows.map(r=>r[1]))
 s.rows.forEach(([name,value],j)=>{
 const v=ease((t-.54-.14*j)/.85),y=986+120*j
 txt(name,85,y,47,578,paper,'left',true);txt(fmt(Math.round(value*v*10)/10)+s.suffix,939,y,48,238,paper,'right')
 rect(87,y+23,850,22,'#38324c',11);if(value*v>0)rect(87,y+23,850*v*value/high,22,j===0?lime:lilac,11)
 })
 star(875,340,70,lime,t)
}
function orbit(s){
 count(s);txt(s.headline,85,800,49,855,fg,'left',true)
 object(1,517,1144,780,2+u*5.1,.6+.4*ease(t/.75))
 spark(146,965,63,ink,t*.4);spark(906,1180,51,alt,t)
 badge(s.caption,515,1465,836,115,(t-.85)/.44,lime,-.062)
}
function receipt(s){
 headline(s.title);rib(1380,violet,1.5)
 group(515,1040+900*(1-ease(t/.68)),.045+.038*sin(t*1.6),1,()=>{
  rect(-408,-400,816,792,paper)
  for(let i=0;i<24;i++){oval(-391+i*34,392,11,12,lime);oval(-391+i*34,-400,10,11,lime)}
  txt(s.note,-344,-301,41,688,black,'left',true)
  for(let i=0;i<22;i++){rect(-345+i*32,-254,21,3,black);rect(-345+i*32,5,21,3,black)}
  s.rows.forEach(([label,value],i)=>{
   const y=-151+105*i
   txt(label,-345,y,48,287,black,'left',true);txt(value,341,y,62,383,black,'right')})
  txt(s.headline,-345,97,45,681,black,'left',true)
  txt(s.value,-352,224,115,691,violet)
  for(let x=0,j=0;x<676;j++){let w=3+(j*7)%14;rect(-345+x,274,w,57,black);x+=w+5+sin(j)*2}
 })
}
function balance(s){
 headline(s.title,134);badge(s.headline,417,700,650,130,(t-.2)/.47,lime,-.07)
 rise(s.caption,868,64,.43)
 s.rows.forEach(([label,value],i)=>{
 const y=950+i*234,progress=ease((t-.58-i*.35)/.69)
 group(-1055*(1-progress),y,0,1,()=>{
  rect(80,0,868,214,i?mint:lilac,22)
  txt(label,121,71,44,738,black,'left',true);txt(value,112,166,91,776,black)})})
 rise(s.note,1518,48,1.34)
 star(867,687,68,alt,t*1.3)
}
function burst(s){
 headline(s.title,114)
 for(let i=0;i<24;i++){const a=i*T/24+t*.21
 group(520,960,a,1,()=>rect(259+sin(i*1.57+t*3)*16,-21,(127+23*cos(i*2.3+t*4))*bounce((t-i*.018)/.57),42,lime,22))}
 group(519,962,-.075,bounce((t-.07)/.57),()=>{txt(s.value,0,26,246,670,black,'center');txt(s.unit,0,115,63,785,black,'center')})
 rise(s.caption,1463,50,.5)
 txt(s.note,87,1523,45,840,black,'left',true)
}
function summary(s){
 headline(s.title,126);object(2,522,811,630,.5+u*4)
 spark(165,759,60,ink,t*.3);spark(867,931,65,violet,t*.5)
 s.rows.forEach(([label,value],i)=>{
 const y=1117+87*i,p=ease((t-.12-i*.1)/.42)
 group(-1070*(1-p),y,0,1,()=>{rect(85,-10,851,2,black);txt(label,85,52,43,578,black,'left',true);txt(value,937,54,62,234,black,'right')})})
 badge(s.note,511,1497,759,94,(t-.76)/.48,lime,-.035)
}
function render(i,idx){
 const s=scenes[i];t=idx/F;u=idx/(s.frames-1);bg=s.bg;fg=bg===ink?paper:black;alt=bg===ink?lime:violet
 c.save();rect(0,0,W,H,bg)
 c.save();let p=ease(t/.54)
 if(i>0){c.translate(W/2,H/2);c.scale(1+.07*(1-p),1+.07*(1-p));c.translate(-W/2,-H/2)}
 ;({intro:cover,projects:projectScene,months,rank,orbit,receipt,balance,burst,summary})[s.kind](s,i)
 c.restore();chrome(i,s,idx)
 // A stepped shutter closes across the cut, then reveals the incoming type.
 const from=idx/11,to=(s.frames-1-idx)/11
 if((i&&from<1)||(i<scenes.length-1&&to<1)){
  const close=to<1,k=close?i:i-1,pr=close?1-to:from
  const colors=[violet,black,lime,lilac]
  if(k%3===0){
   for(let j=0;j<8;j++){
    const v=sm(pr*1.4-j*.055)
    const x=close?W*(1-v):-W*v
    rect(x,j*240,W+1,242,colors[k%4])
   }
  }else if(k%3===1){
   group(540,960,(close?pr:1+pr)*1.46,1,()=>{const w=1450*sm(close?pr:1-pr);if(w){star(0,0,w,colors[k%4],0,7);oval(0,0,w*.84,w*.84,colors[k%4])}})
  }else{
   const amount=sm(close?pr:1-pr)
   for(let j=0;j<10;j++){let len=H*amount;rect(108*j,j%2?0:H-len,110,len+1,colors[k%4])}
  }
 }
 c.restore()
}


const still=(i,fr)=>{render(i,fr);return canvas.toBuffer('image/jpeg',94)}
async function run(){
 let cursor=0
 const timeline=scenes.map((s,i)=>{
  const info={chapter:i+1,kind:s.kind,fromFrame:cursor,frames:s.frames,fromSeconds:+(cursor/F).toFixed(3)}
  cursor+=s.frames;return info
 })
 console.log(total+' frames, '+(total/F).toFixed(2)+'s, '+names.size+' projects')
 fs.writeFileSync(path.join(dir,'timeline.json'),JSON.stringify({fps:F,totalFrames:total,chapters:timeline},null,2))
 if(['all','proof','story'].includes(mode)){
  const frames=scenes.map((s,i)=>still(i,Math.floor(s.frames*.68)))
  if(mode==='proof')frames.forEach((b,i)=>fs.writeFileSync(path.join(dir,pad(i+1)+'.jpg'),b))
  if(mode!=='proof')story(frames)
 }
 if(['all','card','story'].includes(mode)){
  render(scenes.length-1,Math.round(scenes.at(-1).frames*.72))
  fs.writeFileSync(path.join(dir,'card.png'),canvas.toBuffer('image/png'))
 }
 if(!['all','video'].includes(mode))return
 const file=path.join(dir,'wrapped.mp4')
 if(fs.existsSync(file))throw Error('Use a new directory to avoid replacing wrapped.mp4')
 const proc=spawn('ffmpeg',['-nostdin','-loglevel','error','-f','rawvideo','-pixel_format','rgba','-video_size',W+'x'+H,'-framerate',String(F),'-i','pipe:0','-an','-vf','scale=out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-threads','4','-preset','veryfast','-crf','16','-maxrate','18M','-bufsize','36M','-g',String(F*2),'-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart','-n',file],{stdio:['pipe','ignore','inherit']})
 const result=once(proc,'close')
 let error=null
 proc.stdin.on('error',e=>{error=e})
 try{
 for(const [i,s] of scenes.entries()){
  console.log(pad(i+1),s.kind,new Date().toISOString())
  for(let j=0;j<s.frames;j++){
    if(error)throw error
    render(i,j)
    if(!proc.stdin.write(canvas.data()))await once(proc.stdin,'drain')
  }
 }
 }finally{proc.stdin.end()}
 const [code]=await result
 if(code!==0)throw Error('Encoder exited with code '+code)
 console.log('OK',file)
}
run().catch(e=>{console.error(e);process.exitCode=1})


function story(frames){
 const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const content=scenes.map((s,i)=>{
  const text=[d.creator,d.period,...(s.title||[]),...(i===0?['Builder Wrapped',d.year,d.intro,d.intro2]:[]),...(s.projects||[]).flat(),
    s.value,s.unit,s.headline,...(s.rows||[]).flat(),s.caption,s.note].filter(v=>v!==undefined).join(' · ')
  return '<article id="s'+i+'" aria-label="'+(i+1)+' / '+frames.length+'"><img alt="'+esc(text)+'" src="data:image/jpeg;base64,'+frames[i].toString('base64')+'"></article>'
 })
 const nav=scenes.map((_,i)=>'<a aria-label="'+L('Capítulo','Chapter')+' '+(i+1)+'" href="#s'+i+'">'+pad(i+1)+'</a>').join('')
 fs.writeFileSync(path.join(dir,'story.html'),'<!doctype html><html lang="'+(en?'en':'es')+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Builder Wrapped · '+esc(d.creator)+' · '+esc(d.year)+'</title><style>*{box-sizing:border-box}body{margin:0;background:#171522;color:white;font:16px system-ui;display:flex;flex-direction:column;height:100vh;height:100dvh}main{display:flex;flex:1;min-height:0;overflow:auto hidden;scroll-snap-type:x mandatory}article{flex:0 0 100%;scroll-snap-align:center;display:grid;place-items:center;height:100%;min-width:0}img{width:100%;height:100%;min-height:0;object-fit:contain}nav{display:flex;justify-content:center;flex-wrap:wrap;padding:8px;gap:3px}a{color:white;border-radius:12px;min-width:32px;line-height:36px;text-align:center}a:focus-visible,a:hover,a[aria-current]{background:#d4fc51;color:#181425;font-weight:750}:focus-visible{outline:3px solid #ad9aff;outline-offset:-3px}@media(prefers-reduced-motion:no-preference){main{scroll-behavior:smooth}}</style><main tabindex="0" aria-label="Builder Wrapped">'+content.join('')+'</main><nav aria-label="'+L('Capítulos','Chapters')+'">'+nav+'</nav><script>const track=document.querySelector("main"),links=[...document.links];let n=0;function sync(){n=Math.round(track.scrollLeft/track.clientWidth);links.forEach((a,i)=>{if(i===n)a.setAttribute("aria-current","step");else a.removeAttribute("aria-current")})}track.addEventListener("scroll",sync);sync();document.addEventListener("keydown",e=>{if(e.altKey||e.metaKey||e.ctrlKey)return;const t=links[n+({ArrowRight:1,ArrowLeft:-1}[e.key])];if(t){e.preventDefault();t.click()}})</script></html>'.replace('no-preference){main{scroll-behavior:smooth}</style>','no-preference){main{scroll-behavior:smooth}}</style>'))
}
