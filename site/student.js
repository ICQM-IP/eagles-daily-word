import {stageIndex,dateKey} from './model.js';
const labels=['小鷹冒險旅程','每日靈糧','小鷹之家','營火分享','禱告花園','成長足跡'];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export function scene(i){
 return '<div class="trail-scene scene'+i+'"><span>'+labels[i]+'</span></div>';
}
const goals=[[50,'🪺','第一個小巢'],[100,'⛺','森林營地'],[200,'🌳','森林樹屋'],[400,'⛪','山頂小教堂'],[600,'🔥','星空營火'],[1000,'🦅','一起展翅']];
export function milestones(count){
 const next=goals.find(g=>count<g[0]);
 return '<section class="panel trail"><h2>一起築起小鷹之家</h2><p>本計劃全隊共讀了 '+count+' 章次'+(next?'，再讀 '+(next[0]-count)+' 章次就到「'+next[2]+'」。':'，所有地點都已解鎖！')+'</p><div class="stops">'+goals.map(([n,icon,name])=>'<div class="'+(count>=n?'arrived':'later')+'"><span>'+icon+'</span>'+name+'<small>'+(count>=n?'✓ 已到達':'目標')+' · '+n+'</small></div>').join('')+'</div></section>';
}
export function collection(entries,colours,escape,button){
 const groups=['收藏金句','讀經反思','私人禱告'].map(()=>[]);
 for(const e of entries.filter(e=>e.id!=='pet').sort((a,b)=>b.at-a.at)){
   const i=e.ref==='私人禱告'?2:e.text?0:1;
   groups[i].push('<article><small>'+escape(e.ref)+' · '+escape(colours[e.color]||'')+' '+(e.at?dateKey(e.at):'')+'</small><p>'+escape(e.text)+'</p><p>'+escape(e.note)+'</p>'+button('forget','刪除此紀錄',e.id)+'</article>');
 }
 return '<section class="panel trail notebook"><h2>成長手帳 · 我的收藏</h2>'+['收藏金句','讀經反思','私人禱告'].map((name,i)=>'<details><summary>'+name+'（'+groups[i].length+'）</summary>'+(groups[i].join('')||['閱讀時輕按經節，就可以收藏。','讀完一章，寫下今天的領受吧。','在禱告花園選擇「私人禱告」，就會存到這裏。'][i])+'</details>').join('')+'</section>';
}
export async function avatars(c,threads,members){
 const authors=new Set(threads.map(t=>t.dataset.author));
 const roster=members.filter(m=>m.role==='student'&&authors.has(m.id));
 const visible=roster.filter(m=>m.shareProgress===true);
 const counts=new Map(c.plan&&visible.length?(await c.api.progress(c.plan.id,visible,false)).map(m=>[m.id,m.count]):[]);
 for(const t of threads){
  const id=t.dataset.author;
  if(!roster.some(m=>m.id===id))continue;
  t.insertAdjacentHTML('afterbegin',counts.has(id)?'<img class="trail-face" alt="成長小鷹" src="./assets/growth-'+stageIndex(counts.get(id),c.plan.days.length)+'.png">':'<span class="trail-face" aria-hidden="true">🪶</span>');
 }
}
function toast(html,life){
 document.querySelector('.flight-message')?.remove();
 const el=document.createElement('aside');
 el.className='flight-message';el.setAttribute('role','status');el.innerHTML=html;
 document.body.append(el);
 const close=()=>el.remove();
 el.onclick=close;setTimeout(close,life);return el;
}
export function celebrate(n,total,catchUp){
 const phrases=catchUp?['歡迎回來！一步一步，天父陪你同行。','今天又踏前一步，感謝你願意繼續。']:['願今天的經文成為你腳前的燈。','又飛遠了一點，明天再見！','願你帶着主的平安出發。'];
 const el=toast('<div class="flight-path"><img alt="" src="./assets/growth-'+stageIndex(n,total)+'.png"> ✦ ⭐ ✦</div><strong>'+(n===total?'完成整個計劃，一起展翅！':phrases[Math.floor(Math.random()*phrases.length)])+'</strong><div>已完成 '+n+' / '+total+' 章</div>',2200);
 el.style.setProperty('--before',Math.max(0,n-1)*80/total+'%');
 el.style.setProperty('--after',n*80/total+'%');
 const form=document.querySelector('textarea[name=body]');
 if(form){
  const btn=document.createElement('button');btn.className='chip';btn.type='button';btn.textContent='分享今天的領受 ↓';
  btn.onclick=()=>{form.scrollIntoView({block:'center'});form.focus()};
  (document.querySelector('.reader .complete')||form.closest('form'))?.after(btn);
 }else el.insertAdjacentHTML('beforeend','<a href="#wall">前往營火分享 →</a>');
}
const prompts=['謝謝你願意每天親近天父。願祂的話成為你腳前的燈。','很高興看見你再次出發。一步一步來，老師會陪你同行。','謝謝你用心分享，讓我們一起學習把主的話活出來。'];
async function compose(c,main,root){
 const roster=(await c.api.members(false)).filter(m=>m.active&&m.role==='student').sort((a,b)=>a.nickname.localeCompare(b.nickname,'zh-HK'));
 if(!root.isConnected)return;
 const card=document.createElement('details');card.className='panel trail notebook';
 card.innerHTML='<summary>💌 寄出私人鼓勵卡</summary><label>收件人<select required><option value="">請選擇一位學生</option>'+roster.map((m,i)=>'<option value="'+i+'">'+esc(m.nickname)+'</option>').join('')+'</select></label><div>'+['每日同行','重新出發','用心分享'].map(s=>'<button class="chip" type="button">'+s+'</button>').join('')+'</div><label>給學生的說話<textarea maxlength="360" rows="4" placeholder="可選用上方句子，再寫下你的鼓勵。"></textarea></label><button type="button" class="button">確認收件人及內容</button><p role="status"></p>';
 const field=card.querySelector('textarea'),select=card.querySelector('select'),send=card.querySelector('.button'),status=card.querySelector('p');
 card.querySelectorAll('.chip').forEach((btn,i)=>btn.onclick=()=>{field.value=prompts[i];field.focus()});
 send.onclick=async()=>{
  const m=roster[select.value],body=field.value.trim();
  if(!m||!body){status.textContent='請先選擇學生及填寫鼓勵。';return}
  if(roster.some(x=>x!==m&&x.nickname===m.nickname)){status.textContent='有同名隊員，請先到隊員管理修改暱稱，以免誤寄。';return}
  if(!confirm('只寄給「'+m.nickname+'」。寄出後不能收回。\n\n'+body+'\n\n確定寄出嗎？'))return;
  send.disabled=field.disabled=select.disabled=true;
  try{await c.store.deliver(m.id,body);status.textContent='已寄給 '+m.nickname+'。';field.value='';select.value=''}
  catch(e){status.textContent=e.code==='permission-denied'?'鼓勵卡權限尚未開通或收件人已停用，未有寄出。':'未能確認寄出，請檢查連線及權限。'}
  finally{send.disabled=field.disabled=select.disabled=false}
 };
 (main.querySelector('#camp')||root).before(card);
}
export async function decorate(c,main,root){
 const {current,teacher,api,uid,store}=c;
 const i=['home','read','nest','wall','garden','account'].indexOf(current);
 if(i>=0)main.insertAdjacentHTML('afterbegin',scene(i));
 if(teacher&&current==='admin'&&store?.deliver)return compose(c,main,root);
 if(teacher||!store?.letters||!['home','account','read','nest','wall'].includes(current))return;
 const key='eagles-post:'+uid;
 if(current==='account'){
   const settings=main.querySelector('.settings'),profile=await api.member(uid);
   if(!root.isConnected||!settings)return;
   const label=document.createElement('label');label.innerHTML='<input type="checkbox"> 在營火分享顯示我的成長小鷹';
   const toggle=label.querySelector('input');toggle.disabled=true;toggle.checked=!!profile.shareProgress;
   toggle.onchange=async()=>{toggle.disabled=true;try{await api.profile(uid,{shareProgress:toggle.checked});c.notify('已儲存頭像設定。')}catch{toggle.checked=!toggle.checked;c.notify('設定未能儲存。',true)}finally{toggle.disabled=false}};
   settings.append(label);
 }
 if(current!=='account'&&sessionStorage.getItem(key))return;
 let cards;
 try{cards=(await store.letters()).sort((a,b)=>b.at-a.at)}
 catch(e){
   if(e.code!=='permission-denied')throw e;
   if(root.isConnected&&current==='account')main.querySelector('.settings input[type=checkbox]')?.parentElement.remove();
   return;
 }
 if(!root.isConnected)return;
 sessionStorage.setItem(key,'checked');
 if(current==='account'){
  const shelf=document.createElement('section');shelf.className='panel trail notebook';
  shelf.innerHTML='<h2>💌 老師的鼓勵卡（'+cards.length+'）</h2>'+(cards.map(m=>'<details><summary>'+dateKey(m.at)+' · 老師給我的信</summary><p>'+esc(m.body)+'</p></details>').join('')||'收到的鼓勵卡會收藏在這裏。');
  main.querySelector('.settings')?.before(shelf);
  const pref=main.querySelector('.settings input[type=checkbox]');if(pref)pref.disabled=false;
  if(cards.length)localStorage.setItem(key,cards[0].id);
 }else if(cards.length&&localStorage.getItem(key)!==cards[0].id){
  const el=toast('<span class="sprout">🦅 💌</span><a href="#account">小鷹送來老師的鼓勵卡，去看看 →</a>',8500);
  c.cleanup.push(()=>el.remove());
 }
}
