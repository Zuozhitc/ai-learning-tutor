// Run with: node tests/prototype-smoke.cjs
// Tests storage and workflow behavior without a model or third-party dependencies.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = file => fs.readFileSync(path.join(__dirname, '..', 'dist', file), 'utf8');
const stored = new Map();
function open(hash = '#/', blocked = false) {
  const handlers = {}, windowHandlers = {};
  const app = {innerHTML:'', addEventListener:(name,fn)=>handlers[name]=fn, focus(){}, querySelector:()=>null};
  const toast = {textContent:'',classList:{add(){},remove(){}}};
  const sandbox = {
    console, Date, Math, setTimeout:()=>0, clearTimeout(){}, crypto:{randomUUID:()=>String(stored.size)+Math.random()},
    document:{getElementById:id=>id==='app'?app:id==='toast'?toast:null, querySelectorAll:()=>[]},
    location:{hash},
    localStorage:{getItem:key=>{if(blocked)throw Error('blocked');return stored.get(key)||null;},setItem:(key,value)=>{if(blocked)throw Error('blocked');stored.set(key,value);}},
    window:{addEventListener:(name,fn)=>windowHandlers[name]=fn,scrollTo(){}}
  };
  vm.createContext(sandbox);
  vm.runInContext(source('lessons.js'),sandbox);
  vm.runInContext(source('app.js'),sandbox);
  return {
    html:()=>app.innerHTML,
    click:(action,extra={})=>{handlers.click({target:{closest:()=>({dataset:{action,...extra},disabled:false})}});windowHandlers.hashchange();},
    input:(id,value)=>handlers.input({target:{id,value}}),
    check:index=>handlers.change({target:{matches:q=>q==='[data-check]',dataset:{check:String(index)},checked:true}}),
    units:sandbox.window.LESSONS
  };
}
let page = open();
assert.equal(page.units.length,3);
page.click('start',{unit:'probability_vs_regression'});
page.input('note-draft','<script>test</script>');
page.click('save-note');
assert.ok(page.html().includes('&lt;script&gt;test&lt;/script&gt;'));
page.click('to-check');
page.input('answer','甲是分类，0.8 是概率；乙是回归，800 元是金额预测。');
page.click('submit');
page.check(0);
page.check(1);
page.check(2);
page = open('#/learn/probability_vs_regression');
assert.ok(page.html().includes('甲是分类，0.8 是概率'));
assert.ok(page.html().includes('data-check="2" checked'));
assert.ok(!page.html().includes('浏览器暂时无法保存进度'));
page.click('back-help');
assert.ok(page.html().includes('围绕同一个目标，再补充一点'));
page.click('to-check');
assert.ok(page.html().includes('甲是分类，0.8 是概率'));
page.click('finish');
assert.ok(page.html().includes('已结束 · 自查完成'));
page.click('records');
assert.ok(page.html().includes('自查要点 3/3'));
page.click('start',{unit:'classification_vs_clustering'});
page.click('to-check');
page.click('skip');
assert.ok(page.html().includes('已结束 · 跳过确认'));
page.click('start',{unit:'probability_to_action'});
page.click('to-check');
page.input('answer','我仍不确定阈值。');
page.click('submit');
page.check(0);
page.click('finish');
assert.ok(page.html().includes('已结束 · 待复查'));
assert.ok(open('#/',true).html().includes('浏览器暂时无法保存进度'));
console.log('PASS: restore, escaped notes, clarification, self-check, skip, partial review, storage fallback');
