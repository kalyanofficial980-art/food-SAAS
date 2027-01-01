'use strict';
// Dependency-free smoke harness: exercises UI rendering and state mutations with
// a minimal document adapter. It is not a substitute for a real browser test.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const M=require('../model.js');
const nodes=new Map,handlers={},events={},saved={};
function node(selector){
 if(!nodes.has(selector))nodes.set(selector,{innerHTML:'',textContent:'',open:false,handlers:{},classList:{add(){},remove(){}},addEventListener(n,f){this.handlers[n]=f},showModal(){this.open=true},close(){this.open=false},focus(){}});
 return nodes.get(selector);
}
const loc={hash:'#home',protocol:'http:',hostname:'localhost'};
const win={LifeModel:M,addEventListener(n,f){events[n]=f},scrollTo(){}};
const ctx=vm.createContext({window:win,document:{querySelector:node,addEventListener(n,f){handlers[n]=f}},location:loc,localStorage:{getItem:k=>saved[k]||null,setItem:(k,v)=>saved[k]=v},navigator:{},Intl,Date,JSON,console,setTimeout:()=>0,clearTimeout:()=>{},confirm:()=>true,FormData:class{constructor(f){return{entries:()=>Object.entries(f.values)}}}});
const run=s=>vm.runInContext(s,ctx);
run(fs.readFileSync(require.resolve('../app.js'),'utf8'));
assert.match(node('#app').innerHTML,/Make today count/);
run("editSettings()");node('#editor-form').handlers.submit({preventDefault(){},target:{values:{name:'Test',opening:'50.10',weeklyWork:'4',incomeTarget:'1000'}}});
assert.match(node('#app').innerHTML,/Hello, Test/);
function add(kind,values,type){
 run('edit('+JSON.stringify(kind)+',null,'+JSON.stringify(type||'')+')');
 node('#editor-form').handlers.submit({preventDefault(){},target:{values}});
 assert.equal(node('#editor').open,false,node('#form-error').textContent);
}
const d=M.dateKey();
add('transactions',{title:'Groceries',date:d,type:'expense',category:'Food',amount:'10.25'},'expense');
add('transactions',{title:'Payment',date:d,type:'income',category:'Technology',amount:'100'},'income');
assert.match(node('#app').innerHTML,/₹139\.85/);
add('tasks',{title:'Work',date:d,kind:'Work',note:''});
run("mutate(n=>{n.tasks[0].done=true})");
assert.match(node('#app').innerHTML,/1 work day logged/);
loc.hash='#money';events.hashchange();
add('budgets',{month:d.slice(0,7),category:'Food',amount:'100'});
assert.match(node('#app').innerHTML,/₹10\.25 spent/);
add('bills',{title:'Internet',date:d,amount:'500',status:'Postponed',note:''});
assert.match(node('#app').innerHTML,/Postponed/);
loc.hash='#habits';events.hashchange();
add('habits',{title:'Walk',start:d});
run('toggleHabit(state.habits[0].id,'+JSON.stringify(d)+')');
assert.match(node('#app').innerHTML,/1\/1/);
loc.hash='#more';events.hashchange();
add('goals',{title:'Fund',unit:'Money',target:'1000',current:'100',note:'',due:''});
assert.match(node('#app').innerHTML,/10%/);
run("moreTab='groceries';render()");
add('groceries',{title:'Milk',count:'500 ml',cost:'40'});
assert.match(node('#app').innerHTML,/Milk/);
run("moreTab='meals';render()");
add('meals',{title:'Lunch',date:d,time:'Lunch',note:''});
assert.match(node('#app').innerHTML,/Lunch/);
run("moreTab='notes';render()");
add('notes',{title:'Test',body:'<script>alert(1)</script>'});
assert.match(node('#app').innerHTML,/&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
assert.doesNotMatch(node('#app').innerHTML,/<script>alert/);
run("edit('transactions',state.transactions[0])");
node('#editor-form').handlers.submit({preventDefault(){},target:{values:{title:'Updated grocery',date:d,type:'expense',category:'Food',amount:'12.25'}}});
assert.equal(JSON.parse(saved['life-desk-v1']).transactions[0].title,'Updated grocery');
run("remove('transactions',state.transactions[0].id)");
assert.equal(JSON.parse(saved['life-desk-v1']).transactions.length,1);
for(const page of ['home','money','plan','habits','more']){loc.hash='#'+page;events.hashchange();assert.ok(node('#app').innerHTML.length>10)}
assert.equal(M.validate(JSON.parse(saved['life-desk-v1'])).notes[0].body,'<script>alert(1)</script>');
console.log('PASS: render/state smoke test for every screen, add/edit/delete flows, escaping, calculations and persistence adapter.');
