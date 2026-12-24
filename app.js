'use strict';
const M=window.MISSIONS;
const KEY='krasnodar-reading-arena-v1';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',book:'<path d="M12 5v15M3 4c4-1 6-1 9 1 3-2 5-2 9-1v15c-3-1-6-1-9 1-3-2-6-2-9-1z"/>',ball:'<circle cx="12" cy="12" r="9"/><path d="m12 7 5 3-2 5H9l-2-5zm0 0V3m5 7 4-1m-6 6 2 5m-8-5-2 5m0-10L3 9"/>',trophy:'<path d="M7 3h10v7a5 5 0 0 1-10 0zM9 21h6m-3-6v6M7 5H3v3a4 4 0 0 0 4 4m10-7h4v3a4 4 0 0 1-4 4"/>',sound:'<path d="M10 5 5 9H2v6h3l5 4zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',mute:'<path d="M10 5 5 9H2v6h3l5 4zM16 9l6 6m0-6-6 6"/>',check:'<path d="m5 12 4 4L19 6"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',play:'<path d="m8 4 12 8-12 8z"/>',flag:'<path d="M5 22V3m0 1c5-5 9 5 14 0v10c-5 5-9-5-14 0"/>',spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',back:'<path d="m14 7-5 5 5 5"/>',print:'<path d="M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11h1"/>',reset:'<path d="M3 9a9 9 0 1 1 0 7M3 3v6h6"/>',pen:'<path d="m15 3 6 6-12 12H3v-6zM12 6l6 6"/>'};
const icon=(name,cls='')=>`<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${paths[name]||paths.ball}</svg>`;
let state;try{state=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{state={}}
if(!state||typeof state!=='object'||Array.isArray(state))state={};
state={name:'',effects:true,slow:true,missions:{},wins:{},warmup:{},...state};
if(!state.missions||typeof state.missions!=='object')state.missions={};if(!state.wins||typeof state.wins!=='object')state.wins={};if(!state.warmup||typeof state.warmup!=='object')state.warmup={};
let storageFailed=false,quiz=null,blendPick=[],blendFeedback='',drawColor='#006341',activeExample='s',toastTimer;
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{if(!storageFailed){storageFailed=true;toast('Браузер не разрешил сохранить прогресс. Оставь эту вкладку открытой.')}}}
function prog(id){return state.missions[id]??(state.missions[id]={vocab:{},read:{},rounds:{},blend:false,answer:null,understood:false,drawing:'',notebook:false,complete:false})}
function completed(){return M.filter(m=>prog(m.id).complete).length}
function goalNoun(n){return n%100>=11&&n%100<=14?'голов':n%10===1?'гол':n%10>=2&&n%10<=4?'гола':'голов'}
function goals(){return Object.keys(state.wins).length}
function wordsRead(){return M.reduce((s,m)=>s+Object.values(prog(m.id).read).filter(Boolean).length,0)}
function nextMission(){return M.find(m=>!prog(m.id).complete)||M[0]}
function toast(msg){const el=$('#toast');el.textContent=msg;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,3300)}
function announce(msg){$('#announcer').textContent=msg}
function route(){const p=location.hash.slice(1).split('/');if(p[0]==='mission'){const m=M.find(m=>m.id===Number(p[1]));if(m)return {page:'mission',m,tab:['read','quiz'].includes(p[2])?p[2]:'lab'}}return {page:['warmup','football','passport','quiz','song'].includes(p[0])?p[0]:'home'}}
function go(h){if(location.hash==='#'+h){render();window.scrollTo(0,0)}else location.hash=h}
const symbols=['🔑','🎒','✏️','☀️','🛏️','🎲','🦆','⛵','⚽','🎂','🌳','🌙','🏙️','🏡'];
const letters='s a t p i n m d o g c k e u r h b f l j v w x y z'.split(' ');
const examples={s:['sun','/s/','солнце'],a:['at','/æ/','у, в'],t:['ten','/t/','десять'],p:['pen','/p/','ручка'],i:['in','/ɪ/','в'],n:['not','/n/','не'],m:['map','/m/','карта'],d:['dog','/d/','собака'],o:['on','/ɒ/','на'],g:['get','/ɡ/','получать'],c:['cat','/k/','кот'],k:['kit','/k/','форма'],e:['end','/e/','конец'],u:['us','/ʌ/','нас'],r:['run','/r/','бегать'],h:['hat','/h/','шляпа'],b:['bag','/b/','сумка'],f:['fan','/f/','болельщик'],l:['leg','/l/','нога'],j:['jam','/dʒ/','джем'],v:['van','/v/','фургон'],w:['wet','/w/','мокрый'],x:['box','/ks/','коробка'],y:['yes','/j/','да'],z:['zoo','/z/','зоопарк']};
function stadium(){return `<svg class="stadium" viewBox="0 0 420 320" role="img" aria-label="Футбольная арена с зелёным полем и эмблемой Краснодара"><defs><linearGradient id="stands" x2="0" y2="1"><stop stop-color="#b4d3a5"/><stop offset="1" stop-color="#386951"/></linearGradient><pattern id="seats" width="9" height="8" patternUnits="userSpaceOnUse"><rect width="5" height="3" rx="1" fill="#b1cb99" opacity=".65"/></pattern></defs><ellipse cx="217" cy="279" rx="165" ry="17" fill="#001a10" opacity=".3"/><path d="M37 111Q210 6 385 111L385 228Q214 324 37 228Z" fill="#173d2c"/><ellipse cx="211" cy="156" rx="175" ry="106" fill="url(#stands)" stroke="#a7c791" stroke-width="5"/><ellipse cx="211" cy="151" rx="154" ry="88" fill="url(#seats)" stroke="#244b36" stroke-width="4"/><ellipse cx="211" cy="158" rx="133" ry="71" fill="#152f23" stroke="#72926a" stroke-width="5"/><path d="m96 154 150-58 88 81-157 63Z" fill="#207c47" stroke="#bad4a3" stroke-width="2"/><path d="m115 146 88 82m-57-94 88 83m-57-96 88 84m-57-96 88 83" stroke="#46984e" stroke-width="18" opacity=".4"/><path d="m105 154 139-53 81 75-146 57Zm70-27 77 79m-51-61c-16 5-17 17-3 25s36 3 35-8-15-21-32-17ZM109 154l21 19 35-13-21-19m141 49-21-20 32-13 21 19" fill="none" stroke="#e3eecb" stroke-width="1.5"/><path d="M92 147v-16l26-11v18m196 52v-16l25-10v16" fill="none" stroke="#dce8d0" stroke-width="2"/><image href="assets/crest.svg" x="174" y="137" width="75" height="72" opacity=".94"/><path d="M51 123v77m322-78v77" stroke="#d7e5c4" stroke-width="3"/><circle cx="51" cy="121" r="4" fill="#e7f9c5"/><circle cx="373" cy="121" r="4" fill="#e7f9c5"/></svg>`}
function shell(content,r){const count=completed(),p=Math.round(count/14*100);let navPage=r.page==='mission'?'home':r.page==='quiz'?'football':r.page;
return `<div class="layout"><aside class="sidebar" id="sidebar"><a class="brand" href="#home"><img src="assets/crest.svg" alt="Эмблема ФК Краснодар"><div><strong>READING ARENA</strong><small>ФК «Краснодар»</small></div></a><div class="nav-label">МОЙ КЛУБ</div><nav aria-label="Основное меню">${[['home','home','Мой сезон'],['warmup','spark','Разминка'],['football','ball','Футбольный клуб'],['song','play','Английский по песне'],['passport','trophy','Мой паспорт']].map(([key,ic,label])=>`<button class="nav-btn ${navPage===key?'active':''}" data-action="nav" data-to="${key}" ${navPage===key?'aria-current="page"':''}>${icon(ic)}${label}</button>`).join('')}</nav><div class="side-season"><div class="season-top"><span>Твой сезон</span><strong>${count} / 14</strong></div><progress max="14" value="${count}" aria-label="Завершено миссий"></progress><small>${count===14?'Все миссии пройдены. Чемпион!':'Каждая миссия приближает к победе.'}</small><a class="side-book" href="assets/Reading_Adventure_Krasnodar.pdf" target="_blank" rel="noopener">${icon('book')}<span>Книга для печати ${icon('download')}</span></a></div><div class="sidebar-bottom">Spotlight 2–3 · Reading Club</div></aside><div class="mobile-overlay" data-action="close-menu"></div><div class="workspace"><header class="topbar"><div class="breadcrumbs"><button class="mobile-menu" data-action="menu" aria-label="Открыть меню" aria-expanded="false" aria-controls="sidebar">${icon('menu')}</button><span>Reading Arena</span><span>${({home:'Мой сезон',warmup:'Разминка',mission:`Миссия ${r.m?.id||''}`,football:'Футбольный клуб',song:'Английский по песне',quiz:'Серия пенальти',passport:'Мой паспорт'})[r.page]}</span></div><div class="top-actions"><button class="sound-toggle" data-action="effects" aria-pressed="${state.effects}" aria-label="${state.effects?'Выключить':'Включить'} звуковые эффекты">${icon(state.effects?'sound':'mute')}<span>Эффекты ${state.effects?'вкл.':'выкл.'}</span></button><div class="player-avatar" title="${esc(state.name||'Игрок')}">${esc((state.name||'И')[0].toUpperCase())}</div></div></header><main class="main" id="main" tabindex="-1">${content}<footer class="site-footer"><span>READING ARENA · ФК «Краснодар» · Учебная фан-версия</span><a href="assets/Reading_Adventure_Krasnodar.pdf" target="_blank" rel="noopener">Открыть PDF-книгу</a></footer></main></div></div>`}
function home(){const n=nextMission(),count=completed();return `<section class="hero"><div class="hero-copy"><span class="eyebrow">ТВОЙ СЕЗОН ЧТЕНИЯ · SPOTLIGHT 2–3</span><h1>Твоя игра.<br>Твоя <span>победа.</span></h1><p>Выходи на поле английского! Тренируй звуки, читай слова и забивай свои первые голы.</p><button class="btn light" data-action="nav" data-to="mission/${n.id}/lab">${icon('play')}${count||hasStarted()?'Продолжить сезон':'Начать первую миссию'}</button></div><div class="hero-art">${stadium()}<span class="match-tag">KRASNODAR · READING CLUB</span></div></section><section class="football-banner" style="margin:18px 0"><span class="banner-ball" aria-hidden="true">🎵</span><div><h3>DAI DAI · Английский по песне</h3><p>Три режима: припев, вся песня и подробный разбор. Для начинающих.</p></div><button class="btn" data-action="nav" data-to="song">Открыть урок</button></section><section class="stats" aria-label="Мой прогресс"><div class="stat"><span class="stat-icon">${icon('flag')}</span><div><strong>${count}<span class="muted" style="font-size:17px"> / 14</span></strong><small>миссий завершено</small></div><div class="stat-progress" style="--p:${Math.round(count/14*100)}"><span>${Math.round(count/14*100)}%</span></div></div><div class="stat"><span class="stat-icon">${icon('ball')}</span><div><strong>${goals()}</strong><small>голов забито</small></div></div><div class="stat"><span class="stat-icon">${icon('book')}</span><div><strong>${wordsRead()}</strong><small>слов прочитано</small></div></div></section><div class="section-top"><div><h2>Твой маршрут к победе</h2><p>14 миссий. Одна большая читательская победа.</p></div><button class="text-btn" data-action="nav" data-to="warmup">${icon('spark')}Разминка</button></div><div class="mission-grid">${M.map((m,i)=>{let p=prog(m.id),started=Object.values(p.vocab).some(Boolean)||Object.values(p.read).some(Boolean)||p.blend;return `<article class="mission-card"><div class="mission-cover"><span class="mission-no">${String(m.id).padStart(2,'0')}</span><span class="mission-symbol" aria-hidden="true">${symbols[i]}</span></div><div class="mission-info"><div class="mission-meta"><span>МИССИЯ ${String(m.id).padStart(2,'0')}</span><span class="pill ${started&&!p.complete?'started':''}">${p.complete?'Пройдено':started?'В игре':'Готов к старту'}</span></div><h3>${m.title}</h3><p>${esc(m.sounds)}</p><div class="mission-bottom"><span>${m.vocab.length} слов · 3 этапа</span><span>стр. ${m.pages.join('–')}</span></div><button class="btn ${p.complete?'outline':''}" data-action="nav" data-to="mission/${m.id}/lab">${p.complete?icon('check')+'Повторить':started?'Продолжить':'На поле'}</button><button class="btn outline" style="width:100%;margin-top:8px" data-action="nav" data-to="mission/${m.id}/quiz">⚽ Футбольный матч · ${missionWords(m).length} слов</button></div></article>`}).join('')}</div><section class="football-banner"><span class="banner-ball" aria-hidden="true">⚽</span><div><h3>Перерыв на футбол?</h3><p>Выучи слова болельщика и сыграй серию пенальти.</p></div><button class="btn" data-action="nav" data-to="football">В футбольный клуб</button></section>`}
function hasStarted(){return M.some(m=>prog(m.id).blend||Object.values(prog(m.id).vocab).some(Boolean))}
function step(n,title,sub,body){return `<section class="step-card"><div class="step-head">${n?`<span class="step-number">${n}</span>`:''}<div><h2>${title}</h2>${sub?`<p>${sub}</p>`:''}</div></div>${body}</section>`}
function speakBtn(value,label='Послушать',cls='icon-btn'){return `<button class="${cls}" data-action="speak" data-text="${esc(value)}" aria-label="${esc(label+': '+value)}">${icon('sound')}${cls==='btn small outline'?'Послушать':''}</button>`}
function wordCard(v,p,kind){const flag=!!p[kind][v.word];return `<article class="word-card ${flag?'checked':''}"><div class="word-top"><span class="word-label" lang="en">${esc(v.word)}</span>${kind==='vocab'&&v.image?`<img src="${v.image}" alt="" loading="lazy">`:''}</div>${kind==='vocab'?`<div class="translation">${esc(v.ru)}</div>`:'<div style="height:12px"></div>'}<div class="word-controls">${speakBtn(v.word,'Послушать слово')}<button class="read-check" data-action="mark" data-kind="${kind}" data-word="${esc(v.word)}" aria-pressed="${flag}">${flag?icon('check'):''}${flag?'Прочитано':'Прочитал(а)'}</button></div></article>`}
function trailHTML(words){return words.map((w,i)=>`${i?'<span class="join" aria-hidden="true">·</span>':''}<span lang="en">${esc(w)}</span>`).join('')}
function roundsHTML(key,p){return `<div class="rounds">${[1,2].map(n=>`<button class="round-btn" data-action="round" data-key="${key}-${n}" aria-pressed="${!!p.rounds[key+'-'+n]}">${p.rounds[key+'-'+n]?icon('check'):''}Прочитано ${n}-й раз</button>`).join('')}</div>`}
function blendHTML(m,p){const [left,right]=m.blend.split('→').map(x=>x.trim()),tokens=left.split('·').map(x=>x.trim());let bank=tokens.map((v,i)=>({v,i}));if(bank.length>1)bank=[...bank.slice(1),bank[0]];return `<div class="blend-bench" aria-label="Собери слово">${tokens.map((v,i)=>`<span class="letter-slot ${(p.blend||blendPick[i]!==undefined)?'filled':''}">${p.blend?esc(v):blendPick[i]!==undefined?esc(tokens[blendPick[i]]):'·'}</span>`).join('')}<span class="blend-result">= ${p.blend?esc(right):'?'}</span>${p.blend?speakBtn(right):''}</div><div class="letter-bank">${p.blend?`<button class="btn small outline" data-action="blend-reset">Собрать ещё раз</button>`:bank.map(t=>`<button class="letter-pick" data-action="blend" data-index="${t.i}" ${blendPick.includes(t.i)?'disabled':''} aria-label="Добавить ${esc(t.v)}">${esc(t.v)}</button>`).join('')+`<button class="text-btn" data-action="blend-clear">Сначала</button>`}</div>${blendFeedback?`<div class="feedback ${blendFeedback.startsWith('Попробуй')?'error':''}" role="status">${blendFeedback}</div>`:''}`}
function mission(r){const m=r.m,p=prog(m.id);return `<a class="back" href="#home">${icon('back')}Мой сезон</a><div class="page-heading mission-heading"><div><span class="eyebrow">МИССИЯ ${String(m.id).padStart(2,'0')} · СТРАНИЦЫ ${m.pages.join('–')}</span><h1>${m.title}</h1><p>${r.tab==='lab'?'Скажи звуки. Соедини. Прочитай.':r.tab==='read'?'Читай самостоятельно. Проверяй себя.':'Финальная серия пенальти: проверь все слова урока.'}</p></div><img src="assets/crest.svg" alt="ФК Краснодар"></div><div class="tabs" role="tablist" aria-label="Этапы миссии"><button class="tab ${r.tab==='lab'?'active':''}" role="tab" aria-selected="${r.tab==='lab'}" data-action="nav" data-to="mission/${m.id}/lab">1. Sound Lab ${p.blend?icon('check'):''}</button><button class="tab ${r.tab==='read'?'active':''}" role="tab" aria-selected="${r.tab==='read'}" data-action="nav" data-to="mission/${m.id}/read">2. Reading Mission ${!missing(m,p).length?icon('check'):''}</button><button class="tab ${r.tab==='quiz'?'active':''}" role="tab" aria-selected="${r.tab==='quiz'}" data-action="nav" data-to="mission/${m.id}/quiz">3. Футбольный матч ${p.penalty?icon('check'):''}</button></div><div role="tabpanel">${r.tab==='lab'?lab(m,p):r.tab==='read'?reading(m,p):quizView(m)}</div>`}
function lab(m,p){return step(null,'Звуковая разминка','Посмотри на буквы и произнеси звуки. Нажми на карточку, чтобы услышать слово с этим сочетанием.',`<div class="sound-row">${m.sounds.split(' · ').map(s=>{const match=s.match(/^(\S+)(.*)$/);return `<button class="sound-chip" data-action="sound-example" data-sound="${esc(match[1])}" data-phonetic="${esc(match[2].trim())}">${esc(match[1])}<small>${esc(match[2].trim())}</small></button>`}).join('')}</div><div id="sound-example" class="hint" aria-live="polite"></div>`)+step(1,'Соедини звуки.','Нажимай на буквы в нужном порядке, чтобы собрать слово.',blendHTML(m,p))+step(2,'Прочитай слова и поставь галочку.','Сначала прочитай вслух. Динамик поможет проверить произношение.',`<div class="word-grid">${m.vocab.map(v=>wordCard(v,p,'vocab')).join('')}</div>`)+step(3,'Прочитай дорожку два раза.','Отмечай каждый круг после самостоятельного чтения.',`<div class="trail-wrap"><div class="trail">${trailHTML(m.trail)}</div>${speakBtn(m.trail.join(', '),'Послушать дорожку')}</div>${roundsHTML('lab',p)}`)+`<div class="bonus-card"><span style="font-size:34px" aria-hidden="true">⚽</span><div><span class="eyebrow">СЛОВО БОЛЕЛЬЩИКА</span><div class="bonus-word" lang="en">${esc(m.bonus.word)}</div><div class="translation">${esc(m.bonus.ru)}</div></div>${speakBtn(m.bonus.word)}</div><div class="mission-actions"><span class="muted" style="font-size:14px">Слова готовы? Выходи на следующий этап.</span><button class="btn" data-action="nav" data-to="mission/${m.id}/read">К чтению</button><button class="btn outline" data-action="start-quiz">⚽ Футбольный матч</button></div>`}
function missing(m,p){let a=[];if(!p.blend)a.push('собери слово');if(m.vocab.some(v=>!p.vocab[v.word]))a.push('отметь слова в Sound Lab');if(!p.rounds['lab-1']||!p.rounds['lab-2'])a.push('прочитай дорожку дважды');if(m.readingWords.some(w=>!p.read[w]))a.push('отметь слова в Reading Mission');if(m.readingRows.some((row,i)=>!p.rounds['read'+i+'-1']||!p.rounds['read'+i+'-2']))a.push('отметь два чтения каждой строки');if(!p.understood)a.push('ответь на вопрос');if(!p.drawing&&!p.notebook)a.push('нарисуй героя или отметь рисунок в тетради');return a}
function reading(m,p){let options=m.options.map((label,i)=>({label,i}));if(m.id%2)options.reverse();return step(1,'Прочитай без картинок и отметь успех.','Мой результат: '+m.readingWords.filter(w=>p.read[w]).length+' / '+m.readingWords.length+' слов',`<div class="word-grid">${m.readingWords.map(word=>wordCard({word},p,'read')).join('')}</div>`)+step(2,'Прочитай каждую строку два раза.','Прочитай самостоятельно, затем проверь произношение.',m.readingRows.map((words,i)=>`<div style="margin-top:${i?22:0}px"><div class="trail-wrap"><div class="trail">${trailHTML(words)}</div>${speakBtn(words.join(', '),'Послушать строку')}</div>${roundsHTML('read'+i,p)}</div>`).join(''))+step(3,'Прочитай и пойми.',esc(m.note),`<div class="reading-sentence"><span lang="en">${esc(m.sentence)}</span>${speakBtn(m.sentence,'Послушать текст')}</div><p class="question">${esc(m.question)}</p><div class="options">${options.map(o=>`<button class="answer-option ${p.answer===o.i?(p.understood?'correct':'wrong'):''}" data-action="answer" data-answer="${o.i}" aria-pressed="${p.answer===o.i}">${esc(o.label)}${p.answer===o.i&&p.understood?' '+icon('check'):''}</button>`).join('')}</div>${p.answer!==null?`<div class="feedback ${p.understood?'':'error'}" role="status">${p.understood?'Точно! Ты правильно понял(а) текст.':'Почти! Прочитай текст ещё раз и попробуй другой ответ.'}</div>`:''}`)+step(4,'Нарисуй героя или предмет.','Рисуй пальцем или мышкой. Можно выполнить задание в тетради.',`<div class="drawing-tools">${['#006341','#152c22','#2974b5','#d58d2d','#b1484a'].map(col=>`<button class="color-btn ${drawColor===col?'selected':''}" style="--c:${col}" data-action="color" data-color="${col}" aria-label="${({'#006341':'Зелёный','#152c22':'Чёрный','#2974b5':'Синий','#d58d2d':'Оранжевый','#b1484a':'Красный'})[col]} карандаш" aria-pressed="${drawColor===col}"></button>`).join('')}<button class="text-btn" data-action="clear-drawing">${icon('reset')}Очистить</button></div><canvas class="drawing" id="drawing" width="1200" height="470" aria-label="Поле для рисунка" tabindex="0"></canvas><p class="hint">Рисунок сохраняется после каждого штриха. Для задания без рисования на экране используй отметку ниже.</p><button class="round-btn" data-action="notebook" aria-pressed="${!!p.notebook}">${p.notebook?icon('check'):icon('pen')}Рисунок готов в тетради</button>`)+`<section class="pitch-panel"><div class="penalty-art" aria-hidden="true"><div class="goal-net"></div><span class="goal-ball">⚽</span></div><div class="penalty-copy"><span class="eyebrow">ФИНАЛ МИССИИ · ${missionWords(m).length} УДАРОВ</span><h2>Футбольный матч</h2><p>Все слова этого урока, включая повторение и бонусное слово. Слушай, выбирай перевод и забивай голы!</p><button class="btn light" data-action="start-quiz">${icon('ball')}Начать футбольный матч</button></div></section>`}
function warmup(){let e=examples[activeExample];const vocab=[['cat','кот'],['dog','собака'],['pen','ручка'],['red','красный'],['big','большой'],['sun','солнце'],['fish','рыба'],['cake','торт, пирожное'],['book','книга']];return `<div class="page-heading"><span class="eyebrow">ПЕРЕД ВЫХОДОМ НА ПОЛЕ · СТРАНИЦА 3</span><h1>Что я уже умею?</h1><p>Назови звуки. Затем прочитай знакомые слова. Всё как в книге — только с кнопкой «послушать».</p></div>`+step(null,'Разомни звуки','Выбери букву: появится её звук и слово-пример. Динамик произносит слово целиком.',`<div class="warmup-grid">${letters.map(l=>`<button class="alphabet ${l===activeExample?'selected':''}" data-action="letter-example" data-letter="${l}" aria-pressed="${l===activeExample}">${l}</button>`).join('')}</div><div class="example"><div><span class="eyebrow">${activeExample} ${e[1]} · ПРИМЕР</span><span class="word-label" lang="en">${e[0]}</span><span class="muted"> — ${e[2]}</span></div>${speakBtn(e[0])}</div>`)+step(null,'Прочитай знакомые слова.','Отметь слова, которые получилось прочитать самостоятельно.',`<div class="word-grid">${vocab.map(([word,ru])=>wordCard({word,ru},{vocab:state.warmup},'vocab').replaceAll('data-action="mark"','data-action="warmup-mark"')).join('')}</div>`)+`<div class="mission-actions"><p class="muted">Готово к старту: ${Object.values(state.warmup).filter(Boolean).length} / 9 слов</p><button class="btn" data-action="nav" data-to="mission/1/lab">К первой миссии</button></div>`}
const footballWords=[{word:'ball',ru:'мяч'},{word:'goal',ru:'гол; ворота'},{word:'team',ru:'команда'},{word:'fan',ru:'болельщик'},{word:'game',ru:'игра'},{word:'play',ru:'играть'},{word:'run',ru:'бегать'},{word:'win',ru:'побеждать'}];
function football(){return `<div class="page-heading"><span class="eyebrow">ЧЁРНО-ЗЕЛЁНОЕ НАСТРОЕНИЕ</span><h1>Футбольный клуб</h1><p>Восемь слов для настоящего болельщика. Послушай, повтори и проверь себя в серии пенальти.</p></div><div class="football-words">${footballWords.map(v=>`<div class="football-word"><span class="word-label" lang="en">${v.word}</span><span class="translation">${v.ru}</span>${speakBtn(v.word)}</div>`).join('')}</div><section class="pitch-panel"><div class="penalty-art" aria-hidden="true"><div class="goal-net"></div><span class="goal-ball">⚽</span></div><div class="penalty-copy"><span class="eyebrow">ПЯТЬ УДАРОВ · ПЯТЬ ШАНСОВ</span><h2>Забьём гол?</h2><p>Прочитай английское слово и выбери перевод. Правильный ответ — мяч в воротах и радость трибун!</p><button class="btn light" data-action="start-quiz">${icon('ball')}Начать серию пенальти</button></div></section><p class="hint">Озвучку слов включай кнопкой с динамиком. Звуки трибун отключаются вверху страницы.</p>`}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function missionWords(m){
  const dictionary=new Map(M.flatMap(x=>[...x.vocab,x.bonus]).map(v=>[v.word,v]));
  const words=new Map([...m.vocab,m.bonus].map(v=>[v.word,v]));
  for(const word of [...m.readingWords,...m.trail,...m.readingRows.flat()]){
    if(!words.has(word)&&dictionary.has(word))words.set(word,dictionary.get(word));
  }
  return [...words.values()];
}
function quizOptions(v,pool){
  const meanings=s=>s.toLowerCase().split(/[,;]/).map(x=>x.trim());
  const correct=meanings(v.ru);
  const candidates=[...new Set(pool.filter(x=>x.word!==v.word&&!meanings(x.ru).some(x=>correct.includes(x))).map(x=>x.ru))];
  return shuffle([v.ru,...shuffle(candidates).slice(0,2)]);
}
function startQuiz(m=null){
  const pool=m?missionWords(m):footballWords;
  const words=m?shuffle(pool):shuffle(pool).slice(0,5);
  quiz={missionId:m?.id??null,questions:words.map(v=>({word:v.word,ru:v.ru,options:quizOptions(v,pool)})),index:0,score:0,chosen:null,correct:false};
  go(m?'mission/'+m.id+'/quiz':'quiz');
}
function quizView(m=null){
  const p=m?prog(m.id):null;
  const count=m?missionWords(m).length:5;
  const active=quiz&&quiz.missionId===(m?.id??null);
  const back=m?'mission/'+m.id+'/read':'football';
  if(!active)return `<section class="pitch-panel"><div class="penalty-art" aria-hidden="true"><div class="goal-net"></div><span class="goal-ball">⚽</span></div><div class="penalty-copy"><span class="eyebrow">СЕРИЯ ПЕНАЛЬТИ · ${count} УДАРОВ</span><h2>Футбольный матч</h2><p>${m?'Все слова урока.':'Пять футбольных слов.'} Послушай слово, выбери перевод и отправь мяч в ворота!</p>${p?.penalty?`<p>Лучший результат: ${p.penalty.best} / ${count}</p>`:''}<button class="btn light" data-action="start-quiz">${icon('ball')}Начать игру</button>${p?.penalty&&!missing(m,p).length?` <button class="btn light" data-action="finish">${p.complete?'Следующая миссия':'Завершить миссию'}</button>`:''}</div></section>`;
  const total=quiz.questions.length;
  if(quiz.index>=total){
    const lack=m?missing(m,p):[];
    return `<div class="step-card quiz-card quiz-done"><div class="big-ball" aria-hidden="true">⚽</div><span class="eyebrow">ФИНАЛЬНЫЙ СВИСТОК</span><h2>${quiz.score} из ${total} — в воротах!</h2><p class="muted">${quiz.score===total?'Без промаха. Блестящая серия!':'Повтори слова и попробуй ещё раз. Каждый удар — новая тренировка.'}</p>${p?.penalty?`<p class="muted">Лучший результат: ${p.penalty.best} / ${total}</p>`:''}${m&&!p.complete&&lack.length?`<p class="hint">Для завершения миссии: ${esc(lack.join('; '))}.</p>`:''}<div class="options" style="justify-content:center;margin-top:25px"><button class="btn" data-action="start-quiz">Сыграть ещё раз</button><button class="btn outline" data-action="nav" data-to="${back}">${m?'К чтению':'Повторить слова'}</button>${m&&(p.complete||!lack.length)?`<button class="btn" data-action="finish">${p.complete?(m.id===14?'Мой паспорт':'Следующая миссия'):'Завершить миссию'}</button>`:''}</div></div>`;
  }
  const q=quiz.questions[quiz.index];
  return `${m?'':`<a class="back" href="#football">${icon('back')}Футбольный клуб</a><div class="page-heading"><span class="eyebrow">СЕРИЯ ПЕНАЛЬТИ</span><h1>Футбольный матч</h1></div>`}<section class="step-card quiz-card"><div class="quiz-top"><span>Удар ${quiz.index+1} / ${total}</span><span>В воротах: ${quiz.score}</span></div><div class="quiz-progress"><div style="width:${(quiz.index+(quiz.chosen!==null?1:0))/total*100}%"></div></div><p class="quiz-sentence">Послушай слово и выбери перевод.</p><div class="quiz-word" lang="en">${esc(q.word)} ${speakBtn(q.word)}</div><div class="quiz-answers">${q.options.map((opt,i)=>`<button class="answer-option ${quiz.chosen!==null?(opt===q.ru?'correct':quiz.chosen===i?'wrong':''):''}" data-action="quiz-answer" data-answer="${i}" ${quiz.chosen!==null?'disabled':''}>${esc(opt)}</button>`).join('')}</div>${quiz.chosen!==null?`<p class="feedback ${quiz.correct?'':'error'}">${quiz.correct?'Гол! Отличное знание слова.':'Ах, промах! Рядом было с девяткой! Запоминаем: '+esc(q.word)+' — '+esc(q.ru)+'.'}</p><button class="btn" style="width:100%;margin-top:18px" data-action="quiz-next">${quiz.index===total-1?'Результат серии':'Следующий удар'}</button>`:''}</section>`;
}
function passport(){return `<div class="page-heading"><span class="eyebrow">МОЙ ЧИТАТЕЛЬСКИЙ ПАСПОРТ · СТРАНИЦА 32</span><h1>Твоя история побед</h1><p>Каждая отметка — результат твоей работы. Все успехи сезона собраны здесь.</p></div><section class="profile-box"><img src="assets/crest.svg" alt="ФК Краснодар"><div><label for="player-name">Имя игрока</label><input id="player-name" maxlength="35" value="${esc(state.name)}" placeholder="Впиши своё имя" autocomplete="given-name"></div><div class="profile-stats"><strong>${completed()} / 14</strong><span>миссий завершено · ${goals()} ${goalNoun(goals())}</span></div></section><div class="passport-table-wrap"><table class="passport-table"><thead><tr><th scope="col">Миссия</th><th scope="col">Читаю</th><th scope="col">Понимаю</th><th scope="col">Результат</th></tr></thead><tbody>${M.map(m=>{const p=prog(m.id),n=m.readingWords.filter(w=>p.read[w]).length;return `<tr><td><button data-action="nav" data-to="mission/${m.id}/read">${String(m.id).padStart(2,'0')} · ${m.title}</button></td><td>${n===m.readingWords.length?`<span aria-label="Да">${icon('check')}</span>`:`<span class="${n?'':'empty-mark'}">${n} / ${m.readingWords.length}</span>`}</td><td>${p.understood?`<span aria-label="Да">${icon('check')}</span>`:'<span class="empty-mark" aria-label="Пока нет">—</span>'}</td><td>${p.complete?'<span class="pill">Победа</span>':'<span class="muted">Впереди</span>'}</td></tr>`}).join('')}</tbody></table></div><div class="passport-actions"><button class="btn" data-action="print">${icon('print')}Распечатать паспорт</button><a class="btn outline" href="assets/Reading_Adventure_Krasnodar.pdf" download>${icon('download')}Скачать книгу PDF</a></div><p class="local-note">Прогресс и рисунки сохраняются в этом браузере на этом устройстве.</p>`}


