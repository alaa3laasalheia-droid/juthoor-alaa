const placePhrases=['في مشغل الخليل','في سوق القدس','في معرض الحرف','في صفّنا','في ورشة النجّار','في دكّان الحيّ','في متحف رام الله'];
const wherePhrases=['في شباك من يافا','في بوابة عكّا','في نقش على حجر نابلس','في تطريز ثوب من رام الله','في بلاط بيت المقدس','في لوحة صفّنا','في زخرفة باب الخليل'];
// The five slots in each bank cover five independent checks. Never score a drill.
const foundations={};
function foundationItem(prompt,answer,choices,hint){
  const options=[...new Set([answer,...choices].map(String))];
  return {prompt,answer:String(answer),options:shuffle([options[0],...shuffle(options.slice(1)).slice(0,3)]),hint};
}
function amount(prompt,n,hint){
  return foundationItem(prompt,n,[n+1,n+2,n>=1?n-1:3,n>=2?n-2:4],hint);
}
function foundationText(text){
  return String(text).replace(/\d+/g,n=>ar(Number(n)));
}
// Keep recorded-only policy. Never play a partial sentence containing just numbers.
function voiceId(text){
  let hash=2166136261;
  for(const c of text)hash=Math.imul(hash^c.codePointAt(0),16777619);
  return 'foundation_'+(hash>>>0).toString(16);
}
function foundationEntries(text){
  const normalized=normalizeDigits(String(text)).replace(/^انطق +/,'').replace(/[←→🔊✧↩↶✓]/gu,'').replace(/\s+/g,' ').trim();
  const prefix=[...wherePhrases,...placePhrases].find(p=>normalized.startsWith(p+' '));
  if(prefix)return [...foundationEntries(prefix),...foundationEntries(normalized.slice(prefix.length))];
  return normalized.split(/(\d+|[+−×÷=<>/□])/).map(s=>s.replace(/[«»]/g,'').trim()).filter(s=>s&&!/^[.،:؟!·«»]+$/.test(s)).map(s=>{
    if(/^\d+$/.test(s))return experienceAudio.numberEntry(+s);
    const symbol=JuthoorAudioManifest.symbols[s]||Object.values(JuthoorAudioManifest.symbols).find(x=>x[1]===s);
    if(symbol)return {id:symbol[0],text:symbol[1]};
    const phrase=s==='/'?'على':s==='□'?'العدد الناقص':s;
    const canonical=canonicalUiLabel(phrase);
    const name=Object.keys(names).find(key=>canonicalUiLabel(names[key])===canonical);
    const label=s==='/'?'diag_fraction_over':name?'diag_'+name:recordedUiId(phrase);
    const clip=Object.keys(numberWorkshopRecorded).find(key=>numberWorkshopRecorded[key]===phrase);
    return {id:label||clip||voiceId(phrase),text:phrase};
  });
}
function readFoundation(text,fallback){
  const entries=[text].flat().flatMap(foundationEntries);
  if(!entries.length||entries.some(e=>!e.parts&&!experienceAudio.asset(e.id))){
    if(fallback&&experienceAudio.asset(fallback))numberWorkshopPlay([fallback]);
    else experienceAudio.notice('لم يتوفّر التسجيل الكامل بعد.');
    return;
  }
  numberWorkshopPlay(entries);
}
function applicationSpeech(q){
  const prompt=palestinianPracticePrompt(q);
  // Reuse existing numeral clips for number names.
  const spoken=q.id==='writing'&&q.v!==1?prompt.replace(numberWord(q.answer),String(q.answer)):prompt;
  return [spoken,q.eq||'',practiceInstruction(q)];
}
function readApplication(){
  readFoundation(applicationSpeech(current),'ui_apply');
}
function audioLessonId(id){
  return 'lesson_'+JuthoorAudioManifest.lessons[id];
}
function foundationState(id){
  return state.skills[id].checkpoint??={seen:[],history:[]};
}
function checkpointKey(q){return q.angle?q.prompt+'@'+q.angle:q.prompt}
function newCheck(id,domain,practice=false){
  const m=foundationState(id), spec=foundations[id];
  const level=practice?1:Math.min(3,Math.max(2,state.skills[id].level));
  for(let n=0;n<120;n++){
    const q=spec.build(domain,level);
    const key=checkpointKey(q);
    if(m.seen.includes(key))continue;
    m.seen.push(key);
    return {...q,domain,level,key};
  }
  // Never reissue evidence. When a small bank is exhausted, use a different
  // representation of the same concept (a true/false statement).
  for(let n=0;n<120;n++){
    const source=spec.build(domain,level);
    const proposed=pick(source.options);
    const q=foundationItem(source.prompt+' هل الإجابة '+proposed+'؟',proposed===source.answer?'نعم':'لا',['نعم','لا'],source.hint);
    if(source.angle)q.angle=source.angle;
    q.speech=[source.speech||source.prompt,'هل الإجابة',proposed];
    const key=checkpointKey(q);
    if(m.seen.includes(key))continue;
    m.seen.push(key);
    return {...q,domain,level,key};
  }
  return null;
}
function checkStatus(id){
  const m=foundationState(id);
  if(state.skills[id].mastered)return 'أتقنت المهارة ✓';
  if(m.support)return 'لنتدرّب على خطوة واحدة';
  if(m.round)return 'أكملت '+ar(m.round.answers.length)+' من '+ar(m.round.domains.length);
  if(m.initialAt)return numberMasteryDue(m)?'حان وقت المراجعة':'أتقنت الخطوة الأولى. عُد بعد يوم للمراجعة.';
  return 'خمسة تحدّيات أحلّها بنفسي';
}
function startCheck(){
  const id=lessonFlow.id,m=foundationState(id);
  if(m.round||m.support||state.skills[id].mastered||m.initialAt&&!numberMasteryDue(m))return;
  const domains=shuffle([0,1,2,3,4]);
  if(m.initialAt){
    const recent=m.history.at(-1)?.answers.find(a=>!a.correct)?.domain;
    if(recent!=null)domains.sort((a,b)=>Number(b===recent)-Number(a===recent));
    domains.length=2;
  }
  m.round={kind:m.initialAt?'retention':'initial',domains,answers:[]};
  showCheck();
}
function finishCheck(id,outcome){
  const k=state.skills[id],m=foundationState(id),r=m.round;
  const date=new Date().toISOString();
  m.history.push({date,kind:r.kind,answers:r.answers});
  delete m.round;
  if(outcome==='confirmed'){
    m.confirmedAt=date;k.confirmedMasteryAt=date;k.mastered=true;k.growth=3;
    state.pendingAudioGrowth={...state.pendingAudioGrowth,[id]:'fruit'};
  }else if(outcome==='initial'){
    m.initialAt=date;k.growth=2;
  }else{
    if(r.kind==='retention')m.nextReviewAt=new Date(Date.now()+numberMasteryDay).toISOString();
    m.support=r.answers.filter(a=>!a.correct).map(a=>a.domain);
    m.support=[...new Set(m.support)];
  }
}
function selectCheck(i){
  const m=foundationState(lessonFlow.id),q=m.drill||m.round?.question;
  if(!q||q.locked)return;
  q.selected=i;storeStudent(state);
  document.querySelectorAll('[data-check]').forEach((el,j)=>{
    el.setAttribute('aria-pressed',j===i);el.className=j===i?'primary':'outline';
  });
  $('submitCheck').disabled=false;
}
function submitCheck(){
  const id=lessonFlow.id,m=foundationState(id),r=m.round,q=m.drill||r?.question;
  if(!q||q.locked||q.selected==null)return;
  const correct=q.options[q.selected]===q.answer;
  if(m.drill){
    if(!correct){
      q.errors=(q.errors||0)+1;
      delete q.selected;showCheck(q.hint);return;
    }
    delete m.drill;m.support.shift();
    if(!m.support.length)delete m.support;
    showCheck();return;
  }
  q.locked=true;
  r.answers.push({domain:q.domain,correct,independent:true,key:q.key||q.prompt,level:q.level});
  delete r.question;
  if(r.answers.length===r.domains.length){
    const outcome=numberMasteryOutcome(r);
    if(outcome==='verify')r.domains.push(r.answers.find(a=>!a.correct).domain);
    else finishCheck(id,outcome);
  }
  storeStudent(state);
  showCheck();
}
function showCheck(note=''){
  const id=lessonFlow.id,m=foundationState(id),r=m.round;
  screen='lesson';current=null;lessonFlow.stage=4;
  if(m.support)m.drill??=newCheck(id,m.support[0],true);
  if(r)r.question??=newCheck(id,r.domains[r.answers.length]);
  const q=m.drill||r?.question;
  storeStudent(state);
  const status=checkStatus(id);
  const ready=!state.skills[id].mastered&&(!m.initialAt||numberMasteryDue(m));
  const exhausted=(r||m.support)&&!q;
  const prompt=exhausted?'أنجزت كلّ أسئلة هذا النشاط.':q?.prompt||status;
  render(`<section class="panel guided-lesson center">
    ${lessonPhaseBar(m.drill?2:4)}
    <h2 id="lessonTitle" tabindex="-1">${skills.find(x=>x[0]===id)[1]} · ${m.drill?'أجرّب':'أتقن'}</h2>
    <p>${exhausted?prompt:status}</p>
    ${q?`<h3>${foundationText(prompt)}</h3>${q.angle?angleModel(q.angle):''}
    <div class="controls">${q.options.map((o,i)=>`<button data-check="${i}" aria-pressed="${q.selected===i}" class="${q.selected===i?'primary':'outline'}" onclick="selectCheck(${i})"><bdi dir="${/^[\d +×÷−/=]+$/.test(o)?'ltr':'rtl'}">${foundationText(o)}</bdi></button>`).join('')}</div>
    <p role="status">${note}</p>
    ${m.drill&&q.errors>=2?'<button class="soft" onclick="foundationLab()">راجع الفكرة</button>':''}
    <button id="submitCheck" class="primary" ${q.selected==null?'disabled':''} onclick="submitCheck()">تحقّق من إجابتي</button>`:
    `<div class="controls">${ready&&!exhausted?'<button class="primary" onclick="startCheck()">أبدأ التحدّي</button>':''}
    <button class="soft" onclick="startSkill('${id}',true)">راجع الشرح</button>
    <button class="outline" onclick="report()">إنجازاتي</button></div>`}
    <div class="controls"><button class="outline" id="checkListen">🔊 استمع</button>
    <button class="outline" onclick="goMap()">شجرتي</button></div></section>`);
  $('checkListen').onclick=()=>readFoundation(q?.speech||prompt);
  const fallback=note?experienceAudio.fromPool('retry'):m.drill?'numbers_mastery_review':
    r?'ui_start_verification':state.skills[id].mastered?'mastery':m.initialAt?
    numberMasteryDue(m)?'numbers_mastery_retention':m.nextReviewAt?'numbers_mastery_retention_retry':'numbers_mastery_initial':'ui_ready';
  readFoundation(note||q?.speech||prompt,fallback);
}
function saveGuided(){
  const {id,stage,example,counts,placed,tip}=lessonFlow;
  foundationState(id).guided={stage,example,counts:[...counts],placed:[...placed],tip};
  storeStudent(state);
}
function undoFoundation(){
  const d=lessonFlow;
  if(!d.placed.length)return;
  const i=d.placed.pop();
  if(d.id==='divide')d.counts[i]--;
  d.notice='';updateLessonActivity();
}
function exploreFoundation(){
  const d=lessonFlow,spec=foundations[d.id];
  d.example=((d.example||0)+1)%spec.examples.length;
  paintFoundation();
}
function turnFoundationSolid(){
  const d=lessonFlow.rotation;
  d.y+=45;
  $('labSolid').style.transform=solidTransform(d);
}
function paintFoundation(){
  const d=lessonFlow,spec=foundations[d.id];
  saveGuided();
  const [text,equation]=spec.examples[d.example||0];
  if(spec.model)document.querySelector(".lesson-model-preview").innerHTML=spec.model(d.example||0);
  if(d.id==='solids'){
    d.rotation={x:-18,y:30,z:0};
    attachLabDrag(d.rotation);
  }
  $('foundationExample').innerHTML=`<p>${text}</p><strong dir="ltr">${foundationText(equation)}</strong>`;
  readFoundation([lessonModels[d.id].understand,text,equation],audioLessonId(d.id));
}
function switchMission(i){
  if(!gameRun?.missions||i===gameRun.round-1)return;
  save();gameRun.round=i+1;gameQuestion();
}
function missionTabs(){
  return '<div class="number-game-route">'+[0,1,2].map(i=>`<button class="${gameRun.round===i+1?'current':''}" onclick="switchMission(${i})">المهمّة ${ar(i+1)} ${gameRun.missions[i]?.done?'✓':''}</button>`).join('')+'</div>';
}
function foundationHint(){
  const d=lessonFlow;
  const tips=foundations[d.id].tips;
  d.notice=tips[Math.min(d.tip||0,tips.length-1)];
  d.tip=(d.tip||0)+1;
  updateLessonActivity();readFoundation(d.notice);
}
foundations.writing={
  model:i=>placeModel([23,33,132][i]),
  lab:'numbers',
  examples:[['في سوق نابلس حزمتان من عشرة وثلاث وحدات.','20 + 3 = 23'],['أضفنا حزمة. تغيّر رقم العشرات فقط.','30 + 3 = 33'],['في الصندوق مئة، ومعها ثلاث عشرات ووحدتان.','100 + 30 + 2 = 132']],
  tips:['ابدأ بالحزم الكاملة.','كل حزمة في اليسار، وكل وحدة في اليمين.'],
  build(i,l){
    const t=rnd(2,9),u=rnd(1,9),h=l===1?0:rnd(1,5)*100,n=t*10+u;
    const hint='اقرأ المنازل من اليمين. ماذا تمثّل كلّ حزمة؟';
    switch(i){
      case 0:return {...amount('ما رمز العدد '+numberWord(n)+'؟',n,hint),speech:'ما رمز العدد '+n+'؟'};
      case 1:return amount('في مشغل الخليل '+t+' حزم من عشرة خيوط و'+u+' خيوط مفردة. كم خيطًا؟',n,hint);
      case 2:return foundationItem('ما قيمة رقم العشرات في '+(h+n)+'؟',t*10,[t,u,h+n],hint);
      case 3:return amount('ما العدد المكوّن من '+(h?h+' و':'')+t*10+' و'+u+'؟',h+n,hint);
      case 4:return foundationItem('اختر الصورة الموسّعة للعدد '+(h+n)+'؟',(h?h+' + ':'')+t*10+' + '+u,[h+t+' + '+u,h+t*10+' + '+(u+1),h+t*10+' + '+(u+2)],hint);
    }
  }
};

