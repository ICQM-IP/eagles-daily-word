// Reader tools. No account data is embedded in links or exported artwork.
const $=(s,r=document)=>r.querySelector(s), all=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const button=(key,label,v='')=>'<button type="button" class="chip" data-tool="'+key+'" data-v="'+esc(v)+'">'+esc(label)+'</button>';
const options=items=>items.map((v,i)=>'<option value="'+i+'">'+esc(v)+'</option>').join('');
// Each passage contains a title, USFM book, chapter, first verse, last verse and reflection.
const topics=[
  ["☁","我有點擔心",[
    ["交託憂慮","PHP",4,6,7,"有哪一件事一直在你腦海裏打轉？試着在禱告中把它告訴神。"],
    ["看看飛鳥","MAT",6,25,27,"耶穌叫人留心天上的飛鳥。你今天在哪裏看見天父的照顧？"],
    ["害怕的時候","PSA",56,3,4,"下次感到害怕時，你想用這段經文的哪一句提醒自己？"],
    ["有人顧念你","1PE",5,6,7,"有甚麼擔心是你一直獨自承受的？你願意向誰說出來？"],
    ["耶穌賜的平安","JHN",14,27,27,"如果事情暫時沒有改變，你盼望耶穌的平安怎樣陪伴你？"]
  ]],
  ["☂","我感到難過",[
    ["靠近傷心的人","PSA",34,18,18,"你希望別人怎樣陪伴你？試把這份心情告訴神。"],
    ["耶穌也流淚","JHN",11,32,36,"耶穌看見馬利亞哭了。祂的反應讓你對流淚有甚麼新看法？"],
    ["把委屈說出來","PSA",13,1,2,"詩人向神問了好幾次「要到幾時」。你也有想問神的問題嗎？"],
    ["一起哭泣","ROM",12,15,15,"當朋友難過時，除了說「不要哭」，你還可以怎樣陪伴他？"],
    ["安慰的源頭","2CO",1,3,4,"你曾經收到哪一句安慰的話？今天你想把它送給誰？"]
  ]],
  ["☾","我很疲倦",[
    ["來到主面前","MAT",11,28,30,"今天有甚麼重擔可以先放下？"],
    ["安靜歇一歇","MRK",6,30,32,"耶穌知道門徒忙得連吃飯也沒有時間。你今天可以留哪一段時間休息？"],
    ["青草地與水邊","PSA",23,1,3,"想像自己在安靜的水邊。你最盼望神讓你哪方面恢復過來？"],
    ["先吃點東西","1KI",19,5,8,"以利亞疲憊時得到了甚麼照顧？此刻你的身體需要甚麼？"],
    ["安心入睡","PSA",4,8,8,"今晚睡前，你想用哪一句簡單的禱告結束這一天？"]
  ]],
  ["♡","我覺得自己不夠好",[
    ["受造的奇妙","PSA",139,13,14,"想一想，神賜了你哪一份獨特的恩賜？"],
    ["神看人的內心","1SA",16,6,7,"如果暫時放下外表和成績，你希望自己有一顆怎樣的心？"],
    ["神的作品","EPH",2,8,10,"今天有哪一件小小的善事，是你可以用自己的方式去做的？"],
    ["各有用處","1CO",12,14,18,"在敬拜隊中，有哪一種不太起眼的付出，其實十分重要？"],
    ["軟弱中的恩典","2CO",12,9,10,"有哪件事你覺得自己做不到？你希望主怎樣幫助你？"]
  ]],
  ["✎","我面對考試壓力",[
    ["我與你同在","ISA",41,10,10,"想到神與你同在，你願意踏出哪一小步？"],
    ["求智慧","JAS",1,5,5,"你最想弄懂哪一個難題？禱告後，你可以請誰一起研究？"],
    ["用心做好眼前事","COL",3,23,24,"如果今天只訂一個自己能做到的溫習目標，你會選甚麼？"],
    ["一步一步計劃","PRO",21,5,5,"試把要溫習的內容分成三小部分。你會先從哪一部分開始？"],
    ["專心顧好今天","MAT",6,33,34,"哪件事可以留待明天？今天你還想為甚麼重要的事留一點時間？"]
  ]],
  ["☀","我想感恩",[
    ["歡喜感謝","PSA",100,1,5,"今天有哪三件小事值得感謝神？"],
    ["記得回來道謝","LUK",17,15,19,"那個回來的人做了甚麼？你也想向哪一位幫助過你的人道謝？"],
    ["美好的禮物","JAS",1,17,17,"你每天都收到、卻很少留意的一份禮物是甚麼？"],
    ["別忘記恩惠","PSA",103,1,5,"回想這一年，哪一件事最讓你感受到神的恩惠？"],
    ["為人感恩","PHP",1,3,5,"想到哪一位隊友，你會感謝神？試寫一句話告訴他原因。"]
  ]],
  ["✧","我不知道如何禱告",[
    ["跟耶穌學禱告","MAT",6,9,13,"試選主禱文的一句，用自己的話再禱告一次。"],
    ["不需要說很多話","MAT",6,6,8,"找一個安靜的角落。此刻你最想對天父說的一句話是甚麼？"],
    ["說不出話的時候","ROM",8,26,27,"當你連怎樣禱告也不知道時，經文說誰會幫助你？"],
    ["傾心吐意","PSA",62,8,8,"試用「天父，其實我心裏……」開始，誠實地說出你的感受。"],
    ["為別人祈求","1TI",2,1,2,"選一位每天為你服務的人。你今天想為他祈求甚麼？"]
  ]],
  ["♫","我想敬拜神",[
    ["用樂器讚美","PSA",150,1,6,"如果你可以選一件樂器來讚美神，你會選哪一件？為甚麼？"],
    ["用心靈敬拜","JHN",4,23,24,"唱詩時，你可以怎樣讓自己的心專注在神身上？"],
    ["讓歌詞留在心裏","COL",3,16,17,"最近哪一句詩歌歌詞提醒了你？你可以怎樣在生活中實踐？"],
    ["一起俯伏敬拜","PSA",95,1,7,"這段詩篇既有歡呼也有跪拜。今天你想用哪一種方式親近神？"],
    ["用生活敬拜","ROM",12,1,2,"離開敬拜隊練習後，你可以用哪一個行動繼續敬拜神？"]
  ]],
  ["↗","我需要重新得力",[
    ["如鷹展翅","ISA",40,29,31,"今天你想在哪件事上學習等候神？"],
    ["患難中的幫助","PSA",46,1,3,"當事情突然改變時，你希望怎樣向神求助？"],
    ["每早晨都是新的","LAM",3,21,24,"如果明天有一個重新開始的機會，你想再試甚麼？"],
    ["彼此扶持","ECC",4,9,10,"誰曾經在你跌倒時扶起你？現在你又可以扶持誰？"],
    ["繼續向前跑","HEB",12,1,3,"甚麼使你走得很吃力？你想放下甚麼，重新專注在耶穌身上？"]
  ]],
  ["⚡","我很生氣",[
    ["先聽，慢慢說","JAS",1,19,20,"你最想對方明白甚麼？先聽完他的話，你會怎樣回應？"],
    ["柔和的回答","PRO",15,1,1,"把你最想衝口而出的那句話，換一個溫和而坦白的說法。"],
    ["別讓怒氣過夜","EPH",4,26,27,"你需要先冷靜一下，還是找一位信任的大人一起處理？"],
    ["停一停","PRO",14,29,29,"下次快要發脾氣時，有甚麼方法可以讓自己慢下來？"],
    ["盡力和睦","ROM",12,17,18,"在保護自己和別人的前提下，你可以踏出哪一步？"]
  ]],
  ["☂","我感到孤單",[
    ["主與我同行","PSA",23,4,4,"走過低谷時，你最希望有人怎樣陪伴你？"],
    ["永不離開","DEU",31,8,8,"面對陌生環境時，這段經文給你甚麼鼓勵？"],
    ["有人記得我","ISA",49,15,16,"感到自己被忘記時，你想把甚麼告訴神？"],
    ["真心的朋友","PRO",17,17,17,"有誰曾在困難中陪伴你？今天可以主動跟他打個招呼嗎？"],
    ["互相鼓勵","1TH",5,11,11,"你願意邀請哪位同學一起吃午飯或練習？"]
  ]],
  ["↶","我做錯了事",[
    ["坦白承認","1JN",1,8,9,"向神說出一件你想承認的事。你盼望祂怎樣幫助你？"],
    ["不再隱瞞","PSA",32,5,5,"把錯誤說出來為甚麼不容易？誰可以陪你面對？"],
    ["重新開始","PSA",51,10,12,"你希望自己的心和態度有甚麼改變？"],
    ["勇敢彌補","LUK",19,8,10,"撒該用行動回應耶穌。你可以怎樣彌補造成的傷害？"],
    ["學習饒恕","EPH",4,31,32,"你想向誰真誠道歉？試想一句不推卸責任的說話。"]
  ]],
  ["◇","我不知道如何選擇",[
    ["信靠與引導","PRO",3,5,6,"把面前的選擇告訴神。你最放不下哪一個結果？"],
    ["下一步的光","PSA",119,105,105,"還看不清整條路時，今天可以先走哪一步？"],
    ["聽取意見","PRO",15,22,22,"有哪位成熟可信的人，能從另一個角度給你意見？"],
    ["分辨重要的事","PHP",1,9,10,"哪個選擇能幫助你更有愛心，也更有判斷力？"],
    ["行公義，好憐憫","MIC",6,8,8,"你的選擇會怎樣影響別人？怎樣做會更公平和仁慈？"]
  ]],
  ["♬","我害怕上台",[
    ["剛強與愛","2TI",1,7,7,"上台前，你最希望神賜你勇氣、愛心，還是自律？"],
    ["看見自己的不足","EXO",4,10,12,"摩西也擔心自己說得不好。你想怎樣把顧慮交給神？"],
    ["把眼光轉向主","PSA",27,1,1,"當你很在意別人的目光時，可以用哪一句經文提醒自己？"],
    ["各盡其職","1PE",4,10,11,"這次服侍中，你可以用自己的恩賜幫助哪一位隊友？"],
    ["獻上心裏的話","PSA",19,14,14,"上台之前，試用一句禱告把今天的演出獻給神。"]
  ]],
  ["◡","我想學習愛人",[
    ["愛是有耐性","1CO",13,4,7,"今天你最需要在哪件小事上多一點耐性？"],
    ["用行動去愛","1JN",3,17,18,"看見身邊有人需要幫忙，你可以做哪件實際的事？"],
    ["留意別人的需要","PHP",2,3,4,"排練時，有哪位隊友的意見值得你多聽一次？"],
    ["彼此相愛","JHN",13,34,35,"別人從我們相處的方式，可以看見怎樣的愛？"],
    ["成為好鄰舍","LUK",10,33,37,"有誰平日不太受注意？你可以怎樣主動關心他？"]
  ]],
  ["☼","我很開心",[
    ["為今天歡喜","PSA",118,24,24,"今天哪一個畫面令你忍不住笑起來？"],
    ["把喜樂說出來","PSA",126,2,3,"你想向誰分享神為你做的一件美事？"],
    ["從心歡唱","JAS",5,13,13,"哪首詩歌最能表達你現在的心情？"],
    ["分享快樂","NEH",8,10,10,"今天你可以怎樣把快樂帶給一個被忽略的人？"],
    ["常在愛中","JHN",15,9,11,"耶穌怎樣描述祂的喜樂？你想怎樣回應祂的愛？"]
  ]],
  ["❧","我想更加認識神",[
    ["一心尋求","JER",29,12,13,"你最想向神問一個甚麼問題？"],
    ["嚐嚐主恩","PSA",34,8,8,"回想最近一件小事，你在哪裏體會到神的美善？"],
    ["看看耶穌","JHN",14,8,10,"腓力想看見父神。耶穌的回答讓你有甚麼發現？"],
    ["每天查考","ACT",17,11,11,"讀到不明白的經文時，你可以怎樣查考和求證？"],
    ["在愛中成長","EPH",3,16,19,"你盼望在哪一方面更深體會基督的愛？"]
  ]]
];
const abbrev='創 出 利 民 申 書 士 得 撒上 撒下 王上 王下 代上 代下 拉 尼 斯 伯 詩 箴 傳 歌 賽 耶 哀 結 但 何 珥 摩 俄 拿 彌 鴻 哈 番 該 亞 瑪 太 可 路 約 徒 羅 林前 林後 加 弗 腓 西 帖前 帖後 提前 提後 多 門 來 雅 彼前 彼後 約一 約二 約三 猶 啟'.split(' ');
const english='Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|1 Samuel|2 Samuel|1 Kings|2 Kings|1 Chronicles|2 Chronicles|Ezra|Nehemiah|Esther|Job|Psalms|Proverbs|Ecclesiastes|Song of Songs|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|1 Corinthians|2 Corinthians|Galatians|Ephesians|Philippians|Colossians|1 Thessalonians|2 Thessalonians|1 Timothy|2 Timothy|Titus|Philemon|Hebrews|James|1 Peter|2 Peter|1 John|2 John|3 John|Jude|Revelation'.split('|');
const colours=['黃 · 應許','綠 · 成長','藍 · 禱告','粉紅 · 愛','紫 · 敬拜'];
const styles=['小鷹同行','山谷日出','星空十架','森林晨光','復古手帳'];
const sizes=['限時動態 9:16','正方形 1:1','手機桌布 9:19.5'];
const editionNames={zh:'新標點和合本',cmncbt:'當代譯本 · OCCB',en:'WEB',engbsb:'BSB','eng-asv':'ASV'};
const fullNames={zh:'新標點和合本',cmncbt:'當代譯本（開放版）',en:'WEB · World English Bible Classic',engbsb:'BSB · Berean Standard Bible','eng-asv':'ASV · American Standard Version'};
export function editionButton(key){
  return '<button type="button" class="chip" data-tool="versions" data-v="'+esc(key)+'" aria-haspopup="dialog">譯本 · '+esc(editionNames[key])+' ▾</button>';
}
const bookLink=(code,n,v='')=>'#bible/'+code+'/'+n+(v?'/'+encodeURIComponent(v):'');
const shortRef=(books,code,n,v)=>books[code][0]+' '+n+(v?':'+v:' 章');
export const topicPage=()=>'<section class="reader panel paper"><p class="eyebrow">SOARING EAGLES · REFLECTION</p><h1>此刻的我</h1><p>揀一個主題，從五段經文中選一段，安靜讀一讀。</p><div class="topic-picks">'+button('todayWord','☀ 今日默想')+button('randomWord','✦ 隨機給我一段經文')+'</div><div class="mood-grid">'+topics.map(([icon,name],i)=>button('mood',icon+'　'+name,i)).join('')+'</div><p class="muted">選擇只在這裏顯示，不會加入歷史或通知其他人。</p><div id="reflection"></div></section>';
export function tabs(page,member){return '<nav-independent class="b-tabs" role="navigation" aria-label="聖經閱讀方式">'+[['read','每日讀經'],['bible','自由讀經'],['topics','主題讀經']].map(([key,name])=>'<a href="#'+(key==='read'&&!member?'home':key)+'" '+(key===page?'aria-current="page"':'')+'>'+name+'</a>').join('')+'</nav-independent>'}
let stop=()=>{};
export function resetStudio(){stop();stop=()=>{}}
export function mountStudio(ctx){
  resetStudio();
  const {main,page,books,uid,store,versions,lang,load,notify,go,day,postDraft,ref}=ctx;
  const codes=Object.keys(books),scope=uid||'guest', historyKey='eagles-recent:'+scope;
  let alive=true, seq=0, speaking=false, audioGeneration=0, selected, dialog, audioStop=()=>{};
  const listeners=new AbortController();
  const on=(node,type,fn,capture=false)=>node.addEventListener(type,fn,{capture,signal:listeners.signal});
  const report=e=>{if(alive)notify(e.message||'暫時無法完成，請稍後再試。',true)};
  const read=(key,d)=>{try{return JSON.parse(localStorage.getItem(key))??d}catch{return d}};
  const put=(key,v)=>{try{localStorage.setItem(key,JSON.stringify(v))}catch{notify('瀏覽器未能儲存閱讀偏好。',true)}};
  let log=read(historyKey,[]);
  if(!Array.isArray(log))log=[];
  log=log.filter(x=>x&&codes.includes(x.code)&&Number.isInteger(x.n)&&x.n>0&&x.n<=books[x.code][1]);
  const wrap=$('.verses',main), lines=wrap?all('[data-verse]',wrap):[];
  const [book,chapter]=ref?.split(':')[0].split(' ')||[];
  const verseText=line=>{const copy=line.cloneNode(true);all('sup,.parallel',copy).forEach(x=>x.remove());return copy.textContent.trim()};
  const readings=(rows,max=8)=>rows.slice(0,max).map(x=>'<a class="chip" href="'+bookLink(x.code,x.n)+'">'+esc(shortRef(books,x.code,x.n))+'</a>').join('');
  const popular=()=>{const counts=new Map();for(const x of log)counts.set(x.code,(counts.get(x.code)||0)+x.visits);return [...counts].sort((a,b)=>b[1]-a[1]).slice(0,6).map(([code])=>button('choose',books[code][0],code)).join('')};
  const actions={};
  actions.clearRecent=()=>{
    if(!confirm('清除這部裝置的閱讀歷史及續讀位置？不會影響私人手帳或計劃進度。'))return;
    log=[];put(historyKey,log);localStorage.removeItem('eagles-bible-last:'+scope);
    dialog?.close();notify('已清除本機閱讀歷史。');
  };
  const journal=uid&&store&&['read','bible','account'].includes(page)?store.mine().then(entries=>new Map(entries.map(e=>[e.id,e]))).catch(()=>null):Promise.resolve(null);
  const show=(name,body)=>{
    dialog?.close();dialog?.remove();seq++;
    const d=document.createElement('dialog');dialog=d;d.className='studio-modal';
    d.setAttribute('aria-label',name);d.innerHTML='<div class="studio-head"><h2>'+esc(name)+'</h2>'+button('exit','關閉')+'</div><div class="studio-body">'+body+'</div><p role="status" class="studio-msg"></p>';
    main.append(d);d.onclose=()=>{if(dialog===d){seq++;dialog=null}d.remove()};d.showModal();return d;
  };
  actions.exit=()=>dialog?.close();
  on(main,'click',async event=>{
    const el=event.target.closest('[data-tool]');if(!el)return;
    const fn=actions[el.dataset.tool];if(!fn)return;
    event.preventDefault();el.disabled=true;
    try{await fn(el.dataset.v,el)}catch(e){if(dialog) $('.studio-msg',dialog).textContent=e.message;else report(e)}finally{el.disabled=false}
  });
  stop=()=>{alive=false;seq++;listeners.abort();audioStop();dialog?.remove();document.body.classList.remove('quiet-read')};
  let topicEdition;
  actions.versions=(current,trigger)=>{
    const search=!!trigger.closest('dialog');
    const picker=document.createElement('dialog');
    picker.className='studio-modal';picker.setAttribute('aria-label','選擇譯本');
    const group=(heading,keys)=>'<h3>'+heading+'</h3><div class="stack">'+keys.map(key=>'<button type="button" class="button'+(current===key?'':' secondary')+'" data-version="'+key+'" aria-pressed="'+(current===key)+'">'+(key===current?'✓ ':'')+esc(fullNames[key])+'</button>').join('')+'</div>';
    picker.innerHTML='<div class="studio-head"><h2>選擇譯本</h2><button type="button" class="chip" data-dismiss>關閉</button></div>'+group('繁體中文',['zh','cmncbt'])+group('English',['en','engbsb','eng-asv'])+'<p class="muted">'+(search?'開啟搜尋結果後會記住該譯本。':'這個瀏覽器會記住你的選擇，並分別保留中、英文偏好。')+'</p>';
    main.append(picker);
    picker.onclose=()=>{picker.remove();if(trigger.isConnected)trigger.focus({preventScroll:true})};
    picker.onclick=e=>{
      if(e.target.closest('[data-dismiss]')){picker.close();return}
      const key=e.target.closest('[data-version]')?.dataset.version;
      if(!Object.hasOwn(fullNames,key))return;
      picker.close();if(key===current)return;
      trigger.dataset.v=key;trigger.textContent='譯本 · '+editionNames[key]+' ▾';
      if(search){
        const d=trigger.closest('dialog');seq++;$('#results',d).replaceChildren();$('#found',d).textContent='';$('input',d).focus();return;
      }
      if(topicEdition){topicEdition(key);return}
      ctx.changeEdition(key);
    };
    picker.showModal();
  };
  if(page==='topics'){
    const out=$('#reflection',main);
    let active=0, pos=0, edition=versions[lang];
    const refLabel=([,code,n,lo,hi])=>shortRef(books,code,n,lo===hi?lo:lo+'–'+hi);
    const readPassage=async(index,moveFocus=false)=>{
      const rows=topics[active][2];
      if(!rows[index])return;
      pos=index;
      const token=++seq, [,code,n,lo,hi,q]=rows[pos],key=edition;
      const picker=$('#topic-passage',out),content=$('#topic-text',out);
      picker.value=String(pos);
      $('#topic-counter',out).textContent='第 '+(pos+1)+' / '+rows.length+' 段';
      $('#topic-prev',out).disabled=pos===0;
      $('#topic-next',out).disabled=pos===rows.length-1;
      content.innerHTML='<p role="status">載入經文…</p>';
      try{
        const verses=await load(key,code,n,lo,hi);
        if(!alive||token!==seq)return;
        const scripture=verses.map(([v,s])=>'<sup>'+esc(v)+'</sup> '+esc(s)).join(' ');
        content.innerHTML='<p class="eyebrow">'+esc(refLabel(rows[pos]))+' · '+esc(editionNames[key])+'</p>'+
          '<blockquote lang="'+(key==='zh'||key==='cmncbt'?'zh-Hant':'en')+'">'+scripture+'</blockquote>'+
          '<h3>安靜想一想</h3><p>'+esc(q)+'</p>'+
          '<a class="button secondary" href="'+bookLink(code,n,lo)+'">閱讀整章 →</a> <small>整章會加入本機閱讀歷史。</small>';
        $('a',content).onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();ctx.openResult(key,bookLink(code,n,lo).slice(1))};
      }catch{
        if(!alive||token!==seq)return;
        content.innerHTML='<p>暫時未能讀取這段經文，請選其他譯本或再試一次。</p>'+button('retryPassage','重新載入');
      }
      if(moveFocus){$('#topic-title',out).focus({preventScroll:true});out.scrollIntoView({block:'start'})}
    };
    actions.retryPassage=()=>readPassage(pos);
    const chooseWord=index=>{
      const group=Math.floor(index/5);
      return actions.mood(group,all('[data-tool=mood]',main)[group],index%5);
    };
    const count=topics.length*5;
    let previous=-1;
    actions.todayWord=()=>{
      const index=Math.floor((Date.now()+8*3600000)/86400000)*37%count;
      previous=index;return chooseWord(index);
    };
    actions.randomWord=()=>{
      const next=previous<0?Math.floor(Math.random()*count):(previous+1+Math.floor(Math.random()*(count-1)))%count;
      previous=next;return chooseWord(next);
    };
    actions.mood=(i,el,startAt=0)=>{
      active=+i;
      const [icon,name,rows]=topics[active];
      all('[data-tool=mood]',main).forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
      out.innerHTML='<hr><div class="studio-head"><h2 tabindex="-1" id="topic-title">'+esc(icon+' '+name)+'</h2><span class="badge" id="topic-counter"></span></div>'+
        '<div class="stack"><label>選擇經文<select id="topic-passage">'+options(rows.map(r=>r[0]+' · '+refLabel(r)))+'</select></label>'+
        '</div><div class="row">'+editionButton(edition)+'</div>'+
        '<div class="reading-actions"><button type="button" class="button secondary" id="topic-prev">← 上一段</button>'+button('backTopics','換主題')+'<button type="button" class="button secondary" id="topic-next">下一段 →</button></div>'+
        '<div id="topic-text" aria-live="polite"></div>';
      $('#topic-passage',out).onchange=e=>readPassage(+e.target.value);
      topicEdition=key=>{
        edition=key;
        if(ctx.rememberEdition)ctx.rememberEdition(key);
        else{const language=['zh','cmncbt'].includes(key)?'zh':'en';localStorage.setItem('eagles-lang',language);localStorage.setItem('eagles-edition-'+language,key)}
        void readPassage(pos);
      };
      $('#topic-prev',out).onclick=()=>readPassage(pos-1);
      $('#topic-next',out).onclick=()=>readPassage(pos+1);
      return readPassage(startAt,true);
    };
    actions.backTopics=()=>{
      seq++;out.replaceChildren();const items=all('[data-tool=mood]',main);
      items.forEach(b=>b.setAttribute('aria-pressed','false'));
      items[active]?.focus({preventScroll:true});$('.mood-grid',main).scrollIntoView({block:'center'});
    };
  }
  if(lines.length&&codes.includes(book)){
    const n=+chapter, prior=log.find(x=>x.code===book&&x.n===n);
    log=[{code:book,n,at:Date.now(),visits:(prior?.visits||0)+(log[0]===prior&&prior?0:1)},...log.filter(x=>x!==prior)].slice(0,1189);put(historyKey,log);
  }
  if(['home','account'].includes(page)&&uid){
    const hub=document.createElement('section');hub.className='studio-hub panel';
    const favKey='eagles-home:'+uid;
    const paints=()=>{
      const choice=read(favKey,0);
      const blocks=['<div class="studio-links">'+readings(log,3)+'</div>', '<div class="studio-links">'+'<a class="chip" href="#topics">此刻的我 →</a>'+button('find','搜尋經文')+'</div>', '<p>在這部裝置開啟過 '+new Set(log.map(x=>x.code)).size+' 卷 · '+log.length+' 章</p>'];
      hub.innerHTML='<div class="studio-head"><strong>'+(page==='home'?'我的閱讀':'閱讀足跡 · 本機')+'</strong>'+button('custom','自訂首頁')+'</div>'+(page==='home'?blocks[choice]||blocks[0]:blocks[2])+
      (page==='home'&&!choice&&!log.length?'<a href="#bible">由約翰福音開始 →</a>':'')+
      '<details><summary>閱讀歷史 · '+log.length+' 章</summary><small>只記錄在這部裝置開啟過的章節，不計入報到。</small><div class="studio-links">'+readings(log,1189)+'</div>'+button('clear','清除本機閱讀歷史')+'</details>';
    };paints();
    if(page==='account')main.prepend(hub);else ($('.hero',main)||main.firstElementChild)?.after(hub);
    actions.custom=()=>show('首頁顯示', ['最近閱讀','主題及搜尋','閱讀統計'].map((v,i)=>button('pinHome',v,i)).join(''));
    actions.pinHome=i=>{put(favKey,+i);paints();dialog.close()};
    actions.clear=()=>{if(confirm('清除這部裝置的閱讀歷史及續讀位置？手帳和報到會保留。')){log=[];put(historyKey,log);localStorage.removeItem('eagles-bible-last:'+scope);ctx.refresh()}};
  }

  // Book selector, reference lookup and batched full-text search.
  const jump=(code,n,v)=>{dialog?.close();go(bookLink(code,n,v).slice(1))};
  const standard=s=>s.normalize('NFKC').toLowerCase().replace(/[\s.]/g,'');
  const names=codes.map((code,i)=>[code,books[code][0],abbrev[i],english[i],...(code==='JHN'?['John','Jn']:code==='PSA'?['Psalm','Ps']:code==='PHP'?['Phil']:[])].map(standard));
  actions.pick=()=>{
    const d=show('選擇書卷','<input aria-label="尋找書卷" placeholder="書卷名稱、英文或簡稱"><div id="book-list"></div>');
    const display=()=>{const word=standard($('input',d).value);
      $('#book-list',d).innerHTML=(!word&&log.length?'<h3>最近閱讀</h3><div class="studio-links">'+readings(log,4)+'</div>'+button('clearRecent','清除本機閱讀歷史')+'<h3>常用書卷</h3>'+popular():'')+
        ['舊約','新約'].map((label,i)=>'<h3>'+label+'</h3><div class="book-grid">'+codes.map((c,j)=>(j<39)===(i===0)&&names[j].some(t=>t.includes(word))?button('choose',books[c][0],c):'').join('')+'</div>').join('')};
    $('#book-list',d).onclick=e=>{const a=e.target.closest('a');if(a){e.preventDefault();d.close();go(a.hash.slice(1))}};
    $('input',d).oninput=display;display();
  };
  actions.choose=code=>show(books[code][0]+' · 選章',button('pick','← 書卷')+'<div class="num-grid">'+Array.from({length:books[code][1]},(_,i)=>button('chooseChapter',i+1,code+'/'+(i+1))).join('')+'</div>');
  actions.chooseChapter=async value=>{
    const [code,n]=value.split('/');
    const d=show(books[code][0]+' '+n+' · 選節',button('choose','← 章',code)+button('whole','閱讀全章',value)+'<div class="num-grid"></div>');
    const rows=await load(versions[lang],code,n);if(d===dialog)$('.num-grid',d).innerHTML=rows.map(([v])=>button('whole',v,value+'/'+v)).join('');
  };
  actions.whole=value=>jump(...value.split('/'));
  actions.find=()=>{
    const d=show('搜尋聖經','<label>經文或出處<input type="search" maxlength="100" placeholder="信心、約3:16、John 3:16"></label>'+editionButton(versions[lang])+button('search','搜尋')+'<p aria-live="polite" id="found"></p><div id="results"></div>');
    const input=$('input',d);input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('[data-tool=search]',d).click()}};input.focus();
  };
  actions.search=async()=>{
    const d=dialog, token=++seq, raw=$('input',d).value.trim(), q=standard(raw),key=$('[data-tool=versions]',d).dataset.v,status=$('#found',d),out=$('#results',d);
    out.innerHTML='';if(!q){status.textContent='請先輸入關鍵字或出處。';return}
    const match=q.match(/^(.+?)(\d+)(?::(\d+))?$/),idx=match?names.findIndex(a=>a.includes(match[1])):-1;
    let hits=[],missed=0;
    const draw=()=>{out.innerHTML=hits.slice(0,80).map(([c,n,v,s])=>'<a class="b-hit" href="'+bookLink(c,n,v)+'"><strong>'+shortRef(books,c,n,v)+'</strong> '+esc(s)+'</a>').join('')+(hits.length>80?button('more','顯示更多'):'')};
    actions.more=()=>{hits=hits.slice(80);draw();d.scrollTop=0};
    out.onclick=e=>{const a=e.target.closest('a');if(a){e.preventDefault();d.close();ctx.openResult(key,a.hash.slice(1))}};
    if(idx>=0){
      const c=codes[idx],n=+match[2],v=match[3];if(n<1||n>books[c][1]){status.textContent='請核對章數。';return}
      const rows=await load(key,c,n);if(token!==seq)return;
      hits=rows.filter(([num])=>!v||+num===+v).map(([num,s])=>[c,n,num,s]);
    }else{
      for(let i=0;i<codes.length;i+=4){
        if(token!==seq||!alive)return;
        status.textContent='正在搜尋 '+i+' / 66 卷…';
        const part=await Promise.all(codes.slice(i,i+4).map(async c=>{
          try{const data=await ctx.corpus(key,c);return Object.entries(data).flatMap(([n,rows])=>rows.filter(([,s])=>standard(s).includes(q)).map(([v,s])=>[c,n,v,s]))}catch{missed++;return []}
        }));
        if(token!==seq||!alive)return;hits.push(...part.flat());if(hits.length&&hits.length<300)draw();
      }
    }
    status.textContent='找到 '+hits.length+' 節'+(missed?' · '+missed+' 卷未能載入，請重試':'')+'。按經節會以該譯本開啟。';
    draw();
  };
  if(lines.length){
    const tools=document.createElement('div');tools.className='b-tools';
    tools.innerHTML=(page==='bible'?button('pick','選書卷 · 章 · 節')+button('find','搜尋'):'')+button('range','多節選取')+button('quiet','專注閱讀')+button('listen','朗讀')+'<span id="speech-status" role="status"></span>';
    const field=$('.sequence-fields',main);
    if(field){field.before(tools);const details=document.createElement('details');details.innerHTML='<summary>快速跳至經節</summary>';field.before(details);details.append(field)}else $('.reader-tools',main).before(tools);
    const quiet=()=>{if(picking)actions.rangeOff();const near=lines.find(l=>l.getBoundingClientRect().bottom>100);const top=near?.getBoundingClientRect().top;const state=document.body.classList.toggle('quiet-read');$('[data-tool=quiet]',tools).textContent=state?'退出專注':'專注閱讀';if(near&&top<220)window.scrollBy(0,near.getBoundingClientRect().top-top);else if(state)window.scrollTo(0,0)};
    actions.quiet=quiet;
    on(document,'keydown',e=>{if(e.key==='Escape'&&!dialog&&document.body.classList.contains('quiet-read'))quiet()});
    const speakBtn=$('[data-tool=listen]',tools),status=$('#speech-status',tools);
    audioStop=()=>{audioGeneration++;if(speaking)window.speechSynthesis?.cancel();speaking=false;speakBtn.textContent='朗讀';lines.forEach(l=>l.classList.remove('now-reading'));status.textContent=''};
    actions.listen=()=>{
      if(speaking){audioStop();return}
      if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){status.textContent='瀏覽器未支援朗讀。';return}
      const synth=window.speechSynthesis, generation=++audioGeneration;
      const pref=lang==='en'?['en-us','en-gb','en']:['zh-hk','yue','zh-tw','zh'];
      const voice=pref.map(l=>synth.getVoices().find(v=>v.lang.toLowerCase().replace('_','-').startsWith(l))).find(Boolean);
      speaking=true;speakBtn.textContent='停止朗讀';
      const next=i=>{
        if(!alive||generation!==audioGeneration)return;
        if(i>=lines.length){audioStop();return}
        const line=lines[i],s=verseText(line);if(!s||s==='—'){next(i+1);return}
        const utter=new SpeechSynthesisUtterance(s);utter.lang=voice?.lang||(lang==='en'?'en-US':'zh-HK');if(voice)utter.voice=voice;utter.rate=.9;
        utter.onstart=()=>{if(generation!==audioGeneration)return;line.classList.add('now-reading');status.textContent='第 '+line.dataset.verse+' 節';line.scrollIntoView({block:'center'})};
        utter.onend=()=>{line.classList.remove('now-reading');next(i+1)};
        utter.onerror=()=>{if(generation===audioGeneration){audioStop();status.textContent='請檢查裝置語音及瀏覽器支援。'}};synth.speak(utter);
      };next(Math.max(0,lines.findIndex(l=>l.getBoundingClientRect().bottom>90)));
    };
    const stopBtn=document.createElement('button');stopBtn.className='chip stop-audio';stopBtn.type='button';stopBtn.textContent='■ 停止朗讀';stopBtn.hidden=true;main.append(stopBtn);stopBtn.onclick=()=>audioStop();
    const stopBase=audioStop;audioStop=()=>{stopBase();stopBtn.hidden=true};const play=actions.listen;actions.listen=()=>{play();stopBtn.hidden=!speaking};
    const anchor=location.hash.split('/')[3];if(page==='bible'&&anchor){const target=lines.find(l=>encodeURIComponent(l.dataset.verse)===anchor.split('-')[0]);if(target)requestAnimationFrame(()=>{if(alive){target.scrollIntoView({block:'center'});target.focus({preventScroll:true})}})}

    // A range has its own journal key, so saving it never replaces a single verse's note.
    wrap.classList.add('interactive');
    tools.insertAdjacentHTML('afterend','<details class="gesture-help"><summary>閱讀手勢及操作</summary><p>左右滑動翻章，雙按經文旁的空白位置可進出專注模式。輕按經節製作金句卡，登入後長按可快速劃線。多節選取時依次點選開首及結尾兩節。</p></details>');
    const bar=document.createElement('div');bar.className='range-toolbar';bar.hidden=true;
    bar.innerHTML='<strong aria-live="polite"></strong>'+button('rangeDone','使用選段')+button('rangeOff','取消');wrap.before(bar);
    const multi=$('[data-tool=range]',tools);
    let picking=false,first=null,last=null,contact=null,hold=0,blockedUntil=0,blank=null;
    const block=()=>{blockedUntil=Date.now()+620};
    const portion=()=>first===null?[]:lines.slice(Math.min(first,last),Math.max(first,last)+1);
    const redraw=()=>{
      bar.hidden=!picking;multi.setAttribute('aria-pressed',String(picking));
      const part=portion();lines.forEach(l=>l.classList.toggle('range-mark',part.includes(l)));
      $('strong',bar).textContent=!part.length?'點選開始的一節':part.length===1?'第 '+part[0].dataset.verse+' 節 · 再選末節':'第 '+part[0].dataset.verse+'–'+part.at(-1).dataset.verse+' 節';
      $('[data-tool=rangeDone]',bar).disabled=!part.length;
    };
    actions.rangeOff=()=>{picking=false;first=last=null;redraw()};
    actions.range=()=>{if(picking)return actions.rangeOff();picking=true;redraw()};
    const pick=line=>{const i=lines.indexOf(line);if(i<0)return;if(first===null)first=i;last=i;redraw()};
    const rangeOf=id=>{
      const prefix='verse_'+book+' '+chapter+':';if(!id.startsWith(prefix))return [];
      const [a,b]=id.slice(prefix.length).split('-').map(Number);
      return lines.filter(l=>+l.dataset.verse>=a&&+l.dataset.verse<=(b||a));
    };
    const paintMarks=entries=>{
      lines.forEach(l=>l.dataset.color='');
      for(const [id,entry] of entries)for(const l of rangeOf(id))l.dataset.color=String(entry.color??0);
      for(const l of lines){const e=entries.get('verse_'+book+' '+chapter+':'+l.dataset.verse);if(e)l.dataset.color=String(e.color??0)}
    };
    const activate=async(part,fast=false)=>{
      audioStop();if(!part.length)return;
      const line=part[0],v=line.dataset.verse+(part.length>1?'-'+part.at(-1).dataset.verse:'');
      const texts=part.map(verseText),s=texts.join(' '),key=versions[lang],id='verse_'+book+' '+chapter+':'+v;
      if(texts.some(t=>!t||t==='—')){notify('所選譯本缺少這一節，請更換譯本或選段。',true);return}
      if(s.length>=3000){notify('選段太長，請縮短至 3,000 字以內。',true);return}
      const name=shortRef(books,book,chapter,v),entries=await journal;if(!alive)return;
      const existing=entries?.get(id);selected={name,s,key,book,n:chapter,v,id,line,entries,part};
      if(picking)actions.rangeOff();
      if(fast&&entries){
        show(name,'<p>快速劃線 · 保留原有筆記</p><div class="verse-palette">'+colours.map((label,i)=>button('quickInk',label.split(' ')[0],i)).join('')+'</div><small>選擇顏色即儲存至私人手帳。</small>');return;
      }
      show(name,'<blockquote>'+esc(s)+'</blockquote><small>'+editionNames[key]+'</small><div class="row">'+(s.length<=480?button('art','製作金句卡'):'<small>請選取不超過 480 字製作金句卡。</small>')+button('copy','複製經文')+(part.length===1?button('extend','選取多節'):'')+'</div>'+(entries?'<label>劃線顏色<select id="ink">'+options(colours)+'</select></label><label>私人筆記<textarea rows="4" id="personal-note" maxlength="1500">'+esc(existing?.note)+'</textarea></label>'+button('save','收藏及儲存')+(existing?button('unmark','移除收藏及筆記'):''):(uid?'<p>手帳未能連線，請重新載入。</p>':'<p><a href="#home">登入</a>後可劃線、收藏及寫私人筆記。</p>')));
      if(entries)$('#ink',dialog).value=String(existing?.color||0);
    };
    actions.extend=()=>{const note=$('#personal-note',dialog);if(note&&note.value!==note.defaultValue)throw Error('請先儲存筆記，再選取其他經節。');dialog.close();if(document.body.classList.contains('quiet-read'))quiet();picking=true;pick(selected.line)};
    actions.rangeDone=()=>activate(portion());
    for(const line of lines){line.tabIndex=0;line.setAttribute('role','button')}
    journal.then(map=>{if(alive&&map)paintMarks(map)});
    const cancel=()=>{clearTimeout(hold);contact=null};
    listeners.signal.addEventListener('abort',cancel);
    const paper=wrap.closest('.paper')||wrap;
    const flip=right=>{
      if(picking||dialog)return;
      const target=page==='read'?$('.reading-actions [data-action=chapter]:'+(right?'first':'last')+'-child',main):all('.reader-head a[href^="#bible/"]',main).find(a=>a.textContent.includes(right?'上一章':'下一章'));
      if(!target||target.disabled){notify(right?'已到最前一章。':'下一章尚未開放或已讀到最後一章。');return}
      const thought=$('#thought',main);if(thought?.value.trim()&&!confirm('離開前請確定私人反思已儲存。繼續翻章？'))return;
      target.click();
    };
    on(paper,'pointerdown',e=>{
      cancel();if(!e.isPrimary||e.button!==0||e.target.closest('a,button,input,textarea,select,summary,dialog,.reader-tools,.range-toolbar'))return;
      const line=e.target.closest('[data-verse]');if(!line&&e.target!==wrap&&e.target!==paper)return;
      contact={x:e.clientX,y:e.clientY,at:Date.now(),id:e.pointerId,line};
      if(line&&!picking)hold=setTimeout(()=>{if(!contact)return;cancel();block();void activate([line],true).catch(report)},520);
    });
    on(paper,'pointermove',e=>{if(!contact)return;const x=Math.abs(e.clientX-contact.x),y=Math.abs(e.clientY-contact.y);if(x+y>12)clearTimeout(hold);if(y>20&&y>x)cancel()});
    on(paper,'pointercancel',cancel);on(paper,'contextmenu',e=>{if(e.target.closest('[data-verse]'))e.preventDefault()});
    on(document,'pointerup',e=>{
      if(!contact||e.pointerId!==contact.id)return;
      const start=contact;cancel();const x=e.clientX-start.x,y=e.clientY-start.y,now=Date.now();
      if(Math.abs(x)>68&&Math.abs(x)>2*Math.abs(y)&&now-start.at<800){block();flip(x>0);return}
      if(!start.line&&!picking&&Math.abs(x)+Math.abs(y)<14){
        if(blank&&now-blank.at<340&&Math.hypot(start.x-blank.x,start.y-blank.y)<35){blank=null;quiet()}else blank=start;
      }else blank=null;
    });
    for(const event of ['click','keydown'])on(wrap,event,e=>{
      const line=e.target.closest('[data-verse]');if(!line||(event==='keydown'&&!['Enter',' '].includes(e.key)))return;
      e.preventDefault();e.stopImmediatePropagation();if(event==='click'&&e.detail&&Date.now()<blockedUntil)return;
      if(picking)pick(line);else void activate([line]).catch(report);
    },true);
    actions.copy=async()=>{await navigator.clipboard.writeText(selected.name+' · '+editionNames[selected.key]+' '+selected.s);if(dialog)$('.studio-msg',dialog).textContent='已複製經文。'};
    const saveMark=async(color,note)=>{
      const {id,s,entries}=selected,d=dialog;const data={ref:id.slice(6),text:s,note,color};
      await store.save(id,data);if(!alive)return;entries.set(id,data);paintMarks(entries);d.close();notify('已儲存至我的旅程。');
    };
    actions.quickInk=i=>saveMark(+i,selected.entries.get(selected.id)?.note||'');
    actions.save=()=>saveMark(+$('#ink',dialog).value,$('#personal-note',dialog).value.trim());
    actions.unmark=async()=>{
      if(!confirm('確定移除這段經文的收藏、劃線及私人筆記？'))return;
      const {id,entries}=selected,d=dialog;await store.drop(id);entries.delete(id);paintMarks(entries);d.close();
    };
    actions.art=async()=>{
      const d=dialog;
      if($('.artbox',d)){$('.artbox',d).scrollIntoView({block:'start'});return}
      const box=document.createElement('section');box.className='artbox';
      box.innerHTML='<h3>金句卡</h3><label>圖案<select id="artStyle">'+options(styles)+'</select></label><label>尺寸<select id="artSize">'+options(sizes)+'</select></label><canvas aria-label="金句卡預覽"></canvas><div class="row">'+button('png','下載 PNG')+button('send','系統分享')+(uid?button('draft','分享牆草稿'):'')+'</div><small>圖片只包括經文、出處和譯本。私人筆記不會分享。</small>';
      $('.studio-body',d).prepend(box);d.scrollTop=0;
      const current=()=>[+$('#artStyle',box).value,+$('#artSize',box).value];
      const redraw=()=>{const canvas=document.createElement('canvas');canvas.setAttribute('aria-label','金句卡預覽');$('canvas',box).replaceWith(canvas);void drawCard(canvas,selected,...current()).catch(report)};
      box.onchange=redraw;redraw();
      const getCanvas=()=>{const canvas=$('canvas',box);if(!canvas.dataset.ready)throw Error('圖片準備中，請稍候。');return canvas};
      actions.png=()=>{const a=document.createElement('a');a.download='Eagles-'+selected.book+'-'+selected.n+'-'+selected.v+'.png';a.href=getCanvas().toDataURL();a.click()};
      actions.send=async()=>{
        if(!navigator.share)throw Error('這部裝置未能直接分享，請下載 PNG。');
        const blob=await new Promise(r=>getCanvas().toBlob(r));const files=[new File([blob],'Eagles.png',{type:'image/png'})];
        if(!navigator.canShare?.({files}))throw Error('請先下載 PNG，再分享至其他應用程式。');
        try{await navigator.share({files})}catch(e){if(e.name!=='AbortError')throw e}
      };
      actions.draft=async()=>{
        const {key,name,s,book,n,v}=selected;
        const text='〔Eagles 金句卡 '+[book,n,v,key,...current()].join('/')+'〕'+String.fromCharCode(10)+name+' · '+editionNames[key]+String.fromCharCode(10)+s;
        if(text.length>1800)throw Error('這節經文太長，請使用圖片下載。');
        const note=$('#personal-note',d);
        if(note&&note.value!==note.defaultValue)throw Error('請先儲存剛才修改的私人筆記，再製作分享草稿。');
        await postDraft(text);d.close();
      };
    };
  }
  if(page==='account'&&uid){
    // Legacy collection labels colours as verse categories. Distinguish private prayer status.
    const clarify=()=>{
      for(const label of all('.private .notebook article small',main)){
        if(label.textContent.startsWith('私人禱告 · ')){
          const next=label.textContent.replace(' · 成長 ',' · 已蒙應允 ').replace(' · 應許 ',' · 禱告中 ');
          if(next!==label.textContent)label.textContent=next;
        }
      }
    };
    const journalObserver=new MutationObserver(clarify);journalObserver.observe(main,{childList:true,subtree:true});
    listeners.signal.addEventListener('abort',()=>journalObserver.disconnect());clarify();
    const area=document.createElement('section');area.className='panel studio-hub';
    main.querySelector('.studio-hub').after(area);
    const paint=async()=>{
      const entries=await journal;if(!alive)return;
      if(!entries){area.textContent='私人手帳未能載入。';return}
      const list=[...entries.values()].sort((a,b)=>b.at-a.at),prayers=list.filter(x=>x.ref==='私人禱告');
      const marked=list.filter(x=>x.id.startsWith('verse_'));
      area.innerHTML='<p class="eyebrow">PRIVATE JOURNAL</p><h2>私人禱告</h2><label>只有自己看得到<textarea maxlength="1500" rows="3" id="prayer-note" placeholder="寫下今天想交託的事…"></textarea></label>'+button('pray','儲存禱告')+
      '<details><summary>禱告紀錄 · '+prayers.length+' 項，'+prayers.filter(x=>x.color===1).length+' 項蒙應允</summary>'+prayers.map(x=>'<article><small>'+esc(day(x.at))+' · '+(x.color===1?'已蒙應允':'禱告中')+'</small><p>'+esc(x.note)+'</p>'+button('answer',x.color===1?'改回禱告中':'標記蒙應允',x.id)+'</article>').join('')+'</details>'+
      '<details><summary>重讀收藏 · '+marked.length+' 節</summary>'+marked.map(x=>{const m=x.ref.match(/^(\w{3}) (\d+):([\d-]+)$/);return m&&codes.includes(m[1])?'<a class="b-hit" href="'+bookLink(m[1],m[2],m[3])+'">'+shortRef(books,m[1],m[2],m[3])+' · '+esc(colours[x.color])+'</a>':''}).join('')+'</details>';
      actions.pray=async()=>{const note=$('#prayer-note',area).value.trim();if(!note)throw Error('請先寫下禱告。');await store.save(crypto.randomUUID(),{ref:'私人禱告',note,color:0});if(alive)ctx.refresh()};
      actions.answer=async id=>{const item=entries.get(id);if(item?.ref!=='私人禱告')return;if($('#prayer-note',area).value.trim())throw Error('請先儲存正在撰寫的禱告。');await store.save(id,{ref:item.ref,note:item.note,color:item.color===1?0:1});if(alive)ctx.refresh()};
    };paint().catch(report);
  }
  // Render only canonical chapter text from a validated card reference, never arbitrary HTML.
  for(const p of all('.post-body',main)){
    const m=p.textContent.match(/^〔Eagles 金句卡 (\w{3})\/(\d{1,3})\/(\d{1,3}(?:-\d{1,3})?)\/([\w-]+)\/([0-4])\/([0-2])〕\n/);if(!m)continue;
    const [,code,n,v,key,theme,size]=m;
    if(!codes.includes(code)||!Object.hasOwn(editionNames,key)||+n<1||+n>books[code][1])continue;
    const display=async()=>{const [lo,hi]=v.split('-').map(Number);if(lo<1||(hi&&hi<lo))return;const rows=await load(key,code,n,lo,hi||lo);if(!alive)return;const s=rows.map(([,text])=>text.trim()).join(' ');if(s.length>480)return;const name=shortRef(books,code,n,v);
      if(!p.textContent.includes(name+' · '+editionNames[key]+'\n'+s))return;
      const a=document.createElement('a');a.href=bookLink(code,n,v);a.className='card-link';a.setAttribute('aria-label','閱讀'+name);
      const canvas=document.createElement('canvas');a.append(canvas);await drawCard(canvas,{s,name,key},+theme,+size);if(alive){p.before(a);p.textContent=p.textContent.slice(m[0].length)}};
    const loader=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){loader.disconnect();display().catch(()=>{})}});loader.observe(p);listeners.signal.addEventListener('abort',()=>loader.disconnect());
  }
}

