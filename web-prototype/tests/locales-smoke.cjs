// Exercise the real locale loader, shared records, grading and bilingual Q&A.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'../dist'),stored=new Map();
const read=name=>fs.readFileSync(path.join(dir,name.split('?')[0]),'utf8');
async function open(url){
  const handlers={},windowHandlers={},elements={};
  const event=(name,fn)=>(handlers[name]??=[]).push(fn);
  const app={innerHTML:'',textContent:'',focus(){},addEventListener:event,querySelector:()=>({disabled:false,scrollIntoView(){}})};
  const selector={value:'',addEventListener:(name,fn)=>elements.switch=fn};
  const location={get href(){const current=new URL(url);current.hash=this.hash;return current.href;},hash:new URL(url).hash,assign(target){this.assigned=target;}};
  const label={textContent:''},brand={firstChild:{nodeValue:''},querySelector:()=>label,setAttribute(){}};
  const links=['快速入门','系统学习','知识问答','学习记录'].map((text,i)=>({textContent:text,dataset:{nav:['home','practice','qa','records'][i]},classList:{toggle(){}},setAttribute(){},removeAttribute(){}}));
  const nav={setAttribute(){}},footer={children:[{},{},{}]},doc={documentElement:{lang:''},title:'',
    getElementById:id=>id==='app'?app:id==='language-select'?selector:id==='toast'?{classList:{add(){},remove(){}}}:{},
    querySelector:s=>s==='.brand'?{...brand,querySelector:()=>brand}:s==='nav'?nav:s==='.footer'?footer:{},
    querySelectorAll:selector=>selector==='[data-nav]'?links:[],createElement:()=>({}),body:{appendChild(el){try{vm.runInContext(read(el.src),ctx,{filename:el.src});el.onload();}catch(e){el.onerror(e);throw e;}}}};
  const ctx={document:doc,window:{addEventListener:(name,fn)=>windowHandlers[name]=fn,scrollTo(){}},
    location,URL,console,crypto:{randomUUID:()=>Math.random().toString(36)},setTimeout:()=>0,clearTimeout(){},
    localStorage:{getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v)}};
  vm.createContext(ctx);
  await vm.runInContext(read('language.js'),ctx);
  assert.ok(ctx.window.Practice,'loader completed');
  const refresh=()=>windowHandlers.hashchange();
  return {ctx,html:()=>app.innerHTML,location,nav:()=>links.map(a=>a.textContent),title:()=>doc.title,
    switch(lang){selector.value=lang;elements.switch();return location.assigned;},
    click(action,extra={},practice=false){for(const fn of handlers.click)fn({target:{closest:sel=>sel===(practice?'[data-p-action]':'[data-action]')?{dataset:{[practice?'pAction':'action']:action,...extra},disabled:false}:null}});refresh();},
    choose(id,value,practice=false){for(const fn of handlers.change)fn({target:{matches:sel=>sel===(practice?'[data-p-question]':'[data-choice]'),dataset:{[practice?'pQuestion':'choice']:String(id)},value:String(value)}});},
    size(value){for(const fn of handlers.change)fn({target:{id:'practice-size',value,matches:()=>false}});},
    review(feedbackId,understanding){for(const fn of handlers.click)fn({target:{closest:selector=>selector==='[data-understanding]'?{dataset:{feedbackId,understanding},disabled:false}:null}});},
    state(key){return JSON.parse(stored.get(key));}};
}
module.exports={open,stored};
if(require.main===module)(async()=>{
 let page=await open('https://example.test/web-prototype/dist/?lang=en#/practice');
 assert.deepEqual(page.nav(),['Quick start','Learning path','Knowledge Q&A','Learning records']);
 assert.equal(page.title(),'Learning path · Zhixu');
 const en=page.ctx.window.PRACTICE_BANK;
 const zh=JSON.parse(fs.readFileSync(path.join(__dirname,'../../content/aipm-wiki/questions.json'),'utf8'));
 assert.equal(en.version,zh.version);assert.equal(en.questions.length,66);
 for(let i=0;i<66;i++){
  const a=en.questions[i],b=zh.questions[i];
  for(const key of ['id','chapter','topic','source','correct'])assert.equal(a[key],b[key]);
  assert.equal(a.options.length,b.options.length);
  for(const text of [a.stem,a.explanation,...a.options]){assert.ok(text.length>0);assert.ok(!/[\u4e00-\u9fff]/u.test(text));}
 }
 const bankKey='zhixu-aipm-practice-v1';
 page.size('all');page.click('start',{chapter:'all'},true);
 let s=page.state(bankKey).sessions.at(-1);assert.equal(s.ids.length,66);
 assert.ok(page.html().includes('Connection card'));assert.ok(!page.html().includes('type="radio"'));
 page.click('read-step',{topic:'learning-path',step:'1',context:'session'},true);
 let studyTarget=page.switch('zh');page=await open(studyTarget);assert.ok(page.html().includes('知识卡'));
 page=await open(page.switch('en'));assert.ok(page.html().includes('Knowledge card'));
 page.click('to-quiz',{},true);
 const first=s.ids[0],answer=en.questions.find(q=>q.id===first).correct;
 page.choose(first,answer,true);
 let target=page.switch('zh');assert.ok(target.includes('?lang=zh#/practice/session'));
 page=await open(target);assert.ok(page.html().includes('已选择 1/66'));assert.equal(page.state(bankKey).sessions.at(-1).answers[first],answer);
 page=await open(page.switch('en'));
 for(const id of s.ids)page.choose(id,en.questions.find(q=>q.id===id).correct,true);
 page.click('submit',{},true);assert.ok(page.html().includes('First attempt 66/66'));assert.equal((page.html().match(/class="choice-feedback positive"/g)||[]).length,66);
 page=await open('https://example.test/web-prototype/dist/?lang=en#/');
 page.click('start',{unit:'probability_vs_regression'});page.click('to-check');page.choose(0,1);
 target=page.switch('zh');page=await open(target);assert.ok(page.html().includes('value="1" checked'));
 page=await open(page.switch('en'));page.choose(1,2);page.choose(2,0);page.click('submit');assert.ok(page.html().includes('3/3 correct'));
 // Every authored FAQ must retain its supporting card through the actual bilingual index.
 for(const lang of ['zh','en']){
  page=await open('https://example.test/web-prototype/dist/?lang='+lang+'#/qa');
  const w=page.ctx.window,retrieval=w.QARetrieval.create(w.KNOWLEDGE);
  for(const demo of w.QA_DEMOS){assert.ok(demo.citations.every(id=>retrieval.search(demo.question).some(m=>m.id===id)),demo.question);page.click('ask-suggestion',{question:demo.question});assert.ok(page.html().includes(lang==='en'?'Example answer · Reviewed offline with Codex':'示例回答 · Codex离线验证'));}
 }
 page=await open('https://example.test/web-prototype/dist/?lang=en#/qa');
 assert.ok(page.html().includes('Example answer · Reviewed offline with Codex'));
 page.click('ask-suggestion',{question:'Will it rain tomorrow?'});assert.ok(page.html().includes('No relevant material found'));
 page=await open('https://example.test/web-prototype/dist/?lang=en#/sources');
 assert.ok(page.html().includes('CC BY-NC-SA 4.0'));assert.ok(page.html().includes('BreakingWall'));assert.ok(page.html().includes('English translation'));
 page=await open('https://example.test/web-prototype/dist/?lang=invalid#/records');assert.equal(page.ctx.window.APP_LANGUAGE,'en');
 for(const lang of ['zh','en']){
  const before=JSON.stringify([...stored]);
  page=await open('https://example.test/web-prototype/dist/?lang='+lang+'#/qa');
  assert.equal(JSON.stringify([...stored]),before,'direct Q&A does not create a course attempt');
  assert.ok(page.html().includes('qa-coverage'));assert.ok(!/课后|AFTER CLASS|after-class/.test(page.html()));
  assert.equal(page.nav()[0],lang==='zh'?'快速入门':'Quick start');
  assert.equal(page.nav()[2],lang==='zh'?'知识问答':'Knowledge Q&A');
  assert.equal(page.title(),lang==='zh'?'知识问答 · 知序':'Knowledge Q&A · Zhixu');
 }
 console.log('PASS: real locale loader, 66-question parity/grading, shared course/practice drafts, URL preservation, bilingual FAQ history, fallback and attribution');
})().catch(e=>{console.error(e);process.exitCode=1;});