function placeModel(n){
  const hundreds=Math.floor(n/100),tens=Math.floor(n/10)%10,ones=n%10;
  return '<div class="controls" dir="ltr">'+[
    [hundreds,'مئات'],[tens,'عشرات'],[ones,'آحاد']
  ].map(([count,label],i)=>`<div dir="rtl"><strong>${ar(count)} ${label}</strong><div class="lesson-pieces">${i===2?lessonPicture('coin',count):('<span class="lesson-rod" style="'+(i?'':'width:48px')+'"></span>').repeat(count)}</div></div>`).join('')+'</div>';
}
function foundationLab(){
  const flow=lessonFlow,id=flow.id;
  openLab(foundations[id].lab);
  if(id==='writing')numberLabSelect(4);
  const back=document.createElement('button');
  back.className='soft';back.textContent=flow.stage===4?'عُد إلى التدريب':'عُد إلى الشرح';
  back.onclick=()=>{if(id==='writing')numberLabStop();lessonFlow=flow;showLessonStage()};
  document.querySelector('.lab-top').after(back);
}

foundations.add={
  lab:'operations',
  examples:[['ضمّ تفاح سلّتَي جنين.','3 + 2 = 5'],['انقل اثنتين إلى الثماني لتُكمل عشرة.','8 + 5 = 10 + 3'],['جمّع عشرة آحاد في عشرة جديدة.','18 + 5 = 20 + 3']],
  model:i=>i===0?lessonBins():placeModel(i===1?13:23),
  tips:['المس تفاحة من كل سلّة.','واصل العدّ من حيث توقّفت في السلّة الأولى.'],
  build(i,l){
    const a=rnd(2,5),b=rnd(1,4),x=rnd(6,9)+(l>1?10*rnd(1,l-1):0),y=rnd(5,9);
    const hint='ابدأ بالآحاد. هل يمكنك تكوين عشرة كاملة؟';
    switch(i){
      case 0:return amount('قطفنا في جنين '+a+' سلّات ثم '+b+' سلّات. كم سلّة جمعنا؟',a+b,hint);
      case 1:return amount('في مشغل بيت لحم '+(10+a)+' خيطًا أحمر و'+b+' خيوط خضراء. كم خيطًا؟',10+a+b,hint);
      case 2:return amount('اشترت ريم زعترًا بثمن '+x+' وزيتًا بثمن '+y+' شواكل. كم دفعت؟',x+y,hint);
      case 3:return amount('ما مجموع '+x+' و'+y+'؟',x+y,hint);
      case 4:return amount('في صندوق '+x+' برتقالة. كم نضيف ليصبح العدد '+(x+y)+'؟',y,'عدّ من الكمية الأولى حتى تصل إلى الكلّ.');
    }
  }
};

