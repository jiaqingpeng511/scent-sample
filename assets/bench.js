const chosenNotes = [null,null,null];
(() => {
  const get=id=>document.getElementById(id);
  const rack=get('rack'), families=get('families'), search=get('find-note');
  const slots=get('slots'), apply=get('use-blend');
  // Shared optical layers, with a separate moving liquid surface for each sample.
  const gradient=(id,stops,vertical=false)=>'<linearGradient id="'+id+'" '+(vertical?'x2="0" y2="1"':'')+'>'+
    stops.map(([offset,c,a=1])=>'<stop offset="'+offset+'" stop-color="'+c+'" stop-opacity="'+a+'"/>').join('')+'</linearGradient>';
  rack.insertAdjacentHTML('beforebegin',`
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
      ${gradient('tube-wall',[[0,'#687479'],[.035,'#eff2f2'],[.07,'#98a5a8'],[.12,'#e6e9ea'],[.2,'#fff'],[.45,'#f8faf9'],[.7,'#e3e7e8'],[.84,'#bcc4c6'],[.9,'#fafafa'],[.965,'#828b8d'],[1,'#eef1f1']])}
      ${gradient('tube-light',[[0,'#142221',.42],[.05,'#fff',.6],[.11,'#30342b',.14],[.18,'#fff',.57],[.27,'#fff',.15],[.5,'#fff',0],[.79,'#232923',.085],[.9,'#fff',.35],[1,'#0b191e',.26]])}
      ${gradient('tube-depth',[[0,'#fff',.44],[.53,'#fff',0],[.84,'#443931',.025],[.98,'#242825',.17],[1,'#fff',.5]],true)}
      ${gradient('tube-base',[[0,'#475153'],[.14,'#e3e6e4'],[.27,'#fff'],[.65,'#a9b1af'],[.8,'#646d70'],[1,'#fafafa']],true)}
      ${gradient('tube-glint',[[0,'white',0],[.5,'white',.78],[1,'white',0]])}
      <clipPath id="tube-inside"><path d="M15 82Q50 89 85 82V344C85 390 15 390 15 344Z"/></clipPath>
      <clipPath id="tube-outline"><path d="M10 12Q50 3 90 12V354C90 408 10 408 10 354Z"/></clipPath>
    </defs></svg>`);
  const glass=`<span class="vial" aria-hidden="true">
    <svg viewBox="0 0 100 400" class="sample-glass">
      <path d="M10 79Q10 70 25 68H75Q90 70 90 79V354C90 408 10 408 10 354Z" fill="url(#tube-wall)" stroke="#889496"/>
      <path d="M12 350C13 402 87 402 88 350Q83 379 50 379T12 350" fill="url(#tube-base)"/>
      <g clip-path="url(#tube-inside)">
        <g class="sample-fluid"><g class="liquid-swell">
          <rect x="-5" y="163" width="110" height="320" fill="currentColor" opacity=".34"/>
          <ellipse cx="50" cy="163" rx="44" ry="5" fill="currentColor" stroke="currentColor" stroke-width="1.2" opacity=".53"/>
          <ellipse cx="50" cy="162" rx="42" ry="3.6" fill="#fff" opacity=".35"/>
          <path d="M17 164Q50 172 83 164" fill="none" stroke="#fff" opacity=".8"/></g>
        </g>
        <path d="M15 85H85V380H15Z" fill="url(#tube-light)"/>
        <path d="M15 85H85V380H15Z" fill="url(#tube-depth)"/>
      </g>
      <path d="M14 85V350Q15 385 50 388M87 94V344" fill="none" stroke="#fff" stroke-width="2"/>
      <path d="M24 92L24 342Q24 361 32 366" fill="none" stroke="#fff" stroke-width="4" opacity=".64"/>
      <path d="M10 77Q48 85 90 77L89 88Q47 82 11 88Z" fill="url(#tube-base)" opacity=".6"/>
      <path d="M12 11C12 1 88 1 88 11V73Q50 81 12 73Z" fill="url(#silver-0)" stroke="#888d8f"/>
      <ellipse cx="50" cy="10" rx="37.5" ry="5.4" fill="url(#tube-base)" stroke="#fafafa" stroke-width="1.2"/>
      <path d="M13 71Q50 78 87 71" stroke="#fff" stroke-width="1.5" fill="none"/>
      <g clip-path="url(#tube-outline)"><rect class="turn-light" x="-12" y="0" width="24" height="400" fill="url(#tube-glint)" opacity="0"/><rect class="tube-gleam" x="-48" y="0" width="34" height="400" fill="url(#tube-glint)"/></g>
    </svg>
  </span>`;
  const layers=['前调','中调','后调'];
  let family='全部', layer=-1;
  const make=(label,action)=>{
    const b=document.createElement('button');
    b.textContent=label;
    b.onclick=action;
    return b;
  };
  for(const name of ['全部',...scentFamilies]){
    families.append(make(name,()=>{
      family=name;layer=-1;search.value='';render();
    }));
  }
  function refresh(){
    slots.replaceChildren();
    chosenNotes.forEach((item,i)=>{
      const b=make(layers[i],()=>{layer=layer===i?-1:i;family='全部';search.value='';render()});
      b.classList.toggle('filtering',layer===i);
      const value=document.createElement('strong');
      value.textContent=['建议 2–5 种','建议 3–8 种','建议 2–6 种'][i];
      b.append(value);
      slots.append(b);
    });
    for(const b of rack.children){
      if(!b.dataset.id)continue;
      const item=scentLibrary[b.dataset.id], on=chosenNotes[item.layer]===item;
      b.setAttribute('aria-pressed',on);
      b.querySelector('.pick').textContent=layers[item.layer];
    }
    apply.onclick=()=>openMixer();
  }
  function render(){
    for(const b of families.children)b.setAttribute('aria-pressed',layer<0&&b.textContent===family);
    rack.replaceChildren();
    const query=search.value.trim().toLowerCase();
    const list=scentLibrary.filter(x=>(family==='全部'||x.family===family)&&(layer<0||x.layer===layer)&&
      [x.name,x.en,x.family,layers[x.layer]].some(v=>v.toLowerCase().includes(query)));
    if(!query && family==='全部' && layer<0){
      const opening=[0,14,18,37,6,25,54,15];
      list.sort((a,b)=>(opening.includes(a.id)?opening.indexOf(a.id):100+a.id)-(opening.includes(b.id)?opening.indexOf(b.id):100+b.id));
    }
    for(const x of list){
      const b=make('',()=>{
        openMixer(x);
        refresh();
      });
      b.dataset.id=x.id;
      b.className='specimen';
      b.style.setProperty('--tone',x.color);
      b.innerHTML='<span class="still">'+glass+'<i class="plant" role="img"></i></span><span class="bot-name"></span><span class="local-name"></span><span class="memo"></span><span class="pick"></span>';
      const art=b.querySelector('.plant');
      art.style.backgroundImage=x.id<30?'url(assets/botanics.png)':'url(assets/materials.png)';
      art.style.backgroundPosition=(x.id%6)*20+'% '+Math.floor(x.id%30/6)*25+'%';
      art.setAttribute('aria-label',x.name+'淡彩插画');
      b.querySelector('.bot-name').textContent=x.en;
      b.querySelector('.local-name').textContent=x.name;
      b.querySelector('.memo').textContent=x.note;
      rack.append(b);
    }
    if(!list.length)rack.append(make('没有找到，查看全部香材',()=>families.firstChild.click()));
    slider.max=Math.max(0,list.length-1);
    slider.disabled=list.length<2;
    rack.scrollTo({left:0,behavior:'instant'});
    refresh();bounds();
  }
  const slider=get('note-position');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const position=()=>rack.scrollLeft/Math.max(1,rack.clientWidth);
  const current=()=>Math.max(0,Math.min(+slider.max,Math.round(position())));
  // Float the visible glass independently of focus, hover and CSS animation settings.
  let floating, frameId, inView=false, lastFrame=0;
  function floatSample(now){
    frameId=requestAnimationFrame(floatSample);
    if(!floating || now-lastFrame<30)return;
    lastFrame=now;
    const {glass,fluid,tube}=floating;
    const lift=(1+Math.sin(now*.0018))/2;
    const lean=reduced.matches?0:2.1*Math.sin(now*.0018+.35);
    const rise=reduced.matches?5:13;
    glass.style.transform='translateY('+(1.5-rise*lift)+'%) rotate('+lean+'deg)';
    fluid.style.transform='rotate('+(-lean)+'deg)';
    tube.style.setProperty('--lift',lift);
  }
  function syncFloat(){
    cancelAnimationFrame(frameId);
    if(inView&&!document.hidden)frameId=requestAnimationFrame(floatSample);
  }
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;syncFloat()}).observe(rack);
  document.addEventListener('visibilitychange',syncFloat);
  function bounds(){
    const index=current(), pos=position();
    slider.value=index;
    get('prev-note').disabled=index===0;
    get('next-note').disabled=index>=+slider.max;
    const active=rack.children[index];
    const tube=active?.querySelector('.vial');
    if(tube!==floating?.tube){
      if(floating){
        floating.glass.style.transform='';
        floating.fluid.style.transform='';
        floating.tube.style.removeProperty('--lift');
      }
      floating=tube?{tube,glass:tube.querySelector('svg'),fluid:tube.querySelector('.sample-fluid')}:null;
    }
    slider.setAttribute('aria-valuetext',active?.querySelector('.local-name')?.textContent||'');
    for(let i=0;i<rack.children.length;i++){
      const b=rack.children[i];
      b.tabIndex=i===index?0:-1;
      if(Math.abs(i-pos)>1.1)continue;
      const d=reduced.matches?0:i-pos;
      b.style.setProperty('--turn',(-9*d)+'deg');
      b.style.setProperty('--tilt',(12*d)+'deg');
      b.style.setProperty('--zoom',1-Math.abs(d)*.18);
      b.style.setProperty('--fade',Math.max(0,1-Math.abs(d)*1.1));
      b.style.setProperty('--shift',(-d*65)+'px');
    }
  }
  function go(index,instant=false){
    rack.scrollTo({left:Math.max(0,Math.min(+slider.max,index))*rack.clientWidth,behavior:instant||reduced.matches?'instant':'smooth'});
  }
  slider.oninput=()=>go(+slider.value,true);
  get('prev-note').onclick=()=>go(current()-1);
  get('next-note').onclick=()=>go(current()+1);
  rack.onscroll=bounds;
  new ResizeObserver(bounds).observe(rack);
  rack.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    rack.focus({preventScroll:true});
    go(current()+(e.key==='ArrowLeft'?-1:1));
  };
  // Let vertical scrolling pass through at either end of the rack.
  let lastWheel=0, sum=0;
  rack.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;
    const rect=rack.getBoundingClientRect();
    if(rect.top<0 || rect.bottom>innerHeight+5)return;
    const direction=Math.sign(e.deltaY),next=current()+direction;
    if(next<0||next>+slider.max)return;
    e.preventDefault();
    const now=performance.now();
    if(now-lastWheel<420)return;
    if(Math.sign(sum)!==direction)sum=0;
    sum+=e.deltaY*(e.deltaMode?32:1);
    if(Math.abs(sum)>=30){lastWheel=now;sum=0;go(next)}
  },{passive:false});
  let spin=null;
  function turnTube(event,tube){
    if(spin)spin.stop();
    const glass=tube.querySelector('svg'),fluid=tube.querySelector('.sample-fluid');
    const light=tube.querySelector('.turn-light');
    const startX=event.clientX, width=Math.max(50,tube.offsetWidth);
    let lastX=startX,angle=0,target=0,lean=0,velocity=0,wave=0,ripple=0;
    let frame,previous=performance.now(),held=true;
    const id=event.pointerId;
    tube.setPointerCapture(id);
    tube.classList.add('held');
    function move(e){
      if(e.pointerId!==id||!held)return;
      const dx=e.clientX-lastX;
      lastX=e.clientX;
      if(Math.abs(lastX-startX)>4)moved=true;
      target=(lastX-startX)*Math.PI/(width*1.65);
      ripple+=Math.max(-45,Math.min(45,dx*2));
    }
    function end(e){
      if(e.pointerId!==id)return;
      held=false;
      target=Math.round(angle/(Math.PI*2))*Math.PI*2;
    }
    function stop(){
      cancelAnimationFrame(frame);
      tube.classList.remove('held');
      glass.style.rotate=fluid.style.rotate='';
      light.setAttribute('opacity','0');
      tube.style.removeProperty('--cast');
      tube.removeEventListener('pointermove',move);
      for(const type of ['pointerup','pointercancel','lostpointercapture'])tube.removeEventListener(type,end);
      spin=null;
    }
    function tick(now){
      if(!tube.isConnected||tube.closest('.specimen').tabIndex!==0)return stop();
      const dt=Math.min(.032,(now-previous)/1000);previous=now;
      angle+=(target-angle)*(1-Math.exp(-dt*(held?22:8)));
      const goal=held?9*Math.tanh((lastX-startX)/width):0;
      velocity+=((goal-lean)*155-velocity*17)*dt;
      lean+=velocity*dt;
      ripple+=((-lean-wave)*245-ripple*8)*dt;
      wave=Math.max(-16,Math.min(16,wave+ripple*dt));
      if(!reduced.matches){
        glass.style.rotate=lean+'deg';
        fluid.style.rotate=wave+'deg';
        tube.style.setProperty('--cast',(-lean*2.4)+'%');
      }
      light.setAttribute('transform','translate('+(50+33*Math.sin(angle-.8))+' 0)');
      light.setAttribute('opacity',Math.min(.7,Math.abs(angle-target)*.3+Math.abs(lean)*.06));
      if(!held&&Math.abs(angle-target)<.003&&Math.abs(lean)+Math.abs(wave)+Math.abs(ripple)<.12)return stop();
      frame=requestAnimationFrame(tick);
    }
    spin={stop};
    tube.addEventListener('pointermove',move);
    for(const type of ['pointerup','pointercancel','lostpointercapture'])tube.addEventListener(type,end);
    frame=requestAnimationFrame(tick);
  }
  let drag, moved=false;
  rack.onpointerdown=e=>{
    if(!e.isPrimary)return;
    moved=false;
    const tube=e.target.closest('.vial');
    if(tube && e.button===0){turnTube(e,tube);return}
    if(e.pointerType==='mouse'&&e.button===0)drag={x:e.clientX,left:rack.scrollLeft,index:current()};
  };
  rack.onpointermove=e=>{
    if(!drag)return;
    const dx=e.clientX-drag.x;
    if(!moved&&Math.abs(dx)>5){
      moved=true;rack.setPointerCapture(e.pointerId);rack.classList.add('dragging');
    }
    if(moved)rack.scrollLeft=drag.left-dx;
  };
  function release(e){
    if(!drag)return;
    const dx=drag.x-e.clientX, index=drag.index;
    drag=null;
    rack.classList.remove('dragging');
    if(moved)go(index+(Math.abs(dx)>Math.min(64,rack.clientWidth*.15)?Math.sign(dx):0));
  }
  window.addEventListener('pointerup',release);
  rack.onpointercancel=release;
  rack.addEventListener('click',e=>{if(moved&&e.detail){e.stopPropagation();moved=false}},true);
  search.oninput=()=>{family='全部';layer=-1;render()};
  render();
})();