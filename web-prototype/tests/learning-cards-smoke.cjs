const assert=require('node:assert/strict');
const {open,stored}=require('./locales-smoke.cjs');
const origin='https://example.test/web-prototype/dist/';
const key='zhixu-aipm-practice-v1';
const count=(s,re)=>(s.match(re)||[]).length;
(async()=>{
 stored.clear();
 for(const lang of ['zh','en']){
  let page=await open(origin+'?lang='+lang+'#/practice');
  const bank=page.ctx.window.PRACTICE_BANK;
  assert.equal(bank.topics.length,22);
  for(const t of bank.topics){
   assert.equal(t.learning.points.length,2);
   for(const value of [t.learning.bridge,t.learning.lead,...t.learning.points,...Object.values(t.learning.example)]){
    assert.ok(value.length>10);assert.ok(value.length<(lang==='en'?500:200));
   }
   page=await open(origin+'?lang='+lang+'#/practice/topic/'+t.id);
   for(let i=0;i<3;i++){
    page.click('read-step',{topic:t.id,step:String(i),context:'topic'},true);
    assert.equal(count(page.html(),/class="reader-card"/g),1);
    assert.ok(!page.html().includes('type="radio"'));
    assert.ok(page.html().includes('data-card-kind="'+i+'"'));
    assert.ok(page.html().includes('href="#/sources"'));
   }
   assert.equal(page.state(key).sessions.length,0,'reading alone creates no graded attempt');
  }
 }
 let page=await open(origin+'?lang=zh#/practice/topic/rag');
 page.click('read-step',{topic:'rag',step:'1',context:'topic'},true);
 page=await open(page.switch('en'));assert.ok(page.html().includes('data-card-kind="1"'));
 page.click('read-step',{topic:'rag',step:'2',context:'topic'},true);
 page.click('quiz-topic',{topic:'rag'},true);
 let s=page.state(key).sessions.at(-1);assert.equal(s.ids.length,3);assert.equal(s.phase,'quiz');
 const byId=Object.fromEntries(page.ctx.window.PRACTICE_BANK.questions.map(q=>[q.id,q]));
 page.choose(s.ids[0],byId[s.ids[0]].correct,true);
 page.click('study-again',{},true);assert.ok(page.html().includes('Connection card'));
 page.click('to-quiz',{},true);assert.equal(page.state(key).sessions.at(-1).answers[s.ids[0]],byId[s.ids[0]].correct);
 for(const id of s.ids)page.choose(id,byId[id].correct,true);
 page.click('submit',{},true);assert.ok(page.html().includes('Connect the two topics'));assert.ok(page.html().includes('Next: Prompt structure'));
 const attempts=page.state(key).sessions.length;
 page.click('read-topic',{topic:'prompt'},true);assert.equal(page.state(key).sessions.length,attempts);
 // Mixed practice starts with cards in curriculum order, not shuffled question order.
 page.click('start',{chapter:'01'},true);s=page.state(key).sessions.at(-1);assert.equal(s.phase,'study');
 const before=JSON.stringify(s.answers);page.choose(s.ids[0],0,true);assert.equal(JSON.stringify(page.state(key).sessions.at(-1).answers),before);
 page.click('read-step',{topic:'paradigms',step:'3',context:'session'},true);
 const position=page.state(key).sessions.at(-1).studyStep;
 page=await open(page.switch('zh'));assert.equal(page.state(key).sessions.at(-1).studyStep,position);
 // Previously saved attempts have no phase/reader fields. Restore their answers and scores.
 const old=page.state(key);delete old.reading;
 const legacy=old.sessions[0];delete legacy.phase;delete legacy.studyStep;legacy.submitted=false;legacy.answers={[legacy.ids[0]]:2};old.activeId=legacy.id;
 stored.set(key,JSON.stringify(old));
 page=await open(origin+'?lang=zh#/practice/session');assert.equal(page.state(key).sessions[0].answers[legacy.ids[0]],2);assert.ok(page.html().includes('type="radio"'));
 legacy.answers={};stored.set(key,JSON.stringify(old));
 page=await open(origin+'?lang=en#/practice/session');assert.ok(page.html().includes('Connection card'));
 page.click('to-quiz',{},true);assert.equal(page.state(key).sessions.length,old.sessions.length);
 page=await open(origin+'?lang=en#/practice/topic/not-a-topic');assert.ok(page.html().includes('Start learning this chapter'));
 console.log('PASS: 22 bilingual topic lessons, one card per view, bounded text, sources, reading-only records, study/quiz transitions, next-topic bridge and legacy drafts');
})().catch(e=>{console.error(e);process.exitCode=1;});
