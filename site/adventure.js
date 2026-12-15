import {stageIndex} from './model.js';

let calendarMode=false;
export function adventure(hero){
  const panel=document.querySelector('.dashboard .calendar');
  if(!hero||!panel)return;
  hero.classList.add('summit');
  const grid=panel.querySelector('.schedule'), note=panel.querySelector('.calendar-note');
  const days=[...grid.querySelectorAll('.day')], total=days.length;
  if(!total)return;
  const count=days.filter(el=>el.classList.contains('done')).length;
  const next=days.findIndex(el=>!el.classList.contains('done'));
  const target=next<0?total-1:next;
  const stage=stageIndex(count,total);
  const heading=panel.querySelector('h2'), original=heading.textContent;
  const tools=document.createElement('div');
  tools.className='trail-tools';
  tools.innerHTML='<button>旅程地圖</button><button>讀經日曆</button><progress aria-label="已讀進度"></progress>';
  const [mapBtn,dateBtn,progress]=tools.children;
  progress.max=total;progress.value=count;
  const map=document.createElement('div');
  map.className='trail';
  map.innerHTML='<div class="terrain"></div><div class="trail-nav"><button aria-label="上一段山路">‹</button><button aria-live="polite"></button><button aria-label="下一段山路">›</button></div><div class="trail-key">✓ 已讀　橙圈 今日　灰色 未開放</div>';
  grid.before(tools,map);
  const [land,nav]=map.children,[prev,locate,after]=nav.children;
  let start=6*Math.floor(target/6);
  function paint(){
    const end=Math.min(start+6,total);
    const pts=[[27,88],[55,75],[72,61],[48,48],[28,34],[53,20]].slice(0,end-start);
    const path=pts.map(([x,y],i)=>i?'C'+pts[i-1][0]+' '+(y+6)+' '+x+' '+(y+7)+' '+x+' '+y:'M'+x+' '+y).join(' ');
    land.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="'+path+'" fill="none" stroke="#97632d" stroke-width="5" stroke-linecap="round"/><path d="'+path+'" fill="none" stroke="#ffedb6" stroke-width="4"/><path d="'+path+'" fill="none" stroke="#bb8649" stroke-width=".55" stroke-dasharray="1 1.5"/></svg>';
    pts.forEach(([x,y],j)=>{
      const i=start+j,day=days[i],done=day.classList.contains('done'),today=day.classList.contains('today');
      const pin=day.cloneNode(false);
      pin.className='trail-pin'+(done?' checked':'')+(today?' now':'');
      pin.style.left=x+'%';pin.style.top=y+'%';
      pin.textContent=(done?'✓':'')+(i+1);
      const label=document.createElement('span');
      label.textContent=day.querySelector('.day-name').textContent;
      pin.append(label);
      if(i===target){
        const bird=new Image();
        bird.src='./assets/growth-'+Math.max(2,stage)+'.png';
        bird.alt=count===total?'全程完成':'下一站';
        bird.className=(x>50?'west':'east')+(count===total?' soar':'');
        pin.append(bird);
      }
      if(today)pin.setAttribute('aria-current','date');
      land.append(pin);
    });
    prev.disabled=!start;after.disabled=end===total;
    locate.textContent='第 '+(start+1)+'–'+end+' 站 · '+(target>=start&&target<end?(next<0?'全程完成':'小鷹在此'):'返回小鷹');
  }
  prev.onclick=()=>{start-=6;paint()};
  after.onclick=()=>{start+=6;paint()};
  locate.onclick=()=>{start=6*Math.floor(target/6);paint()};
  function view(calendar){
    calendarMode=calendar;
    grid.hidden=note.hidden=!calendar;
    map.hidden=calendar;
    heading.textContent=calendar?original:'小鷹冒險旅程';
    mapBtn.setAttribute('aria-pressed',String(!calendar));
    dateBtn.setAttribute('aria-pressed',String(calendar));
    if(!calendar)paint();
  }
  mapBtn.onclick=()=>view(false);
  dateBtn.onclick=()=>view(true);
  view(calendarMode);
}