foundations.subtract={
  lab:'operations',
  examples:[['باع المزارع تفّاحتين من ستّ.','6 − 2 = 4'],['فكّ عشرة إلى آحاد قبل أن تزيل خمسًا.','13 − 5 = 8'],['نحتفظ بعشرة ونفكّ الأخرى.','23 − 5 = 10 + 8']],
  model:i=>i===0?lessonBins():exchangeView(i===1?13:23),
  tips:['انقل إلى سلّة البيع ما بيع فقط.','عُدّ التفاحات التي ما زالت في مكانها.'],
  build(i,l){
    const a=rnd(6,9),b=rnd(1,5),x=10*rnd(1,l===1?1:3)+rnd(0,4),y=rnd(5,9);
    const hint='انظر إلى الآحاد. هل تحتاج إلى فكّ عشرة؟';
    switch(i){
      case 0:return amount('في مقصف غزة '+a+' فطائر. بيعت '+b+'. كم بقي؟',a-b,'ابدأ بالكمية كاملة ثم أبعد المباع.');
      case 1:return amount('جمعت هدى '+(a+10)+' صدفة على الشاطئ وجمعت آية '+(b+10)+'. بكم تزيد مجموعة هدى؟',a-b,'طابق كل صدفة بصدفة. ماذا بقي بلا رفيق؟');
      case 2:return amount('دفعت '+x+' شيكلًا لشراء خبز ثمنه '+y+'. كم تستردّ؟',x-y,hint);
      case 3:return amount('اطرح '+y+' من '+x+'. كم يتبقّى؟',x-y,hint);
      case 4:return amount('في بستان أريحا '+x+' نخلة. سقينا منها '+y+'. كم نخلة تنتظر الريّ؟',x-y,hint);
    }
  }
};
function exchangeView(n){
  return '<div class="controls">'+('<span class="lesson-rod"></span>').repeat(Math.floor(n/10)-1)+
    '<div class="lesson-pieces">'+lessonPicture('apple',n%10+10)+'</div></div>';
}

