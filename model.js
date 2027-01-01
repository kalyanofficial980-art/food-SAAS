(function(root,factory){const model=factory();if(typeof module==='object'&&module.exports)module.exports=model;else root.LifeModel=model;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const VERSION=1, KEYS=['tasks','habits','transactions','budgets','goals','groceries','meals','notes','bills'];
  const CATEGORIES=['Food','Transport','Internet','Health','Personal','Home','Education','Business','EMI','Subscriptions','Other'];
  const INCOME=['Work','Technology','Other'];
  const MAX_MONEY=1000000000000;
  const id=()=>typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);
  const dateKey=(date=new Date())=>{const d=new Date(date);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const parseDate=s=>new Date(s+'T12:00:00');
  const isDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(+parseDate(s))&&dateKey(parseDate(s))===s;
  const addDays=(s,n)=>{const d=parseDate(s);d.setDate(d.getDate()+n);return dateKey(d)};
  const monday=s=>{let d=parseDate(s);return addDays(s,-((d.getDay()+6)%7))};
  const monthRange=s=>{const d=parseDate(s);const first=dateKey(new Date(d.getFullYear(),d.getMonth(),1));const end=dateKey(new Date(d.getFullYear(),d.getMonth()+1,0));return [first,end]};
  const weekRange=s=>[monday(s),addDays(monday(s),6)];
  const inRange=(d,r)=>d>=r[0]&&d<=r[1];
  const money=s=>{const str=String(s).trim();if(!/^\d+(?:\.\d{1,2})?$/.test(str))throw Error('Enter a valid rupee amount (up to 2 decimal places).');const [a,b='']=str.split('.');const p=Number(a)*100+Number(b.padEnd(2,'0'));if(!Number.isSafeInteger(p)||p<0||p>MAX_MONEY)throw Error('Amount is too large.');return p};
  const amount=p=>String((p/100).toFixed(2)).replace(/\.00$/,'');
  const rupees=p=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:p%100?2:0,minimumFractionDigits:p%100?2:0}).format(p/100);
  const empty=()=>({version:VERSION,settings:{name:'',opening:0,weeklyWork:3,incomeTarget:0},tasks:[],habits:[],transactions:[],budgets:[],goals:[],groceries:[],meals:[],notes:[],bills:[]});
  const integer=(n,max=MAX_MONEY)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
  const str=(v,max=200)=>typeof v==='string'&&v.length<=max;
  const nonempty=(v,max=200)=>str(v,max)&&v.trim().length>0;
  const month=v=>typeof v==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(v);
  const oneOf=(v,list)=>list.includes(v);
  const bool=v=>typeof v==='boolean';
  const common=x=>x&&typeof x==='object'&&!Array.isArray(x)&&nonempty(x.id,100);
  const validators={
    tasks:x=>common(x)&&nonempty(x.title)&&isDate(x.date)&&oneOf(x.kind,['Personal','Work','Technology','Study','Health','Other'])&&bool(x.done)&&str(x.note,1000),
    habits:x=>common(x)&&nonempty(x.title)&&isDate(x.start)&&Array.isArray(x.days)&&x.days.length<=10000&&x.days.every(d=>isDate(d)&&d>=x.start)&&new Set(x.days).size===x.days.length,
    transactions:x=>common(x)&&nonempty(x.title)&&isDate(x.date)&&integer(x.amount)&&x.amount>0&&oneOf(x.type,['income','expense'])&&oneOf(x.category,x.type==='income'?INCOME:CATEGORIES),
    budgets:x=>common(x)&&month(x.month)&&oneOf(x.category,CATEGORIES)&&integer(x.amount)&&x.amount>0,
    goals:x=>common(x)&&nonempty(x.title)&&integer(x.target)&&x.target>0&&integer(x.current)&&oneOf(x.unit,['Money','Days','Tasks','Custom'])&&str(x.note,1000)&&(x.due===''||isDate(x.due)),
    groceries:x=>common(x)&&nonempty(x.title)&&str(x.count,100)&&integer(x.cost)&&bool(x.done),
    meals:x=>common(x)&&isDate(x.date)&&oneOf(x.time,['Breakfast','Lunch','Snack','Dinner','Other'])&&nonempty(x.title,500)&&str(x.note,1000),
    notes:x=>common(x)&&nonempty(x.title)&&str(x.body,5000)&&isDate(x.date),
    bills:x=>common(x)&&nonempty(x.title)&&integer(x.amount)&&x.amount>0&&isDate(x.date)&&oneOf(x.status,['Planned','Postponed','Paid'])&&str(x.note,1000)
  };
  function validate(raw){
    if(!raw||typeof raw!=='object'||raw.version!==VERSION)throw Error('Unsupported backup format.');
    const s=raw.settings;
    if(!s||!str(s.name,80)||!integer(s.opening)||!integer(s.weeklyWork,7)||!integer(s.incomeTarget))throw Error('Invalid settings.');
    const output=empty();output.settings={name:s.name,opening:s.opening,weeklyWork:s.weeklyWork,incomeTarget:s.incomeTarget};
    const fields={tasks:['id','title','date','kind','done','note'],habits:['id','title','start','days'],transactions:['id','title','date','amount','type','category'],budgets:['id','month','category','amount'],goals:['id','title','target','current','unit','note','due'],groceries:['id','title','count','cost','done'],meals:['id','date','time','title','note'],notes:['id','title','body','date'],bills:['id','title','amount','date','status','note']};
    for(const k of KEYS){
      if(!Array.isArray(raw[k])||raw[k].length>10000||raw[k].some(x=>!validators[k](x))||new Set(raw[k].map(x=>x.id)).size!==raw[k].length)throw Error('Invalid '+k+' data.');
      output[k]=raw[k].map(x=>Object.fromEntries(fields[k].map(f=>[f,f==='days'?[...x[f]]:x[f]])));
    }
    if(new Set(output.budgets.map(x=>x.month+':'+x.category)).size!==output.budgets.length)throw Error('Duplicate monthly budgets.');
    return output;
  }
  function totals(state,range=null){const rows=state.transactions.filter(x=>!range||inRange(x.date,range));const income=rows.filter(x=>x.type==='income').reduce((n,x)=>n+x.amount,0);const expenses=rows.filter(x=>x.type==='expense').reduce((n,x)=>n+x.amount,0);const technology=rows.filter(x=>x.type==='income'&&x.category==='Technology').reduce((n,x)=>n+x.amount,0);return{income,expenses,technology,net:income-expenses,balance:state.settings.opening+income-expenses}}
  const budgetSpent=(state,b)=>state.transactions.filter(x=>x.type==='expense'&&x.category===b.category&&x.date.slice(0,7)===b.month).reduce((n,x)=>n+x.amount,0);
  const workDays=(state,range)=>new Set(state.tasks.filter(x=>x.done&&x.kind==='Work'&&inRange(x.date,range)).map(x=>x.date)).size;
  function habitStats(state,date){const active=state.habits.filter(h=>h.start<=date);return{total:active.length,done:active.filter(h=>h.days.includes(date)).length}}
  const progress=(done,target)=>target>0?Math.max(0,Math.min(100,Math.round(done/target*100))):0;
  return {VERSION,KEYS,CATEGORIES,INCOME,id,dateKey,parseDate,isDate,addDays,monday,monthRange,weekRange,inRange,money,amount,rupees,empty,validate,totals,budgetSpent,workDays,habitStats,progress};
});
