(()=>{
const catalog=[
["Blanche","白色浪漫","醛香、千叶玫瑰|芍药、紫罗兰|麝香、檀香","红玫瑰 芍药 白麝香 檀香","花香 木质","https://www.byredo.com/us_en/p/blanche-eau-de-parfum?sku=0065204849","https://www.byredo.com/cdn-cgi/image/format=auto,quality=70/https://www.byredo.com/media/catalog/product/cache/74c1057f7991b4edb2bc7bdaa94de933/1/0/10000051_1_full_no.jpg"],
["Gypsy Water","吉普赛之水","佛手柑、杜松子、柠檬、胡椒|焚香、鸢尾根、松针|琥珀、檀香、香草","佛手柑 柠檬皮 黑胡椒 松针 琥珀 檀香 香草","柑橘 木质 树脂 辛香","https://www.byredo.com/us_en/p/gypsy-water-eau-de-parfum","https://www.byredo.com/cdn-cgi/image/format=auto,quality=70/https://www.byredo.com/media/catalog/product/cache/74c1057f7991b4edb2bc7bdaa94de933/8/0/806014_1_full_no.jpg"],
["Rose of No Man’s Land","无人区玫瑰","粉红胡椒、土耳其玫瑰花瓣|覆盆子花、土耳其玫瑰原精|琥珀、纸莎草","粉红胡椒 红玫瑰 琥珀","花香 辛香 树脂","https://www.byredo.com/us_en/p/rose-of-no-mans-land-eau-de-parfum","https://www.byredo.com/cdn-cgi/image/format=auto,quality=70/https://www.byredo.com/media/catalog/product/cache/74c1057f7991b4edb2bc7bdaa94de933/b/y/byr_ecom_26_fragrance_edp_50ml_ronml_front_13544_1.jpg"],
["Sundazed","日光沉醉","蜜橘、加州柠檬|橙花油、阿拉伯茉莉|棉花糖、白麝香","蜜橘 柠檬皮 橙花 茉莉 白麝香","柑橘 花香 美食","https://www.byredo.com/uk_en/p/sundazed-eau-de-parfum","https://www.byredo.com/cdn-cgi/image/format=auto,quality=70/https://www.byredo.com/media/catalog/product/cache/74c1057f7991b4edb2bc7bdaa94de933/1/0/100240_1_full_no.jpg"],
["Super Cedar","超级雪松","玫瑰花瓣|弗吉尼亚雪松|海地岩兰草、丝柔麝香","红玫瑰 雪松 岩兰草 白麝香","木质 花香","https://www.byredo.com/us_en/p/super-cedar-eau-de-parfum?sku=0065205627","https://www.byredo.com/cdn-cgi/image/format=auto,quality=70/https://www.byredo.com/media/catalog/product/cache/74c1057f7991b4edb2bc7bdaa94de933/b/y/byr_ecom_25_fragrance_edp_100ml_super_cedar__front.jpg"],
["Bal d’Afrique","非洲之旅","布枯叶、非洲万寿菊、佛手柑、黑醋栗|仙客来、茉莉花瓣、紫罗兰|零陵香豆原精、雪松、麝香、岩兰草","佛手柑 黑醋栗 茉莉 零陵香豆 雪松 白麝香 岩兰草","柑橘 鲜果 花香 木质","https://www.byredo.com/us_en/p/bal-d-afrique-eau-de-parfum?sku=0065204863","https://www.byredo.com/cdn-cgi/image/format=auto,quality=70/https://www.byredo.com/media/catalog/product/cache/74c1057f7991b4edb2bc7bdaa94de933/1/0/10000038_1_full_no.jpg"],
["Bibliothèque","图书馆","李子、肉桂|皮革香调、紫罗兰|桦木、广藿香、香草","肉桂 香草","鲜果 辛香 木质 美食","https://www.byredo.com/us_en/p/bibliotheque-eau-de-parfum","https://www.byredo.com/cdn-cgi/image/format=auto,quality=70/https://www.byredo.com/media/catalog/product/cache/74c1057f7991b4edb2bc7bdaa94de933/1/0/100219_1_full_no.jpg"],
["Mixed Emotions","混合情绪","黑醋栗、马黛茶|紫罗兰叶、锡兰红茶|桦木、纸莎草","黑醋栗","鲜果 绿叶 木质","https://www.byredo.com/us_en/p/mixed-emotion-eau-de-parfum?sku=0065201062","https://www.byredo.com/cdn-cgi/image/format=auto,quality=70/https://www.byredo.com/media/catalog/product/cache/74c1057f7991b4edb2bc7bdaa94de933/1/0/100269_1_full_no.jpg"],
["De Los Santos","圣境","快乐鼠尾草、黄李|鸢尾根、岩蔷薇油|麝香、龙涎醚、圣木","鼠尾草 白麝香","芳草 鲜果 木质","https://www.byredo.com/us_en/p/de-los-santos-eau-de-parfum","https://www.byredo.com/cdn-cgi/image/format=auto,quality=70/https://www.byredo.com/media/catalog/product/cache/74c1057f7991b4edb2bc7bdaa94de933/1/0/10000192_1_full_no.jpg"],
["Wood Sage & Sea Salt","鼠尾草与海盐","鼠尾草、海盐、矿物气息、木质香","鼠尾草 海盐","自然 芳草 木质","https://www.jomalone.com/product/25946/32241/colognes/wood-sage-sea-salt-cologne","https://www.jomalone.com/media/export/cms/products/670x670/jo_sku_L41501_670x670_0.png"],
["Lime Basil & Mandarin","青柠罗勒与柑橘","青柠、罗勒、白百里香、柑橘","青柠 罗勒 蜜橘","柑橘 芳草 绿叶","https://www.jomalone.com/product/25946/10101/colognes/lime-basil-mandarin-cologne","https://www.jomalone.com/media/export/cms/products/670x670/jo_sku_L00401_670x670_0.png"],
["English Pear & Freesia","英国梨与小苍兰","威廉梨|小苍兰|广藿香","梨","鲜果 花香 木质","https://www.jomalone.com/product/25946/12553/colognes/english-pear-freesia-cologne","https://www.jomalone.com/media/export/cms/products/670x670/jo_sku_L26L01_670x670_0.png"],
["Pomegranate Noir","黑石榴","石榴、粉红胡椒、卡萨布兰卡百合、广藿香、愈创木","粉红胡椒 愈创木","鲜果 辛香 木质 花香","https://www.jomalone.com/product/25946/9900/colognes/pomegranate-noir-cologne","https://www.jomalone.com/media/export/cms/products/670x670/jo_sku_L10G01_670x670_0.png"]
]
const sources=new Map()
window.fragParts={}
function fetchPart(key){
 if(!sources.has(key))sources.set(key,new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='assets/fragrance-'+key+'.js?v=3'
  script.onload=resolve
  script.onerror=()=>{sources.delete(key);reject(Error('香水资料未加载 '+script.src))}
  document.head.append(script)
 }))
 return sources.get(key)
}
// Each record has a 10-byte header and (tier * 60 + ingredient, prominence) pairs.
let bytes
function bestMatches(recipe){
 if(!bytes)bytes=Uint8Array.from(atob(window.fragIndex[2]),c=>c.charCodeAt(0))
 const data=new DataView(bytes.buffer)
 const weights=new Float64Array(60)
 for(const r of recipe){
  const a=scentLibrary.find(a=>a.name===r.name)
  if(a)weights[a.id]+=r.mg
 }
 const sum=weights.reduce((n,w)=>n+w,0)
 if(!sum)return []
 const count=weights.filter(Boolean).length
 const norm=Math.sqrt(sum)
 const best=new Map()
 for(let p=0;p<bytes.length;){
  const id=data.getUint32(p,true),brand=data.getUint16(p+4,true)
  const length=data.getUint16(p+6,true),support=bytes[p+8]/255,size=bytes[p+9]
  p+=10
  let dot=0,covered=0,matches=0
  for(let j=0;j<size;j++){
   const code=bytes[p++],prominence=bytes[p++],k=code%60,w=weights[k]
   if(!w)continue
   const tier=Math.floor(code/60)
   const fit=tier===scentLibrary[k].layer?1:tier===3?.94:.86
   dot+=Math.sqrt(w)*prominence*fit
   covered+=w*fit
   matches++
  }
  if(!matches)continue
  // Full note norm penalizes long pyramids with incidental overlap.
  const similarity=.46*dot/(norm*length)+.41*covered/sum+.13*matches/count
  const score=similarity*(.85+.15*support)
  if(score<.15||score<=(best.get(brand)?.score||0))continue
  best.set(brand,{id,score,start:p-size*2,end:p})
 }
 return [...best.values()].sort((a,b)=>b.score-a.score||a.id-b.id).slice(0,3)
}
async function expand(recipe){
 await fetchPart('index')
 const picks=bestMatches(recipe)
 await Promise.all(picks.map(p=>fetchPart(p.id%64)))
 return picks.map(({id,start,end})=>{
  const [brand,name,year,slug,groups]=window.fragParts[id%64][id]
  const hits=[]
  for(let j=start;j<end;j+=2)hits.push(scentLibrary[bytes[j]%60].name)
  const standard=catalog.find(r=>r[0].replace(/’/g,"'").toLowerCase()===name.replace(/’/g,"'").toLowerCase()&&
   (r[5].includes('byredo')?brand==='Byredo':brand.startsWith('Jo Malone')))
  return {brand,year,name,cn:standard?.[1],hits:recipe.filter(r=>hits.includes(r.name)).map(r=>r.name),
   groups,url:'https://www.fragrantica.com/perfume/'+slug+'-'+id+'.html',
   image:'https://fimgs.net/mdimg/perfume/375x500.'+id+'.jpg'}
 })
}
window.showPerfumes=async(list,rows,weighted)=>{
 const recipe=rows.map(({name,mg})=>({name,mg,family:scentLibrary.find(a=>a.name===name)?.family})).filter(r=>r.mg>0).sort((a,b)=>b.mg-a.mg)
 const token=list.requestId=Symbol()
 list.textContent='正在匹配相近香材…'
 let ranked,backup=false
 try{ranked=await expand(recipe)}
 catch(error){
 console.warn('香水库加载或匹配失败',error)
 backup=true
 ranked=catalog.map(([name,cn,notes,aliases,families,url,image])=>{
  const hits=[],related=new Set()
  let exact=0,similar=0
  for(const r of recipe){
   if(aliases.split(' ').includes(r.name)){hits.push(r.name);exact+=r.mg}
   else if(families.split(' ').includes(r.family)){related.add(r.family);similar+=r.mg}
  }
  return {name,cn,notes,url,image,hits,related,score:exact+similar*.18}
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||b.hits.length-a.hits.length).slice(0,3)
 }
 if(list.requestId!==token||!list.closest('details')?.open)return
 list.replaceChildren()
 function add(parent,tag,text){
  const el=document.createElement(tag)
  el.textContent=text
  parent.append(el)
  return el
 }
 add(list,'p',weighted?'按你的香材用量和香调匹配，优先考虑占比高的香材。':'按你选择的前、中、后调等权匹配。')
 if(backup)add(list,'p','扩展库加载失败，当前仅在 13 款品牌资料中匹配。')
 else{
  const [size,brands]=window.fragIndex
  add(list,'p',size.toLocaleString()+' 款香水 · '+brands.toLocaleString()+' 个品牌标识 · 每个品牌优先展示一款')
 }
 add(list,'p','香调仅供试香参考，未提供生产配比。部分版本可能已停产。')
 if(!ranked.length)add(list,'p','目前收录的香水中没有找到相近款。')
 for(const r of ranked){
  const card=add(list,'article','')
  const link=add(card,'a','')
  link.href=r.url;link.target='_blank';link.rel='noopener noreferrer'
  const img=new Image()
  img.alt=r.name+' 瓶身样图'
  img.referrerPolicy='no-referrer'
  img.onerror=()=>{link.textContent='查看原页样图 ↗'}
  link.append(img);img.src=r.image
  const info=add(card,'div','')
  add(info,'small',r.brand?r.brand+(r.year?' · '+r.year:''):r.url.includes('byredo.com')?'BYREDO · Eau de Parfum':'Jo Malone London · Cologne')
  add(info,'strong',r.name)
  if(r.cn)add(info,'b',r.cn)
  add(info,'em',r.hits.length?'相近香材 · '+r.hits.join('、'):'相近香调 · '+[...r.related].join('、'))
  const tiers=r.groups?r.groups.map(g=>g.join('、')):r.notes.split('|')
  tiers.forEach((line,i)=>line&&add(info,'p',(tiers.length===3?['前调','中调','后调'][i]:'主要香调')+'　'+line))
  const source=link.cloneNode(false)
  source.textContent=r.brand?'Fragrantica 香调资料 ↗':'品牌官网 ↗';info.append(source)
 }
 if(!backup){
  const credit=add(list,'p','香调数据经筛选、翻译与匹配处理。')
  for(const [name,url] of [['Le Decanteur · Fragrantica 数据集','https://www.kaggle.com/datasets/ledecanteur/fragrantica-perfumes'],['CC BY-NC-SA 4.0','https://creativecommons.org/licenses/by-nc-sa/4.0/']]){
   const a=add(credit,'a',name+' ↗')
   a.href=url;a.target='_blank';a.rel='noopener noreferrer'
  }
 }
 list.closest('details').scrollIntoView({block:'start'})
}
})()