function equalRows(rows,cols,art){
  return '<div class="lab-array">'+Array.from({length:rows},()=>'<div class="lab-pieces">'+lessonPicture(art,cols)+'</div>').join('')+'</div>';
}
foundations.multiply={
  lab:'multiply',
  examples:[['صفّان في مسرح الدبكة. في كلّ صف مقعدان.','2 + 2 = 4'],['أضفنا صفًّا له العدد نفسه.','2 + 2 + 2 = 6'],['ثلاثة صفوف، في كلّ صف أربعة مقاعد.','3 × 4 = 12']],
  model:i=>equalRows(i?3:2,i===2?4:2,'seat'),
  tips:['ابدأ بصف واحد.','قارن عدد المقاعد في الصفوف ثم كرّر العدد.'],
  build(i,l){
    const a=rnd(2,l===1?3:5),b=rnd(2,l===1?4:6);
    const hint='عدّ المجموعات ثم كرّر عدد عناصر المجموعة الواحدة.';
    switch(i){
      case 0:return amount('في حقل سلفيت '+a+' صفوف، في كلّ صف '+b+' شجرات زيتون. كم شجرة؟',a*b,hint);
      case 1:return amount('معنا '+a+' أكياس، في كلّ كيس '+b+' حبّات لوز. كم حبّة؟',a*b,hint);
      case 2:return amount('ما حاصل ضرب '+a+' في '+b+'؟',a*b,hint);
      case 3:return foundationItem('أي جمع يصف '+a+' مجموعات في كلّ منها '+b+' خرزات؟',Array(a).fill(b).join(' + '),[Array(a+1).fill(b).join(' + '),Array(a).fill(b+1).join(' + '),Array(a).fill(b-1).join(' + ')],hint);
      case 4:return amount('طرّزت سلمى '+a+' زهرات في كلّ شريط. كم زهرة في '+b+' أشرطة؟',a*b,hint);
    }
  }
};

