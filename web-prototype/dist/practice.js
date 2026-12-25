// Learning practice controller. Uses fixed answers, never a model grader.
(() => {
  'use strict';
  const bank=window.PRACTICE_BANK, app=document.getElementById('app');
  const key='zhixu-aipm-practice-v1';
  const byId=Object.fromEntries(bank.questions.map(q=>[q.id,q]));
  const topicById=Object.fromEntries(bank.topics.map(t=>[t.id,t]));
  const articleByPath=Object.fromEntries(bank.provenance.articles.map(a=>[a.path,a]));
  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let canStore=true, state=load(), notice='';
  function load(){
    const empty={version:1,sessions:[],activeId:null,size:6};
    try{
      const raw=localStorage.getItem(key);if(!raw)return empty;
      const data=JSON.parse(raw);if(data.version!==1||!Array.isArray(data.sessions))return empty;
      data.sessions=data.sessions.filter(s=>s&&typeof s.id==='string'&&Array.isArray(s.ids)&&s.ids.length&&new Set(s.ids).size===s.ids.length&&s.ids.every(id=>byId[id])&&s.bankVersion===bank.version);
      for(const s of data.sessions){s.answers=s.answers&&typeof s.answers==='object'?s.answers:{};for(const id of s.ids){if(!Number.isInteger(s.answers[id])||s.answers[id]<0||s.answers[id]>=byId[id].options.length)delete s.answers[id];}s.submitted=s.submitted===true&&s.ids.every(id=>s.answers[id]!==undefined);}
      return {...empty,...data};
    }catch{canStore=false;return empty;}
  }
  function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch{canStore=false;}}
  const current=()=>state.sessions.find(s=>s.id===state.activeId);
  const completed=()=>state.sessions.filter(s=>s.submitted);
  function latest(){const map=new Map();for(const s of completed().slice().sort((a,b)=>(a.finishedOrder||0)-(b.finishedOrder||0)))for(const id of s.ids)map.set(id,s.answers[id]===byId[id].correct);return map;}
  const wrongIds=()=>[...latest()].filter(([,ok])=>!ok).map(([id])=>id);
  const shuffle=items=>{const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  function navigate(hash){if(location.hash===hash)draw();else location.hash=hash;}
  function draw(){app.innerHTML=render(location.hash.replace(/^#\/?/,''));app.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});}
  function start(chapter='all',topic='',mode='fresh'){
    const seen=latest(), wrong=new Set(wrongIds());
    let pool=bank.questions.filter(q=>(chapter==='all'||q.chapter===chapter)&&(!topic||q.topic===topic)&&(mode!=='wrong'||wrong.has(q.id)));
    if(!pool.length){notice='当前范围没有待复练错题。可以先做一轮练习。';draw();return;}
    const count=topic?pool.length:state.size==='all'?pool.length:Math.min(Number(state.size)||6,pool.length);
    pool=mode==='wrong'?shuffle(pool):shuffle(pool.filter(q=>!seen.has(q.id))).concat(shuffle(pool.filter(q=>seen.has(q.id))));
    const ids=pool.slice(0,count).map(q=>q.id);
    const session={id:Date.now()+'-'+Math.random().toString(36).slice(2),bankVersion:bank.version,chapter,topic,mode,ids,answers:{},seenBefore:Object.fromEntries(ids.map(id=>[id,seen.has(id)])),submitted:false,createdAt:new Date().toISOString(),finishedAt:null};
    state.sessions.push(session);state.activeId=session.id;notice='';save();navigate('#/practice/session');
  }
  function sourceLink(q){const a=articleByPath[q.source];return `<a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">${esc(a.title)}</a>`;}
  function attribution(){return `<div class="bank-attribution">依据 <a href="https://github.com/archlizheng/AIPM-Wiki" target="_blank" rel="noopener noreferrer">破壁BreakingWall · AIPM-Wiki</a> 改编 · <a href="#/sources">CC BY-NC-SA 4.0 · 修改与来源说明</a></div>`;}
  function warning(){return canStore?'':'<p class="storage-warning" role="status">浏览器无法保存扩展练习，关闭页面后可能丢失本轮记录。</p>';}
  function library(){
    const seen=latest(), wrong=wrongIds();
    const draft=state.sessions.slice().reverse().find(s=>!s.submitted);
    return `${warning()}<section class="bank-hero"><div class="eyebrow">AIPM LEARNING LAB</div><h1>把知识放进场景里，试一试。</h1><p>沿着学习路线、AI基础和产品技能，做一轮选择练习。答完后统一看解释与原文。</p><div class="bank-stats"><span><strong>${bank.questions.length}</strong> 道改编题</span><span><strong>${bank.topics.length}</strong> 个主题</span><span><strong>${seen.size}</strong> 道已作答</span><span><strong>${wrong.length}</strong> 道待复练</span></div>${attribution()}</section>
    <div class="bank-toolbar"><label for="practice-size">每轮题量</label><select id="practice-size"><option value="6" ${state.size==6?'selected':''}>6题 · 轻量练习</option><option value="12" ${state.size==12?'selected':''}>12题 · 集中练习</option><option value="all" ${state.size==='all'?'selected':''}>所选范围全部题目</option></select><button class="btn primary" data-p-action="start" data-chapter="all">综合练习</button><button class="btn secondary" data-p-action="wrong" ${wrong.length?'':'disabled'}>错题复练（${wrong.length}）</button>${draft?`<button class="text-btn" data-p-action="resume" data-session="${esc(draft.id)}">继续未提交的${draft.ids.length}题</button>`:''}</div>
    ${notice?`<p class="bank-notice" role="status">${esc(notice)}</p>`:''}<p class="bank-caption">优先抽取尚未作答的题；同轮不重复。每个主题可单独练3题。记录保存在当前浏览器。</p>
    <div class="bank-chapters">${bank.chapters.map(c=>{const qs=bank.questions.filter(q=>q.chapter===c.id),topics=bank.topics.filter(t=>t.chapter===c.id);return `<article class="bank-chapter"><div class="bank-chapter-head"><span class="chapter-code">${c.id}</span><span>${qs.length}题 · ${topics.length}主题</span></div><h2>${esc(c.title)}</h2><p>${esc(c.description)}</p><button class="btn secondary" data-p-action="start" data-chapter="${c.id}">练这一章</button><div class="bank-topic-list">${topics.map(t=>`<button class="bank-topic" data-p-action="topic" data-chapter="${c.id}" data-topic="${t.id}">${esc(t.title)}<span>3题</span></button>`).join('')}</div></article>`;}).join('')}</div>
    <div class="bank-quality"><h2>怎样读这份成绩</h2><p>这是固定答案的学习自测。首次作答与复练分开记录，题目分为理解、应用、边界判断；选对一次不直接等于掌握，也不代表模型评测或职业认证。</p><a href="#/sources">查看题目来源、许可与校订说明</a></div>${history()}`;
  }
  function history(){return state.sessions.length?`<section class="bank-history"><h2>扩展练习记录</h2>${state.sessions.slice().reverse().map(s=>{const n=s.ids.filter(id=>s.answers[id]===byId[id].correct).length;return `<article class="record-item"><div><h3>${s.chapter==='all'?'综合练习':esc(bank.chapters.find(c=>c.id===s.chapter)?.title||'主题练习')}${s.topic?' · '+esc(topicById[s.topic].title):''}</h3><p>${s.submitted?`${n}/${s.ids.length} 题选择正确`:`草稿 · ${Object.keys(s.answers).length}/${s.ids.length} 已选择`} · ${s.mode==='wrong'?'错题复练':'常规练习'}</p></div><button class="btn secondary" data-p-action="resume" data-session="${esc(s.id)}">${s.submitted?'查看本轮':'继续作答'}</button></article>`;}).join('')}</section>`:'';}
  function sessionPage(){
    const s=current();if(!s)return library();
    const score=s.ids.filter(id=>s.answers[id]===byId[id].correct).length;
    const fresh=s.ids.filter(id=>!s.seenBefore[id]), review=s.ids.filter(id=>s.seenBefore[id]);
    const groupScore=ids=>`${ids.filter(id=>s.answers[id]===byId[id].correct).length}/${ids.length}`;
    return `${warning()}<div class="breadcrumb"><a href="#/practice">扩展练习库</a><span>本轮${s.ids.length}题</span></div><section class="practice-session"><div class="eyebrow">${s.submitted?'本轮回顾':'段末统一确认'}</div><h1>${s.submitted?'把结果，接回知识点。':'按你的理解，选一选。'}</h1><p>${s.submitted?'下面显示本轮固定答案、解释和原文链接。':'全部选完再提交；解释在本轮提交后展开。可以随时保存退出。'}</p>
    ${s.submitted?`<div class="practice-result"><strong>${score}<small> / ${s.ids.length}</small></strong><span>本轮选择正确</span><div>首次作答 ${fresh.length?groupScore(fresh):'无'} · 复练 ${review.length?groupScore(review):'无'}</div></div><div class="topic-breakdown">${[...new Set(s.ids.map(id=>byId[id].topic))].map(t=>{const ids=s.ids.filter(id=>byId[id].topic===t);return `<span>${esc(topicById[t].title)} ${groupScore(ids)}</span>`;}).join('')}</div>`:`<div class="practice-progress" id="practice-progress">已选择 ${Object.keys(s.answers).length}/${s.ids.length} · 首次作答题 ${fresh.length} · 复练题 ${review.length}</div>`}
    ${s.ids.map((id,i)=>{const q=byId[id];return `<fieldset class="quiz-question" id="bank-q-${i}"><legend><span class="question-number">${i+1}</span>${esc(q.stem)}</legend><div class="question-meta">${q.chapter} · ${esc(topicById[q.topic].title)} · ${esc(q.kind)}${s.seenBefore[id]?' · 复练':''}</div><div class="choice-list">${q.options.map((o,j)=>`<label class="choice ${s.submitted?(j===q.correct?'correct':s.answers[id]===j?'incorrect':''):''}"><input type="radio" name="bank-${id}" data-p-question="${id}" value="${j}" ${s.answers[id]===j?'checked':''} ${s.submitted?'disabled':''}><span><b>${'ABCD'[j]}</b>${esc(o)}</span>${s.submitted&&j===q.correct?'<em>正确选项</em>':''}</label>`).join('')}</div>${s.submitted?`<div class="choice-feedback ${s.answers[id]===q.correct?'positive':''}"><strong>${s.answers[id]===q.correct?'这题选对了':'这题再看一眼'}</strong><p>${esc(q.explanation)}</p><p>原文：${sourceLink(q)}</p></div>`:''}</fieldset>`;}).join('')}
    <div class="lesson-actions">${s.submitted?'<button class="btn primary" data-p-action="library">返回练习库</button><button class="btn secondary" data-p-action="wrong">继续错题复练</button>':`<button class="text-btn" data-p-action="library">保存并退出</button><button class="btn primary" data-p-action="submit" ${s.ids.every(id=>s.answers[id]!==undefined)?'':'disabled'}>提交本轮，查看解释</button>`}</div>${attribution()}<p class="check-note">本轮记录的是选择表现，首次和重复作答分别计数。题库未经外部效度验证。</p></section>`;
  }
  function sourcesPage(){
    const p=bank.provenance;
    return `<section class="source-page"><div class="eyebrow">透明的来源与修改记录</div><h1>题目从哪里来</h1><p>扩展练习依据 <a href="${p.repository}" target="_blank" rel="noopener noreferrer">${esc(p.author)} · AIPM-Wiki</a> 的00学习路线、01 AI基础知识、02 AI PM核心技能改编。</p><div class="source-license"><h2>CC BY-NC-SA 4.0</h2><p>允许在遵守署名、非商业使用、相同方式共享等条件下转载与改编。请保留原作与许可链接，并说明修改；商业使用需另行确认授权。</p><p><a href="${p.license_url}" target="_blank" rel="noopener noreferrer">阅读许可条款</a> · <a href="${p.original_license_url}" target="_blank" rel="noopener noreferrer">原仓库许可文件</a> · <a href="https://github.com/Zuozhitc/ai-learning-tutor/tree/main/content/aipm-wiki" target="_blank" rel="noopener noreferrer">下载改编题目与来源数据</a></p></div><h2>我们改动了什么</h2><p>${esc(p.changes)}</p><p>${esc(p.scope)}</p><p>当前为66道题、22个主题的学习自测；并非覆盖00—02的全部内容。仅引用所列文章的知识点，不搬运图片、外链书籍或04面试题。计算题使用虚构单价，不采用原文历史价目表作为当前事实。</p><h2>校订与边界</h2>${p.corrections.map(c=>`<p><strong>${esc(c.topic)}</strong>：${esc(c.description)} <a href="${c.verification_url}" target="_blank" rel="noopener noreferrer">核对依据</a></p>`).join('')}<p>原文是参考材料，不自动视为无误。题目、干扰项和解析尚待外部审题与学习者试用；分数不作为标准化能力认证或模型基准成绩。</p><h2>文章清单</h2><p>核验 ${p.checked_on} · 来源版本 <code>${p.revision.slice(0,12)}</code>。链接固定到该版本，便于复核。</p><ul class="source-articles">${p.articles.map(a=>`<li><span>${esc(a.path.split('/')[1].slice(0,2))}</span><a href="${a.url}" target="_blank" rel="noopener noreferrer">${esc(a.title)}</a></li>`).join('')}</ul><a class="btn secondary" href="#/practice">回到扩展练习</a></section>`;
  }
  function render(route){return route==='sources'?sourcesPage():route==='practice/session'?sessionPage():library();}
  app.addEventListener('click',event=>{
    const button=event.target.closest('[data-p-action]');if(!button||button.disabled)return;
    const action=button.dataset.pAction;
    if(action==='library'){save();navigate('#/practice');return;}
    if(action==='start'||action==='topic'){start(button.dataset.chapter||'all',button.dataset.topic||'');return;}
    if(action==='wrong'){start('all','','wrong');return;}
    if(action==='resume'){if(state.sessions.some(s=>s.id===button.dataset.session)){state.activeId=button.dataset.session;save();navigate('#/practice/session');}return;}
    if(action==='submit'){const s=current();if(!s||s.submitted||!s.ids.every(id=>Number.isInteger(s.answers[id])))return;const seen=latest();s.seenBefore=Object.fromEntries(s.ids.map(id=>[id,seen.has(id)]));s.finishedOrder=Math.max(0,...completed().map(x=>x.finishedOrder||0))+1;s.submitted=true;s.finishedAt=new Date().toISOString();save();draw();}
  });
  app.addEventListener('change',event=>{
    if(event.target.id==='practice-size'){state.size=event.target.value==='all'?'all':Number(event.target.value)===12?12:6;save();return;}
    if(!event.target.matches('[data-p-question]'))return;
    const s=current(), id=event.target.dataset.pQuestion, value=Number(event.target.value);
    if(!s||s.submitted||!s.ids.includes(id)||!Number.isInteger(value)||value<0||value>=byId[id].options.length)return;
    s.answers[id]=value;save();
    const submit=app.querySelector('[data-p-action="submit"]');if(submit)submit.disabled=!s.ids.every(id=>s.answers[id]!==undefined);
    const progress=document.getElementById('practice-progress');if(progress)progress.textContent=`已选择 ${Object.keys(s.answers).length}/${s.ids.length}`;
  });
  window.Practice={render,recordSummary:()=>`<section class="bank-record-link"><h2>扩展练习记录</h2><p>${completed().length}轮已提交 · ${latest().size}道已作答 · ${wrongIds().length}道待复练</p><a class="btn secondary" href="#/practice">查看题库与记录</a></section>`};
})();
