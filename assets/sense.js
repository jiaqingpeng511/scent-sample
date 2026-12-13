window.sceneSense={
 async match(value){
  const text=simplify(value).toLowerCase();
  const ranked=window.scentScenes.map(([tags,notes,story,vector])=>{
   const hits=[...new Set(tags.split(' '))].filter(t=>/^[a-z]+$/.test(t)?new RegExp('\\b'+t+'\\b').test(text):text.includes(t)).sort((a,b)=>b.length-a.length).filter((t,i,list)=>!list.slice(0,i).some(p=>p.includes(t)));
   const score=hits.length?Math.min(1.5,.5+.08*hits[0].length+.23*(hits.length-1)):0;
   return {tags,notes,story,hits,score,vector};
  }).sort((a,b)=>b.score-a.score);
  const active=ranked.filter(x=>x.score).slice(0,3);
  const similar=active.length?active[0].vector.map((_,i)=>active.reduce((v,x)=>v+x.vector[i]*x.score,0)):[];
  return {ranked,similar,used:!!active.length};
 }
};