const SONG_VIDEO='https://rutube.ru/video/2d0eeaf23b8c409983fee9fe9d7551ac/';
const SONG_LYRICS='https://lyrsense.com/shakira/dai_dai';
const SONG_STEPS=[
  {
    "title": "Ты с рождения знал",
    "emoji": "👶",
    "phrase": "You knew from the day you were born",
    "original": true,
    "ru": "Ты знал с самого дня своего рождения.",
    "words": [
      [
        "you knew",
        "ты знал / знала",
        "💭"
      ],
      [
        "from the day",
        "с того дня",
        "📅"
      ],
      [
        "you were born",
        "ты родился / родилась",
        "👶"
      ]
    ],
    "note": "В этой и следующей строке одна общая мысль: человек с самого детства чувствует, что нашёл своё место. Knew — форма know в прошлом; учить правило сейчас не нужно.",
    "question": "Что значит you were born?",
    "options": [
      "ты родился",
      "ты победил"
    ],
    "answer": 0,
    "help": "Посмотри на карточку с малышом.",
    "action": "Покажи руками маленького ребёнка.",
    "extra": true
  },
  {
    "title": "Твоё место",
    "emoji": "🏟️",
    "phrase": "That here, in this place, you belong",
    "original": true,
    "ru": "Что здесь, в этом месте, тебе самое место.",
    "words": [
      [
        "here",
        "здесь",
        "📍"
      ],
      [
        "in this place",
        "в этом месте",
        "🏟️"
      ],
      [
        "you belong",
        "ты здесь свой / своя",
        "🤝"
      ]
    ],
    "note": "Belong здесь не означает, что место принадлежит тебе. Это чувство: ты среди своих, тебе здесь рады.",
    "question": "Как сказать «здесь»?",
    "options": [
      "place",
      "here"
    ],
    "answer": 1,
    "help": "Here — здесь, place — место.",
    "action": "Покажи на место рядом с собой.",
    "extra": true
  },
  {
    "title": "Смелость",
    "emoji": "🦸",
    "phrase": "You've been this brave all along",
    "original": true,
    "ru": "Ты всё это время был таким смелым / смелой.",
    "words": [
      [
        "you've been",
        "ты был / была",
        "👤"
      ],
      [
        "brave",
        "смелый",
        "🦸"
      ],
      [
        "all along",
        "всё это время",
        "⏳"
      ]
    ],
    "note": "Главное слово — brave. Полную грамматическую конструкцию воспринимаем как готовую фразу; ребёнку не нужно учить Present Perfect.",
    "question": "Как сказать «смелый»?",
    "options": [
      "brave",
      "strong"
    ],
    "answer": 0,
    "help": "Brave — смелый, как супергерой.",
    "action": "Встань в позу супергероя и скажи: I am brave!",
    "practice": "I am brave.",
    "practiceRu": "Я смелый / смелая."
  },
  {
    "title": "Стань сильнее",
    "emoji": "💪",
    "phrase": "What broke you once made you strong",
    "original": true,
    "ru": "То, что когда-то сломило тебя, сделало тебя сильным / сильной.",
    "words": [
      [
        "what broke you",
        "то, что тебя сломило",
        "🧩"
      ],
      [
        "once",
        "когда-то",
        "🕰️"
      ],
      [
        "made you strong",
        "сделало тебя сильным",
        "💪"
      ],
      [
        "strong",
        "сильный",
        "💪"
      ]
    ],
    "note": "Это образное выражение: пережитые трудности могут помочь стать сильнее. Не нужно переводить каждое служебное слово отдельно.",
    "question": "Как сказать «сильный»?",
    "options": [
      "brave",
      "strong"
    ],
    "answer": 1,
    "help": "Strong — сильный. Покажи мышцы!",
    "action": "Покажи мышцы и скажи: I am strong!",
    "practice": "I am strong.",
    "practiceRu": "Я сильный / сильная."
  },
  {
    "title": "Припев на пяти языках",
    "emoji": "🌍",
    "phrase": "Dai, dai, ikou, dale, allez, let's go",
    "original": true,
    "ru": "Давай, давай! Пошли! Вперёд!",
    "words": [],
    "note": "Один призыв на пяти языках.",
    "question": "Что значит весь припев?",
    "options": [
      "Вперёд!",
      "Спокойной ночи!"
    ],
    "answer": 0,
    "multilingual": true
  },
  {
    "title": "Следуй за мечтой",
    "emoji": "⭐",
    "phrase": "Come follow your desire",
    "original": true,
    "ru": "Давай, следуй за своим желанием.",
    "words": [
      [
        "come",
        "давай (призыв)",
        "🙌"
      ],
      [
        "follow",
        "следовать",
        "👣"
      ],
      [
        "your desire",
        "твоё желание",
        "⭐"
      ]
    ],
    "note": "Desire — сильное желание. В этой песне это стремление к своей цели.",
    "question": "Что значит follow?",
    "options": [
      "следовать",
      "спать"
    ],
    "answer": 0,
    "help": "Follow — идти за кем-то или следовать цели.",
    "action": "Сделай один шаг вперёд.",
    "extra": true
  },
  {
    "title": "Найди способ",
    "emoji": "🛤️",
    "phrase": "Where there's a will, there's a way",
    "original": true,
    "ru": "Было бы желание — способ найдётся.",
    "words": [
      [
        "where there's",
        "там, где есть",
        "📍"
      ],
      [
        "a will",
        "воля, решимость",
        "💪"
      ],
      [
        "a way",
        "путь, способ",
        "🛤️"
      ]
    ],
    "note": "Это пословица. Will здесь — существительное «воля», не показатель будущего времени. Way — способ добиться цели.",
    "question": "Что значит a way?",
    "options": [
      "огонь",
      "путь / способ"
    ],
    "answer": 1,
    "help": "Представь дорогу к воротам: way — путь.",
    "action": "Покажи пальцем путь вперёд.",
    "extra": true
  },
  {
    "title": "Огонь внутри",
    "emoji": "🔥",
    "phrase": "You are the owner of that fire",
    "original": true,
    "ru": "Этот огонь принадлежит тебе.",
    "words": [
      [
        "you are",
        "ты являешься",
        "👤"
      ],
      [
        "the owner",
        "владелец",
        "🔑"
      ],
      [
        "of that fire",
        "того огня",
        "🔥"
      ],
      [
        "fire",
        "огонь",
        "🔥"
      ]
    ],
    "note": "Fire в песне — образ энергии и желания победить, а не настоящий огонь.",
    "question": "Как сказать «огонь»?",
    "options": [
      "fire",
      "way"
    ],
    "answer": 0,
    "help": "Fire — огонь.",
    "action": "Пошевели пальцами, как язычки пламени."
  },
  {
    "title": "Твоя сила",
    "emoji": "🛡️",
    "phrase": "No one can take it away",
    "original": true,
    "ru": "Никто не может у тебя это отнять.",
    "words": [
      [
        "no one",
        "никто",
        "🚫"
      ],
      [
        "can",
        "может",
        "💪"
      ],
      [
        "take it away",
        "забрать это",
        "🤲"
      ]
    ],
    "note": "It относится к огню из предыдущей строки, то есть к твоей внутренней энергии.",
    "question": "Что значит no one?",
    "options": [
      "все",
      "никто"
    ],
    "answer": 1,
    "help": "No one — никто.",
    "action": "Скрести руки, показывая «никто».",
    "extra": true
  },
  {
    "title": "Твоя история",
    "emoji": "📖",
    "phrase": "Sweat and blood to write your story",
    "original": true,
    "ru": "Потом и кровью написать свою историю.",
    "words": [
      [
        "sweat and blood",
        "пот и кровь",
        "💦"
      ],
      [
        "to write",
        "написать",
        "✏️"
      ],
      [
        "your story",
        "твою историю",
        "📖"
      ]
    ],
    "note": "Певцы образно говорят об очень больших усилиях. Речь не о том, что ради спорта нужно получать травмы.",
    "question": "Что значит your story?",
    "options": [
      "твоя история",
      "твоя игра"
    ],
    "answer": 0,
    "help": "Story — история.",
    "action": "Представь, что пишешь книгу о себе.",
    "extra": true
  },
  {
    "title": "Свой путь",
    "emoji": "👣",
    "phrase": "That is how you paved the way",
    "original": true,
    "ru": "Вот так ты проложил себе путь.",
    "words": [
      [
        "that is how",
        "вот так",
        "👉"
      ],
      [
        "you paved the way",
        "ты проложил путь",
        "🛤️"
      ]
    ],
    "note": "Pave the way — устойчивое выражение: создать возможность двигаться дальше. Для ребёнка достаточно общего смысла.",
    "question": "О чём эта фраза?",
    "options": [
      "О сне",
      "О пути к цели"
    ],
    "answer": 1,
    "help": "Way — путь.",
    "action": "Покажи дорогу к воротам.",
    "extra": true
  },
  {
    "title": "Почти у цели",
    "emoji": "👟",
    "phrase": "one step away",
    "original": true,
    "ru": "В одном шаге от цели.",
    "words": [
      [
        "one",
        "один",
        "1️⃣"
      ],
      [
        "step",
        "шаг",
        "👣"
      ],
      [
        "away",
        "на расстоянии",
        "↔️"
      ]
    ],
    "note": "В песне говорится, что успех уже близко. Учим выражение целиком.",
    "question": "Сколько шагов осталось?",
    "options": [
      "Один",
      "Десять"
    ],
    "answer": 0,
    "help": "One — один.",
    "action": "Сделай один шаг.",
    "extra": true
  },
  {
    "title": "Попробуй снова",
    "emoji": "🔁",
    "phrase": "do it again",
    "original": true,
    "ru": "Сделай это ещё раз.",
    "words": [
      [
        "do it",
        "сделай это",
        "🙌"
      ],
      [
        "again",
        "снова / ещё раз",
        "🔁"
      ]
    ],
    "note": "Если не получилось, можно попробовать ещё раз. Again — слово, которое пригодится на любом уроке.",
    "question": "Как сказать «снова»?",
    "options": [
      "step",
      "again"
    ],
    "answer": 1,
    "help": "Again — ещё раз.",
    "action": "Хлопни один раз. Do it again! Хлопни ещё раз."
  },
  {
    "title": "Я верю",
    "emoji": "⭐",
    "phrase": "I believe",
    "original": true,
    "ru": "Я верю.",
    "words": [
      [
        "I",
        "я",
        "👤"
      ],
      [
        "believe",
        "верить",
        "⭐"
      ]
    ],
    "note": "Предприпев о вере и стремлении к мечте.",
    "question": "Что значит I believe?",
    "options": [
      "Я верю",
      "Я бегу"
    ],
    "answer": 0,
    "help": "Believe — верить.",
    "action": "Положи руку на сердце и повтори I believe.",
    "extra": true
  },
  {
    "title": "Вступление",
    "emoji": "👏",
    "phrase": "Clap to the beat!",
    "ru": "Хлопай в такт!",
    "words": [
      [
        "clap",
        "хлопать",
        "👏"
      ],
      [
        "beat",
        "ритм",
        "🥁"
      ]
    ],
    "note": "В начале звучит распевка без смысловых слов. Хлопай в ритме музыки.",
    "question": "Что нужно сделать?",
    "options": [
      "Хлопать",
      "Спать"
    ],
    "answer": 0,
    "original": false,
    "help": "Посмотри на карточки со словами.",
    "action": "Повтори и покажи движение по смыслу."
  },
  {
    "title": "Рефрен · твоё место",
    "emoji": "🏟️",
    "phrase": "I belong here.",
    "ru": "Я здесь свой / своя.",
    "words": [
      [
        "here",
        "здесь",
        "📍"
      ],
      [
        "belong",
        "быть своим",
        "🤝"
      ],
      [
        "born",
        "родившийся",
        "👶"
      ]
    ],
    "note": "В начале песни человек чувствует, что нашёл своё место.",
    "question": "Что значит here?",
    "options": [
      "там",
      "здесь"
    ],
    "answer": 1,
    "original": false,
    "help": "Посмотри на карточки со словами.",
    "action": "Повтори и покажи движение по смыслу."
  },
  {
    "title": "Рефрен · смелость и сила",
    "emoji": "💪",
    "phrase": "I am strong!",
    "ru": "Я сильный / сильная!",
    "words": [
      [
        "brave",
        "смелый",
        "🦸"
      ],
      [
        "strong",
        "сильный",
        "💪"
      ]
    ],
    "note": "В рефрене говорят о смелости и силе. Покажи мышцы и позу супергероя.",
    "question": "Кто strong?",
    "options": [
      "💪 Сильный",
      "😴 Сонный"
    ],
    "answer": 0,
    "original": false,
    "help": "Посмотри на карточки со словами.",
    "action": "Повтори и покажи движение по смыслу."
  },
  {
    "title": "Куплет 1 · путь к цели",
    "emoji": "🛤️",
    "phrase": "I can find a way.",
    "ru": "Я могу найти способ.",
    "words": [
      [
        "desire",
        "желание",
        "⭐"
      ],
      [
        "will",
        "решимость",
        "💪"
      ],
      [
        "way",
        "путь / способ",
        "🛤️"
      ],
      [
        "glory",
        "слава",
        "🏆"
      ]
    ],
    "note": "Первый куплет о целеустремлённости, работе и приближении к успеху.",
    "question": "Как сказать «путь»?",
    "options": [
      "fire",
      "way"
    ],
    "answer": 1,
    "original": false,
    "help": "Посмотри на карточки со словами.",
    "action": "Повтори и покажи движение по смыслу."
  },
  {
    "title": "Куплет 1 · огонь и усилия",
    "emoji": "🔥",
    "phrase": "I have a goal.",
    "ru": "У меня есть цель.",
    "words": [
      [
        "fire",
        "огонь",
        "🔥"
      ],
      [
        "story",
        "история",
        "📖"
      ],
      [
        "step",
        "шаг",
        "👣"
      ]
    ],
    "note": "Внутренний огонь — образ желания действовать. Усилия помогают создать свою историю; цель близко.",
    "question": "Как сказать «огонь»?",
    "options": [
      "fire",
      "story"
    ],
    "answer": 0,
    "original": false,
    "help": "Посмотри на карточки со словами.",
    "action": "Повтори и покажи движение по смыслу."
  },
  {
    "title": "Предприпев · снова пробуем",
    "emoji": "🔁",
    "phrase": "Try again!",
    "ru": "Попробуй ещё раз!",
    "words": [
      [
        "again",
        "снова",
        "🔁"
      ],
      [
        "tears",
        "слёзы",
        "😢"
      ],
      [
        "pain",
        "боль",
        "💔"
      ]
    ],
    "note": "Предприпев вспоминает хорошие и трудные моменты. После неудачи можно попытаться снова.",
    "question": "Как сказать «ещё раз»?",
    "options": [
      "once",
      "again"
    ],
    "answer": 1,
    "original": false,
    "help": "Посмотри на карточки со словами.",
    "action": "Повтори и покажи движение по смыслу."
  },
  {
    "title": "Предприпев · мечта",
    "emoji": "⭐",
    "phrase": "I have a dream.",
    "ru": "У меня есть мечта.",
    "words": [
      [
        "believe",
        "верить",
        "⭐"
      ],
      [
        "dream",
        "мечта",
        "💭"
      ],
      [
        "game",
        "игра",
        "⚽"
      ]
    ],
    "note": "Песня говорит о вере в свои силы и стремлении стать лучше в любимом деле.",
    "question": "Что значит dream?",
    "options": [
      "мечта",
      "игра"
    ],
    "answer": 0,
    "original": false,
    "help": "Посмотри на карточки со словами.",
    "action": "Повтори и покажи движение по смыслу."
  },
  {
    "title": "Припев · почувствуй игру",
    "emoji": "⚽",
    "phrase": "Feel the game!",
    "ru": "Почувствуй игру!",
    "words": [
      [
        "feel",
        "чувствовать",
        "❤️"
      ],
      [
        "need",
        "нуждаться",
        "🤲"
      ]
    ],
    "note": "В английской части припева игрока подбадривают: у тебя есть всё необходимое, действуй уверенно.",
    "question": "Как сказать «чувствовать»?",
    "options": [
      "feel",
      "sleep"
    ],
    "answer": 0,
    "original": false,
    "help": "Посмотри на карточки со словами.",
    "action": "Повтори и покажи движение по смыслу."
  },
  {
    "title": "Припев · испанский призыв",
    "emoji": "🇪🇸",
    "phrase": "¡Juega bien!",
    "ru": "Играй хорошо!",
    "words": [
      [
        "juega",
        "играй (испанский)",
        "⚽"
      ],
      [
        "vales",
        "ты имеешь ценность (испанский)",
        "⭐"
      ],
      [
        "sabes",
        "ты знаешь / умеешь (испанский)",
        "💡"
      ]
    ],
    "note": "Испанская часть напоминает о собственной ценности и призывает играть так, как умеешь.",
    "question": "Что значит juega?",
    "options": [
      "Спи!",
      "Играй!"
    ],
    "answer": 1,
    "original": false,
    "help": "Посмотри на карточки со словами.",
    "action": "Повтори и покажи движение по смыслу.",
    "spanish": true
  },
  {
    "title": "Куплет 2 · энергия",
    "emoji": "⚡",
    "phrase": "We have energy!",
    "ru": "У нас есть энергия!",
    "words": [
      [
        "energy",
        "энергия",
        "⚡"
      ],
      [
        "tired",
        "уставший",
        "😴"
      ],
      [
        "fire",
        "огонь",
        "🔥"
      ],
      [
        "higher",
        "выше",
        "⬆️"
      ]
    ],
    "note": "Энергия передаётся от человека к человеку. Певцы призывают мечтать смелее и поддерживать друг друга.",
    "question": "Как сказать «энергия»?",
    "options": [
      "energy",
      "tired"
    ],
    "answer": 0,
    "original": false,
    "help": "Посмотри на карточки со словами.",
    "action": "Повтори и покажи движение по смыслу."
  },
  {
    "title": "Музыкальная пауза",
    "emoji": "🎵",
    "phrase": "Sing and clap!",
    "ru": "Пой и хлопай!",
    "words": [
      [
        "sing",
        "петь",
        "🎤"
      ],
      [
        "clap",
        "хлопать",
        "👏"
      ]
    ],
    "note": "После второго куплета звучит короткая музыкальная распевка. Подпевай и хлопай.",
    "question": "Что значит sing?",
    "options": [
      "бежать",
      "петь"
    ],
    "answer": 1,
    "original": false,
    "help": "Посмотри на карточки со словами.",
    "action": "Повтори и покажи движение по смыслу."
  },
  {
    "title": "Куплет 3 · сердце и прошлое",
    "emoji": "❤️",
    "phrase": "Look forward!",
    "ru": "Смотри вперёд!",
    "words": [
      [
        "heart",
        "сердце",
        "❤️"
      ],
      [
        "past",
        "прошлое",
        "🕰️"
      ],
      [
        "hold",
        "держать",
        "🤲"
      ]
    ],
    "note": "В третьем куплете речь о тяжёлом прошлом и о том, что пора двигаться дальше.",
    "question": "Что значит heart?",
    "options": [
      "сердце",
      "мяч"
    ],
    "answer": 0,
    "original": false,
    "help": "Посмотри на карточки со словами.",
    "action": "Повтори и покажи движение по смыслу."
  },
  {
    "title": "Куплет 3 · золото",
    "emoji": "🏅",
    "phrase": "We can grow.",
    "ru": "Мы можем расти.",
    "words": [
      [
        "gold",
        "золото",
        "🏅"
      ],
      [
        "tears",
        "слёзы",
        "😢"
      ],
      [
        "bones",
        "кости",
        "🦴"
      ]
    ],
    "note": "Золото — образ ценного результата, который может вырасти из трудного опыта. Люди не сводятся к своему телу.",
    "question": "Как сказать «золото»?",
    "options": [
      "heart",
      "gold"
    ],
    "answer": 1,
    "original": false,
    "help": "Посмотри на карточки со словами.",
    "action": "Повтори и покажи движение по смыслу."
  },
  {
    "title": "Снова предприпев и припев",
    "emoji": "🔁",
    "phrase": "I can do it!",
    "ru": "Я могу это сделать!",
    "words": [
      [
        "again",
        "снова",
        "🔁"
      ],
      [
        "believe",
        "верить",
        "⭐"
      ],
      [
        "dream",
        "мечта",
        "💭"
      ],
      [
        "feel",
        "чувствовать",
        "❤️"
      ]
    ],
    "note": "Возвращаются знакомые части о вере, мечте и уверенной игре. Повтори их.",
    "question": "Какое слово значит «верить»?",
    "options": [
      "believe",
      "dream"
    ],
    "answer": 0,
    "original": false,
    "help": "Посмотри на карточки со словами.",
    "action": "Повтори и покажи движение по смыслу."
  },
  {
    "title": "Куплет 4 · футболисты",
    "emoji": "⚽",
    "phrase": "Who is your favourite player?",
    "ru": "Кто твой любимый игрок?",
    "words": [
      [
        "player",
        "игрок",
        "⚽"
      ],
      [
        "Messi",
        "Месси",
        "🏟️"
      ],
      [
        "Ronaldo",
        "Роналду",
        "🏟️"
      ],
      [
        "Mbappé",
        "Мбаппе",
        "🏟️"
      ]
    ],
    "note": "В этой части называют известных футболистов разных поколений. Послушай оригинал и узнай имена.",
    "question": "Кого называют в песне?",
    "options": [
      "Messi",
      "Harry Potter"
    ],
    "answer": 0,
    "original": false,
    "help": "Посмотри на карточки со словами.",
    "action": "Повтори и покажи движение по смыслу."
  },
  {
    "title": "Куплет 4 · страны",
    "emoji": "🌍",
    "phrase": "Football is for everyone.",
    "ru": "Футбол для всех.",
    "words": [
      [
        "Brazil",
        "Бразилия",
        "🇧🇷"
      ],
      [
        "Argentina",
        "Аргентина",
        "🇦🇷"
      ],
      [
        "France",
        "Франция",
        "🇫🇷"
      ],
      [
        "Japan",
        "Япония",
        "🇯🇵"
      ]
    ],
    "note": "Затем перечисляют страны со всего мира. Попробуй узнать знакомые названия.",
    "question": "Где Japan?",
    "options": [
      "🇯🇵 Япония",
      "🇫🇷 Франция"
    ],
    "answer": 0,
    "original": false,
    "help": "Посмотри на карточки со словами.",
    "action": "Повтори и покажи движение по смыслу."
  },
  {
    "title": "Финал · поём вместе",
    "emoji": "🏆",
    "phrase": "Let's go, team!",
    "ru": "Вперёд, команда!",
    "words": [
      [
        "team",
        "команда",
        "👥"
      ],
      [
        "strong",
        "сильный",
        "💪"
      ],
      [
        "brave",
        "смелый",
        "🦸"
      ]
    ],
    "note": "После распевки возвращается начальный рефрен и многократно повторяется призыв на пяти языках.",
    "question": "Что значит team?",
    "options": [
      "команда",
      "дорога"
    ],
    "answer": 0,
    "original": false,
    "help": "Посмотри на карточки со словами.",
    "action": "Повтори и покажи движение по смыслу."
  }
];
const SONG_NAMES=['Messi','Ronaldo','Mbappé','Pelé'];
const SONG_FLAGS=[['🇧🇷','Brazil','Бразилия'],['🇦🇷','Argentina','Аргентина'],['🇫🇷','France','Франция'],['🇯🇵','Japan','Япония']];
let songStep=0,songAnswers={},songReveal={},songNames={},songFlags={},chantOrder=[],chantWrong=false,songMode='core',songStarted=false,songListen=0,songListenChoice=null,songListenPlayed=false;
const SONG_CORE=[16,4,21,22],SONG_MEDIUM=[14,15,16,4,17,18,19,20,21,22,23,24,25,26,27,28,29,30],SONG_FULL=[14,0,1,2,3,4,5,6,7,8,9,10,11,19,12,13,20,21,22,23,24,25,26,27,28,29,30];
const SONG_MODE={core:{name:'1 · Суперлёгкий',desc:'Только рефрен и припев'},medium:{name:'2 · Легко',desc:'Вся песня по частям'},full:{name:'3 · Чуть сложнее',desc:'Вся песня · подробный разбор'}};
const songRoute=()=>songMode==='full'?SONG_FULL:songMode==='medium'?SONG_MEDIUM:SONG_CORE;
const activeSongStep=()=>SONG_STEPS[songRoute()[songStep]];
const SONG_LISTEN_FULL=[{word:'strong',opts:['🦸 Смелый','💪 Сильный'],a:1},{word:'fire',opts:['🔥 Огонь','⭐ Звезда'],a:0},{word:'again',opts:['1️⃣ Один раз','🔁 Ещё раз'],a:1},{word:'brave',opts:['🦸 Смелый','💪 Сильный'],a:0},{word:"Let's go!",opts:['🙌 Вперёд!','😴 Спокойной ночи!'],a:0}];
const SONG_LISTEN_EASY=[{word:'strong',opts:['🦸 Смелый','💪 Сильный'],a:1},{word:'brave',opts:['🦸 Смелый','💪 Сильный'],a:0},{word:"Let's go!",opts:['🙌 Вперёд!','😴 Спать!'],a:0}];
const SONG_LISTEN_MORE=[...SONG_LISTEN_FULL,{word:'dream',opts:['💭 Мечта','⚽ Игра'],a:0},{word:'heart',opts:['🏅 Золото','❤️ Сердце'],a:1},{word:'energy',opts:['⚡ Энергия','🕰️ Прошлое'],a:0}];
const songListening=()=>songMode==='core'?SONG_LISTEN_EASY:songMode==='full'?SONG_LISTEN_MORE:SONG_LISTEN_FULL;
let songExtra={},songChantSeen={},songBeat=0,songFlagChoice=null;
function songPractice(p){
if(!p||p.multilingual||p.spanish)return '';
const words=p.phrase.match(/[\p{L}]+(?:['’][\p{L}]+)?/gu)||[];if(words.length<2)return '';
const n=words.length-1,answer=words[n],low=answer.toLowerCase();
const distractors={beat:'game',born:'strong',belong:'believe',along:'again',strong:'tired',desire:'dream',way:'day',fire:'heart',away:'again',story:'game',step:'day',again:'away',believe:'belong',dream:'game',game:'dream',energy:'glory',clap:'run',forward:'back',grow:'play',it:'us',player:'team',everyone:'someone',team:'game'};
const other=distractors[low]||p.words.map(w=>w[0]).find(w=>/^[a-z]+$/i.test(w)&&w.toLowerCase()!==low)||'ball';
const opts=songStep%2?[other,answer]:[answer,other],chosen=songExtra[songStep];
return `<div class="sw-block"><h3>4. Восстанови фразу</h3><p>Послушай фразу вверху, затем выбери пропущенное слово.</p><p lang="en"><b>${esc(words.slice(0,n).join(' '))} ___</b></p><div class="sw-actions">${opts.map(w=>`<button class="btn outline ${chosen===w?(w===answer?'sw-ok':'sw-no'):''}" data-action="song-extra" data-word="${esc(w)}">${esc(w)}</button>`).join('')}</div><p role="status">${chosen===undefined?'Выбери последнее слово.':chosen===answer?'⚽ Отлично!':'Послушай фразу ещё раз.'}</p></div>`
}
const CHANT=[
{label:'Dai, dai',flag:'🇮🇹',language:'Итальянский',lang:'it-IT',audio:'Dai, dai!',reading:'дай, дай',ru:'Давай, давай!',note:'Dai — дружеский призыв поддержать кого-то.',url:'https://en.wiktionary.org/wiki/dai#Italian'},
{label:'ikou',native:'行こう',flag:'🇯🇵',language:'Японский',lang:'ja-JP',audio:'行こう',reading:'икоо (долгое «о», без русского ударения)',ru:'Пойдём! / Вперёд!',note:'Это разговорное предложение пойти вместе.',url:'https://en.wiktionary.org/wiki/行こう'},
{label:'dale',flag:'🇪🇸',language:'Испанский',lang:'es-419',audio:'¡Dale!',reading:'да́ле',ru:'Давай! / Ну же!',note:'Так часто подбадривают в Латинской Америке.',url:'https://en.wiktionary.org/wiki/dale#Spanish'},
{label:'allez',flag:'🇫🇷',language:'Французский',lang:'fr-FR',audio:'Allez !',reading:'але (конечная z не произносится)',ru:'Вперёд! / Давайте!',note:'Так можно поддержать свою команду.',url:'https://en.wiktionary.org/wiki/allez#French'},
{label:"let's go",flag:'🇬🇧',language:'Английский',lang:'en-GB',audio:"Let's go!",reading:'летс гоу (приблизительно)',ru:'Вперёд! / Пошли!',note:"Let's = let us (давай / давайте); go = идти.",url:"https://en.wiktionary.org/wiki/let%27s_go"}
];
function chantSpeak(i){
 if(!('speechSynthesis' in window)){toast('Озвучка недоступна на этом устройстве.');return}
 const items=i===-1?CHANT:[CHANT[i]];if(!items[0])return;
 speechSynthesis.cancel();
 for(const w of items){
 const u=new SpeechSynthesisUtterance(w.audio);u.lang=w.lang;u.rate=.78;
 const voices=speechSynthesis.getVoices(),voice=voices.find(v=>v.lang.toLowerCase()===w.lang.toLowerCase())||voices.find(v=>v.lang.toLowerCase().split('-')[0]===w.lang.split('-')[0]);
 if(voice)u.voice=voice;else {toast('Нет установленного голоса для языка: '+w.language+'. Послушай оригинал в клипе.');continue;}
 u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))toast('Для этого языка может понадобиться голос в настройках устройства.')};
 speechSynthesis.speak(u)
 }
}
function chantStage(total,chosen,ok){
 const complete=chantOrder.length===CHANT.length;
 const isEasy=songMode==='core';
 return `<section class="sw-card"><div class="sw-step"><span>ШАГ ${songStep+1} ИЗ ${total}</span><span>🌍 Припев на пяти языках</span></div>
 <div class="sw-phrase"><small>Оригинальная строка из песни</small><h2 class="chant-line">${CHANT.map(w=>`<span lang="${w.lang}">${esc(w.label)}</span>`).join('<span class="chant-comma">, </span>')}</h2><button class="btn" data-action="chant-speak" data-index="-1">🔊 Послушать всю фразу</button><p class="sw-translation">Давай, давай! Пошли! Вперёд!</p><p>Пять языков — один общий призыв.</p></div>
 <div class="sw-block"><h3>1. Учим по одному слову</h3><p>Послушай каждое слово на его языке. Повтори два раза.</p><div class="chant-grid">${CHANT.map((w,i)=>`<article class="chant-card"><div class="chant-heading"><span class="chant-flag">${w.flag}</span><div><small>${w.language}</small><strong lang="${w.lang}">${esc(w.label)}${w.native?' · '+w.native:''}</strong></div></div><p class="chant-reading">Как звучит: ${w.reading}</p><p><b>${w.ru}</b></p>${isEasy?'':`<p class="chant-note">${esc(w.note)}</p>`}<button class="btn small" data-action="chant-speak" data-index="${i}">🔊 ${songChantSeen[i]?'Повторить ✓':'Повтори'}</button><a class="chant-link" href="${esc(w.url)}" target="_blank" rel="noopener noreferrer">Словарь ↗</a></article>`).join('')}</div><small class="chant-note">Русская запись звуков приблизительная. Лучше повторять за аудио. Озвучка зависит от голосов устройства.</small></div>
 <div class="sw-block"><h3>2. Собери припев</h3><p>Нажимай на слова в том порядке, в котором их поют. Начни с итальянского.</p><div class="chant-slots" aria-live="polite">${CHANT.map((w,i)=>`<span class="${i<chantOrder.length?'filled':''}">${i<chantOrder.length?esc(CHANT[chantOrder[i]].label):i+1}</span>`).join('')}</div><div class="sw-actions">${[3,1,4,0,2].map(i=>`<button class="btn outline" data-action="chant-pick" data-index="${i}" ${chantOrder.includes(i)?'disabled':''}>${esc(CHANT[i].label)}</button>`).join('')}</div><p class="sw-feedback" role="status">${complete?'🎉 Получилось! Спой всю строку два раза.':chantWrong?'Попробуй другое слово.':'Собрано: '+chantOrder.length+' / 5'}</p><button class="text-btn" data-action="chant-reset">↻ Собрать заново</button></div>
 ${isEasy?`<div class="sw-block"><h3>Найди язык!</h3><p>На каком языке говорят ikou (行こう)?</p><div class="sw-actions">${["🇮🇹 Итальянский","🇯🇵 Японский","🇫🇷 Французский"].map((x,i)=>`<button class="btn outline ${songFlagChoice===i?(i===1?'sw-ok':'sw-no'):''}" data-action="song-flag-choice" data-answer="${i}">${x}</button>`).join('')}</div><p role="status">${songFlagChoice===null?'Нажми на флаг.':songFlagChoice===1?'🎉 Верно! Японский язык.':'Попробуй ещё!'}</p></div>`:''}<div class="sw-block"><h3>3. Проверь себя</h3><p>Что значит весь припев?</p><div class="sw-actions">${activeSongStep().options.map((op,i)=>`<button class="btn outline ${chosen===i?(ok?'sw-ok':'sw-no'):''}" data-action="song-answer" data-answer="${i}" aria-pressed="${chosen===i}">${esc(op)}</button>`).join('')}</div><p class="sw-feedback" role="status">${chosen===undefined?'Выбери ответ.':ok?'⚽ Правильно! Все пять языков говорят «Вперёд!»':'Попробуй ещё.'}</p></div>
 <div class="sw-note"><h3>4. Спой вместе с песней</h3><p>Включи клип и подпевай только этой строке.</p><a class="btn" href="${SONG_VIDEO}" target="_blank" rel="noopener noreferrer">▶ Клип на RUTUBE</a><a class="chant-link" href="https://lyrsense.com/shakira/dai_dai" target="_blank" rel="noopener noreferrer">Оригинальная строка и перевод на Lyrsense ↗</a></div>
 <div class="sw-actions sw-nav"><button class="btn outline" data-action="song-prev">← Назад</button><button class="btn" data-action="song-next" ${ok&&complete?'':'disabled'}>Следующий шаг →</button></div></section>`
}
function songLesson(){
 const route=songRoute(),total=route.length,score=route.filter((id,i)=>songAnswers[i]===SONG_STEPS[id].answer).length;
 const progress=Math.round(score/total*100);
 const p=activeSongStep(),chosen=songAnswers[songStep],ok=p&&chosen===p.answer;
 const btn=(action,label,cls='btn')=>`<button class="${cls}" data-action="${action}">${label}</button>`;
 const intro=`<section class="sw-intro"><div><span class="eyebrow">MUSIC CLUB · ${songStarted?SONG_MODE[songMode].name:'3 РЕЖИМА'}</span><h1>DAI DAI <span aria-hidden="true">⚽</span></h1><p>Английский по песне · слушай, понимай, повторяй</p></div><a class="btn" href="${SONG_VIDEO}" target="_blank" rel="noopener noreferrer">▶ Смотреть клип на RUTUBE</a></section>`;
 const finish=`<section class="sw-card sw-finish"><div class="sw-big">🏆</div><h2>Ты чемпион!</h2><p>Ты забил ${score} из ${total} голов и завершил ${songListening().length} заданий на слух. Теперь послушай песню ещё раз и попробуй узнать знакомые слова.</p><div class="sw-note"><h3>Финальное прослушивание</h3><p>Включи оригинальную песню. ${songMode==='core'?'Когда услышишь brave или strong, покажи движение. Подпевай припеву!':'Когда услышишь brave, strong или fire, покажи движение. Услышал припев — подпевай!'}</p><a class="btn" href="${SONG_VIDEO}" target="_blank" rel="noopener noreferrer">▶ Слушать песню</a></div>${songMode==='core'?'':`<details class="sw-extra"><summary>Дополнительная игра: футболисты и страны</summary><h3>Поймай футболистов</h3><div class="sw-grid">${SONG_NAMES.map((n,i)=>`<button class="sw-word" data-action="song-name" data-index="${i}" aria-pressed="${!!songNames[i]}"><span>⚽</span><strong>${n}</strong><small>${songNames[i]?'✓ Услышал!':'Нажми, если услышишь'}</small></button>`).join('')}</div><h3>Поймай страны</h3><div class="sw-grid">${SONG_FLAGS.map(([e,n,ru],i)=>`<button class="sw-word" data-action="song-flag" data-index="${i}" aria-pressed="${!!songFlags[i]}"><span>${e}</span><strong>${n}</strong><small>${ru} ${songFlags[i]?'✓':''}</small></button>`).join('')}</div></details>`}<h3>🎤 Пой вместе!</h3><p>Открой полный текст песни с русским переводом на Lyrsense и включи клип.</p><div class="sw-actions"><a class="btn" href="${SONG_LYRICS}" target="_blank" rel="noopener noreferrer">Полный текст песни ↗</a><a class="btn outline" href="${SONG_VIDEO}" target="_blank" rel="noopener noreferrer">▶ Клип на RUTUBE</a></div><div class="sw-actions">${btn('song-prev','← Назад','btn outline')}</div></section>`;
 const start=`<section class="sw-card"><div class="sw-phrase"><div class="sw-big">⚽</div><h2>Выбери свой уровень!</h2><p>Одна песня — три способа учить английский. Без таймера и без штрафов.</p></div><div class="sw-block"><div class="mode-grid"><article class="mode-card"><span>🐣</span><h3>1. Суперлёгкий</h3><p>Только рефрен и припев. 4 игровые остановки, картинки, движения и 3 задания на слух.</p><small>Pre-A1 · 10–15 мин</small><button class="btn" data-action="song-start" data-mode="core">Играть!</button></article><article class="mode-card"><span>⚽</span><h3>2. Легко</h3><p>Вся песня от начала до финала. 18 коротких шагов, слова, простые объяснения и тесты.</p><small>Pre-A1–A1 · 25–35 мин</small><button class="btn" data-action="song-start" data-mode="medium">Начать!</button></article><article class="mode-card"><span>🏆</span><h3>3. Чуть сложнее</h3><p>Вся песня. 27 шагов, подробный разбор фрагментов, восстановление фраз и больше аудирования.</p><small>A1 · 40–50 мин или 2 занятия</small><button class="btn" data-action="song-start" data-mode="full">Начать!</button></article></div></div><div class="sw-note"><h3>🎧 Сначала послушай</h3><p>Открой клип. В первом режиме слушай только повторяющиеся части; во втором и третьем — всю песню. Оригинальные строки и учебные примеры обозначены отдельно. Остальные части объясняются своими словами; полный оригинал доступен по ссылке. <a href="https://www.youtube.com/watch?v=fcnDmrtj6Sk" target="_blank" rel="noopener noreferrer">Официальный клип и текст</a>.</p><div class="sw-actions"><a class="btn" href="${SONG_VIDEO}" target="_blank" rel="noopener noreferrer">▶ Клип</a><a class="btn outline" href="${SONG_LYRICS}" target="_blank" rel="noopener noreferrer">Текст и перевод</a></div></div></section>`;
 const q=songListening()[songListen];
 const listening=q?`<section class="sw-card"><div class="sw-step">АУДИРОВАНИЕ · ${songListen+1} / ${songListening().length}</div><div class="sw-phrase"><div class="sw-big">🎧</div><h2>Послушай и выбери</h2><p>Нажми на динамик и выбери значение. Это тренировочная озвучка, не фрагмент песни.</p><button class="btn" data-action="song-listen-play">🔊 Послушать</button></div><div class="sw-actions">${q.opts.map((op,i)=>`<button class="btn outline ${songListenChoice===i?(i===q.a?'sw-ok':'sw-no'):''}" data-action="song-listen-answer" data-answer="${i}" ${songListenPlayed?'':'disabled'}>${op}</button>`).join('')}</div><p role="status">${songListenChoice===null?'':songListenChoice===q.a?'⚽ Отлично!':'Послушай ещё раз.'}</p><div class="sw-actions"><button class="btn outline" data-action="song-prev">← К фразам</button><button class="btn" data-action="song-listen-next" ${songListenChoice===q.a?'':'disabled'}>Дальше →</button></div></section>`:finish;
 const stage=!songStarted?start:p?.multilingual?chantStage(total,chosen,ok):p?`<section class="sw-card"><div class="sw-step"><span>ШАГ ${songStep+1} ИЗ ${total}</span><span>${p.emoji} ${p.title}</span></div><div class="sw-phrase"><small>${p.original?'Фраза из песни':'Учебная фраза по смыслу песни'}</small><div class="sw-big" aria-hidden="true">${p.emoji}</div><h2 lang="${p.spanish?'es':'en'}">${esc(p.phrase)}</h2>${p.spanish?`<button class="btn small" data-action="song-spanish" data-word="${esc(p.phrase)}">🔊 Послушать</button>`:speakBtn(p.phrase,'Послушать','btn small')}<div class="sw-actions">${songMode==='core'?'':btn('song-reveal',songReveal[songStep]?'Скрыть перевод':'Показать перевод','btn outline')}</div><p class="sw-translation" ${songMode==='core'||songReveal[songStep]?'':'hidden'}>${esc(p.ru)}</p></div><div class="sw-block"><h3>1. Разбираем слова</h3><p>Послушай каждую смысловую часть и повтори за учителем или озвучкой.</p><div class="sw-grid">${p.words.map(([en,ru,e])=>`<div class="sw-word"><span aria-hidden="true">${e||'🔤'}</span><strong lang="${p.spanish?'es':'en'}">${esc(en)}</strong><small>${esc(ru)}</small>${p.spanish?`<button class="btn small" data-action="song-spanish" data-word="${esc(en)}">🔊 Послушать</button>`:speakBtn(en,'Послушать','btn small')}</div>`).join('')}</div></div><div class="sw-note"><h3>2. Что это значит в песне?</h3><p>${esc(p.note)}</p><p><strong>Действие:</strong> ${esc(p.action||'Повтори фразу.')}</p>${p.practice?`<p><b lang="en">${esc(p.practice)}</b> — ${esc(p.practiceRu)} ${speakBtn(p.practice)}</p>`:''}</div><div class="sw-block"><h3>3. Забей гол!</h3><p>${esc(p.question)}</p><div class="sw-actions">${p.options.map((op,i)=>`<button class="btn outline ${chosen===i?(ok?'sw-ok':'sw-no'):''}" data-action="song-answer" data-answer="${i}" aria-pressed="${chosen===i}">${esc(op)}</button>`).join('')}</div><p class="sw-feedback" role="status">${chosen===undefined?'Выбери один ответ.':ok?'⚽ Го-о-ол! Отлично!':'Попробуй ещё: '+esc(p.help||'посмотри на слова.')}</p></div>${songMode==='full'?songPractice(p):''}${songMode==='core'?`<div class="sw-block"><h3>Хлопни в ритме!</h3><p>Нажми мяч четыре раза, как будто хлопаешь в такт.</p><button class="beat-btn" data-action="song-beat" aria-label="Хлопок">⚽ ${songBeat%4===0&&songBeat>0?'🎉':songBeat%4+' / 4'}</button></div>`:''}<div class="sw-actions sw-nav">${songStep>0?btn('song-prev','← Назад','btn outline'):''}<button class="btn" data-action="song-next" ${ok?'':'disabled'}>${songStep===total-1?'К аудированию 🎧':'Следующий шаг →'}</button></div></section>`:listening;
 return `<style>
.mode-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}.mode-card{border:1px solid #cfe2d4;border-radius:16px;background:#f3f8f3;padding:16px;display:grid;gap:10px;align-content:start}.mode-card>span{font-size:42px}.mode-card p{line-height:1.4}.mode-card .btn{width:100%;justify-content:center}.beat-btn{border:2px solid #65a87c;background:#e1f6e5;color:#164a2b;border-radius:20px;min-height:72px;font-size:30px;font-weight:800;cursor:pointer}.beat-btn:active{transform:scale(.97)}
.chant-line{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;align-items:baseline}.chant-comma{margin-left:-4px}.chant-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}.chant-card{padding:13px;border:1px solid #cfe2d4;border-radius:14px;background:#f6faf6;display:grid;gap:7px;align-content:start}.chant-heading{display:flex;align-items:center;gap:10px}.chant-flag{font-size:35px}.chant-heading strong{display:block;font-size:23px}.chant-heading small{font-size:12px}.chant-reading{font-weight:600;color:#205d36}.chant-note{font-size:13px;color:#496452}.chant-link{font-size:13px;color:#205d36;text-decoration:underline;overflow-wrap:anywhere}.chant-slots{display:flex;flex-wrap:wrap;gap:6px;min-height:44px}.chant-slots span{min-width:55px;flex:1;padding:10px 6px;text-align:center;border:1px dashed #9ab5a3;border-radius:9px;color:#496452}.chant-slots .filled{background:#dff4e3;border-style:solid;color:#173b29;font-weight:700}@media(max-width:480px){.chant-grid{grid-template-columns:1fr}}
.sw-extra{padding:12px;border:1px solid #cfe2d4;border-radius:12px}.sw-extra summary{cursor:pointer;font-weight:700}.sw-extra[open] h3{margin:12px 0 8px}.sw-intro{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin:0 0 16px}.sw-intro h1{font-size:clamp(28px,6vw,46px);margin:4px 0}.sw-intro p{margin:0}.sw-card{background:#fff;color:#173b29;border:1px solid #d5e5da;border-radius:20px;padding:clamp(14px,3vw,26px);display:grid;gap:18px}.sw-card h2,.sw-card h3,.sw-card p{margin:0}.sw-progress{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:12px 0}.sw-progress progress{flex:1;min-width:100px;height:12px;accent-color:#248044}.sw-progress strong{color:inherit}.sw-step{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-weight:800;font-size:14px;color:#22653e}.sw-phrase{text-align:center;background:#edf7ef;padding:18px 10px;border-radius:16px;display:grid;justify-items:center;gap:9px}.sw-phrase h2{font-size:clamp(25px,6vw,44px);line-height:1.15;overflow-wrap:anywhere}.sw-phrase small{color:#38664b}.sw-big{font-size:46px;line-height:1}.sw-translation{font-size:20px;font-weight:700;color:#205d36}.sw-block{display:grid;gap:10px}.sw-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:10px}.sw-word{display:grid;justify-items:center;gap:5px;text-align:center;padding:12px 7px;border-radius:14px;border:1px solid #cfe2d4;background:#f6faf6;color:#173b29;min-width:0}.sw-word>span{font-size:30px}.sw-word strong{font-size:22px;overflow-wrap:anywhere}.sw-word small{font-size:13px;overflow-wrap:anywhere}.sw-word[aria-pressed=true]{background:#dff4e3;border-color:#25914c}.sw-note{background:#f3f7ef;border-left:4px solid #76a953;padding:12px 14px;border-radius:10px;display:grid;gap:6px}.sw-actions{display:flex;flex-wrap:wrap;gap:10px}.sw-actions .btn{flex:1;justify-content:center;text-align:center;white-space:normal;min-width:110px}.sw-actions .btn:disabled{opacity:.45;cursor:not-allowed}.sw-actions .sw-ok{background:#d9f6df!important;color:#125a30!important;border-color:#228745!important}.sw-actions .sw-no{background:#fde8e8!important;color:#913232!important;border-color:#c77171!important}.sw-feedback{min-height:1.5em;font-weight:700}.sw-nav{padding-top:12px;border-top:1px solid #d5e5da}.sw-finish>.sw-big{text-align:center}.sw-finish h2{text-align:center}.sw-resetbar{margin:18px 0 0;padding:14px;border:1px solid #cfe2d4;border-radius:14px;display:grid;gap:8px;justify-items:center;text-align:center}.sw-resetbar .btn{width:100%;max-width:380px;justify-content:center;min-height:44px}.sw-resetbar small{font-size:13px;color:inherit}.sw-foot{margin:12px 0;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:13px}.sw-foot a{color:inherit;text-decoration:underline}@media(max-width:480px){.sw-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.sw-intro>a{width:100%;justify-content:center}.sw-card{gap:14px}.sw-word strong{font-size:20px}}
</style>${intro}<div class="sw-progress"><strong>⚽ Голы: ${score} / ${total}</strong><progress max="${total}" value="${score}" aria-label="Прогресс урока"></progress><span>${progress}%</span></div>${stage}<div class="sw-resetbar"><button class="btn outline" data-action="song-reset">${icon("reset")} Сбросить весь урок</button><small>Все ответы, голы и задания урока будут обнулены.</small></div><div class="sw-foot"><a href="${SONG_LYRICS}" target="_blank" rel="noopener noreferrer">Текст и русский перевод · Lyrsense ↗</a><button class="text-btn" data-action="nav" data-to="home">На главную</button></div>`;
}

