(()=>{
const d=document.createElement('dialog')
d.id='lab'
d.innerHTML=`<header><span>调香台</span><button type="button" id="skipLab" aria-label="跳过合成动画">skip</button><button id="leaveLab" aria-label="关闭调香台">×</button></header>
<div class="labGrid"><section class="labStage">
<div id="scene"><canvas width="600" height="690"></canvas><svg id="measureGlass" viewBox="-180 0 360 215" aria-hidden="true">
<defs>
 <clipPath id="measureCore"><path d="M-15 1H15V125A15 15 0 0 1-15 125Z"/></clipPath>
 <linearGradient id="clearWall">
 <stop stop-color="#35424a" stop-opacity=".65"/><stop offset=".032" stop-color="#fff"/>
 <stop offset=".066" stop-color="#677179" stop-opacity=".48"/><stop offset=".104" stop-color="#fff" stop-opacity=".92"/>
 <stop offset=".16" stop-color="#899197" stop-opacity=".22"/><stop offset=".235" stop-color="#fff" stop-opacity=".7"/>
 <stop offset=".34" stop-color="#fff" stop-opacity=".03"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/>
 <stop offset=".79" stop-color="#5a6061" stop-opacity=".09"/><stop offset=".87" stop-color="#fff" stop-opacity=".78"/>
 <stop offset=".92" stop-color="#53616b" stop-opacity=".46"/><stop offset=".97" stop-color="#fff"/>
 <stop offset="1" stop-color="#3e474a" stop-opacity=".72"/></linearGradient>
 <linearGradient id="tubeFoot" x2="0" y2="1">
 <stop stop-color="#fff" stop-opacity="0"/><stop offset=".53" stop-color="#fff" stop-opacity=".75"/>
 <stop offset=".68" stop-color="#697278" stop-opacity=".6"/><stop offset=".82" stop-color="#fff"/>
 <stop offset="1" stop-color="#7d8789" stop-opacity=".8"/></linearGradient>
 <linearGradient id="measureTint" gradientUnits="userSpaceOnUse" x2="0" y2="110"></linearGradient>
</defs>
<g id="glassPose">
 <ellipse rx="18" ry="4" fill="url(#tubeFoot)" stroke="#8b9193" stroke-width=".65"/>
 <g clip-path="url(#measureCore)"><g id="measureFluid">
 <rect x="-180" width="360" height="300" fill="url(#measureTint)"/>
 <ellipse rx="16" ry="2.4" fill="currentColor" opacity=".47"/>
 <path d="M-180 0H180" stroke="currentColor" stroke-width="1.5" opacity=".55"/><path d="M-180 1H180" stroke="white" opacity=".84"/>
 </g></g>
 <path d="M-18 0Q-16 4 -18 9V125A18 19 0 0 0 18 125V9Q16 4 18 0" fill="url(#clearWall)" stroke="#57636a" stroke-width=".65" stroke-opacity=".58"/>
 <path d="M-17 121Q0 149 17 121Q18 145 0 145Q-18 145 -17 121" fill="url(#tubeFoot)"/>
 <path d="M-14 8V125A14 14 0 0 0 14 125V8" fill="none" stroke="white" opacity=".62"/>
 <path d="M-10 9V109M-10 114V122Q-10 132 -4 134" fill="none" stroke="white" stroke-linecap="round" stroke-width="1.7" opacity=".85"/>
 <path d="M-18 3Q0 10 18 3M-18 6Q0 13 18 6" fill="none" stroke="#fff" stroke-width="1.1"/>
 <ellipse rx="19" ry="4.1" fill="none" stroke="url(#clearWall)" stroke-width="3.6"/>
 <ellipse rx="19.6" ry="4.4" fill="none" stroke="#606869" stroke-width=".55"/>
 <ellipse rx="17.5" ry="3.5" fill="none" stroke="white" stroke-width="1.15"/>
</g></svg><span id="inTube"></span>
<div id="flask"></div></div>
<output id="weight"></output><button id="linkSong">导入歌曲</button></section>
<section class="labControls">
<div id="toolsLab">
<div id="labModes"><button id="fastMode">快速调香</button><button id="handMode">手工调香</button></div>
<div id="quickLab"><div id="moods"></div>
<p>每次加减 1%，其余香材按比例调整。点击数字可直接输入占比。</p>
<select id="moreLab" aria-label="加入其他香材"></select></div>
<div id="handLab"><nav></nav>
<div id="botanicsLab" aria-label="按香调选择香材"></div><select hidden id="raw" aria-label="选择香材"></select>
<div id="doseSteps"></div><div class="dose"><button id="doseMinus" aria-label="减少剂量">−</button><input type="number" id="grams" aria-label="剂量（克）" value="0.100" min="0.001" max="10" step="0.001"> g <button id="dosePlus" aria-label="增加剂量">＋</button><button id="addLab">点击 / 长按倒入</button></div><div id="spaceLab"><span></span><button id="fillLab">等比补满 10 g</button></div>
<div id="adviceLab"></div></div></div>
<div id="finishedLab" hidden><h2></h2><p></p><button id="exportLab">下载配方</button></div>
<div id="blendSample" hidden><i></i><span></span></div><div id="ratios"></div><div id="ledger"></div>
<div id="labMsg" role="status"></div>
<footer><button id="undoLab">撤销</button><button id="redoLab">重做</button><button id="restoreLab">恢复原配方</button><button id="clearLab">清空</button><button id="blendLab">合成调香</button></footer>
<div id="labEnd" hidden><button id="backLab">继续调配</button><button id="repeatLab">重播动画</button><button id="cardLab">编辑海报</button></div>
</section></div>`
document.body.append(d)
const q=s=>d.querySelector(s),id=s=>q('#'+s),labels=['前调','中调','后调'],raw=id('raw'),grams=id('grams'),msg=id('labMsg'),scene=id('scene'),canvas=q('canvas')
let reference=[],tip=""
let layer=0,log=[],items=[],total=0,rgb=[],leaders=[],title='',frame,ideas=[],busy=false
// Clone the gallery artwork after melt.js has installed its open neck and rim.
const bottle=document.querySelector('.work-slide .atelier').cloneNode(true)
for(const node of bottle.querySelectorAll('[id]')){
 const old=node.id
 node.id='lab-'+old
 for(const el of bottle.querySelectorAll('[clip-path],[filter],[fill]')){
  for(const key of ['clip-path','filter','fill'])
   if(el.getAttribute(key)==='url(#'+old+')')el.setAttribute(key,'url(#lab-'+old+')')
 }
}
id('flask').append(bottle)
const water=bottle.querySelector('path[fill^="url(#lab-water"]'),surface=water.nextElementSibling
const stream=surface.nextElementSibling,stops=bottle.querySelectorAll('[id^="lab-water"] stop')
const tint=id('measureTint')
for(const stop of stops)tint.append(stop.cloneNode(true))
function shadeGlass(target,color){
 const channels=color.map(Math.round)

 ;[6,16,0,-16].forEach((delta,i)=>{
  const shade='rgb('+channels.map(c=>Math.min(255,Math.max(0,c+delta)))+')'
  target[i].setAttribute('stop-color',shade)
 })
}
const node=(name,attrs,parent)=>{
 const n=document.createElementNS(bottle.namespaceURI,name)
 for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v)
 parent.append(n);return n
}
const clip=node('clipPath',{id:'lab-cavity'},bottle.querySelector('defs'))
node('path',{d:'M922 305H1305L1301 682Q1299 754 1240 758H989Q929 755 925 682Z'},clip)
const pool=node('g',{'clip-path':'url(#lab-cavity)'},water.parentNode)
water.before(pool);pool.append(water,surface)
const submerged=node('clipPath',{id:'lab-submerged'},bottle.querySelector('defs'))
const boundary=node('path',{},submerged)
const clouds=node('g',{'clip-path':'url(#lab-submerged)'},pool)
const plumes=[-1,1].map(()=>node('path',{fill:'none','stroke-linecap':'round'},clouds))
const rings=[0,1].map(()=>node('ellipse',{cx:1114,fill:'none',stroke:'white','stroke-width':2},pool))
const outside=node('clipPath',{id:'lab-above-neck'},bottle.querySelector('defs'))
node('rect',{x:1020,y:68,width:190,height:172},outside)
const jet=node('path',{fill:'none','stroke-linecap':'round'},bottle)
const glint=node('path',{fill:'none',stroke:'white','stroke-width':2},bottle)
for(const el of [jet,glint])el.setAttribute('clip-path','url(#lab-above-neck)')
const diffusion=node('filter',{id:'lab-diffuse',x:'-200%',y:'-80%',width:'500%',height:'260%'},bottle.querySelector('defs'))
node('feGaussianBlur',{stdDeviation:12},diffusion)
clouds.setAttribute('filter','url(#lab-diffuse)')
stream.setAttribute('fill','none')
const easeLab=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}
const toRGB=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
// Approximate transmission in three linear-light bands at a fixed optical depth.
const absorbance=scentLibrary.map(a=>toRGB(a.color).map(byte=>{
 const c=byte/255
 return -Math.log(Math.max(1e-6,c<=.04045?c/12.92:((c+.055)/1.055)**2.4))
}))
function mixture(entries){
 const sum=[0,0,0]
 let weight=0
 for(const [a,w] of entries){
  weight+=w
  for(let k=0;k<3;k++)sum[k]+=w*absorbance[a.id][k]
 }
 if(!weight)return [0,0,0]
 return sum.map(v=>{
  const c=Math.exp(-v/weight)
  return Math.round(255*(c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055))
 })
}
function liquid(m,color,t=0,power=0,ink='',fall=1,tail=0,wave=power){
 const y=758-392*m/10000
 const tilt=wave*9*Math.sin(t*11),crest=wave*7*Math.cos(t*16)
 const tone=n=>'rgb('+color.map(v=>Math.min(255,Math.max(0,Math.round(v+n))))+')'
 shadeGlass(stops,color)
 const sample=id('blendSample')
 sample.hidden=!m
 const hex='#'+color.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase()
 sample.firstElementChild.style.backgroundColor=hex
 sample.lastElementChild.textContent='瓶中颜色';sample.title=hex
 pool.style.opacity=m>0?1:0
 water.style.opacity=1
 water.setAttribute('d','M919 '+(y-tilt)+' Q1015 '+(y+crest)+' 1114 '+(y+power*7)+' T1309 '+(y+tilt)+' V765H919Z')
 surface.setAttribute('cy',y+2);surface.setAttribute('rx',192)
 surface.setAttribute('transform','rotate('+tilt*.29+' 1114 '+y+')')
 surface.style.fill=tone(0);surface.style.opacity=.86
 bottle.querySelector('image').style.opacity=.63+.15*m/10000
 const at=u=>[1114+3*Math.sin(t*17+u*7)*Math.sin(Math.PI*u),(ink?lipY:135)+(y-(ink?lipY:135))*u]
 const path=Array.from({length:23},(_,i)=>(i?'L':'M')+at(tail+(fall-tail)*i/22)).join('')
 for(const el of [jet,glint,stream]){
  el.setAttribute('d',path)
  el.style.opacity=power*(el===jet ? .86 : el===stream ? .52 : .78)
 }
 jet.setAttribute('stroke',ink||tone(0));jet.setAttribute('stroke-width',8+2*Math.sin(t*18))
 glint.setAttribute('transform','translate(-2 0)')
 stream.setAttribute('stroke',ink||tone(0))
 boundary.setAttribute('d',water.getAttribute('d'))
 const spread=easeLab((t-.5)/1.35)
 const depth=Math.min(126,(758-y)*.76)
 const reach=30+spread*140
 plumes.forEach((plume,i)=>{
  const side=i?1:-1
  const bend=side*(.38+.14*Math.sin(8*t+i))
  plume.setAttribute('d','M1114 '+y+' c'+[bend*reach,depth*.45,side*reach*.15,depth,side*reach*.84,depth*.78]+' s'+[side*reach*.1,-depth*.72,-side*reach*.08,-depth*.36])
  plume.setAttribute('stroke',ink||tone(0))
  plume.setAttribute('stroke-width',14+42*spread)
 })
 clouds.style.opacity=ink ? .7*wave*easeLab((t-.5)/.22) : 0
 rings.forEach((ring,i)=>{
 const r=(Math.max(t,0)*1.9+i*.5)%1
 ring.setAttribute('cy',y+5);ring.setAttribute('rx',150*r);ring.setAttribute('ry',11*r)
 ring.style.opacity=wave*(1-r)
 })
}
function choose(i,x){
 if(busy)return
 layer=i
 for(const b of q('nav').children)b.setAttribute('aria-pressed',b.textContent===labels[i])
 raw.replaceChildren(...scentLibrary.filter(a=>a.layer===i).map(a=>new Option(a.name+'　'+a.en,a.id)))
 const pick=x||scentLibrary.find(a=>a.layer===i&&ideas.includes(a.name))
 if(pick)raw.value=pick.id
 raw.onchange()
 const shelf=id('botanicsLab')
 shelf.replaceChildren(...Array.from(raw.options,o=>{
  const a=scentLibrary[o.value]
  const b=action(a.name,()=>{raw.value=a.id;raw.onchange();markMaterial()})
  b.dataset.material=a.id
  b.title=a.note
  return b
 }))
 markMaterial()
}
function markMaterial(){
 const shelf=id('botanicsLab')
 for(const b of shelf.children){
  const active=b.dataset.material===raw.value
  b.setAttribute('aria-pressed',active)
  if(active)pourButton.title=aHint(b.textContent)
  if(active&&shelf.clientHeight){
   const top=b.offsetTop
   if(top<shelf.scrollTop||top+b.offsetHeight>shelf.scrollTop+shelf.clientHeight)shelf.scrollTop=top
  }
 }
}
function aHint(name){return '点击按所选剂量倒入'+name+'，长按每秒倒入 1 g，松手即停'}
labels.forEach((v,i)=>{const b=document.createElement('button');b.textContent=v;b.onclick=()=>choose(i);q('nav').append(b)})
// The free surface stays horizontal as the glass turns around its lower lip.
const pose=id('glassPose'),fluid=id('measureFluid')
let loaded=0,lipY=167,drift=0
function tube(left,turn=0){
 const level=.74*left
 const slope=level>.5?30*(1-level)/132:7.5/(132*Math.max(.035,level) )
 const angle=(1-turn)*7+turn*(90-Math.atan(slope)*180/Math.PI+76*easeLab((.12-level)/.12))
 const rad=angle*Math.PI/180
 const x=(1-turn)*9-15*Math.cos(rad)*turn
 const y=24+drift*(1-turn)+turn*(166-15*Math.sin(rad)-24)-26*Math.sin(turn*Math.PI)
 lipY=68+(y+15*Math.sin(rad)-140)/.4
 pose.setAttribute('transform','translate('+x+' '+y+') rotate('+angle+')')
 // Solve the volume below a horizontal plane across the cylindrical bore.
 let low=-160,high=160
 const sin=Math.sin(rad),cos=Math.cos(rad)
 for(let i=0;i<13;i++){
  const h=(low+high)/2
  let sum=0
  for(let j=0;j<40;j++){
   const u=-15+(j+.5)*.75,end=125+Math.sqrt(225-u*u)
   const hit=(h-u*sin)/(cos||1e-8)
   const part=Math.max(0,Math.min(1,hit/end))
   sum+=cos>0?1-part:part
  }
  if(sum/40>level)low=h
  else high=h
 }
 tint.setAttribute('y2',Math.max(2,Math.max(0,132*cos)+15-high))
 fluid.setAttribute('transform','rotate('+(-angle)+') translate(0 '+high+')')
 fluid.style.opacity=left>0?1:0
 id('inTube').style.whiteSpace='pre-line';id('inTube').textContent=scentLibrary[raw.value].name+'\n'+mass(Math.round(loaded*left))+' g'
}
function measure(){
 if(busy)return
 loaded=grams.checkValidity()?Math.round(grams.valueAsNumber*1000)||0:0
 tube(loaded?1:0)
}
grams.oninput=()=>{measure();syncDose()}
function syncDose(){
 for(const b of id('doseSteps').children)b.setAttribute('aria-pressed',Number(b.dataset.grams)===grams.valueAsNumber)
}
function dose(mg){
 grams.value=mass(Math.max(1,Math.min(10000,mg)))
 grams.oninput()
}
for(const n of [.1,.2,.5,1,2]){
 const b=action(n+' g',()=>dose(n*1000))
 b.dataset.grams=n
 id('doseSteps').append(b)
}
id('doseMinus').onclick=()=>dose(Math.round((grams.valueAsNumber||0)*1000)-100)
id('dosePlus').onclick=()=>dose(Math.round((grams.valueAsNumber||0)*1000)+100)
id('fillLab').onclick=()=>{if(!busy&&total&&total<10000)commit(balance(items,10000),'已按比例补满 10 g')}
syncDose()
function handRow(a,w){
 const row=document.createElement('div')
 row.className='handRow'
 const pick=action(a.name,()=>choose(a.layer,a))
 pick.style.borderLeft='3px solid '+a.color
 const amount=document.createElement('span')
 amount.textContent=mass(w)+' g'
 function setWeight(next){
  if(busy)return
  commit(items.filter(([b])=>b!==a).concat(next?[[a,next]]:[]))
 }
 const minus=action('−',()=>setWeight(Math.max(0,w-100)),'减少'+a.name+' 0.1 克')
 const plus=action('＋',()=>setWeight(w+Math.min(100,10000-total)),'增加'+a.name+' 0.1 克')
 plus.disabled=total===10000
 minus.title='减少 0.1 g';plus.title='增加 0.1 g'
 row.append(pick,minus,amount,plus,action('×',()=>setWeight(0),'移除'+a.name))
 return row
}
raw.onchange=()=>{const a=scentLibrary[raw.value];d.style.setProperty('--drop',a.color);shadeGlass(tint.children,toRGB(a.color));measure();msg.textContent=''}
const mass=n=>(n/1000).toFixed(3)

