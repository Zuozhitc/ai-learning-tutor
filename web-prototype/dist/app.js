(() => {
  'use strict';
  const units = window.LESSONS;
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
    const blank = {version:1, sessions:[], activeId:null};
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return blank;
      const parsed = JSON.parse(raw);
      if (parsed.version !== 1 || !Array.isArray(parsed.sessions)) return blank;
      parsed.sessions = parsed.sessions.filter(s => typeof s.id === 'string' && unitById(s.unitId) && ['lesson','check','complete'].includes(s.stage));
      parsed.sessions.forEach(s => {
        s.answer = typeof s.answer === 'string' ? s.answer.slice(0,3000) : '';
        s.notes = Array.isArray(s.notes) ? s.notes.filter(n => n && typeof n.id === 'string' && typeof n.text === 'string') : [];
        s.checks = Array.isArray(s.checks) && s.checks.length === unitById(s.unitId).reference.length ? s.checks.map(Boolean) : unitById(s.unitId).reference.map(() => false);
      });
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
        checks:u.reference.map(() => false), notes:[], noteDraft:'', help:false, assistanceUsed:false, createdAt:new Date().toISOString(), completedAt:null, outcome:null};
      state.sessions.push(s);
    }
    state.activeId = s.id; save(); go('#/learn/'+unitId);
  }
  function statusLabel(s) {
    if (!s || s.stage !== 'complete') return '进行中';
    return {self_checked:'已结束 · 自查完成',needs_review:'已结束 · 待复查',skipped:'已结束 · 跳过确认'}[s.outcome] || '已结束';
  }
  function warning() { return storageAvailable ? '' : '<div class="storage-warning" role="status">浏览器暂时无法保存进度；本次内容仅在当前页面保留。</div>'; }
  function formatDate(iso) {
    const date = new Date(iso); return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('zh-CN',{month:'long',day:'numeric'});
  }
  function home() {
    const draft = state.sessions.slice().reverse().find(s => s.stage !== 'complete');
    const suggestion = draft ? unitById(draft.unitId) : units.find(u => !ended().some(s => s.unitId === u.id)) || units[0];
    return `${warning()}<section class="hero" aria-labelledby="home-heading"><div>
      <div class="eyebrow">LEARN WITH A LITTLE MORE CLARITY</div>
      <h1 id="home-heading">每次只弄清<br><em>一个问题。</em></h1>
      <p class="lead">从分类、回归、聚类开始。<br>把概念之间的联系讲明白，再用一个小例子，确认自己的理解。</p>
      <button class="btn primary" data-action="start" data-unit="${suggestion.id}">${draft?'继续未完成的单元':'开始一个小单元'} ${arrow}</button>
      <p class="hero-note">${draft ? '接着上次的位置，按自己的节奏继续。' : '先听完一段，再确认理解。不用急着一路往前。'}</p>
    </div><div class="concept-board" aria-label="从问题到概念，再到应用的学习路径"><div class="board-top"><span>让理解，一点点连起来</span><span>01 — 03</span></div><div class="board-map">
      <div class="map-node"><b>01</b><span>从一个具体问题出发</span></div><div class="map-node"><b>02</b><span>看清概念之间的联系</span></div><div class="map-node"><b>03</b><span>用一个例子试着解释</span></div>
    </div><div class="board-note">QUESTION → UNDERSTANDING</div></div></section>
    <section class="overview-bar" aria-label="学习概览"><span class="overview-label">你的学习，按自己的节奏。</span><div class="stats"><span><strong>${ended().length}</strong> 已结束练习</span><span><strong>${state.sessions.filter(s=>s.stage!=='complete').length}</strong> 进行中</span><span><strong>${openNotes().length}</strong> 待处理问题</span></div></section>
    <section id="units" aria-labelledby="units-heading"><div class="section-heading"><div><div class="eyebrow">从这里开始</div><h2 id="units-heading">三个单元，连起基础概念</h2></div><p>每个单元围绕一个小目标</p></div><div class="courses">${units.map(u=>{
      const active = state.sessions.slice().reverse().find(s=>s.unitId===u.id && s.stage!=='complete');
      const last = state.sessions.slice().reverse().find(s=>s.unitId===u.id && s.stage==='complete');
      const badge = active?'进行中':last?last.outcome==='self_checked'?'已自查':'待复查':'尚未开始';
      return `<article class="course"><div class="course-top"><span class="course-number">${u.number}</span><span class="badge ${active||last?'green':''}">${badge}</span></div><h3>${esc(u.title)}</h3><p>${esc(u.description)}</p><div class="tags">${u.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div><div class="course-bottom"><span>讲解 · 理解确认 · 回顾</span><button class="text-btn" data-action="start" data-unit="${u.id}">${active?'继续学习':last?'再学一次':'开始学习'} ↗</button></div></article>`;
    }).join('')}</div></section>
    <section class="principles" aria-label="学习方式"><div class="principle"><span class="symbol">1</span><div><b>先把主线讲完整</b><p>围绕当前目标，讲完一段再确认。</p></div></div><div class="principle"><span class="symbol">＋</span><div><b>衍生问题先留住</b><p>先记下来，之后由你选择是否展开。</p></div></div><div class="principle"><span class="symbol">✓</span><div><b>记录表现，保留疑问</b><p>一次答对或结束，不直接等于掌握。</p></div></div></section>`;
  }
  function sources(u) {
    return `<details class="source-details"><summary>查看学习依据 ＋</summary>${u.sources.map(s=>`<a href="${s.url}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ↗</a>`).join('')}</details>`;
  }
  function sidebar(u,s) {
    return `<aside class="learning-aside" aria-label="本轮目标与待处理问题"><section class="side-card"><div class="side-kicker">YOUR FOCUS</div><h2>本轮只弄清这一点</h2><p class="goal-title">${esc(u.goal)}</p></section>
    <section class="side-card notes-box"><div class="side-kicker">SAVE IT FOR LATER</div><h2>稍后再问 <span class="muted small">${s.notes.filter(n=>!n.resolved).length}</span></h2><p class="note-description">想到别的问题，可以先记在这里。<br>当前学习目标会一直保留。</p><label class="small muted" for="note-draft">待处理问题</label><textarea id="note-draft" maxlength="500" placeholder="例如：概率怎么转成具体行动？">${esc(s.noteDraft||'')}</textarea><button class="note-save" data-action="save-note" ${!(s.noteDraft||'').trim()?'disabled':''}>＋ 保存这个问题</button>
    ${s.notes.length?`<ul class="note-list">${s.notes.map(n=>`<li class="note-item ${n.resolved?'resolved':''}"><input type="checkbox" data-note="${esc(n.id)}" data-session="${esc(s.id)}" ${n.resolved?'checked':''} aria-label="将问题标记为已处理：${esc(n.text)}"><span>${esc(n.text)}</span></li>`).join('')}</ul>`:'<p class="empty-note">这里还没有待处理问题。</p>'}</section><p class="side-caption">慢一点，把这一个问题学清楚。</p></aside>`;
  }
  function paperLesson(u,s) {
    return `<article class="lesson-paper"><div class="eyebrow">UNIT ${u.number} · ${esc(u.eyebrow)}</div><h1>${esc(u.title)}</h1><div class="goal"><span>本轮目标</span><p>${esc(u.goal)}</p></div><p class="lesson-intro">${esc(u.intro)}</p>
    ${u.sections.map(section=>`<section class="lesson-section"><h2>${esc(section.title)}</h2><p>${esc(section.text)}</p></section>`).join('')}
    <div class="comparison">${u.examples.map(e=>`<div class="example"><div class="example-top"><span>${esc(e.label)}</span><b>${esc(e.type)}</b></div><p>${esc(e.question)}</p><strong class="value">${esc(e.value)}</strong><small>${esc(e.meaning)}</small></div>`).join('')}</div><div class="takeaway"><span class="symbol" aria-hidden="true">↳</span><span>${esc(u.takeaway)}</span></div>
    ${s.help?`<section class="extra"><strong>围绕同一个目标，再补充一点</strong><p>${esc(u.extra)}</p></section>`:''}
    <div class="lesson-actions"><button class="text-btn" data-action="help">${s.help?'补充解释已展开':'这段还不清楚，补充解释'}</button><button class="btn primary" data-action="to-check">${s.submitted?'返回本轮理解确认':'我准备好了，确认理解'} →</button></div><div class="lesson-bottom">${sources(u)}<span>教学模拟案例 · 先讲解，后确认</span></div></article>`;
  }
  function paperCheck(u,s) {
    const count=s.checks.filter(Boolean).length;
    return `<article class="lesson-paper"><div class="eyebrow">UNIT ${u.number} · 理解确认</div><h1>用自己的话，试着说清楚。</h1><p class="lesson-intro">这一段先到这里。我们只围绕刚才的目标，确认一次理解。</p><div class="question-box">${esc(u.question)}</div>
    ${!s.submitted?`<label class="answer-label" for="answer">你的回答</label><textarea class="answer" id="answer" maxlength="3000" placeholder="先按自己的理解写，不必追求标准措辞。">${esc(s.answer)}</textarea><div class="input-meta"><span>还不清楚的地方，也可以直接写下来。</span><span id="answer-count">${s.answer.length}/3000</span></div><p class="check-note">这轮采用参考要点自查：提交后再展开参考内容，由你对照判断。</p><div class="btn-row"><button class="btn primary" data-action="submit" ${!s.answer.trim()?'disabled':''}>保存回答，展开自查 →</button><button class="text-btn" data-action="skip">这次先跳过</button></div>`:
    `<div class="saved-label">你刚才写下的回答</div><div class="saved-answer">${esc(s.answer)}</div><button class="text-btn" data-action="edit-answer">修改这份回答</button><section class="reference"><h2>对照要点，标记自己的理解</h2><p>勾选你已在回答中说明的部分。这是你的自查，不是自动评分。</p>${u.reference.map((point,i)=>`<label class="self-check"><input type="checkbox" data-check="${i}" ${s.checks[i]?'checked':''}><span>${esc(point)}</span></label>`).join('')}</section><div class="lesson-actions"><button class="text-btn" data-action="back-help">还有卡点，回去补充解释</button><button class="btn primary" data-action="finish">${count===u.reference.length?'结束本轮，查看记录':'结束本轮，保留待复查项'} →</button></div>`}
    <div class="lesson-bottom">${sources(u)}<span>不把“懂了”直接记为掌握</span></div></article>`;
  }
  function paperSummary(u,s) {
    const checked=s.outcome==='skipped'?0:s.checks.filter(Boolean).length;
    const next=units[units.indexOf(u)+1];
    return `<article class="lesson-paper"><div class="completion-icon" aria-hidden="true">✓</div><div class="eyebrow">UNIT ${u.number} · 本轮回顾</div><h1>这一轮，先在这里收束。</h1><p class="lesson-intro">${esc(u.goal)}</p><span class="badge ${s.outcome==='self_checked'?'green':'orange'}">${esc(statusLabel(s))}</span>
    <div class="summary-grid"><div class="summary-stat"><strong>${checked}/${u.reference.length}</strong><span>你勾选的参考要点</span></div><div class="summary-stat"><strong>${s.notes.filter(n=>!n.resolved).length}</strong><span>仍保留的支线问题</span></div><div class="summary-stat"><strong>${s.assistanceUsed?'有':'无'}</strong><span>额外查看补充解释</span></div></div>
    <ul class="summary-list">${u.reference.map((point,i)=>`<li><span class="${s.outcome!=='skipped'&&s.checks[i]?'yes':'no'}">${s.outcome!=='skipped'&&s.checks[i]?'✓':'○'}</span><span>${esc(point)}</span></li>`).join('')}</ul>
    <p class="check-note">这里保存的是本次练习和自查记录。结束单元、勾选要点，都不直接等于已经掌握。</p>
    ${s.answer?`<details class="source-details"><summary>回看我的回答 ＋</summary><div class="saved-answer">${esc(s.answer)}</div></details>`:''}
    <div class="lesson-actions"><button class="text-btn" data-action="restart" data-unit="${u.id}">留在本单元，再学一次</button>${next?`<button class="btn primary" data-action="start" data-unit="${next.id}">继续：${esc(next.short)} →</button>`:'<button class="btn primary" data-action="home">返回学习首页 →</button>'}</div><div class="lesson-bottom"><button class="text-btn" data-action="records">查看全部学习记录</button><button class="text-btn" data-action="home">结束本次学习</button></div></article>`;
  }
  function learning(unitId) {
    const u=unitById(unitId); let s=current();
    if (!u) return home();
    if (!s || s.unitId!==unitId) { begin(unitId); s=current(); }
    const step=s.stage==='complete'?2:s.stage==='check'?1:0;
    return `${warning()}<div class="breadcrumb"><a href="#/">学习首页</a> <span aria-hidden="true">／</span> 单元 ${u.number} · ${esc(u.short)}</div><div class="learning-header"><div class="stepper" aria-label="学习阶段">${['连贯讲解','理解确认','本轮回顾'].map((label,i)=>`${i?'<span class="step-join" aria-hidden="true"></span>':''}<span class="step ${i===step?'active':i<step?'done':''}" ${i===step?'aria-current="step"':''}><b>${i<step?'✓':i+1}</b>${label}</span>`).join('')}</div><button class="text-btn" data-action="save-exit">${s.stage==='complete'?'返回首页':'保存并退出'}</button></div><div class="learning-grid">${s.stage==='lesson'?paperLesson(u,s):s.stage==='check'?paperCheck(u,s):paperSummary(u,s)}${sidebar(u,s)}</div>`;
  }
  function records() {
    const notes=openNotes();
    return `${warning()}<div class="records-title"><div class="eyebrow">YOUR LEARNING JOURNAL</div><h1>把每一次理解，留下来。</h1><p>回到上次的位置，也给暂时没弄清的问题留一个入口。</p></div>
    <div class="overview-bar"><span class="overview-label">记录过程，也保留不确定。</span><div class="stats"><span><strong>${state.sessions.length}</strong> 次练习</span><span><strong>${ended().length}</strong> 次已结束</span><span><strong>${notes.length}</strong> 个待处理问题</span></div></div>
    ${state.sessions.length?state.sessions.slice().reverse().map(s=>{const u=unitById(s.unitId);return `<article class="record-item"><div class="record-icon">${u.number}</div><div><h2>${esc(u.title)} <span class="badge ${s.outcome==='self_checked'?'green':''}">${esc(statusLabel(s))}</span></h2><p>${formatDate(s.completedAt||s.createdAt)} · ${s.stage==='complete'?`自查要点 ${s.outcome==='skipped'?0:s.checks.filter(Boolean).length}/${u.reference.length}`:'进度已保存'} · ${s.notes.filter(n=>!n.resolved).length} 个待处理问题</p></div><button class="btn secondary" data-action="open-session" data-session="${esc(s.id)}">${s.stage==='complete'?'查看回顾':'继续学习'} ↗</button></article>`}).join(''):
    '<section class="empty-state"><div class="eyebrow" style="justify-content:center">从一个小问题开始</div><h2>你的第一段学习记录，还在路上。</h2><p>开始一个单元，记录会随着你的练习慢慢出现。</p><button class="btn primary" data-action="start" data-unit="probability_vs_regression">开始第一个单元 ↗</button></section>'}
    ${notes.length?`<section class="record-notes"><h2>之后还想弄清的问题</h2>${notes.map(n=>`<label class="record-note"><input type="checkbox" data-note="${esc(n.id)}" data-session="${esc(n.sessionId)}"><span>${esc(n.text)}<small>来自「${esc(unitById(n.unitId).short)}」· 勾选可标记为已处理</small></span></label>`).join('')}</section>`:''}`;
  }
  function render(focus = true) {
    const route=location.hash.replace(/^#\/?/,'');
    document.querySelectorAll('[data-nav]').forEach(a=>{const active=a.dataset.nav===(route==='records'?'records':'home');a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    app.innerHTML=route==='records'?records():route.startsWith('learn/')?learning(route.slice(6)):home();
    document.title=route.startsWith('learn/')&&current()?unitById(current().unitId).short+' · 知序':'知序 · AI基础学习';
    if(focus){app.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});}
  }
  app.addEventListener('click',event=>{
    const button=event.target.closest('[data-action]');if(!button||button.disabled)return;
    const action=button.dataset.action;const s=current();
    if(action==='start'||action==='restart'){begin(button.dataset.unit,action==='restart');return;}
    if(action==='home'||action==='save-exit'){save();go('#/');if(action==='save-exit'&&s?.stage!=='complete')toast('进度已保存，下次接着这里继续。');return;}
    if(action==='records'){go('#/records');return;}
    if(action==='open-session'){const selected=state.sessions.find(x=>x.id===button.dataset.session);if(selected){state.activeId=selected.id;save();go('#/learn/'+selected.unitId);}return;}
    if(!s)return;
    if(action==='help'||action==='back-help'){s.help=true;s.assistanceUsed=true;s.stage='lesson';save();render();return;}
    if(action==='to-check'){s.stage='check';save();render();return;}
    if(action==='submit'){if(!s.answer.trim())return;s.submitted=true;s.checks=unitById(s.unitId).reference.map(()=>false);save();render();return;}
    if(action==='edit-answer'){s.submitted=false;s.checks=unitById(s.unitId).reference.map(()=>false);save();render();return;}
    if(action==='finish'||action==='skip'){
      if(action==='finish'&&!s.submitted)return;
      s.outcome=action==='skip'?'skipped':s.checks.every(Boolean)?'self_checked':'needs_review';s.stage='complete';s.completedAt=new Date().toISOString();save();render();return;
    }
    if(action==='save-note'){
      const text=(s.noteDraft||'').trim();if(!text)return;
      s.notes.push({id:Date.now()+'-'+Math.random().toString(36).slice(2),text:text.slice(0,500),resolved:false});s.noteDraft='';save();render(false);toast('问题已留住，本轮目标没有改变。');
    }
  });
  app.addEventListener('input',event=>{
    const s=current();if(!s)return;
    if(event.target.id==='answer'){s.answer=event.target.value.slice(0,3000);save();const counter=document.getElementById('answer-count');if(counter)counter.textContent=s.answer.length+'/3000';const button=app.querySelector('[data-action="submit"]');if(button)button.disabled=!s.answer.trim();}
    if(event.target.id==='note-draft'){s.noteDraft=event.target.value.slice(0,500);save();const button=app.querySelector('[data-action="save-note"]');if(button)button.disabled=!s.noteDraft.trim();}
  });
  app.addEventListener('change',event=>{
    if(event.target.matches('[data-check]')){const s=current();if(!s)return;const index=Number(event.target.dataset.check);s.checks[index]=event.target.checked;save();const finish=app.querySelector('[data-action="finish"]');if(finish)finish.textContent=s.checks.every(Boolean)?'结束本轮，查看记录 →':'结束本轮，保留待复查项 →';}
    if(event.target.matches('[data-note]')){const s=state.sessions.find(x=>x.id===event.target.dataset.session);const note=s?.notes.find(n=>n.id===event.target.dataset.note);if(note){note.resolved=event.target.checked;save();render(false);toast(note.resolved?'已标记为处理，不代表知识掌握。':'已恢复为待处理问题。');}}
  });
  window.addEventListener('hashchange',()=>render());
  render(false);
})();