function render(){const r=route();$('#app').innerHTML=shell(r.page==='home'?home():r.page==='mission'?mission(r):r.page==='warmup'?warmup():r.page==='football'?football():r.page==='song'?songLesson():r.page==='quiz'?quizView():passport(),r);document.title=(r.m?r.m.title:({home:'Мой сезон',warmup:'Разминка',football:'Футбольный клуб',song:'Английский по песне',quiz:'Серия пенальти',passport:'Мой паспорт'})[r.page])+' · Reading Arena';if(r.page==='mission'&&r.tab==='read')setupCanvas(r.m);save()}
let audioCtx;
function audio(){try{audioCtx??=new(window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();return audioCtx}catch{return null}}
function effect(kind='goal'){if(!state.effects)return;let a=audio();if(!a)return;let t=a.currentTime;const tone=(freq,start,dur,vol=.07,type='sine')=>{let o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(vol,start+.02);g.gain.exponentialRampToValueAtTime(.001,start+dur);o.connect(g);g.connect(a.destination);o.start(start);o.stop(start+dur+.03)};if(kind==='goal'){[523.25,659.25,783.99,1046.5].forEach((n,i)=>tone(n,t+i*.12,.45,.065,'triangle'));let dur=3,b=a.createBuffer(1,a.sampleRate*dur,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(.5+.5*Math.sin(i/a.sampleRate*25));let s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=1000;f.Q.value=.35;g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.13,t+.25);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(a.destination);s.start(t);for(let i=0;i<26;i++){let at=t+.12+i*.105+Math.random()*.07,clap=a.createBuffer(1,Math.floor(a.sampleRate*.075),a.sampleRate),samples=clap.getChannelData(0);for(let j=0;j<samples.length;j++)samples[j]=(Math.random()*2-1)*Math.exp(-j/(a.sampleRate*.013));let cs=a.createBufferSource(),cg=a.createGain(),cf=a.createBiquadFilter();cs.buffer=clap;cf.type='bandpass';cf.frequency.value=1700+Math.random()*1300;cg.gain.value=.18;cs.connect(cf);cf.connect(cg);cg.connect(a.destination);cs.start(at)}if('speechSynthesis'in window){speechSynthesis.cancel();let u=new SpeechSynthesisUtterance('Го-о-ол!');u.lang='ru-RU';u.rate=.9;u.volume=.75;let voice=speechSynthesis.getVoices().find(v=>v.lang.startsWith('ru'));if(voice)u.voice=voice;speechSynthesis.speak(u)}}else if(kind==='good'){tone(660,t,.15,.05);tone(880,t+.1,.2,.05)}else{tone(392,t,.25,.045,'triangle');tone(330,t+.2,.28,.045,'triangle');tone(262,t+.42,.55,.045,'triangle')}}
// Use a British English voice consistently; do not silently use a Russian voice.
function britishVoice(){const voices=speechSynthesis.getVoices();return voices.filter(v=>/^en[-_]GB$/i.test(v.lang)).sort((a,b)=>voiceRank(b)-voiceRank(a))[0]||null}
function voiceRank(v){return (/natural|neural|premium|enhanced/i.test(v.name)?100:0)+(/google uk english|daniel|serena|kate|oliver|sonia|ryan/i.test(v.name)?20:0)+(v.localService?5:0)}
if('speechSynthesis' in window){speechSynthesis.getVoices();speechSynthesis.addEventListener('voiceschanged',()=>speechSynthesis.getVoices())}
function speak(str){if(!('speechSynthesis'in window)){toast('Озвучка недоступна в этом браузере. Попробуй Chrome, Edge или Safari.');return}
 const text=String(str).trim();if(!text)return;
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-GB';u.rate=state.slow?.82:.94;u.pitch=1;u.volume=1;
 const voice=britishVoice();if(voice)u.voice=voice;
 u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))toast('Не удалось включить британскую озвучку. Проверь английский голос в настройках устройства.')};
 announce('Слушаем: '+text);speechSynthesis.speak(u)
}
function matchReaction(msg,miss=false){
 const dialog=$('#goal-dialog'),panel=dialog.querySelector('.celebration'),layer=panel.querySelector('.confetti');
 dialog.classList.toggle('miss-reaction',miss);
 panel.querySelector('.eyebrow').textContent=miss?'НЕ СДАВАЙСЯ!':'СТАДИОН ЛИКУЕТ!';
 $('#goal-title').textContent=miss?'Ах, промах!':'Го-о-ол!';
 $('#goal-message').textContent=msg;
 layer.innerHTML=miss?'<span class="miss-face" aria-hidden="true">😢</span>':Array.from({length:110},(_,i)=>`<i style="--x:${Math.random()*100}vw;--drift:${Math.random()*180-90}px;--spin:${360+Math.random()*900}deg;--delay:${Math.random()*.65}s;--duration:${2.2+Math.random()*.8}s;--color:${['#f9df58','#fff','#a9ed58','#34c979','#ff9d49','#8edfff'][i%6]};--size:${5+Math.random()*9}px"></i>`).join('')+'<span class="firework fw1"></span><span class="firework fw2"></span><span class="firework fw3"></span>';
 dialog.showModal();announce((miss?'Мимо! ':'Гол! ')+msg);
}
function celebrate(msg,key){if(key)state.wins[key]=true;save();effect('goal');matchReaction(msg)}
function missReaction(q){effect('miss');matchReaction('Рядом было с девяткой! '+q.word+' — '+q.ru+'. Следующий удар — новый шанс!',true)}
function soundExample(sound,m,phonetic=''){const fallback={a:'at',e:'pen',i:'sit',o:'hot',u:'cup',a_e:'cake',i_e:'time',o_e:'home',u_e:'cute',oo:phonetic==='/ʊ/'?'book':'room',st:'stand',sp:'sport',sw:'swim',fr:'frog',mp:'jump',nd:'hand',ee:'see',ea:'meat',ai:'train',ay:'play',oa:'boat',ar:'car',or:'horse',ir:'bird',ur:'purple',ow:'cow',ou:'house',oy:'boy',igh:'night',ck:'duck',ng:'sing',ll:'bell',ss:'miss',sh:'fish',ch:'chips',th:'thin'};const word=fallback[sound]||examples[sound]?.[0]||m.vocab.find(v=>v.word.includes(sound))?.word||m.vocab[0].word;$('#sound-example').textContent='Слово с этим звуком или сочетанием: '+word;speak(word)}
function rerenderWithFocus(el){const action=el.dataset.action,word=el.dataset.word,key=el.dataset.key;render();let selector=`[data-action="${action}"]`;if(word)selector+=`[data-word="${CSS.escape(word)}"]`;if(key)selector+=`[data-key="${CSS.escape(key)}"]`;$(selector)?.focus({preventScroll:true})}
document.addEventListener('click',event=>{if(event.target.closest('.skip')){event.preventDefault();$('#main').focus();return}const el=event.target.closest('[data-action]');if(!el||el.disabled)return;const a=el.dataset.action,r=route(),m=r.m,p=m?prog(m.id):null;switch(a){case'nav':if(el.dataset.to!==location.hash.slice(1)){blendPick=[];blendFeedback=''}go(el.dataset.to);break;case'menu':$('#sidebar').classList.toggle('open');$('.mobile-overlay').classList.toggle('show');el.setAttribute('aria-expanded',$('#sidebar').classList.contains('open'));break;case'close-menu':$('#sidebar').classList.remove('open');$('.mobile-overlay').classList.remove('show');$('.mobile-menu').setAttribute('aria-expanded','false');break;case'effects':state.effects=!state.effects;save();rerenderWithFocus(el);toast(state.effects?'Эффекты включены. Приятной игры!':'Эффекты выключены. Озвучка слов остаётся доступной.');break;case'speak':speak(el.dataset.text);break;case'letter-example':activeExample=el.dataset.letter;render();$(`[data-letter="${activeExample}"]`).focus({preventScroll:true});break;case'warmup-mark':state.warmup[el.dataset.word]=!state.warmup[el.dataset.word];save();rerenderWithFocus(el);break;case'mark':if(!p)break;p[el.dataset.kind][el.dataset.word]=!p[el.dataset.kind][el.dataset.word];save();rerenderWithFocus(el);break;case'round':p.rounds[el.dataset.key]=!p.rounds[el.dataset.key];save();rerenderWithFocus(el);break;case'blend':{let [left,target]=m.blend.split('→').map(x=>x.trim()),tokens=left.split('·').map(x=>x.trim()),idx=Number(el.dataset.index);if(blendPick.includes(idx))break;if(tokens[idx]!==tokens[blendPick.length]){blendFeedback='Попробуй ещё: начни с первого звука в слове '+target+'.';effect('miss')}else{blendPick.push(idx);blendFeedback='';if(blendPick.length===tokens.length){p.blend=true;blendFeedback='Слово собрано! '+target+' — отлично!';effect('good')}}render();break}case'blend-reset':p.blend=false;blendPick=[];blendFeedback='';render();break;case'blend-clear':blendPick=[];blendFeedback='';render();break;case'sound-example':soundExample(el.dataset.sound,m,el.dataset.phonetic);break;case'answer':{const idx=Number(el.dataset.answer),already=p.understood;p.answer=idx;p.understood=idx===m.answer;save();render();if(p.understood&&!already)celebrate('Текст понят правильно. Отличное чтение!','reading-'+m.id);else if(!p.understood)effect('miss');break}case'color':drawColor=el.dataset.color;document.querySelectorAll('.color-btn').forEach(b=>{b.classList.toggle('selected',b.dataset.color===drawColor);b.setAttribute('aria-pressed',b.dataset.color===drawColor)});break;case'clear-drawing':p.drawing='';save();render();break;case'notebook':p.notebook=!p.notebook;save();rerenderWithFocus(el);break;case'finish':if(p.complete){go(m.id<14?'mission/'+(m.id+1)+'/lab':'passport');break}if(missing(m,p).length||!p.penalty){toast('Сначала заверши все задания миссии и серию пенальти.');break}p.complete=true;save();render();celebrate('Миссия «'+m.title+'» пройдена. Ещё одна победа в твоём сезоне!','mission-'+m.id);break;case'start-quiz':startQuiz(m||null);break;case'quiz-answer':{if(!quiz||quiz.missionId!==(m?.id??null)||quiz.index>=quiz.questions.length||quiz.chosen!==null)break;let q=quiz.questions[quiz.index],idx=Number(el.dataset.answer);quiz.chosen=idx;quiz.correct=q.options[idx]===q.ru;if(quiz.correct)quiz.score++;render();if(quiz.correct)celebrate(q.word+' — '+q.ru+'. Точно в ворота!',(m?'penalty-'+m.id+'-':'football-')+q.word);else missReaction(q);break}case'quiz-next':if(!quiz||quiz.missionId!==(m?.id??null)||quiz.chosen===null||quiz.index>=quiz.questions.length)break;quiz.index++;quiz.chosen=null;quiz.correct=false;if(m&&quiz.index===quiz.questions.length){p.penalty={best:Math.max(p.penalty?.best||0,quiz.score),total:quiz.questions.length,last:quiz.score};save()}render();window.scrollTo(0,0);break;case'song-start':songMode=['core','medium','full'].includes(el.dataset.mode)?el.dataset.mode:'core';songStarted=true;songStep=0;songAnswers={};songReveal={};songNames={};songFlags={};chantOrder=[];chantWrong=false;songExtra={};songChantSeen={};songBeat=0;songFlagChoice=null;songListen=0;songListenChoice=null;songListenPlayed=false;render();window.scrollTo(0,0);break;case'song-listen-play':{const q=songListening()[songListen];if(!q)break;songListenPlayed=true;render();speak(q.word);break}case'song-listen-answer':{const q=songListening()[songListen],i=Number(el.dataset.answer);if(!q||!songListenPlayed||!q.opts[i])break;songListenChoice=i;effect(i===q.a?'good':'miss');render();break}case'song-listen-next':{const q=songListening()[songListen];if(!q||songListenChoice!==q.a)break;songListen++;songListenChoice=null;songListenPlayed=false;render();window.scrollTo(0,0);break}case'song-flag-choice':songFlagChoice=Number(el.dataset.answer);effect(songFlagChoice===1?'good':'miss');render();break;case'song-extra':songExtra[songStep]=el.dataset.word;render();break;case'song-beat':songBeat++;effect('good');render();break;case'song-spanish':{if(!('speechSynthesis' in window)){toast('Озвучка недоступна');break}const voice=speechSynthesis.getVoices().find(v=>v.lang.startsWith('es'));if(!voice){toast('Установи испанский голос или послушай клип.');break}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(el.dataset.word);u.lang=voice.lang;u.voice=voice;u.rate=.8;speechSynthesis.speak(u);break}case'chant-speak':{const i=Number(el.dataset.index);if(i>=0){songChantSeen[i]=true;render()}chantSpeak(i);break}case'chant-pick':{const i=Number(el.dataset.index);if(chantOrder.includes(i)||!CHANT[i])break;if(i===chantOrder.length){chantOrder.push(i);chantWrong=false;effect('good')}else{chantWrong=true;effect('miss')}render();break}case'chant-reset':chantOrder=[];chantWrong=false;render();break;case'song-answer':{const q=activeSongStep(),j=Number(el.dataset.answer);if(!q||!q.options[j])break;songAnswers[songStep]=j;effect(j===q.answer?'good':'miss');render();document.querySelector('[data-action="song-answer"][data-answer="'+j+'"]')?.focus({preventScroll:true});break}case'song-reveal':songReveal[songStep]=!songReveal[songStep];render();document.querySelector('[data-action="song-reveal"]')?.focus({preventScroll:true});break;case'song-next':if(songStep<songRoute().length&&songAnswers[songStep]===activeSongStep().answer&&(!activeSongStep().multilingual||chantOrder.length===CHANT.length)){songStep++;songBeat=0;render();window.scrollTo(0,0);$('#main').focus({preventScroll:true})}break;case'song-prev':songStep=Math.max(0,songStep-1);render();window.scrollTo(0,0);$('#main').focus({preventScroll:true});break;case'song-name':case'song-flag':{const i=Number(el.dataset.index),target=a==='song-name'?songNames:songFlags;target[i]=!target[i];render();document.querySelector('[data-action="'+a+'"][data-index="'+i+'"]')?.focus({preventScroll:true});break}case'song-reset':if(songStarted&&!window.confirm('Сбросить все ответы и начать урок заново?'))break;if('speechSynthesis' in window)speechSynthesis.cancel();songMode='core';songStep=0;songAnswers={};songReveal={};songNames={};songFlags={};chantOrder=[];chantWrong=false;songExtra={};songChantSeen={};songBeat=0;songFlagChoice=null;songStarted=false;songListen=0;songListenChoice=null;songListenPlayed=false;render();window.scrollTo(0,0);$('#main').focus({preventScroll:true});break;case'print':window.print();break}});
document.addEventListener('input',e=>{if(e.target.id==='player-name'){state.name=e.target.value.slice(0,35);save();$('.player-avatar').textContent=(state.name||'И')[0].toUpperCase()}});
$('#close-goal').addEventListener('click',()=>{$('#goal-dialog').close();render()});
$('#goal-dialog').addEventListener('click',e=>{if(e.target===$('#goal-dialog')){$('#goal-dialog').close();render()}});
window.addEventListener('hashchange',()=>{if('speechSynthesis'in window)speechSynthesis.cancel();blendPick=[];blendFeedback='';render();window.scrollTo(0,0);$('#main').focus({preventScroll:true})});
function setupCanvas(m){const c=$('#drawing'),ctx=c.getContext('2d'),p=prog(m.id);let drawing=false,last=null,pendingImage=false;if(p.drawing){pendingImage=true;const image=new Image();image.onload=()=>{ctx.drawImage(image,0,0,c.width,c.height);pendingImage=false};image.onerror=()=>pendingImage=false;image.src=p.drawing}function point(e){const rect=c.getBoundingClientRect();return {x:(e.clientX-rect.left)*c.width/rect.width,y:(e.clientY-rect.top)*c.height/rect.height}}function saveDrawing(){p.drawing=c.toDataURL('image/png');save();const btn=$('[data-action="finish"]');if(btn){btn.disabled=missing(m,p).length>0;const info=$('.finish-card p');info.textContent=missing(m,p).length?'Осталось: '+missing(m,p).join('; ')+'.':'Всё готово. Забирай свою победу!'}}c.addEventListener('pointerdown',e=>{if(pendingImage)return;drawing=true;last=point(e);c.setPointerCapture(e.pointerId);ctx.fillStyle=drawColor;ctx.beginPath();ctx.arc(last.x,last.y,3,0,Math.PI*2);ctx.fill()});c.addEventListener('pointermove',e=>{if(!drawing)return;const pos=point(e);ctx.strokeStyle=drawColor;ctx.lineWidth=6;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(pos.x,pos.y);ctx.stroke();last=pos});const end=()=>{if(!drawing)return;drawing=false;saveDrawing()};c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);c.addEventListener('lostpointercapture',end)}
render();
