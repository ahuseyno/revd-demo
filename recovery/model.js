import {catalog} from './catalog.js';
const units=new Set(catalog.flatMap(c=>c.units));
export const KEY='revd.kratom.v1';
export const dayKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const localInput=(d=new Date())=>`${dayKey(d)}T${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
export const uid=()=>crypto.randomUUID();
export const fresh=()=>({version:1,plan:null,logs:[],practices:[],drafts:{},notified:[],settings:{reminders:false,details:false,contact:'',reason:''},sample:false});
const validDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&dayKey(new Date(s+'T12:00:00'))===s;
export function validatePlan(p){
  if(!p.product?.trim()||!p.form||!units.has(p.unit))throw Error('Enter a product, form, and measurement unit.');
  if(!p.stages?.length)throw Error('Add at least one stage.');
  const ordered=[...p.stages].sort((a,b)=>a.start.localeCompare(b.start));
  for(let i=0;i<ordered.length;i++){
    const s=ordered[i];
    if(!validDate(s.start)||!validDate(s.end)||s.end<s.start)throw Error('Each stage needs a valid start and end date.');
    if(i&&s.start<=ordered[i-1].end)throw Error('Stage dates overlap. Use separate date ranges.');
    if((new Date(s.end+'T12:00:00')-new Date(s.start+'T12:00:00'))/86400000>365)throw Error('Keep each stage within one year for this demo.');
    if(!s.doses?.length)throw Error('Add at least one time per stage.');
    const times=new Set();
    for(const d of s.doses){
      if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(d.time)||times.has(d.time))throw Error('Use valid, unique times within each stage.');
      if(p.mode!=='check'&&(d.amount===''||!Number.isFinite(Number(d.amount))||Number(d.amount)<=0))throw Error('Enter a positive amount for every dose. No amounts are calculated for you.');
      times.add(d.time);
    }
  }
  return {...p,product:p.product.trim(),stages:ordered.map(s=>({...s,doses:[...s.doses].map(d=>({...d,amount:p.mode==='check'?null:Number(d.amount)})).sort((a,b)=>a.time.localeCompare(b.time))}))};
}
export function schedule(p,day=dayKey()){
  if(!p||p.paused)return [];
  const stage=p.stages.find(s=>day>=s.start&&day<=s.end);
  return stage?stage.doses.map(d=>({id:`${p.id}:${day}:${d.id}`,at:`${day}T${d.time}`,day,time:d.time,amount:p.mode==='check'?null:Number(d.amount),product:p.product,form:p.form,unit:p.unit,stage:stage.name||'Plan stage'})):[];
}
export function status(event,logs,now=new Date()){
  const log=logs.find(l=>l.eventId===event.id);
  if(log){
    const changed=log.expected&&['at','amount','product','form','unit'].some(k=>log.expected[k]!==event[k]);
    if(changed)return 'Recorded · earlier plan';
    return log.status==='skipped'?'Recorded as skipped':log.aligned?'Logged as planned':'Logged differently';
  }
  const diff=new Date(event.at)-now;
  return diff< -30*60000?'Needs review':diff<=0?'Scheduled now':'Upcoming';
}
export function record(state,input,event=null,now=new Date()){
  const original=input.id?state.logs.find(l=>l.id===input.id):null;
  if(input.id&&!original)throw Error('This entry could not be found.');
  if(!input.product?.trim()||!input.unit||!input.form)throw Error('Enter the product, form, and unit.');
  const time=new Date(input.at);
  if(!Number.isFinite(time.getTime())||time>now)throw Error('Use the actual time, not a future time.');
  if(!['taken','skipped'].includes(input.status))throw Error('Choose taken or skipped.');
  if(input.status==='taken'&&(input.amount===''||!Number.isFinite(Number(input.amount))||Number(input.amount)<=0))throw Error('Enter the actual positive amount taken.');
  const expected=original?.expected||event;
  const eventId=original?.eventId||event?.id||null;
  if(eventId&&state.logs.some(l=>l.eventId===eventId&&l.id!==original?.id))throw Error('This scheduled dose already has an entry. Edit it in the journal.');
  const amount=input.status==='taken'?Number(input.amount):0;
  const aligned=!!expected&&input.status==='taken'&&amount===expected.amount&&input.product===expected.product&&input.unit===expected.unit&&input.form===expected.form&&Math.abs(time-new Date(expected.at))<=30*60000;
  const log={id:original?.id||uid(),eventId,expected:expected?{...expected}:null,product:input.product.trim(),form:input.form,unit:input.unit,at:input.at,amount,status:input.status,note:String(input.note||'').slice(0,5000),craving:Number(input.craving||0),aligned};
  if(original)state.logs[state.logs.indexOf(original)]=log;else state.logs.push(log);
  return log;
}
export function practice(state,id,note,day=dayKey()){
  const old=state.practices.find(p=>p.tool===id&&p.day===day);
  if(old){old.note=note;return false;}
  state.practices.push({id:uid(),tool:id,day,note});return true;
}
export function rewards(s){
  // Logging credit is capped by day; repeated doses never create unlimited XP.
  const days=new Set(s.logs.map(l=>l.at.slice(0,10)));
  let xp=0;for(const day of days){const logs=s.logs.filter(l=>l.at.startsWith(day));xp+=Math.min(3,logs.length)*5+Math.min(3,logs.filter(l=>l.aligned).length)*10;}
  xp+=s.practices.length*10;
  return {xp,level:1+Math.floor(xp/100),next:100-xp%100,aligned:s.logs.filter(l=>l.aligned).length};
}
export function totals(logs){const groups=new Map();for(const l of logs.filter(l=>l.status==='taken')){const key=JSON.stringify([l.product,l.form,l.unit]);const g=groups.get(key)||{product:l.product,form:l.form,unit:l.unit,amount:0};g.amount+=l.amount;groups.set(key,g);}return [...groups.values()].map(g=>({...g,amount:Number(g.amount.toFixed(6))}));}
export function due(s,now=new Date()){
  if(!s.settings.reminders)return [];
  return schedule(s.plan,dayKey(now)).filter(e=>{const age=now-new Date(e.at);return age>=0&&age<5*60000&&!s.logs.some(l=>l.eventId===e.id)&&!s.notified.includes(e.id);});
}
const icsText=s=>String(s).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
export function calendar(p){
  if(!p||p.paused)throw Error('Save an active plan before exporting.');
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//REVD//Recovery companion//EN','CALSCALE:GREGORIAN'];
  for(const stage of p.stages){let d=new Date(stage.start+'T12:00:00');while(dayKey(d)<=stage.end){for(const e of schedule(p,dayKey(d))){const stamp=e.at.replace(/[-:]/g,'')+'00';lines.push('BEGIN:VEVENT',`UID:${e.id}@revd-demo`,`DTSTAMP:${new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z/,'Z')}`,`DTSTART:${stamp}`,`SUMMARY:${icsText(p.mode==='check'?'Check-in · '+e.product:'Plan check-in: '+e.amount+' '+e.unit+' — '+e.product)}`,`DESCRIPTION:${icsText(p.mode==='check'?'Review your goal · '+e.stage:'Entered plan amount. Check your plan; this is not dosing advice. '+e.form)}`,'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Review your entered plan','END:VALARM','END:VEVENT');}d.setDate(d.getDate()+1);}}
  lines.push('END:VCALENDAR');return lines.join('\r\n');
}
export function sample(){
  const s=fresh();s.sample=true;const start=dayKey(),later=new Date();later.setDate(later.getDate()+3);const end=new Date();end.setDate(end.getDate()+6);
  s.plan=validatePlan({id:'fictional-plan',product:'Fictional product — not a dose guide',form:'Demo only',unit:'units',paused:false,stages:[{id:'s1',name:'Example stage A',start,end:dayKey(new Date(later.getFullYear(),later.getMonth(),later.getDate()-1)),doses:[{id:'d1',time:'09:00',amount:2},{id:'d2',time:'18:00',amount:2}]},{id:'s2',name:'Example stage B',start:dayKey(later),end:dayKey(end),doses:[{id:'d3',time:'09:00',amount:1},{id:'d4',time:'18:00',amount:1}]}]});
  s.practices=[{id:'sample-practice',tool:'ground',day:dayKey(),note:'Fictional example: I made space before deciding.'}];return s;
}
