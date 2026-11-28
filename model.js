export const dayKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export function freshState(){return {version:1,name:'',focus:['scroll','task'],intention:'Make more room for what matters.',checkins:[],wins:[],reflections:[],lessons:[],sample:false};}
export function award(state,action,day=dayKey()){if(state.wins.some(w=>w.actionId===action.id&&w.day===day))return false;state.wins.push({id:crypto.randomUUID(),actionId:action.id,title:action.title,points:action.points,day,time:Date.now(),category:action.category});return true;}
export const score=(state,day=dayKey())=>state.wins.filter(w=>w.day===day).reduce((n,w)=>n+w.points,0);
export function sampleState(){const s=freshState();s.sample=true;s.name='Alex';for(let n=6;n>=1;n--){const d=new Date();d.setDate(d.getDate()-n);const day=dayKey(d);s.wins.push({id:'sample-'+n,actionId:'sample-'+n,title:['Made room for a real break','Put the phone down','Started the first tiny step','Checked in with myself','Chose a screen-free moment','Reached out to a friend'][n-1],points:[75,100,45,85,60,30][n-1],day,time:d.getTime(),category:'sample'});s.checkins.push({day,mood:'Okay',energy:'Steady',time:'A few minutes'});}s.checkins.push({day:dayKey(),mood:'Okay',energy:'Steady',time:'A few minutes'});s.wins.push({id:'sample-today-1',actionId:'sample-pause',title:'Made space for a pause',points:15,day:dayKey(),time:Date.now()-7200000,category:'scroll'},{id:'sample-today-2',actionId:'sample-connect',title:'Checked in with a friend',points:20,day:dayKey(),time:Date.now()-3600000,category:'connection'});return s;}
export function checkinStreak(state){const dates=new Set(state.checkins.map(c=>c.day));const d=new Date();if(!dates.has(dayKey(d)))d.setDate(d.getDate()-1);let n=0;while(dates.has(dayKey(d))){n++;d.setDate(d.getDate()-1);}return n;}

// Additive migration: preserve existing points, reflections, and preferences.
export function ensureActionNotes(state){
  if(!state.actionDrafts||typeof state.actionDrafts!=='object'||Array.isArray(state.actionDrafts))state.actionDrafts={};
  if(!Array.isArray(state.actionNotes))state.actionNotes=[];
  return state;
}
export function saveActionDraft(state,actionId,note){
  ensureActionNotes(state);
  if(note.length)state.actionDrafts[actionId]={note:note.slice(0,5000),updatedAt:Date.now()};
  else delete state.actionDrafts[actionId];
}
export function finishActionNote(state,action,day=dayKey()){
  ensureActionNotes(state);
  const note=state.actionDrafts[action.id]?.note?.trim();
  delete state.actionDrafts[action.id];
  if(!note)return null;
  const record={id:crypto.randomUUID(),actionId:action.id,title:action.title,note,day,time:Date.now()};
  state.actionNotes.push(record);
  return record;
}
