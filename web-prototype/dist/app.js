(() => {
  'use strict';
  const units = window.LESSONS;
  const quizzes = window.QUIZZES;
  const suggestions = window.QUESTION_SUGGESTIONS;
  const retrieval = window.QARetrieval.create(window.KNOWLEDGE);
  const app = document.getElementById('app');
  const key = 'zhixu-learning-prototype-v1';
  let storageAvailable = true;
  let toastTimer;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const arrow = '<span aria-hidden="true">↗</span>';
  const unitById = id => units.find(u => u.id === id);
  let state = load();
  const current = () => state.sessions.find(s => s.id === state.activeId);
  const ended = () => state.sessions.filter(s => s.stage === 'complete');
  const openNotes = () => state.sessions.flatMap(s => s.notes.filter(n => !n.resolved).map(n => ({...n, sessionId:s.id, unitId:s.unitId})));

  function load() {
    const blank = {version:1, sessions:[], activeId:null, qa:{draft:'',turns:[]}};
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return blank;
      const parsed = JSON.parse(raw);
      if (parsed.version !== 1 || !Array.isArray(parsed.sessions)) return blank;
      parsed.sessions = parsed.sessions.filter(s => typeof s.id === 'string' && unitById(s.unitId) && ['lesson','check','complete'].includes(s.stage));
      parsed.sessions.forEach(s => {
        s.understanding=s.understanding&&typeof s.understanding==='object'?Object.fromEntries(Object.entries(s.understanding).filter(([id,value])=>quizzes[s.unitId].some((_,i)=>id===s.unitId+':'+i)&&['helpful','term','connection','example'].includes(value))):{};
        s.answer = typeof s.answer === 'string' ? s.answer.slice(0,3000) : '';
        s.notes = Array.isArray(s.notes) ? s.notes.filter(n => n && typeof n.id === 'string' && typeof n.text === 'string') : [];
        s.checks = Array.isArray(s.checks) && s.checks.length === unitById(s.unitId).reference.length ? s.checks.map(Boolean) : unitById(s.unitId).reference.map(() => false);
        const questions=quizzes[s.unitId];
        s.choices=Array.isArray(s.choices)&&s.choices.length===questions.length?s.choices.map((x,i)=>Number.isInteger(x)&&x>=0&&x<questions[i].options.length?x:null):questions.map(()=>null);
        // Preserve old completed text/self-check records; drafts move to the choice checkpoint.
        if(s.quizVersion!==1 && s.stage!=='complete'){s.submitted=false;s.checks=questions.map(()=>false);s.quizVersion=1;}
      });
      parsed.qa=parsed.qa&&typeof parsed.qa==='object'?parsed.qa:blank.qa;
      parsed.qa.draft=typeof parsed.qa.draft==='string'?parsed.qa.draft.slice(0,500):'';
      parsed.qa.turns=Array.isArray(parsed.qa.turns)?parsed.qa.turns.filter(t=>t&&typeof t.question==='string'&&t.question.length<=500).slice(-12):[];
      return parsed;
    } catch { storageAvailable = false; return blank; }
  }
  function save() {
    try { localStorage.setItem(key, JSON.stringify(state)); }
    catch { storageAvailable = false; }
  }
  function toast(text) {
    const box = document.getElementById('toast');
    box.textContent = text; box.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => box.classList.remove('show'), 2400);
  }
  function go(hash) {
    if (location.hash === hash) render(); else location.hash = hash;
  }
  function begin(unitId, force = false) {
    const u = unitById(unitId); if (!u) return;
    let s = force ? null : state.sessions.slice().reverse().find(s => s.unitId === unitId && s.stage !== 'complete');
    if (!s) {
      s = {id:crypto.randomUUID ? crypto.randomUUID() : Date.now()+'-'+Math.random().toString(36).slice(2), unitId, stage:'lesson', answer:'', submitted:false,
        checks:u.reference.map(() => false), choices:quizzes[unitId].map(()=>null), quizVersion:1, notes:[], noteDraft:'', help:false, assistanceUsed:false, createdAt:new Date().toISOString(), completedAt:null, outcome:null};
      state.sessions.push(s);
    }
    state.activeId = s.id; save(); go('#/learn/'+unitId);
  }
  function statusLabel(s) {
    if (!s || s.stage !== 'complete') return '进行中';
    return {self_checked:'已结束 · 旧版自查',choices_correct:'已结束 · 本轮全对',needs_review:'已结束 · 待复查',skipped:'已结束 · 跳过练习'}[s.outcome] || '已结束';
  }
  function warning() { return storageAvailable ? '' : '<div class="storage-warning" role="status">浏览器暂时无法保存进度；本次内容仅在当前页面保留。</div>'; }
  function formatDate(iso) {
    const date = new Date(iso); return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('zh-CN',{month:'long',day:'numeric'});
  }
  function home() {
    const draft = state.sessions.slice().reverse().find(s => s.stage !== 'complete');
    const suggestion = draft ? unitById(draft.unitId) : units.find(u => !ended().some(s => s.unitId === u.id)) || units[0];
    return `${warning()}<section class="hero" aria-labelledby="home-heading"><div>
      <div class="eyebrow">快速入门 · 3节基础短课</div>
      <h1 id="home-heading">每次只弄清<br><em>一个问题。</em></h1>
      <p class="lead">3节基础短课，先弄清分类、回归与聚类。<br>读例子、做选择；有疑问时，随时打开知识问答。</p>
      <button class="btn primary" data-action="start" data-unit="${suggestion.id}">${draft?'继续入门短课':'开始第一节短课'} ${arrow}</button>
      <p class="hero-note">${draft ? '接着上次的位置，按自己的节奏继续。' : '先听完一段，再确认理解。不用急着一路往前。'}</p>
    </div><div class="concept-board" aria-label="从问题到概念，再到应用的学习路径"><div class="board-top"><span>让理解，一点点连起来</span><span>01 — 03</span></div><div class="board-map">
      <div class="map-node"><b>01</b><span>从一个具体问题出发</span></div><div class="map-node"><b>02</b><span>看清概念之间的联系</span></div><div class="map-node"><b>03</b><span>选一选，再问清楚</span></div>
    </div><div class="board-note">QUESTION → UNDERSTANDING</div></div></section>
    <section class="overview-bar" aria-label="学习概览"><span class="overview-label">你的学习，按自己的节奏。</span><div class="stats"><span><strong>${ended().length}</strong> 已结束练习</span><span><strong>${state.sessions.filter(s=>s.stage!=='complete').length}</strong> 进行中</span><span><strong>${openNotes().length}</strong> 待处理问题</span></div></section>
    <section class="bank-entry"><div><div class="eyebrow">系统学习 · 22个主题</div><h2>从三个概念，走向更完整的AI产品知识。</h2><p>22个主题短读 · 每个主题3张卡、3道题。先理解知识与连接，再用练习确认。</p></div><a class="btn primary" href="#/practice">进入系统学习</a></section>
    <section id="units" aria-labelledby="units-heading"><div class="section-heading"><div><div class="eyebrow">从这里开始</div><h2 id="units-heading">三个单元，连起基础概念</h2></div><p>每个单元围绕一个小目标</p></div><div class="courses">${units.map(u=>{
      const active = state.sessions.slice().reverse().find(s=>s.unitId===u.id && s.stage!=='complete');
      const last = state.sessions.slice().reverse().find(s=>s.unitId===u.id && s.stage==='complete');
      const badge = active?'进行中':last?['choices_correct','self_checked'].includes(last.outcome)?'已练习':'待复查':'尚未开始';
      return `<article class="course"><div class="course-top"><span class="course-number">${u.number}</span><span class="badge ${active||last?'green':''}">${badge}</span></div><h3>${esc(u.title)}</h3><p>${esc(u.description)}</p><div class="tags">${u.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div><div class="course-bottom"><span>讲解 · 理解确认 · 回顾</span><button class="text-btn" data-action="start" data-unit="${u.id}">${active?'继续学习':last?'再学一次':'开始学习'} ↗</button></div></article>`;
    }).join('')}</div></section>
    <section class="principles" aria-label="学习方式"><div class="principle"><span class="symbol">1</span><div><b>先把主线讲完整</b><p>围绕当前目标，讲完一段再确认。</p></div></div><div class="principle"><span class="symbol">＋</span><div><b>衍生问题先留住</b><p>先记下来，之后由你选择是否展开。</p></div></div><div class="principle"><span class="symbol">✓</span><div><b>随时提问，按需展开</b><p>点选问题，查看解答与教材依据。</p></div></div></section>`;
  }
  function sources(u) {
    return `<details class="source-details"><summary>查看学习依据 ＋</summary>${u.sources.map(s=>`<a href="${s.url}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ↗</a>`).join('')}</details>`;
  }
  function sidebar(u,s) {
    return `<aside class="learning-aside" aria-label="本轮目标与待处理问题"><section class="side-card"><div class="side-kicker">YOUR FOCUS</div><h2>本轮只弄清这一点</h2><p class="goal-title">${esc(u.goal)}</p></section>
    <section class="side-card notes-box"><div class="side-kicker">SAVE IT FOR LATER</div><h2>稍后再问 <span class="muted small">${s.notes.filter(n=>!n.resolved).length}</span></h2><p class="note-description">先留住疑问，讲完这一段再展开。<br>点选即可，不必输入。</p><div class="question-chips">${suggestions[u.id].map((q,i)=>`<button class="question-chip" data-action="defer-question" data-index="${i}" ${s.notes.some(n=>n.text===q&&!n.resolved)?'disabled':''}>＋ ${esc(q)}</button>`).join('')}</div>
    ${s.notes.length?`<ul class="note-list">${s.notes.map(n=>`<li class="note-item ${n.resolved?'resolved':''}"><input type="checkbox" data-note="${esc(n.id)}" data-session="${esc(s.id)}" ${n.resolved?'checked':''} aria-label="将问题标记为已处理：${esc(n.text)}"><span>${esc(n.text)}</span></li>`).join('')}</ul>`:'<p class="empty-note">这里还没有待处理问题。</p>'}
    <button class="text-btn" data-action="qa">打开知识问答</button></section><p class="side-caption">慢一点，把这一个问题学清楚。</p></aside>`;
  }
  function paperLesson(u,s) {
    return `<article class="lesson-paper"><div class="eyebrow">UNIT ${u.number} · ${esc(u.eyebrow)}</div><h1>${esc(u.title)}</h1><div class="goal"><span>本轮目标</span><p>${esc(u.goal)}</p></div><p class="lesson-intro">${esc(u.intro)}</p>
    ${u.sections.map(section=>`<section class="lesson-section"><h2>${esc(section.title)}</h2><p>${esc(section.text)}</p></section>`).join('')}
    <div class="comparison">${u.examples.map(e=>`<div class="example"><div class="example-top"><span>${esc(e.label)}</span><b>${esc(e.type)}</b></div><p>${esc(e.question)}</p><strong class="value">${esc(e.value)}</strong><small>${esc(e.meaning)}</small></div>`).join('')}</div><div class="takeaway"><span class="symbol" aria-hidden="true">↳</span><span>${esc(u.takeaway)}</span></div>
    ${s.help?`<section class="extra"><strong>围绕同一个目标，再补充一点</strong><p>${esc(u.extra)}</p></section>`:''}
    <div class="lesson-actions"><button class="text-btn" data-action="help">${s.help?'补充解释已展开':'这段还不清楚，补充解释'}</button><button class="btn primary" data-action="to-check">${s.submitted?'返回本轮理解确认':'我准备好了，确认理解'} →</button></div><div class="lesson-bottom">${sources(u)}<span>教学模拟案例 · 先讲解，后确认</span></div></article>`;
  }
  function checkpointFeedback(q,index,u,s){
    const row=window.CORE_OPTION_FEEDBACK[u.id][index],lang=window.APP_LANGUAGE==='en'?'en':'zh';
    const example=u.examples[index===2?1:0];
    return window.ChoiceFeedback.render({question:q,selected:s.choices[index],distractors:row[lang],focus:row.focus,feedbackId:u.id+':'+index,feedbackValue:s.understanding?.[u.id+':'+index],knowledge:{title:u.short,goal:u.goal,lead:u.takeaway,points:u.reference,example:{scene:example.question,choice:example.value+' · '+example.meaning,reason:u.extra}}});
  }
  function paperCheck(u,s) {
    const questions=quizzes[u.id], count=s.checks.filter(Boolean).length;
    return `<article class="lesson-paper"><div class="eyebrow">UNIT ${u.number} · 选择练习</div><h1>选一选，把概念连起来。</h1><p class="lesson-intro">不用写解释。每题选一个答案，提交后再看判断依据。</p><div class="reader-goal"><span>本主题目标</span><p>${esc(u.goal)}</p></div>
    ${questions.map((q,i)=>`<fieldset class="quiz-question"><legend><span class="question-number">${i+1}</span>${esc(q.question)}</legend><div class="choice-list">${q.options.map((option,j)=>`<label class="choice ${s.submitted?(j===q.correct?'correct':s.choices[i]===j?'incorrect':''):''}"><input type="radio" name="choice-${i}" data-choice="${i}" value="${j}" ${s.choices[i]===j?'checked':''} ${s.submitted?'disabled':''}><span><b>${'ABC'[j]}</b>${esc(option)}</span>${s.submitted&&j===q.correct?'<em>正确选项</em>':''}</label>`).join('')}</div>${s.submitted?checkpointFeedback(q,i,u,s):''}</fieldset>`).join('')}
    ${s.submitted?`<p class="check-note">本轮 ${count}/${questions.length} 题选择正确。规则只判断这次选项，不推断已经掌握。</p><div class="lesson-actions"><button class="text-btn" data-action="back-help">还不清楚，回看讲解</button><button class="btn primary" data-action="finish">结束练习，去回顾 →</button></div><button class="text-btn" data-action="edit-answer">重新选择一次</button>`:`<div class="btn-row"><button class="btn primary" data-action="submit" ${s.choices.some(x=>x===null)?'disabled':''}>提交选择，看看解释 →</button><button class="text-btn" data-action="skip">这次先跳过</button></div>`}
    <div class="lesson-bottom">${sources(u)}<span>固定题目与规则判定</span></div></article>`;
  }
  function paperSummary(u,s) {
    const checked=s.outcome==='skipped'?0:s.checks.filter(Boolean).length;
    const next=units[units.indexOf(u)+1], legacy=s.quizVersion!==1;
    return `<article class="lesson-paper"><div class="completion-icon" aria-hidden="true">✓</div><div class="eyebrow">UNIT ${u.number} · 本轮回顾</div><h1>这一轮，先在这里收束。</h1><p class="lesson-intro">${esc(u.goal)}</p><span class="badge ${['choices_correct','self_checked'].includes(s.outcome)?'green':'orange'}">${esc(statusLabel(s))}</span>
    <div class="summary-grid"><div class="summary-stat"><strong>${checked}/${u.reference.length}</strong><span>${legacy?'旧版自查要点':'本轮选对题数'}</span></div><div class="summary-stat"><strong>${s.notes.filter(n=>!n.resolved).length}</strong><span>仍保留的支线问题</span></div><div class="summary-stat"><strong>${s.assistanceUsed?'有':'无'}</strong><span>额外查看补充解释</span></div></div>
    <ul class="summary-list">${u.reference.map((point,i)=>`<li><span class="${s.outcome!=='skipped'&&s.checks[i]?'yes':'no'}">${s.outcome!=='skipped'&&s.checks[i]?'✓':'○'}</span><span>${esc(point)}</span></li>`).join('')}</ul><p class="check-note">这里记录的是本轮练习。一次选对不等于长期掌握；有疑问时，随时打开知识问答。</p>
    ${legacy&&s.answer?`<details class="source-details"><summary>回看旧版文字回答 ＋</summary><div class="saved-answer">${esc(s.answer)}</div></details>`:''}
    <section class="afterclass-invite"><div><div class="eyebrow">KNOWLEDGE Q&A</div><h2>还有什么想问，或想学？</h2><p>点选一个问题，让相关教材帮你把理解接起来。</p></div><button class="btn primary" data-action="qa">进入知识问答 →</button></section>
    <div class="lesson-actions"><button class="text-btn" data-action="restart" data-unit="${u.id}">留在本单元，再学一次</button>${next?`<button class="btn secondary" data-action="start" data-unit="${next.id}">继续：${esc(next.short)} →</button>`:'<button class="btn secondary" data-action="home">返回快速入门 →</button>'}</div><div class="lesson-bottom"><button class="text-btn" data-action="records">查看全部学习记录</button><button class="text-btn" data-action="home">结束本次学习</button></div></article>`;
  }
  function learning(unitId) {
    const u=unitById(unitId); let s=current();
    if (!u) return home();
    if (!s || s.unitId!==unitId) { begin(unitId); s=current(); }
    const step=s.stage==='complete'?2:s.stage==='check'?1:0;
    return `${warning()}<div class="breadcrumb"><a href="#/">快速入门</a> <span aria-hidden="true">／</span> 单元 ${u.number} · ${esc(u.short)}</div><div class="learning-header"><div class="stepper" aria-label="学习阶段">${['连贯讲解','理解确认','本轮回顾'].map((label,i)=>`${i?'<span class="step-join" aria-hidden="true"></span>':''}<span class="step ${i===step?'active':i<step?'done':''}" ${i===step?'aria-current="step"':''}><b>${i<step?'✓':i+1}</b>${label}</span>`).join('')}</div><button class="text-btn" data-action="save-exit">${s.stage==='complete'?'返回首页':'保存并退出'}</button></div><div class="learning-grid">${s.stage==='lesson'?paperLesson(u,s):s.stage==='check'?paperCheck(u,s):paperSummary(u,s)}${sidebar(u,s)}</div>`;
  }
  function ask(question) {
    question=question.trim().slice(0,500); if(!question)return;
    state.qa.turns.push({question,at:new Date().toISOString()});
    state.qa.turns=state.qa.turns.slice(-12);state.qa.draft='';save();
    if(location.hash!=='#/qa')go('#/qa');else render(false);
    app.querySelector('.qa-turn')?.scrollIntoView({behavior:'smooth',block:'start'});
  }
  function qaTurn(turn) {
    const selectedDemo=(window.QA_DEMOS||[]).find(d=>d.question===turn.question||d.alternate_question===turn.question);
    const matches=retrieval.search(selectedDemo?.question||turn.question);
    const ids=new Set(matches.map(m=>m.id));
    const demo=selectedDemo?.citations.every(c=>ids.has(c))?selectedDemo:null;
    const cited=demo?matches.filter(m=>demo.citations.includes(m.id)):matches;
    return `<article class="qa-turn"><div class="qa-user"><span>你的问题</span><h2>${esc(turn.question)}</h2></div><div class="qa-reply"><span class="badge ${demo?'green':''}">${demo?'示例回答 · Codex离线验证':matches.length?'教材检索结果':'暂无相关材料'}</span>
    ${demo?`<p class="qa-answer">${esc(demo.answer)}</p>`:matches.length?'<h3>这些教材可能有帮助</h3><p class="muted">以下是检索到的原文摘录，可能只覆盖问题的一部分。</p>':'<p class="qa-answer">当前教材没有找到相关依据。可以换一种问法，或从分类、回归、聚类相关的问题开始。</p>'}
    ${cited.map(m=>`<details class="qa-material" ${demo?'':'open'}><summary>${esc(m.title)}</summary><p>${esc(m.content)}</p><div class="qa-sources">${m.sources.map(source=>`<a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.title)} ↗</a>`).join('')}</div></details>`).join('')}
    ${demo?'<p class="small muted">这个示例由Codex读取检索材料后离线整理，未调用实时模型。展开教材可以核对依据。</p>':''}</div></article>`;
  }
  function qaPage() {
    const questions=[...new Set(openNotes().map(n=>n.text).concat(Object.values(suggestions).flat()))].slice(0,16);
    return `${warning()}<div class="records-title"><div class="eyebrow">KNOWLEDGE Q&A · 问你想问的</div><h1>有问题，随时来问</h1><p>不用先完成课程。选一个常见问题，或输入你想弄清的概念。</p><p class="qa-coverage">目前支持分类、回归、聚类及相关概率、阈值与指标问题。常见问题看示例解答，其他问法查相关材料。</p></div><div class="qa-layout"><section class="qa-main"><div class="qa-compose"><label class="answer-label" for="qa-question">你的问题或学习方向</label><textarea id="qa-question" maxlength="500" placeholder="也可以不打字，直接点选常见问题。">${esc(state.qa.draft)}</textarea><div class="input-meta"><span>可选输入 · 最多500字</span><button class="btn primary" data-action="ask-custom" ${!state.qa.draft.trim()?'disabled':''}>查找相关解答 →</button></div></div>
    <div class="qa-history" aria-live="polite">${state.qa.turns.length?state.qa.turns.slice().reverse().map(qaTurn).join(''):'<div class="qa-empty"><span class="symbol">↗</span><h2>从一个小疑问开始</h2><p>选常见问题看示例解答，也可以试试自己的问法。</p></div>'}</div></section><aside class="qa-aside"><section class="side-card"><div class="side-kicker">PICK A QUESTION</div><h2>点选就能问</h2><p class="note-description">包含你在学习时留下的问题。</p><div class="question-chips">${questions.map(q=>`<button class="question-chip" data-action="ask-suggestion" data-question="${esc(q)}">${esc(q)} <span aria-hidden="true">↗</span></button>`).join('')}</div></section><section class="side-card qa-about"><h2>这版怎样回答</h2><p>先从11张教材卡中检索。常见问题显示离线验证的示例回答；其他问法显示相关教材和出处。</p><p>当前没有实时生成模型。未找到材料时，会明确说明。</p></section></aside></div>`;
  }
  function records() {
    const notes=openNotes();
    return `${warning()}<div class="records-title"><div class="eyebrow">YOUR LEARNING JOURNAL</div><h1>把每一次理解，留下来。</h1><p>回到上次的位置，也给暂时没弄清的问题留一个入口。</p></div>
    ${window.Practice?.recordSummary()||''}<div class="overview-bar"><span class="overview-label">记录过程，也保留不确定。</span><div class="stats"><span><strong>${state.sessions.length}</strong> 次练习</span><span><strong>${ended().length}</strong> 次已结束</span><span><strong>${notes.length}</strong> 个待处理问题</span></div></div>
    ${state.sessions.length?state.sessions.slice().reverse().map(s=>{const u=unitById(s.unitId);return `<article class="record-item"><div class="record-icon">${u.number}</div><div><h2>${esc(u.title)} <span class="badge ${['choices_correct','self_checked'].includes(s.outcome)?'green':''}">${esc(statusLabel(s))}</span></h2><p>${formatDate(s.completedAt||s.createdAt)} · ${s.stage==='complete'?`${s.quizVersion===1?'选择正确':'旧版自查'} ${s.outcome==='skipped'?0:s.checks.filter(Boolean).length}/${u.reference.length}`:'进度已保存'} · ${s.notes.filter(n=>!n.resolved).length} 个待处理问题</p></div><button class="btn secondary" data-action="open-session" data-session="${esc(s.id)}">${s.stage==='complete'?'查看回顾':'继续学习'} ↗</button></article>`}).join(''):
    '<section class="empty-state"><div class="eyebrow" style="justify-content:center">从一个小问题开始</div><h2>你的第一段学习记录，还在路上。</h2><p>开始一个单元，记录会随着你的练习慢慢出现。</p><button class="btn primary" data-action="start" data-unit="probability_vs_regression">开始第一个单元 ↗</button></section>'}
    ${notes.length?`<section class="record-notes"><h2>之后还想弄清的问题</h2>${notes.map(n=>`<label class="record-note"><input type="checkbox" data-note="${esc(n.id)}" data-session="${esc(n.sessionId)}"><span>${esc(n.text)}<small>来自「${esc(unitById(n.unitId).short)}」· 勾选可标记为已处理</small></span></label>`).join('')}</section>`:''}`;
  }
  function render(focus = true) {
    const route=location.hash.replace(/^#\/?/,'');
    document.querySelectorAll('[data-nav]').forEach(a=>{const active=a.dataset.nav===(route==='records'?'records':route==='qa'?'qa':route.startsWith('practice')?'practice':'home');a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    app.innerHTML=route==='sources'||route.startsWith('practice')?window.Practice.render(route):route==='records'?records():route==='qa'?qaPage():route.startsWith('learn/')?learning(route.slice(6)):home();
    const pageTitle=route==='qa'?'知识问答':route==='records'?'学习记录':route==='sources'?'资料来源与许可':route.startsWith('practice')?'系统学习':'快速入门';
    document.title=route.startsWith('learn/')&&current()?unitById(current().unitId).short+' · 知序':pageTitle+' · 知序';
    if(focus){app.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});}
  }
  app.addEventListener('click',event=>{
    const feedback=event.target.closest('[data-understanding]');
    if(feedback){const s=current(),id=feedback.dataset.feedbackId,value=feedback.dataset.understanding;if(!s?.submitted||!quizzes[s.unitId].some((_,i)=>id===s.unitId+':'+i)||!['helpful','term','connection','example'].includes(value))return;s.understanding={...s.understanding,[id]:value};save();for(const b of app.querySelectorAll?.('[data-feedback-id="'+id+'"]')||[])b.setAttribute('aria-pressed',String(b.dataset.understanding===value));return;}
    const button=event.target.closest('[data-action]');if(!button||button.disabled)return;
    const action=button.dataset.action;const s=current();
    if(action==='start'||action==='restart'){begin(button.dataset.unit,action==='restart');return;}
    if(action==='home'||action==='save-exit'){save();go('#/');if(action==='save-exit'&&s?.stage!=='complete')toast('进度已保存，下次接着这里继续。');return;}
    if(action==='records'){go('#/records');return;}
    if(action==='qa'){go('#/qa');return;}
    if(action==='ask-suggestion'){ask(button.dataset.question);return;}
    if(action==='ask-custom'){ask(state.qa.draft);return;}
    if(action==='open-session'){const selected=state.sessions.find(x=>x.id===button.dataset.session);if(selected){state.activeId=selected.id;save();go('#/learn/'+selected.unitId);}return;}
    if(!s)return;
    if(action==='help'||action==='back-help'){s.help=true;s.assistanceUsed=true;s.stage='lesson';save();render();return;}
    if(action==='to-check'){s.stage='check';save();render();return;}
    if(action==='submit'){if(s.choices.some(x=>x===null))return;s.submitted=true;s.checks=quizzes[s.unitId].map((q,i)=>q.correct===s.choices[i]);save();render();return;}
    if(action==='edit-answer'){s.submitted=false;s.checks=quizzes[s.unitId].map(()=>false);s.understanding={};save();render();return;}
    if(action==='finish'||action==='skip'){
      if(action==='finish'&&!s.submitted)return;
      s.outcome=action==='skip'?'skipped':s.checks.every(Boolean)?'choices_correct':'needs_review';s.stage='complete';s.completedAt=new Date().toISOString();save();render();return;
    }
    if(action==='defer-question'){
      const text=suggestions[s.unitId][Number(button.dataset.index)];if(!text||s.notes.some(n=>n.text===text&&!n.resolved))return;
      s.notes.push({id:Date.now()+'-'+Math.random().toString(36).slice(2),text,resolved:false});save();render(false);toast('问题已留住，想问时可去知识问答。');return;
    }
    if(action==='save-note'){
      const text=(s.noteDraft||'').trim();if(!text)return;
      s.notes.push({id:Date.now()+'-'+Math.random().toString(36).slice(2),text:text.slice(0,500),resolved:false});s.noteDraft='';save();render(false);toast('问题已留住，本轮目标没有改变。');
    }
  });
  app.addEventListener('input',event=>{
    if(event.target.id==='qa-question'){state.qa.draft=event.target.value.slice(0,500);save();const button=app.querySelector('[data-action="ask-custom"]');if(button)button.disabled=!state.qa.draft.trim();return;}
    const s=current();if(!s)return;
    if(event.target.id==='answer'){s.answer=event.target.value.slice(0,3000);save();const counter=document.getElementById('answer-count');if(counter)counter.textContent=s.answer.length+'/3000';const button=app.querySelector('[data-action="submit"]');if(button)button.disabled=!s.answer.trim();}
    if(event.target.id==='note-draft'){s.noteDraft=event.target.value.slice(0,500);save();const button=app.querySelector('[data-action="save-note"]');if(button)button.disabled=!s.noteDraft.trim();}
  });
  app.addEventListener('change',event=>{
    if(event.target.matches('[data-choice]')){const s=current();if(!s||s.submitted)return;const index=Number(event.target.dataset.choice),choice=Number(event.target.value);if(!quizzes[s.unitId][index]?.options[choice])return;s.choices[index]=choice;save();const submit=app.querySelector('[data-action="submit"]');if(submit)submit.disabled=s.choices.some(x=>x===null);}
    if(event.target.matches('[data-note]')){const s=state.sessions.find(x=>x.id===event.target.dataset.session);const note=s?.notes.find(n=>n.id===event.target.dataset.note);if(note){note.resolved=event.target.checked;save();render(false);toast(note.resolved?'已标记为处理，不代表知识掌握。':'已恢复为待处理问题。');}}
  });
  window.addEventListener('hashchange',()=>render());
  render(false);
})();
