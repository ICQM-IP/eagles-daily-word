import {tabs, topicPage, mountStudio, resetStudio, editionButton} from './studio.js?v=50';
import {camp} from './camp.js?v=42';
import {adventure} from './adventure.js';
import {start,enhance,mission,finale,editor,planExtras,remind} from './journey.js?v=72';
import {demoStore} from './store.js';
start();
import {firebaseConfig} from './config.js';
import {dateKey, midnight, endDate, dayDate, readable, todayIndex, stages,
  stageIndex, currentPlan, parseDays, sequence} from './model.js';
import {drawBirds} from './birds.js';
import {makeDemo} from './demo.js?v=20261215';

const header = document.querySelector('#header');
const main = document.querySelector('#main');
const notice = document.querySelector('#notice');
const local = window.localStorage;
const names = new Intl.Collator('zh-Hant', {numeric:true});
const zhDate = new Intl.DateTimeFormat('zh-HK', {month:'long',day:'numeric',timeZone:'Asia/Hong_Kong'});
const fullDate = new Intl.DateTimeFormat('zh-HK', {dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Hong_Kong'});
const stamp = (ms) => ms ? fullDate.format(ms) : '—';
const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (char) =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
const glyphs = {home:'⌂', read:'▤', nest:'♧', wall:'☷', account:'○', admin:'▦','admin-members':'♧','admin-moderation':'☷','admin-plans':'▤'};
const navigation = [['home','首頁'],['read','聖經'],['nest','Eagles Nest'],['wall','分享牆'],['account','我的旅程']];
const adminNav = [['admin','概覽'],['admin-members','隊員'],['admin-moderation','留言管理'],['admin-plans','計劃']];
const labels = {pending:'待審核',approved:'已公開',rejected:'未通過',hidden:'已刪除'};
const statusBadge = (status) => '<span class="badge">' + labels[status] + '</span>';
const button = (contents, classes = 'button') => '<button class="' + classes + '">' + contents + '</button>';
const link = (route, label, classes = 'button') => '<a class="' + classes + '" href="#' + route + '">' + label + '</a>';
const title = (heading, detail = '') => `<div class="page-title"><h1>${heading}</h1>${detail ? '<p>' + detail + '</p>' : ''}</div>`;
const canvas = (stage, scene = '') => `<canvas class="bird" width="320" height="190" data-bird="${stage}" data-scene="${scene}" aria-hidden="true"></canvas>`;
const bookSticker = (className) => `<img class="${className}" src="./assets/eagle-book.png" width="620" height="620" alt="">`;
const illustratedTitle = (heading, detail, scene) => `<div class="illustrated-title">${title(heading, detail)}${canvas(3, scene)}</div>`;
const meter = (count, total, label = '閱讀進度') => `<progress value="${count}" max="${total}" aria-label="${label}">${count}/${total}</progress>`;
let api, user, profile, books;
let lang = local.getItem('eagles-lang') === 'en' ? 'en' : 'zh';
let font = ['small','normal','large'].includes(local.getItem('eagles-font')) ? local.getItem('eagles-font') : 'normal';
let selectedPlan, selectedChapter, openThread, editPlan;
let studentView = sessionStorage.getItem('eagles-teacher-view') === 'student';
let rosterPreview;
let recentlyFinished = false;
let nestStage = 'all';
let epoch = 0;
let authEpoch = 0;
let renderedDate;
let busy = false;
const bibleCache = new Map();
const route = () => location.hash.slice(1).split('/')[0] || 'home';
const heading = () => main.querySelector('h1') ?? main;
const planOptions = (plans, plan) => `<label class="plan-picker">讀經計劃<select id="plan-select">${[...plans].sort((a,b) => b.start-a.start).map((item) =>
  `<option value="${escape(item.id)}" ${item.id === plan?.id ? 'selected' : ''}>${escape(item.title)} · ${dateKey(item.start)}</option>`).join('')}</select></label>`;
const planLabel = (plan) => `${zhDate.format(plan.start)} — ${zhDate.format(endDate(plan))} · ${dateKey(plan.start).slice(0,4)}`;
const sortedMembers = (members) => members.sort((a,b) => names.compare(a.nickname,b.nickname) || a.id.localeCompare(b.id));
function chapterName(ref) {
  const [book, chapter] = ref.split(' ');
  return (books[book]?.[0] ?? book) + ' ' + chapter + (chapter.includes(':')?'':' 章');
}
function notify(message, error = false) {
  notice.textContent = message;
  notice.className = message ? (error ? 'alert error' : 'alert') : '';
}
function navLinks(items, current) {
  return items.map(([href,label]) => `<a href="#${href}" ${href === current ? 'aria-current="page"' : ''}><i aria-hidden="true">${glyphs[href] ?? '·'}</i>${label}</a>`).join('');
}
function shell(current) {
  const teacher = profile?.role === 'teacher';
  const adminView = teacher && !studentView;
  const canEnter = user && profile?.active;
  document.body.classList.toggle("basecamp",!!(canEnter && adminView && current.startsWith("admin")));
  header.innerHTML = `<div class="masthead">
    <a class="brand" href="#${adminView ? 'admin' : 'home'}"><span class="brand-mark" aria-hidden="true">✦</span><span>Eagles <strong>Daily Word</strong><small>READ TOGETHER · GROW IN FAITH</small></span></a>
    ${canEnter ? '<nav aria-label="主選單">' + navLinks(adminView ? adminNav : navigation, ['topics','bible'].includes(current)?'read':current) + '</nav>' : ''}
    ${canEnter ? `<div class="identity">${teacher ? `<button class="text-button" data-action="teacher-view">${studentView ? '返回老師後台' : '切換學生版'}</button>` : ''}<span>${escape(profile.nickname)}</span><a href="#account" aria-label="我的帳戶">${escape([...profile.nickname][0])}</a></div>` : ''}
  </div>${api.demo ? `<div class="demo-bar"><div><span><strong>示範模式</strong> · 虛構隊員資料</span>
    <div class="demo-controls"><label>示範日期 <input type="date" id="demo-date" value="${dateKey(api.now())}"></label>
    <button data-action="demo-role" data-id="${teacher ? 'student' : 'teacher'}">${teacher ? '切換學生版' : '切換老師版'} ↗</button></div></div></div>` : ''}`;
}
function loginView() {
  if (api.demo) return title('Eagles Daily Word') + `<section class="panel login"><button class="button" data-action="demo-role" data-id="student">進入學生示範</button> <button class="button secondary" data-action="demo-role" data-id="teacher">進入老師示範</button></section>`;
  return `<section class="login-layout"><div class="login-art"><h1>Eagles<br>Daily Word</h1>${bookSticker('login-sticker')}</div>
  <form class="panel login stack" id="login-form"><h2>隊員登入</h2><p class="muted">使用老師登記的學校電郵。首次加入請輸入學校電郵，設定密碼後按「首次加入」。</p>
  <label>電郵<input name="email" type="email" autocomplete="username" required></label>
  <label>密碼<input name="password" type="password" autocomplete="current-password" required></label>
  ${button('登入')}<button type="submit" class="button secondary" name="register" value="yes">首次加入</button><button type="button" class="text-button" data-action="reset">忘記密碼</button>${bibleEntry()}</form></section>`;
}
function privacyView() {
  return '<section class="panel"><h2>我的旅程與代禱</h2><p>私人手帳只供本人透過網站查看。資料庫管理員有管理權限。提交審核嘅代禱可由老師閱讀，批准後會向全隊公開。隊內反應會記錄帳戶識別碼。請勿填寫敏感資料。</p></section>' + title('私隱與經文來源') + `<section class="panel prose"><h2>隊內可見資料</h2>
  <p>Eagles Nest 會向已啟用的隊員顯示所有在籍學生的暱稱、已讀章數及成長階段。個人報到明細只供本人及老師查看。</p>
  <p>老師可查看個別報到日期、暱稱、帳戶狀態及待審核內容。分享和回覆會即時向已登入隊員公開，老師可刪除不合適的留言。請在分享中避免提供真名、聯絡方法或其他人的私事。需要更正暱稱或處理個人資料時，請聯絡帶隊老師。</p>
  <h2>聖經譯本</h2><p>本網站所載經文由 eBible.org 的 VPL 文本匯入，並依章節顯示。《當代譯本》開放版採用 CC BY-SA 4.0，其餘四個譯本由來源標示為公有領域。個別節號或會因譯本的底本而跳號。</p>
  <ul><li><a href="https://ebible.org/bible/details.php?id=cmn-cu89t" target="_blank" rel="noreferrer">繁體中文《新標點和合本》</a></li>
  <li><a href="https://ebible.org/details.php?id=eng-web" target="_blank" rel="noreferrer">World English Bible Classic</a>（名稱為 eBible.org 的商標）</li>
  <li><a href="https://ebible.org/details.php?id=engbsb" target="_blank" rel="noreferrer">Berean Standard Bible</a></li>
  <li><a href="https://ebible.org/details.php?id=eng-asv" target="_blank" rel="noreferrer">American Standard Version (1901)</a></li>
  <li><a href="https://ebible.org/details.php?id=cmncbt" target="_blank" rel="noreferrer">當代譯本（繁體開放版）</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></li></ul>
  <p><small>Biblica® 聖經，當代譯本™開放資源<br>版權所有©1979, 2005, 2007, 2012, 2023 Biblica, Inc.<br>Biblica® Open Chinese Contemporary Bible™ (Traditional Script)<br>Copyright © 1979, 2005, 2007, 2012, 2023 by Biblica, Inc.<br>「Biblica」是國際聖經協會在美國專利和商標局註冊的商標。獲得授權使用。<br>“Biblica” is a trademark registered in the United States Patent and Trademark Office by Biblica, Inc. Used with permission.<br>原作品屬於國際聖經協會，可於 www.biblica.com 及 open.bible 免費使用。<br>https://ebible.org/details.php?id=cmncbt<br>純經文 VPL 轉成逐卷 JSON，保留原文及節號，不含小標和腳註。經文按 CC BY-SA 4.0 同樣分享。<br>https://creativecommons.org/licenses/by-sa/4.0/</small></p></section>`;
}
function schedule(plan, done, now) {
  return `<div class="schedule ${plan.mode === 'daily' ? 'daily' : ''}">${plan.days.map((ref,index) => {
    const allowed = readable(plan,index,now);
    const completed = done.has(index);
    const current = allowed && dateKey(now) === dateKey(dayDate(plan,index));
    return `<button class="day ${completed ? 'done' : ''} ${current ? 'today' : ''}" data-action="chapter" data-id="${index}" ${allowed ? '' : 'disabled'} aria-label="第 ${index+1} 日，${escape(chapterName(ref))}，${completed ? '已報到' : allowed ? '已開放' : '尚未開放'}">
      <span class="day-number">${String(index+1).padStart(2,'0')}</span><span class="day-name">${plan.mode === 'daily' ? escape(chapterName(ref)) : escape(ref)}</span>
      <span class="day-state ${current && !completed ? 'gift' : ''}" aria-hidden="true">${completed ? '✓' : current ? '' : allowed ? '·' : '–'}</span></button>`;
  }).join('')}</div>`;
}
function home(plan, checks, now) {
  const done = new Set(checks.map((record) => record.index));
  const count = done.size, total = plan.days.length;
  const stage = stageIndex(count,total);
  const index = todayIndex(plan,now);
  const started = now >= plan.start;
  const finished = now >= endDate(plan) + 86400000;
  const latest = started ? `<button class="button gold" data-action="chapter" data-id="${index}">${finished ? '閱讀最後一章' : dateKey(now)!==dateKey(dayDate(plan,index))?'休息日 · 重溫':done.has(index)?'今日已完成 ✓ 重溫':'開始閱讀'} <span aria-hidden="true">→</span></button>` : '<span class="opens">於 ' + zhDate.format(plan.start) + ' 開始</span>';
  const catchUp = profile.role === 'teacher' ? -1 : plan.days.findIndex((_, day) =>
    readable(plan,day,now) && dateKey(dayDate(plan,day)) !== dateKey(now) && !done.has(day));
  const milestone = stage === 6 ? '展翅時刻' : '我的成長旅程';
  const [, month, day] = dateKey(dayDate(plan,index)).split('-');
  const dayLabel = finished ? '第 ' + (index+1) + ' 日 · 計劃已結束'
    : started ? (plan.mode === 'countdown' ? '倒數' : '') + '第 ' + (index+1) + ' 日' : '計劃開始日';
  return finale(plan,checks,latestPlans)+`<section class="hero"><div class="hero-content">
  <p class="hero-kicker">${finished ? "讀經回顧" : started ? (dateKey(now)===dateKey(dayDate(plan,index))?"今日讀經":"休息日 · 上一課") : "下一個讀經計劃"}</p>
  <div class="hero-date"><time datetime="${dateKey(dayDate(plan,index))}">${month} · ${day}</time><span>${dayLabel}</span></div>
  <h1>${escape(plan.title)}</h1><p class="hero-subtitle">${escape(plan.subtitle)}</p>
  <div class="hero-action">${started ? '<p class="hero-chapter">' + escape(chapterName(plan.days[index])) + '</p>' : ''}${latest}</div>
  ${catchUp >= 0 ? `<button type="button" class="text-button catch-up" data-action="chapter" data-id="${catchUp}">繼續閱讀 · ${escape(chapterName(plan.days[catchUp]))}</button>` : ''}
  </div><div class="hero-art">${bookSticker('hero-sticker')}</div></section>
  <div class="dashboard"><section class="panel calendar"><div class="section-head"><div><h2>${plan.mode === 'countdown' ? '倒數日曆' : '每日讀經'}</h2></div><span class="badge">${count} / ${total} 已讀</span></div>
  ${schedule(plan,done,now)}
  <p class="calendar-note">✓ 已報到 <span>· 可補讀</span><span>– 尚未開放</span></p></section>
  <section class="panel growth ${recentlyFinished ? 'takeoff' : ''}"><div class="section-head"><div><h2>${milestone}</h2></div><span class="badge">階段 ${stage+1} / 7</span></div>
  <div class="growth-art"><picture class="growth-picture">
  <source media="(prefers-reduced-motion: reduce)" srcset="./assets/growth-${stage}.png">
  <img class="bird" src="./assets/growth-${stage}.gif" width="340" height="226" alt="">
  </picture></div>
  <div class="growth-caption"><div><strong>${stages[stage][0]}</strong><span>${stages[stage][1]}</span></div><b class="growth-count"><small>已讀</small> ${count}<small>／${total} 章</small></b></div>
  ${meter(count,total)}<div class="milestones" aria-label="七個成長階段">${stages.map(([label],i) =>
    `<span class="${i === stage ? 'current' : i < stage ? 'past' : ''}" title="${label}" aria-label="${label}"><img class="bird growth-thumb" src="./assets/growth-${i}.png" width="340" height="226" alt=""></span>`).join('')}</div>
  <div class="growth-link">${link('nest','看看 Eagles Nest →','text-button')}</div></section></div>`;
}
const translations = {
  zh: {zh:'和合本（新標點）', cmncbt:'當代譯本（開放版）'},
  en: {en:'WEB · World English Bible Classic', engbsb:'BSB · Berean Standard Bible', 'eng-asv':'ASV · American Standard Version'}
};
function chosenEdition(language) {
  const saved = local.getItem('eagles-edition-'+language);
  return Object.hasOwn(translations[language],saved) ? saved : language;
}
const editions = {zh:chosenEdition('zh'), en:chosenEdition('en')};
function rememberEdition(key) {
  const language=Object.hasOwn(translations.zh,key)?'zh':'en';
  if(!Object.hasOwn(translations[language],key))return;
  lang=language;
  editions[lang]=key;
  local.setItem('eagles-lang',lang);
  local.setItem('eagles-edition-'+lang,key);
}
function captureReader() {
  return {opened:!!main.querySelector('.reader details[open]'),dual:!!main.querySelector('.verses[data-dual]'),
    thought:main.querySelector('#thought[data-ready]')?.value,
    post:main.querySelector('#post-form textarea')?.value};
}
async function scriptureBook(key, book) {
  const asset = key + '/' + book;
  if (!bibleCache.has(asset)) {
    const response = await fetch('./assets/bible/' + asset + '.json');
    if (!response.ok) throw Error('載入經文失敗，請再試一次。');
    bibleCache.set(asset, await response.json());
  }
  return bibleCache.get(asset);
}
async function loadEdition(key,book,num,lo,hi){
  const rows=(await scriptureBook(key,book))[num].filter(([v,s])=>s.trim()&&(!lo||(+v>=lo&&+v<=(hi||lo))));
  if(!rows.length)throw Error('這個譯本未有指定經節。');
  return rows;
}

// The free reader uses public Bible assets only. Its location is separate from the plan.
const bibleKey = () => 'eagles-bible-last:' + (user?.uid || 'guest');
const parallelKey = () => 'eagles-bible-parallel:' + (user?.uid || 'guest');
function biblePlace(path) {
  const [book,n] = (path || '').split('/');
  return Object.hasOwn(books,book) && Number.isInteger(+n) && +n>=1 && +n<=books[book][1]
    ? [book,+n] : null;
}
function lastPlace() {
  return biblePlace(local.getItem(bibleKey())) || ['JHN',1];
}
function biblePager(book,n) {
  const codes=Object.keys(books), index=codes.indexOf(book);
  const prev=codes[index-1], next=codes[index+1];
  const back=n>1?[book,n-1]:prev?[prev,books[prev][1]]:null;
  const forward=n<books[book][1]?[book,n+1]:next?[next,1]:null;
  const step=(p,label)=>p?link('bible/'+p.join('/'),label,'button secondary'):'<span></span>';
  return '<div class="reader-head">'+step(back,'← 上一章')+'<span>'+n+' / '+books[book][1]+'</span>'+step(forward,'下一章 →')+'</div>';
}
function bibleEntry() {
  const last=biblePlace(local.getItem(bibleKey()));
  return link('bible','自由讀經'+(last?' · '+escape(chapterName(last.join(' '))):'')+' →','button secondary');
}
async function freeBible(versions) {
  const [book,n]=biblePlace(location.hash.slice(7))||lastPlace();
  const primary=lang, other=primary==='zh'?'en':'zh';
  const parallel=local.getItem(parallelKey())==='1';
  const codes=Object.keys(books);
  const group=(label,items)=>'<optgroup label="'+label+'">'+items.map(code=>
    '<option value="'+code+'" '+(code===book?'selected':'')+'>'+escape(books[code][0])+' · '+code+'</option>').join('')+'</optgroup>';
  const chapters=Array.from({length:books[book][1]},(_,i)=>'<option value="'+(i+1)+'" '+(n===i+1?'selected':'')+'>'+(i+1)+'</option>').join('');
  let warning='';
  async function load(language){
    try{return await loadEdition(versions[language],book,n)}
    catch(err){
      if(versions[language]===language)throw err;
      versions[language]=language;
      warning+='<p role="status">所選譯本暫時未能載入，現顯示'+translations[language][language]+'。</p>';
      return loadEdition(language,book,n);
    }
  }
  const first=new Map(await load(primary));
  let second=null;
  if(parallel){
    try{second=new Map(await load(other))}
    catch{warning+='<p role="status">未能載入對照經文，請稍後重試。</p>'}
  }
  const numbers=[...new Set([...first.keys(),...(second?.keys()||[])])].sort((a,b)=>parseInt(a,10)-parseInt(b,10));
  const body=numbers.map(v=>'<p data-verse="'+escape(v)+'" tabindex="-1"><sup>'+escape(v)+'</sup> <span>'+escape(first.get(v)||'—')+'</span>'+
    (second?'<span class="parallel" lang="'+(other==='en'?'en':'zh-Hant')+'">'+escape(second.get(v)||'—')+'</span>':'')+'</p>').join('');
  const jump=numbers.map(v=>'<option value="'+escape(v)+'">'+escape(v)+'</option>').join('');
  const bookName=escape(chapterName(book+' '+n));
  const label=language=>translations[language][versions[language]];
  return `<section class="reader" data-location="${book}/${n}">
    <div class="reader-head">${link('home',profile?.active?'← 返回首頁':'← 隊員登入','text-button')}<span>自由讀經 · 不計入報到</span></div>
    <div class="panel paper">
      <div class="reader-title"><div><p class="eyebrow">自由讀經 · BIBLE</p><h1>${bookName}</h1></div>${canvas(3,'peek')}</div>
      <div class="sequence-fields">
        <label>書卷<select id="bible-book">${group('舊約',codes.slice(0,39))}${group('新約',codes.slice(39))}</select></label>
        <label>章<select id="bible-chapter">${chapters}</select></label>
        <label>節<select id="bible-verse"><option value="">跳至</option>${jump}</select></label>
      </div>
      <div class="row">${editionButton(versions[primary])}</div>
      <div class="row"><button class="chip" data-action="bible-dual" aria-pressed="${parallel}">${parallel?'✓ 中英對照':'中英對照'}</button>
        <button class="chip" data-action="bible-night">切換深淺色</button></div>
      ${warning}${biblePager(book,n)}
      <div class="reader-tools"><div class="segments" aria-label="經文語言"><button data-action="language" data-id="zh" aria-pressed="${lang==='zh'}">繁體中文</button><button data-action="language" data-id="en" aria-pressed="${lang==='en'}">English</button></div>
    <div class="segments"><button aria-label="縮小字體" data-action="font" data-id="down">A−</button><button aria-label="放大字體" data-action="font" data-id="up">A+</button></div></div>

      <div lang="${primary==='en'?'en':'zh-Hant'}" class="verses font-${font}">${body}</div>
      <p class="muted"><small>${label(primary)}${second?' · '+label(other):''} · <a href="#privacy">經文來源及授權</a></small></p>
      ${biblePager(book,n)}
      <div class="row"><button class="chip" data-action="bible-top">↑ 選擇章節</button>${link('home','返回首頁','text-button')}</div>
    </div></section>`;
}

async function reading(plan, checks, now, versions) {
  const done = new Set(checks.map((record) => record.index));
  if (selectedChapter == null) selectedChapter = todayIndex(plan,now);
  const index = selectedChapter;
  if (!readable(plan,index,now)) return title('讀經日曆') + `<section class="panel calendar">${schedule(plan,done,now)}<p>經文於香港時間每日午夜解鎖。</p></section>`;
  const ref = plan.days[index];
  const [book, chapter] = ref.split(' ');
  const [num,range]=chapter.split(':'); const [lo,hi]=range?.split('-').map(Number)??[];
  const primary=lang;
  let verses, warning='';
  try { verses=await loadEdition(versions[primary],book,num,lo,hi); }
  catch(error){
    if(versions[primary]===primary)throw error;
    verses=await loadEdition(primary,book,num,lo,hi);
    versions[primary]=primary;
    warning='<p role="status">所選譯本暫未能顯示這段經文，現顯示'+translations[primary][primary]+'。</p>';
  }
  const edition=versions[primary];
  const sameDay = dateKey(now) === dateKey(dayDate(plan,index));
  return `<section class="reader"><div class="reader-head">${link('home','← 返回讀經計劃','text-button')}<span>DAY ${String(index+1).padStart(2,'0')} / ${plan.days.length} · ${zhDate.format(dayDate(plan,index))}</span></div>
    <div class="panel paper">
    <div class="reader-title"><div><p class="eyebrow">${escape(plan.title)}</p><h1>${escape(chapterName(ref))}</h1></div>${canvas(3, 'peek')}</div>
    <div class="row">${editionButton(edition)}</div>${warning}
    <div class="reader-tools"><div class="segments" aria-label="經文語言"><button data-action="language" data-id="zh" aria-pressed="${lang==='zh'}">繁體中文</button><button data-action="language" data-id="en" aria-pressed="${lang==='en'}">English</button></div>
    <div class="segments"><button aria-label="縮小字體" data-action="font" data-id="down">A−</button><button aria-label="放大字體" data-action="font" data-id="up">A+</button></div></div>
    <div lang="${lang === 'en' ? 'en' : 'zh-Hant'}" class="verses font-${font}">${verses.map(([number,text]) => `<p data-verse="${escape(number)}"><sup>${escape(number)}</sup> ${escape(text)}</p>`).join('')}</div>
    <p class="muted"><small>${translations[primary][edition]} · ${edition==='cmncbt'?'CC BY-SA 4.0':'公有領域'} · <a href="#privacy">經文來源</a></small></p>
    </div><div class="reading-actions">
      <button class="button secondary" data-action="chapter" data-id="${index-1}" ${index === 0 ? 'disabled' : ''}>← 上一章</button>
      ${profile.role === 'teacher' ? '<span class="badge">老師瀏覽模式 · 不記錄學生報到</span>' : done.has(index) ? '<span class="badge complete">✓ 已報到</span>' : `<button class="button" data-action="check" data-id="${index}">${sameDay ? '今日報到' : '完成這一章'} ✓</button>`}
      <button class="button secondary" data-action="chapter" data-id="${index+1}" ${readable(plan,index+1,now) ? '' : 'disabled'}>下一章 →</button>
    </div>${await wall(plan,index)}</section>`;
}
async function nest(plan) {
  const roster = sortedMembers(await api.members(false));
  const members = roster.filter((member) => member.role === 'student');
  const teachers = roster.filter((member) => member.role === 'teacher');
  const stats = new Map((await api.progress(plan.id,members,false)).map((record) => [record.id,record.count]));
  const total = plan.days.length;
  const sharedTotal = members.reduce((sum,member) => sum + (stats.get(member.id) ?? 0),0);
  const stageOf = (member) => stageIndex(stats.get(member.id) ?? 0,total);
  const filtered = nestStage === 'all' ? [...teachers,...members] : members.filter((member) => String(stageOf(member)) === nestStage);
  return illustratedTitle('Eagles Nest','敬拜隊的共同閱讀旅程','nest') + mission(plan,sharedTotal,members.length) + `<section class="panel team"><div><p class="eyebrow">隊內共享進度</p><h2>${sharedTotal} <small>章次</small></h2><p class="muted">${members.length} 位在籍隊員</p></div>${meter(sharedTotal,Math.max(1,members.length*total))}</section>
  <div class="section-head nest-head"><h2>老師與隊員 <small>${teachers.length + members.length}</small></h2><label>成長階段 <select id="nest-filter"><option value="all">全部</option>${stages.map(([label],i) => `<option value="${i}" ${String(i)===nestStage ? 'selected' : ''}>${label}</option>`).join('')}</select></label></div>
  <div class="nest-grid">${filtered.map((member) => {
    const count = stats.get(member.id) ?? 0;
    const teacher = member.role === 'teacher';
    const stage = teacher ? stages.length - 1 : stageOf(member);
    return `<article class="panel nest-card"><picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="./assets/growth-${stage}.png">
    <img class="bird nest-animation" src="./assets/growth-${stage}.gif" width="340" height="226" loading="lazy" decoding="async" alt="">
    </picture><h3 class="nest-name">${escape(member.nickname)}${teacher ? '<span class="badge">老師</span>' : ''}</h3>
    ${teacher ? '' : `<p class="nest-progress"><strong>已讀 ${count}／${total} 章</strong><span>${stages[stage][0]}</span></p>${meter(count,total,escape(member.nickname) + '的閱讀進度')}`}</article>`;
  }).join('') || '<p class="muted">此階段暫未有隊員。</p>'}</div>`;
}

// Drafts stay in the local browser, separated by signed-in account and lesson or thread.
function draftKey(form,uid){
  const {parent,plan,day}=form.dataset;
  return 'eagles-wall-draft:'+JSON.stringify([api.demo?'demo':'live',uid,parent?'reply':'post',parent||plan,parent?'':day]);
}
function restoreWriters(uid){
  for(const form of main.querySelectorAll('form.writer')){
    const key=draftKey(form,uid),field=form.querySelector('textarea');
    const info=document.createElement('div');info.className='draft-info';
    info.innerHTML='<span></span> <button type="button" class="text-button" hidden>清除草稿</button>';
    field.closest('label').after(info);
    const discard=info.querySelector('button'),status=info.querySelector('span');
    const message=text=>{status.textContent=text;discard.hidden=!field.value};
    const save=()=>{
      if(user?.uid!==uid||!form.isConnected)return;
      try{
        if(field.value.trim())local.setItem(key,JSON.stringify({body:field.value,at:Date.now()}));else local.removeItem(key);
        message(field.value.trim()?'草稿已存於本機 · 尚未發佈':'');
      }catch{message('未能儲存本機草稿，請先複製內容。')}
    };
    try{
      const old=JSON.parse(local.getItem(key)||'null');
      if(!field.value&&typeof old?.body==='string'&&old.body.length<=1800){field.value=old.body;message('已恢復本機草稿 · 尚未發佈')}
      else if(field.value)save();
    }catch{message('未能讀取本機草稿。')}
    field.addEventListener('input',save);field.addEventListener('focus',()=>{if(field.value)save()});
    discard.onclick=()=>{if(confirm('清除這份尚未發佈的草稿？')){field.value='';save();field.focus()}};
  }
}
function finishReading(plan,index,count,catchUp){
  const total=plan.days.length,stage=stageIndex(count,total),done=count===total;
  let next=count+1;while(next<=total&&stageIndex(next,total)===stage)next++;
  const remaining=next<=total?'再完成 '+(next-count)+' 課，小鷹就會進入下一個成長階段。':'每次親近神，都是成長的一步。';
  const dialog=document.createElement('dialog');dialog.className='flight-finish';dialog.setAttribute('aria-labelledby','finish-title');
  const heading=done?'完成整個計劃，展翅高飛！':catchUp?'歡迎回來，補讀完成！':'今天又向前飛了一步！';
  const options=[['verse','☆ 收藏本章金句'],['note','寫下私人感想'],['share','與隊友分享'],['home','返回首頁']];
  dialog.innerHTML='<img src="./assets/growth-'+stage+'.png" alt="小鷹成長階段 '+(stage+1)+'"><p class="eyebrow">'+escape(chapterName(plan.days[index]))+' · 已報到</p><h2 id="finish-title">'+heading+'</h2><p>已完成 '+count+' / '+total+' 課</p><progress aria-label="計劃進度" value="'+count+'" max="'+total+'"></progress><p>'+remaining+'</p><small>反思及分享由你選擇，不影響報到。</small><div class="stack">'+options.map(([key,label])=>'<button type="button" class="button '+(key==='verse'?'gold':'secondary')+'" data-after="'+key+'">'+label+'</button>').join('')+'</div><button class="text-button" data-after="stay">留在本章</button>';
  main.append(dialog);dialog.onclose=()=>dialog.remove();
  dialog.onclick=e=>{
    const key=e.target.closest('[data-after]')?.dataset.after;if(!key)return;
    if(key==='home'){dialog.close();recentlyFinished=done;void goto('home');return}
    if(key==='stay'){dialog.close();return}
    const target=main.querySelector({verse:'.verses [data-verse]',note:'#thought',share:'#post-form textarea'}[key]);
    if(!target||target.disabled){notify('暫時未能開啟，報到已儲存。',true);dialog.close();return}
    dialog.close();target.focus({preventScroll:true});target.scrollIntoView({block:'center'});
    if(key==='verse')notify('輕按想收藏的經文，或用「多節選取」收藏一段。');
    if(key==='share')notify('請檢查草稿，按送出才會發佈給隊友。');
  };
  dialog.showModal();
}

function writer(parent = '', plan, index) {
  return `<form ${parent ? '' : 'id="post-form"'} class="stack writer" data-parent="${escape(parent)}" data-plan="${escape(plan?.id)}" data-day="${index ?? ''}">
  <label>${parent ? '回覆' : '寫下分享'}<textarea name="body" maxlength="1800" rows="${parent ? 2 : 3}" required></textarea></label>
  <div class="form-end"><small class="muted">即時發佈給隊員 · 老師可刪除留言</small>${button(parent ? '送出回覆' : '送出分享')}</div></form>`;
}
function postReadingLabel(post, plans, now) {
  if (!post.planId || !Number.isInteger(post.dayIndex) || post.dayIndex < 0) return '';
  const plan = plans.get(post.planId);
  const day = 'Day ' + (post.dayIndex + 1);
  const label = escape(plan ? plan.title + ' · ' + day : day);
  return plan && !plan.archived && readable(plan,post.dayIndex,now)
    ? `<button type="button" class="post-day post-reading" data-action="post-reading" data-plan="${escape(plan.id)}" data-id="${post.dayIndex}" aria-label="${label} · 閱讀${escape(chapterName(plan.days[post.dayIndex]))}">${label} <span aria-hidden="true">↗</span></button>`
    : `<span class="post-day">${label}</span>`;
}
function note(post, members, admin = false, readingLabel = '') {
  return `<div class="note-meta"><strong>${escape(members.get(post.uid) ?? '隊員')}</strong><time>${stamp(post.createdAt)}</time>${readingLabel}${admin || post.status !== 'approved' ? statusBadge(post.status) : ''}</div><p class="post-body">${escape(post.body)}</p>`;
}
function deleteButton(post, parent = '') {
  return profile.role === 'teacher' && post.status !== 'hidden' ? '<button class="text-button" data-action="moderate" data-status="hidden" data-id="' + escape(post.id) + '" data-parent="' + escape(parent) + '">刪除留言</button>' : '';
}
async function wall(plan, index) {
  const [allPosts,membership,plans] = await Promise.all([api.posts(false),api.members(false),plan ? [] : api.plans()]);
  const plansById = new Map(plans.map(item => [item.id,item]));
  const now = api.now();
  const posts = allPosts.filter(post => post.status !== 'hidden' && (!plan || (post.planId === plan.id && post.dayIndex === index)));
  const members = new Map(membership.map(member => [member.id,member.nickname]));
  const threads = posts.filter(post => post.status === 'approved' && (!plan || post.id === openThread));
  const repliesByPost = new Map();
  for (let offset = 0; offset < threads.length; offset += 8) {
    await Promise.all(threads.slice(offset,offset+8).map(async ({id}) => {
      try {
        const replies = (await api.replies(id,false)).filter(reply => reply.status !== 'hidden');
        repliesByPost.set(id,replies.sort((a,b) => a.createdAt-b.createdAt || a.id.localeCompare(b.id)));
      } catch (error) {
        console.error('Could not load replies',error);
        repliesByPost.set(id,null);
      }
    }));
  }
  const isToday=post=>{
    const item=plan||plansById.get(post.planId),i=post.dayIndex;
    return item&&!item.archived&&Number.isInteger(i)&&i>=0&&i<item.days.length&&dateKey(dayDate(item,i))===dateKey(now);
  };
  const discussion = (post) => {
    if (post.status !== 'approved') return '';
    const replies = repliesByPost.get(post.id);
    const expanded = plan && post.id === openThread;
    if (plan && !expanded) return `<button class="text-button" data-action="thread" data-id="${escape(post.id)}" aria-expanded="false">查看與回覆 ↗</button>`;
    const renderReplies = items => items.map(reply => '<div class="reply" data-time="'+Number(reply.createdAt)+'" data-by="'+escape(reply.uid)+'">' + note(reply,members) + deleteButton(reply,post.id) + '</div>').join('');
    const toggle = expanded ? `<button class="text-button" data-action="thread" data-id="${escape(post.id)}" aria-expanded="true">收起回覆</button>` : '';
    if (!replies) return toggle + '<p class="muted">暫時未能載入回覆，請重新整理頁面。</p>';
    const older = !plan && replies.length > 5 ? replies.slice(0,-5) : [];
    const recent = plan ? replies : replies.slice(-5);
    const quote='<div class="reply-quote"><strong>回覆 '+escape(members.get(post.uid)??'隊員')+'</strong><p>'+escape(post.body)+'</p></div>';
    const history = older.length ? `<details><summary>展開較早的 ${older.length} 個回覆</summary>${renderReplies(older)}</details>` : '';
    return toggle + '<div class="replies">' + history + renderReplies(recent) + quote + writer(post.id) + '</div>';
  };
  const heading = plan ? '<h2>本章留言</h2><p class="muted">Day ' + (index+1) + ' · ' + escape(chapterName(plan.days[index])) + '</p>' : illustratedTitle('Eagles 分享牆','每日經文下面可發表留言，這裡集中顯示所有分享。','letter');
  return '<section class="chapter-discussion" aria-label="留言版">' + heading + '<div class="wall' + (plan ? '' : ' sharing-wall') + '"><section class="panel">' + (plan ? writer('',plan,index) : link('read','前往每日經文留言')) + '</section>' +
    posts.sort((a,b) => b.createdAt-a.createdAt).map(post => '<article class="panel post" data-today="'+(isToday(post)?'1':'0')+'" data-post="'+escape(post.id)+'" data-author="'+escape(post.uid)+'" data-ref="'+escape((plan||plansById.get(post.planId))?.days[post.dayIndex])+'">' + note(post,members,false,plan ? '' : postReadingLabel(post,plansById,now)) + deleteButton(post) +
      discussion(post) + '</article>').join('') +
    (posts.length ? '' : '<p class="muted">暫時未有分享，歡迎留下你的讀經感想。</p>') + '</div></section>';
}
function account() {
  const teacher = profile.role === 'teacher';
  return title('我的帳戶') + `<section class="panel settings stack"><h2>${escape(profile.nickname)}</h2>
  ${user.email ? '<p class="muted">' + escape(user.email) + '</p>' : ''}
  ${!teacher ? '<p class="muted">在籍學生的已讀章數及成長階段會在 Eagles Nest 顯示。</p>' : ''}
  ${!api.demo ? '<button class="button secondary" data-action="reset">寄出密碼重設電郵</button>' : ''}
  <a class="text-button" href="#privacy">私隱與經文來源 ↗</a><button class="button secondary" data-action="logout">登出</button></section>`;
}
function table(headers, rows) {
  return '<div class="table-scroll"><table><thead><tr>' + headers.map((text) => '<th scope="col">' + text + '</th>').join('') +
    '</tr></thead><tbody>' + rows.map((row) => '<tr>' + row.map((cell) => '<td>' + cell + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
}
function parseRoster(raw) {
  const rows = [];
  const errors = [];
  const seen = new Set();
  raw.split(/\r?\n/).forEach((line,index) => {
    if (!line.trim()) return;
    const fields = line.split(line.includes('\t') ? '\t' : ',').map(x => x.trim());
    const [address,nickname] = fields;
    if (/^(電郵|學校電郵|email)$/i.test(address) && /^(暱稱|nickname)$/i.test(nickname)) return;
    const email = address.toLowerCase();
    if (fields.length !== 2 || !/^[^\s@/,]+@[^\s@/,]+\.[^\s@/,]+$/.test(email) || email.length > 254 || !nickname || Array.from(nickname).length > 32) {
      errors.push('第 ' + (index+1) + ' 行：請輸入有效電郵及 1–32 字暱稱。');
    } else if (seen.has(email)) {
      errors.push('第 ' + (index+1) + ' 行：電郵重複。');
    } else {
      seen.add(email);
      rows.push({email,nickname});
    }
  });
  if (rows.length > 100) errors.push('每次最多加入 100 位隊員。');
  return {rows,errors};
}
async function adminMembers() {
  const [allMembers,invites] = await Promise.all([api.members(true),api.invites()]);
  const members = sortedMembers(allMembers.filter(member => member.role === 'student'));
  const linked = new Map(invites.filter(item => item.uid).map(item => [item.uid,item.id]));
  const registered = new Set(invites.map(item => item.id));
  const pending = invites.filter(item => !item.uid).sort((a,b) => names.compare(a.nickname,b.nickname));
  const teachers = sortedMembers(allMembers.filter(member => member.role === 'teacher'));
  const nicknameField = item => `<label>暱稱<input name="nickname" maxlength="32" required value="${escape(item.nickname)}"></label>`;
  const memberRow = member => {
    const student = member.role === 'student';
    const detail = linked.get(member.id) || (member.id === user.uid ? '我的帳戶' : '');
    const action = member.active ? 'remove-member' : 'restore-member';
    return `<form class="member-form" data-uid="${escape(member.id)}">${nicknameField(member)}
      <span class="muted">${escape(detail)}${!student && !member.active ? ' 已停用' : ''}</span>
      ${button('儲存暱稱','button secondary')}
      ${student ? `<button type="button" class="text-button" data-action="${action}" data-id="${escape(member.id)}">${member.active ? '移除隊員' : '重新啟用'}</button>` : ''}
    </form>`;
  };
  const pendingRow = item => `<form class="member-form" data-invite="${escape(item.id)}">${nicknameField(item)}
    <span class="muted">${escape(item.id)}</span>${button('儲存暱稱','button secondary')}
    <button type="button" class="text-button" data-action="remove-invite" data-id="${escape(item.id)}">取消加入</button></form>`;
  const preview = rosterPreview ? '<div class="stack"><h3>匯入預覽</h3>' +
    rosterPreview.errors.map(error => '<p>' + escape(error) + '</p>').join('') +
    rosterPreview.rows.map(item => '<p>' + escape(item.nickname) + ' · ' + escape(item.email) + ' · ' + (registered.has(item.email) ? '已有名單紀錄' : '待加入') + '</p>').join('') +
    (rosterPreview.errors.length || !rosterPreview.rows.some(item => !registered.has(item.email)) ? '' : '<button class="button" data-action="apply-roster">確認批量加入</button>') + '</div>' : '';
  return title('隊員管理','用學校電郵加入隊員。學生以名單上的電郵首次加入後即可使用。') +
    '<section class="panel admin-card"><details><summary><strong>＋加入隊員</strong></summary><form id="invite-one" class="member-form"><label>學校電郵<input name="email" type="email" maxlength="254" required></label><label>暱稱<input name="nickname" maxlength="32" required></label>' + button('加入隊員') + '</form></details></section>' +
    '<section class="panel admin-card"><details ' + (rosterPreview ? 'open' : '') + '><summary><strong>批量加入</strong></summary><form id="invite-batch" class="stack"><label>從 Excel 貼上學校電郵和暱稱兩欄<textarea name="rows" rows="6" maxlength="40000" required>' + escape(rosterPreview?.raw) + '</textarea></label>' + button('預覽名單') + '</form>' + preview + '</details></section>' +
    '<section class="panel admin-card"><h2>等待學生啟用 · ' + pending.length + '</h2>' + (pending.map(pendingRow).join('') || '<p class="muted">暫無紀錄。</p>') + '</section>' +
    '<section class="panel admin-card"><h2>老師</h2>' + teachers.map(memberRow).join('') + '</section>' +
    '<section class="panel admin-card"><h2>在籍學生</h2>'  + (members.filter(item => item.active).map(memberRow).join('') || '<p class="muted">暫無在籍隊員。</p>') + '</section>' +
    '<section class="panel admin-card"><details><summary>已停用或移除的隊員</summary>' + members.filter(item => !item.active).map(memberRow).join('') + '</details></section>' +
    '<section class="panel admin-card"><details><summary>進階：連結已建立的 Firebase 帳戶</summary><form id="member-add" class="member-form"><label>Firebase UID<input name="uid" maxlength="128" required></label><label>暱稱<input name="nickname" maxlength="32" required></label>' + button('連結帳戶') + '</form></details></section>';
}
async function moderation() {
  const [posts,replies,membership] = await Promise.all([api.posts(true),api.replyQueue(),api.members(true)]);
  const members = new Map(membership.map((member) => [member.id,member.nickname]));
  const threadById = new Map(posts.map((post) => [post.id,post]));
  const pending = [...posts.filter((post) => post.status === 'pending'),...replies].sort((a,b) => a.createdAt-b.createdAt);
  const action = (post,status,label,classes = 'button secondary') => `<button class="${classes}" data-action="moderate" data-id="${escape(post.id)}" data-parent="${escape(post.parent)}" data-status="${status}">${label}</button>`;
  return title('留言管理','新留言及回覆即時發佈；可刪除或還原。' + (pending.length ? '另有 ' + pending.length + ' 則舊版待審內容。' : '')) + `<div class="wall">
  ${pending.map((post) => `<article class="panel post">${post.parent ? '<p class="quote">回覆 · ' + escape(threadById.get(post.parent)?.body?.slice(0,100) ?? '') + '</p>' : '<p class="eyebrow">分享</p>'}
  ${note(post,members,true)}<div class="row">${(!post.parent || threadById.get(post.parent)?.status === 'approved') ? action(post,'approved','批准','button') : ''}${action(post,'rejected','拒絕')}</div></article>`).join('') || '<div class="panel blank">目前沒有待審核內容。</div>'}
  <section class="panel admin-card"><h2>已處理的分享</h2>${posts.filter((post) => post.status !== 'pending').sort((a,b) => b.createdAt-a.createdAt).map((post) => `<article class="post archive-post">${note(post,members,true)}
  <div class="row">${post.status === 'approved' ? action(post,'hidden','刪除留言') : post.status === 'hidden' ? action(post,'approved','還原留言') : ''}<button class="text-button" data-action="admin-replies" data-id="${escape(post.id)}">查看回覆 ↗</button></div>
  ${openThread === post.id ? '<div id="admin-thread"></div>' : ''}</article>`).join('') || '<p class="muted">暫無紀錄。</p>'}</section></div>`;
}
async function moderationThread() {
  const region = main.querySelector('#admin-thread');
  if (!region || !openThread) return;
  const parent = openThread;
  const [replies,membership] = await Promise.all([api.replies(parent,true),api.members(true)]);
  const members = new Map(membership.map((member) => [member.id,member.nickname]));
  region.innerHTML = '<div class="replies">' + (replies.sort((a,b) => a.createdAt-b.createdAt).map((post) => `<article class="reply">${note(post,members,true)}
    ${['approved','hidden'].includes(post.status) ? `<button class="button secondary" data-action="moderate" data-status="${post.status === 'hidden' ? 'approved' : 'hidden'}" data-id="${escape(post.id)}" data-parent="${escape(parent)}">${post.status === 'hidden' ? '還原回覆' : '刪除回覆'}</button>` : ''}</article>`).join('') || '<p class="muted">暫無回覆。</p>') + '</div>';
}
function planManager(plans,now,archived) {
  const plan = plans.find((item) => item.id === editPlan);
  const locked = plan && plan.start <= now;
  return title('讀經計劃','建立及排程每日讀經與倒數計劃。') + `<div class="admin-plan-layout">
  <section class="panel admin-card"><div class="section-head"><h2>計劃紀錄</h2><button class="text-button" data-action="new-plan">＋ 新計劃</button></div>
  ${[...plans].sort((a,b) => b.start-a.start).map((item) => `<div class="plan-item"><div><strong>${escape(item.title)}</strong><small>${planLabel(item)} · ${item.days.length} 日</small></div><button class="text-button" data-action="edit-plan" data-id="${escape(item.id)}">編輯 ↗</button><button class="text-button" data-action="delete-plan" data-id="${escape(item.id)}">刪除計劃</button></div>`).join('') || '<p class="muted">暫無已排程計劃。</p>'}
  ${archived.length ? `<details><summary>已刪除的計劃</summary>${archived.map(item => `<div class="plan-item"><strong>${escape(item.title)}</strong><button class="text-button" data-action="restore-plan" data-id="${escape(item.id)}">還原計劃</button></div>`).join('')}</details>` : ''}</section>
  <section class="panel admin-card"><form id="plan-form" class="stack" data-id="${escape(plan?.id)}"><h2>${plan ? '編輯計劃' : '建立計劃'}</h2>
  <label>計劃名稱<input name="title" maxlength="90" required value="${escape(plan?.title)}"></label><label>副標題<input name="subtitle" maxlength="120" value="${escape(plan?.subtitle)}"></label>
  <label>展示方式<select name="mode"><option value="daily">一般每日讀經</option><option value="countdown" ${plan?.mode === 'countdown' ? 'selected' : ''}>倒數日曆</option></select></label>
  <label>開始日期（香港時間）<input type="date" name="start" value="${plan ? dateKey(plan.start) : ''}" required ${locked ? `max="${dateKey(now)}"` : ''}></label>
  <fieldset class="stack" ${locked ? 'disabled' : ''}><legend>每日章節</legend>
  <div class="sequence-fields"><label>書卷<select name="book">${Object.entries(books).map(([code,[name]]) => `<option value="${code}" ${code==='LUK' ? 'selected' : ''}>${name} · ${code}</option>`).join('')}</select></label>
  <label>由<input name="first" type="number" min="1" value="1"></label><label>至<input name="last" type="number" min="1" value="24"></label></div>
  <button type="button" class="button secondary" data-action="sequence">產生逐章清單</button>
  <label>自訂或調整章節（每行一章）<textarea name="chapters" rows="6" placeholder="LUK 1&#10;LUK 2" required>${escape(plan?.days.join('\n'))}</textarea></label></fieldset>
  <p class="muted"><small>${locked ? '可調整開始日期至今日或之前。章節次序會保留，以對應既有報到。' : '每天安排一章，最後一日之後仍可補讀。'}</small></p>
  ${editor(plan,locked)}${button(plan ? '儲存變更' : '排程計劃')}</form></section></div>`;
}
let latestPlans = [];
async function render({focus=false,readerDraft} = {}) {
  const versions={...editions};
  const version = ++epoch;
  const actual = route();
  const teacher = profile?.role === 'teacher';
  if (teacher && actual.startsWith('admin')) studentView = false;
  const current = actual === 'home' && teacher && !studentView ? 'admin' : actual;
  main.setAttribute('aria-busy','true');
  shell(current);
  try {
    let html, picker = '';
    if (current === 'privacy') html = privacyView();
    else if (current === 'topics') html=topicPage();
    else if (current === 'bible') html = await freeBible(versions);
    else if (!user) html = loginView();
    else if (!profile?.active) html = title('帳戶尚未開通','請聯絡帶隊老師開通或恢復帳戶。') +
      '<button class="button" data-action="logout">登出</button>';
    else if (current === 'account') html = account();
    else if (!teacher && current.startsWith('admin')) {
      html = title('此頁需要相應的帳戶權限') + link(teacher ? 'admin' : 'home','返回首頁');
    } else if (current === 'wall') html = await wall();
    else if (current === 'admin-members') html = await adminMembers();
    else if (current === 'admin-moderation') html = await moderation();
    else {
      const allPlans = await api.plans();
      const plans = allPlans.filter(plan => !plan.archived);
      if (version !== epoch) return;
      latestPlans = plans;
      const now = api.now();
      renderedDate = dateKey(now);
      const plan = plans.find((item) => item.id === selectedPlan) ?? currentPlan(plans,now);
      if (current === 'admin-plans') html = planManager(plans,now,allPlans.filter(plan => plan.archived));
      else if (!plan) html = title('暫無讀經計劃') + (teacher ? link('admin-plans','建立計劃') : '');
      else if (current === 'admin') html = '<div id="camp"></div>';
      else if (current === 'nest') html = await nest(plan);
      else if (current === 'home' || current === 'read') {
        const checks = teacher ? [] : await api.checks(plan.id,user.uid);
        if (version !== epoch) return;
        html = current === 'read' ? await reading(plan,checks,now,versions) : home(plan,checks,now);
      } else html = title('找不到頁面') + link(teacher ? 'admin' : 'home','返回首頁');
      if (plan && ['home','read','nest','admin'].includes(current)) {
        picker = `<div class="subhead"><div class="breadcrumb"><span>EAGLES DAILY WORD</span><b>／</b>${teacher && !studentView ? '老師後台' : teacher ? '學生版面 · 老師瀏覽' : '我的讀經手帳'}</div>
        <div class="plan-controls">${selectedPlan ? '<button class="text-button" data-action="current-plan">返回目前計劃</button>' : ''}${planOptions(plans,plan)}</div></div>`;
      }
    }
    if (version !== epoch) return;
    resetStudio();
    const showBible=profile?.active && ['home','admin','account'].includes(current);
    if(['read','bible','topics'].includes(current) && (profile?.active||current!=='read'))picker=tabs(current,profile?.active)+picker;
    main.innerHTML = (showBible?'<div class="reader-head">'+bibleEntry()+'<small>聖經全書 · 66 卷</small></div>':'')+picker+html;
    const place=main.querySelector('.reader[data-location]')?.dataset.location;
    if(current==='bible' && place){
      local.setItem(bibleKey(),place);
      if(!biblePlace(location.hash.slice(7)))history.replaceState(null,'','#bible/'+place);
    }
    drawBirds(main);
    const chosen=activePlan();
    adventure(main.querySelector(".hero"));
    const base=main.querySelector('#camp');
    if(base && teacher && chosen)camp(base,{api,plan:chosen,now:api.now(),esc:escape,chapterName,stamp,sortedMembers,
      store:api.demo?demoStore(user.uid,api.now):api.journey(user.uid,true)});
    const postInput=main.querySelector('#post-form textarea');
    if(current==='read'&&readerDraft?.post&&postInput)postInput.value=readerDraft.post;
    if(profile?.active){
      restoreWriters(user.uid);
      if(current!=='wall'&&Number(sessionStorage.getItem('eagles-unread:'+user.uid))>0)header.querySelector('nav a[href="#wall"]')?.insertAdjacentHTML('beforeend','<span class="reply-dot" aria-label="有未讀回覆"></span>');
    }
    void enhance({editions:versions,readerDraft,api,books,uid:profile?.active?user?.uid:null,current,teacher,plan:chosen,now:api.now(),lang,
      index:current==='read'?selectedChapter:chosen?todayIndex(chosen,api.now()):0,
      store:user?(api.demo?demoStore(user.uid,api.now):api.journey(user.uid,teacher)):null,
      refresh:()=>version===epoch&&render(),notify:(...args)=>version===epoch&&notify(...args)
    }).catch(err=>{if(version===epoch)notify('部分延伸功能暫時無法載入。'+errorMessage(err),true)});

    if(['read','bible','topics','home','account','wall'].includes(current) && (profile?.active||['bible','topics'].includes(current))){
      const uid=profile?.active?user.uid:null;
      const shareVerse=async text=>{
        if(version!==epoch||!uid)throw Error('請先登入。');
        let input=main.querySelector('#post-form textarea');
        if(!input){
          const plans=(await api.plans()).filter(p=>!p.archived);
          if(version!==epoch)return;
          const now=api.now(),plan=currentPlan(plans,now),index=plan?todayIndex(plan,now):-1;
          if(!plan||index<0||!readable(plan,index,now))throw Error('目前沒有已開放的每日課次，請先下載圖片。');
          if(!confirm('將金句卡放入「'+plan.title+'」第 '+(index+1)+' 課的分享草稿？你仍須按送出才會發佈。'))return;
          selectedPlan=plan.id;selectedChapter=index;
          history.pushState(null,'','#read');await render();
          if(user?.uid!==uid)return;
          input=main.querySelector('#post-form textarea');
        }
        if(!input)throw Error('未能開啟留言欄。');
        if(input.value&&!confirm('取代目前的分享草稿？'))return;
        input.value=text;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();input.scrollIntoView({block:'center'});notify('已放入分享草稿，尚未發佈。請保留金句卡首行代碼。');
      };
      try{mountStudio({main,page:current,books,uid,versions,lang,load:loadEdition,corpus:scriptureBook,
        store:uid?(api.demo?demoStore(uid,api.now):api.journey(uid,teacher)):null,
        ref:current==='bible'?place?.replace('/',' '):current==='read'?chosen?.days[selectedChapter]:null,
        day:dateKey,go:goto,postDraft:shareVerse,notify,refresh:()=>version===epoch&&render(),
        rememberEdition,
        changeEdition:key=>{
          if(version!==epoch)return;
          const readerDraft=captureReader();
          rememberEdition(key);
          void render({readerDraft}).then(()=>main.querySelector('[data-tool="versions"]')?.focus({preventScroll:true}));
        },
        openResult:(key,path)=>{rememberEdition(key);goto(path)}
      })}catch(error){console.error(error);notify('延伸閱讀工具暫時未能載入。',true)}
    }
    if(current==='bible'&&readerDraft?.opened){
      const quick=main.querySelector('#bible-book')?.closest('details');
      if(quick)quick.open=true;
    }
    if (focus) {
      heading().setAttribute('tabindex','-1');
      heading().focus({preventScroll:true});
    }
    if (current === 'admin-moderation') await moderationThread();
    if (current === 'home' && recentlyFinished) recentlyFinished = false;
  } catch (error) {
    if (version !== epoch) return;
    console.error(error);
    main.innerHTML = title('暫時無法載入',escape(errorMessage(error))) + '<button class="button" data-action="refresh">重新載入</button>';
  } finally {
    if (version === epoch) main.setAttribute('aria-busy','false');
  }
}
function errorMessage(error) {
  if (error.code === 'permission-denied') return '目前帳戶沒有執行此操作的權限，或章節尚未開放。';
  if (error.code === 'failed-precondition') return '服務設定尚未完成，請聯絡帶隊老師。';
  if (error.code?.startsWith('auth/')) return '無法完成帳戶操作，請檢查電郵、密碼及帳戶狀態。';
  if (error.code || error instanceof TypeError) return '連線未能完成，請稍後再試。';
  return error.message;
}
const activePlan = () => latestPlans.find((item) => item.id === selectedPlan) ?? currentPlan(latestPlans,api.now());
function goto(href) {
  if (location.hash === '#' + href) {
    window.scrollTo(0,0);
    return render({focus:true});
  }
  location.hash = href;
}
async function mutate(control, action) {
  if (busy) return;
  busy = true;
  if (control) control.disabled = true;
  notify('');
  try { await action(); }
  catch (error) { console.error(error); notify(errorMessage(error),true); }
  finally { busy = false; if (control) control.disabled = false; }
}
async function clickAction(control) {
  const {action,id,parent,status} = control.dataset;
  switch (action) {
    case 'teacher-view':
      if (profile?.role !== 'teacher') return;
      studentView = !studentView;
      sessionStorage.setItem('eagles-teacher-view',studentView ? 'student' : 'teacher');
      openThread = undefined;
      await goto(studentView ? 'home' : 'admin');
      break;
    case 'demo-role':
      api.login(id);
      break;
    case 'chapter':
      selectedChapter = Number(id);
      await goto('read');
      break;
    case 'post-reading': {
      const plan = (await api.plans()).find(item => item.id === control.dataset.plan && !item.archived);
      const index = Number(id);
      if (!plan || !readable(plan,index,api.now())) throw Error('呢篇經文暫時未能開啟。');
      selectedPlan = plan.id;
      selectedChapter = index;
      openThread = undefined;
      await goto('read');
      break;
    }
    case 'current-plan':
      selectedPlan = selectedChapter = undefined;
      await render();
      break;
    case 'bible-dual':
      local.setItem(parallelKey(), local.getItem(parallelKey())==='1'?'0':'1');
      await render({readerDraft:captureReader()});
      main.querySelector('[data-action="bible-dual"]')?.focus({preventScroll:true});
      break;
    case 'bible-night':
      local.setItem('eagles-night',document.documentElement.classList.toggle('night')?'1':'0');
      break;
    case 'bible-top':
      window.scrollTo(0,0);
      main.querySelector('#bible-book')?.focus({preventScroll:true});
      break;
    case 'language': {
      const verse = [...main.querySelectorAll('[data-verse]')].find((node) => node.getBoundingClientRect().bottom > 165)?.dataset.verse;
      lang = id;
      local.setItem('eagles-lang',id);
      await render({readerDraft:captureReader()});
      if (verse && window.scrollY > 250) main.querySelector(`[data-verse="${CSS.escape(verse)}"]`)?.scrollIntoView({block:'center'});
      else main.querySelector('[data-action="language"][aria-pressed="true"]')?.focus({preventScroll:true});
      break;
    }
    case 'font': {
      const sizes = ['small','normal','large'];
      font = sizes[Math.min(2,Math.max(0,sizes.indexOf(font)+(id==='up' ? 1 : -1)))];
      local.setItem('eagles-font',font);
      main.querySelector('.verses').className = 'verses font-' + font;
      break;
    }
    case 'check': {
      if (profile.role === 'teacher') throw Error('老師瀏覽模式不記錄學生報到。');
      const plan = activePlan();
      if (!readable(plan,+id,api.now())) throw Error('此章尚未開放。');
      const uid=user.uid,origin=epoch;
      await api.check(plan,+id);
      if(epoch!==origin||uid!==user?.uid||route()!=='read')return;
      const checks=await api.checks(plan.id,uid);
      if(epoch!==origin||uid!==user?.uid||route()!=='read')return;
      await render({readerDraft:captureReader()});
      if(uid===user?.uid&&route()==='read'&&selectedChapter===+id&&activePlan()?.id===plan.id&&main.querySelector('.reading-actions .complete')){
        finishReading(plan,+id,checks.length,dateKey(api.now())!==dateKey(dayDate(plan,+id)));
      }
      break;
    }
    case 'thread':
    case 'admin-replies':
      openThread = openThread === id ? undefined : id;
      await render();
      break;
    case 'moderate':
      await api.moderate(id,status,parent || undefined);
      await render();
      notify(status === 'hidden' ? '留言已刪除，可在留言管理還原。' : '留言狀態已更新。');
      break;
    case 'delete-plan':
    case 'restore-plan': {
      if (profile?.role !== 'teacher') return;
      const removing = action === 'delete-plan';
      if (removing) {
        const plan = latestPlans.find(item => item.id === id);
        if (!plan || !window.confirm('刪除「' + plan.title + '」？計劃會從清單移除，之後可還原。')) return;
      }
      await api.archivePlan(id,removing);
      if (editPlan === id) editPlan = undefined;
      if (selectedPlan === id) selectedPlan = selectedChapter = undefined;
      await render();
      notify(removing ? '計劃已刪除。' : '計劃已還原。');
      break;
    }
    case 'edit-plan':
    case 'new-plan':
      editPlan = id;
      await render();
      document.querySelector('#plan-form input')?.focus();
      break;
    case 'sequence': {
      const form = control.form;
      form.elements.chapters.value = sequence(form.elements.book.value,Number(form.elements.first.value),Number(form.elements.last.value),books).join('\n');
      break;
    }
    case 'apply-roster': {
      if (profile?.role !== 'teacher' || !rosterPreview || rosterPreview.errors.length) return;
      const added = await api.addInvites(rosterPreview.rows);
      rosterPreview = undefined;
      await render();
      notify('已加入 ' + added + ' 位隊員。');
      break;
    }
    case 'remove-member':
    case 'restore-member':
    case 'remove-invite': {
      if (profile?.role !== 'teacher') return;
      if (action === 'remove-invite') {
        if (!window.confirm('取消這位學生的加入資格？')) return;
        await api.removeInvite(id);
      } else if (action === 'remove-member') {
        if (!window.confirm('移除這位隊員？隊員將無法進入隊內頁面。')) return;
        await api.removeMember(id);
      } else {
        await api.saveMember(id,{active:true},false);
      }
      await render();
      notify(action === 'restore-member' ? '隊員已重新啟用。' : '已更新隊員名單。');
      break;
    }
    case 'reset': {
      const input = document.querySelector('#login-form input[name="email"]');
      if (input && (!input.value || !input.reportValidity())) {input.focus(); throw Error('請先輸入帳戶電郵。');}
      await api.reset(user?.email ?? input?.value.trim());
      notify('如電郵已登記，你會收到密碼重設電郵。');
      break;
    }
    case 'logout':
      history.replaceState(null,'','#home');
      await api.logout();
      break;
    case 'refresh':
      if (user) profile = await (api.claimMember ?? api.member)(user.uid);
      await render();
  }
}
document.addEventListener('click',(event) => {
  const control = event.target.closest('button[data-action]');
  if (control) void mutate(control,() => clickAction(control));
  const skip = event.target.closest('.skip');
  if (skip) {event.preventDefault(); main.focus();}
  const readLink = event.target.closest('nav a[href="#read"], .b-tabs a[href="#read"]');
  if (readLink) selectedChapter = undefined;
});
document.addEventListener('change',(event) => {
  const {id,value} = event.target;
  if(route()==='bible'){
    if(id==='bible-book')return void goto('bible/'+value+'/1');
    if(id==='bible-chapter')return void goto('bible/'+main.querySelector('#bible-book').value+'/'+value);
    if(id==='bible-verse' && value){
      const target=main.querySelector('[data-verse="'+CSS.escape(value)+'"]');
      target?.scrollIntoView({block:'center'});
      target?.focus({preventScroll:true});
      event.target.value='';
      return;
    }
  }
  if (id === 'demo-date' && value && Number.isFinite(midnight(value))) {
    api.setDate(value);
    selectedChapter = undefined;
    void render();
  }
  if (id === 'plan-select') {
    selectedPlan = value;
    selectedChapter = undefined;
    void render();
  }
  if (id === 'nest-filter') {nestStage = value; void render();}
});
document.addEventListener('submit',(event) => {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  const get = (name) => String(data.get(name) ?? '').trim();
  void mutate(event.submitter,async () => {
    if (form.id === 'login-form') {
      if (event.submitter?.name === 'register') await api.register(get('email'),data.get('password'));
      else await api.login(get('email'),data.get('password'));
      return;
    }
    let confirmation = '已儲存。';
    if (form.id === 'invite-one' || form.id === 'invite-batch') {
      if (profile?.role !== 'teacher') return;
      if (form.id === 'invite-batch') {
        const raw = get('rows');
        rosterPreview = {...parseRoster(raw),raw};
        await render();
        return;
      }
      const entry = parseRoster(get('email') + '\t' + get('nickname'));
      if (entry.errors.length || entry.rows.length !== 1) throw Error(entry.errors[0] ?? '請輸入電郵及暱稱。');
      const added = await api.addInvites(entry.rows);
      confirmation = added ? '已加入名單，等候學生首次登入。' : '此電郵已在名單。';
    } else if (form.classList.contains('writer')) {
      if (!get('body')) throw Error('請輸入分享內容。');
      const context = form.dataset.plan ? {planId:form.dataset.plan,dayIndex:Number(form.dataset.day)} : undefined;
      const key=draftKey(form,user.uid),field=form.querySelector('textarea'),sent=field.value;
      await api.post(get('body'),form.dataset.parent || undefined,context);
      try{if(JSON.parse(local.getItem(key)||'null')?.body===sent)local.removeItem(key)}catch{}
      if(field.value===sent)field.value='';
      confirmation = '已發佈。';
    } else if (form.id === 'member-add' || form.dataset.uid || form.dataset.invite) {
      if (!profile?.active || profile.role !== 'teacher') return;
      const nickname = get('nickname');
      if (!nickname || Array.from(nickname).length > 32) throw Error('請輸入 1 至 32 個字嘅暱稱。');
      if (form.dataset.invite) {
        await api.renameInvite(form.dataset.invite,nickname);
      } else if (form.dataset.uid) {
        const uid = form.dataset.uid;
        await api.profile(uid,{nickname});
        if (user?.uid === uid) profile = {...profile,nickname};
      } else {
        const uid = get('uid');
        if (!uid || uid.includes('/') || ['.','..','__proto__','constructor','prototype'].includes(uid)) throw Error('請輸入有效的 UID。');
        await api.saveMember(uid,{nickname,active:true},true);
      }
      confirmation = form.id === 'member-add' ? '已連結帳戶。' : '已更新暱稱。';
    } else if (form.id === 'plan-form') {
      const old = latestPlans.find((plan) => plan.id === form.dataset.id);
      const now = api.now();
      const locked = old && old.start <= now;
      const start = midnight(get('start'));
      if (!Number.isFinite(start) || (locked && start > now) || !get('title')) throw Error('請填寫計劃名稱及有效開始日期。已開始的計劃可選今日或之前的日期。');
      const plan = {id:old?.id ?? crypto.randomUUID(),title:get('title'),subtitle:get('subtitle'),mode:get('mode'),start,
        days:locked ? old.days : parseDays(get('chapters'),books)};
      planExtras(form,plan,locked?old:null);
      for(const ref of plan.days.filter(r=>r.includes(':'))){
        const [code,part]=ref.split(' '),[chapter,span]=part.split(':'),[lo,hi]=span.split('-').map(Number);
        for(const language of ['zh','en']){
          const key=language+'/'+code;
          if(!bibleCache.has(key))bibleCache.set(key,await (await fetch('./assets/bible/'+key+'.json')).json());
          const verses=bibleCache.get(key)[chapter];
          if(!verses.some(([n,v])=>+n>=lo&&+n<=(hi||lo)&&v.trim())||(hi||lo)>Math.max(...verses.map(([n])=>+n)))throw Error('請核對兩個譯本嘅經節範圍 '+ref);
        }
      }
      await api.savePlan(plan);
      editPlan = plan.id;
      confirmation = old ? '計劃已更新。' : '讀經計劃已排程。';
    }
    await render();
    notify(confirmation);
  });
});
window.addEventListener('hashchange',() => {
  window.scrollTo(0,0);
  void render({focus:true});
});
function refreshDay() {
  if (!api || api.demo || !profile?.active || busy || document.hidden) return;
  if (['home','read','nest','admin'].includes(route()) && renderedDate !== dateKey(api.now())) void render();
}
document.addEventListener('visibilitychange',refreshDay);
window.setInterval(refreshDay,30_000);
async function boot() {
  const response = await fetch('./assets/bible/books.json');
  if (!response.ok) throw Error('無法載入書卷資料。');
  books = await response.json();
  api = firebaseConfig ? await (await import('./firebase.js?v=42')).makeFirebase() : makeDemo();
  setInterval(()=>remind(profile?.active&&user?.uid,notify),30000);
  api.observe(async (identity) => {
    resetStudio();
    const version = ++authEpoch;
    ++epoch;
    user = identity;
    profile = undefined;
    selectedPlan = selectedChapter = openThread = editPlan = undefined;
    latestPlans = [];
    rosterPreview = undefined;
    nestStage = 'all';
    main.innerHTML = '<p class="loading">載入 Eagles Daily Word…</p>';
    header.innerHTML = '';
    try {
      const member = identity ? await (api.claimMember ?? api.member)(identity.uid) : null;
      if (version !== authEpoch) return;
      profile = member;
      if (api.demo && !['privacy','bible','topics'].includes(route())) {
        history.replaceState(null,'',profile?.role === 'teacher' ? '#admin' : '#home');
      } else if (profile?.role === 'teacher' && !studentView && !['account','privacy','bible','topics'].includes(route())) {
        history.replaceState(null,'','#admin');
      }
      await render();
    } catch (error) {
      if (version === authEpoch) {
        shell(route());
        main.innerHTML = title('帳戶資料未能讀取',escape(errorMessage(error))) + '<button class="button" data-action="refresh">重新載入</button> <button class="button secondary" data-action="logout">登出</button>';
        main.setAttribute('aria-busy','false');
      }
    }
  });
}
boot().catch((error) => {
  console.error(error);
  main.innerHTML = title('初始化失敗','請確認網絡及網站設定後重新載入。');
  main.setAttribute('aria-busy','false');
});
