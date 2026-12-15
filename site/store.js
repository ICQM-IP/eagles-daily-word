// Private records never fall back to browser storage outside the fictional demo.
export function demoStore(uid,now){
  const read=k=>JSON.parse(localStorage.getItem('demo-v2:'+k)||'{}');
  const put=(k,id,value)=>{
    const docs=read(k);
    if(value)docs[id]={...value,at:now()};else delete docs[id];
    localStorage.setItem('demo-v2:'+k,JSON.stringify(docs));
  };
  const all=k=>Object.entries(read(k)).map(([id,v])=>({...v,id}));
  return {
    mine:()=>all('journal'+uid),save:(id,v)=>put('journal'+uid,id,v),drop:id=>put('journal'+uid,id),
    votes:()=>all('votes'),pins:()=>all('pins'),pin:(id,v)=>put('pins',id,v),
    vote(target,type){const key=target+'_'+uid;put('votes',key,read('votes')[key]?.type===type?null:{uid,target,type})},
    prayers:()=>all('garden').filter(p=>p.uid===uid||uid==='teacher'||p.status==='approved'),
    addPrayer:(body,pin)=>put('garden',crypto.randomUUID(),{body,uid,pin,status:pin?'approved':'pending',answered:false}),
    changePrayer:(id,v)=>put('garden',id,{...read('garden')[id],...v})
  };
}
