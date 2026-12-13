import {dayKey,localInput,uid,calendar,status,KEY} from './model.js?v=5';
import {catalog,category,goals,tools,triggers,suggestions,missions,lessons,shop} from './catalog.js';
import {storageKey,blank,migrate,events,earn,rules,milestones,balance,logEntry,achievements,buildPlan,analyze,buy,demo,shift,days,levels,remindersDue,supportsDose as canDose} from './domain.js';
import {icon,landscape,future} from './art.js';
const $=sel=>document.querySelector(sel);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(date,format={month:'short',day:'numeric'})=>new Date(date+'T12:00').toLocaleDateString('en-US',format);
const num=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:6});
const avgText=v=>Math.abs(v)<0.01&&v!==0?num(v):num(Number(v.toFixed(2)));
const money=v=>Number(v).toLocaleString('en-US',{style:'currency',currency:'USD'});
const btn=(label,action,kind='',val='')=>`<button type="button" class="btn ${kind}" data-act="${action}" data-val="${esc(val)}">${label}</button>`;
const link=(label,action,val='')=>btn(label,action,'link',val);
const field=(label,name,value='',type='text',more='')=>`<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${more}></label>`;
const area=(label,name,value='',placeholder='')=>`<label>${label}<textarea rows="3" maxlength="5000" name="${name}" placeholder="${esc(placeholder)}">${esc(value)}</textarea></label>`;
const options=(list,val)=>list.map(o=>{const [k,name]=Array.isArray(o)?o:[o,o];return `<option value="${esc(k)}" ${k===val?'selected':''}>${esc(name)}</option>`}).join('');
const select=(label,name,list,v)=>`<label>${label}<select name="${name}">${options(list,v)}</select></label>`;
const check=(label,name,v=false,req='')=>`<label class="check"><input type="checkbox" name="${name}" ${v?'checked':''} ${req}>${label}</label>`;
const submit=label=>`<p role="alert" class="error"></p><button class="btn full" type="submit">${label}</button>`;
const panel=(title,body,extra='',cl='')=>`<section class="panel ${cl}"><div class="flex"><h2>${title}</h2>${extra}</div>${body}</section>`;
const tip=t=>`<p class="hint">${t}</p>`;
const head=(title,intro,action='')=>`<header class="flex page"><div><h1 tabindex="-1">${title}</h1><p>${intro}</p></div>${action}</header>`;
const bar=(value,max)=>`<progress max="${max||1}" value="${value}" aria-label="${value} of ${max}"></progress>`;
const dialog=$('#dialog');
let saveOK=true,loadingError=false;
function load(){
 try{const v=localStorage.getItem(storageKey);if(v)return JSON.parse(v);
 return migrate(JSON.parse(localStorage.getItem(KEY)))}catch{saveOK=false;loadingError=true;return blank()}
}
let s=load(),real=s,view='today',date=dayKey(),range=7,metric='actual',draft,selectedEvent,selectedLog,session,timer,timeout,previousDay=dayKey();
const profile=()=>s.profiles.find(p=>p.id===s.active);
const kind=()=>category(profile()?.kind);
const byId=id=>s.profiles.find(p=>p.id===id);
function save(){
 if(s.sample)return true;
 if(loadingError)return false;
 try{localStorage.setItem(storageKey,JSON.stringify(s));saveOK=true;return true}catch{saveOK=false;return false}
}
function toast(t){const el=$('#toast');el.hidden=false;el.textContent=t;clearTimeout(timeout);timeout=setTimeout(()=>el.hidden=true,4800)}
function open(title,html){dialog.innerHTML=`<div class="flex"><h2 id="title">${title}</h2>${btn(icon('close')+'<span class="sr">Close</span>','close','round')}</div>${html}`;dialog.setAttribute('aria-labelledby','title');if(!dialog.open)dialog.showModal();dialog.querySelector('.round').focus();dialog.scrollTop=0}
function error(t){const box=$(dialog.open?'dialog .error':'main .error');if(box){box.textContent=t;box.scrollIntoView({block:'nearest'})}else toast(t)}
function go(id){dialog.close();view=id;render();window.scrollTo(0,0);$('h1')?.focus({preventScroll:true})}
function commit(msg,next=view){
 const before=lastBalance;milestones(s);const after=balance(s),gain=after.xp-before.xp;
 const saved=save();go(next);toast(saved?msg+(gain>0?`  +${gain} XP  ·  +${after.coins-before.coins} coins`:''):'Saving failed. Export your data before leaving.')
}
let lastBalance=balance(s);
const menu=[['today','Today'],['plan','My plan'],['help','Intervene'],['insights','Insights'],['journey','Journey']];
function nav(){return menu.map(([id,t])=>`<button data-act="go" data-val="${id}" class="${id} ${view===id||id==='help'&&view==='practice'?'active':''}">${icon(id)}${t}</button>`).join('')}
const brand=`<div class="brand">REV<b>’</b>D<b>.</b></div>`;
function render(){
 const r=lastBalance=balance(s),p=profile();
 $('#app').innerHTML=`<div class="shell"><aside>${brand}<small>RECOVERY COMPANION</small><nav>${nav()}</nav><div class="asidefoot">${btn(icon('journal')+' Journal','go','plain','journal')}${btn(icon('settings')+' Settings','settings','plain')}<p>Saved in this browser<br>${s.sample?'Fictional demo session':'No account required'}</p></div></aside>
 <main><div class="top flex"><div class="mobile">${brand}</div><span class="desktop">${fmt(dayKey(),{weekday:'long',month:'long',day:'numeric'})}</span><div class="row">${btn(`<b>Lv ${r.level}</b> · ${r.xp} XP <span class="coin">◆</span> ${r.coins}`,'go','pill','journey')}${btn(icon('settings')+'<span class="sr">Settings</span>','settings','round')}</div></div>
 ${s.sample?`<div class="demo flex"><span>Fictional example · Edits last for this session only</span>${link('Exit demo','exit')}</div>`:''}
 ${!saveOK?'<div class="alert">Saving is unavailable. Export your records before closing.</div>':''}
 ${p&&view!=='practice'?`<div class="switch"><select aria-label="Active profile" id="profile">${options(s.profiles.map(x=>[x.id,category(x.kind).icon+'  '+x.name]),s.active)}</select>${link('+ Add profile','library')}${link('Journal','go','journal')}</div>`:''}
 ${({today,plan,help,practice,insights,journey,journal,editor}[view])()}
 <footer>${icon('shield')} ${s.sample?'Fictional data':'Browser-only records'} · Adult UX prototype · ${link('Support & safety','care')}</footer></main><nav class="bottom">${nav()}</nav></div>`
}
function welcome(){
 return `<section class="hero welcome">${landscape()}<div><small>YOUR RECOVERY COMPANION</small><h1 tabindex="-1">Make room for<br>Future You.</h1><p>Start by noticing a pattern, following a care plan or getting through a difficult moment.</p><div class="row">${btn('Choose my focus','library')}${btn('Explore a sample week','demo','light')}</div></div></section>
 <div class="grid">${supportCard()}${panel('Start where you are',`<p>Track substances or behaviors side by side. Set a goal for each one and change it whenever you need.</p>${link('Browse all 16 categories','library')}`)}</div>`
}
function supportCard(){return `<section class="support"><div><small>WHEN AN URGE HITS</small><h2>Not today, Dopie.</h2><p>Choose one thing that helps right now.</p>${btn(icon('help')+' Get support','go','orange','help')}</div><img src="../assets/dopie.png" alt=""></section>`}
function today(){
 const p=profile();if(!p)return welcome();
 const day=dayKey(),ev=events(s),done=ev.filter(e=>linked(e)).length,checkin=s.checkins[day]?.mood,score=balance(s);
 const actions=[['Daily check-in','checkin','morning'],['Review my plan','review','plan'],['A healthy activity','healthy','healthy'],['Evening reflection','evening','evening']];
 return `${head('Today, at your pace.',esc(p.goal)+' · '+esc(p.name),btn(icon('plus')+' Log '+(kind().behavior?'activity':'intake'),'log','orange'))}
 <section class="hero">${landscape(s.equipped)}<div><small>${ev.length?done+' OF '+ev.length+' CHECK-INS RECORDED':'YOUR DAILY CHECK-IN'}</small><h2>${ev.length?done===ev.length?'All checked in.':'Your day so far.':'Find your rhythm.'}</h2><p>${esc(s.settings.reason)||'Choose one small step for yourself today.'}</p>${btn(checkin?'Update check-in':'Check in with REV','checkin')}</div></section>
 ${p.plan?.review&&p.plan.review<=day&&!p.plan.paused?`<div class="guide">Your plan review is due for ${esc(p.name)}. ${link('View my plan','go','plan')}</div>`:''}<div class="grid"><div class="stack">${panel('Today’s schedule',`${timeline(ev)}${ev.length?'':btn(p.plan?'Review my plan':'Create a plan','go','light','plan')}` ,link('All plans','go','plan'))}
 ${panel('Daily activities',actions.map(([t,a,k])=>`<button class="line" data-act="${a}">${icon(s.ledger.some(l=>l.day===day&&l.type===k)?'check':'plus')}<strong>${t}</strong><span>${s.ledger.some(l=>l.day===day&&l.type===k)?'Practiced':'+'+rules[k][0]+' XP'}</span></button>`).join(''))}</div>
 <div class="stack">${supportCard()}${panel('Your journey',`<div class="flex"><strong>Level ${score.level} · ${score.title}</strong>${icon('journey')}</div>${bar(score.xp-score.start,score.next-score.start)}<p>${score.next-score.xp} XP to the next level</p>${link('Visit your space','go','journey')}`)}${panel('Your latest record',recent(p),link('Journal','go','journal'))}</div></div>`
}
function recent(p){const l=s.logs.filter(x=>x.profile===p.id).sort((a,b)=>b.at.localeCompare(a.at))[0];return l?`<strong>${amount(l)}</strong>${tip(esc(l.product)+' · '+l.at.replace('T',' '))}`:tip('Your first record will appear here.')}
function library(){
 open('Choose a focus',`<p>Each profile has its own goal, form and unit. Add another any time.</p>${field('Search substances or behaviors','search','','search','autocomplete="off"')}<div class="library">${catalog.map(c=>`<button data-act="setup" data-val="${c.id}" data-search="${esc((c.name+' '+c.forms.join(' ')+' '+c.aliases).toLowerCase())}"><span>${c.icon}</span>${c.name}</button>`).join('')}</div><p id="empty" hidden>No matches. Try “custom”.</p>`)
}
function guide(c){return `<div class="guide">${esc(c.guide)} <a href="${c.source}" target="_blank" rel="noreferrer">${c.source.includes('findtreatment')?'Find US support':'Read more'}</a></div>`}
function setup(id,existing){
 const c=category(id),p=existing||{};
 open(c.icon+' '+c.name,`<form id="profileForm" data-kind="${id}" data-id="${p.id||''}">${guide(c)}
 ${existing?tip(esc(p.name)+' · '+esc(p.form)+' · '+esc(p.unit)+'. Add a new profile for another form, product or unit.'):`${field(c.behavior?'Activity name':'Product name and label strength, if known','name',id==='custom'?'':c.name,'text','required maxlength="100"')}<div class="pair">${select(c.behavior?'Activity type':'Form','form',c.forms)}${select('Tracking unit','unit',c.units)}</div>`}
 ${select('My goal','goal',c.behavior||id==='alcohol'?goals.filter(x=>!x.includes('taper')):goals,p.goal)}
  ${field('Usual daily amount (optional)','usual',p.usual,'number','min="0" step="any"')}
 ${tip('In your tracking unit. Used only for comparison with recorded days.')}
 ${field('Usual daily spending in USD (optional)','baseline',p.baseline,'number','min="0" step="0.01"')}
 ${tip('Used for savings estimates on days with recorded costs. Records are unencrypted in this browser. Use fictional data for this demo.')}
 ${submit(existing?'Save profile':'Add profile')}</form>`)
}
const amount=x=>x.status==='unknown'?'Amount unknown':x.status==='skipped'?'Skipped · 0':`${num(x.amount)} ${esc(x.unit)}`;
const linked=e=>s.logs.find(l=>l.eventId===e.id)||s.checkins[e.day]?.events?.[e.id];
function timeline(list){
 return list.length?list.map(e=>{
  const entry=linked(e),isCheck=e.mode==='check',upcoming=e.at>localInput();
  const text=isCheck?(entry?'Reviewed':upcoming?'Upcoming':'Check in'):entry?.status==='unknown'?'Amount unknown':status(e,s.logs);
  return `<div class="event"><time>${e.time}</time><div><strong>${esc(e.product)}${isCheck?'':' · '+amount(e)}</strong><p>${esc(e.stage)} · ${esc(e.form)}</p><small>${text}</small></div>${isCheck&&entry||upcoming&&!entry?'':btn(entry?'Edit':isCheck?'Review':'Record',entry?'editLog':'event','light',entry?.id||e.id)}</div>`
 }).join('')+tip('All profiles · Local time. An overdue entry is for review. Follow your care plan for missed doses.'):tip('No entries scheduled for this day.')
}
function plan(){
 const p=profile();if(!p)return welcome();
 const plan=p.plan;
 return head('My plan',esc(p.name)+' · '+esc(p.goal),link('Edit goal','editProfile'))+guide(kind())+
 panel(plan?plan.mode==='check'?'Support check-ins':'Your entered schedule':'Build a schedule',
 plan?`${plan.paused?tip('Plan paused in REV’D. Your care instructions are unchanged.'):''}${plan.stages.map(t=>`<div class="stage"><div><strong>${esc(t.name||'Stage')}</strong><p>${fmt(t.start)} – ${fmt(t.end)} · ${t.end.slice(0,4)}</p></div><div>${t.doses.map(d=>`<p>${d.time} ${plan.mode==='check'?'· Review':' · '+amount({...d,unit:p.unit})}</p>`).join('')}${plan.mode==='check'?'':tip('Daily total · '+amount({amount:t.doses.reduce((n,d)=>n+d.amount,0),unit:p.unit}))}</div></div>`).join('')}
 ${plan.review?tip('Review date · '+plan.review):''}<div class="row">${btn('Edit stages','editPlan')}${btn(plan.paused?'Resume plan':'Pause plan','pause','light')}${plan.paused?'':link('Calendar export','exportPlan')}</div>`:`<p>Add check-in times${canDose(p)?' or enter a schedule agreed with your care team':''}. You can still log without a plan.</p>${btn('Create schedule','editPlan')}`,link('Reminders','settings'))+
 panel('Daily calendar',`<div class="calendar">${days(7,shift(3,date)).map(d=>`<button class="${d===date?'selected':''}" data-act="date" data-val="${d}">${fmt(d,{weekday:'short'})}<b>${d.slice(-2)}</b>${events(s,d).length?'•':'·'}</button>`).join('')}</div>${timeline(events(s,date))}`,field('View date','date',date,'date'))+
 panel('Review your day',`<p>Consider your goals and care instructions across all profiles. You can record a change of plan without losing progress.</p>${btn('Review my plan','review')}`)
}

