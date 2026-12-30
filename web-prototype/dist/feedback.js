// Shared in-page feedback for authored choices. No model judgment or external navigation.
(() => {
  'use strict';
  const labels={
    zh:{correct:'这题选对了',review:'这题再看一眼',selected:'你的选择',whyWrong:'这个选项为什么不合适',right:'正确选择',whyRight:'为什么这个选项成立',knowledge:'本题知识卡',goal:'本主题目标',details:'在本页回看知识卡与例子',situation:'另一个教学例子',action:'可以这样理解',understood:'理解反馈（可选）',helpful:'这段讲清楚了',term:'术语还不清楚',connection:'联系还没明白',example:'想换个例子'},
    en:{correct:'Correct choice',review:'Take another look',selected:'Your choice',whyWrong:'Why this choice does not fit',right:'Correct choice',whyRight:'Why this choice fits',knowledge:'Knowledge for this question',goal:'Learning goal',details:'Revisit the knowledge and example here',situation:'Another teaching example',action:'How to interpret it',understood:'Optional understanding feedback',helpful:'This explanation helped',term:'A term is still unclear',connection:'The connection is still unclear',example:'I would like another example'}
  };
  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function render({question:q,selected,knowledge:k,distractors,focus=0,feedbackId='',feedbackValue=''}){
    const lang=window.APP_LANGUAGE==='en'?'en':'zh',t=labels[lang],ok=selected===q.correct;
    let wrong=0;
    const reasons=q.option_explanations||q.options.map((_,i)=>i===q.correct?q.explanation:distractors?.[wrong++]||'');
    const reason=(index,isRight)=>`<section class="answer-reason ${isRight?'answer-right':'answer-mismatch'}"><h4>${isRight?t.whyRight:t.whyWrong}</h4><p class="answer-option"><b>${'ABCD'[index]}</b>${esc(q.options[index])}</p><p>${esc(reasons[index])}</p></section>`;
    const point=k.points?.[focus]||k.lead;
    return `<div class="choice-feedback ${ok?'positive':''}" data-choice-feedback="${esc(feedbackId)}"><strong class="feedback-status">${ok?t.correct:t.review}</strong>${ok?'':`<p class="selected-answer">${t.selected} · ${'ABCD'[selected]}</p>`}<div class="answer-reasons">${ok?'':reason(selected,false)}${reason(q.correct,true)}</div><section class="feedback-knowledge"><div class="knowledge-kicker">${t.knowledge}</div><h4>${esc(k.title)}</h4><p>${esc(k.lead)}</p>${point&&point!==k.lead?`<p class="knowledge-focus">${esc(point)}</p>`:''}<details class="inline-knowledge"><summary>${t.details}</summary><div class="inline-goal"><span>${t.goal}</span><p>${esc(k.goal)}</p></div><ul>${(k.points||[]).map(p=>`<li>${esc(p)}</li>`).join('')}</ul>${k.example?`<div class="inline-example"><span>${t.situation}</span><p>${esc(k.example.scene)}</p><span>${t.action}</span><p>${esc(k.example.choice)}</p>${k.example.reason?`<p>${esc(k.example.reason)}</p>`:''}</div>`:''}</details></section>${feedbackId?`<details class="understanding-feedback"><summary>${t.understood}</summary><div class="understanding-options">${['helpful','term','connection','example'].map(value=>`<button type="button" data-understanding="${value}" data-feedback-id="${esc(feedbackId)}" aria-pressed="${feedbackValue===value}">${t[value]}</button>`).join('')}</div></details>`:''}</div>`;
  }
  window.ChoiceFeedback={render};
})();