foundations.divide={
  lab:'divide',
  examples:[['نوزّع ستّ علب على ثلاثة ضيوف بالتساوي.','6 ÷ 3 = 2'],['نضع علبتين في كلّ مجموعة. كم مجموعة تكوّنت؟','6 ÷ 2 = 3'],['نضرب عدد المجموعات في حجم المجموعة لنتحقّق.','3 × 2 = 6']],
  model:i=>i===1?'<div class="controls">'+Array(3).fill('<div class="lab-tray">'+lessonPicture('juice',2)+'</div>').join('')+'</div>':equalRows(3,2,'juice'),
  tips:['أعطِ كل صديق علبة قبل الجولة التالية.','قارن الحصص وابحث عن الأصغر.'],
  build(i,l){
    const a=rnd(2,l===1?3:5),b=rnd(2,l===1?4:6),total=a*b;
    const hint='ارسم مجموعة لكلّ صديق ثم وزّع بالدّور.';
    switch(i){
      case 0:return amount('وزّع '+total+' تمرة من أريحا بالتساوي على '+a+' أصدقاء. كم تمرة لكلّ صديق؟',b,hint);
      case 1:return amount('نضع '+total+' صابونة نابلسية في علب. في كل علبة '+b+'. كم علبة نحتاج؟',a,'كوّن مجموعات بالحجم المطلوب ثم عدّ المجموعات.');
      case 2:return amount('ما ناتج قسمة '+total+' على '+a+'؟',b,'فكّر في جملة الضرب المرتبطة بالقسمة.');
      case 3:return amount('أيّ عدد إذا ضربناه في '+b+' نحصل على '+total+'؟',a,'عدّ بالقفزات المتساوية حتى تصل إلى الكلّ.');
      case 4:return amount('تقاسم '+a+' أطفال ثمن هديّة بالتساوي. دفعوا معًا '+total+' شيكلًا. كم دفع كلّ طفل؟',b,hint);
    }
  }
};

