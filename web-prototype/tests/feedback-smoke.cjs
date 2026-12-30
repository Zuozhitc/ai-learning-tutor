const assert=require('node:assert/strict');
const {open,stored}=require('./locales-smoke.cjs');
const origin='https://example.test/web-prototype/dist/';
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
(async()=>{
 stored.clear();let cases=0;
 for(const lang of ['zh','en']){
  let page=await open(origin+'?lang='+lang+'#/practice'),w=page.ctx.window,bank=w.PRACTICE_BANK;
  for(const t of bank.topics)assert.ok(t.learning.goal.length>15);
  for(const q of bank.questions){
   assert.equal(q.option_explanations.length,q.options.length);assert.equal(new Set(q.option_explanations).size,4);
   assert.equal(q.option_explanations[q.correct],q.explanation);
   const t=bank.topics.find(t=>t.id===q.topic),k={title:t.title,...t.learning};
   assert.ok(Number.isInteger(q.knowledge_focus)&&k.points[q.knowledge_focus]);
   for(let selected=0;selected<4;selected++){
    const html=w.ChoiceFeedback.render({question:q,selected,knowledge:k,focus:q.knowledge_focus});
    assert.ok(html.includes(esc(q.option_explanations[selected])));
    assert.ok(html.includes(esc(q.option_explanations[q.correct])));
    assert.ok(html.includes(esc(k.points[q.knowledge_focus])));
    assert.ok(html.includes(esc(k.goal)));assert.ok(!html.includes('<a '));
    assert.ok(html.includes('class="inline-knowledge"'));assert.ok(!html.includes('class="inline-knowledge" open'));
    assert.equal(html.includes('answer-mismatch'),selected!==q.correct);
    if(lang==='en')assert.ok(!/[\u4e00-\u9fff]/.test(html));
    cases++;
   }
  }
  for(const u of w.LESSONS){
   for(const [index,q] of w.QUIZZES[u.id].entries()){
    const row=w.CORE_OPTION_FEEDBACK[u.id][index];assert.equal(row[lang].length,2);
    for(let selected=0;selected<3;selected++){
     const html=w.ChoiceFeedback.render({question:q,selected,distractors:row[lang],knowledge:{title:u.short,goal:u.goal,lead:u.takeaway,points:u.reference},focus:row.focus});
     assert.ok(html.includes(esc(q.explanation)));
     if(selected!==q.correct){const wrongIndex=q.options.map((_,i)=>i).filter(i=>i!==q.correct).indexOf(selected);assert.ok(html.includes(esc(row[lang][wrongIndex])));}
     assert.ok(!html.includes('<a '));cases++;
    }
   }
  }
  // Store feedback only after submission; keep it independent from grading.
  page.click('quiz-topic',{topic:'cost'},true);
  let s=page.state('zhixu-aipm-practice-v1').sessions.at(-1);
  page.review(s.ids[0],'term');assert.ok(!page.state('zhixu-aipm-practice-v1').sessions.at(-1).understanding?.[s.ids[0]]);
  for(const id of s.ids){const q=bank.questions.find(q=>q.id===id);page.choose(id,id.endsWith('-2')?(q.correct+1)%4:q.correct,true);}
  page.click('submit',{},true);s=page.state('zhixu-aipm-practice-v1').sessions.at(-1);const answers=JSON.stringify(s.answers);
  const oldScores=JSON.stringify(s.seenBefore);page.review(s.ids[0],'term');
  page=await open(origin+'?lang='+lang+'#/practice/session');
  s=page.state('zhixu-aipm-practice-v1').sessions.at(-1);
  assert.equal(s.understanding[s.ids[0]],'term');assert.equal(JSON.stringify(s.answers),answers);assert.equal(JSON.stringify(s.seenBefore),oldScores);
  assert.ok(page.html().includes('aria-pressed="true"'));assert.ok(!page.html().includes('Original source (Chinese):'));assert.ok(!page.html().includes('原文：'));
  // The original course checkpoints use the same explanation and in-page knowledge flow.
  page=await open(origin+'?lang='+lang+'#/');page.click('start',{unit:'probability_vs_regression'});page.click('to-check');
  page.choose(0,0);page.choose(1,1);page.choose(2,0);page.click('submit');
  assert.ok(page.html().includes('answer-mismatch'));assert.ok(page.html().includes('feedback-knowledge'));
  page.review('probability_vs_regression:0','connection');
  page=await open(origin+'?lang='+lang+'#/learn/probability_vs_regression');
  const core=page.state('zhixu-learning-prototype-v1').sessions.at(-1);
  assert.equal(core.understanding['probability_vs_regression:0'],'connection');assert.equal(core.checks.filter(Boolean).length,1);
  page.click('edit-answer');assert.equal(Object.keys(page.state('zhixu-learning-prototype-v1').sessions.at(-1).understanding).length,0);
 }
 console.log('PASS: '+cases+' bilingual option explanations, 22 goals, inline knowledge without external links, optional feedback persistence, unchanged scores and core checkpoints');
})().catch(e=>{console.error(e);process.exitCode=1;});
