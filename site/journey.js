import {decorate,avatars,milestones,collection,scene} from './student.js?v=44';
import {dateKey, midnight, dayDate, readable, DAY, stageIndex, parseDays} from './model.js';
const esc = v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const $=(s,r=document)=>r.querySelector(s);
const list=(s,r=document)=>[...r.querySelectorAll(s)];
const b=(action,label,id='')=>`<button type="button" class="chip" data-do="${action}" data-key="${esc(id)}">${esc(label)}</button>`;
const box=(heading,body)=>`<section class="panel extra"><h2>${esc(heading)}</h2>${body}</section>`;
const field=(id,name,value='',type='text')=>`<label>${name}<input id="${id}" type="${type}" value="${esc(value)}" maxlength="450"></label>`;
const song=url=>/^https:\/\/(?:www\.|music\.|m\.)?(?:youtube\.com|youtu\.be)\//i.test(url||'');
const colours=['應許','成長','禱告','愛','敬拜'];
const icons=['🙏 我會為你禱告','❤️ 感謝你的分享','💪 一起加油','🕊️ 願主賜你平安','💡 我也有得着','❤️ 阿們'];
const gear=['','🧣','🎸','🎧','🎄','👑'];
const select=(id,labels,i=0)=>`<select id="${id}">${labels.map((v,j)=>`<option value="${j}" ${j===i?'selected':''}>${esc(v)}</option>`).join('')}</select>`;
const portrait=(n,p={})=>`<span class="pet tint${Number(p.tint)||0}"><picture><source media="(prefers-reduced-motion:reduce)" srcset="./assets/growth-${n}.png"><img alt="小鷹成長階段 ${n+1}" src="./assets/growth-${n}.gif"></picture><i>${gear[p.gear]||''}</i></span>`;
export function offsets(start,count,weekdays,excluded){
  const result=[];
  for(let i=0;i<1100&&result.length<count;i++){
    const date=dateKey(start+i*DAY);
    if(weekdays&&[0,6].includes(new Date(date).getUTCDay())||excluded.includes(date))continue;
    result.push(i);
  }
  if(result.length!==count||result[0]!==0)throw Error('請選擇第一個實際讀經日作開始日期。');
  return result;
}
const luke=[
 '馬利亞聽到天使嘅消息，佢點樣回應神？有咩事你想交託畀神？',
 '牧羊人聽見大喜嘅信息後做咗啲咩？今日你想同邊個分享呢份喜樂？',
 '施洗約翰提到分享衣食，你今日可以同人分享啲咩？',
 '耶穌受試探時點樣回應？有邊句經文可以幫你面對誘惑？',
 '彼得整夜都捉唔到魚，點解佢願意再試一次？',
 '為一個同你相處有困難嘅人禱告，你會點開始？',
 '耶穌見到拿因城嘅寡婦時有咩反應？你留意到身邊邊個需要安慰？',
 '撒種嘅比喻入面，有咩會阻住你聽神嘅話？',
 '門徒手上只有五個餅兩條魚。你願意將自己嘅咩交畀主使用？',
 '好撒馬利亞人停低照顧傷者。今日你可以為邊個停低腳步？',
 '讀一次主禱文，揀一句用自己嘅說話向天父禱告。',
 '耶穌用烏鴉同百合花提醒我哋啲咩？你今日有咩掛慮？',
 '芥菜種最初好細。你盼望神喺你生命中培育咩改變？',
 '如果你要請人食飯，平時較少被邀請嘅人會係邊個？',
 '牧羊人搵返迷羊時有咩反應？呢一幕令你點樣理解天父嘅心？',
 '喺微小嘅事上忠心，對你今日嘅學習或練習有咩意思？',
 '十個人得到潔淨，只有一個返嚟感謝。今日你想為咩感恩？',
 '耶穌點樣迎接小朋友？你可以點樣歡迎新隊員？',
 '撒該遇見耶穌後做咗咩決定？有冇一件事你想作出補償？',
 '耶穌話屬於神嘅要歸畀神。你想點樣用時間同才幹敬拜祂？',
 '耶穌留意到寡婦嘅兩個小錢。呢件事點樣改變你對奉獻嘅睇法？',
 '耶穌教導門徒服侍人。下次練習你可以主動做邊件小事？',
 '十字架上嘅耶穌為人求饒恕。你想求主喺邊方面幫助你？',
 '以馬忤斯路上，門徒幾時認出耶穌？回望呢段讀經旅程，你想帶住咩盼望出發？'
];
function guideCard(g,i,ref=''){
  const prompt=/^LUK [0-9]+$/.test(ref)?luke[Number(ref.slice(4))-1]:null;
  const [question,verse,track,url]=Object.values(g?.rows?.[i]||{});
  const week=g?.rows?.slice(Math.floor(i/7)*7,i+1).reverse().find(r=>r[2]);
  const name=track||week?.[2],href=track?url:week?.[3];
  return (name?`<p class="eyebrow">WEEKLY WORSHIP</p><h3>${song(href)?`<a href="${esc(href)}" rel="noopener noreferrer" target="_blank">${esc(name)} ↗</a>`:esc(name)}</h3>`:'')+
    (verse?`<blockquote>${esc(verse)}</blockquote>`:'')+`<p>${esc(question||prompt||'今日邊一句經文觸動你？你想點樣回應天父？')}</p>`;
}
export function editor(p,locked){
  const g=p?.guide||{};
  return `<details class="extra" id="studio"><summary>進階編排 · 休息日、敬拜及反思</summary>
    <p>可在章節欄輸入 JHN 3:16-21。從 Excel 貼上五欄（不含標題）</p>
    <small>章節 ／ 反思問題 ／ 金句 ／ 詩歌 ／ YouTube 網址。每七課沿用最近一首詩歌。</small>
    <textarea id="sheet" rows="4" placeholder="從 Excel 貼上"></textarea>${b('import','匯入至草稿')}
    <label>每日引導（每行一課，以 | 分隔反思、金句、詩歌、網址）<textarea rows="5" id="guideRows">${esc(g.rows?.map(r=>Object.values(r).join('|')).join('\n'))}</textarea></label>
    <fieldset ${locked?'disabled':''}><label><input type="checkbox" id="workdays" ${g.weekdays?'checked':''}>只安排星期一至五</label>
    ${field('skipDays','休息日（YYYY-MM-DD，以逗號分隔）',g.skip)}</fieldset>
    <label>封面${select('cover',['捧書小鷹','展翅','聖誕','晨光'],g.cover)}</label>
    ${field('goal','團隊目標（章次）',g.goal||'','number')}
    ${field('reward','達標祝福',g.reward)}${field('bless','完成祝福',g.bless)}
    ${b('preview','預覽學生版')} ${p?b('clone','複製成新計劃'):''}<div id="preview"></div></details>`;
}
export function planExtras(form,p,old){
  const get=id=>$('#'+id,form).value.trim();
  const raw=$('#guideRows',form).value.split(/\r?\n/);
  const rows=raw.map(line=>line.split('|').map(v=>v.trim()));
  if(rows.length>p.days.length||rows.some(r=>r.length>4||r.some(v=>v.length>450)||r[3]&&!song(r[3])))throw Error('請檢查引導行數、每欄長度及 YouTube 網址。');
  const skip=get('skipDays'),dates=skip.split(/[,，\s]+/).filter(Boolean);
  if(dates.some(d=>!Number.isFinite(midnight(d))||dateKey(midnight(d))!==d))throw Error('休息日格式有誤。');
  const weekdays=$('#workdays',form).checked;
  const goal=Number(get('goal'));
  if(!Number.isInteger(goal)||goal<0||goal>100000)throw Error('請輸入有效目標。');
  if(old?.offsets)p.offsets=old.offsets;
  else if(!old&&(weekdays||skip))p.offsets=offsets(p.start,p.days.length,weekdays,dates);
  if(old?.offsets&&p.start!==old.start)throw Error('已有休息日嘅計劃開始後不可改期。');
  const guide={weekdays,skip,goal,cover:+get('cover'),reward:get('reward'),bless:get('bless')};
  if(old?.guide||Object.values(guide).some(Boolean)||raw.some(x=>x.trim()))p.guide={...guide,rows:rows.map(r=>Object.assign({},r))};
  return p;
}
export function planEvents(form,books){
  const draft=()=>planExtras(form,{title:form.elements.title.value,start:midnight(form.elements.start.value),days:parseDays(form.elements.chapters.value,books)});
  return {
    import(){
      const rows=$('#sheet').value.trimEnd().split(/\r?\n/).map(l=>l.split('\t'));
      if(rows.some(a=>a.length>5||a.some(v=>v.includes('|'))))throw Error('請貼上五欄以內嘅資料，避免使用 | 。');
      const refs=parseDays(rows.map(r=>r[0]).join('\n'),books).join('\n');
      const target=form.elements.chapters;
      if(target.matches(':disabled')&&refs!==target.value)throw Error('計劃已開始，章節必須一致。');
      target.value=refs;
      $('#guideRows').value=rows.map(r=>r.slice(1).join('|')).join('\n');
    },
    clone(){
      form.dataset.id='';
      form.elements.title.value+=' 副本';
      form.elements.start.removeAttribute('max');
      form.elements.start.value='';
      list('fieldset',form).forEach(f=>f.disabled=false);
      $('h2',form).textContent='建立副本';
      $('button:not([type])',form).textContent='排程新計劃';
      form.scrollIntoView();
    },
    preview(){
      if(!form.elements.start.value)throw Error('請選擇開始日期。');
      const p=draft();
      $('#preview').innerHTML=portrait(6)+`<h3>${esc(p.title)}</h3>`+p.days.map((ref,i)=>`<details><summary>${dateKey(dayDate(p,i))} · ${esc(ref)}</summary>${guideCard(p.guide,i,ref)}</details>`).join('');
    }
  };
}
export function dashboardRows(p,now,members,records){
  const dates=p.days.map((_,i)=>dateKey(dayDate(p,i)));
  const today=dateKey(now),opened=dates.filter(d=>d<=today).length;
  return members.map(({nickname},j)=>{
    const map=new Map(records[j].map(r=>[r.index,dateKey(r.at)]));
    const visits=[...map.values()].sort();
    const cells=dates.map((d,i)=>map.has(i)?map.get(i)===d?'當日':'補讀':d>today?'未開放':'未讀');
    const missing=n=>opened>=n&&cells.slice(opened-n,opened).every(c=>c==='未讀');
    return {name:nickname,cells,flags:[true,cells[dates.indexOf(today)]==='未讀',missing(3),missing(7),!map.size,map.size===dates.length,
      visits.some((d,i)=>i&&midnight(d)-midnight(visits[i-1])>=4*DAY&&midnight(today)-midnight(d)<7*DAY),
      visits.some(d=>midnight(today)-midnight(d)<7*DAY&&d<=today)]};
  });
}
export function csv(data){
  return '\ufeff'+data.map(row=>row.map(item=>'"'+String(item).replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n');
}
async function dashboard(ctx,root){
  const {api,plan:p,now}=ctx;
  const members=(await api.members(false)).filter(m=>m.role==='student').sort((a,b)=>a.nickname.localeCompare(b.nickname,'zh-HK'));
  const records=[];
  for(let i=0;i<members.length;i+=8)records.push(...await Promise.all(members.slice(i,i+8).map(m=>api.checks(p.id,m.id))));
  const rows=dashboardRows(p,now,members,records);
  const labels=['全部','今日未讀','連續 3 課未讀','連續 7 課未讀','尚未開始','完成全期','近七日重新開始','近七日活躍'];
  const pending=(await api.invites()).filter(m=>!m.uid);
  labels.push('尚未啟用');
  const header=['暱稱',...p.days.map((ref,i)=>dateKey(dayDate(p,i))+' '+ref)];
  const index=header.findIndex(h=>h.startsWith(dateKey(now)));
  root.innerHTML=`<p>今日課文完成 ${index<0?'—':rows.filter(r=>r.cells[index-1]==='當日').length+' / '+rows.length}　近七日活躍 ${rows.filter(r=>r.flags[7]).length}　連續三課未讀 ${rows.filter(r=>r.flags[2]).length}</p>
    <label>篩選隊員 ${select('cohort',labels)}</label>${b('csv','匯出 Excel 用 CSV')}<div class="gridscroll"></div>`;
  const draw=()=>{
    const i=+$('#cohort',root).value;
    const data=i===8?[['尚未啟用'],...pending.map(m=>[m.nickname])]:[header,...rows.filter(r=>r.flags[i]).map(r=>[r.name,...r.cells])];
    $('.gridscroll',root).innerHTML='<table>'+data.map((r,j)=>'<tr>'+r.map((c,k)=>`<td class="v${j&&k?['當日','補讀','未讀'].indexOf(c):9}">${esc(j&&k?c:!j&&k?c.slice(5):c)}</td>`).join('')+'</tr>').join('')+'</table>';
    $('[data-do="csv"]',root).onclick=()=>{
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([csv(data)],{type:'text/csv;charset=utf-8'}));
      a.download='Eagles-'+dateKey(now)+'-'+labels[i]+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
    };
  };
  $('#cohort',root).onchange=draw;draw();
}
export function finale(p,checks,plans){
  if(checks.length!==p.days.length)return '';
  const next=plans.filter(q=>q.start>p.start).sort((a,b)=>a.start-b.start)[0];
  const onTime=checks.filter(r=>dateKey(r.at)===dateKey(dayDate(p,r.index))).length;
  return `<section class="flight">${portrait(6,{gear:p.id==='christmas-2026'?4:5})}<div><small>THE MOMENT WE SOAR</small><h2>${p.id==='christmas-2026'?'✦ Christmas 2026':'✦ '+esc(p.title)} · 展翅紀念章</h2>
    <p>完成 ${checks.length} 課 · 當日讀完 ${onTime} 課 · 補讀 ${checks.length-onTime} 課</p>
    <p>${esc(p.guide?.bless||'願天父嘅話語繼續陪你走每一步，讓你如鷹展翅上騰。')}</p>
    ${next?'下一程 · '+esc(next.title)+' ／ '+dateKey(next.start):'<a href="#account">收藏在我的旅程 →</a>'}</div></section>`;
}
export function mission(p,count,size){
  const target=p.guide?.goal||Math.max(1,Math.ceil(size*p.days.length*.7));
  return milestones(count)+box('Together We Soar · 全隊目標',`<p>${count} / ${target} 章次</p><progress max="${target}" value="${count}"></progress>`+
    (count>=target?`<div class="award">${portrait(6,{gear:5})}<strong>✦ 同心展翅</strong> ${esc(p.guide?.reward||'多謝每一位同行嘅隊員！')}</div>`:'每一次閱讀，都係全隊一齊踏出嘅一步。'));
}
const dayMs=86400000;
function monthView(days,now){
  const months=[...new Set([dateKey(now),...days.keys()].map(k=>k.slice(0,7)))].sort().reverse();
  return months.map(month=>{
    const first=new Date(month+'-01T00:00:00Z');
    const count=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
    const cells=Array.from({length:count},(_,index)=>{
      const date=month+'-'+String(index+1).padStart(2,'0');
      const n=days.get(date)||0;
      return '<span class="'+(n?'v0':'')+'" title="'+date+'">'+(index+1)+(n?' ✓'+n:'')+'</span>';
    });
    return '<details><summary>'+month+'</summary><div class="monthgrid">'+[...'日一二三四五六'].map(d=>'<b>'+d+'</b>').join('')+'<span></span>'.repeat(first.getUTCDay())+cells.join('')+'</div></details>';
  }).join('');
}
async function journey(c,root,actions){
  const {api,uid,now}=c;
  const plans=await api.plans();
  const records=await Promise.all(plans.map(p=>c.teacher?[]:api.checks(p.id,uid)));
  const days=new Map(),books=new Set(),complete=[],chapters=new Set();
  plans.forEach((p,i)=>{
    if(records[i].length===p.days.length)complete.push(p);
    records[i].forEach(r=>{
      const k=dateKey(r.at);days.set(k,(days.get(k)||0)+1);
      const ref=p.days[r.index];if(ref){books.add(ref.split(' ')[0]);chapters.add(ref.split(':')[0]);}
    });
  });
  const count=records.flat().length;
  const heat=Array.from({length:365},(_,i)=>{
    const d=dateKey(now-(364-i)*dayMs),n=days.get(d)||0;
    return `<span title="${d} · ${n} 課" class="level${Math.min(3,n)}"></span>`;
  }).join('');
  root.innerHTML=box('My Journey · 我的旅程',`<div class="figures">${[[days.size,'讀經日'],[count,'累計課次'],[chapters.size,'不同章節'],[complete.length,'完成計劃']].map(([v,l])=>`<div><strong>${v}</strong>${l}</div>`).join('')}</div>
    <p>過去一年 · 顏色愈深，當日報到愈多</p><div class="heat">${heat}</div>
    <details><summary>讀經月曆及書卷（${books.size}）</summary><p>${[...books].map(k=>esc(c.books[k]?.[0]||k)).join('、')}</p>${monthView(days,now)}</details>
    <p>${[1,7,30,100,365].filter(n=>days.size>=n).map(n=>'✦ '+n+' 日').join('　')}</p><a href="#wall" id="mineLink">我嘅分享 →</a>`)+
    box('歷代小鷹',`<div class="shelf">${complete.map(p=>`<div>${portrait(6,{gear:p.id==='christmas-2026'?4:5})}✦ ${esc(p.title)}</div>`).join('')||'完成第一個計劃，就可以收藏第一隻小鷹。'}</div>`)+
    '<div class="private"></div>';
  $('#mineLink',root).onclick=()=>sessionStorage.setItem('eagles-mine','1');
  const priv=$('.private',root);
  try{
    const entries=await c.store.mine(),pet=entries.find(x=>x.id==='pet')||{};
    const options=['原裝','圍巾 · 1 課','結他 · 4 課','耳機 · 8 課','聖誕樹 · 13 課','皇冠 · 24 課'].filter((_,i)=>count>=[0,1,4,8,13,24][i]);
    priv.innerHTML=box('My Eagle · '+(pet.name||'我的小鷹'),`<div id="portrait"></div><div class="row">${field('petName','小鷹名字',pet.name)}<label>羽色${select('tint',['原色','青綠','紫羅蘭','玫瑰'],pet.tint)}</label><label>配件${select('gear',options,pet.gear)}</label>${b('pet','儲存造型')}</div><small>累積 1、4、8、13、24 課解鎖配件</small>`)+
      collection(entries,colours,esc,b);
    const getPet=()=>({name:$('#petName',root).value.trim().slice(0,24),tint:+$('#tint',root).value,gear:+$('#gear',root).value});
    const preview=()=>$('#portrait',root).innerHTML=portrait(stageIndex(count,24),getPet());
    $('#gear',root).onchange=$('#tint',root).onchange=preview;preview();
    actions.pet=async()=>{await c.store.save('pet',getPet());await c.refresh()};
    actions.forget=async id=>{if(confirm('刪除呢一項私人紀錄？')){await c.store.drop(id);await c.refresh()}};
  }catch{priv.textContent='私人手帳暫時未能連線，讀經紀錄仍可查閱。'}
}
async function reader(c,root,actions){
  const {plan:p,index:i,store,lang,uid}=c,ref=p.days[i], [book,ch]=ref.split(':')[0].split(' ');
  const wrap=$('.verses',root);if(!wrap)return;
  const position='position:'+uid+':'+ref;
  const previous=localStorage.getItem(position);
  const lines=list('p[data-verse]',wrap);
  const toolbar=document.createElement('div');
  toolbar.className='row';
  wrap.before(toolbar);
  toolbar.innerHTML=b('dual','中英對照')+b('resume','回到上次位置')+'<small>按經節可收藏、寫筆記或分享</small>';
  actions.resume=()=>lines.find(l=>l.dataset.verse===previous)?.scrollIntoView({block:'center'});
  const tracker=new IntersectionObserver(entries=>{
    if(!wrap.isConnected){tracker.disconnect();return}
    for(const item of entries)if(item.isIntersecting)localStorage.setItem(position,item.target.dataset.verse);
  },{rootMargin:'-18% 0px -61% 0px'});
  for(const line of lines)tracker.observe(line);
  c.cleanup.push(()=>tracker.disconnect());
  const text=new Map(lines.map(l=>[l,l.textContent.replace(/^\d+\s*/,'')]));
  actions.dual=async()=>{
    const other=lang==='zh'?'en':'zh';
    if($('.parallel',wrap)){
      for(const span of list('.parallel',wrap))span.remove();
      wrap.removeAttribute('data-dual');
      return;
    }
    const version=c.editions?.[other]||other;
    const response=await fetch('./assets/bible/'+version+'/'+book+'.json');
    if(!response.ok)throw Error('未能載入對照譯本，請稍後再試。');
    const translated=new Map((await response.json())[ch]);
    if(!wrap.isConnected)return;
    wrap.dataset.dual=version;
    for(const line of lines){
      if($('.parallel',line))$('.parallel',line).remove();
      else line.insertAdjacentHTML('beforeend',`<span class="parallel" lang="${other}">${esc(translated.get(line.dataset.verse)||'—')}</span>`);
    }
  };
  if(c.readerDraft?.dual)void actions.dual().catch(()=>c.notify('未能載入對照譯本，請再試。',true));
  const panel=document.createElement('div');
  $('.reading-actions',root).before(panel);
  panel.innerHTML=box('Daily Reflection · 今日反思',guideCard(p.guide,i,ref)+
    '<label>私人感想或禱告（選填）<textarea id="thought" maxlength="1500"></textarea></label>'+b('thought','儲存私人反思')+b('shareThought','複製到隊內分享草稿'));
  const draft=v=>{
    const t=$('#post-form textarea',root);
    if(!t)throw Error('暫時未能開啟分享欄。');
    if(t.value&&!confirm('取代目前嘅分享草稿？'))return;
    t.value=v.slice(0,1800);t.focus();t.scrollIntoView({block:'center'});c.notify('草稿未發佈。請先檢查內容，避免公開個人資料。');
  };
  actions.shareThought=()=>draft($('#thought',root).value);
  const key='day_'+p.id+'_'+i;
  let entries;
  try{entries=new Map((await store.mine()).map(e=>[e.id,e]))}catch{entries=new Map();c.notify('私人手帳未能載入，請稍後再試。',true);$('#thought',root).disabled=true}
  if(!wrap.isConnected)return;
  $('#thought',root).value=c.readerDraft?.thought ?? (entries.get(key)?.note||'');
  $('#thought',root).dataset.ready='true';
  actions.thought=async()=>{
    const note=$('#thought',root).value.trim();if(!note)throw Error('請先寫下感想。');
    await store.save(key,{ref,note});c.notify('已儲存在私人手帳。');
  };
  const popup=document.createElement('dialog');
  root.append(popup);
  for(const line of lines){
    const reference=ref.split(':')[0]+':'+line.dataset.verse,id='verse_'+reference;
    const mark=()=>line.dataset.color=entries.has(id)?String(entries.get(id).color):'';
    if(wrap.classList.contains('interactive'))continue;
    mark();line.tabIndex=0;line.setAttribute('role','button');
    line.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();line.click()}};
    line.onclick=()=>{
      const v=text.get(line),existing=entries.get(id);
      popup.innerHTML=`<h2>${esc(reference)}</h2><p>${esc(v)}</p><label>標記 ${select('colour',colours,existing?.color)}</label><label>私人筆記<textarea maxlength="1500" id="memo">${esc(existing?.note)}</textarea></label>
      ${b('saveVerse','收藏及儲存')+b('copy','複製經文')+b('share','分享經文草稿')+b('close','關閉')}`;
      actions.close=()=>popup.close();
      actions.copy=async()=>{await navigator.clipboard.writeText(reference+' '+v);popup.close();c.notify('已複製經文。')};
      actions.share=()=>{popup.close();draft(reference+' '+v)};
      actions.saveVerse=async()=>{
        const data={color:+$('#colour',popup).value,ref:reference,note:$('#memo',popup).value.trim(),text:v};
        try{await store.save(id,data)}catch{throw Error('未能儲存，請稍後再試。')}
        entries.set(id,data);mark();popup.close();c.notify('經文已收藏。');
      };
      popup.showModal();
    };
  }
}
async function garden(c,root,actions){
  const {store,teacher,uid}=c;
  const [items,votes]=await Promise.all([store.prayers(),store.votes()]);
  if(!root?.isConnected)return;
  root.innerHTML=scene(4)+box('Prayer Garden · 禱告花園',`<p>天父樂意聆聽你心裏每一句說話。無論是感恩、擔心，還是小小的心願，都可以帶到祂面前。</p>
    <textarea id="prayer" maxlength="600" placeholder="代禱事項或感恩見證"></textarea>
    <div class="garden-options"><div>${b('privatePrayer','私人禱告')}<small>只有你可以看見 · 存入成長手帳</small></div><div>${b('submitPrayer','邀請大家代禱')}<small>經老師批准後，全隊可以看見</small></div></div>${teacher?b('teamPrayer','發佈全隊置頂代禱'):''}
    ${items.sort((a,b)=>Number(b.pin)-Number(a.pin)||b.at-a.at).map(item=>{
      const own=item.uid===uid,live=item.status==='approved',people=votes.filter(v=>v.target==='p'+item.id);
      return `<article><span class="sprout" aria-hidden="true">${item.answered?'🌸':live?'🌿':'🌱'}</span><small>${item.pin?'✦ 全隊代禱 · ':''}${item.answered?'禱告蒙應允':live?'隊內可見':item.status==='pending'?'等候審核':'已收起'}</small><p>${esc(item.body)}</p>
      ${live?b('pray',(people.some(v=>v.uid===uid)?'✓ ':'')+'我已為你禱告 · '+people.length,item.id):''}
      ${live&&own&&!item.answered?b('answered','禱告蒙應允',item.id):''}
      ${teacher&&!live?b('approve','批准公開',item.id):''}${teacher&&item.status!=='hidden'?b('hide','收起',item.id):''}</article>`;
    }).join('')}`);
  const content=()=>{const v=$('#prayer',root).value.trim();if(!v)throw Error('請輸入禱告。');return v};
  actions.privatePrayer=async()=>{await store.save(crypto.randomUUID(),{ref:'私人禱告',note:content()});$('#prayer',root).value='';c.notify('已儲存私人禱告。')};
  const add=async pin=>{const body=content();if(confirm(pin?'即時向全隊發佈？':'確認交老師審核，批准後全隊可見？')){await store.addPrayer(body,pin);await c.refresh()}};
  actions.submitPrayer=()=>add(false);actions.teamPrayer=()=>add(true);
  actions.pray=async id=>{await store.vote('p'+id,5);await c.refresh()};
  for(const [key,patch] of Object.entries({approve:{status:'approved'},hide:{status:'hidden'},answered:{answered:true}})){
    actions[key]=async id=>{await store.changePrayer(id,patch);await c.refresh()};
  }
}
async function community(c,root,actions){
  const {api,teacher,store,uid}=c,wall=$('.sharing-wall',root);
  const threads=list('article[data-post]',wall);
  const members=await api.members(false);if(!wall.isConnected)return;
  const staff=new Set(members.filter(m=>m.role==='teacher').map(m=>m.id));
  const panel=document.createElement('div');wall.before(panel);
  const refs=[...new Set(threads.map(t=>t.dataset.ref).filter(Boolean))];
  const filters=['最新分享','今日經文','我的分享','老師分享','本週精選','我的收藏'];
  const scopeKey='wall-filter:'+uid,bookmarkKey='eagles-bookmarks:'+uid;
  let scope=sessionStorage.getItem('eagles-mine')?'2':sessionStorage.getItem(scopeKey)||'0';
  if(!/^[0-5]$/.test(scope))scope='0';sessionStorage.removeItem('eagles-mine');
  let saved=new Set();try{saved=new Set(JSON.parse(localStorage.getItem(bookmarkKey)||'[]'))}catch{}
  const legacy=Number(localStorage.getItem('seen:'+uid)||0);
  const seenKey=t=>'eagles-replies:'+uid+':'+t.dataset.post;
  const unread=t=>{
    if(t.dataset.author!==uid)return [];
    const last=Number(localStorage.getItem(seenKey(t))||legacy);
    return list('.reply[data-time]',t).filter(r=>r.dataset.by!==uid&&+r.dataset.time>last);
  };
  panel.innerHTML=box('團契 · 分享牆','<div class="wall-filters">'+filters.map((label,i)=>b('scope',label,i)).join('')+'</div><div class="row"><label>章節 '+select('refs',['全部',...refs.map(ref=>{const [book,n]=ref.split(' ');return (c.books[book]?.[0]||book)+' '+n})])+'</label>'+b('replies','未讀回覆')+b('reloadWall','重新整理')+'</div><div id="inbox" role="status"></div><p class="shared-saved">收藏及已讀狀態只保存在這部裝置。每週精選置頂七天。</p><p id="wall-empty" hidden>這個分類暫時沒有分享。</p>')+'<div id="garden"></div>';
  const nav=$('nav a[href="#wall"]');
  const badge=()=>{
    const total=threads.reduce((sum,t)=>sum+unread(t).length,0);
    const btn=$('[data-do=replies]',panel);btn.textContent='未讀回覆 '+total;
    const dot='<span class="reply-dot" aria-hidden="true"></span> ';
    if(total)btn.insertAdjacentHTML('afterbegin',dot);
    nav?.querySelector('.reply-dot')?.remove();if(total)nav?.insertAdjacentHTML('beforeend',dot);
    if(total)sessionStorage.setItem('eagles-unread:'+uid,String(total));else sessionStorage.removeItem('eagles-unread:'+uid);
    for(const t of threads){const count=unread(t).length,open=$('[data-do=seeThread]',t);if(open){open.hidden=!count;open.innerHTML=dot+count+' 個新回覆'}}
  };
  const filter=()=>{
    list('[data-do=scope]',panel).forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.key===scope)));
    const selected=+$('#refs',panel).value;
    for(const t of threads){const d=t.dataset;
      const match=[true,d.today==='1',d.author===uid,staff.has(d.author),!!d.feature,saved.has(d.post)][+scope];
      t.hidden=!match||!!(selected&&refs[selected-1]!==d.ref);
    }
    $('#wall-empty',panel).hidden=threads.some(t=>!t.hidden);
  };
  actions.scope=value=>{scope=value;sessionStorage.setItem(scopeKey,value);$('#refs',panel).value='0';filter()};
  $('#refs',panel).onchange=filter;actions.reloadWall=()=>c.refresh();
  actions.replies=()=>{
    const results=threads.map(t=>[t,unread(t)]).filter(([,rows])=>rows.length);
    $('#inbox',panel).innerHTML=results.map(([t,rows])=>b('seeThread',(t.dataset.ref||'分享')+' · '+rows.length+' 個回覆 · '+($('.post-body',rows.at(-1))?.textContent||'').slice(0,38),t.dataset.post)).join('')||'暫時未有新回覆。';
  };
  actions.seeThread=id=>{
    const t=threads.find(t=>t.dataset.post===id);if(!t)return;
    const rows=unread(t);if(!rows.length)return;
    if(t.hidden)actions.scope('0');
    for(const row of rows){const older=row.closest('details');if(older)older.open=true}
    const r=rows[0];r.tabIndex=-1;r.focus({preventScroll:true});r.scrollIntoView({block:'center'});
    localStorage.setItem(seenKey(t),String(Math.max(...rows.map(el=>+el.dataset.time))));badge();actions.replies();
  };
  actions.bookmark=(id)=>{
    const next=new Set(saved);if(next.has(id))next.delete(id);else next.add(id);
    localStorage.setItem(bookmarkKey,JSON.stringify([...next]));saved=next;
    const el=$('[data-do=bookmark]',threads.find(t=>t.dataset.post===id));el.textContent=saved.has(id)?'★ 已收藏':'☆ 收藏';el.setAttribute('aria-pressed',String(saved.has(id)));filter();
  };
  for(const t of threads){const id=t.dataset.post;
    const bar=document.createElement('div');bar.className='row';
    bar.innerHTML=(staff.has(t.dataset.author)?'<span class="badge gold-staff">★ 帶隊老師</span>':'')+b('bookmark',saved.has(id)?'★ 已收藏':'☆ 收藏',id)+b('seeThread','查看未讀回覆',id);
    $('[data-do=bookmark]',bar).setAttribute('aria-pressed',String(saved.has(id)));t.prepend(bar);
  }
  badge();filter();void avatars(c,threads,members).catch(()=>{});
  const [votes,pins]=await Promise.all([store.votes(),store.pins()]);if(!panel.isConnected)return;
  const featured=[],pinned=[];
  for(const t of threads){
    const id=t.dataset.post,pin=pins.find(x=>x.id===id);
    if(pin?.feature&&api.now()-pin.at<7*DAY){t.dataset.feature='1';t.classList.add('spotlight');t.insertAdjacentHTML('afterbegin','<span class="badge">本週精選</span>');featured.push(t)}
    if(pin?.pin){t.insertAdjacentHTML('afterbegin','<span class="badge">置頂</span>');pinned.push(t)}
    const group=votes.filter(v=>v.target==='s'+id);
    t.insertAdjacentHTML('beforeend','<div class="reactions">'+icons.map((name,i)=>b('react',(group.some(v=>v.uid===uid&&v.type===i)?'✓ ':'')+name+' '+group.filter(v=>v.type===i).length,i+id)).join('')+
      (teacher?b('pin',pin?.pin?'取消置頂':'置頂',id)+b('feature',t.dataset.feature?'取消精選':'選為本週精選',id):'')+'</div>');
  }
  const first=wall.firstElementChild;first?.after(...new Set([...pinned,...featured]));filter();
  actions.react=async key=>{await store.vote('s'+key.slice(1),Number(key[0]));await c.refresh()};
  for(const k of ['pin','feature'])actions[k]=async id=>{
    const prev=pins.find(x=>x.id===id)||{};
    await store.pin(id,{pin:!!prev.pin,feature:!!prev.feature&&api.now()-prev.at<7*DAY,[k]:k==='feature'?!(prev.feature&&api.now()-prev.at<7*DAY):!prev.pin});await c.refresh();
  };
  if(panel.isConnected)await garden(c,$('#garden',panel),actions);
}
const theme=()=>document.documentElement.classList.toggle('night',localStorage.getItem('eagles-night')==='1');
let dispose=[],install;
export function start(){
  theme();
  if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e});
}
export async function enhance(c){
  dispose.forEach(fn=>fn());dispose=[];c.cleanup=dispose;
  const {current,plan,api,uid,index,now,teacher}=c;
  const main=$('#main');
  main.onclick=null;
  if(!uid)return;
  const root=document.createElement('div');
  root.className='journey';
  main.append(root);
  void decorate(c,main,root).catch(()=>c.notify('未能載入成長資料，請稍後再試。',true));
  const actions={night(){localStorage.setItem('eagles-night',document.documentElement.classList.contains('night')?'0':'1');theme()}};
  main.onclick=async e=>{
    const el=e.target.closest('[data-do]');if(!el||!Object.hasOwn(actions,el.dataset.do))return;
    el.disabled=true;
    try{await actions[el.dataset.do](el.dataset.key)}
    catch(err){const message=err.code?'未能同步，請檢查連線及資料庫權限。':err.message;
      if($('dialog[open]',main))alert(message);else c.notify(message,true)}
    finally{el.disabled=false}
  };
  if(current==='admin-plans')Object.assign(actions,planEvents($('#plan-form'),c.books));
  if(current==='home'&&plan){
    const hero=$('.hero');
    if(!hero)return;
    hero.classList.add('cover'+(plan.guide?.cover||0));
    if(plan.guide?.cover===1)$('.hero-art',hero).innerHTML=portrait(6);
    if(plan.guide?.cover===2||(!plan.guide?.cover&&dateKey(now).slice(5,7)==='12'))hero.classList.add('christmas');
    if(readable(plan,index,now))hero.insertAdjacentHTML('afterend',box('今日默想',guideCard(plan.guide,index,plan.days[index])+b('night','切換深淺色')));
  }
  if(current==='admin'&&plan){
    $('.stats')?.insertAdjacentHTML('afterend',box('隊員讀經紀錄',b('load','載入全隊日曆及匯出')+'<div id="report"></div>'));
    actions.load=()=>dashboard(c,$('#report'));
  }
  if(current==='read'&&plan){
    $('.reader-tools')?.insertAdjacentHTML('afterend',b('night','切換深淺色'));
    await reader(c,main,actions);
  }
  if(current==='wall'&&$('.sharing-wall'))await community(c,main,actions);
  if(current==='admin-moderation'&&teacher){
    $('.wall',main)?.before(root);
    await garden(c,root,actions);
  }
  if(current==='account'){
    const key='reminder:'+uid;
    root.innerHTML=box('閱讀設定',b('night','切換深淺色')+b('install','加至主畫面')+
      field('alarm','每日提醒（香港時間）',localStorage.getItem(key)||'19:30','time')+b('alarm','儲存提醒')+b('ical','加入日曆提醒')+b('off','關閉網頁提醒')+'<p>網頁開啟時顯示提醒。關閉網頁後請使用日曆，已匯入嘅提醒須在日曆內取消。</p>')+'<div id="history"></div>';
    actions.install=async()=>{if(install){await install.prompt();install=null}else c.notify('請在瀏覽器選單或分享選單選擇「加入主畫面」。')};
    const time=()=>{if(!$('#alarm').value)throw Error('請選擇時間。');return $('#alarm').value};
    actions.alarm=()=>{localStorage.setItem(key,time());c.notify('已儲存網頁提醒。')};
    actions.off=()=>{localStorage.removeItem(key);c.notify('已關閉網頁提醒。')};
    actions.ical=()=>{
      const a=document.createElement('a');
      const start=new Date(Date.parse(dateKey(Date.now())+'T'+time()+':00+08:00'));
      if(+start<Date.now())start.setDate(start.getDate()+1);
      const stamp=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
      a.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Eagles//Daily Word//EN','BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@eagles','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(start),'DURATION:PT15M','RRULE:FREQ=DAILY','SUMMARY:Eagles 每日讀經','URL:'+location.origin+location.pathname+'#read','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:每日讀經','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n'));
      a.download='Eagles.ics';a.click();
    };
    const history=$('#history',root);
    const settings=$('.settings',main);
    if(settings)settings.before(history);
    await journey(c,history,actions);
  }
}
export function remind(uid,notify){
  if(!uid||document.hidden)return;
  const key='reminder:'+uid,time=localStorage.getItem(key),d=dateKey(Date.now());
  if(time&&Date.now()>=Date.parse(d+'T'+time+':00+08:00')&&localStorage.getItem(key+':last')!==d){
    notify('到咗每日讀經時間，一齊安靜落嚟。');localStorage.setItem(key+':last',d);
  }
}
