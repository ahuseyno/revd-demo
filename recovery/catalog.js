// Curated tracking vocabulary. Product labels and actual amounts are stored separately.
export const goals=['Understand my patterns','Reduce my use','Follow an agreed taper','Work toward stopping','Maintain recovery','Follow a treatment plan'];
const sources={
  kratom:'https://www.nccih.nih.gov/health/kratom',
  nicotine:'https://smokefree.gov/',
  alcohol:'https://www.asam.org/quality-care/clinical-guidelines/alcohol-withdrawal-management-guideline',
  opioid:'https://www.cdc.gov/overdose-prevention/hcp/clinical-care/opioid-use-disorder-treating.html',
  benzo:'https://www.asam.org/quality-care/clinical-guidelines/benzodiazepine-tapering',
  cannabis:'https://www.cdc.gov/cannabis/health-effects/cannabis-use-disorder.html',
  caffeine:'https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much',
  medicine:'https://www.nice.org.uk/guidance/ng215/chapter/recommendations',
  stimulant:'https://nida.nih.gov/research-topics/prescription-stimulants',
  gambling:'https://www.nice.org.uk/guidance/ng248/chapter/recommendations'
};
const entry=(id,name,icon,forms,units,guide,tip,aliases='',behavior=false)=>({id,name,icon,forms:forms.split('|'),units:units.split(' '),guide,tip,aliases,behavior,source:sources[id]||'https://findtreatment.gov/'});
const activity=(id,name,icon,forms,units,tip)=>entry(id,name,icon,forms,units,'Pick a boundary you can observe. Review it at the end of the day and record what helped.',tip,'',true);
export const catalog=[
entry('kratom','Kratom','🌿','Plain leaf / powder|Leaf capsules|Extract|7-OH product|Other / unsure','g mg mL capsules tablets units','Bring the package to a clinician and discuss dependence and withdrawal before changing use. Keep leaf, extract and 7-OH records separate.','Move away from a familiar cue and check in with your support person.','7-oh mitragynine'),
entry('nicotine','Nicotine','🌬️','Cigarettes|Vape|Pouches|Gum|Patch|Other','cigarettes puffs pouches mg pieces patches sessions','Track your usual cues. Discuss quit support and nicotine replacement with a clinician or pharmacist. Record each form separately.','Change your break routine. Try a short walk or a different place to sit.','smoking vaping tobacco'),
entry('alcohol','Alcohol','🍷','Beer|Wine|Spirits|Mixed drink|Other','mL drinks servings','Alcohol withdrawal can cause seizures or delirium. If you may be dependent, seek medical assessment before reducing or stopping. Use the plan for care appointments and agreed check-ins.','Ask someone you trust to join you away from drinking cues.','liquor vodka'),
entry('cannabis','Cannabis','🍃','Flower|Edible|Vape|Concentrate|Other','g mg sessions pieces','Track the form and label strength separately. Discuss changes in sleep, mood or cravings with your care team when planning a change.','Try a different activity during a familiar use window.','thc marijuana weed'),
entry('caffeine','Caffeine','☕','Coffee|Tea|Energy drink|Tablet|Other','servings mg mL tablets','Record the drink or product and label information. Ask about gradual changes if withdrawal or other symptoms are a concern.','Take your break away from the usual cue.','espresso'),
entry('opioid','Opioids','🩺','Prescription pain medicine|Treatment medication|Nonprescription / unknown|Other','tablets mg mL patches units occasions','For opioid use disorder, detox alone raises overdose risk. Ask about medication treatment and naloxone. Use reminders for treatment or support check-ins. Never infer strength for unknown products.','Reach a trusted person or treatment provider now. For a suspected overdose, contact emergency services immediately.','heroin fentanyl oxycodone methadone buprenorphine'),
entry('benzo','Benzodiazepines','💊','Tablet|Capsule|Liquid|Other','mg tablets capsules mL','Abrupt changes with physical dependence can be life-threatening. Work with a prescriber on a gradual, individualized plan and regular reviews.','Use your agreed support plan and contact your prescriber if symptoms change.','alprazolam xanax diazepam valium clonazepam'),
entry('stimulant','Stimulants','⚡','Prescribed tablet|Prescribed capsule|Nonprescription / unknown|Other','mg tablets capsules occasions','Ask a clinician about treatment and support for changes in mood or sleep. Keep prescription treatment and unknown products separate.','Step away from the cue and contact someone who can stay with you.','amphetamine methylphenidate cocaine methamphetamine'),
entry('medicine','Other medications','🧾','Tablet|Capsule|Liquid|Patch|Other','mg mL tablets capsules patches units','Bring your medication list to a prescriber or pharmacist. Confirm timing, formulation and how to handle a missed entry before scheduling changes.','Check your written care plan or prepare a question for your pharmacist.','sleep aids'),
entry('custom','Custom substance','✏️','Other / unsure|Powder|Liquid|Tablet|Capsule','units occasions g mg mL tablets capsules','Record only what you know. Ask a qualified professional about risks, treatment options and whether any taper is appropriate.','Open your support plan or reach someone you trust.'),
activity('gaming','Gaming','🎮','Console|Computer|Mobile','minutes sessions','At a stopping point, save your place, leave the queue and move away from the screen.'),
activity('gambling','Gambling','🎲','Online|In person','sessions minutes USD','Close the betting screen. Consider a gambling block through your bank or a self-exclusion service.'),
activity('social','Social media','📱','Social feed|Short videos|News','minutes sessions','Close the feed, silence notifications and leave your phone out of reach for a moment.'),
activity('porn','Pornography','🔁','Online|Other','minutes sessions','Close the content, change your surroundings and notice what you need. Keep any notes as private as you choose.'),
activity('shopping','Impulse shopping','🛍️','Online|In store','USD purchases sessions','Move the item to a later list and step away from checkout.'),
activity('video','Binge-watching','📺','TV|Streaming|Videos','minutes episodes sessions','Turn off autoplay and choose what you want to do after the credits.')
];
export const category=id=>catalog.find(c=>c.id===id)||catalog.find(c=>c.id==='custom');
export const triggers=['Stress','Boredom','Loneliness','Anxiety','Routine','Emotional pain','Environmental cue','Celebration','Other'];
export const tools={
 ground:['Find your footing','🌿','Notice three things you see, two sounds you hear and one surface supporting you.','What do I notice now?',60],
 wave:['Ride the wave','🌊','Notice where you feel the urge. Observe how the sensation changes as you breathe normally. Stop whenever you like.','Where is the urge strongest? What changed?',180],
 move:['Change the scene','🚶','If it feels safe and accessible, move to a different room or a familiar outdoor spot.','Where could I go for a moment?',120],
 urge:['Write it out','✍️','Put the urge into words. What happened just before it appeared?','I was hoping to feel… What I need now is…',0],
 chat:['Talk to REV','💬','Choose a prompt for a short guided conversation.','One thing I want to remember…',0],
 connect:['Reach out','🤝','Call someone you trust or draft a message here. You decide whether to send it outside the app.','I could use a check-in. Can you stay with me for a minute?',0],
 why:['Remember why','💛','Recall a person, place or everyday moment you want more time for.','I’m doing this because…',30],
 sound:['Listen closely','🎧','Play a familiar song or notice the sounds around you. Follow one sound for a while.','What caught my attention?',180],
 mission:['A tiny mission','☀️','Pick a small task within reach. Water a plant, tidy a surface or make a sketch.','For the next two minutes I’ll…',120],
 space:['Create some space','⌛','Pause an impulsive decision and make space for a choice. Keep any prescribed care on its agreed schedule.','What would I like to do next?',60],
 barrier:['Remove a trigger','🛡️','Choose one change to your surroundings.','One barrier I can put in place…',0],
 reset:['A fresh next step','🌱','A setback leaves your past progress intact. Record what happened and decide who could support you.','What happened? What support would help now?',0]
};
export const suggestions=['ground','mission','connect','wave','move','urge','barrier','sound','why'];
export const missions=['Make time for a restful break','Do something creative','Move in a way that feels comfortable'];
export const lessons=[
 ['Notice a trigger','A trigger can be a place, a feeling or a time of day. Pick one familiar cue and finish this sentence. “When I notice it, I can…”'],
 ['Prepare a backup','A strategy can help one day and feel wrong the next. Choose a second tool and a person to contact if the first one doesn’t help.'],
 ['Make it easier to return','After a setback, keep the record honest. Choose one small change in your surroundings and a next check-in.']
];
export const shop=[
 ['ocean','Ocean jacket','outfit',20,'🧥'],['berry','Berry jacket','outfit',25,'🧣'],['cap','Sun cap','hat',30,'🧢'],['specs','Round glasses','eyes',30,'👓'],['plant','Houseplant','decor',20,'🪴'],['music','Record player','decor',60,'🎶'],['garden','Garden retreat','scene',100,'🌷'],['cabin','Mountain cabin','scene',150,'🏡']
];