async function drawCard(canvas,{s,name,key},theme,size){
  const W=canvas.width=1080,H=canvas.height=[1920,1080,2340][size],g=canvas.getContext('2d');
  const [sky,ground,ink,accent]=[
    ['#fff8e1','#f6dba5','#173348','#955a25'],['#f3b7a1','#ffe8c0','#38253b','#743e42'],
    ['#071932','#344778','#fff9e1','#ffdf96'],['#d8e8dc','#fcf0bf','#143d39','#286354'],['#f2dfb8','#e2c79a','#462d22','#7b472e']
  ][theme];
  const grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,sky);grad.addColorStop(1,ground);g.fillStyle=grad;g.fillRect(0,0,W,H);
  const disk=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=c;g.fill()};
  const path=(pts,c)=>{g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.closePath();g.fillStyle=c;g.fill()};
  let seed=3721;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  if(theme===2){for(let i=0;i<220;i++)disk(rand()*W,rand()*H,rand()*2.3,'#ffedba88');g.fillStyle=accent;g.fillRect(531,100,18,124);g.fillRect(492,138,96,16)}
  if(theme===4){g.fillStyle='#8d67561c';for(let y=80;y<H;y+=54)g.fillRect(0,y,W,2);g.fillStyle='#ad50364f';g.fillRect(75,0,3,H);for(let i=0;i<8700;i++)disk(rand()*W,rand()*H,rand()*1.6,'#73543224')}
  if([1,2,3].includes(theme)){
    if(theme!==2)disk(720,H-152,104,'#fff7c4');
    const shades=[[],['#c97a68','#944f54','#512f45'],['#303b66','#1c2b4d','#091935'],['#82a48c','#477669','#17453e']][theme];
    shades.forEach((colour,k)=>{const y=H-190+k*54;const points=[[0,H]];for(let x=0;x<=1140;x+=60)points.push([x,y+32*Math.sin(x/133+k*2)+rand()*24]);path([...points,[W,H]],colour);
      if(theme===3)for(let j=0;j<50;j++){const x=rand()*W,h=25+rand()*95;path([[x-26,y+65],[x,y-h],[x+26,y+65]],colour)}
    });
  }
  if(theme===0){const img=new Image();img.src='./assets/growth-5.png';try{await img.decode();g.drawImage(img,335,H-292,410,272)}catch{disk(540,H-142,52,accent)}}
  g.strokeStyle=ink+'66';g.lineWidth=2;g.strokeRect(38,38,W-76,H-76);g.textAlign='center';g.fillStyle=accent;
  g.font='bold 25px Georgia';g.fillText('E A G L E S    /    D A I L Y   W O R D',540,theme===2?285:132);
  const top=theme===2?335:187,bottom=H-(theme===0?340:theme===4?180:300),space=bottom-top;
  let font=H===1080?60:76,rows;
  const words=s.match(/[a-zA-Z0-9’'-]+\s*|[^\s]\s*/gu)||[];
  do{
    g.font='600 '+font+'px Georgia,"Songti TC",serif';rows=[];let row='';
    for(const word of words){if(row&&g.measureText(row+word).width>845&&!/^[，。！？；、」』,.:!?]/.test(word)){rows.push(row.trim());row=''}row+=word}
    if(row)rows.push(row.trim());if(rows.length*font*1.48<space||font<=14)break;font-=2;
  }while(true);
  const lead=Math.min(font*1.48,space/rows.length);g.fillStyle=ink;
  rows.forEach((r,i)=>g.fillText(r,540,top+(space-(rows.length-1)*lead)/2+i*lead+font*.3,886));
  g.font='bold 33px system-ui';g.fillStyle=accent;g.fillText(name+'   ·   '+editionNames[key],540,bottom+42,906);
  if(key==='cmncbt'){g.font='21px system-ui';g.fillText('© 1979, 2005, 2007, 2012, 2023 Biblica, Inc. · CC BY-SA 4.0 · ebible.org/cmncbt',540,bottom+77,888)}
  canvas.dataset.ready='1';
}