function fractionStrip(n,d){
  return '<div class="lab-fraction-bar">'+Array.from({length:d},(_,i)=>'<i class="'+(i<n?'colored':'')+'"></i>').join('')+'</div>';
}
foundations.fractions={
  lab:'fractions',
  examples:[['قسّمنا لوح الحلوى إلى أجزاء متساوية وأخذنا جزءًا واحدًا.','1 / 4'],['من لوحين متماثلين، النصف أكبر من الربع.','1 / 2 > 1 / 4'],['قسّمنا كلّ نصف إلى ربعين. لم تتغيّر حصّة الضيف.','1 / 2 = 2 / 4']],
  model:i=>i===0?fractionStrip(1,4):fractionStrip(1,2)+fractionStrip(i,4),
  tips:['هل القطع متساوية الحجم؟','المس قطعة لتلوينها، والمسها ثانية لإعادتها.'],
  build(i,l){
    const d=pick(l===1?[2,3,4]:[2,3,4,6,8]),n=rnd(1,d-1),e=pick([2,3,4].filter(x=>x!==d));
    const food=pick(['خبز الطابون','الكعك','حلوى السمسم','الشوكولاتة']);
    const hint='عدّ الأجزاء المتساوية كلّها، ثم عدّ ما أخذناه فقط.';
    switch(i){
      case 0:return foundationItem('قسّمنا قطعة من '+food+' إلى '+d+' أجزاء متساوية. أخذنا '+n+'. ما الكسر؟',n+'/'+d,[d+'/'+n,n+'/'+(d+1),(n+1)+'/'+d],hint);
      case 1:return amount('في لوح من '+food+' قُسّم إلى '+d+' أجزاء متساوية. ما مقام الكسر الذي يصف قطعة واحدة؟',d,hint);
      case 2:return foundationItem('من لوحين متماثلين من '+food+'، أيهما أكبر: جزء من '+d+' أم جزء من '+e+' أجزاء متساوية؟','1/'+Math.min(d,e),['1/'+Math.max(d,e),'متساويان'],'تخيّل اللوح نفسه مقسّمًا مرّتين. متى تكون القطعة أوسع؟');
      case 3:{
        const half=pick([2,3,4]);
        return amount('نريد نصف لوح من '+food+' مقسّم إلى '+2*half+' أجزاء متساوية. كم قطعة نأخذ؟',half,'قسّم القطع بين شخصين بالتساوي.');
      }
      case 4:return amount('شاركنا '+n+' من '+d+' قطع متساوية من '+food+'. ما بسط الكسر؟',n,hint);
    }
  }
};

