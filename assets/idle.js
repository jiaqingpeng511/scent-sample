(() => {

  const ns='http://www.w3.org/2000/svg'
  const gallery=document.querySelector('.gallery-stage')
  let playing=true
  const items=[...gallery.querySelectorAll('.work-slide')].map((slide,i)=>{
    const stage=slide.querySelector('.art-composition')
    const bottle=stage.querySelector('.bottle-wrap')
    const svg=bottle.querySelector('.atelier')
    const grooves=document.createElement('span')
    grooves.className='grooves'
    slide.querySelector('.vinyl-disc').append(grooves)
    const gradient=document.createElementNS(ns,'linearGradient')
    gradient.id='glint-'+i
    gradient.setAttribute('gradientUnits','userSpaceOnUse')
    gradient.setAttribute('x2','160')
    gradient.setAttribute('y2','36')
    for(const [offset,opacity] of [[0,0],[.35,.09],[.55,.48],[.68,.12],[1,0]]){
      const stop=document.createElementNS(ns,'stop')
      stop.setAttribute('offset',offset)
      stop.setAttribute('stop-color','white')
      stop.setAttribute('stop-opacity',opacity)
      gradient.append(stop)
    }
    svg.querySelector('defs').append(gradient)
    const gleam=document.createElementNS(ns,'g')
    gleam.style.opacity=0
    for(const part of ['body','cap']){
      const rect=document.createElementNS(ns,'rect')
      rect.setAttribute('x',892);rect.setAttribute('y',68)
      rect.setAttribute('width',444);rect.setAttribute('height',768)
      rect.setAttribute('clip-path','url(#'+part+'-'+slide.dataset.work+')')
      rect.setAttribute('fill','url(#'+gradient.id+')')
      gleam.append(rect)
    }
    svg.append(gleam)
    const button=document.createElement('button')
    button.type='button'
    button.className='motion-toggle'
    button.onclick=()=>{playing=!playing;sync()}
    stage.append(button)
    return {slide,stage,bottle,grooves,gradient,gleam,button,angle:0}
  })
  let visible=true,frame,last=0,clock=0
  function reset(item){
    item.grooves.style.transform=''
    item.angle=0
    item.bottle.style.removeProperty('--float')
    item.bottle.style.removeProperty('--lean')
    item.gleam.style.opacity=0
  }
  const mobile=matchMedia('(max-width: 760px)')
  function tick(now){
    frame=requestAnimationFrame(tick)
    if(now-last<(mobile.matches?48:30))return
    const dt=Math.min(.06,(now-last)/1000)
    last=now;clock+=dt
    for(const item of items){
      const {slide,stage,bottle,grooves,gradient,gleam}=item
      if(!slide.classList.contains('is-active'))continue
      if(stage.classList.contains('pouring')){
        if(item.angle===0 && gleam.style.opacity==='0')continue
        reset(item)
        continue
      }
      item.angle=(item.angle+dt*36+540)%360-180
      grooves.style.transform='rotate('+item.angle+'deg)'
      if(bottle.classList.contains('turning')){gleam.style.opacity=0;continue}
      const phase=clock*1.72
      bottle.style.setProperty('--float',(-bottle.offsetHeight*.052*Math.sin(phase))+'px')
      bottle.style.setProperty('--lean',(2.3*Math.sin(phase+.35))+'deg')
      if(mobile.matches){gleam.style.opacity=0;continue}
      const pos=(clock%5.6)/5.6
      gradient.setAttribute('gradientTransform','translate('+(615+965*pos)+' 350)')
      gleam.style.opacity=Math.sin(pos*Math.PI)
    }
  }
  function sync(){
    cancelAnimationFrame(frame)
    items.forEach(({button})=>{button.dataset.paused=String(!playing);button.ariaLabel=playing?'暂停动效':'播放动效'})
    if(playing && visible && !document.hidden)frame=requestAnimationFrame(tick)
    else items.forEach(reset)
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(gallery)
  sync()

  document.addEventListener('visibilitychange',sync)
})()



