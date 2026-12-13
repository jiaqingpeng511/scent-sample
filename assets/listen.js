window.scentPair=(()=>{
const [palettes,cues,axes]=[[["重型摇滚", "hard rock|metal|punk|重金属|金屬|朋克", "黑胡椒 生姜 烟茶 冷杉脂 愈创木 沉香"], ["摇滚", "rock|摇滚|搖滾", "葡萄柚 黑胡椒 鼠尾草 小豆蔻 雪松 岩兰草"], ["爵士", "jazz|爵士|swing", "佛手柑 无花果 小豆蔻 烟茶 檀香"], ["民谣", "folk|country|民谣|民謠|乡村|鄉村|singer.songwriter|创作歌手", "苦橙叶 青苹果 无花果叶 鼠尾草 柏木"], ["古典", "classical|古典|piano|钢琴|鋼琴|orchestral", "梨 白茶 芍药 乳香 雪松"], ["电子舞曲", "dance|house|disco|techno|edm|舞曲", "青柠 薄荷 罗勒 松针 白麝香"], ["电子", "electronic|电子|電子|synth", "青柠 水汽 松针 冷杉脂 雪松"], ["氛围", "ambient|new age|氛围|氛圍", "水汽 白茶 薰衣草 乳香 浮木"], ["灵魂乐", "r&b|rnb|soul|灵魂|節奏藍調", "黑醋栗 无花果 茉莉 小豆蔻 琥珀 檀香"], ["说唱", "hip.hop|rap\\b|嘻哈|说唱|說唱", "黑胡椒 葡萄柚 烟茶 小豆蔻 岩兰草 沉香"], ["拉丁", "latin|salsa|reggaeton|拉丁", "青柠 甜橙 橙花 罗勒 岩兰草"], ["雷鬼", "reggae|雷鬼", "青柠 苦橙叶 罗勒 无花果叶 浮木"], ["流行", "pop|流行", "甜橙 梨 橙花 芍药 白麝香"], ["独立", "indie|alternative|独立|另類|另类", "苦橙叶 青叶 无花果叶 白茶 柏木"]], [["海边|海岸|海浪|海水|潮汐|大海|\\b(ocean|sea|shore)\\b", "海盐 海茴香 海藻 浮木"], ["雨|潮湿|积水|\\brain\\w*\\b", "水汽 青叶 苔藓 岩兰草"], ["花园|花瓣|七里香|茉莉|花香|鲜花|花开|\\bflowers?\\b", "梨 橙花 铃兰 白麝香"], ["阳光|晴天|夏天|夏日|\\b(sunshine|summer|sunny)\\b", "甜橙 佛手柑 橙花 白麝香"], ["森林|松林|树林|\\bforest\\b", "苦橙叶 松针 雪松 苔藓"], ["雪地|寒冬|冰雪|\\b(snow|winter)\\b", "薄荷 松针 冷杉脂"], ["夜里|夜晚|深夜|\\bnight\\b", "黑醋栗 茉莉 檀香"], ["清风|微风|风吹|\\bbreez\\w*\\b", "佛手柑 白茶 浮木"], ["童年|小时候|老家|故乡|\\bchildhood\\b", "青苹果 桂花 柏木"], ["离别|告别|分手|再见|\\bgoodbye\\b", "葡萄柚 白茶 岩兰草"]], [["柠檬皮 佛手柑 青柠 葡萄柚 铃兰 白茶 白麝香 青叶 橙花", "黑醋栗 黑胡椒 沉香 没药 烟茶 岩兰草 咖啡"], ["黑醋栗 无花果 小豆蔻 檀香 琥珀 安息香 可可 黄桃", "水汽 梨 白茶 铃兰 海盐 白麝香 浮木"], ["青苹果 生姜 青柠 罗勒 粉红胡椒 松针 雪松 柏木", "蜜橘 梨 薰衣草 洋甘菊 檀香 白麝香"], ["酸樱桃 葡萄柚 黑胡椒 红玫瑰 乳香 愈创木", "佛手柑 梨 白茶 无花果叶 芍药 浮木 白麝香"]]];
let scores,parts;
const words=(s,k)=>s.split(' ').forEach(n=>{const i=scentLibrary.findIndex(x=>x.name===n);if(i>=0)scores[i]+=k});
function plan(){
 const recipe=[],notes=[];
 [[65,35],[56,29,15],[70,30]].forEach((weights,i)=>{
 const rows=scentLibrary.filter(x=>x.layer===i).sort((a,b)=>scores[b.id]-scores[a.id]);
 notes.push(rows[0].name);weights.forEach((v,j)=>recipe.push({name:rows[j].name,mg:parts[i]*v}));
 });
 return {recipe,notes,generated:true,analysisVersion:6};
}
async function audio(url,signal){
 if(!url||!/^https:\/\/[\w.-]+\.itunes\.apple\.com\//.test(url))return;
 const r=await fetch(url,{signal:AbortSignal.any([signal,AbortSignal.timeout(8500)])});
 if(!r.ok)return;
 const ctx=new OfflineAudioContext(1,1,16000),buf=await ctx.decodeAudioData(await r.arrayBuffer());
 const x=buf.getChannelData(0),vol=[];let hf=0,bass=0,total=0,low=0;
 for(let i=1;i+320<x.length&&i<480000;i+=320){
  let power=0;
  for(let j=i;j<i+320;j++){low+=.08*(x[j]-low);bass+=low*low;hf+=(x[j]-x[j-1])**2;power+=x[j]*x[j]}
  total+=power;vol.push(Math.log(.001+Math.sqrt(power/320)));
 }
 if(total<.001)return;
 const attacks=vol.filter((v,i)=>i&&v-vol[i-1]>.4).length/vol.length;
 const clamp=v=>Math.max(-1,Math.min(1,v));
 const dims=[clamp((hf/total-.12)*5),clamp((bass/total-.24)*3),clamp((attacks-.08)*8),clamp((Math.max(...vol)-vol.sort((a,b)=>a-b)[Math.floor(vol.length*.1)]-1.6)*.7)];
 dims.forEach((v,i)=>{words(axes[i][0],v*.14);words(axes[i][1],-v*.14)});
 parts[0]+=Math.round(dims[0]*4+dims[2]*2);parts[2]+=Math.round(dims[1]*5);parts[1]=100-parts[0]-parts[2];
}
function lookup(params,signal){
 return new Promise((resolve,reject)=>{
 const key='song'+crypto.getRandomValues(new Uint32Array(2)).join('');
 const script=document.createElement('script');
 const end=()=>{clearTimeout(timer);script.remove();delete window[key];signal.removeEventListener('abort',fail)};
 const fail=()=>{end();reject(Error('未找到歌曲，请输入歌名和歌手，或选择自己调香。'))};
 const timer=setTimeout(fail,10500);signal.addEventListener('abort',fail,{once:true});
 window[key]=data=>{end();resolve(data.results||[])};
 script.onerror=fail;
 script.src='https://itunes.apple.com/'+(params.id?'lookup':'search')+'?'+new URLSearchParams({...params,callback:key});
 document.head.append(script);
 });
}
async function search(input,signal){
 const link=input.match(/https?:\/\/[^\s<>「」【】，。！；）]+/i)?.[0]||'';
 const title=input.match(/《([^》]+)》/)?.[1];
 const artist=input.match(/分享(.+?)的单曲/)?.[1]?.split(' / ')[0];
 let term=title?[title,artist].filter(Boolean).join(' '):input.replace(link,'').trim();
 let params;
 if(link){
 const u=new URL(link);
 if(u.hostname==='music.apple.com'){
 const id=u.searchParams.get('i')||u.pathname.split('/').pop();
 if(/^\d+$/.test(id))params={id,country:u.pathname.split('/')[1]||'us'};
 }else if(!term&&u.hostname==='open.spotify.com'){
 try{term=(await (await fetch('https://open.spotify.com/oembed?url='+encodeURIComponent(link),{signal})).json()).title}catch{}
 }
 }
 if(!params&&!term)throw Error('请在链接前加上歌名和歌手，或粘贴包含歌名的完整分享文字。');
 const rows=await lookup(params||{term:term.slice(0,140),entity:'song',limit:8,country:/[一-龥]/.test(term)?'tw':'us'},signal);
 const clean=s=>s.toLowerCase().replace(/[^\p{L}\d]/gu,'');
 const matches=rows.filter(r=>r.trackName&&(!title||clean(title)===clean(r.trackName)));
 const song=matches.find(r=>artist&&clean(r.artistName).includes(clean(artist)))||matches[0];
 if(!song)throw Error('没有找到对应的录音。换个歌名试试，或选择自己调香。');
 return {song,link:link||song.trackViewUrl};
}
async function make(song,signal){
 const {trackName:name,artistName:artist,collectionName:album,primaryGenreName:genre='',releaseDate=''}=song;
 const year=releaseDate.slice(0,4);
 scores=scentLibrary.map(x=>.025*Math.sin((song.trackId%997+x.id)*13));parts=[23,43,34];
 for(const [,pattern,notes] of palettes)if(new RegExp(pattern,'i').test(genre))words(notes,.33);
 for(const [pattern,notes] of cues)if(new RegExp(pattern,'i').test(name))words(notes,.23);
 if(/blues|蓝调/i.test(genre))words('葡萄柚 黑胡椒 烟茶 小豆蔻 岩兰草 愈创木',.32);
 if(/blues.rock|rock.blues/i.test(genre)){words('葡萄柚 黑胡椒 烟茶 雪松',.44);words('雪松 烟茶',.45);parts=[28,34,38]}
 try{await audio(song.previewUrl,signal)}catch{}
 let cover='';
 try{const r=await fetch(song.artworkUrl100.replace('100x100bb','500x500bb'),{signal:AbortSignal.any([signal,AbortSignal.timeout(4000)])});if(r.ok)cover=URL.createObjectURL(await r.blob())}catch{}
 return {...plan(),name,artist,album,genre,year,cover,session:String(song.trackId),meta:[artist,name,album?'《'+album+'》':'',genre,year].filter(Boolean).join(' · ')};
}
function adjust(msg,old){
 let changed=false;
 for(const part of msg.split(/[，,。；、]/)){
 const k=/不要|去掉|不喜欢|少|减|避开|不想|不用/.test(part)?-2:1.2;
 for(const [re,s] of [[/甜/,'甜橙 蜜橘 黄桃 桂花 香草 可可'],[/清爽|清新|清凉/,'青柠 薄荷 白茶 白麝香'],[/木质|木头/,'苦橙叶 松针 檀香 雪松 柏木'],[/花香/,'茉莉 橙花 芍药 铃兰'],[/温暖|暖和/,'甜橙 肉桂 琥珀'],[/海风|海边/,'海盐 海茴香 浮木'],[/烟味|烟熏/,'烟茶 愈创木'],[/洒脱|辛辣/,'黑胡椒 小豆蔻 岩兰草']])if(re.test(part)){words(s,k);changed=true}
 for(const x of scentLibrary)if(part.includes(x.name)){words(x.name,2*k);changed=true}
 }
 const p=plan();p.prose=changed?'这一版的主香是'+p.notes.join('、')+'。':'可以告诉我想增加或减少的气味，比如「去掉甜味，多一点雪松」。';return p;
}
return {search,make,adjust}
})();