const freshStage=()=>({id:uid(),start:'',end:'',name:'',doses:[{time:'',id:uid(),amount:''}]});
function editor(){
 const p=profile(),dose=draft.mode==='dose';
 return head('Your schedule',esc(p.name)+' · '+esc(p.form)+' · '+esc(p.unit),link('Cancel','go','plan'))+`<form id="editor">
 ${panel('Schedule type',select('Plan for this profile','mode',canDose(p)?[['check','Support check-ins'],['dose','Agreed dose / taper schedule']]:[['check','Support check-ins']],draft.mode)+guide(kind())+tip(dose?'Copy the first stage from your agreed plan. Add each time and amount, then add a stage each time the schedule changes. Confirm the dates, product and unit before saving. REV’D does not calculate reductions or convert products.':'A check-in reminds you to review your goals. It never prompts consumption.')+field('Next plan review (optional)','review',draft.review,'date'))}
 ${draft.stages.map((t,i)=>panel('Stage '+(i+1),`<div data-stage="${i}">${field('Name','name',t.name,'text','maxlength="80"')}<div class="pair">${field('First day','start',t.start,'date','required')}${field('Last day, inclusive','end',t.end,'date','required')}</div>
 ${t.doses.map((d,j)=>`<div class="timeRow">${field('Time','time',d.time,'time','required')}${dose?field('Amount in '+esc(p.unit),'amount',d.amount,'number','min="0.000001" step="any" required'):''}${t.doses.length>1?link('Remove','removeTime',i+','+j):''}</div>`).join('')}${link('+ Add time','addTime',i)}</div>`,draft.stages.length>1?link('Remove stage','removeStage',i):'')).join('')}
 ${btn('+ Add stage','addStage','light')}${dose?check('I have reviewed these manually entered amounts against my agreed plan.','confirm',false,'required'):''}${submit('Save schedule')}</form>`
}
function capture(){
 const f=$('#editor');draft.review=f.elements.review.value;
 f.querySelectorAll('[data-stage]').forEach((el,i)=>{
 const t=draft.stages[i];for(const k of ['name','start','end'])t[k]=el.querySelector('[name="'+k+'"]').value;
 el.querySelectorAll('.timeRow').forEach((row,j)=>{const d=t.doses[j];d.time=row.querySelector('[name=time]').value;d.amount=row.querySelector('[name=amount]')?.value||''})
 })
}
function logModal(event=null,old=null){
 selectedEvent=event;selectedLog=old;
 const p=byId(event?.profile||old?.profile||s.active);
 if(!p)return library();
 const b=category(p.kind).behavior,unit=old?.unit||p.unit,v=old||{},expected=event||old?.expected;
 const list=events(s).filter(e=>e.profile===p.id&&e.mode==='dose'&&!linked(e)&&e.at<=localInput());
 open(old?'Edit record':b?'Log activity':'Log intake',`<form id="log" data-profile="${p.id}">
 ${tip(esc(old?.product||p.name)+' · '+esc(old?.form||p.form)+' · '+esc(unit))}
 ${expected?`<div class="guide">Entered plan · ${amount(expected)} at ${expected.at.replace('T',' ')}</div>`:!old&&list.length?select('Link to today’s plan','event',[['','Unscheduled'],...list.map(e=>[e.id,e.time+' · '+e.amount+' '+e.unit])]):''}
 ${select('What happened?','status',[['taken',b?'Activity recorded':'Taken'],['skipped',b?'No activity':'Skipped'],['unknown','Amount unknown']],v.status)}
 ${field('Actual date and time','at',v.at||localInput(),'datetime-local','required max="'+localInput()+'"')}
 <div class="pair">${field('Actual amount ('+esc(unit)+')','amount',v.status==='skipped'?'':v.amount,'number','step="any" min="0.000001" '+(v.status&&v.status!=='taken'?'disabled':'required'))}${field('Cost in USD (optional)','cost',v.cost,'number','min="0" step="0.01"')}</div>
 <div class="pair">${select('Trigger','trigger',['',...triggers],v.trigger)}${select('Urge (0–10)','craving',['',...Array.from({length:11},(_,i)=>String(i))],String(v.craving??''))}</div>
 ${area('Notes or symptoms','note',v.note)}${submit('Save record')}</form>`)
}
function journal(){
 const p=profile();if(!p)return welcome();
 const logs=s.logs.filter(l=>l.profile===p.id).sort((a,b)=>b.at.localeCompare(a.at));
 return head('Journal',esc(p.name)+' · All records',btn('+ Log entry','log'))+panel('Intake & activity',logs.map(l=>`<article class="entry"><div class="flex"><b>${amount(l)} · ${esc(l.product)}</b>${link('Edit','editLog',l.id)}</div><p>${esc(l.form)} · ${l.at.replace('T',' ')} ${l.cost!=null?'· '+money(l.cost):''}</p>${l.expected?tip('Planned '+amount(l.expected)+' at '+l.expected.at.replace('T',' ')+' · '+(l.aligned?'Matched':'Different')):''}${tip([l.trigger,l.craving!=null?'Urge '+l.craving+'/10':''].filter(Boolean).map(esc).join(' · '))}<p class="note">${esc(l.note)}</p></article>`).join('')||tip('Your first entry will appear here.'))+
 panel('Interventions',s.sessions.filter(x=>x.profile===p.id||!x.profile).reverse().map(x=>`<article class="entry"><b>${esc(tools[x.tool]?.[0])} · ${x.day}</b><p>${esc(x.trigger)} ${x.before!=null?'· '+x.before+' to '+x.after+'/10':''}</p><p class="note">${esc(x.note)}</p></article>`).join('')||tip('Your support notes will appear here.'))+
 panel('Daily notes',Object.entries(s.checkins).reverse().map(([d,c])=>`<article class="entry"><b>${d}</b><p class="note">${esc([c.note,c.review,c.evening,...Object.values(c.events||{}).map(x=>x.note)].filter(Boolean).join('\n'))}</p></article>`).join('')||tip('No daily notes yet.'))
}
const safety=()=>`<div class="alert"><strong>Possible overdose or immediate danger?</strong> Contact local emergency services now for trouble breathing, unresponsiveness or a seizure. ${link('Get help','care')}</div>`;
const intensity=(name,label,value=5)=>`<label>${label} <output>${value}</output>/10<input name="${name}" type="range" min="0" max="10" value="${value}"></label>`;
function help(){
 return head('Not today, Dopie.','Choose what you need right now.')+`<div class="row">${btn('Physical symptoms or withdrawal','care','light')}${btn('I’ve already acted on it','supportTool','light','reset')}${btn('Reach someone','supportTool','light','connect')}</div>${safety()}
 <div class="grid"><section class="panel"><h2>I’m feeling an urge</h2>
 ${select('What set it off?','trigger',[['','Choose a trigger (optional)'],...triggers],session?.trigger)}${intensity('before','How strong is it?',session?.after??session?.before??5)}
 <div id="recommended">${suggest(session?.trigger||'')}</div></section>
 <div class="stack">${panel('For this moment',`<p>${profile()?esc(kind().tip):'Pick a tool below. You can get support even before creating a profile.'}</p><p class="note">${esc(s.settings.reason)}</p>${link('My support details','settings')}`)}
 ${panel('Your support person',`<p class="note">${esc(s.settings.contact)||'Add someone you trust in Settings.'}</p>${link('Draft a message','supportTool','connect')}`)}</div></div>
 ${panel('All support tools',`<div class="tools">${Object.entries(tools).map(([id,[name,emoji,,,sec]])=>`<button data-act="supportTool" data-val="${id}"><span>${emoji}</span><b>${name}</b><small>${sec?sec+' sec':'Self-paced'}</small></button>`).join('')}</div>`)}`
}
function suggest(t){
 const id=suggestions[triggers.indexOf(t)]||'ground';
 return tip(t?'Suggested for '+esc(t.toLowerCase()):'A place to start')+btn(tools[id][1]+' '+tools[id][0],'supportTool','full',id)
}
const clock=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
function practice(){
 const {tool}=session,[name,emoji,copy,prompt,sec]=tools[tool];
 const previous=s.notes[(s.active||'guest')+':'+tool]||'';
 return `<div class="narrow">${link('All support tools','go','help')}${head(emoji+' '+name,'Started at '+session.before+'/10 · '+esc(session.trigger))}
 ${panel('One moment at a time',`<p>${copy}</p>
 ${tool==='chat'?`<div class="mentor"><img src="../assets/rev.png" alt="REV"><div><small>SCRIPTED CONVERSATION</small><p id="reply">What would help you right now?</p></div></div><div class="row">${['I feel stuck','I feel alone','I want a next step'].map((x,i)=>btn(x,'reply','light',i)).join('')}</div>`:''}
 ${tool==='connect'?`<p class="note">${esc(s.settings.contact)||'Choose someone you trust.'}</p>${check('I reached out to someone','connected')}`:''}
 ${tool==='why'?`<p class="note">${esc(s.settings.reason)||'What would you like more room for?'}</p>`:''}
 ${tool==='barrier'&&profile()?`<p>${esc(kind().tip)}</p>`:''}
 ${sec?`<div class="timer">${clock(sec)}</div>${btn('Start timer','timer','light full')}`:''}
 ${area('Your private note','toolNote',previous,prompt)}${tip('Your draft stays here as you type. Only the preset choices get a scripted reply.')}
 ${intensity('after','How strong is the urge now?',session.before)}${btn('Finish practice','finish','full')}`)}
 ${safety()}</div>`
}
function followup(x){
 const improved=x.after<x.before,need=x.after>=7||x.after>x.before;
 open(improved?'You noticed a change.':'Thank you for checking in.',`<p>Urge intensity went from ${x.before} to ${x.after} out of 10. Your practice counts either way.</p>
 ${need?`<p>Consider contacting your support person or care team now.</p>${safety()}`:''}
 <div class="stack">${btn('Reach someone','nextSupport','', 'connect')}${btn('Try another tool','go','light','help')}${btn('Return to Today','go','light','today')}</div>`)
}
function stats(report,p){
 const count=report.points.reduce((n,x)=>n+x.count,0),matches=report.points.reduce((n,x)=>n+x.matched,0);
 const values=report.points.filter(x=>x.actual!=null),sum=values.reduce((n,x)=>n+x.actual,0);
 return `<div class="stats">${[['Recorded',values.length?num(sum)+' '+esc(p.unit):'—',values.length+' days with amounts'],['Plan matches',count?matches+' / '+count:'—','Current schedule'],['Estimated savings',report.savings==null?'—':money(report.savings),report.costDays+' days with costs'],['Interventions',report.sessions.length,'Practices recorded']].map(([t,v,k])=>`<div><small>${t}</small><b>${v}</b><p>${k}</p></div>`).join('')}</div>`
}
function chart(report,p){
 const data=report.points;
 const scale=Math.max(1,...data.map(x=>Math.max(x[metric]||0,metric==='actual'?x.planned||0:0)));
 const labels={actual:esc(p.unit),visits:'practices',mood:'mood / 5',energy:'energy / 5',sleep:'hours of sleep',spending:'USD'};
 return `<div class="row">${select('Chart','metric',[['actual','Recorded vs planned'],['visits','Interventions'],['mood','Mood'],['energy','Energy'],['sleep','Sleep'],['spending','Spending']],metric)}${tip('Tap a day for details · '+labels[metric])}</div>
 <div class="graph">${data.map((x,i)=>`<button data-act="point" data-val="${x.day}" aria-label="${x.day} · ${x[metric]==null?'No record':num(x[metric])+' '+labels[metric]}"><span class="bars">${x[metric]!=null?`<i style="height:${Math.max(2,100*x[metric]/scale)}%"></i>`:'<b>·</b>'}${metric==='actual'&&x.planned!=null?`<i class="planned" style="height:${100*x.planned/scale}%"></i>`:''}</span><small>${range===7?fmt(x.day,{weekday:'short'}):i%5===0?Number(x.day.slice(-2)):''}</small></button>`).join('')}</div>
 <div class="row legend"><span>Recorded</span>${metric==='actual'?'<span>Planned</span>':''} · Missing data stays blank</div><div id="point" aria-live="polite">${point(data.at(-1))}</div>`
}
function point(x){return tip(`${fmt(x.day)} · ${x[metric]==null?'No record':num(x[metric])}${metric==='actual'?' '+esc(profile().unit)+' · Planned '+(x.planned??'—'):''}`)}
function summary(r){
 const first=r.triggers[0],strategy=r.ranked[0],hour=r.hours[0];
 return `${r.change==null?'':`<p>On recorded days you averaged ${avgText(r.average)} ${esc(profile().unit)}. That’s ${r.change===0?'the same as':avgText(Math.abs(r.change))+' '+esc(profile().unit)+(r.change<0?' below':' above')} your daily baseline of ${num(profile().usual)} ${esc(profile().unit)}.</p>`}<p>You recorded ${r.rows.length} entries and completed ${r.sessions.length} interventions. ${first?'Your most frequent trigger was '+esc(first[0].toLowerCase())+' ('+first[1]+' mentions).':''} ${hour?'The most frequent hour for reported urges was '+hour[0]+':00.':''}</p>
 <p>${strategy&&strategy.delta>0?esc(tools[strategy.id][0])+' had the largest reported average drop at '+strategy.delta.toFixed(1)+' points across '+strategy.count+' practices.':'Keep noting how you feel before and after each practice.'}</p>`
}
function insights(){
 const p=profile();if(!p)return welcome();const r=analyze(s,p,range);
 const logs=r.rows.filter(l=>l.status==='taken').sort((a,b)=>a.at.localeCompare(b.at));
 const avg=r.average==null?'—':avgText(r.average);
 const interval=logs.length>1?avgText((new Date(logs.at(-1).at)-new Date(logs[0].at))/3600000/(logs.length-1)):'—';
 const urges=r.sessions.filter(x=>x.before!=null),timed=urges.filter(x=>x.seconds!=null);
 return head('Your patterns',esc(p.name)+' · '+fmt(r.points[0].day)+' – '+fmt(dayKey()),select('Period','range',[['7','7 days'],['30','30 days']],String(range)))+
 stats(r,p)+panel('Daily trends',chart(r,p)+tip('Daily average on recorded days · '+avg+' '+esc(p.unit)+' · Mean interval '+interval+' hours. '+(p.plan?.mode==='check'?'Plan matches count completed check-ins.':'Plan comparisons use entered amounts and a 30-minute reporting window. This window only describes records.')))+
 `<div class="grid">${panel('Triggers',r.triggers.map(([name,n])=>`<div class="flex"><span>${esc(name)}</span><b>${n}</b></div>${bar(n,r.triggers[0][1])}`).join('')||tip('Choose a trigger when you log or start an intervention.'))}
 ${panel('What helped?',(urges.length?tip('Average starting intensity · '+(urges.reduce((n,x)=>n+x.before,0)/urges.length).toFixed(1)+'/10'+(timed.length?' · Average practice '+clock(Math.round(timed.reduce((n,x)=>n+x.seconds,0)/timed.length)):' ')):'')+r.ranked.map(g=>`<div class="entry flex"><div>${tools[g.id][0]}${tip(g.count+' practices')}</div><b>${g.delta>0?'↓ ':g.delta<0?'↑ ':''}${Math.abs(g.delta).toFixed(1)}</b></div>`).join('')+tip(urges.length?'Average reported change in urge intensity out of 10. A down arrow means a lower rating afterward.':'Rate an urge before and after an exercise to see the difference.'))}</div>`
 +panel('Spending & savings',tip(p.baseline==null?'Add usual daily spending to your profile to estimate savings.':'Compared with '+money(p.baseline)+' daily. Only days with recorded costs or explicit skips are included. Missing days are excluded. Income and spending are in USD.'),link('Edit baseline','editProfile'))+
 panel('Your week with REV',summary(analyze(s,p,7))+btn('Review the last 7 days','weekly')+Object.values(s.reports).filter(x=>x.profile===p.id).reverse().map(x=>`<details><summary>${x.day} · Weekly reflection</summary><p class="note">${esc(x.note)}</p></details>`).join(''),link('Export report','report'))
}
function journey(){
 const r=balance(s),items=[...shop,...s.custom];
 return head('Your journey','XP builds your level. Coins unlock things you choose.',btn('How to earn','rules','light'))+
 `<section class="hero space">${landscape(s.equipped)}${future(s.equipped,r.level)}<span class="decor">${s.equipped.decor==='plant'?'🪴':s.equipped.decor==='music'?'🎶':''}</span><div><small>FUTURE YOU · LEVEL ${r.level}</small><h2>${r.title}</h2>${bar(r.xp-r.start,r.next-r.start)}<p>${r.xp} XP · ${r.next-r.xp} to level ${r.level+1}</p><strong>◆ ${r.coins} REV Coins</strong>${tip(r.level<3?'Level 3 unlocks a scarf.':'Level 3 scarf unlocked.')}</div></section>
 <div class="grid">${panel('Your attributes',[...new Set(Object.values(rules).map(v=>v[3]))].map(attr=>{const n=s.ledger.filter(l=>l.attr===attr).reduce((n,l)=>n+l.xp,0);return `<div class="flex"><span>${attr}</span><b>${n} XP</b></div>${bar(n,Math.max(100,r.xp))}`}).join(''))}
 ${panel('My inventory',s.purchases.filter(x=>x.slot!=='real').map(item=>`<div class="flex entry">${esc(item.name)}${link(s.equipped[item.slot]===item.id?'Remove':'Equip','equip',item.id)}</div>`).join('')||tip('Choose an item below to start customizing Future You.'))}</div>
 ${panel('Reward store',`<div class="tools store">${items.map(([id,name,slot,cost,emoji])=>{
 const owned=slot!=='real'&&s.purchases.some(x=>x.id===id);
 return `<article><span>${emoji}</span><b>${esc(name)}</b>${tip(slot==='real'?'Personal reward':slot)}${owned?'<strong>Owned</strong>':btn((slot==='real'?'Redeem':'Buy')+' · ◆ '+cost,'buy','light',id)}</article>`
 }).join('')}</div>${tip('Personal rewards are self-funded. Redeeming only spends virtual coins.')}${s.purchases.filter(x=>x.slot==='real').map(x=>tip(x.day+' · Redeemed '+esc(x.name))).join('')}`,link('+ My reward','custom'))}
 ${panel('Achievements',achievements(s).map(([id,name,desc,n,target])=>`<article class="entry flex"><div><b>${name}</b>${tip(desc)}</div><strong>${n>=target?'★ Earned':n+' / '+target}</strong></article>`).join(''))}
 ${panel('Learn with REV',lessons.map(([name],i)=>`<button class="line" data-act="lesson" data-val="${i}">${icon('journal')}${name}<span>${s.ledger.some(l=>l.id==='learn:once:'+i)?'Completed':'+25 XP'}</span></button>`).join(''))}
 ${panel('Recent rewards',[...s.ledger].reverse().slice(0,10).map(x=>`<div class="flex entry"><div>${esc(x.label)}${tip(x.day)}</div><b>+${x.xp} XP · ◆ ${x.coins}</b></div>`).join('')||tip('Complete a check-in or support practice to begin.'))}`
}

