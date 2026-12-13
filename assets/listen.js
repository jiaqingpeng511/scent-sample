window.scentPair=(()=>{
const [palettes,cues,axes]=[[["重型摇滚", "hard rock|metal|punk|重金属|金屬|朋克", "黑胡椒 生姜 烟茶 冷杉脂 愈创木 沉香"], ["摇滚", "rock|摇滚|搖滾", "葡萄柚 黑胡椒 鼠尾草 小豆蔻 雪松 岩兰草"], ["爵士", "jazz|爵士|swing", "佛手柑 无花果 小豆蔻 烟茶 檀香"], ["民谣", "folk|country|民谣|民謠|乡村|鄉村|singer.songwriter|创作歌手", "苦橙叶 青苹果 无花果叶 鼠尾草 柏木"], ["古典", "classical|古典|piano|钢琴|鋼琴|orchestral", "梨 白茶 芍药 乳香 雪松"], ["电子舞曲", "dance|house|disco|techno|edm|舞曲", "青柠 薄荷 罗勒 松针 白麝香"], ["电子", "electronic|电子|電子|synth", "青柠 水汽 松针 冷杉脂 雪松"], ["氛围", "ambient|new age|氛围|氛圍", "水汽 白茶 薰衣草 乳香 浮木"], ["灵魂乐", "r&b|rnb|soul|灵魂|節奏藍調", "黑醋栗 无花果 茉莉 小豆蔻 琥珀 檀香"], ["说唱", "hip.hop|rap\\b|嘻哈|说唱|說唱", "黑胡椒 葡萄柚 烟茶 小豆蔻 岩兰草 沉香"], ["拉丁", "latin|salsa|reggaeton|拉丁", "青柠 甜橙 橙花 罗勒 岩兰草"], ["雷鬼", "reggae|雷鬼", "青柠 苦橙叶 罗勒 无花果叶 浮木"], ["流行", "pop|流行", "甜橙 梨 橙花 芍药 白麝香"], ["独立", "indie|alternative|独立|另類|另类", "苦橙叶 青叶 无花果叶 白茶 柏木"]], [["海边|海岸|海浪|海水|潮汐|大海|\\b(ocean|sea|shore)\\b", "海盐 海茴香 海藻 浮木"], ["雨|潮湿|积水|\\brain\\w*\\b", "水汽 青叶 苔藓 岩兰草"], ["花园|花瓣|七里香|茉莉|花香|鲜花|花开|\\bflowers?\\b", "梨 橙花 铃兰 白麝香"], ["阳光|晴天|夏天|夏日|\\b(sunshine|summer|sunny)\\b", "甜橙 佛手柑 橙花 白麝香"], ["森林|松林|树林|\\bforest\\b", "苦橙叶 松针 雪松 苔藓"], ["雪地|寒冬|冰雪|\\b(snow|winter)\\b", "薄荷 松针 冷杉脂"], ["夜里|夜晚|深夜|\\bnight\\b", "黑醋栗 茉莉 檀香"], ["清风|微风|风吹|\\bbreez\\w*\\b", "佛手柑 白茶 浮木"], ["童年|小时候|老家|故乡|\\bchildhood\\b", "青苹果 桂花 柏木"], ["离别|告别|分手|再见|\\bgoodbye\\b", "葡萄柚 白茶 岩兰草"]], [["柠檬皮 佛手柑 青柠 葡萄柚 铃兰 白茶 白麝香 青叶 橙花", "黑醋栗 黑胡椒 沉香 没药 烟茶 岩兰草 咖啡"], ["黑醋栗 无花果 小豆蔻 檀香 琥珀 安息香 可可 黄桃", "水汽 梨 白茶 铃兰 海盐 白麝香 浮木"], ["青苹果 生姜 青柠 罗勒 粉红胡椒 松针 雪松 柏木", "蜜橘 梨 薰衣草 洋甘菊 檀香 白麝香"], ["酸樱桃 葡萄柚 黑胡椒 红玫瑰 乳香 愈创木", "佛手柑 梨 白茶 无花果叶 芍药 浮木 白麝香"]]];
let scores,parts;
const words=(s,k)=>s.split(' ').forEach(n=>{const i=scentLibrary.findIndex(x=>x.name===n);if(i>=0)scores[i]+=k});
function plan(){
 const recipe=[],notes=[];
 [[65,35],[56,29,15],[70,30]].forEach((weights,i)=>{
 const fixed=locked?.get(i);
 if(fixed&&!fixed.some(r=>banned.has(r.name))){notes.push(fixed[0].name);recipe.push(...fixed);return}
 locked?.delete(i);
 const rows=scentLibrary.filter(x=>x.layer===i&&!banned.has(x.name)).sort((a,b)=>scores[b.id]-scores[a.id]);
 if(!rows.length)throw Error('这一层的香材都去掉了，请保留至少一种。');
 notes.push(rows[0].name);
 const selected=rows.slice(0,weights.length),w=selected.map((x,j)=>weights[j]*Math.exp(Math.max(-2,scores[x.id]-scores[rows[0].id])*.7)),sum=w.reduce((a,b)=>a+b);
 const amounts=w.map(v=>Math.floor(parts[i]*100*v/sum));amounts[0]+=parts[i]*100-amounts.reduce((a,b)=>a+b);
 selected.forEach((x,j)=>recipe.push({name:x.name,mg:amounts[j]}));
 });
 return {recipe,notes,generated:true,analysisVersion:6};
}
function deadline(parent,ms){
 const controller=new AbortController();
 const cancel=()=>controller.abort();
 if(parent?.aborted)cancel();
 else parent?.addEventListener('abort',cancel,{once:true});
 setTimeout(()=>{parent?.removeEventListener('abort',cancel);cancel()},ms);
 return controller.signal;
}
const copyRows=rows=>rows.map(row=>({...row}));
async function measureAudio(url,signal){
 if(!url||!/^https:\/\/[\w.-]+\.itunes\.apple\.com\//.test(url))return;
 const r=await fetch(url,{signal:deadline(signal,3000)});
 if(!r.ok)return;
 const ctx=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,16000),buf=await ctx.decodeAudioData(await r.arrayBuffer());
 if(signal.aborted)return;
 const x=buf.getChannelData(0),vol=[];let hf=0,bass=0,total=0,low=0;
 for(let i=1;i+320<x.length&&i<480000;i+=320){
  let power=0;
  for(let j=i;j<i+320;j++){low+=.08*(x[j]-low);bass+=low*low;hf+=(x[j]-x[j-1])**2;power+=x[j]*x[j]}
  total+=power;vol.push(Math.log(.001+Math.sqrt(power/320)));
 }
 if(total<.001)return;
 // Count distinct accents, ignoring silence and consecutive frames of one attack.
 const ordered=vol.slice().sort((a,b)=>a-b),quantile=q=>ordered[Math.floor(q*ordered.length)];
 const floor=quantile(.85)-2.6;
 let hits=0,last=-6;
 for(let i=2;i<vol.length;i++){
   if(i-last>=5&&vol[i]>floor&&vol[i]-Math.min(vol[i-1],vol[i-2])>.38){hits++;last=i}
 }
 const attacks=hits/(vol.length*.02);
 const clamp=v=>Math.max(-1,Math.min(1,v));
 const dims=[clamp((hf/total-.115)*8),clamp((bass/total-.37)*4),clamp((attacks-3)*.34),clamp((quantile(.9)-quantile(.1)-1)*.95)];
 return dims;
}
async function audio(url,signal){
 if(!url)return;
 const key='scent.sound.v1.'+url.split('?')[0];
 let dims;
 try{dims=JSON.parse(sessionStorage.getItem(key))}catch{}
 if(!Array.isArray(dims)||dims.length!==4||!dims.every(v=>Number.isFinite(v)&&Math.abs(v)<=1)){
   dims=await measureAudio(url,signal);
   if(!dims||signal.aborted)return;
   try{sessionStorage.setItem(key,JSON.stringify(dims))}catch{}
 }
 if(signal.aborted)return;
 const [light,body,pulse,contrast]=dims;
 words(axes[0][light>0?0:1],Math.abs(light)*.28);
 if(pulse<.22&&body>0)words('黑胡椒 生姜',-.1);
 words(body>0?'岩兰草 檀香 琥珀':'浮木 白麝香',Math.abs(body)*.42);
 if(body>0){
   words('黑醋栗 无花果',body*.23);
   words(pulse>.22?'生姜 小豆蔻 雪松':light<.1?'无花果叶 白茶 檀香':'罗勒 鼠尾草 岩兰草',body*.28);
 }else words('水汽 青叶 白茶 铃兰',-body*.24);
 if(pulse>0)words('青柠 生姜 粉红胡椒 罗勒 雪松',pulse*.36);
 else if(light<-.12&&body>.1)words('黑胡椒 烟茶 岩兰草 愈创木',-pulse*.4);
 else words('苦橙叶 白茶 柏木',-pulse*.16);
 words(contrast>0?'葡萄柚 黑胡椒 乳香 岩兰草':'佛手柑 无花果叶 鼠尾草 檀香',Math.abs(contrast)*.33);
 parts[0]+=Math.round(light*4+pulse*4);parts[2]+=Math.round(body*7);parts[1]=100-parts[0]-parts[2];return dims;
}
const lookupCache=new Map();
function lookup(params,signal){
 const query=JSON.stringify(params);
 const cacheId=params.id&&'scent.recording.'+params.id;
 if(cacheId)try{
 const cached=JSON.parse(sessionStorage.getItem(cacheId));
 if(cached&&Date.now()-cached.time<1800000&&cached.song.trackId===Number(params.id))return Promise.resolve([cached.song]);
 }catch{}
 if(lookupCache.has(query))return Promise.resolve(copyRows(lookupCache.get(query)));
 return new Promise((resolve,reject)=>{
 const key='song'+crypto.getRandomValues(new Uint32Array(2)).join('');
 const script=document.createElement('script');
 const end=()=>{clearTimeout(timer);script.remove();delete window[key];signal.removeEventListener('abort',fail)};
 const fail=()=>{end();window[key]=()=>{};setTimeout(()=>delete window[key],60000);reject(Error('未找到歌曲，请输入歌名和歌手，或选择自己调香。'))};
 const timer=setTimeout(fail,params.id?9000:4500);signal.addEventListener('abort',fail,{once:true});
 window[key]=data=>{end();
 if(cacheId&&data.results?.[0]?.previewUrl)try{sessionStorage.setItem(cacheId,JSON.stringify({time:Date.now(),song:data.results[0]}))}catch{}
 if(data.results?.length){if(lookupCache.size>=40)lookupCache.clear();lookupCache.set(query,copyRows(data.results))}resolve(data.results||[])};
 script.onerror=fail;
 script.src='https://itunes.apple.com/'+(params.id?'lookup':'search')+'?'+new URLSearchParams({...params,callback:key});
 document.head.append(script);
 });
}
const clean=x=>simplify(x).toLowerCase().replace(/[^\p{L}\d]/gu,'');
const aliases={'陶喆':['davidtao','陶吉吉'],'周杰伦':['jaychou'],'王菲':['fayewong']};
function same(a,b){
 const names=x=>Object.entries(aliases).find(([n,v])=>clean(x)===n||v.includes(clean(x)))?.[0]||clean(x);
 return !!a&&!!b&&(names(a)===names(b)||b.split(/\s+(?:&|\/|feat\.)\s+/i).some(x=>names(x)===names(a)));
}
const splitCredit=name=>name.match(/^(.+?)\s*[(（\[]\s*(?:feat(?:uring)?|ft)\.?\s+(.+?)[)）\]]\s*$/i);
const girl=['那个女孩','陶喆 / 卢广仲',1305657769,'再见你好吗'];
const known={'163cn.tv/bm9iOLUd':girl,'music.163.com/26425119':girl,'163cn.tv/bm9HFZyo':['望春风','陶喆',1416149934],'music.163.com/150660':['望春风','陶喆',1416149934],'163cn.tv/bm7bPBcY':['Riding With the King','Eric Clapton']};
async function search(input,signal){
 connect();
 const link=input.match(/https?:\/\/[^\s<>「」【】，。！；）]+/i)?.[0]||'';
 let title=input.match(/《([^》]+)》/)?.[1]?.trim();
 let artist=input.match(/分享\s*(.+?)的单曲/)?.[1]?.trim();
 let term=input.replace(link,'').replace(/\s*[(（]来自.*$/,'').trim(),params,hit;
 if(link){
 const u=new URL(link);
 if(u.hostname==='music.apple.com'){
 const id=u.searchParams.get('i')||u.pathname.split('/').pop();
 if(/^\d+$/.test(id))params={id,country:u.pathname.split('/')[1]||'us'};
 }else if(!term&&u.hostname==='open.spotify.com'){
 try{term=(await (await fetch('https://open.spotify.com/oembed?url='+encodeURIComponent(link),{signal})).json()).title}catch{}
 }else if(/^(163cn\.tv|(?:m\.)?music\.163\.com)$/.test(u.hostname)){
 const key=u.hostname==='163cn.tv'?u.hostname+u.pathname:'music.163.com/'+link.match(/(?:[?&]id=|\/song\/)(\d+)/)?.[1];
 hit=known[key];
 if(hit&&!title)[title,artist]=hit;
 if(!term&&!title){
 try{
 const res=await fetch(link,{signal:deadline(signal,4500)});
 const id=res.url.match(/(?:[?&]id=|\/song\/)(\d+)/)?.[1];
 if(id){const data=await (await fetch('https://music.163.com/api/song/detail/?id='+id+'&ids=%5B'+id+'%5D',{signal})).json();
 title=data.songs[0].name;artist=data.songs[0].artists[0].name}
 }catch{}
 }
 }
 }
 const singers=artist?.split(/\s*[/／]\s*/).filter(Boolean)||[];
 artist=singers[0];
 if(hit?.[2]&&clean(title)===clean(hit[0])&&same(artist,hit[1]))params={id:hit[2],country:'tw'};
 if(title)term=[title,artist].filter(Boolean).join(' ');
 if(!params&&!term)throw Error('这条短链接没有带出歌名，请在链接前补上歌名，或粘贴完整分享文字。');
 const cn=/[一-鿿]/.test(term),regions=cn?['tw','hk','us']:['us','gb'];
 let candidates=[];
 for(const country of regions){
 if(signal.aborted)throw Error('已取消');
 const rows=await lookup(params||{term:term.slice(0,140),entity:'song',limit:20,country},signal).catch(()=>[]);
 for(const row of rows){
 if(!row.trackName||candidates.some(x=>x.trackId===row.trackId))continue;
 const credit=splitCredit(row.trackName);
 const n=clean(credit?.[1]||row.trackName),a=clean(row.artistName),q=clean(term);
 if(title&&n!==clean(title)&&clean(row.trackName)!==clean(title))continue;
 const credited=[row.artistName,credit?.[2]].filter(Boolean).join(' / ');
 if(singers.length>1&&!singers.every(x=>same(x,credited))&&row.trackId!==hit?.[2])continue;
 if(credit){row.trackName=credit[1];row.artistName=credited}
 if(singers.length>1)row.artistName=singers.join(' / ');
 row.rank=(n===q?5:0)+(q===a+n||q===n+a?9:0)+(same(artist,row.artistName)?10:0)+(!/live|remix|现场|伴奏|翻唱/i.test(simplify(row.trackName))?1:0)+(row.previewUrl?1:0);
 candidates.push(row);
 }
 candidates.sort((a,b)=>b.rank-a.rank);
 if(params||candidates.length&&(!artist||same(artist,candidates[0].artistName)))break;
 }
 if(hit?.[2]&&!candidates.some(x=>x.trackId===hit[2])){
 const backup=params?[]:await lookup({id:hit[2],country:'tw'},signal).catch(()=>[]);
 candidates.unshift({collectionName:hit[3]||'David Tao',primaryGenreName:'華語流行樂',...backup[0],trackName:hit[0],artistName:hit[1],trackId:hit[2]});
 }
 if(!candidates.length&&title&&artist)candidates.push({trackName:title,artistName:singers.join(' / '),trackId:0});
 if(!candidates.length)throw Error('没有找到对应的录音。请补上歌手，或选择自己调香。');
 const song=candidates[0];
 const auto=params||same(artist,song.artistName)||song.rank>=9||hit&&!artist;
 return {song,link,choices:auto?[]:candidates.slice(0,8)};
}
let history=[],generation=0;
const readings=new Map();
const routes=['https://scent-sample-api.scent-cloud-api.workers.dev/compose','https://scent-mobile-api.pages.dev/compose'];
let probe,probeAt=0;
function connect(){
 if(probe&&Date.now()-probeAt<45000)return probe;
 probeAt=Date.now();
 probe=new Promise(resolve=>{
   let failures=0;
   for(const url of routes)fetch(url,{signal:deadline(null,4200),credentials:'omit'})
   .then(async r=>{if(!r.ok||!(await r.json()).ready)throw Error();resolve(url)})
   .catch(()=>{if(++failures===routes.length)resolve(null)});
 });
 return probe;
}
const cacheKey='scent.readings.v2';
try{
 for(const [key,value] of JSON.parse(localStorage.getItem(cacheKey)||'[]')){
   if(Date.now()-value.at<7*86400000&&typeof value.story==='string'&&Array.isArray(value.prefer)&&Array.isArray(value.avoid))readings.set(key,value);
 }
}catch{}
async function compose(scene,signal,recording={}){
 try{
 const notes=plan().recipe.map(x=>x.name);
 const key=JSON.stringify([trackContext,notes]);
 if(!scene&&readings.has(key))return readings.get(key);
 const url=await connect();
 if(!url){probe=null;return {issue:'两条分析线路都未连通，请切换网络后重试。'}}
 const timeout=deadline(signal,scene?22000:35000);
 const options={method:'POST',credentials:'omit',headers:{'Content-Type':'text/plain;charset=UTF-8'},signal:timeout,
 body:JSON.stringify({song:trackContext,notes,scene,history,...recording})};
 let r;
 try{r=await fetch(url,options)}catch(error){
   if(timeout.aborted)throw error;
 }
 if(!r||r.status>=500){
   const backup=routes.find(x=>x!==url);
   r=await fetch(backup,options);
   if(r.ok){probe=Promise.resolve(backup);probeAt=Date.now()}
 }
 if(!r.ok){
   probe=null;
   return {issue:r.status===429?'请求较多，请稍等一分钟再试。':'云端暂时未能完成分析，请重试。'};
 }
 const a=await r.json();
 if(a.story&&Array.isArray(a.prefer)&&Array.isArray(a.avoid)){
 if(!scene){
   a.at=Date.now();readings.set(key,a);
   if(readings.size>30)readings.delete(readings.keys().next().value);
   try{localStorage.setItem(cacheKey,JSON.stringify([...readings]))}catch{}
 }
 return a;
 }
 }catch(e){probe=null;return {issue:e.name==='AbortError'?'云端响应超时，请重试。':'网络连接中断，请重试。'}}
 return null;
}
let banned,initial,initialParts,lastStory,trackContext,locked;
async function make(song,signal){
 generation++;history=[];
 const name=simplify(song.trackName),artist=simplify(song.artistName),album=simplify(song.collectionName),genre=simplify(song.primaryGenreName),year=(song.releaseDate||'').slice(0,4);
 const context=name+' '+genre;
 const task=sceneSense.match(context,4500);
 scores=scentLibrary.map(()=>0);parts=[23,43,34];banned=new Set();locked=new Map();lastStory='';
 const styles=palettes.filter(([,pattern])=>new RegExp(pattern,'i').test(genre));
 for(const [,pattern,notes] of styles)words(notes,/^(华语流行乐|流行乐|pop|mandopop)$/i.test(genre) ? .09 : .29/Math.sqrt(styles.length));
 for(const [pattern,notes] of cues)if(new RegExp(pattern,'i').test(name))words(notes,.12);
 const blues=/\bblues\b|蓝调/i.test(genre)&&!/rhythm.*blues|节奏蓝调/i.test(genre),rock=/rock|摇滚/i.test(genre);
 if(blues)words('葡萄柚 黑胡椒 烟茶 小豆蔻 岩兰草 愈创木',.32);
 if(blues&&rock){words('葡萄柚 黑胡椒 烟茶 雪松',.44);words('雪松 烟茶',.45);parts=[28,34,38]}
 const coverTask=(async()=>{
 let cover='';
 try{const r=await fetch(song.artworkUrl100.replace('100x100bb','500x500bb'),{signal:deadline(signal,2200)});if(r.ok)cover=URL.createObjectURL(await r.blob())}catch{}
 return cover;
 })();
 let dims;
 try{dims=await audio(song.previewUrl,signal)}catch{}
 const sense=await task;
 if(signal.aborted)throw Error('取消');
 if(sense.used)semantic(sense.similar,dims ? .035 : .09);
 let chosen=sense.ranked.find(x=>x.hits.length);
 if(!chosen&&sense.ranked[0]?.score>.48)chosen=sense.ranked[0];
 if(chosen)words(chosen.notes,dims ? .07 : .18);
 const [opening,heart,base]=plan().notes;
 const prose=dims?[
   dims[0]<-.12?'音色偏暗':dims[0]>.12?'高音很亮':'高低音色相对均衡',
   dims[2]>.22?'声音一下接一下，起落很密':dims[2]<-.22?'每一下起音之间都留着空隙':'起音的疏密适中',
   dims[3]>.22?'强弱反差很大':dims[3]<-.22?'力度变化很小':'',
 ].filter(Boolean).join('，')+'。'+(dims[1]>.2?'低音有分量，尾调里多留了些'+base:dims[1]<-.2?'低音轻，前面的'+opening+'更容易露出来':'从'+opening+'转到'+heart+'，最后留下'+base)+'。':'';
 if(signal.aborted)throw Error('取消');
 const sound=dims?dims.map((v,i)=>[
 ['音色偏暗','音色均衡','高频明亮'],['低频轻','低频适中','低频厚实'],
 ['起音稀疏','起音适中','起音密集跳跃'],['强弱平稳','强弱适中','强弱起伏明显']
 ][i][v<-.22?0:v>.22?2:1]).join('、'):'';
 trackContext=[artist,name,genre,sound,album,year].filter(Boolean).join('，');

 let pending=compose('',signal,{title:name,artist});
 const cover=await coverTask;
 const id=generation;
 const refine=async active=>{
 const ai=await (pending||compose('',signal,{title:name,artist}));
 pending=null;
 if(!ai||id!==generation||signal.aborted||!active())return null;
 if(ai.issue)return ai;
 if(ai.prefer.length){
   scores=scores.map(x=>x*.62);
   ai.prefer.forEach((n,i)=>words(n,.95-.07*i));
   words(ai.avoid.join(' '),-.7);
 }
 trackContext=[name,artist,ai.style,sound,genre,album].filter(Boolean).join('，');
 initial=scores.slice();lastStory=ai.story;
 return {...plan(),cloud:true,prose:ai.story};
 };
 if(signal.aborted)throw Error('取消');
 initial=scores.slice();initialParts=parts.slice();lastStory=prose;
 return {...plan(),refine,prose,name,artist,album,genre,year,cover,session:String(song.trackId),meta:[artist,name,album?'《'+album+'》':'',genre,year].filter(Boolean).join(' · ')};
}
function semantic(v,k){
 if(v.length!==60)return;
 const avg=v.reduce((a,b)=>a+b)/60,dev=Math.sqrt(v.reduce((a,b)=>a+(b-avg)**2,0)/60)||1;
 scores=scores.map((s,i)=>s+k*Math.max(-2,Math.min(2,(v[i]-avg)/dev)));
}
const groups=[
 [/甜|糖果/,'甜橙 蜜橘 酸樱桃 梨 黄桃 无花果 红玫瑰 桂花 香草 可可 杏仁 蜂蜜 零陵香豆 肉桂 安息香'],
 [/清爽|清新|清凉/,'青柠 薄荷 白茶 白麝香'],[/木质|木头|木香/,'苦橙叶 松针 檀香 雪松 柏木 浮木 沉香 愈创木'],
 [/花香|花味|花调/,'红玫瑰 茉莉 橙花 芍药 铃兰 桂花 薰衣草 洋甘菊'],[/暖/,'甜橙 肉桂 琥珀'],[/海风|海边/,'海盐 海茴香 浮木'],[/烟味|烟熏|烟气/,'烟茶 愈创木'],[/洒脱|辛辣|辛香/,'黑胡椒 小豆蔻 生姜 粉红胡椒 丁香 肉桂'],[/柑橘/,'柠檬皮 甜橙 佛手柑 葡萄柚 青柠 蜜橘'],[/果香/,'酸樱桃 青苹果 梨 蜜橘 甜橙 黄桃 黑醋栗 无花果']];
async function adjust(raw,old){
 const msg=simplify(raw);const previous=plan();
 if(/重来|恢复原|重新开始/.test(msg)){history=[];scores=initial.slice();parts=initialParts.slice();banned.clear();locked.clear();return {...plan(),prose:'还是用起初那一瓶吧。'}}
 const clauses=msg.replace(/(换成|改成|多一点|加一点|不要|去掉|保留|再加|少一点)/g,'，$1').split(/[，,。；、]/).filter(Boolean);
 const neg=/不要|去掉|不喜欢|不想|不用|别放|避开|拒绝|不加|没有|不能有|不要有|不带/;
 const pos=clauses.filter(c=>!c.includes('保留')&&!neg.test(c)&&!/少|减|太甜/.test(c)).join('，');
 const id=generation;
 const simple=clauses.length>0&&clauses.every(c=>{
 const target=c.trim().replace(/^(?:请|帮我)?(?:不要|去掉|不喜欢|不想要|别放|不加|保留|再加|加一点|多一点|少一点|减少|增加)/,'').replace(/(?:不变|少一点|多一点|一点|一些|了|吧|！|!)$/,'');
 return target!==c.trim()&&(['前调','中调','后调'].includes(target)&&/保留|不变/.test(c)||scentLibrary.some(x=>x.name===target)||groups.some(([re])=>re.exec(target)?.[0]===target));
 });
 const [sense,reply]=await Promise.all([sceneSense.match(pos||msg,10000),simple?null:compose(msg)]);
 const ai=reply?.issue?null:reply;
 if(id!==generation)throw Error('取消');
 const snapshot=[scores.slice(),new Set(banned),new Map(locked)];
 let selected=sense.ranked.filter(x=>x.hits.length&&pos&&x.hits.some(w=>pos.includes(w))).slice(0,3);
 if(!selected.length&&pos&&sense.used&&sense.ranked[0].score>.32)selected=[sense.ranked[0]];
 let changed=false;
 if(pos&&(selected.length||sense.used&&pos.length>=5)){
 scores=scores.map((x,i)=>.32*x+.2*initial[i]);
 semantic(sense.similar,.17);
 selected.forEach((x,i)=>words(x.notes,1.12-i*.16));changed=true;
 }
 if(ai){
 if(pos&&ai.prefer.length){words(ai.prefer.join(' '),1.45);changed=true}
 const unknownExclusion=clauses.some(c=>neg.test(c)&&!groups.some(([re])=>re.test(c))&&!scentLibrary.some(x=>c.includes(x.name)));
 if(unknownExclusion)for(const n of ai.avoid){
 const layer=scentLibrary.find(x=>x.name===n)?.layer;
 const label=['前调','中调','后调'][layer];
 if(locked.has(layer)||msg.includes('保留'+label)||msg.includes(label+'不变'))continue;
 banned.add(n);changed=true;
 }
 }
 const retained=[];
 for(const part of clauses){
 const remove=neg.test(part),less=/少|减|太甜|淡些/.test(part);
 const mod=(list,k)=>{for(const n of list.split(' ')){
 const item=scentLibrary.find(x=>x.name===n);
 if(item&&k>2&&!part.includes('保留'))locked.delete(item.layer);
 if(remove)banned.add(n);else if(!less)banned.delete(n);
 }words(list,remove?0:less?-1.5:k);changed=true};
 for(const [re,s] of groups)if(re.test(part))mod(s,.7);
 for(const x of scentLibrary)if(part.includes(x.name))mod(x.name,2.4);
 old.forEach((n,i)=>{if(part.includes('保留'+['前调','中调','后调'][i])||part.includes(['前调','中调','后调'][i]+'不变')){
 retained.push(n);locked.set(i,previous.recipe.filter(r=>scentLibrary.find(x=>x.name===r.name).layer===i))}});
 }
 retained.forEach(n=>{if(!banned.has(n))words(n,4)});
 if(!changed&&!retained.length)return {prose:'能再说一件你记得的东西吗？比如那天衣服上沾的气味。'};
 let p;
 try{p=plan()}catch(e){[scores,banned,locked]=snapshot;throw e}
 history=[...history,msg].slice(-3);
 const added=[],story=selected.find(x=>x.story!==lastStory)?.story;
 const diff=p.recipe.filter(r=>!previous.recipe.some(x=>x.name===r.name));
 added.push(...diff.slice(0,3).map(x=>x.name));
 const note=added[0]||p.notes[1];
 const detail=scentLibrary.find(x=>x.name===note).note;
 const line=simple?'':ai?.story||'';
 lastStory=line;
 const excluded=previous.recipe.map(x=>x.name).filter(n=>banned.has(n));
 p.prose=(line?line+'\n':'')+(excluded.length?'这回把'+excluded.join('、')+'拿掉了。':'')+(added.length?'我添了'+added.join('、').replace(/、([^、]+)$/,'和$1')+'。':JSON.stringify(previous.recipe)===JSON.stringify(p.recipe)?'这一版的分量照旧。':'分量也跟着调了调。');
 return p;
}
function snapshot(){
 return {scores,parts,banned:[...banned],locked:[...locked],initial,initialParts,lastStory,trackContext,history};
}
function restore(x){
 generation++;
 ({scores,parts,initial,initialParts,lastStory,trackContext,history}=x);
 banned=new Set(x.banned);locked=new Map(x.locked);
}
async function translate(name){
 const primary=await connect();
 if(!primary)return '';
 const signal=deadline(null,18000);
 for(const url of [primary,...routes.filter(x=>x!==primary)]){
   try{
     const r=await fetch(url,{method:'POST',credentials:'omit',signal,body:JSON.stringify({task:'translate',song:name,notes:[]})});
     if(r.status>=500)continue;
     if(!r.ok)return '';
     return (await r.json()).english||'';
   }catch{if(signal.aborted)break}
 }
 return '';
}
return {search,make,adjust,snapshot,restore,translate}
})();