let quick=true
const history=[],future=[]
function remember(){
 future.length=0
 history.push(items.slice())
 if(history.length>100)history.shift()
}
function commit(rows,notice=''){
 if(busy)return
 remember()
 log=rows
 update()
 if(notice)msg.textContent=[notice,msg.textContent].filter(Boolean).join(' · ')
}
// Allocate whole milligrams by largest remainder, retaining each nonzero ingredient.
function balance(rows,target){
 if(!rows.length)return []
 const sum=rows.reduce((n,[,w])=>n+w,0)
 const parts=rows.map(([a,w])=>{
  const exact=w*target/sum
  return {a,exact,n:Math.max(1,Math.floor(exact))}
 })
 let left=target-parts.reduce((n,p)=>n+p.n,0)
 while(left){
  const step=Math.sign(left)
  const candidates=parts.filter(p=>step>0||p.n>1)
  const pick=candidates.sort((a,b)=>step*((b.exact-b.n)-(a.exact-a.n)))[0]
  pick.n+=step
  left-=step
 }
 return parts.map(p=>[p.a,p.n])
}
function adjust(a,w){
 const rest=items.filter(([b])=>b!==a)
 const capacity=total||10000
 if(rest.length>=capacity&&w>0){
  msg.textContent='剩余用量不足，请先在手工调香中增加总量。'
  return
 }
 if(!rest.length&&total&&w>0){
  update();msg.textContent='只有一种香材时占比为 100%，请先加入其他香材。';return
 }
 const next=rest.length?Math.min(capacity-rest.length,Math.max(0,w)):w>0?capacity:0
 const rows=balance(rest,capacity-next)
 if(next)rows.push([a,next])
 commit(rows,next?a.name+' 调至 '+percent(next)+'%':'已移除'+a.name)
}
const percent=w=>Number((100*w/total).toFixed(2))
function action(label,fn,name=label){
 const b=document.createElement('button')
 b.type='button';b.textContent=label;b.onclick=fn;b.setAttribute('aria-label',name)
 return b
}
const moods={'清新一点':'佛手柑','温暖一点':'琥珀','甜一点':'香草','少一点甜':'青柠','花香更浓':'茉莉','木质更浓':'雪松'}
for(const [label,name] of Object.entries(moods)){
 id('moods').append(action(label,()=>{
  const a=scentLibrary.find(x=>x.name===name)
  const step=Math.max(1,Math.round(total*.05))
  if(label==='少一点甜'){
   const sweet=items.filter(([b])=>['香草','零陵香豆','黄桃','蜜橘','甜橙','杏仁','可可'].includes(b.name))
   const dry=items.filter(row=>!sweet.includes(row))
   if(sweet.length&&dry.length){
    const sum=sweet.reduce((n,[,w])=>n+w,0)
    const cut=Math.min(step,sum-sweet.length)
    commit([...balance(sweet,sum-cut),...balance(dry,total-sum+cut)],'已调低 '+sweet.map(([b])=>b.name).join('、'))
    return
   }
  }
  adjust(a,(items.find(([b])=>a===b)?.[1]||0)+step)
 }))
}
function options(select,current){
 select.replaceChildren()
 if(!current)select.add(new Option('＋ 加入其他香材',''))
 for(const a of scentLibrary){
  if(a!==current&&items.some(([b])=>a===b))continue
  select.add(new Option(a.name+' · '+labels[a.layer],a.id,false,a===current))
 }
}
id('moreLab').onchange=e=>adjust(scentLibrary[e.target.value],Math.max(1,Math.round(total*.05)))
function quickRow(a,w){
 const row=document.createElement('div')
 row.className='quickRow'
 const select=document.createElement('select')
 options(select,a)
 select.setAttribute('aria-label','替换'+a.name)
 select.onchange=()=>commit(items.map(([b,n])=>[b===a?scentLibrary[select.value]:b,n]))
 const input=document.createElement('input')
 input.type='number';input.min=0;input.max=100;input.step='any';input.value=percent(w)
 input.setAttribute('aria-label',a.name+'占比')
 input.onfocus=()=>input.select()
 input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
 input.onchange=()=>{
  if(!input.value||!input.checkValidity()){input.value=percent(w);return}
  adjust(a,Math.round(total*input.valueAsNumber/100))
 }
 const delta=Math.max(1,Math.round(total/100))
 const dot=document.createElement('i');dot.style.background=a.color
 row.append(dot,select,action('−',()=>adjust(a,Math.max(1,w-delta)),'减少'+a.name),input,'%',action('＋',()=>adjust(a,w+delta),'增加'+a.name),action('×',()=>adjust(a,0),'移除'+a.name))
 return row
}
function mode(fast){
 if(busy)return
 quick=fast
 update()
}
id('fastMode').onclick=()=>mode(true)
id('handMode').onclick=()=>mode(false)
id('restoreLab').onclick=()=>commit(entriesFor(reference),'已恢复建议配方')
const halve=action('等比减半',()=>commit(balance(items,5000)))
function advise(){
 const box=id('adviceLab')
 if(!reference.length){
  tip=ideas.length?'参考香调　'+ideas.join('、'):''
  box.textContent=tip;return
 }
 const weights=new Map(items.map(([a,w])=>[a.name,w]))
 const diff=reference.map(r=>({...r,gap:r.mg-(weights.get(r.name)||0)}))
 const missing=diff.filter(r=>r.gap>0).sort((a,b)=>b.gap-a.gap)[0]
 const extra=items.map(([a,w])=>({name:a.name,over:w-(reference.find(r=>r.name===a.name)?.mg||0)})).sort((a,b)=>b.over-a.over)[0]
 tip=extra?.over>0?extra.name+'比试调方案多 '+mass(extra.over)+' g':missing?'建议加入'+missing.name+' '+mass(missing.gap)+' g':'已调足 10 g'
 box.textContent=tip+'　'
 if(total===10000)box.append(halve)

}
function update(){
 const sums=new Map()
 for(const [a,w] of log)sums.set(a,(sums.get(a)||0)+w)
 items=[...sums].sort((a,b)=>b[1]-a[1])
 total=items.reduce((s,x)=>s+x[1],0)
 if(items.length)window.keepBlend?.(items.map(([a,mg])=>({name:a.name,mg})),reference)
 rgb=mixture(items)
 d.style.setProperty('--blend','rgb('+rgb+')')
 liquid(total,rgb);bottle.setAttribute('aria-label','银盖玻璃香水瓶，已加入 '+mass(total)+' 克')
 id('weight').textContent=mass(total)+' g　容量 10 g'
 leaders=[]
 const fast=quick&&!id('toolsLab').hidden
 const visibleRows=!id('toolsLab').hidden?[...items].sort(([a],[b])=>a.layer-b.layer||a.id-b.id):items
 id('ratios').replaceChildren(...labels.map((v,i)=>{
 const group=items.filter(([a])=>a.layer===i)
 leaders.push(group[0]?.[0].name)
 const b=document.createElement('button')
 b.textContent=v+' '+(100*group.reduce((s,x)=>s+x[1],0)/(total||1)).toFixed(1)+'%'
 b.onclick=()=>{if(fast)id('ledger').children[visibleRows.findIndex(([a])=>a.layer===i)]?.scrollIntoView({block:'nearest'});else if(!busy&&!id('toolsLab').hidden)choose(i)}
 return b
 }))
 d.classList.toggle('quick',fast)
 id('quickLab').hidden=!fast
 id('handLab').hidden=fast
 d.classList.toggle('hand',!fast&&!id('toolsLab').hidden)
 if(!fast)markMaterial()
 id('redoLab').disabled=!future.length
 id('fillLab').disabled=!total||total===10000
 id('addLab').disabled=total===10000
 q('#spaceLab span').textContent=total===10000?'已满瓶，可直接减量':'剩余 '+mass(10000-total)+' g'
 id('fastMode').setAttribute('aria-pressed',quick)
 id('handMode').setAttribute('aria-pressed',!quick)
 id('clearLab').hidden=fast
 id('restoreLab').hidden=!reference.length
 options(id('moreLab'))
 id('ledger').replaceChildren(...visibleRows.map(([a,w])=>{
 if(fast)return quickRow(a,w)
 if(!id('toolsLab').hidden)return handRow(a,w)
 const b=document.createElement('button')
 b.innerHTML='<i style="background:'+a.color+'"></i>'+a.name+'　'+labels[a.layer]+'<span>'+mass(w)+' g　'+(100*w/total).toFixed(1)+'%</span>'
 b.onclick=()=>{if(!busy&&!id('toolsLab').hidden)choose(a.layer,a)}
 return b
 }))
 advise()
 id('undoLab').disabled=!history.length;id('clearLab').disabled=!total
 id('blendLab').disabled=!leaders.every(Boolean);id('blendLab').title=leaders.every(Boolean)?'':'还需加入'+labels.filter((_,i)=>!leaders[i]).join('、')
 msg.textContent=fast?id('blendLab').title:''
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const pourButton=id('addLab')
let press=null
pourButton.oncontextmenu=e=>e.preventDefault()
pourButton.onpointerdown=e=>{
 if(busy||press||!e.isPrimary||e.button!==0||total>=10000)return
 pourButton.setPointerCapture(e.pointerId)
 const a=scentLibrary[raw.value],room=10000-total
 press={pointer:e.pointerId,a,w:0,timer:setTimeout(()=>{
  busy=true
  d.classList.add('pouring')
  loaded=room
  const start=performance.now()
  function stream(now){
   const t=(now-start)/1000
   const w=press.w=Math.min(room,Math.max(1,Math.round(t*1000)))
   tube(1-w/room,1)
   liquid(total+w,mixture([...items,[a,w]]),t,1,a.color)
   id('weight').textContent=mass(total+w)+' g　容量 10 g'
   pourButton.textContent='已倒入 '+mass(w)+' g'
   if(w===room)stopPress()
   else frame=requestAnimationFrame(stream)
  }
  stream(start)
 },320)}
}
function stopPress(e){
 if(!press||e?.pointerId!=null&&e.pointerId!==press.pointer)return
 const {a,w,timer}=press
 press=null
 clearTimeout(timer)
 if(w){
  cancelAnimationFrame(frame)
  endPour()
  commit([...items,[a,w]],a.name+' 已倒入 '+mass(w)+' g')
 }else if(e?.type==='pointerup')pourDose()
}
pourButton.onpointerup=pourButton.onpointercancel=pourButton.onlostpointercapture=stopPress
window.addEventListener('blur',stopPress)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPress()})
pourButton.onclick=e=>{if(!e.detail&&!press)pourDose()}
function pourDose(){
 if(busy||total===10000)return
 const w=Math.min(10000-total,Math.round(grams.valueAsNumber*1000)),a=scentLibrary[raw.value]
 if(!grams.checkValidity()||!w||total+w>10000){msg.textContent='最小剂量 0.001 g，剩余容量 '+mass(10000-total)+' g';return}
 if(reduced.matches){commit([...items,[a,w]]);return}
 const before=total,added=toRGB(a.color),start=performance.now()
 const transform=getComputedStyle(id("measureGlass")).transform;drift=transform==="none"?0:new DOMMatrix(transform).m42;loaded=w;remember();log.push([a,w]);busy=true
 d.classList.add('pouring');id('addLab').textContent='倾倒中…'
 id('toolsLab').inert=true
 function pour(now){
  const t=(now-start)/(location.search.includes("demo")?1350:450)
  if(t>.4)drift=0
  const f=easeLab((t-.5)/.92),m=before+w*f
  tube(1-easeLab((t-.39)/1.03),easeLab(t/.39)*(1-easeLab((t-1.45)/.54)))
  const blended=w*f*easeLab((t-.5)/1.42)
  const color=before?mixture([...items,[a,blended]]):added
  const power=easeLab((t-.38)/.08)*(1-easeLab((t-1.36)/.08))
  const wave=easeLab((t-.46)/.13)*(1-easeLab((t-1.32)/.68))
  liquid(m,color,t,power,a.color,easeLab((t-.39)/.11),easeLab((t-1.2)/.23),wave)
  id('weight').textContent=mass(m)+' g　容量 10 g'
  if(t<2){frame=requestAnimationFrame(pour);return}
  endPour();update()
 }
 pour(start)
}
id('undoLab').onclick=()=>{if(!busy&&history.length){future.push(items.slice());log=history.pop();update()}}
id('redoLab').onclick=()=>{if(!busy&&future.length){history.push(items.slice());log=future.pop();update()}}
id('clearLab').onclick=()=>{if(!busy)commit([])}
function editing(){
 cancelAnimationFrame(frame)
 d.classList.remove('done','melting');measure()
 id('toolsLab').hidden=q('footer').hidden=false
 id('finishedLab').hidden=id('labEnd').hidden=canvas.hidden=true
 update()
}
function completeBlend(){
 cancelAnimationFrame(frame)
 canvas.hidden=true;d.classList.add('done');liquid(total,rgb);id('finishedLab').hidden=id('labEnd').hidden=false
}
id('skipLab').onclick=()=>{completeBlend();id('cardLab').focus({preventScroll:true})}
function finish(event){
 const skipMotion=reduced.matches&&event?.currentTarget!==id("repeatLab")
 if(busy||!leaders.every(Boolean))return
 cancelAnimationFrame(frame)
 msg.textContent=''; title=items[0][0].name+'与'+items.find(([a])=>a.layer!==items[0][0].layer)[0].name
 q('h2').textContent=title
 q('#finishedLab p').textContent=leaders[0]+'开场，'+leaders[1]+'在中段展开，最后留下'+leaders[2]+'的尾韵。'
 id('toolsLab').hidden=q('footer').hidden=true;update()
 id('finishedLab').hidden=id('labEnd').hidden=true
 d.scrollTop=0
 d.classList.remove('done')
 d.classList.add('melting');liquid(0,rgb)
 const art=musicArt(),disc=pressRecord(art,'rgb('+rgb+')',552)
 const jet=scentMelt(canvas,()=>disc,(delta=0,alpha=1)=>'rgba('+rgb.map(v=>Math.max(0,Math.min(255,v+delta)))+','+alpha+')')
 const start=performance.now()
 canvas.hidden=false
 function tick(now){
 const elapsed=(now-start)/1000
 if(!skipMotion&&elapsed<2.1){
  const g=canvas.getContext('2d'),u=easeLab(elapsed/1.6),v=easeLab((elapsed-1.4)/.7)
  g.clearRect(0,0,600,690)
  g.save()
  g.translate(300,300);g.scale(.57+.43*v,.57+.43*v)
  g.translate(208*u*(1-v),0);g.rotate((u-1)*1.8)
  g.drawImage(disc,-276,-276);g.restore()
  g.save();g.globalAlpha=1-v
  const left=137-136*u-325*v
  g.shadowColor='#13100e55';g.shadowBlur=12
  if(art)g.drawImage(art,left,137,326,326)
  else{g.fillStyle='rgb('+rgb+')';g.fillRect(left,137,326,326)}
  g.restore();frame=requestAnimationFrame(tick);return
 }
 const t=skipMotion?5:elapsed-2.1,f=Math.max(0,Math.min(1,(t-.87)/3.51)),p=f*f*(3-2*f)
 if(t<4.5){jet(Math.max(0,t),p);liquid(total*p,rgb,t,easeLab((t-.85)*6)*easeLab((4.42-t)*5),'',1,.18);frame=requestAnimationFrame(tick)}
 else completeBlend()
 }
 tick(start)
}
id('repeatLab').onclick=id('blendLab').onclick=finish
id('exportLab').onclick=()=>{
 const rows=['香调,香材,重量(g),占比(%),千分份数',...items.map(([a,w])=>[labels[a.layer],a.name,mass(w),(100*w/total).toFixed(3),(1000*w/total).toFixed(3)].join(','))]
 const a=document.createElement('a')
 a.download=title+'-虚拟配方.csv'
 a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.join('\r\n')],{type:'text/csv;charset=utf-8'}))
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
id('backLab').onclick=editing
id('leaveLab').onclick=()=>d.close()
function endPour(){id("addLab").textContent="点击 / 长按倒入";drift=0;busy=false;measure();d.classList.remove('pouring');id('toolsLab').inert=false}
d.onclose=()=>{stopPress();cancelAnimationFrame(frame);endPour()}
const modalOpen=()=>document.querySelector('.song-modal').classList.contains('is-open')
id('linkSong').onclick=()=>{d.close();if(modalOpen())document.getElementById('again').click();else document.querySelector('.begin-button').click()}
id('cardLab').onclick=()=>{
 d.close()
 if(!modalOpen()){
 if(musicArt()&&!document.getElementById('compose').hidden)resumeSong()
 else if(window.resumeBench)window.resumeBench();else{document.querySelector('.begin-button').click();document.getElementById('manual').click()}
}
 applyFormula(leaders,title,'#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join(''),items.map(([a,mg])=>({name:a.name,mg})),tip,reference)
}
const entriesFor=rows=>rows.map(r=>[scentLibrary.find(a=>a.name===r.name),r.mg])
window.recipeTint=rows=>'#'+mixture(entriesFor(rows)).map(v=>v.toString(16).padStart(2,'0')).join('')
window.restoreMixer=(rows,base)=>{
 log=entriesFor(rows);reference=base;history.length=future.length=0
}
window.openMixer=(x,names=[],recipe=[],adopt=false)=>{
 if(recipe.length&&recipe!==reference&&log.length){
  if(!confirm('用这次的歌曲配方替换调香台里的配方？取消可保留现有调配。'))return
  log=entriesFor(recipe)
 }else if(recipe.length&&!log.length&&recipe!==reference)log=entriesFor(recipe)
 if(adopt&&recipe===reference)commit(entriesFor(recipe))
 if(recipe!==reference&&(recipe.length||reference.length))history.length=future.length=0
 quick=!!recipe.length
 reference=recipe
 ideas=names
 id('linkSong').textContent=musicArt()?'更换歌曲':'导入歌曲'
 choose(x?.layer??0,x);editing();d.showModal();markMaterial();d.scrollTop=0
 id('ledger').scrollTop=0
 if(adopt)finish()
 if(quick&&x)q('#ledger input[aria-label="'+x.name+'占比"]')?.focus()
}
const mixDemo=new URLSearchParams(location.search).has('mix-demo')
if(mixDemo||location.search.includes('pour-demo=1')){
 window.addEventListener('load',()=>{
  openMixer()
  grams.value='2.400';measure()
  let timer,stopped=false
  const later=(fn,ms)=>{timer=setTimeout(()=>{if(!stopped&&d.open)fn()},ms)}
  later(()=>{
   id('addLab').click()
   if(mixDemo)later(function next(){
    if(busy)return later(next,100)
    choose(0,scentLibrary[59])
    later(()=>id('addLab').click(),1750)
   },3000)
  },1450)
  for(const event of ['pointerdown','keydown','close'])d.addEventListener(event,()=>{stopped=true;clearTimeout(timer)},{once:true})
 },{once:true})
}
})()



