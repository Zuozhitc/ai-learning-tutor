const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'..','dist'),stored=new Map();
const key='zhixu-aipm-practice-v1';
function open(blocked=false){
 const handlers={},submit={disabled:true},progress={textContent:''};
 const app={innerHTML:'',addEventListener:(type,fn)=>handlers[type]=fn,focus(){},querySelector:()=>submit};
 const sandbox={console,Date,Math,location:{hash:'#/practice'},document:{getElementById:id=>id==='app'?app:progress},window:{scrollTo(){}},localStorage:{getItem:k=>{if(blocked)throw Error('blocked');return stored.get(k)||null;},setItem:(k,v)=>{if(blocked)throw Error('blocked');stored.set(k,v);}}};
 vm.createContext(sandbox);for(const file of ['practice-bank.js','feedback.js','practice.js'])vm.runInContext(fs.readFileSync(path.join(dir,file),'utf8'),sandbox);
 const render=()=>app.innerHTML=sandbox.window.Practice.render(sandbox.location.hash.replace(/^#\/?/,''));render();
 return {bank:sandbox.window.PRACTICE_BANK,html:()=>app.innerHTML,
  click:(pAction,extra={})=>{handlers.click({target:{closest:selector=>selector==='[data-p-action]'?{dataset:{pAction,...extra},disabled:false}:null}});render();},
  choose:(id,value)=>handlers.change({target:{matches:q=>q==='[data-p-question]',dataset:{pQuestion:id},value:String(value)}}),
  size:value=>handlers.change({target:{id:'practice-size',value,matches:()=>false}}),
  data:()=>JSON.parse(stored.get(key)),sources:()=>sandbox.window.Practice.render('sources')};
}
let page=open();assert.equal(page.bank.questions.length,66);assert.equal(page.bank.topics.length,22);
const byId=Object.fromEntries(page.bank.questions.map(q=>[q.id,q]));
page.click('start',{chapter:'00'});let s=page.data().sessions.at(-1);
assert.equal(s.ids.length,6);assert.equal(new Set(s.ids).size,6);assert.ok(s.ids.every(id=>byId[id].chapter==='00'));
assert.ok(!page.html().includes('正确选项'));
page.click('submit');assert.equal(page.data().sessions.at(-1).submitted,false);
assert.ok(page.html().includes('连接卡'));assert.ok(!page.html().includes('type="radio"'));
page.click('to-quiz');
page.choose(s.ids[0],0);page=open();page.click('resume',{session:s.id});assert.ok(page.data().sessions[0].answers[s.ids[0]]===0);
// Keep the first draft, complete a newer one, then resume the older draft last.
page.size('all');page.click('quiz-topic',{chapter:'00',topic:'learning-path'});const second=page.data().sessions.at(-1);
for(const id of second.ids)page.choose(id,byId[id].correct);page.click('submit');
assert.ok(page.html().includes('首次作答 3/3'));
page.click('quiz-topic',{chapter:'00',topic:'learning-path'});const third=page.data().sessions.at(-1);
for(const id of third.ids)page.choose(id,(byId[id].correct+1)%4);page.click('submit');
assert.ok(page.html().includes('复练 0/3'));
page.click('wrong');const wrong=page.data().sessions.at(-1);assert.deepEqual(new Set(wrong.ids),new Set(third.ids));
page.click('to-quiz');
for(const id of wrong.ids)page.choose(id,byId[id].correct);page.click('submit');
const count=page.data().sessions.length;page.click('submit');assert.equal(page.data().sessions.length,count);
page.click('library');assert.ok(page.html().includes('0</strong> 道待复练'));
page.click('resume',{session:s.id});for(const id of s.ids)page.choose(id,(byId[id].correct+1)%4);page.click('submit');
assert.ok(page.data().sessions[0].finishedOrder>page.data().sessions.at(-1).finishedOrder);
page.click('wrong');const final=page.data().sessions.at(-1);assert.deepEqual(new Set(final.ids),new Set(s.ids));
page.click('library');page.size('all');page.click('start',{chapter:'01'});assert.equal(page.data().sessions.at(-1).ids.length,30);
assert.ok(page.sources().includes('CC BY-NC-SA 4.0'));assert.ok(page.sources().includes('破壁BreakingWall'));
assert.ok(open(true).html().includes('浏览器无法保存'));
console.log('PASS: chapter scope, no repeats, unanswered guard, draft restore, first/repeat counts, latest wrongs, resume order, all questions, attribution');
