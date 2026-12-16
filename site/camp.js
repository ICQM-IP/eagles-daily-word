import {dayDate,dateKey,stages,stageIndex} from './model.js';
import {dashboardRows,csv} from './journey.js?v=42';
const filters=['全部隊員','今日未讀','連續 3 課未讀','連續 7 課未讀','尚未開始','完成全期','近七日重新開始','近七日活躍','尚未啟用','今日完成','今日關顧','值得鼓勵','已停用',...stages.map(([s])=>'成長 · '+s)];
const keys={'當日':'✓','補讀':'補','未讀':'○','未開放':'–'};
const paths=['M4 12l5 5L20 6','M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8M17 4a4 4 0 010 7M22 21v-2a4 4 0 00-3-4','M2 12h5l4-9 4 18 3-9h4','M4 17h16l-2-4V9a6 6 0 00-12 0v4zM10 21h4'];
function trend(dates,rows){
 const pts=dates.slice(-7).map((d,j,a)=>{
   const i=dates.length-a.length+j;
   const n=rows.filter(r=>r.cells[i]==='當日').length;
   return {x:a.length===1?210:26+368*j/(a.length-1),y:114-86*n/Math.max(rows.length,1),n,d};
 });
 if(!pts.length||!rows.length)return '<p>暫未有報到數據</p>';
 const line=pts.map(p=>p.x+','+p.y).join(' ');
 return '<svg class="spark" role="img" aria-label="當日完成數目 '+pts.map(p=>p.d+' '+p.n+'人').join('，')+'" viewBox="0 0 420 146">'+
 '<defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="#43ba9c" stop-opacity=".33"/><stop offset="1" stop-color="#43ba9c" stop-opacity=".03"/></linearGradient></defs>'+
 [28,71,114].map(y=>'<path d="M10 '+y+'h400" stroke="currentColor" opacity=".12" stroke-dasharray="3 4"/>').join('')+
 '<polygon points="'+pts[0].x+',114 '+line+' '+pts.at(-1).x+',114" fill="url(#wash)"/><polyline points="'+line+'" fill="none" stroke="#149476" stroke-width="3"/>'+
 pts.map(({x,y,n,d})=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="white" stroke="#149476" stroke-width="3"/><text x="'+x+'" y="'+(y-11)+'">'+n+'</text><text x="'+x+'" y="139">'+d.slice(5).replace('-','/')+'</text>').join('')+'</svg>';
}
export async function camp(root,c){
 const {api,plan:p,now,esc,chapterName,stamp,sortedMembers,store}=c;
 const today=dateKey(now),dates=p.days.map((_,i)=>dateKey(dayDate(p,i))),day=dates.indexOf(today);
 const opened=dates.filter(d=>d<=today).length;
 const $=s=>root.querySelector(s);
 const status=day>=0?'第 '+(day+1)+' / '+dates.length+' 課 · '+chapterName(p.days[day]):!opened?'尚未開始':opened===dates.length?'計劃已結束':'今日休息';
 root.innerHTML=`<section class="camp-banner"><small>EAGLES BASE CAMP</small><h1>小鷹大本營</h1><p>${esc(p.title)}</p><span>${esc(status)}</span></section>
 <div class="camp-info"><span>${today} · 香港時間</span><button id="reloadCamp" disabled>更新紀錄 ↻</button></div>
 <div id="campBody" role="region" aria-label="老師概覽"><p class="panel" role="status">正在整理隊員讀經紀錄…</p></div><dialog aria-labelledby="detailTitle"></dialog>`;
 $('#reloadCamp').onclick=()=>camp(root,{...c,now:api.now()});
 const body=$('#campBody');
 try{
 const optional=f=>Promise.resolve().then(f).catch(()=>null);
 const [members,invites,posts,replies,prayers]=await Promise.all([api.members(true),optional(()=>api.invites()),optional(()=>api.posts(true)),optional(()=>api.replyQueue()),optional(()=>store.prayers())]);
 const active=sortedMembers(members.filter(m=>m.active&&m.role==='student')),inactive=members.filter(m=>!m.active&&m.role==='student');
 const pending=invites?.filter(m=>!m.uid);
 const records=[];
 for(let j=0;j<active.length;j+=8){
   if(!root.isConnected)return;
   records.push(...await Promise.all(active.slice(j,j+8).map(m=>api.checks(p.id,m.id))));
   body.firstChild.textContent='正在整理隊員讀經紀錄 · '+records.length+' / '+active.length;
 }
 if(!root.isConnected)return;
 const rows=dashboardRows(p,now,active,records);
 rows.forEach((r,i)=>{
   const rec=records[i],count=rec.length,stage=stageIndex(count,dates.length);
   const extra=rec.filter(x=>dateKey(x.at)===today&&dates[x.index]<today).length;
   const care=!opened?'':r.flags[4]?'尚未開始':r.flags[3]?'連續 7 課未讀':r.flags[2]?'連續 3 課未讀':'';
   const praise=r.flags[5]?'完成全期':r.flags[6]?'重新開始':extra?'今日補讀 '+extra+' 課':opened&&count===opened?'跟上進度':'';
   Object.assign(r,{i,stage,count,care,praise,rec});
   r.flags.push(false,day>=0&&r.cells[day]==='當日',!!care,!!praise,false,...stages.map((_,k)=>stage===k));
 });
 const sum=f=>rows.filter(r=>r.flags[f]).length;
 const reads=rows.reduce((a,r)=>a+r.count,0);
 const waiting=posts&&replies&&prayers?posts.filter(x=>x.status==='pending').length+replies.length+prayers.filter(x=>x.status==='pending').length:null;
 const metrics=[['今日完成',day<0?'—':sum(9)+' / '+rows.length,9,day<0?'今日沒有新課':'查看已完成人數'],['在籍隊員',rows.length,0,pending?pending.length+' 人待啟用':'待啟用資料未載入'],['近七日活躍',sum(7),7,'包括補讀'],['待處理',waiting??'—',-1,waiting===null?'請到留言管理查看':'留言、回覆及代禱']];
 function shortlist(label,field,f){
   const list=rows.filter(r=>r[field]).sort((a,b)=>field==='care'?a.count-b.count:b.count-a.count);
   return `<section class="panel ${field}"><h2>${label}<button data-filter="${f}">全部 ${list.length} ›</button></h2>${list.slice(0,4).map(r=>`<button class="pupil" data-row="${r.i}"><b>${esc(r.name)}</b><span>${r[field]}</span></button>`).join('')||'<p class="muted">暫時沒有符合條件的隊員</p>'}</section>`;
 }
 body.innerHTML=`<div class="metrics">${metrics.map(([label,n,f,caption],i)=>`<button class="panel" data-filter="${f}" ${day<0&&!i?'disabled':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[i]}"/></svg><span>${label}</span><strong>${n}</strong><small>${caption}</small></button>`).join('')}</div>
 <div class="insights"><section class="panel"><h2>當日完成人數<small>最近七課</small></h2>${trend(dates.slice(0,opened),rows)}</section>${shortlist('今日關顧','care',10)}${shortlist('值得鼓勵','praise',11)}</div>
 <section class="panel flock"><h2>小鷹成長分佈<small>點選階段查看名單</small></h2><div>${stages.map(([s],i)=>`<button data-filter="${13+i}"><img src="./assets/growth-${i}.png" alt="">${s} <b>${sum(13+i)}</b></button>`).join('')}</div></section>
 <section class="panel" id="matrix"><h2>全隊讀經熱力圖<small>累計 ${reads} 章次 · 已開放章節報到率 ${opened&&rows.length?Math.round(100*reads/(opened*rows.length))+'%':'—'}</small></h2>
 <div class="camp-tools"><input type="search" aria-label="搜尋暱稱" placeholder="搜尋暱稱"><select aria-label="篩選隊員" id="groupFilter">${filters.map((v,i)=>`<option value="${i}">${v}</option>`).join('')}</select>
 <select aria-label="排序" id="orderBy"><option>按暱稱</option><option>已讀由少至多</option><option>已讀由多至少</option></select><button id="exportCamp">匯出 CSV</button></div>
 <div class="camp-info"><b aria-live="polite" id="shown"></b><span>✓ 當日　補 補讀　○ 未讀　– 未開放</span></div><div class="camp-grid" tabindex="0" aria-label="隊員讀經紀錄"></div><p id="cellInfo" aria-live="polite">選擇日期格查看章節，點選暱稱查看個人紀錄。</p></section>`;
 const filter=$('#groupFilter'),search=$('input'),order=$('#orderBy'),grid=$('.camp-grid');
 const header=['暱稱',...dates.map((d,i)=>d+' '+chapterName(p.days[i]))];
 function draw(){
   const f=+filter.value,q=search.value.trim().toLowerCase(),simple=f===8||f===12;
   let list=(simple?(f===8?pending??[]:inactive).map((m,i)=>({name:m.nickname,i})):rows.filter(r=>r.flags[f])).filter(r=>r.name.toLowerCase().includes(q));
   order.disabled=simple;
   if(!simple&&order.selectedIndex)list.sort((a,b)=>(a.count-b.count)*(order.selectedIndex===1?1:-1));
   $('#shown').textContent=f===8&&!pending?'未能載入邀請紀錄':list.length+' 人';
   $('#cellInfo').textContent=simple?'請到隊員頁管理帳戶。':'選擇日期格查看章節，點選暱稱查看個人紀錄。';
   grid.innerHTML=!list.length?'<p>沒有符合條件的紀錄</p>':simple?list.map(r=>f===8?'<p>'+esc(r.name)+'</p>':'<button data-off="'+r.i+'">'+esc(r.name)+'</button>').join(''):`<table><thead><tr><th>隊員 · 已讀</th>${dates.map((d,i)=>`<th title="${esc(header[i+1])}" ${i===day?'aria-current="date"':''}>${d.slice(5).replace('-','/')}</th>`).join('')}</tr></thead><tbody>${list.map(r=>`<tr><th scope="row"><button data-row="${r.i}">${esc(r.name)} <b>${r.count}/${dates.length}</b></button></th>${r.cells.map((s,i)=>`<td><button data-cell="${r.i}:${i}" data-state="${s}" aria-label="${esc(r.name+' '+header[i+1]+' '+s)}">${keys[s]}</button></td>`).join('')}</tr>`).join('')}</tbody></table>`;
   grid.scrollTop=0;
   const current=grid.querySelector('[aria-current]');
   grid.scrollLeft=current?Math.max(0,current.offsetLeft-grid.clientWidth+80):0;
   $('#exportCamp').disabled=!list.length;
   $('#exportCamp').onclick=()=>{
     const data=simple?[[filters[f]],...list.map(r=>[r.name])]:[header,...list.map(r=>[r.name,...r.cells])];
     const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv(data)],{type:'text/csv;charset=utf-8'}));
     a.download='Eagles-'+today+'-'+filters[f]+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
   };
 }
 const detail=$('dialog');
 function show(name,rec){
   const map=new Map(rec.map(v=>[v.index,v.at]));
   detail.innerHTML=`<form method="dialog"><button>關閉 ×</button></form><h2 id="detailTitle">${esc(name)} · ${rec.length}/${dates.length}</h2><p>報到時間（香港）</p>${dates.map((d,i)=>`<p>${esc(header[i+1])} · ${map.has(i)?(dateKey(map.get(i))===d?'當日':'補讀')+' '+esc(stamp(map.get(i))):d>today?'未開放':'未讀'}</p>`).join('')}`;
   detail.showModal();detail.scrollTop=0;
 }
 body.onclick=async e=>{
   const btn=e.target.closest('button');if(!btn)return;
   const {filter:f,row,cell,off}=btn.dataset;
   if(f==='-1'){location.hash='admin-moderation';return}
   if(f!==undefined){filter.value=f;search.value='';draw();$('#matrix').scrollIntoView({block:'start'});filter.focus({preventScroll:true})}
   if(row!==undefined)show(rows[row].name,rows[row].rec);
   if(cell){const [j,k]=cell.split(':');$('#cellInfo').textContent=btn.getAttribute('aria-label')+' · '+stamp(rows[j].rec.find(v=>v.index===+k)?.at)}
   if(off!==undefined){try{const m=inactive[off],rec=await api.checks(p.id,m.id);if(root.isConnected)show(m.nickname,rec)}catch{$('#cellInfo').textContent='未能載入個人紀錄。'}}
 };
 search.oninput=filter.onchange=order.onchange=draw;draw();
 }catch(err){
   body.innerHTML='<p role="alert" class="panel">未能載入全隊紀錄，請按「更新紀錄」再試。</p>';
   console.error('Camp overview',err.code||err.name);
 }finally{if($('#reloadCamp'))$('#reloadCamp').disabled=false}
}
