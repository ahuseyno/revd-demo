import {dayKey,localInput,uid,fresh,validatePlan,schedule,record,rewards as oldScore} from './model.js?v=5';
import {category,goals,shop} from './catalog.js';
export const storageKey='revd.recovery.v2';
export const shift=(n,date=dayKey())=>{const d=new Date(date+'T12:00');d.setDate(d.getDate()+n);return dayKey(d)};
export const days=(count,end=dayKey())=>Array.from({length:count},(_,i)=>shift(i-count+1,end));
export const blank=()=>({version:2,profiles:[],active:'',logs:[],sessions:[],notes:{},checkins:{},ledger:[],purchases:[],equipped:{},custom:[],reports:{},notified:[],settings:fresh().settings,sample:false});
export function migrate(old){
 const s=blank();
 if(!old||old.version!==1)return s;
 const p=old.plan?{...old.plan,mode:'dose'}:null;
 const profile={id:uid(),kind:'kratom',name:p?.product||'Kratom',form:p?.form||'Plain leaf / powder',unit:p?.unit||'g',goal:goals[p?2:0],plan:p,created:dayKey()};
 s.profiles.push(profile);s.active=profile.id;
 s.logs=old.logs.map(l=>({...l,profile:profile.id}));
 s.settings={...s.settings,...old.settings};s.notified=old.notified||[];
 s.sessions=old.practices.map(l=>({...l,profile:profile.id,trigger:'Earlier practice',before:null,after:null}));
 s.notes=Object.fromEntries(Object.entries(old.drafts||{}).map(([k,v])=>[profile.id+':'+k,v]));
 const xp=oldScore(old).xp;
 if(xp)s.ledger.push({id:'legacy',xp,coins:0,label:'Previous progress',day:dayKey(),attr:'Consistency'});
 return s;
}
export const events=(s,date=dayKey())=>s.profiles.flatMap(p=>schedule(p.plan,date).map(e=>({...e,profile:p.id,mode:p.plan.mode||'dose'}))).sort((a,b)=>a.time.localeCompare(b.time));
export function remindersDue(s,now=new Date()){
 if(!s.settings.reminders||s.sample)return [];
 return events(s,dayKey(now)).filter(e=>{
   const age=now-new Date(e.at);
   return age>=0&&age<300000&&!s.notified.includes(e.id)&&!s.logs.some(x=>x.eventId===e.id)&&!s.checkins[e.day]?.events?.[e.id];
 });
}
export const rules={
 morning:[10,2,1,'Awareness','Daily check-in'],log:[10,2,1,'Awareness','Honest record'],plan:[10,2,1,'Consistency','Plan review'],follow:[25,5,1,'Consistency','Followed daily plan'],practice:[15,3,3,'Resilience','Support practice'],reflect:[10,2,2,'Awareness','Urge reflection'],connect:[20,4,1,'Connection','Reached out'],healthy:[15,3,3,'Vitality','Healthy activity'],learn:[25,5,1,'Wisdom','Short lesson'],evening:[15,3,1,'Awareness','Evening reflection'],week:[75,15,1,'Wisdom','Weekly review'],badge:[100,25,1,'Resilience','Milestone']
};
export function earn(s,type,key='',day=dayKey()){
 const [xp,coins,cap,attr,label]=rules[type];
 const period=['learn','badge'].includes(type)?'once':type==='week'?shift(-((new Date(day+'T12:00').getDay()+6)%7),day):day;
 const group=type+':'+period;
 const id=group+':'+key;
 if(s.ledger.some(l=>l.id===id)||(!['learn','badge'].includes(type)&&s.ledger.filter(l=>l.group===group).length>=cap))return false;
 s.ledger.push({id,group,type,xp,coins,day,attr,label});return true;
}
export const achievements=s=>[
 ['first','Breaking the ice','Check in once',Object.keys(s.checkins).length,1],
 ['know','Know yourself','Notice five different triggers',new Set(s.sessions.map(x=>x.trigger).filter(t=>t&&t!=='Earlier practice'&&t!=='Other')).size,5],
 ['wave','Wave rider','Complete ten interventions',s.sessions.length,10],
 ['together','Stronger together','Reach out on five days',s.ledger.filter(l=>l.type==='connect').length,5],
 ['pattern','Pattern detective','Review four weeks',s.ledger.filter(l=>l.type==='week').length,4],
 ['return','The comeback','Practice after a setback',s.sessions.filter(x=>x.reset).length,1],
 ['life','Building a new life','Complete 50 healthy activities',s.ledger.filter(x=>x.type==='healthy').length,50]
];
export function milestones(s){for(const [id,,,value,limit] of achievements(s))if(value>=limit)earn(s,'badge',id)}
export const levels=[[1,0,'The beginning'],[2,100,'Showing up'],[3,250,'Finding balance'],[5,600,'Building momentum'],[10,1800,'Becoming stronger'],[15,3500,'Finding freedom'],[20,6000,'Resilient'],[30,12000,'Future You'],[50,30000,'The mentor']];
export function balance(s){
 const xp=s.ledger.reduce((n,l)=>n+l.xp,0),coins=s.ledger.reduce((n,l)=>n+l.coins,0)-s.purchases.reduce((n,x)=>n+x.cost,0);
 const idx=levels.findLastIndex(l=>l[1]<=xp),[base,min,title]=levels[idx],next=levels[idx+1];
 const step=next?(next[1]-min)/(next[0]-base):1000,level=base+Math.floor((xp-min)/step);
 return {xp,coins,level,title,start:Math.ceil(min+(level-base)*step),next:Math.ceil(min+(level-base+1)*step)};
}
export function buy(s,id){
 const item=[...shop,...s.custom].find(x=>x[0]===id);
 if(!item)throw Error('Reward not found.');
 const [,name,slot,cost]=item;
 if(!Number.isSafeInteger(cost)||cost<=0||balance(s).coins<cost)throw Error('You need more coins for that reward.');
 if(slot!=='real'&&s.purchases.some(p=>p.id===id))throw Error('You already own this item.');
 s.purchases.push({id,cost,name,slot,day:dayKey()});if(slot!=='real')s.equipped[slot]=id;
}
export function logEntry(s,p,fields,event,now=new Date()){
 const existing=s.logs.find(l=>l.id===fields.id);
 if((event&&event.profile!==p.id)||(existing&&existing.profile!==p.id))throw Error('Choose an entry from the same profile.');
 if(fields.cost!=null&&(!Number.isFinite(Number(fields.cost))||Number(fields.cost)<0))throw Error('Enter a valid cost.');
 const input={...fields,product:existing?.product||p.name,unit:existing?.unit||p.unit,form:existing?.form||p.form};
 if(input.status==='unknown'){input.status='skipped';input.amount=''}
 const log=record(s,input,event,now);log.profile=p.id;
 if(fields.status==='unknown'){log.status='unknown';log.amount=null}
 log.cost=fields.cost===''||fields.cost==null?null:Number(fields.cost);
 log.trigger=fields.trigger||'';log.craving=fields.craving===''?null:log.craving;
 if(!existing)earn(s,'log','',dayKey(now));
 return log;
}
export const supportsDose=p=>!category(p.kind).behavior&&p.kind!=='alcohol'&&p.form!=='Nonprescription / unknown';
export function buildPlan(p,stages,mode,review,previous=p.plan){
 if(mode==='dose'&&!supportsDose(p))throw Error('Use check-ins for this profile.');
 if(!['dose','check'].includes(mode))throw Error('Select a plan type.');
 const base={id:previous?.mode===mode?previous.id:uid(),mode,review,product:p.name,form:p.form,unit:p.unit,paused:previous?.paused||false};
 return validatePlan({...base,stages});
}
export function analyze(s,p,span=7,end=dayKey()){
 const dates=days(span,end),rows=s.logs.filter(x=>x.profile===p.id&&dates.includes(x.at.slice(0,10))),sessions=s.sessions.filter(x=>x.profile===p.id&&dates.includes(x.day));
 const grouped={},triggers={},hours={};
 const points=dates.map(day=>{
   const logs=rows.filter(l=>l.at.startsWith(day)),visits=sessions.filter(x=>x.day===day);
   const all=events(s,day).filter(e=>e.profile===p.id);
   const reviews=all.filter(e=>e.mode==='check'),completed=reviews.filter(e=>s.checkins[day]?.events?.[e.id]).length;
   const planned=all.filter(e=>e.mode==='dose'&&e.unit===p.unit);
   const matched=planned.filter(e=>s.logs.some(l=>l.eventId===e.id&&l.aligned&&l.expected?.at===e.at&&l.expected.amount===e.amount)).length;
   const same=logs.filter(l=>l.product===p.name&&l.unit===p.unit&&l.form===p.form);
   const actual=same.length&&!same.some(l=>l.status==='unknown')?same.reduce((n,l)=>n+l.amount,0):null;
   const known=same.length&&same.every(l=>l.cost!=null||l.status==='skipped');
   const spending=known?same.reduce((n,l)=>n+(l.cost||0),0):null;
   const {mood,energy,sleep}=s.checkins[day]||{};
   return {day,actual,planned:planned.length?planned.reduce((n,e)=>n+e.amount,0):null,matched:matched+completed,count:planned.length+reviews.length,visits:visits.length,spending,mood,energy,sleep};
 });
 for(const x of [...sessions,...rows]){
  if(x.trigger)triggers[x.trigger]=(triggers[x.trigger]||0)+1;
  if(x.at&&(x.before!=null||x.craving>0)){const h=x.at.slice(11,13);hours[h]=(hours[h]||0)+1}
 }
 for(const x of sessions){
  if(x.before==null||x.after==null)continue;
  const g=grouped[x.tool]??={count:0,delta:0};g.count++;g.delta+=x.before-x.after;
 }
 const ranked=Object.entries(grouped).map(([id,g])=>({id,count:g.count,delta:g.delta/g.count})).sort((a,b)=>b.delta-a.delta);
 const costDays=points.filter(x=>x.spending!=null);
 const savings=p.baseline!=null&&p.baseline!==''&&costDays.length?costDays.reduce((n,x)=>n+Number(p.baseline)-x.spending,0):null;
 const recorded=points.filter(x=>x.actual!=null);
 const average=recorded.length?recorded.reduce((n,x)=>n+x.actual,0)/recorded.length:null;
 const change=average==null||p.usual==null?null:average-p.usual;
 const sort=obj=>Object.entries(obj).sort((a,b)=>b[1]-a[1]);
 return {points,rows,sessions,ranked,average,change,triggers:sort(triggers),hours:sort(hours),savings,costDays:costDays.length};
}
export function demo(now=new Date()){
 const s=blank();s.sample=true;const today=dayKey(now);
 const a={id:'example',kind:'custom',name:'Example A',form:'Fictional product',unit:'units',goal:goals[2],usual:6,baseline:9,created:shift(-15,today)};
 const b={id:'screen',kind:'social',name:'Social media',form:'Social feed',unit:'minutes',usual:60,goal:goals[1],created:a.created};
 s.profiles=[a,b];s.active=a.id;s.settings.reason='I want my evenings back.';
 a.plan=buildPlan(a,[0,1,2].map(i=>({name:['Getting started','Finding rhythm','Review week'][i],start:shift(i*7-10,today),end:shift(i*7-4,today),doses:['09:00','18:00'].map(time=>({time,amount:3-i,id:uid()}))})),'dose',shift(3,today));
 b.plan=buildPlan(b,[{name:'Evening reflection',start:a.created,end:shift(7,today),doses:[{time:'20:00',id:uid()}]}],'check','');
 for(let i=14;i>0;i--){
  const day=shift(-i,today);s.checkins[day]={mood:3+i%3,sleep:6+i%3,energy:2+i%4};earn(s,'morning','',day);
  const trigger=['Stress','Routine','Stress','Boredom','Loneliness'][i%5];
  for(const e of events(s,day).filter(e=>e.profile===a.id)){
   if(i===4&&e.time==='18:00')continue;
   const l=record(s,{...e,id:undefined,status:'taken',amount:e.amount+(i%4===0?1:0),craving:i%6},e,now);l.profile=a.id;l.cost=2+i%3;
  }
  s.logs.push({id:uid(),profile:b.id,product:b.name,unit:b.unit,form:b.form,at:day+'T19:00',amount:15+i*3,status:'taken',craving:i%5,note:''});
  earn(s,'log','',day);earn(s,'practice','',day);
  s.sessions.push({id:uid(),profile:a.id,day,at:day+'T'+(i%3?'18':'12')+':30',trigger,tool:['ground','wave','connect'][i%3],before:6+i%4,after:3+i%3,note:i===1?'Moving to the garden helped me reset.':''});
 }
 milestones(s);return s;
}
