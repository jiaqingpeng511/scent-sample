const studioOpen = (() => {
  const el = id => document.getElementById(id);
  const form = el('studio'), track = el('track'); let presetIndex=0;
  const notes = ['topNote','heartNote','baseNote'].map(el);
  const fields = ['top','heart','base'];
  const canvas = form.querySelector('.proof canvas'), ctx = canvas.getContext('2d');
  const status = form.querySelector('[role=status]');
  const heading = el('modal-title');
  const perfume=el('perfume-name');
  const letter=document.querySelector('#share .letter');
  const blendName=()=>notes[0].value+'与'+notes[2].value;
  const perfumeName=()=>perfume.value.trim()||perfume.placeholder;
  const translations=new Map([['为所欲为','Whatever I Want'],['為所欲為','Whatever I Want'],['雨后的海边','Seaside After the Rain'],['雨后','After the Rain'],['夏天的风','Summer Breeze']]);
  function englishName(){
    const name=perfumeName();
    if(!/[一-鿿]/.test(name))return '';
    const preset=works.find(w=>w.chapter===name);
    if(preset)return preset.title.replace(/<br>/g,' ').replace(/&amp;/g,'&');
    const parts=name.split('与').map(n=>scentLibrary.find(a=>a.name===n.trim())?.en);
    if(parts.every(Boolean))return parts.map(n=>n.replace(/\b[a-z]/g,c=>c.toUpperCase())).join(' & ');
    if(!translations.has(name)){
      const job=scentPair.translate(name).catch(()=>'').then(text=>{
        if(text)translations.set(name,text);else translations.delete(name);
        return text;
      });
      translations.set(name,job);
    }
    return translations.get(name);
  }
  const translated=el('englishPreview');
  const englishInput=el('englishTitle');
  let exporting=false,titleTimer,manualEnglish=false,titleRevision=0;
  function resetEnglish(){
    clearTimeout(titleTimer);titleRevision++;
    englishInput.value='';manualEnglish=false;translated.textContent='';
    el('englishField').hidden=!/[一-鿿]/.test(perfumeName())||el('previewCard').hidden;
  }
  englishInput.addEventListener('input',()=>{
    clearTimeout(titleTimer);titleRevision++;manualEnglish=true;translated.textContent='';
  });
  perfume.addEventListener('input',e=>{
    resetEnglish();
    if(!e.isComposing)titleTimer=setTimeout(showEnglish,750);
  });
  perfume.addEventListener('compositionend',()=>{clearTimeout(titleTimer);titleTimer=setTimeout(showEnglish,750)});
  async function showEnglish(){
    if(manualEnglish||englishInput.value)return englishInput.value.trim();
    const rev=titleRevision,name=perfumeName(),value=englishName();
    if(typeof value!=='string')translated.textContent='正在翻译…';
    const title=await value;
    if(rev!==titleRevision||name!==perfumeName()||manualEnglish)return englishInput.value.trim();
    translated.textContent='';
    englishInput.value=title;
    if(title&&stage==='card'&&!restoring){stash();if(!exporting)refreshDraft()}
    if(!title&&/[一-鿿]/.test(name)){
      const retry=document.createElement('button');
      retry.type='button';retry.textContent='重新翻译';
      retry.onclick=async()=>{if(await showEnglish())refreshDraft()};
      translated.replaceChildren(retry);
    }
    return title;
  }
  function suggestName(){
    syncNotes();
    perfume.placeholder=!session&&notes.every((n,i)=>n.value===works[presetIndex][fields[i]].split(' · ')[0])?works[presetIndex].chapter:blendName();
  }
  let file, request;
  const layers=['前调','中调','后调'];
  const picker=document.createElement('dialog');
  picker.id='note-picker';
  picker.setAttribute('aria-labelledby','picker-title');
  picker.innerHTML='<header><span id="picker-title"></span><button type="button" aria-label="关闭">×</button></header><div class="note-options"></div>';
  modal.append(picker);
  picker.querySelector('button').onclick=()=>picker.close();
  picker.onkeydown=e=>e.stopPropagation();
  picker.onclick=e=>{if(e.target===picker)picker.close()};
  const options=picker.querySelector('.note-options');
  function picture(item){
    const art=document.createElement('i');
    art.className='note-art';
    art.style.backgroundImage=item.id<30?'url(assets/botanics.png)':'url(assets/materials.png)';
    art.style.backgroundPosition=(item.id%6)*20+'% '+Math.floor(item.id%30/6)*25+'%';
    return art;
  }
  const triggers=notes.map((note,i)=>{
    const trigger=document.createElement('button');
    trigger.type='button';
    trigger.setAttribute('aria-haspopup','dialog');
    form.querySelector('.accords').append(trigger);
    trigger.onclick=()=>{
      el('picker-title').textContent=layers[i];
      options.replaceChildren();
      for(const item of scentLibrary.filter(x=>x.layer===i)){
        const choice=document.createElement('button');
        choice.type='button';
        choice.setAttribute('aria-pressed',String(item.name===note.value));
        choice.append(picture(item),item.name);
        choice.onclick=()=>{
          note.value=item.name;plan=[];
          suggestName();
          picker.close();
        };
        options.append(choice);
      }
      picker.showModal();
      options.querySelector('[aria-pressed=true]')?.focus();
    };
    return trigger;
  });
  function syncNotes(){
    notes.forEach((note,i)=>{
      const item=scentLibrary.find(x=>x.name===note.value);
      const label=document.createElement('span');
      label.textContent=layers[i];
      triggers[i].replaceChildren(label,picture(item),item.name);
      triggers[i].setAttribute('aria-label','更换'+layers[i]+'，当前为'+item.name);
    });
  }
  function setNotes(){
    notes.forEach((select,i) => select.value = works[presetIndex][fields[i]].split(' · ')[0]);
  }
  form.oninput = e => { e.target.setCustomValidity(''); status.textContent = ''; };
  function preview(on){
    el('compose').hidden = on;
    el('result').hidden = !on;
    heading.textContent = on ? 'Your scent' : 'Your song';
    status.textContent = '';
    modal.querySelector('.modal-card').scrollTop = 0;
    (on ? el('edit') : el('consult').hidden ? perfume : feeling).focus({preventScroll:true});
  }
  el('edit').onclick = () => {preview(false);heading.textContent='Your scent'};
  // A single paper texture shared by the live postcard and its PNG.
  const paper=document.createElement('canvas');
  paper.width=810;paper.height=1080;
  function paintPaper(colors,initial=false){
    const c=paper.getContext('2d'),w=paper.width,h=paper.height;
    const pixels=c.createImageData(w,h),out=pixels.data;
    const pigments=colors.map(hex=>hex.slice(1).match(/../g).map(v=>parseInt(v,16)));
    const mix=[0,1,2].map(i=>pigments.reduce((s,p)=>s+p[i]/3,0));
    let seed=314159;
    const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const grid=Float32Array.from({length:65536},()=>random()-.5);
    function noise(x,y){
      const i=Math.floor(x),j=Math.floor(y),a=(i+256*j)&65535;
      let u=x-i,v=y-j;
      u*=u*(3-2*u);v*=v*(3-2*v);
      return (1-v)*(grid[a]*(1-u)+grid[(a+1)&65535]*u)+v*(grid[(a+256)&65535]*(1-u)+grid[(a+257)&65535]*u);
    }
    const washes=[[-.04,.18,.57,.38,0],[.93,.04,.51,.45,1],[.94,.48,.38,.35,2],[.12,1.03,.65,.38,2],[.8,.98,.46,.29,0]];
    for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4){
      const u=x/w,v=y/h;
      const n=noise(u*5,v*7)*.45+noise(u*18,v*24)*.17+noise(u*54,v*72)*.066+noise(u*140,v*185)*.03;
      const grain=(random()-.5)*8;
      let r=253+grain,g=252+grain,b=249+grain;
      for(const [cx,cy,rx,ry,id] of washes){
        const d=1-((u-cx)/rx)**2-((v-cy)/ry)**2+n;
        if(d<0)continue;
        const a=(.065+.21*d+.105*Math.max(0,1-d*12)+.09*n)*Math.min(1,d*60);
        const p=pigments[id];
        r-=a*(255-.65*mix[0]-.35*p[0]);
        g-=a*(255-.65*mix[1]-.35*p[1]);
        b-=a*(255-.65*mix[2]-.35*p[2]);
      }
      out[k]=r;out[k+1]=g;out[k+2]=b;out[k+3]=255;
    }
    c.putImageData(pixels,0,0);
    if(initial)letter.style.setProperty('--wash','url('+paper.toDataURL('image/jpeg',.94)+')');
    if(initial)letter.style.setProperty('--backing','rgb('+mix.map(n=>Math.round(165+n*.35)).join(',')+')');
  }
  paintPaper(['#cbdde4','#90aeb9','#607f8c'],true);
  // Both the 552px melting texture and the print use the actual blend colour.
  window.pressRecord=function(art,tint,size){
    const disc=document.createElement('canvas');
    disc.width=disc.height=size;
    const g=disc.getContext('2d');
    g.translate(size/2,size/2);g.scale(size/600,size/600);
    function ring(r,c,w){
      g.beginPath();g.arc(0,0,r,0,Math.PI*2);
      if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
      else{g.fillStyle=c;g.fill()}
    }
    // Map the photographed pressing's luminance onto the blend, keeping specular whites.
    const artLayer=window.pressingArt;
    ring(300,tint);
    const tone=g.getImageData(size/2,size/2,1,1).data;
    g.clearRect(-300,-300,600,600);
    if(artLayer?.naturalWidth){
      g.drawImage(artLayer,8,14,1234,1228,-300,-300,600,600);
      const raster=g.getImageData(0,0,size,size),pixels=raster.data;
      for(let i=0;i<pixels.length;i+=4){
        const light=(pixels[i]*.3+pixels[i+1]*.6+pixels[i+2]*.1);
        const shine=Math.max(0,(light-116)/139);
        for(let k=0;k<3;k++){
          const base=tone[k]*Math.min(1,light/100);
          pixels[i+k]=base+(255-base)*shine;
        }
        pixels[i+3]*=.68+.32*shine;
      }
      g.putImageData(raster,0,0);
    }else ring(300,tint);
    ring(298,'#fff8e79c',1.6);
    ring(110,'#1a1415');ring(106,'#eee0c6');
    if(art){g.save();ring(102,tint);g.clip();g.drawImage(art,-102,-102,204,204);g.restore()}
    ring(31,'#fff5df55',1);ring(9,'#fff0d8');ring(6,'#171214');
    return disc;
  };
  let createdAt;
  // Grade the café photograph alone. Album art, snapshots and QR retain their own colours.
  function cafePalette(tint){
    const [r,g,b]=tint.slice(1).match(/../g).map(x=>parseInt(x,16)/255);
    const hi=Math.max(r,g,b),lo=Math.min(r,g,b),range=hi-lo;
    const h=range<.025?30:60*((hi===r?(g-b)/range:hi===g?2+(b-r)/range:4+(r-g)/range)+6)%360;
    const sat=Math.min(1,range*2.1+.13),light=(hi+lo)/2;
    const color=(offset,s,l)=>'hsl('+(h+offset)+' '+s*sat+'% '+l+'%)';
    return {ink:color(-14,52,9),accent:color(9,89,73),petal:color(-48,66,81),
      berry:color(-34,75,39),foil:color(16,92,66),paper:color(2,35,97),
      mid:color(0,65,35+light*20),deep:color(-9,50,15+light*9),pale:color(10,52,77+light*9)};
  }
  let cachedCafe;
  let variation=0,draftTimer;
  const memorySets=[
    ['坐上早班火车',/火车|高铁|车站/,/邮票|航海/,/机场|行李/,/公路|自驾|旅行/],
    ['逛唱片店',/黑胶|唱片/,/钢琴|演奏/,/耳机|听歌/,/乐谱|旋律/],
    ['夹在书里的叶子',/春天|樱花/,/无花果|绿叶/,/枫树|秋天/,/松果|松枝/],
    ['放学路上',/书本|图书馆|读书/,/学校|校园|教室/,/银杏/,/纸飞机|毕业|同桌/],
    ['收到一封远方的信',/异地|写信|信封/,/城市|邮局/,/电话|通话/,/搬家|钥匙|回家/],
    ['一个人在家的下午',/热茶|茶杯/,/猫咪|小猫|午睡/,/台灯|熬夜/,/窗帘|窗边|独处/],
    ['朋友来吃饭',/聚餐|小票|聚会/,/汽水|干杯/,/意面|晚餐/,/火柴/],
    ['周末去露营',/地图|徒步/,/搪瓷杯|野餐/,/露营|帐篷/,/草莓/],
    ['电影散场后',/电影|影院/,/胶片|放映/,/怀表|散场/,/雨巷|雨夜/],
    ['早市上的橘子',/铃铛/,/报纸/,/市集|购物袋|菜场/,/橘子|橙子/],
    ['夏天去游泳',/泳镜|潜水/,/沙滩|海滨|度假/,/帆船/,/泳池|游泳/],
    ['下雪的圣诞节',/圣诞|节日/,/手套/,/下雪|雪地|冬天/,/烛光|蜡烛|生日/]
  ];
  memorySets.forEach(([name],i)=>el('stickerSet').append(new Option(name,i)));
  const memoryPatterns=memorySets.flatMap(group=>group.slice(1));
  const classicSets=[
      [10,16,22,23,24,3,14,25],[8,18,20,21,29,28,27],[4,5,9,15,17,19,3,30],
      [0,1,7,11,12,13,26,28],[6,31,32,2,30,25]
    ];
  const memoryMotifs=i=>[0,1,2,3].map(n=>33+i*4+n);
  const collageThemes=new Map();
  function addThemes(names,scenes,motifs){
    const group=el('posterTheme');
    names.forEach((name,i)=>{
      const value='theme-'+collageThemes.size;
      collageThemes.set(value,{scene:scenes[i],ids:motifs(i)});
      group.append(new Option(name,value));
    });

  }
  addThemes(memorySets.map(set=>set[0]),[1,0,2,2,0,0,0,2,0,2,1,0],memoryMotifs);
  addThemes(['去听一场演出','坐电车逛老城','出海的早晨','林边的花园','咖啡和可颂'],[0,0,1,2,0],i=>classicSets[i]);
  el('posterTheme').addEventListener('change',()=>{el('stickerSet').value='auto'});
  let trackGenre='';
  const albumStyles=[
    ['民谣',/民谣|folk/i],['摇滚',/摇滚|rock/i],['爵士',/爵士|jazz/i],['古典',/古典|classical|orchestral/i],
    ['电子',/电子|electro/i],['嘻哈与说唱',/说唱|嘻哈|hip.?hop|\brap\b/i],['灵魂乐与 R&B',/灵魂乐|soul|r&b|rhythm and blues/i],['迪斯科与放克',/迪斯科|放克|disco|funk/i],
    ['流行',/流行|pop/i],['氛围音乐',/氛围音乐|ambient/i],['拉丁与加勒比',/拉丁|latin|加勒比|salsa/i],['中国民乐',/国风|民乐|中国风|古风|chinese traditional/i],
    ['蓝调',/蓝调|布鲁斯|blues/i],['乡村',/乡村|country/i],['金属',/金属|metal/i],['朋克',/朋克|punk/i],
    ['电影配乐',/电影配乐|原声|soundtrack|film score/i],['Lo-fi',/lo.?fi|低保真/i],['Techno',/techno|高科技舞曲/i],['盯鞋与梦幻流行',/盯鞋|shoegaze|dream pop|梦幻流行/i],
    ['弗拉门戈',/弗拉门戈|flamenco/i],['印度古典',/印度古典|indian classical|raga/i],['非洲律动',/非洲|afro/i],['凯尔特',/凯尔特|celtic/i],
    ['雷鬼',/雷鬼|reggae/i,[31,16,30]],['波萨诺瓦',/波萨诺瓦|bossa nova/i,[60,31,6]],['独立流行',/独立流行|indie pop/i,[25,55,2]],['后摇',/后摇|post.?rock/i,[3,57,28]],
    ['英伦摇滚',/英伦|britpop/i,[4,25,47]],['迷幻摇滚',/迷幻摇滚|psychedelic/i,[13,4,59]],['车库摇滚',/车库摇滚|garage rock/i,[46,4,17]],['新金属',/新金属|nu metal/i,[42,44,16]],
    ['爵士说唱',/爵士说唱|jazz rap/i,[6,16,17]],['福音',/福音|gospel/i,[18,11,10]],['蓝草',/蓝草|bluegrass/i,[40,70,0]],['室内乐',/室内乐|chamber/i,[9,11,69]],
    ['钢琴独奏',/钢琴|piano/i,[11,10,21]],['新世纪',/新世纪|new age/i,[69,28,34]],['浩室舞曲',/浩室|house/i,[21,54,16]],['鼓打贝斯',/鼓打贝斯|drum and bass|dnb/i,[22,14,54]],
    ['合成器浪潮',/合成器浪潮|synthwave/i,[12,55,25]],['蒸汽波',/蒸汽波|vaporwave/i,[24,31,27]],['电子舞曲',/电子舞曲|edm|dance/i,[56,12,21]],['城市流行',/城市流行|city pop/i,[31,25,6]],
    ['日系流行',/日系流行|j.?pop/i,[25,58,53]],['韩流',/韩流|k.?pop/i,[24,17,21]],['华语流行',/华语流行|mandopop|cantopop/i,[18,25,19]],['另类音乐',/另类|alternative|^indie$/i,[29,57,5]]
  ];
  const genreIds=i=>(albumStyles[i][2]||[i*3,i*3+1,i*3+2]).map(n=>81+n);
  albumStyles.forEach(([name],i)=>el('stickerSet').append(new Option(name,'music'+i)));
  addThemes(albumStyles.map(s=>s[0]),albumStyles.map((_,i)=>[2,0,0,0,1,0,0,0,1,1,1,2][i%12]),genreIds);
  function paintAlbum(g,id,x,y,size,rotation){
        const n=id-81,a=Math.floor(n/36),cell=n%36,col=cell%6,row=Math.floor(cell/6);
        const sheet=collageSheets[9+a],ys=a?[0,248,475,696,892,1068,1254]:[0,225,456,653,869,1048,1254];
        const width=sheet.naturalWidth/6, height=(ys[row+1]-ys[row])*sheet.naturalHeight/1254;
        const scale=size/Math.max(width,height);
        g.save();g.translate(x,y);g.rotate(rotation);
        g.filter='saturate(36%) contrast(88%) brightness(106%)';
        g.drawImage(sheet,col*width+2,ys[row]*sheet.naturalHeight/1254+2,width-4,height-4,-width*scale/2,-height*scale/2,width*scale,height*scale);
        g.restore();
  }
  function paintSticker(g,id,x,y,size,rotation){
      if(id>=81){
        paintAlbum(g,id,x,y,size,rotation);return;
      }
      if(id>=33){
        const cell=(id-33)%12,row=Math.floor(cell/4),col=cell%4;
        const atlas=Math.floor((id-33)/12),sheet=collageSheets[5+atlas];
        const xs=memoryCuts[atlas][row+1],ys=memoryCuts[atlas][0];
        const w=sheet.naturalWidth,h=sheet.naturalHeight;
        g.save();g.translate(x,y);g.rotate(rotation);
        g.drawImage(sheet,xs[col]*w,ys[row]*h,(xs[col+1]-xs[col])*w,(ys[row+1]-ys[row])*h,-size/2,-size/2,size,size);
        g.restore();return;
      }
      const sheet=collageSheets[id>=17?4:id>=8?3:1+Math.floor(id/4)];
      const cell=id>=17?id-17:id>=8?id-8:id%4;
      const xs=id>=17?[0,.25,.5,.75,1]:id>=8?[0,.348,.656,1]:[0,id<4?.48:.475,1];
      const ys=id>=17?[0,.25,.505,.743,1]:id>=8?[0,.318,.687,1]:[0,.498,1];
      const col=cell%(xs.length-1),row=Math.floor(cell/(xs.length-1));
      const w=sheet.naturalWidth,h=sheet.naturalHeight;
      g.save();g.translate(x,y);g.rotate(rotation);
      g.drawImage(sheet,xs[col]*w,ys[row]*h,(xs[col+1]-xs[col])*w,(ys[row+1]-ys[row])*h,-size/2,-size/2,size,size);
      g.restore();

  }
  function themeStickers({scene,choice,priority}){
    const pool=[[8,22,6,31,10,24,2,21,23,16,32,20,29,25,14,18],[9,19,15,4,5,17,14,27,30,26,18,21,3,25,29],[11,12,13,1,0,7,28,17,26,27,30,32,29,14,2]][scene];
    const thematic=classicSets.find(set=>set.includes(priority[0]))||pool;
    const override=el('stickerSet').value;
    const preset=collageThemes.get(el('posterTheme').value);
    const match=priority.find(id=>id>=33);
    const manual=override.startsWith('music')?genreIds(+override.slice(5)):override!=='auto'?memoryMotifs(Number(override)):preset?.ids??(el('posterTheme').value==='auto'?genreMatch():null);
    const candidates=manual??(match===undefined?thematic:memoryMotifs(Math.floor((match-33)/4)));
    const ordered=candidates.map((_,i)=>candidates[(i+choice)%candidates.length]);
    const lead=manual?[]:match===undefined?priority.slice(0,2):[match];

    return [...new Set([...lead,...ordered])];
  }
  const library=el('albumLibrary'),grid=el('albumChoices'),slots=el('stickerSlots');
  let picked=null,active=0;
  function currentStickers(brief){return picked||themeStickers(brief).slice(0,3)}
  const names='雏菊 蝴蝶 樱桃 星星 贝壳 小鱼 咖啡 玫瑰 车票 灯塔 音乐会 蕨叶 薰衣草 春花 流星 海浪 音符 单车 飞机 帆船 电车 相机 磁带 吉他 萨克斯 月亮 雨伞 山谷 枫叶 信封 柠檬 可颂 猫 火车 邮票 行李 公路 黑胶 钢琴 耳机 乐谱 樱花 无花果叶 秋叶 松枝 书本 校园 银杏 纸飞机 来信 城市 电话 钥匙 茶杯 小猫 台灯 窗边 小票 汽水 意面 火柴 地图 搪瓷杯 露营 草莓 电影票 胶片 怀表 雨巷 铃铛 报纸 购物袋 橘子 泳镜 遮阳伞 帆船 泳票 圣诞 手套 雪景 烛台 木吉他 山谷 麻雀 雪峰 电吉他 闪电 萨克斯 琴键 小号 小提琴 乐谱 钢琴 合成器 星球 声波 收录机 唱机 话筒 复古麦克风 玫瑰 弯月 镜球 贝斯 轮滑鞋 星形眼镜 磁带 星芒 行星 云朵 飞蛾 康加鼓 棕榈树 沙锤 琵琶 仙鹤 折扇 口琴 共鸣吉他 摇椅 牛仔帽 班卓琴 皮靴 V形吉他 乌鸦 锁链 别针 音箱 帆布鞋 胶片 场记板 放映机 耳机 台灯 咖啡 鼓机 三角光束 舞厅灯球 效果器 花朵 水母 西班牙吉他 响板 舞裙 西塔琴 塔布拉鼓 孔雀羽毛 非洲鼓 拇指琴 猴面包树 竖琴 提琴 三叶草'.split(' ');
  function tile(id,action){
    const b=document.createElement('button'),c=document.createElement('canvas');
    b.type='button';b.dataset.id=id;b.title=names[id];b.setAttribute('aria-label',names[id]);
    c.width=c.height=150;paintSticker(c.getContext('2d'),id,75,75,140,0);
    b.append(c);b.onclick=action;return b;
  }
  function syncPicks(){
    if(library.hidden||!grid.children.length)return;
    const theme=themeStickers(designBrief()),ids=picked||theme.slice(0,3);
    slots.replaceChildren(...ids.map((id,i)=>{
      const b=tile(id,()=>{active=i;library.open=true;syncPicks();slots.children[i].focus({preventScroll:true})});
      b.setAttribute('aria-pressed',String(i===active&&library.open));b.title='更换'+names[id];return b;
    }));
    const order=[...new Set([...ids,...theme])];
    for(const b of grid.children){
      const id=Number(b.dataset.id),i=ids.indexOf(id);
      b.style.order=order.includes(id)?order.indexOf(id):100;
      b.setAttribute('aria-pressed',String(i>=0));b.dataset.order=i<0?'':String(i+1);
    }
    el('clearChoices').hidden=!picked;
  }
  function resetPicks(){picked=null;active=0;grid.scrollTop=0;syncPicks()}
  el('clearChoices').onclick=()=>{resetPicks();refreshDraft()};
  for(const id of ['stickerSet','posterTheme'])el(id).onchange=resetPicks;
  library.ontoggle=syncPicks;
  let materials;
  function loadMaterials(){
    if(!materials){
      materials=Promise.all(['pressing','cafe','collage','ephemera','memories','album-art'].map(name=>new Promise((resolve,reject)=>{
        const script=document.createElement('script');
        script.async=false;
        script.src='assets/'+name+'.js';
        script.onload=resolve;script.onerror=reject;
        document.head.append(script);
      }))).then(()=>true,()=>false);
    }
    return materials;
  }
  form.addEventListener('click',e=>{
    if(e.target.closest('#mixOpen,#song-formula button'))loadMaterials();
  },true);
  async function initStickers(){
    if(!await loadMaterials()){status.textContent='海报素材未能载入，请刷新页面后重试。';return}
    if(!grid.children.length){
      await Promise.all(collageSheets.slice(1,11).map(img=>img.decode()));
      if(!grid.children.length)names.forEach((_,id)=>grid.append(tile(id,()=>{
        picked=currentStickers(designBrief()).slice();
        const existing=picked.indexOf(id);
        if(existing>=0)active=existing;
        else{picked[active]=id;active=(active+1)%3}
        syncPicks();refreshDraft();
      })));
    }
    syncPicks();
  }
  function genreMatch(){
    const texts=[el('message').value,...Array.from(chat.querySelectorAll('.mine'),n=>n.textContent).reverse(),trackGenre];
    for(const text of texts){
      let i=albumStyles.length-1;while(i>=0&&!albumStyles[i][1].test(text))i--;
      if(i>=0)return genreIds(i);
    }
  }
  function designBrief(){
    const rows=blend.length?blend:plan;
    const weights=[0,0,0],total=rows.reduce((n,r)=>n+r.mg,0)||1;
    const cues=[/咖啡|书店|窗台|街角|暖灯|木头|红茶|壁炉|黄昏|深夜|温暖|cafe|coffee/i,/海|浪花|沙滩|潮汐|港口|帆船|蓝色|咸味|清凉|湖边|雨天|sea|ocean|beach/i,/花|蔷薇|玫瑰|春天|草地|森林|树叶|山野|绿意|蝴蝶|garden|rose|flower/i];
    for(const row of rows){
      const family=ingredient(row)?.family;
      const index=['自然','柑橘'].includes(family)?1:['花香','绿叶','芳草'].includes(family)?2:0;
      weights[index]+=row.mg/total;
    }
    const messages=[...chat.querySelectorAll('.mine')].map(n=>n.textContent);
    const note=el('message').value.trim();
    const score=(text,w)=>cues.forEach((rx,i)=>{
      for(const part of text.split(/[，。！；,!?]/)){
        if(rx.test(part))weights[i]+=w*(/不要|别用|不喜欢|避开|去掉/.test(part)?-2:1);
      }
    });
    messages.slice(-4).reverse().forEach((m,i)=>score(m,1.25*.45**i));
    score(note,2.6);
    const selected=el('posterTheme').value;
    const scene=selected==='auto'?weights.indexOf(Math.max(...weights)):(collageThemes.get(selected)?.scene??Number(selected));
    const key=[...messages,note,...rows.map(r=>r.name+r.mg)].join('|');
    let seed=2166136261;
    for(const c of key)seed=Math.imul(seed^c.codePointAt(0),16777619)>>>0;
    const choice=(seed+variation)>>>0;
    const subjects=[/雏菊|洋甘菊/,/蝴蝶|飞蛾/,/樱桃|车厘子/,/星星|星光|星空/,/贝壳|海螺/,/小鱼|银鱼/,/咖啡|茶壶/,/玫瑰|蔷薇/,
      /旅行|车票|列车|火车|高铁|train/i,/灯塔|邮票|邮戳/,/演唱会|音乐会|钢琴|现场|concert/i,/蕨|森林|绿叶|草地/,/薰衣草|花束/,/春天|花园|花瓣/,/流星|许愿/,/海浪|海边|海风|大海|潮汐|沙滩|ocean|beach/i,/音符|旋律|情歌|唱歌/,
      /单车|自行车|骑车|骑行|bike/i,/飞机|航班|机场|起飞/,/帆船|出海|小船/,/电车|有轨|公交车/,/相机|拍照|照片|胶卷/,/磁带|卡带|录音/,/吉他|民谣|guitar/i,/爵士|萨克斯|jazz/i,/月亮|月光|夜晚|深夜|月色/,/雨|伞/,/日出|山顶|爬山|雪山|山谷/,/秋天|枫叶|落叶/,/写信|来信|寄给|信封|明信片/,/柠檬|柑橘|青柠|佛手柑/,/可颂|面包|早餐|牛角包/,/猫|喵/,...memoryPatterns];
    const hits=text=>subjects.map((rx,id)=>({id,pos:text.search(rx)})).filter(x=>x.pos>=0).sort((a,b)=>a.pos-b.pos||b.id-a.id).map(x=>x.id);
    const priority=[...new Set([note,...messages.slice().reverse(),...rows.slice().sort((a,b)=>b.mg-a.mg).map(r=>r.name)].flatMap(hits))];
    return {scene,choice,priority,random:()=>((seed=Math.imul(seed,1664525)+1013904223+variation*65537>>>0)/4294967296)};
  }
  const photoChoice=el('photoChoice'),loads=new Map();
  for(const artist of new Set(museumWorks.map(w=>w.artist))){
    const group=document.createElement('optgroup');group.label=artist;
    for(const w of museumWorks.filter(w=>w.artist===artist))group.append(new Option(w.title+' · '+w.date,w.id));
    photoChoice.append(group);
  }
  function pickWork(brief){
    if(photoChoice.value==='original')return null;
    if(photoChoice.value!=='auto')return museumWorks.find(w=>w.id===Number(photoChoice.value));
    const words=[...chat.querySelectorAll('.mine')].map(n=>n.textContent).join(' ')+el('message').value;
    const sets=[[/海|浪|沙滩|sea|ocean/i,[15,17,26,60,25]], [/雪|寒冬|winter/i,[24,32,46,59]], [/花|玫瑰|flower/i,[5,6,55,58]], [/山|瀑布|mountain/i,[20,21,22,46,56,59]], [/森林|树|树林|forest/i,[7,10,16,32]], [/巴黎|街道|街角|paris/i,[0,1,9,11]], [/湖|小船|河流|湖水|lake/i,[25,26,27,31,39,40,60]]];
    const ids=el('posterTheme').value==='auto'&&sets.find(([rx])=>rx.test(words))?.[1];
    const pool=museumWorks.filter(w=>ids?ids.includes(w.id):w.group===brief.scene);
    return pool[brief.choice%pool.length];
  }
  async function preparePhoto(){
    const work=pickWork(designBrief());
    if(!work)return null;
    const id=work.id;
    if(!loads.has(id))loads.set(id,new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.src='assets/cma-'+id+'.js';
      tag.onload=async()=>{
        tag.remove();const img=new Image();img.src=cmaPhotos[id];delete cmaPhotos[id];
        try{await img.decode();resolve({img,work})}catch(e){reject(e)}
      };
      tag.onerror=()=>{tag.remove();reject(Error('photo'))};
      document.head.append(tag);
    }));
    try{
      const item=await loads.get(id);
      if(loads.size>5)loads.delete(loads.keys().next().value);
      return item;
    }catch{loads.delete(id);return null}
  }
  function credit(photo){
    const line=el('photoCredit');line.replaceChildren();
    if(!photo){line.textContent=photoChoice.value==='original'?'AI 拼贴背景':'馆藏照片载入失败，已使用原版拼贴';return}
    const {artist,title,date,url}=photo.work;
    const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener noreferrer';
    link.textContent=artist+' · '+title+' ('+date+')';
    line.append(link,document.createElement('br'),'Cleveland Museum of Art · CC0 · 裁切调色');
  }
  function paintCafe(tint,p,scene,photo){
    const key=photo?photo.work.id:'original';
    if(cachedCafe?.tint===tint&&cachedCafe.scene===scene&&cachedCafe.key===key){ctx.putImageData(cachedCafe.frame,0,0);return}
    const ramp=ctx.createLinearGradient(0,0,256,0);
    for(const [n,c] of [[0,'#080709'],[.22,p.deep],[.49,p.mid],[.79,p.pale],[1,'#fffaf2']])ramp.addColorStop(n,c);
    ctx.fillStyle=ramp;ctx.fillRect(0,0,256,1);
    const lut=ctx.getImageData(0,0,256,1).data;
    if(photo){
      const img=photo.img;
      const zoom=({13:1.56,23:1.17,24:1.28,34:1.23,38:1.28,39:1.2,40:1.18,41:1.24,58:1.26})[photo.work.id]||1.09;
      const scale=Math.max(1080/img.width,1350/img.height)*zoom;
      const anchor=({15:.82,17:.66,55:.81,58:.83})[photo.work.id]||.5;
      ctx.drawImage(img,(1080-img.width*scale)/2,(1350-img.height*scale)*anchor,img.width*scale,img.height*scale);
      const shadow=ctx.createLinearGradient(0,0,0,1350);
      shadow.addColorStop(0,'#100b09a8');shadow.addColorStop(.28,'#130d0a44');shadow.addColorStop(.68,'#130d0a08');shadow.addColorStop(1,'#120e0c8c');
      ctx.fillStyle=shadow;ctx.fillRect(0,0,1080,1350);
      const sheet=collageSheets[0],half=sheet.naturalWidth/2;
      ctx.save();ctx.shadowBlur=24;ctx.shadowColor='#130e1199';ctx.shadowOffsetY=16;
      const panel=scene;
      if(panel===0)ctx.drawImage(window.cafeArt,126,390,695,655,113,378,699,663);
      else ctx.drawImage(sheet,(panel-1)*half+half*.096,sheet.height*.277,half*.673,sheet.height*.496,113,378,699,663);
      ctx.restore();
    }else if(scene){
      const sheet=collageSheets[0],half=sheet.naturalWidth/2;
      ctx.drawImage(sheet,(scene-1)*half+2,0,half-4,sheet.naturalHeight,0,0,1080,1350);
    }else ctx.drawImage(window.cafeArt,0,0,1080,1350);
    const frame=ctx.getImageData(0,0,1080,1350),d=frame.data;
    for(let i=0;i<d.length;i+=4){
      const y=(.299*d[i]+.587*d[i+1]+.114*d[i+2])|0;
      const x=(i/4)%1080,row=(i/4320)|0;
      const lamp=x<205&&row<390&&y>140;
      const strength=photo ? .44 : scene ? .31 : lamp ? .22 :Math.min(.94,.55+Math.abs(d[i]-d[i+2])*.006);
      for(let k=0;k<3;k++)d[i+k]+=(lut[4*y+k]-d[i+k])*strength;
    }
    cachedCafe={tint,frame,scene,key};ctx.putImageData(frame,0,0);
  }
  const songFace='PosterDisplay, PosterCN, serif';
  function loadTitleFaces(){
    const title=songInput.value.trim()||perfumeName();
    return /[㐀-鿿]/.test(title)?document.fonts.load('100px PosterCN',title):Promise.resolve();
  }
  function draw(qr,photo,english){
    credit(photo);
    const tint=form.dataset.tint||scentLibrary.find(a=>a.name===notes[0].value).color;
    const disc=window.pressRecord(cover,tint,1200),g=disc.getContext('2d');
    const palette=cafePalette(tint),ivory=palette.paper;
    function star(c,x,y,r,color,points=5,angle=-1.5){
      c.save();c.translate(x,y);c.rotate(angle);c.beginPath();
      for(let i=0;i<points*2;i++){
        const t=i*Math.PI/points,k=i%2?r*.42:r;
        c.lineTo(Math.cos(t)*k,Math.sin(t)*k);
      }
      c.closePath();c.fillStyle=color;c.fill();c.restore();
    }
    g.save();g.setTransform(1,0,0,1,0,0);
    g.globalCompositeOperation='destination-over';
    g.beginPath();g.arc(600,600,594,0,Math.PI*2);g.fillStyle='#fff2d69c';g.fill();
    g.globalCompositeOperation='source-over';
    g.shadowColor='#30150077';g.shadowBlur=5;g.shadowOffsetY=3;
    const {scene,choice,priority,random}=designBrief();
    const stickers=[
      [[2,384,253,270,-.15],[3,745,169,121,.15],[6,886,877,248,.29]],
      [[5,595,209,386,-.25],[4,285,830,256,-.48],[3,938,692,148,.15]],
      [[1,842,289,320,.42],[0,257,444,223,-.42],[7,568,971,275,.23]]
    ];
    const motifs=currentStickers({scene,choice,priority});
    for(const [i,slot] of stickers[scene].entries()){
      const id=motifs[i],x=slot[1]+random()*32-16,y=slot[2]+random()*32-16;
      const size=(id===3?142:id===5?300:232)*(.88+.2*random()),rotation=slot[4]+random()*.6-.3;
      paintSticker(g,id,x,y,size,rotation);
    }
    g.restore();
    ctx.save();paintCafe(tint,palette,scene,photo);
    drawSnapshots(scene,random,photo);
    const shade=ctx.createLinearGradient(0,1090,0,1350);
    shade.addColorStop(0,'#180c0500');shade.addColorStop(1,palette.ink);
    ctx.fillStyle=shade;ctx.fillRect(0,1090,1080,260);
    ctx.fillStyle=ivory;ctx.textAlign='left';ctx.font='500 23px PosterSans';
    ctx.fillText('SCENT SAMPLE',46,57);
    ctx.textAlign='right';ctx.font='36px Cormorant';
    if(!createdAt){createdAt=new Date();if(blend.length)stash()}
    const stamp=createdAt.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
    ctx.fillText(stamp,1032,57,370);
    const title=songInput.value.trim()||perfumeName();
    const words=title.includes(' ')?title.split(/\s+/):Array.from(title);
    const join=title.includes(' ')?' ':'';
    ctx.textAlign='left';ctx.font='100px '+songFace;
    let lines=[title],best=Infinity;
    if(join||(words.length>6 && /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(title)))for(let i=1;i<words.length;i++){
      const pair=[words.slice(0,i).join(join),words.slice(i).join(join)];
      const width=Math.max(...pair.map(t=>ctx.measureText(t).width));
      if(width<best){lines=pair;best=width}
    }
    const size=Math.min(125,76000/Math.max(...lines.map(t=>ctx.measureText(t).width)));
    ctx.font=size+'px '+songFace;ctx.letterSpacing=(-size*.045)+'px';
    const start=345-(lines.length-1)*size*.98;
    star(ctx,Math.min(941,141+ctx.measureText(lines[0]).width),start-size*.35,65,palette.accent,4);

    ctx.shadowColor='#140c0955';ctx.shadowBlur=8;
    lines.forEach((line,i)=>ctx.fillText(line,113,start+i*size*.98,830));
    ctx.letterSpacing='0px';
    ctx.shadowBlur=32;ctx.shadowOffsetY=19;ctx.shadowColor='#180b07ae';
    ctx.beginPath();ctx.arc(685,840,323,0,Math.PI*2);ctx.fillStyle='#46261b44';ctx.fill();
    ctx.shadowBlur=ctx.shadowOffsetY=0;ctx.fillStyle=ivory;
    const name=perfumeName(),letter=getComputedStyle(form).getPropertyValue('--letter').trim();
    ctx.font=/\p{Script=Han}/u.test(name)?'58px '+letter:'80px Allura, '+letter;
    ctx.fillText(name,62,english?1219:1238,qr?750:945);
    if(english){
      ctx.font='36px Cormorant, serif';
      ctx.fillText(english,65,1257,qr?750:945);
    }
    const message=el('message').value.trim().replace(/\s+/g,' ');
    ctx.font=(message.length>50?26:29)+'px PosterCN, serif';
    const chars=Array.from(message),limit=qr?755:945;
    let line='',y=english?1297:1286;
    for(const ch of chars){
      if(ctx.measureText(line+ch).width>limit){ctx.fillText(line,65,y);line='';y+=36}
      line+=ch;
    }
    ctx.fillText(line,65,y);
    if(qr){
      const n=qr.getModuleCount(),u=Math.floor(174/(n+8)),side=(n+8)*u,x=1034-side,y=1325-side;
      ctx.fillStyle=ivory;ctx.fillRect(x,y,side,side);ctx.fillStyle='#211811';
      for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(qr.isDark(i,j))ctx.fillRect(x+(j+4)*u,y+(i+4)*u,u,u);
    }
    ctx.restore();
    el('result').querySelector('.proof-disc i').replaceChildren(disc);
    const print=canvas.cloneNode(false),out=print.getContext('2d');
    out.drawImage(canvas,0,0);out.drawImage(disc,360,515,650,650);
    return print;
  }
  let revision=0;
  function refreshDraft(){
    if(!library.hidden)syncPicks();
    const job=++revision;
    clearTimeout(draftTimer);
    if(el('liveDesign').hidden||el('compose').hidden)return;
    draftTimer=setTimeout(async()=>{
      if(!await loadMaterials()||job!==revision)return;
      await Promise.allSettled([loadTitleFaces(),document.fonts.load('36px Cormorant'),document.fonts.load('38px PosterCN'),document.fonts.load('80px Allura'),artPending,...snaps.map(s=>s.pending),...collageSheets.map(img=>img.decode()),window.cafeArt.decode(),document.fonts.load('100px PosterDisplay')]);
      if(el('compose').hidden||el('liveDesign').hidden)return;
      let qr;
      if(track.value)try{qr=qrcode(0,'M');qr.addData(new URL(track.value).href);qr.make()}catch{qr=null}
      const photo=await preparePhoto(),english=englishInput.value.trim();
      if(job!==revision||el('compose').hidden)return;
      const draft=el('draftPoster');
      draft.getContext('2d').drawImage(draw(qr,photo,english),0,0,draft.width,draft.height);
    },220);
  }
  el('remix').onclick=()=>{variation++;refreshDraft()};
  form.addEventListener('input',refreshDraft);
  form.addEventListener('change',refreshDraft);
  form.addEventListener('click',e=>{if(e.target.closest('#snapshots,#reset-art,#edit'))refreshDraft()});
  form.onsubmit = async event => {
    event.preventDefault();
    if(!el('importSong').hidden||el('previewCard').hidden)return;
    if(!await loadMaterials()){status.textContent='海报素材未能载入，请刷新页面后重试。';return}
    if(artPending)await artPending;
    await Promise.all(snaps.map(slot=>slot.pending));
    let qr;
    if(track.value){
      try{
        const url=new URL(track.value);
        if(!['https:','http:'].includes(url.protocol)||url.username||url.password)throw Error();
        qr=qrcode(0,'M');qr.addData(url.href);qr.make();
      }catch{track.setCustomValidity('请粘贴完整的 http 或 https 歌曲链接');track.reportValidity();return}
    }
    try{await Promise.all([window.cafeArt,...collageSheets].map(img=>img.decode()))}
    catch{status.textContent='海报素材未能载入，请刷新页面后重试。';return}
    await window.pressingArt?.decode().catch(()=>{});

    await Promise.allSettled([loadTitleFaces(),...['100px PosterDisplay','56px Allura','500 37px PosterSans','400 49px Cormorant','38px PosterCN'].map(font=>document.fonts.load(font))]);

    await document.fonts.ready;
    exporting=true;
    const job=++revision,[photo,english]=await Promise.all([preparePhoto(),showEnglish()]).finally(()=>{exporting=false});
    if(job!==revision)return;
    draw(qr,photo,english).toBlob(blob=>{
      if(!blob){status.textContent='图片生成失败，请重试。';return}
      const name=perfumeName();
      file=new File([blob],name.replace(/[\\/:*?"<>|]/g,'-')+'.png',{type:'image/png'});
      canvas.setAttribute('aria-label',name+' '+songInput.value.trim());
      stash();preview(true);
      const rows=blend.length?blend:plan;
      const snapshot=rows.length?rows.map(r=>({...r})):notes.map(n=>({name:n.value,mg:1}));
      const panel=el('similarPerfumes');
      panel.open=false;panel.querySelector("div").requestId=null;
      const list=panel.querySelector('div');
      list.replaceChildren();
      panel.ontoggle=()=>{
        if(!panel.open||list.childElementCount)return;
        const script=document.createElement('script');
        const render=()=>{
          if(panel.open&&panel.ontoggle===toggleHandler){
            window.showPerfumes(list,snapshot,!!rows.length);
            panel.scrollIntoView({block:'start'});
          }
        };
        const toggleHandler=panel.ontoggle;
        if(window.showPerfumes)return render();
        list.textContent='正在查找相似香水…';
        script.src='assets/perfumes.js?v=3';
        script.onload=render;
        script.onerror=()=>{list.textContent='暂时无法加载推荐，收起后可重试。'};
        document.head.append(script);
      };
    });
  };
  el('save').onclick=()=>{
    const link=document.createElement('a');
    link.href=URL.createObjectURL(file);link.download=file.name;link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  };
  el('send').onclick=async()=>{
    try{
      if(navigator.canShare?.({files:[file]})){
        await navigator.share({files:[file],title:perfumeName()});
      }else if(navigator.clipboard?.write && window.ClipboardItem){
        await navigator.clipboard.write([new ClipboardItem({'image/png':file})]);
        status.textContent='卡片已复制，可以粘贴到聊天窗口。';
      }else status.textContent='当前浏览器不支持直接分享，请保存图片后发送。';
    }catch(error){if(error.name!=='AbortError')status.textContent='未能分享，请保存图片后发送。'}
  };
  const source=el('sourceLink'), run=el('analyze');
  const apiRoot='';
  let session='',original='',cover=null,loadId=0;
  const thumbnail=el('art-preview'),upload=el('choose-art');
  const snaps=['左','右'].map((side,i)=>{
    const box=document.createElement('div'),pick=document.createElement('button'),reset=document.createElement('button');
    const input=document.createElement('input'),thumb=new Image();
    input.type='file';input.hidden=true;input.accept='image/jpeg,image/png,image/webp';input.id='snapshot-'+i;
    pick.type=reset.type='button';thumb.alt='';pick.append(thumb,side+'侧照片');
    reset.textContent='恢复默认';reset.hidden=thumb.hidden=true;
    box.append(pick,reset,input);el('snapshots').append(box);
    pick.onclick=()=>input.click();
    const slot={image:null,revision:0,reset(){
      this.revision++;this.image=null;thumb.removeAttribute('src');thumb.hidden=reset.hidden=true;
      pick.lastChild.textContent='导入'+side+'侧照片';
    }};
    slot.reset();reset.onclick=()=>{slot.reset();savePhotos()};
    slot.restore=src=>{
      const rev=++slot.revision;
      const img=new Image();img.src=src;
      slot.pending=img.decode().then(()=>{
        if(rev!==slot.revision)return;
        slot.image=img;slot.src=thumb.src=src;thumb.hidden=reset.hidden=false;
        pick.lastChild.textContent='更换'+side+'侧照片';
      });
    };
    input.onchange=()=>{
      const file=input.files[0];input.value='';if(!file)return;
      if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>15000000){
        status.textContent='请选择 15 MB 以内的 JPG、PNG 或 WebP 图片。';return;
      }
      const rev=++slot.revision;
      slot.pending=(async()=>{
        const url=URL.createObjectURL(file),img=new Image();
        try{
          img.src=url;await img.decode();if(rev!==slot.revision)return;
          const crop=document.createElement('canvas');crop.width=600;crop.height=840;
          const scale=Math.max(600/img.naturalWidth,840/img.naturalHeight);
          const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
          const c=crop.getContext('2d');c.fillStyle='#eee9df';c.fillRect(0,0,600,840);
          c.filter='grayscale(1) sepia(.12) contrast(1.07)';
          c.drawImage(img,(600-w)/2,(840-h)/2,w,h);
          slot.image=crop;slot.src=thumb.src=crop.toDataURL('image/jpeg',.85);savePhotos();
          thumb.hidden=reset.hidden=false;pick.lastChild.textContent='更换'+side+'侧照片';status.textContent='';
        }catch{status.textContent='图片无法读取，请换一张照片。'}
        finally{URL.revokeObjectURL(url)}
      })();
    };
    return slot;
  });
  function drawSnapshots(scene,random,photo){
    if(!photo&&!scene&&!snaps.some(slot=>slot.image))return;
    ctx.save();ctx.scale(1080/1122,1350/1402);
    const front=[[260,910],[463,949],[404,1244],[191,1201]];
    function clip(points){
      ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y);ctx.closePath();ctx.clip();
    }
    function framePhoto(img,points,x,y,angle){
      ctx.save();clip(points);ctx.translate(x,y);ctx.rotate(angle);
      ctx.drawImage(img,-109,-151,218,302);ctx.restore();
    }
    if(scene||photo){
      const sheet=collageSheets[0],offset=(scene-1)*sheet.naturalWidth/2;
      for(const [i,x,y,angle] of [[0,224,979,-.27],[1,331,1076,.19]]){
        ctx.save();ctx.translate(x,y);ctx.rotate(angle+(random()-.5)*.19);
        ctx.shadowBlur=16;ctx.shadowColor='#0009';ctx.fillStyle='#fff6e8';ctx.fillRect(-109,-153,218,306);
        ctx.shadowBlur=0;ctx.filter='grayscale(1) sepia(.16)';
        if(snaps[i].image)ctx.drawImage(snaps[i].image,-101,-145,202,283);
        else if(photo){
          const img=photo.img,w=img.width*.34,h=Math.min(img.height*.78,w*1.4);
          ctx.drawImage(img,(img.width-w)*(i?.85:.12),(img.height-h)*.42,w,h,-101,-145,202,283);
        }else ctx.drawImage(sheet,offset+(i?620:97),i?453:320,155,220,-101,-145,202,283);
        ctx.restore();
      }
      ctx.restore();return;
    }
    if(snaps[0].image){
      const cafeLayer=canvas.cloneNode(false);cafeLayer.getContext('2d').putImageData(cachedCafe.frame,0,0);
      framePhoto(snaps[0].image,[[89,877],[293,818],[374,1085],[172,1144]],232,980,-.285);
      ctx.save();clip(front);ctx.drawImage(cafeLayer,0,0,1122,1402);ctx.restore();
    }
    if(snaps[1].image)framePhoto(snaps[1].image,[[267,919],[454,956],[397,1233],[201,1194]],330,1075,.204);
    ctx.restore();
  }
  let artPending;
  function setArt(src,custom=false){return artPending=loadCover(src,custom)}
  async function loadCover(src,custom){
    const id=++loadId;
    cover=null;thumbnail.hidden=true;
    el('reset-art').hidden=!custom;
    el('reset-art').textContent=original?'恢复原封面':'移除图片';
    if(!src)return;
    const img=new Image();
    img.src=src;
    try{
      await img.decode();
      if(id!==loadId)return;
      const size=Math.min(img.naturalWidth,img.naturalHeight);
      const cropped=document.createElement('canvas');
      cropped.height=cropped.width=Math.min(1080,size);
      cropped.getContext('2d').drawImage(img,(img.naturalWidth-size)/2,(img.naturalHeight-size)/2,size,size,0,0,cropped.width,cropped.height);
      thumbnail.src=cropped.toDataURL('image/jpeg',.94);
      thumbnail.hidden=false;cover=cropped;savePhotos();
    }catch{if(id===loadId)status.textContent='图片无法读取，请换一张图片。'}
  }
  el('import-art').onclick=()=>upload.click();
  upload.onchange=async()=>{
    const photo=upload.files[0];
    if(!photo)return;
    upload.value='';
    if(!['image/jpeg','image/png','image/webp'].includes(photo.type)||photo.size>15000000){
      status.textContent='请选择 15 MB 以内的 JPG、PNG 或 WebP 图片。';return;
    }
    const url=URL.createObjectURL(photo);
    await setArt(url,true);URL.revokeObjectURL(url);
  };
  el('reset-art').onclick=()=>setArt(original).then(savePhotos);
  const chat=el('conversation'), feeling=el('feeling'), talk=el('talk'), state=el('talk-state');
  function paragraph(value,style=''){
    const line=document.createElement('p');
    line.className=style;line.textContent=value;chat.append(line);
    return line;
  }
  let plan=[],blend=[];
  const formula=document.createElement('div');
  formula.id='song-formula';
  form.querySelector('.accords').after(formula);
  const ingredient=r=>scentLibrary.find(a=>a.name===r.name);
  function showFormula(rows){
    formula.replaceChildren();
    formula.hidden=!rows.length;
    if(!rows.length)return;
    form.querySelector('.accords').hidden=true;
    layers.forEach((label,i)=>{
      const group=document.createElement('section');
      const title=document.createElement('span');
      title.textContent=label;group.append(title);
      for(const r of rows.filter(r=>ingredient(r).layer===i)){
        const button=document.createElement('button');
        button.type='button';
        button.textContent=r.name;
        button.onclick=()=>openMixer(ingredient(r),notes.map(n=>n.value),plan);
        group.append(button);
      }
      formula.append(group);
    });
    const wrap=document.createElement('div'),adopt=document.createElement('button');
    wrap.className='adoptWrap';adopt.type='button';adopt.textContent='直接采用建议配方';
    adopt.onclick=()=>openMixer(null,notes.map(n=>n.value),plan,true);
    wrap.append(adopt);formula.append(wrap);
  }
  function blendImpression([first,middle,last]){
    const textures='清苦的油香 鲜甜 清苦的柑橘香 微苦的酸气 尖俏的酸气 柔甜 果酸 清甜 蜜甜 青酸 微涩的果香 奶香 花瓣的甜 微苦的花香 浓甜 杏子香 青绿的凉意 粉香 干草香 凉意 松脂香 辛甜 微苦的草香 苹果香 树脂香 青涩的乳香 草汁味 青苦 咸鲜 茶涩 微辣 辛辣 清凉的辛香 鲜辣 暖辣 浓烈的辛香 清苦 干木香 奶油般的木香 草根的土气 深厚木香 烟熏味 暖甜 焦糖香 松脂香 微凉的烟气 苦香 皮革味 奶甜 干草香 焦苦 烘烤香 烟气 坚果香 咸味 干净的皂香 潮湿的土气 淡淡的咸味 咸腥 凉意'.split(' ');
    const quality=name=>textures[scentLibrary.find(x=>x.name===name)?.id];
    if(![first,middle,last].every(quality))return '';
    return [first,middle,last].map(n=>n+' · '+quality(n)).join('\n');
  }
  function songScene(data){return data.prose||blendImpression(data.notes)}
  function displayAdvice(data,initial){
    const recipe=data.recipe||[];
    const text=initial?songScene(data):data.prose;
    if(text)paragraph(text);
    if(!initial && data.reason && !data.generated)paragraph(data.reason,'reason');
    if(recipe.length){
      plan=recipe;
      notes.forEach((n,i)=>n.value=data.notes[i]);
      suggestName();
      showFormula(plan);el('mixOpen').textContent='微调配方';
      form.dataset.tint=window.recipeTint(plan);
    }else paragraph(data.notes.join(' · '),'suggestion');
    chat.scrollTop=initial?0:chat.scrollHeight;
    if(!restoring&&stage){stage='song';mixRows=[];stash()}
  }
  talk.onclick=async()=>{
    const message=feeling.value.trim(),id=session;
    if(!message||talk.disabled){feeling.focus();return}
    el('mixOpen').disabled=formula.inert=true;talk.disabled=true;state.textContent='正在调整配方…';
    const line=paragraph(message,'mine');chat.scrollTop=chat.scrollHeight;
    feeling.value='';
    try{
      const answer=await window.scentPair.adjust(message,notes.map(n=>n.value));
      if(session===id){if(answer.recipe){blend=[];displayAdvice(answer,false)}else paragraph(answer.prose);state.textContent=''}
    }catch(e){
      if(session===id){line.remove();if(!feeling.value)feeling.value=message;state.textContent=e.message}
    }finally{if(session===id)el("mixOpen").disabled=formula.inert=talk.disabled=false}
  };
  feeling.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();talk.click()}};
  const shelfKey='scent.bottles.v1';
  let bottleId='',stage='',mixRows=[],restoring=false,photoDB;
  function photos(){
    return photoDB??=new Promise((resolve,reject)=>{
      const req=indexedDB.open('scent-pictures',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('pictures');
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error);
    });
  }
  function readShelf(){
    try{return JSON.parse(localStorage.getItem(shelfKey)||'[]')}catch{return []}
  }
  function removePhotos(id){
    photos().then(db=>db.transaction('pictures','readwrite').objectStore('pictures').delete(id)).catch(()=>{});
  }
  function savePhotos(){
    if(!bottleId||restoring)return;
    const id=bottleId,pictures=[cover?thumbnail.src:'',...snaps.map(x=>x.image?x.src:'')];
    photos().then(db=>db.transaction('pictures','readwrite').objectStore('pictures').put(pictures,id))
      .catch(()=>{status.textContent='照片未能保存到此浏览器。'});
  }
  function stash(){
    if(!bottleId||restoring||!stage)return;
    const entry={id:bottleId,stage,at:Date.now(),mixRows,plan,blend,session,trackGenre,
      data:session?scentPair.snapshot():null,meta:el('analysis').textContent,
      chat:[...chat.children].filter(n=>!n.classList.contains("pending")).map(n=>[n.textContent,n.classList.contains('mine')]),
      name:songInput.value,url:track.value,notes:notes.map(n=>n.value),title:perfume.value,
      english:englishInput.value.trim(),hint:perfume.placeholder,message:el('message').value,picked,variation,createdAt,
      choices:['stickerSet','photoChoice','posterTheme'].map(id=>el(id).value)};
    const list=[entry,...readShelf().filter(x=>x.id!==bottleId)];
    try{
      localStorage.setItem(shelfKey,JSON.stringify(list.slice(0,10)));
      list.slice(10).forEach(x=>removePhotos(x.id));
    }catch{status.textContent='此浏览器无法保存配方，请在调香台导出配方。'}
  }
  function shelf(){
    const list=readShelf(),box=el('bottles'),rows=el('bottleList');
    rows.replaceChildren();box.hidden=!list.length;if(!list.length)return;
    box.querySelector('summary').textContent='我的香水 · '+list.length;
    box.open=true;
    for(const x of list){
      const row=document.createElement('div'),open=document.createElement('button'),del=document.createElement('button');
      open.type=del.type='button';
      open.textContent=(x.title||x.name||x.mixRows.slice(0,2).map(r=>r.name).join('与')||x.hint)+' · '+(x.stage==='card'?'编辑海报':x.stage==='mix'?'继续调香':'查看配方')+' · '+new Date(x.at).toLocaleDateString('zh-CN');
      open.onclick=()=>resumeBottle(x);
      del.textContent='删除';
      del.onclick=()=>{
        if(!confirm('删除这瓶香水和保存的照片？'))return;
        localStorage.setItem(shelfKey,JSON.stringify(readShelf().filter(r=>r.id!==x.id)));
        removePhotos(x.id);shelf();
      };
      row.append(open,del);rows.append(row);
    }
  }
  function resumeBottle(x){
    start();restoring=true;
    try{
      if(x.data)scentPair.restore(x.data);
      compose(x.session?{session:x.session,genre:x.trackGenre,name:x.name,notes:x.notes,recipe:x.plan,meta:x.meta,cloud:true,prose:x.chat[0]?.[0]}:null,x.url);
      bottleId=x.id;stage=x.stage;mixRows=x.mixRows;plan=x.plan;blend=x.blend;
      chat.replaceChildren();x.chat.forEach(([line,mine])=>paragraph(line,mine?'mine':''));
      songInput.value=x.name;perfume.value=x.title;perfume.placeholder=x.hint;el('message').value=x.message;
      
      notes.forEach((n,i)=>n.value=x.notes[i]);
      ['stickerSet','photoChoice','posterTheme'].forEach((id,i)=>el(id).value=x.choices[i]);
      picked=x.picked;variation=x.variation;createdAt=x.createdAt?new Date(x.createdAt):null;
      restoreMixer(mixRows,plan);
      if(stage==='card'){
        if(blend.length){showFormula(blend);form.dataset.tint=recipeTint(blend);form.querySelector('.accords').hidden=true}
        cardStage(true,x.english);heading.textContent='Your scent';refreshDraft();
      }else if(stage==='mix')openMixer(null,x.notes,plan);
      const rev=loadId;
      photos().then(db=>{
        const req=db.transaction('pictures').objectStore('pictures').get(x.id);
        req.onsuccess=()=>{
          if(bottleId!==x.id||!req.result||loadId!==rev)return;
          const [art,...sides]=req.result;
          if(art){original=art;setArt(art)}
          sides.forEach((src,i)=>{if(src&&!snaps[i].image)snaps[i].restore(src)});
          refreshDraft();
        };
      }).catch(()=>{});
    }finally{restoring=false}
  }
  window.resumeBench=()=>{
    const id=bottleId;
    resumeSong();compose(null,'');
    if(id)bottleId=id;
  };
  window.keepBlend=(rows,base)=>{
    if(restoring)return;
    if(!bottleId){
      bottleId=(crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'));session='';plan=base;blend=[];songInput.value=track.value=perfume.value=el('message').value='';chat.replaceChildren();
    }
    stage='mix';mixRows=rows;stash();
  };
  for(const event of ['input','change','click'])form.addEventListener(event,()=>{
    if(stage==='card'&&(blend.length||perfume.value||songInput.value||el('message').value))Promise.resolve().then(stash);
  });
  function start(){
    bottleId='';stage='';shelf();
    request?.abort();
    request=null;
    run.disabled=false;run.textContent='分析歌曲';
    heading.textContent='Your song';
    el('importSong').hidden=false;
    el('compose').hidden=el('result').hidden=true;
    status.textContent='';
    source.focus();source.select();
  }
  function cardStage(ready,saved=''){
    resetEnglish();
    el('englishField').hidden=!ready||!/[一-鿿]/.test(perfumeName());
    if(ready){initStickers();englishInput.value=saved;showEnglish()}
    for(const node of [library,el('stickerField'),el('photoField'),el('liveDesign'),el('themeField'),el('cover-tools'),el('snapshots'),perfume.parentElement,songInput.parentElement,el('message').parentElement,el('previewCard')])node.hidden=!ready;
    track.parentElement.hidden=!ready||!!session;
    el('analysis').hidden=el('consult').hidden=ready||!session;
    formula.hidden=ready||!plan.length;
    el('mixOpen').textContent=ready?'返回调香台':plan.length?'微调配方':'进入调香台';
    el('mixOpen').classList.toggle('primary',!ready);
    el('mixOpen').disabled=formula.inert=false;
  }
  window.musicArt=()=>cover;
  el('mixOpen').onclick=()=>openMixer(null,notes.map(n=>n.value),plan);
  window.applyFormula=(names,title,color,rows,advice,reference)=>{
    blend=rows;plan=reference;showFormula(rows);
    notes.forEach((n,i)=>n.value=names[i]);
    suggestName();
    perfume.placeholder=title;
    form.dataset.tint=color;
    form.querySelector('.accords').hidden=true;
    cardStage(true);
    preview(false);
    heading.textContent='Your scent';
    stage='card';mixRows=rows;stash();savePhotos();
    refreshDraft();
  };
  function compose(data,url){
    if(!restoring){bottleId=(crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'));stage='';mixRows=[]}
    resetPicks();library.open=false;variation=0;el('stickerSet').value='auto';createdAt=null;el('photoChoice').value='auto';el('posterTheme').value='auto';
    snaps.forEach(slot=>slot.reset());
    showFormula([]);plan=[];blend=[];delete form.dataset.tint;
    el('mixOpen').textContent='进入调香台';
    form.querySelector('.accords').hidden=false;
    el('importSong').hidden=true;
    songInput.value=data?.name || '';
    track.value=url;
    track.setCustomValidity('');
    songInput.setCustomValidity('');
    track.parentElement.hidden=!!data;
    trackGenre=data?.genre||'';session=data?.session||'';
    chat.replaceChildren();feeling.value='';talk.disabled=false;state.textContent='';
    el('analysis').replaceChildren();
    el('consult').hidden=!data;
    original=data?.cover||'';
    setArt(original);
    if(data){
      const info=document.createElement('strong');
      info.textContent=data.meta;
      el('analysis').append(info);
      notes.forEach((n,i)=>n.value=data.notes[i]);
      displayAdvice(data,true);
    }else{
      presetIndex=Math.max(activeIndex,0);setNotes();
    }
    perfume.value='';
    suggestName();
    el('message').value='';
    preview(false);
    cardStage(!data);refreshDraft();
    if(data){heading.textContent='Your song';stage='song';stash()}
    else stage='card';
  }
  el('again').onclick=start;
  el('manual').onclick=()=>{start();compose(null,'')};
  const versions=el('versions');
  function pick(choices,signal){
    return new Promise((resolve,reject)=>{
      versions.hidden=false;versions.replaceChildren();status.textContent='选一下你听的版本';
      run.textContent='等待选择';
      signal.addEventListener('abort',()=>{versions.hidden=true;reject(Error('取消'))},{once:true});
      for(const song of choices){
        const b=document.createElement('button');b.type='button';
        b.textContent=[song.trackName,song.artistName,song.collectionName,song.releaseDate?.slice(0,4)].filter(Boolean).join(' · ');
        b.onclick=()=>{versions.hidden=true;status.textContent='';run.textContent='正在调香…';resolve(song)};
        versions.append(b);
      }
    });
  }
  source.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();run.click()}};
  let warm;
  source.oninput=()=>{
    if(request){start();source.setSelectionRange(source.value.length,source.value.length)}
    warm?.job.abort();warm=null;
    const input=source.value.trim();
    if(!/https?:\/\/(?:163cn\.tv|music\.apple\.com|(?:m\.)?music\.163\.com)\//i.test(input))return;
    const job=new AbortController();
    warm={input,job,result:window.scentPair.search(input,job.signal).catch(()=>null)};
  };
  run.onclick=async()=>{
    const input=source.value.trim();
    if(!input){status.textContent='请输入歌名和歌手，或粘贴完整分享文字。';return}
    const ready=warm?.input===input?warm:null;
    warm=null;
    const job=request=ready?.job||new AbortController();
    run.disabled=true;run.textContent='正在读取歌曲并调香…';status.textContent='';
    const timer=setTimeout(()=>job.abort(),100000);
    try{

      const found=(await ready?.result)||await window.scentPair.search(input,job.signal);
      const song=found.choices.length?await pick(found.choices,job.signal):found.song;
      const link=found.link||song.trackViewUrl||'';
      if(job!==request)return;
      const data=await window.scentPair.make(song,job.signal);
      if(job===request){
        compose(data,link);
        const current=bottleId;
        const active=()=>bottleId===current&&stage==='song'&&!request&&!talk.disabled&&!chat.querySelector('.mine')&&!el('compose').hidden;
        const analyze=async()=>{
          state.textContent='';
          let issue='';
          const loading=paragraph('正在结合曲风和歌词细调…','pending');
          const slow=setTimeout(()=>{loading.textContent='云端还在分析，你可以先调整配方。'},6500);
          try{
            const result=await data.refine(active);
            if(!active())return;
            if(result?.issue)issue=result.issue;
            else if(result){chat.replaceChildren();displayAdvice(result,true);return}
          }catch{}finally{clearTimeout(slow);loading.remove()}
          if(!active())return;
          state.textContent=issue||'暂时没收到云端分析，配方已保留。';
          const retry=document.createElement('button');
          retry.type='button';retry.textContent='重新分析';
          retry.onclick=()=>{if(active())analyze()};
          state.append(' ',retry);
        };
        Promise.resolve().then(analyze);
      }
    }catch(error){
      if(job===request)status.textContent=job.signal.aborted?'读取超时，请重试。':error.message;
    }finally{
      clearTimeout(timer);
      if(job===request){request=null;run.disabled=false;run.textContent='分析歌曲'}
    }
  };
  return useBlend=>{
    start();
    if(useBlend){
      compose(null,'');
      chosenNotes.forEach((item,i)=>{if(item)notes[i].value=item.name});
      suggestName();
      heading.textContent='Your blend';
    }
  };
})();