function settings(){
 open('Settings',`<form id="settings">${area('My reason for making a change','reason',s.settings.reason)}${field('Person or care team to contact','contact',s.settings.contact,'text','maxlength="200"')}
 ${check('Show reminders while this tab is running','reminders',s.settings.reminders)}${check('Show product names and amounts on notification screens','details',s.settings.details)}
 ${tip('Reminders use device time. Browser alerts need permission and may be delayed. Closing the tab stops them. Calendar export is available in My plan.')}
 <div class="row">${link('Enable browser alerts','notifications')}${link('Preview reminder','preview')}</div>${submit('Save settings')}</form>
 <hr><h3>My profiles</h3>${s.profiles.map(p=>`<div class="flex entry">${esc(p.name)}${link('Open','switch',p.id)}</div>`).join('')}${link('+ Add profile','library')}
 <hr><h3>My records</h3><p>Anyone with this browser profile can access these unencrypted entries. Exports may contain personal details. Nothing syncs across devices.</p>
 <div class="row">${btn(s.sample?'Exit demo':'Try fictional demo',s.sample?'exit':'demo','light')}${link('Export data','export')}${!s.sample?link('Clear recovery data','clear'):''}</div>`)
}
function care(){
 open('Get support now',`<div class="alert">If you suspect an overdose, someone is hard to wake, has trouble breathing or has a seizure, contact local emergency services immediately.</div>
 <p>For withdrawal symptoms or questions about a missed dose, contact your care team for guidance. This app cannot assess symptoms or give a replacement dose.</p>
 ${profile()?guide(kind()):''}<h3>Your support contact</h3><p class="note">${esc(s.settings.contact)||'Choose a trusted person or care professional.'}</p>
 <div class="row"><a href="https://findtreatment.gov/" target="_blank" rel="noreferrer">Find treatment in the US</a>${link('Edit contacts','settings')}</div>`)
}
function download(name,data,type='application/json'){
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([data],{type}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function reminderText(e,details=true){
 if(!details)return 'Open REV’D to review your schedule.';
 return e.time+' · '+e.product+' · '+(e.mode==='check'?e.stage:amountText(e))+' · Review your plan.';
}
function amountText(e){return num(e.amount)+' '+e.unit}
function review(){
 const p=profile(),c=s.checkins[dayKey()]||{};
 if(!p)return library();
 open('Review your day',`<form id="review">${s.profiles.map(p=>`<p><b>${esc(p.name)}</b> · ${esc(p.goal)}</p>`).join('')}
 ${timeline(events(s))}${area('What helped or changed?','note',c.review)}
 ${s.profiles.some(p=>p.plan&&!p.plan.paused)&&events(s).length?check('I followed my agreed plan today. This can include changes agreed with my care team.','follow',s.ledger.some(l=>l.type==='follow'&&l.day===dayKey())):''}
 ${tip('Plan credit is a self-report once per day. Logging a dose or changing its amount never earns a dose bonus.')}${submit('Save daily review')}</form>`)
}
function daily(){
 const c=s.checkins[dayKey()]||{};
 open('Check in with REV',`<form id="checkin"><div class="pair">${select('Mood · 1 low to 5 high','mood',['1','2','3','4','5'],String(c.mood||3))}${select('Energy · 1 low to 5 high','energy',['1','2','3','4','5'],String(c.energy||3))}</div>
 ${field('Hours of sleep (optional)','sleep',c.sleep,'number','step="0.25" min="0" max="24"')}${area('What’s on your mind?','note',c.note)}${submit('Save check-in')}</form>`)
}
function startTool(id){
 const before=Number($('[name=before]')?.value??session?.after??5),trigger=$('[name=trigger]')?.value||'Other';
 session={tool:id,trigger,before,reset:id==='reset',started:Date.now(),at:localInput(),profile:s.active};timer=null;go('practice')
}
function finish(){
 const note=$('[name=toolNote]').value.trim(),after=Number($('[name=after]').value);
 const x={...session,id:uid(),day:dayKey(),note,after,seconds:Math.round((Date.now()-session.started)/1000)};delete x.started;session=x;
 s.sessions.push(x);delete s.notes[(s.active||'guest')+':'+x.tool];
 earn(s,'practice',x.id);if(note)earn(s,'reflect',x.id);
 if($('[name=connected]')?.checked)earn(s,'connect');
 commit('Practice recorded.','help');followup(x)
}
function resetUI(){clearTimeout(timeout);$('#toast').hidden=true;session=null;timer=null;draft=null;selectedLog=null;date=dayKey();range=7;metric='actual';go('today')}
function switchProfile(id){s.active=id;save();resetUI()}
function scheduleEdit(action,val){
 capture();const [i,j]=val.split(',').map(Number);
 if(action==='addStage')draft.stages.push(freshStage());
 if(action==='removeStage')draft.stages.splice(i,1);
 if(action==='removeTime')draft.stages[i].doses.splice(j,1);
 if(action==='addTime')draft.stages[i].doses.push({id:uid(),time:'',amount:''});
 render();if(action==='addStage')$('[data-stage="'+(draft.stages.length-1)+'"] input').focus()
}
function currentItem(id){return [...shop,...s.custom].find(x=>x[0]===id)}
const actions={
 go:id=>!profile()&&['plan','insights','journal'].includes(id)?library():go(id),close:()=>dialog.close(),library,settings,care,review,checkin:daily,switch:switchProfile,
 setup:id=>setup(id),editProfile:()=>setup(profile().kind,profile()),
 demo:()=>{s=demo();resetUI()},exit:()=>{s=real;resetUI()},
 log:()=>logModal(),editLog:id=>logModal(null,s.logs.find(l=>l.id===id)),
 event:id=>{
  const e=events(s,view==='plan'&&!dialog.open?date:dayKey()).find(e=>e.id===id);
  if(!e||linked(e))return toast('Please reopen the calendar.');
  if(e.mode==='dose')return logModal(e);
  selectedEvent=e;open('Scheduled check-in',`<form id="eventCheck"><p>${esc(e.product)} · ${esc(e.stage)} · ${e.at.replace('T',' ')}</p>${area('What did you notice?','note')}${submit('Mark reviewed')}</form>`)
 },
 editPlan:()=>{const p=profile();draft=p.plan?structuredClone(p.plan):{mode:canDose(p)&&p.goal===goals[2]?'dose':'check',stages:[freshStage()]};draft.mode||='dose';go('editor')},
 date:val=>{date=val;render()},pause:()=>{const p=profile().plan;p.paused=!p.paused;commit(p.paused?'App plan paused. Imported calendars are unchanged.':'Plan resumed.')},
 exportPlan:()=>open('Export calendar',`<p>Your calendar will show product names, times and any scheduled amounts. Verify imported alarms and remove old events if the plan changes. Calendar exports use local time.</p>${btn('Download .ics file','downloadPlan')}<p class="error"></p>`),
 downloadPlan:()=>{download('revd-plan.ics',calendar(profile().plan),'text/calendar');dialog.close()},
 export:()=>download('revd-records.json',JSON.stringify(s,null,2)),
 report:()=>{const p=profile();download('revd-week.json',JSON.stringify({name:p.name,goal:p.goal,unit:p.unit,usual:p.usual,usualCost:p.baseline,...analyze(s,p,7),reflections:Object.values(s.reports).filter(x=>x.profile===p.id&&days(7).includes(x.day))},null,2))},
 clear:()=>open('Clear recovery records?',`<p>This erases every recovery profile, legacy kratom record, note and reward in this browser. It cannot be undone. The original habit demo stays separate.</p>${btn('Clear all recovery records','erase','orange')} ${link('Cancel','close')}`),
 erase:()=>{localStorage.removeItem(KEY);localStorage.removeItem(storageKey);s=real=blank();saveOK=true;loadingError=false;resetUI()},
 notifications:async()=>{if(!('Notification'in window))return error('Browser alerts unavailable. Try calendar export.');const result=await Notification.requestPermission();error(result==='granted'?'Browser permission granted. Save your reminder preference below.':'Alerts are unavailable. Try calendar export.')},
 preview:()=>{const e=events(s).find(e=>e.profile===s.active)||events(s)[0];error(e?'Preview · '+reminderText(e,$('[name=details]').checked):'No scheduled entries today. Create a plan first.')},
 supportTool:startTool,nextSupport:id=>{go('help');$('[name=before]').value=session?.after??5;startTool(id)},finish,
 timer:()=>{if(timer?.end){timer.left=Math.max(0,Math.ceil((timer.end-Date.now())/1000));timer.end=null}else timer={end:Date.now()+(timer?.left||tools[session.tool][4])*1000};tick()},
 reply:v=>$('#reply').textContent=['Let’s start small. Name one thing you can change about your surroundings.','Is there someone you can ask for a few minutes of company? You can draft a message below.','What is the smallest useful thing you can do before your next check-in?'][v],
 point:v=>$('#point').innerHTML=point(analyze(s,profile(),range).points.find(x=>x.day===v)),
 weekly:()=>open('My weekly review',`<form id="weekly">${summary(analyze(s,profile(),7))}${area('What will you try in the coming week?','note',s.reports[s.active+dayKey()]?.note)}${submit('Save weekly review')}</form>`),
 healthy:()=>open('Healthy activities',missions.map((m,i)=>`<div class="entry flex">${m}${s.ledger.some(l=>l.id==='healthy:'+dayKey()+':'+i)?'<b>Done</b>':btn('I did this','done','light',i)}</div>`).join('')),
 done:id=>{earn(s,'healthy',id);commit('Activity recorded.')},
 evening:()=>open('Evening reflection',`<form id="evening">${area('One thing I want to remember','note',s.checkins[dayKey()]?.evening)}${submit('Save reflection')}</form>`),
 rules:()=>open('Earning XP & coins',`<p>Spend coins without losing XP. Rewards are shared across profiles and never reset after a setback.</p>${Object.entries(rules).map(([k,[xp,coins,cap,,name]])=>`<div class="entry flex"><span>${name}${tip(k==='week'?'Once per calendar week':['learn','badge'].includes(k)?'Once per unlock':cap+' per day')}</span><strong>${xp} XP · ◆ ${coins}</strong></div>`).join('')}<h3>Level milestones</h3>${levels.map(([l,x,t])=>tip('Level '+l+' · '+t+' · '+x+' XP')).join('')}`),
 lesson:i=>open(lessons[i][0],`<p>${lessons[i][1]}</p>${btn('Finish lesson','learn','',i)}`),
 learn:i=>{earn(s,'learn',i);commit('Lesson complete.')},
 custom:()=>open('Add a personal reward',`<form id="custom">${field('Reward name','name','','text','required maxlength="60"')}${field('Coin cost','cost','','number','required step="1" min="1" max="100000"')}${submit('Add to store')}</form>`),
 buy:id=>{const [,name,,cost]=currentItem(id);open('Spend coins?',`<p>${esc(name)} costs ${cost} coins. You have ${balance(s).coins}.</p>${btn('Confirm purchase','purchase','',id)} ${link('Cancel','close')}<p class="error"></p>`)},
 purchase:id=>{buy(s,id);commit('Reward unlocked.')},
 equip:id=>{const slot=currentItem(id)[2];s.equipped[slot]=s.equipped[slot]===id?'':id;commit('Your space is updated.')}
};
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return;
 const {act,val=''}=el.dataset;
 try{if(['addStage','removeStage','addTime','removeTime'].includes(act))return scheduleEdit(act,val);
 const result=actions[act]?.(val);result?.catch?.(err=>error(err.message))}catch(err){error(err.message)}
});
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.type==='range')el.parentElement.querySelector('output').textContent=el.value;
 if(el.name==='search'){
  const items=[...dialog.querySelectorAll('[data-search]')];items.forEach(x=>x.hidden=!x.dataset.search.includes(el.value.trim().toLowerCase()));$('#empty').hidden=items.some(x=>!x.hidden)
 }
 if(el.name==='toolNote'){s.notes[(s.active||'guest')+':'+session.tool]=el.value;if(!save())toast('Draft could not be saved.')}
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='profile')switchProfile(el.value);
 if(el.name==='date'&&el.value){date=el.value;render()}
 if(el.name==='mode'){capture();draft.mode=el.value;render()}
 if(el.name==='trigger'&&view==='help'&&!dialog.open)$('#recommended').innerHTML=suggest(el.value);
 if(el.name==='status'){const a=$('#log [name=amount]');a.disabled=el.value!=='taken';a.required=!a.disabled;if(a.disabled)a.value=''}
 if(el.name==='metric'){metric=el.value;render()}
 if(el.name==='range'){range=Number(el.value);render()}
});
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f)),day=dayKey();
 try{
 switch(f.id){
 case 'profileForm':{
  const existing=byId(f.dataset.id);
  const baseline=d.baseline===''?null:Number(d.baseline),usual=d.usual===''?null:Number(d.usual);
  if(existing)Object.assign(existing,{goal:d.goal,baseline,usual});
  else{
   if(!d.name.trim())throw Error('Enter a name.');
   const p={id:uid(),kind:f.dataset.kind,name:d.name.trim(),form:d.form,unit:d.unit,goal:d.goal,baseline,usual,created:day,plan:null};
   if(s.profiles.some(x=>x.name.toLowerCase()===p.name.toLowerCase()))throw Error('Give this profile a distinct name so you can tell products apart.');
   s.profiles.push(p);s.active=p.id
  }
  session=null;commit('Profile saved.','today');break
 }
 case 'editor':{
  capture();const p=profile();p.plan=buildPlan(p,draft.stages,draft.mode,draft.review);date=day;commit('Schedule saved. Check the times and reminder settings.','plan');break
 }
 case 'log':{
  const event=selectedEvent||events(s).find(x=>x.id===d.event);
  logEntry(s,byId(f.dataset.profile),{...d,id:selectedLog?.id},event);
  s.active=f.dataset.profile;commit('Record saved.','journal');break
 }
 case 'settings':s.settings={reason:d.reason,contact:d.contact,reminders:!!d.reminders,details:!!d.details};commit('Settings saved.');break;
 case 'custom':if(!d.name.trim())throw Error('Add a reward name.');s.custom.push([uid(),d.name.trim(),'real',Number(d.cost),'🎁']);commit('Reward added.');break;
 case 'eventCheck':{
  const c=s.checkins[selectedEvent.day]??={};c.events??={};c.events[selectedEvent.id]={note:d.note};earn(s,'plan');commit('Check-in recorded.');break
 }
 case 'checkin':Object.assign(s.checkins[day]??={},{mood:Number(d.mood),sleep:d.sleep?Number(d.sleep):null,energy:Number(d.energy),note:d.note});earn(s,'morning');commit('Check-in saved.');break;
 case 'review':(s.checkins[day]??={}).review=d.note;earn(s,'plan');if(d.follow)earn(s,'follow');commit('Review saved.');break;
 case 'evening':case 'weekly':{
  if(!d.note.trim())throw Error('Write a few words to save your reflection.');
  if(f.id==='weekly'){s.reports[s.active+day]={profile:s.active,day,note:d.note};earn(s,'week')}
  else{(s.checkins[day]??={}).evening=d.note;earn(s,'evening')}
  commit('Reflection saved.');break
 }
 }
 }catch(err){error(err.message)}
});
function tick(){
 if(timer&&view==='practice'&&$('.timer')){
 const left=timer.end?Math.max(0,Math.ceil((timer.end-Date.now())/1000)):timer.left;
 $('.timer').textContent=clock(left);$('[data-act=timer]').textContent=!left?'Restart timer':timer.end?'Pause timer':'Continue timer';
 if(!left)timer=null
 }
 const now=new Date(),day=dayKey(now);
 if(previousDay!==day){previousDay=day;date=day;if(!dialog.open&&view!=='editor'&&view!=='practice')render()}
 if(!s.settings.reminders||s.sample)return;
 const due=remindersDue(s,now);
 for(const e of due){
 s.notified.push(e.id);
 if('Notification' in window&&Notification.permission==='granted')try{new Notification('REV’D · Check-in',{body:reminderText(e,s.settings.details),tag:e.id})}catch{}
 }
 if(due.length){save();toast(due.map(e=>reminderText(e,s.settings.details)).join(' • '))}
}
render();tick();setInterval(tick,1000);
setInterval(()=>{if(!dialog.open&&['today','plan'].includes(view)&&!document.activeElement.matches('input,select,button'))render()},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
