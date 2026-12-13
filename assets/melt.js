(() => {
const clamp=x=>Math.min(1,Math.max(0,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))

function melt(canvas,texture,tone){
 const ctx=canvas.getContext('2d')
 const end=672
 return (time,f)=>{
  ctx.clearRect(0,0,600,690)
  const img=texture()
  if(!img)return
  const active=ease(time/.7),late=ease((f-.58)/.42)
  const radius=276*Math.sqrt(1-f)
  const cy=300+(276-radius)*.84+late*65
  const bottom=cy+radius
  const neck=active*(1-ease((time-3.88)/.5))
  const tip=bottom+(end-bottom)*ease(time/.87)
  // Each vertical slice follows the stretching grooves, including the lower rim.
  const lobes=[[-.55,39,.092],[-.31,69,.068],[.37,54,.075],[.62,26,.09]]
  const reach=x=>{
   let sum=0
   for(const [center,depth,width] of lobes){
    const offset=(x-center-.015*Math.sin(time*4+center*6))/width
    sum+=depth*Math.exp(-offset*offset)*(.75+.25*Math.sin(time*4+center*10))
   }
   return active*(1-late)*(sum+64*Math.exp(-x*x/.049))
  }
  if(radius>1){
   ctx.save()
   ctx.globalAlpha=1-ease((f-.72)/.27)
   for(let i=0;i<Math.ceil(radius*2);i++){
    const x=(i+.5)/radius-1
    if(Math.abs(x)>=1)continue
    const a=276*(1+x),b=radius*Math.sqrt(1-x*x)
    const top=cy-b
    const drop=reach(x)
    const split=cy+b*.36
    const pos=300-radius+i
    ctx.drawImage(img,a,0,276/radius,276+99.36*b/radius,pos,cy-radius,1.13,split-cy+radius)
    ctx.drawImage(img,a,276+99.36*b/radius,276/radius,176.64*b/radius,pos,split,1.13,b*.64+drop)
   }
   ctx.restore()
  }
  if(!active)return
  // A single curved silhouette connects the soft vinyl edge to the mouth.
  const start=bottom-Math.min(radius*.64,115)
  const path=new Path2D()
  for(const side of [-1,1]){
   for(let j=0;j<=96;j++){
    const u=side<0?j/96:1-j/96
    const y=start+(tip-start)*u
    const z=(y-bottom)/Math.max(1,tip-bottom)
    const flow=Math.sin(12*u-time*6)*2.6+Math.sin(19*u-time*4)*1.5
    const funnel=radius*.55*(1-ease((z+.83)/1.23))
    const width=funnel+neck*(15+flow+7*Math.exp(-((1-u)*15)))+late*radius*.45*Math.sin(u*Math.PI)
    const axis=300+Math.sin(u*7-time*3)*6*Math.sin(u*Math.PI)
    path.lineTo(axis+side*width,y)
   }
  }
  path.closePath()
  ctx.save();ctx.clip(path)
  const body=ctx.createLinearGradient(0,start,0,bottom+20)
  body.addColorStop(0,tone(0,0));body.addColorStop(.65,tone(0,.88));body.addColorStop(1,tone())
  ctx.globalAlpha=active*.68
  ctx.fillStyle=body;ctx.fill(path)
  const highlight=ctx.createLinearGradient(277,0,323,0)
  for(const [p,d,alpha] of [[0,0,0],[.17,-32,.55],[.31,108,.78],[.39,32,.7],[.56,0,.9],[.77,-26,.6],[1,0,0]])highlight.addColorStop(p,tone(d,alpha))
  ctx.globalAlpha=neck*.7
  ctx.fillStyle=highlight;ctx.fillRect(270,bottom+14,60,300)
  for(let i=0;i<11;i++){
   const x=300+(i-5)*19
   ctx.beginPath();ctx.moveTo(x,bottom-48)
   ctx.bezierCurveTo(x,bottom+24,300+(i-5)*2,bottom+14,300+(i-5)*2,tip)
   ctx.strokeStyle=tone(i%2?105:-37,.27)
   ctx.lineWidth=i%3+1;ctx.stroke()
  }
  ctx.restore()
  if(time<.87){
   ctx.beginPath();ctx.ellipse(300,tip-4,15*active,17*active,0,0,7)
   ctx.fillStyle=tone();ctx.fill()
  }
 }
}

window.scentMelt=melt
// Source rectangles in each 1448 x 1086 pressing sheet.
const releases=[
 ['shore-walk',[120,140,147],[751,20,473,482]],
 ['low-visibility',[188,105,13],[757,16,466,478],[182,18,515,487]],
 ['afterglow',[218,72,63],[768,16,502,507],[164,15,517,503]],
 ['green-static',[99,158,79],[770,9,479,489],[184,10,494,487]]
]
document.querySelectorAll('.work-slide').forEach(slide=>{
const [name,tint,discCrop,coverCrop]=releases[slide.dataset.work]
slide.dataset.tint=tint.join(',')
const url='assets/'+name+'.png'
function applyCrop(selector,[x,y,w,h]){
 const el=slide.querySelector(selector)
 el.style.background='url("'+url+'") '+(100*x/(1448-w))+'% '+(100*y/(1086-h))+'% / '+(144800/w)+'% '+(108600/h)+'% no-repeat'
}
if(coverCrop){
 applyCrop('.sleeve',coverCrop)
 applyCrop('.vinyl-disc',discCrop)
 slide.querySelector('.atelier').setAttribute('aria-label',name+' 银盖玻璃香水瓶')
}
const tone=(delta=0,alpha=1)=>'rgba('+tint.map(v=>Math.min(255,v+delta)).join(',')+','+alpha+')'
const sheet=new Image()
sheet.src=url
let master
function texture(){
 if(master)return master
 if(!sheet.naturalWidth)return
 master=document.createElement('canvas')
 master.width=master.height=552
 const g=master.getContext('2d')
 g.translate(276,276);g.rotate(Math.PI/5)
 g.beginPath();g.arc(0,0,275,0,Math.PI*2);g.clip()
 g.drawImage(sheet,...discCrop,-276,-276,552,552)
 return master
}
 const stage=slide.querySelector('.art-composition'),record=stage.querySelector('.shore')
 const bottle=stage.querySelector('.bottle-wrap'),surface=bottle.querySelector('ellipse')
 const liquid=bottle.querySelector('path[fill^="url(#water"]')
 const button=document.createElement('button'),canvas=document.createElement('canvas')
 canvas.width=600;canvas.height=690;canvas.className='pour-layer';canvas.hidden=true
 button.className='pour-action';button.type='button'
 record.prepend(canvas);stage.append(button)
 const jet=melt(canvas,texture,tone)
 const disc=record.querySelector('.vinyl-disc')
 liquid.style.mixBlendMode='normal'
 const stops=stage.querySelectorAll('linearGradient[id^="water"] stop')
 stops.forEach((stop,i)=>{
  stop.setAttribute('stop-color',tone([6,16,0,-16][i]))
  stop.setAttribute('stop-opacity',[.52,.34,.43,.53][i])
 })
 surface.style.fill=tone()
 surface.style.fillOpacity='.62'
 const ns='http://www.w3.org/2000/svg'
 const neck=document.createElementNS(ns,'path')
 neck.setAttribute('d','M1040 279V239Q1114 226 1188 239V279Z')
 neck.setAttribute('fill','url(#silver-'+slide.dataset.work+')')
 const rim=document.createElementNS(ns,'ellipse')
 for(const [k,v] of Object.entries({cx:1114,cy:239,rx:74,ry:10,fill:'#476574',stroke:'#d1dde1','stroke-width':6}))rim.setAttribute(k,v)
 const cap=bottle.querySelector('g[clip-path*="cap-"]')
 cap.before(neck,rim)
 const inside=document.createElementNS(ns,'path')
 inside.setAttribute('stroke',tone());inside.setAttribute('stroke-width','15');inside.setAttribute('opacity','.55')
 surface.after(inside)
 function fill(f,t=0,power=0){
  bottle.dataset.fill=f
  const y=742-376*f,tilt=Math.sin(t*10)*power*12
  const l=922+15*(1-ease(f*6)),r=2227-l
  liquid.setAttribute('d','M'+l+' '+(y-tilt)+' Q1113 '+(y+7)+' '+r+' '+(y+tilt)+' L'+(r-4)+' '+Math.max(y+3,685)+' Q1299 758 1240 758 H989 Q929 758 '+(l+4)+' '+Math.max(y+3,685)+' Z')
  liquid.style.opacity=clamp(f*9)
  surface.setAttribute('cy',y);surface.setAttribute('rx',(r-l)/2)
  surface.setAttribute('transform','rotate('+tilt*.29+' 1114 '+y+')')
  surface.style.opacity=clamp(f*10)
  inside.setAttribute('d',power>0?'M1114 239 Q'+(1114+Math.sin(t*11)*11)+' 310 1114 '+y:'')
  inside.style.opacity=.55*power
  bottle.querySelector('image').style.opacity=.63+.15*f
 }
 let frame,level=0,mode='ready'
 function finish(open){
  cancelAnimationFrame(frame);canvas.hidden=true;stage.classList.remove('pouring')
  level=+open;fill(level);record.setAttribute('aria-expanded',String(open))
  mode=open?'full':'ready'
  disc.style.visibility=open?'hidden':''
  button.dataset.icon=open?'↻':'→';button.ariaLabel=open?'重新注入':'抽出唱片'
  record.setAttribute('aria-label',button.ariaLabel)
 }
 function toggle(){
  if(bottle.classList.contains('turning'))return
  if(mode==='pouring'){finish(false);return}
  if(stage.querySelector('.motion-toggle')?.dataset.paused==='true'){finish(mode!=='full');return}
  const replay=mode==='full'
  finish(false)
  mode='pouring'
  stage.classList.add('pouring')
  button.dataset.icon='←';button.ariaLabel='收回唱片'
  record.setAttribute('aria-label','收回唱片')
  const start=performance.now(),delay=replay?.65:0
  function tick(now){
   if(slide.inert)return finish(false)
   const t=(now-start)/1000-delay
   if(t>=0)record.setAttribute('aria-expanded','true')
   const time=t-.98
   if(time>=4.52)return finish(true)
   if(time>=0 && texture()){
    disc.style.visibility='hidden'
    canvas.hidden=false
    level=ease((time-.87)/3.51)
    jet(time,level)
    fill(level,time,ease((time-.81)*7)*ease((4.42-time)*6))
   }
   frame=requestAnimationFrame(tick)
  }
  tick(start)
 }
 button.onclick=record.onclick=toggle
 let startX
 record.onpointerdown=e=>{startX=e.clientX;record.setPointerCapture(e.pointerId)}
 record.onpointercancel=()=>{startX=undefined}
 record.onpointerup=e=>{
  if(startX===undefined)return
  const delta=e.clientX-startX;startX=undefined
  if(Math.abs(delta)<15)return
  if((delta>0)===(mode!=='pouring'))toggle()
  record.addEventListener('click',e=>e.stopImmediatePropagation(),{capture:true,once:true,signal:AbortSignal.timeout(350)})
 }
 finish(false)
})
})()