function angleName(n){
  return Math.abs(n-90)<.001?'قائمة':n<90?'حادّة':n<180?'منفرجة':'مستقيمة';
}
function angleModel(n){
  return `<div style="position:relative;height:110px;width:200px;margin:auto" aria-hidden="true">
    <span style="position:absolute;bottom:8px;left:50%;width:90px;border-top:6px solid #356654"></span>
    <span style="position:absolute;bottom:8px;left:50%;width:90px;border-top:6px solid #b56920;transform-origin:left;transform:rotate(-${n}deg)"></span></div>`;
}
foundations.shapes={
  lab:'geometry',
  examples:[['زاوية ركن النافذة المربّعة قائمة.',''],['نضيّق الفتحة فتصبح الزاوية حادّة.',''],['نفتحها أكثر من القائمة وأقلّ من خطّ مستقيم فتصبح منفرجة.','']],
  model:i=>angleModel([90,45,130][i]),
  tips:['تتبّع كلّ خط مستقيم مرة واحدة.','عند لقاء ضلعين تجد رأسًا.'],
  build(i){
    const shape=pick(['مثلث','مربع','مستطيل','دائرة']),count=shape==='دائرة'?0:shape==='مثلث'?3:4;
    const where=pick(wherePhrases);
    const hint='تتبّع الحدود وتوقّف عند كلّ ركن.';
    switch(i){
      case 0:return amount(where+' نرى شكلًا هو '+shape+'. كم ضلعًا مستقيمًا له؟',count,hint);
      case 1:return amount(where+' رسمنا شكلًا هو '+shape+'. كم رأسًا له؟',count,hint);
      case 2:{
        const clue=pick(['ثلاثة أضلاع','أربعة أضلاع متساوية وأربع زوايا قائمة','حدّ دائري بلا رؤوس','أربعة أضلاع وزوايا قائمة وطوله أكبر من عرضه']);
        const target=clue.startsWith('ثلاثة')?'مثلث':clue.includes('متساوية')?'مربع':clue.includes('دائري')?'دائرة':'مستطيل غير مربّع';
        return foundationItem(where+' شكل له '+clue+'. ما هو؟',target,['مثلث','مربع','دائرة','مستطيل غير مربّع'],hint);
      }
      case 3:case 4:{
        const index=i===3?rnd(0,1):pick([0,2]);
        const labels=['حادّة','قائمة','منفرجة'];
        const desc=['أصغر من ركن المربّع','مثل ركن المربّع','أوسع من ركن المربّع وأصغر من زاوية مستقيمة'][index];
        const angle=index===0?rnd(30,70):index===1?90:rnd(110,145);
        const q=foundationItem(where+ (i===3?' زاوية '+desc+'. ما نوعها؟':' ما نوع الزاوية المرسومة؟'),labels[index],labels,'تخيّل ركن ورقة وقارنه بالفتحة.');
        if(i===4)q.angle=angle;
        return q;
      }
    }
  }
};

