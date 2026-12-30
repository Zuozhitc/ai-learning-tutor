// Run: node web-prototype/tests/prototype-smoke.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=file=>fs.readFileSync(path.join(__dirname,'..','dist',file),'utf8');
const stored=new Map();
function open(hash='#/',blocked=false){
  const handlers={},windowHandlers={};
  const app={innerHTML:'',addEventListener:(name,fn)=>handlers[name]=fn,focus(){},querySelector:()=>null};
  const toast={textContent:'',classList:{add(){},remove(){}}};
  const sandbox={console,Date,Math,setTimeout:()=>0,clearTimeout(){},crypto:{randomUUID:()=>Math.random().toString(36)},
    document:{getElementById:id=>id==='app'?app:id==='toast'?toast:null,querySelectorAll:()=>[]},location:{hash},
    localStorage:{getItem:key=>{if(blocked)throw Error('blocked');return stored.get(key)||null;},setItem:(key,value)=>{if(blocked)throw Error('blocked');stored.set(key,value);}},
    window:{addEventListener:(name,fn)=>windowHandlers[name]=fn,scrollTo(){}}};
  vm.createContext(sandbox);
  for(const file of ['lessons.js','quiz.js','knowledge.js','retrieval.js','qa-demos.js','feedback-data.js','feedback.js','app.js'])vm.runInContext(source(file),sandbox);
  return {html:()=>app.innerHTML,units:sandbox.window.LESSONS,quizzes:sandbox.window.QUIZZES,
    click:(action,extra={})=>{handlers.click({target:{closest:selector=>selector==='[data-action]'?{dataset:{action,...extra},disabled:false}:null}});windowHandlers.hashchange();},
    input:(id,value)=>handlers.input({target:{id,value}}),
    choose:(i,j)=>handlers.change({target:{matches:q=>q==='[data-choice]',dataset:{choice:String(i)},value:String(j)}}),
    qa:sandbox.window.QARetrieval.create(sandbox.window.KNOWLEDGE)};
}
let page=open();
page.click('start',{unit:'probability_vs_regression'});
page.click('defer-question',{index:'0'});
page.click('to-check');
assert.ok(!page.html().includes('<textarea'));
assert.ok(!page.html().includes('正确选项'));
page.click('submit');assert.ok(!page.html().includes('正确选项'));
page.choose(0,1);page.choose(1,2);page.choose(2,0);
page=open('#/learn/probability_vs_regression');
assert.ok(page.html().includes('value="1" checked'));
assert.ok(page.html().includes('分类输出概率，为什么不是回归？'));
page.click('submit');assert.ok(page.html().includes('本轮 3/3 题选择正确'));
page.click('back-help');page.click('to-check');
assert.ok(page.html().includes('本轮 3/3 题选择正确'));
page.click('finish');assert.ok(page.html().includes('已结束 · 本轮全对'));
page.click('qa');
page.click('ask-suggestion',{question:'分类输出概率，为什么不是回归？'});
assert.ok(page.html().includes('示例回答 · Codex离线验证'));
page.input('qa-question','明天深圳会下雨吗？');page.click('ask-custom');
assert.ok(page.html().includes('当前教材没有找到相关依据'));
page.input('qa-question','<img src=x onerror=alert(1)>');page.click('ask-custom');
assert.ok(page.html().includes('&lt;img'));
assert.ok(!page.html().includes('<img src=x'));
page=open('#/qa');assert.ok(page.html().includes('明天深圳会下雨吗？'));
page.click('start',{unit:'classification_vs_clustering'});page.click('to-check');page.click('skip');
assert.ok(page.html().includes('已结束 · 跳过练习'));
page.click('start',{unit:'probability_to_action'});page.click('to-check');
page.choose(0,0);page.choose(1,0);page.choose(2,0);page.click('submit');
assert.ok(page.html().includes('本轮 1/3 题选择正确'));
page.click('edit-answer');assert.ok(!page.html().includes('正确选项'));
page.click('submit');page.click('finish');assert.ok(page.html().includes('已结束 · 待复查'));
for(const unit of page.units)assert.equal(page.quizzes[unit.id].length,3);
assert.ok(open('#/',true).html().includes('浏览器暂时无法保存进度'));
const key='zhixu-learning-prototype-v1',old=JSON.parse(stored.get(key));
old.sessions[0].quizVersion=undefined;old.sessions[0].outcome='self_checked';old.sessions[0].answer='保留旧版文字回答';old.activeId=old.sessions[0].id;
stored.set(key,JSON.stringify(old));
assert.ok(open('#/learn/probability_vs_regression').html().includes('保留旧版文字回答'));
console.log('PASS: choice grading, draft restore, clarification, skip, retry, legacy records, QA modes, escaping, persistence');