const solidFacts={
  cube:['مكعّب','ستّة أوجه مربّعة، واثنا عشر حرفًا وثمانية رؤوس.'],
  prism:['متوازي المستطيلات','ستّة أوجه مسطّحة، واثنا عشر حرفًا وثمانية رؤوس.'],
  sphere:['كرة','سطح منحنٍ بالكامل، بلا رؤوس أو أوجه مسطّحة.'],
  cylinder:['أسطوانة','قاعدتان دائريّتان وسطح جانبي منحنٍ، بلا رؤوس.'],
  cone:['مخروط','قاعدة دائريّة وسطح جانبي منحنٍ وقمّة واحدة.']
};
foundations.solids={
  lab:'solids',
  examples:Object.values(solidFacts).map(([name,fact])=>[name+'. '+fact,'']),
  model:i=>solidLab({kind:Object.keys(solidFacts)[i],open:false,x:-18,y:30,z:0}),
  tips:['المس وجهًا جديدًا في كلّ مرة.','تخيّل الوجه المقابل للوجه الذي تراه.'],
  build(i){
    const place=pick(placePhrases);
    const box=pick(['مكعّب','متوازي المستطيلات']);
    const hint='تخيّل تدوير المجسّم لتلاحظ الجهة المخفيّة.';
    const labels=Object.values(solidFacts).map(a=>a[0]);
    switch(i){
      case 0:{
        const j=rnd(0,4),object=['حجر نرد','علبة صابون مستطيلة طويلة','كرة قدم','علبة زيت بقاعدتين دائريّتين','قبّعة مدبّبة بقاعدة دائريّة'][j];
        return foundationItem(place+' نموذج يشبه '+object+'. ما اسم المجسّم؟',labels[j],labels,'تأمّل القاعدة وشكل السطح الجانبي.');
      }
      case 1:return amount(place+' نموذج على شكل '+box+'. كم حرفًا له؟',12,'تتبّع حواف القاعدة والوجه المقابل وما يصل بينهما.');
      case 2:return amount(place+' مجسّم من الخشب على شكل '+box+'. كم رأسًا له؟',8,'ابحث عن الأركان في الأعلى وفي الأسفل.');
      case 3:{
        const j=rnd(0,4);
        return amount(place+' نموذج على شكل '+labels[j]+'. كم وجهًا مسطّحًا له، بما في ذلك القواعد؟',[6,6,0,2,1][j],hint);
      }
      case 4:{
        const j=rnd(2,4);
        return foundationItem(place+' مجسّم له '+solidFacts[Object.keys(solidFacts)[j]][1]+' ما اسمه؟',labels[j],labels,hint);
      }
    }
  }
};
