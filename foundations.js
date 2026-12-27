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
// Only the eight lessons use these spoken equivalents. Keep diagnostics independent.
const voiceAliases={
  'راجع الشرح':'diag_review','عُد إلى الشرح':'diag_review','راجع الفكرة':'diag_review',
  'أتقنت المهارة':'diag_mastered','من':'diag_out_of','على':'diag_fraction_over',
  'أبدأ التحدّي':'ui_start_verification','حذف':'ui_delete_digit','استمع إلى السؤال':'diag_listen',
  'تحقّق من إجابتي':'diag_check','تراجع عن آخر قطعة':'ui_undo','جرّب في المختبر':'ui_laboratory',
  'أتقنت الخطوة الأولى. عُد بعد يوم للمراجعة.':'numbers_mastery_initial',
  'خمسة تحدّيات أحلّها بنفسي':'numbers_mastery_welcome',
  'أنجزت كلّ أسئلة هذا النشاط.':'numbers_mastery_bank_end',
  'حان وقت المراجعة':'numbers_mastery_retention',
  'لنتدرّب على خطوة واحدة':'numbers_mastery_review',

  'هل القطع متساوية الحجم؟':'hint_fractions_02',
  'عدّ الأجزاء المتساوية كلّها، ثم عدّ ما أخذناه فقط.':'hint_fractions_03',
  'تخيّل تدوير المجسّم لتلاحظ الجهة المخفيّة.':'hint_solids_01',
  'أدر الصورة وافحص شكلها قبل الإجابة.':'hint_shapes_01',
  'واصل العدّ من حيث توقّفت في السلّة الأولى.':'hint_addition_03',
  'عُدّ التفاحات التي ما زالت في مكانها.':'hint_subtraction_03',
  'قارن الحصص وابحث عن الأصغر.':'hint_division_03',
  'ما رمز العدد':'diag_write_question','دوّر المجسّم':'lab_solids',
  'عشرات':'numbers_voice_tens','آحاد.':'numbers_voice_ones'
};
const voiceShortcuts={
  'عناصر؟':'عناصر.',
  'مجموعات في كلّ منها':'مجموعات، في كل مجموعة',
  'صفوف متساوية، في كل صف':'صفوف، في كل صف',
  'تخيّل قرصين متساويين من خبز الطابون مقطّعين مثل الرسم. أي قطعة أكبر إذا كان اللوحان متساويين في الحجم؟':'قرصان متساويان من خبز الطابون. أيّ قطعة أكبر؟',
  'أضف رفًا عند الحاجة، وانقل الكتب إليه واحدًا واحدًا. املأ كل رف بالسعة المحددة ثم اكتب عدد الرفوف الممتلئة.':'أضف رفًّا، واملأه بالكتب. كرّر ثم اكتب عدد الرفوف الممتلئة.',
  'أطفال. اسحب القطع إلى الأطباق أو اضغط الأطباق، واترك الباقي على الصينية.':'أطفال. اسحب القطع أو المس الأطباق. اترك الباقي على الصينية.',
  'المس بطاقة الصديق للإضافة، واستعمل زر التراجع لإزالة آخر علبة منه.':'المس بطاقة صديق لإضافة علبة. تراجَع لإعادتها.',
  'نبحث عن الأشكال في بيتنا ومدرستنا. ما الشكل الهندسي الذي يشبه وجه هذا الشيء؟':'أيّ شكل يشبه وجه هذا الشيء؟',
  'نختار مجسّمًا لركن الهندسة في المعرض. اختر المجسّم المطابق للوصف.':'اختر المجسّم المطابق للوصف.',
  'نخطّط لتصميم زخرفة هندسية. أي شكل يطابق وصف المهندس؟':'أيّ شكل يطابق وصف المهندس؟',
  'نصنع نموذجًا هندسيًا لمعرض الحرف. كم وجهًا أو قاعدة مسطّحة لهذا المجسّم؟':'كم وجهًا مسطّحًا له، بما في ذلك القواعد؟',
  'فرز إلى من':'فرز إلى','صفوف، في كلّ صف':'صفوف، في كل صف',
  'أصدقاء. كم تمرة لكلّ صديق؟':'أصدقاء. كم نصيب كل صديق؟',
  'شيكلًا. كم دفع كلّ طفل؟':'شيكلًا بالتساوي. كم دفع كل واحد؟',

  '. كم يعيد لك البائع؟':'. كم تستردّ؟',
  'علّم الكتب على كل رف لتعدّها، ثم اكتب المجموع.':'المس الكتب وعدّها، ثم اكتب المجموع.',
  'المس الكتب في المجموعتين لتعدّها، ثم اكتب المجموع.':'المس الكتب وعدّها، ثم اكتب المجموع.',
  'الجمع يعني ضمّ كميتين. عندما نضع محتوى السلتين في سلة واحدة نستطيع عدّ كل التفاحات معًا.':'نجمع التفاحات في سلّة واحدة، ثم نعدّها معًا.',
  'في الطرح نبدأ بالمجموعة الكاملة، ثم ننقل العدد المطلوب منها ونعدّ ما بقي.':'نطرح بإزالة جزء من المجموعة، ثم نعدّ ما بقي.',
  'نرتّب كتب الحكايات الفلسطينية في المكتبة. على الرف':'على رفّ الحكايات الفلسطينية',
  'في مقصف المدرسة يوم عرض الدبكة. كان في المقصف':'في مقصف المدرسة',
  'الحافلة في رحلة مدرسية إلى معرض التراث. في الحافلة':'في حافلة معرض التراث',
  'نكتب بطاقات الأعداد لمعرض المدرسة. تدرّب على كتابة':'اكتب على بطاقة المعرض العدد',
  'نرقّم طرود معرض الحرف الفلسطينية. اكتب رمز العدد:':'اكتب على طرد المعرض العدد',
  'قارن الرسوم، والمس الرسم الذي يطابق الوصف.':'المس الرسم المناسب.',
  'المس العناصر في كل صف لتعدّها قبل الإجابة.':'المس عناصر كل صفّ وعدّها.',
  'المس العلب لتمييز ما أخذته في الحسبان.':'المس كل علبة تعدّها.',
  'عدد النقاط المرسومة:':'عدد النقاط',
  'نعدّ مائدة الضيافة. قسّم شوكولاتة إلى':'قسّم الطعام إلى',
  'نعدّ مائدة الضيافة. قسّم كعكة إلى':'قسّم الطعام إلى',
  'نعدّ مائدة الضيافة. قسّم منقوشة الزعتر إلى':'قسّم منقوشة الزعتر إلى',
  'أجزاء متساوية. ما مقام الكسر الذي يصف قطعة واحدة؟':'أجزاء متساوية. ما مقام الكسر لقطعة واحدة؟'
};
function recordedEntry(id){
  return {id,text:numberWorkshopRecorded[id]||JuthoorAudioManifest.adaptiveHints[id]?.text||id};
}
function operationEntries(text){
  const operations=[
    [/^ما مجموع (\d+) و(\d+)؟$/, '+'],
    [/^اطرح (\d+) من (\d+)\. كم يتبقّى؟$/, '−'],
    [/^ما حاصل ضرب (\d+) في (\d+)؟$/, '×'],
    [/^ما ناتج قسمة (\d+) على (\d+)؟$/, '÷']
  ];
  for(const [pattern,op] of operations){
    const match=text.match(pattern);
    if(!match)continue;
    const [a,b]=op==='−'?[match[2],match[1]]:match.slice(1);
    return [recordedEntry('diag_operation_question'),experienceAudio.numberEntry(+a),
      recordedEntry(JuthoorAudioManifest.symbols[op][0]),experienceAudio.numberEntry(+b),recordedEntry('diag_select_result')];
  }
}
function spokenParts(s){
  // Keep quantities, units, comparisons, and the unknown intact.
  const product=s.match(/^(أضف|أعد|امسح|ألغِ مسح|بع) (قلم|دفتر|عصير|كرة|بسكويت|تفاحة|شطيرة)( إلى العربة| إلى الرف| إلى المخزون)?$/);
  if(product){
    const [,verb,noun,destination]=product;
    return [verb+(destination||''),'ال'+noun];
  }
  const part=s.match(/^(أضف|أعد) (مربّع|دائرة|مستطيل ملتفّ|قطاع دائري)$/);
  if(part)return [part[1]+' الشكل',part[2]];
  const opening=s.match(/^أزل قطعة (النافذة|الباب|السقف)$/);
  if(opening)return ['أزل قطعة',opening[1]];
  const food='(?:الشوكولاتة|الكعك|حلوى السمسم|خبز الطابون)';
  if(new RegExp('^قسّمنا قطعة من '+food+' إلى$').test(s))return ['قسّمنا قطعة طعام إلى'];
  if(new RegExp('^في لوح من '+food+' قُسّم إلى$').test(s))return ['قسّمنا قطعة طعام إلى'];
  if(new RegExp('^من لوحين متماثلين من '+food+'، أيهما أكبر: جزء من$').test(s))return ['من قطعتين متماثلتين، أيّهما أكبر؟ جزء من'];
  if(new RegExp('^نريد نصف لوح من '+food+' مقسّم إلى$').test(s))return ['نريد نصف قطعة طعام مقسّمة إلى'];
  if(new RegExp('^قطع متساوية من '+food+'\. ما بسط الكسر؟$').test(s))return ['قطع متساوية. ما بسط الكسر؟'];
  const shape=s.match(/^(?:نرى شكلًا هو|رسمنا شكلًا هو|نموذج على شكل|مجسّم من الخشب على شكل) (.+?)\. (كم .+)$/);
  if(shape)return ['لدينا',shape[1],shape[2]];
  const choose=s.match(/^نختار شكلًا للوحة تطريز ورقية\. اختر (.+) من معرض الأشكال\.$/);
  if(choose)return ['للوحة التطريز، اختر الشكل الآتي',choose[1]];
  const object=s.match(/^نرتّب الأشياء على طاولة المعرض\. أي شيء يشبه (.+)؟$/);
  if(object)return ['أيّ شيء يشبه هذا المجسّم؟',object[1]];
  const house=s.match(/مخطّط البيت: نافذة على شكل (.+?)، وباب على شكل (.+?)، وسقف على شكل (.+?)\./);
  if(house)return ['ابنِ بيتًا حجريًا فلسطينيًا. اسحب القطعة أو المس مكانها ثم اخترها.','النافذة',house[1],'الباب',house[2],'السقف',house[3]];
  const command=s.match(/^(ركّب) (مربع|مربّع|مثلث|مستطيل|دائرة)$/);
  if(command)return [command[1]+' الشكل',command[2]];
  const fraction=s.match(/^نرسم أجزاء متساوية لتقسيم الطعام للضيوف\. أي رسم يبيّن (نصفًا|ثلثًا|ربعًا)؟$/);
  if(fraction)return ['أيّ رسم يمثّل الكسر الآتي؟','1/'+({'نصفًا':2,'ثلثًا':3,'ربعًا':4})[fraction[1]]];
  const comparison=s.match(/^(يساوي|أكبر من|أصغر من) الجزء الملوّن من اللوح الثاني$/);
  if(comparison)return [comparison[1],'الجزء الملوّن من اللوح الثاني'];
  if(s==='عشرات و')return ['عشرات','و'];
  return null;
}

// Index the existing scripts once, without preloading media or changing audio priorities.
let scriptIndex;
function matchingClip(key){
  if(!scriptIndex){
    scriptIndex=new Map();
    for(const [id,text] of Object.entries(numberWorkshopRecorded)){
      if(experienceAudio.asset(id))scriptIndex.set(canonicalUiLabel(text),id);
    }
    for(const [id,clip] of Object.entries(JuthoorAudioManifest.adaptiveHints)){
      if(experienceAudio.asset(id))scriptIndex.set(canonicalUiLabel(clip.text),id);
    }
  }
  return scriptIndex.get(key);
}
function foundationEntries(text){
  const normalized=normalizeDigits(String(text)).replace(/^انطق +/,'').replace(/[←→🔊✧↩↶✓]/gu,'').replace(/\s+/g,' ').trim();
  // Do not repeat the group label after each numbered manipulative.
  const item=normalized.match(/^(تفاحة|وحدة آحاد|حزمة عشرات) (\d+) · (.+)$/);
  if(item)return foundationEntries(item[1]+' '+item[2]+(item[1]==='تفاحة'&&item[3]!=='التفاحات'?'، '+item[3]:''));
  const operation=operationEntries(normalized);
  if(operation)return operation;
  const prefix=[...wherePhrases,...placePhrases].find(p=>normalized.startsWith(p+' '));
  if(prefix)return [...foundationEntries(prefix),...foundationEntries(normalized.slice(prefix.length))];
  return normalized.split(/(\d+|[+−×÷=<>/□])/).map(s=>s.replace(/[«»]/g,'').trim()).filter(s=>s&&!/^[.،:؟!·«»]+$/.test(s)).flatMap(s=>{
    if(Object.hasOwn(voiceAliases,s))return recordedEntry(voiceAliases[s]);
    const parts=spokenParts(s);
    if(parts)return parts.flatMap(foundationEntries);
    if(Object.hasOwn(voiceShortcuts,s))s=voiceShortcuts[s];
    s=s.replace(/^[.،·: ]+|[·: ]+$/gu,'');
    if(/^\d+$/.test(s))return experienceAudio.numberEntry(+s);
    const symbol=JuthoorAudioManifest.symbols[s]||Object.values(JuthoorAudioManifest.symbols).find(x=>x[1]===s);
    if(symbol)return {id:symbol[0],text:symbol[1]};
    const phrase=s==='/'?'على':s==='□'?'العدد الناقص':s;
    const canonical=canonicalUiLabel(phrase);
    const clip=matchingClip(canonical);
    if(clip)return recordedEntry(clip);
    const name=Object.keys(names).find(key=>canonicalUiLabel(names[key])===canonical);
    const label=s==='/'?'diag_fraction_over':name?'diag_'+name:recordedUiId(phrase);
    return {id:label||voiceId(phrase),text:phrase};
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
  return [spoken,q.description||'',q.eq||'',practiceInstruction(q)];
}
function choiceVoice(q,value){
  if(q.format==='visualObject')return ({dice:'حجر نرد',ball:'كرة قدم',hat:'قبّعة مدبّبة',can:'علبة معدنية'})[value];
  if(q.format==='visualFraction')return '1/'+value;
  return names[value]||String(value);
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
function newCheck(id,domain,practice=false,requestedLevel){
  const m=foundationState(id), spec=foundations[id];
  const facts=id==='multiply'||id==='divide';
  const correct=m.round?.answers.filter(a=>a.correct).length||0;
  const level=requestedLevel??(practice?1:facts?(m.initialAt||correct>=3?3:correct?2:1):Math.min(3,Math.max(2,state.skills[id].level)));
  for(let n=0;n<120;n++){
    const q=spec.build(domain,level);
    const key=checkpointKey(q);
    if(m.seen.includes(key))continue;
    m.seen.push(key);
    q.mode=responseMode(id,domain,q);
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
  const q=activeResponse();
  if(!q||q.locked||['digits','shade'].includes(q.mode)||!Object.hasOwn(q.options,i))return;
  q.selected=i;
  if(lessonFlow.stage===2)saveGuided();else storeStudent(state);
  document.querySelectorAll('[data-check]').forEach((el,j)=>{
    el.setAttribute('aria-pressed',j===i);el.className=j===i?'primary':'outline';
  });
  $('submitCheck').disabled=false;
}
function submitCheck(){
  const id=lessonFlow.id,m=foundationState(id),r=m.round,q=m.drill||r?.question;
  if(lessonFlow.stage!==4||!q||q.locked||responseValue(q)==null)return;
  const correct=responseValue(q)===q.answer;
  if(m.drill){
    if(!correct){
      q.errors=(q.errors||0)+1;
      delete q.selected;q.entry='';q.marks=[];showCheck(q.hint);return;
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
    ${q?`${responsePanel(q)}
    <p role="status">${note}</p>
    ${m.drill&&q.errors>=2?'<button class="soft" onclick="foundationLab()">راجع الفكرة</button>':''}
    <button id="submitCheck" class="primary" ${responseValue(q)==null?'disabled':''} onclick="submitCheck()">تحقّق من إجابتي</button>`:
    `<div class="controls">${ready&&!exhausted?'<button class="primary" onclick="startCheck()">أبدأ التحدّي</button>':''}
    <button class="soft" onclick="startSkill('${id}',true)">راجع الشرح</button>
    <button class="outline" onclick="report()">إنجازاتي</button></div>`}
    <div class="controls"><button class="outline" id="checkListen">🔊 استمع</button>
    <button class="outline" onclick="goMap()">شجرتي</button></div></section>`);
  $('checkListen').onclick=()=>readFoundation([q?.speech||prompt,q?responseInstruction(q):'']);
  const fallback=note?experienceAudio.fromPool('retry'):m.drill?'numbers_mastery_review':
    r?'ui_start_verification':state.skills[id].mastered?'mastery':m.initialAt?
    numberMasteryDue(m)?'numbers_mastery_retention':m.nextReviewAt?'numbers_mastery_retention_retry':'numbers_mastery_initial':'ui_ready';
  readFoundation(note||[q?.speech||prompt,q?responseInstruction(q):''],fallback);
}
function saveGuided(){
  const {id,stage,example,counts,placed,tip,tryQ,tryStep}=lessonFlow;
  foundationState(id).guided={stage,example,counts:[...counts],placed:[...placed],tip,tryQ,tryStep};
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
  paintFoundation(false);
}
function turnFoundationSolid(){
  const d=lessonFlow.rotation;
  d.y+=45;
  $('labSolid').style.transform=solidTransform(d);
}
function paintFoundation(replay=true){
  const d=lessonFlow,spec=foundations[d.id];
  saveGuided();
  const [text,equation]=spec.examples[d.example||0];
  if(spec.model)document.querySelector(".lesson-model-preview").innerHTML=spec.model(d.example||0);
  if(d.id==='solids'){
    d.rotation={x:-18,y:30,z:0};
    attachLabDrag(d.rotation);
  }
  $('foundationExample').innerHTML=`<p>${text}</p><strong dir="ltr">${foundationText(equation)}</strong>`;
  const explanation=replay?[lessonModels[d.id].understand,text,equation]:[text,equation];
  readFoundation(explanation,replay?audioLessonId(d.id):null);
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
  back.className='soft';back.textContent=flow.stage>=2?'عُد إلى التدريب':'عُد إلى الشرح';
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
    const [a,b]=factPair(l);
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
    const [a,b]=factPair(l),total=a*b;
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

// Discovery has its own temporary model. Nothing here writes to the learner record.
const discoveryTools={
 writing:['أضف حزمة عشرات','أضف وحدة آحاد'],
 add:['انقل تفاحة من السلّة الأولى','انقل تفاحة من السلّة الثانية'],
 subtract:['بِع تفاحة','أعِد تفاحة'],
 multiply:['أضف صفًا','أضف مقعدًا لكلّ صفّ'],
 divide:['أعطِ الصديق ١','أعطِ الصديق ٢','أعطِ الصديق ٣'],
 fractions:['قطعة ١','قطعة ٢','قطعة ٣','قطعة ٤'],
 shapes:['الضلع ١','الضلع ٢','الضلع ٣'],
 solids:['دوّر المجسّم','أمِل المجسّم']
};
function discoverMove(i){
  const d=lessonFlow;
  if(!d||d.stage!==0)return;
  const s=d.discovery??={n:0,a:0,b:0,shares:[0,0,0],chosen:[],x:-20,y:25,z:0};
  const key=i?'b':'a';
  switch(d.id){
    case 'writing':s[key]=Math.min(9,s[key]+1);break;
    case 'add':s[key]=Math.min(i?2:3,s[key]+1);break;
    case 'subtract':s.n=Math.max(0,Math.min(6,s.n+(i?-1:1)));break;
    case 'multiply':s[key]=Math.min(3,s[key]+1);break;
    case 'divide':
      if(s.shares.reduce((a,b)=>a+b,0)<6)s.shares[i]++;

      break;
    case 'fractions':case 'shapes':
      s.chosen=s.chosen.includes(i)?s.chosen.filter(x=>x!==i):[...s.chosen,i];break;
    case 'solids':s[i?'x':'y']+=45;break;
  }
  paintDiscovery();
}
function paintDiscovery(reset=false){
  const d=lessonFlow;
  if(reset)delete d.discovery;
  const s=d.discovery??={n:0,a:0,b:0,shares:[0,0,0],chosen:[],x:-20,y:25,z:0};
  const tray=(name,count,art='apple')=>`<div class="lab-tray"><strong>${name} · ${ar(count)}</strong><div>${lessonPicture(art,count)}</div></div>`;
  let view='',value;
  switch(d.id){
    case 'writing':value=10*s.a+s.b;view=placeModel(value);break;
    case 'add':value=s.a+s.b;view=tray('السلة الأولى',3-s.a)+tray('السلة الثانية',2-s.b)+tray('سلّة المجموع',value);break;
    case 'subtract':value=6-s.n;view=tray('سلّة البيع',s.n)+tray('المتبقّي',value);break;
    case 'multiply':value=(s.a+2)*(s.b+2);view=equalRows(s.a+2,s.b+2,'seat');break;
    case 'divide':value=6-s.shares.reduce((a,b)=>a+b,0);view=tray('الصينية',value,'juice')+s.shares.map((n,j)=>tray('الصديق '+ar(j+1),n,'juice')).join('');break;
    case 'fractions':value=s.chosen.length;view=discoveryTools.fractions.map((label,j)=>`<button class="outline" aria-label="${label}" aria-pressed="${s.chosen.includes(j)}" onclick="discoverMove(${j})">${lessonPicture(s.chosen.includes(j)?'choc1':'choc0',1)}</button>`).join('');break;
    case 'shapes':value=s.chosen.length;d.placed=s.chosen;view=lessonModel();break;
    case 'solids':view=solidLab({...s,kind:'cube',open:false});break;
  }
  $('discoveryView').innerHTML=view;
  $('discoveryResult').textContent=value==null?'':ar(value);
  if(d.id==='solids')attachLabDrag(s);
  document.querySelectorAll('[data-discover]').forEach((b,j)=>{
    const count=j?s.b:s.a;
    if(d.id==='shapes')b.setAttribute('aria-pressed',String(s.chosen.includes(j)));
    b.disabled=({writing:count>=9,add:count>=(j?2:3),subtract:j?s.n===0:s.n===6,multiply:count>=3,divide:value===0})[d.id]||false;
  });
}
function discoveryMarkup(id){
  return `<div class="lesson-model-preview"><div class="controls" id="discoveryView"></div>
  <output class="lesson-notation" id="discoveryResult" aria-live="polite"></output>
  <div class="controls">${id==='fractions'?'':discoveryTools[id].map((label,i)=>`<button class="soft" data-discover onclick="discoverMove(${i})">${label}</button>`).join('')}
  <button class="outline" onclick="paintDiscovery(true)">إعادة التجربة</button></div></div>`;
}

const responseLabels=['اكتب إجابتك','لوّن الحصّة المطلوبة','مهمّة أخرى'];
function responseMode(id,domain,q){
  if(id==='fractions'&&domain===3){
    const total=Number(q.answer)*2;
    q.segments=total;
    q.marks=[];
    return 'shade';
  }
  if(id==='fractions'&&domain===2)return 'picture';
  if(id==='shapes'&&domain===2||id==='solids'&&[0,4].includes(domain))return 'picture';
  if(/^\d+$/.test(q.answer)&&(id==='writing'||domain===2||domain===3||id==='shapes'||id==='solids'))return 'digits';
  return 'choice';
}
function checkPicture(label){
  if(label.includes('/'))return fractionStrip(1,Number(label.split('/')[1]));
  if(label==='متساويان')return label;
  const shape={'مربع':'square','مثلث':'triangle','مستطيل غير مربّع':'rectangle','دائرة':'circle'}[label];
  if(shape)return img(shape,'choice-art','');
  const kind=Object.keys(solidFacts).find(k=>solidFacts[k][0]===label);
  return solidLab({kind,x:-18,y:28,z:0,open:false}).split('<small>')[0]
    .replace(/ id="[^"]+"| aria-label="[^"]+"/g,'')+'<span>'+label+'</span>';
}
function responseMarkup(q){
  if(q.mode==='digits')return `<div class="keypad"><output id="digitDisplay" dir="ltr">${ar(q.entry||'—')}</output>
    <div class="keys">${[1,2,3,4,5,6,7,8,9,'clear',0,'back'].map(x=>`<button type="button" onclick="editResponse('${x}')">${x==='back'?'حذف':x==='clear'?'مسح':ar(x)}</button>`).join('')}</div></div>`;
  if(q.mode==='shade')return `<div class="controls">${Array.from({length:q.segments},(_,i)=>`<button aria-label="قطعة ${ar(i+1)}" aria-pressed="${q.marks.includes(i)}" class="lab-part" onclick="editResponse(${i})">${lessonPicture(q.marks.includes(i)?'choc1':'choc0',1)}</button>`).join('')}</div>`;
  return `<div class="controls">${q.options.map((o,i)=>`<button data-check="${i}" aria-pressed="${q.selected===i}" class="${q.selected===i?'primary':'outline'}" onclick="selectCheck(${i})" ${q.mode==='picture'?`aria-label="${foundationText(o)}"`:''}>${q.mode==='picture'?checkPicture(o):`<bdi dir="${/^[\d +×÷−/=]+$/.test(o)?'ltr':'rtl'}">${foundationText(o)}</bdi>`}</button>`).join('')}</div>`;
}
function responseValue(q){
  if(q.mode==='digits')return q.entry?String(Number(q.entry)):null;
  if(q.mode==='shade')return !q.marks.length?null:q.domain===0?q.marks.length+'/'+q.segments:String(q.marks.length);
  return q.options[q.selected]??null;
}
function activeResponse(){
  const d=lessonFlow,m=foundationState(d.id);
  return d.stage===2?d.tryQ:m.drill||m.round?.question;
}
function editResponse(x){
  const q=activeResponse();
  if(!q||q.locked)return;
  if(q.mode==='digits'){
    const entry=q.entry||'';
    q.entry=x==='clear'?'':x==='back'?entry.slice(0,-1):/^\d$/.test(x)?(entry+x).slice(0,3):entry;
    $('digitDisplay').textContent=ar(q.entry||'—');
  }else if(q.mode==='shade'&&Number.isInteger(x)&&x>=0&&x<q.segments){
    q.marks=q.marks.includes(x)?q.marks.filter(i=>i!==x):[...q.marks,x];
    $('responseArea').innerHTML=responseMarkup(q);
  }
  $('submitCheck').disabled=responseValue(q)==null;
  if(lessonFlow.stage===2)saveGuided();else storeStudent(state);
}
function responseInstruction(q){
  return q.mode==='shade'?responseLabels[1]:q.mode==='digits'?responseLabels[0]:'';
}
function responsePanel(q){
  return `<h3>${foundationText(q.prompt)}</h3>${q.angle?angleModel(q.angle):''}
    <p>${responseInstruction(q)}</p><div id="responseArea">${responseMarkup(q)}</div>`;
}

function factPair(level){
  const cap=[0,4,6,9][level];
  const pair=[rnd(2,cap),rnd(level===3?7:2,cap)];
  return level===3&&rnd(0,1)?pair.reverse():pair;
}
function beginGuidedTask(){
  const d=lessonFlow,m=foundationState(d.id);
  const previous=d.tryQ;
  const retry=previous&&(previous.errors||previous.helped);
  const start=Math.min(2,state.skills[d.id].level);
  const level=previous?Math.max(1,Math.min(3,previous.level+(retry?-1:1))):start;
  const domain=retry?previous.domain:(m.tryTurn||0)%5;
  if(!retry)m.tryTurn=domain+1;
  d.tryQ=newCheck(d.id,domain,true,level);
  if(!d.tryQ){delete d.tryQ;return false}
  d.tryStep=(d.tryStep||0)+1;
  showLessonStage();
  return true;
}
function paintGuidedTask(){
  const d=lessonFlow,q=d.tryQ;
  const panel=document.querySelector('.lesson-stage-work');
  panel.innerHTML=`<p>${ar(d.tryStep)} من ٢</p>${responsePanel(q)}
    <p id="tryNote" role="status"></p>
    <div class="controls">
    <button class="primary" id="submitCheck" onclick="submitTry()" ${responseValue(q)==null?'disabled':''}>تحقّق من إجابتي</button>
    <button class="outline" onclick="listenTask()">🔊 استمع</button>
    <button class="soft" onclick="guideTry()">أحتاج تلميحًا</button>
    <button class="outline" onclick="clearTry()">إعادة التجربة</button>
    <button class="soft" onclick="foundationLab()">جرّب في المختبر</button></div>`;
  $('lessonForward').textContent=d.tryStep===1?responseLabels[2]:lessonPhases[3];
  $('lessonForward').disabled=!q.locked;
  if(q.locked)finishTryView();
  else if(q.helped)$('tryNote').textContent=q.hint;
  saveGuided();
  if(!q.locked)listenTask();
}
function listenTask(){
  const q=activeResponse();
  readFoundation([q.speech||q.prompt,responseInstruction(q)],'ui_experiment');
}
function clearTry(){
  const q=lessonFlow.tryQ;
  if(q.locked)return;
  delete q.selected;q.marks=[];q.entry='';
  paintGuidedTask();
}
function guideTry(){
  const q=lessonFlow.tryQ;
  if(q.locked)return;
  q.helped=true;
  $('tryNote').textContent=q.hint;saveGuided();readFoundation(q.hint,'ui_hint');
}
function finishTryView(){
  document.querySelectorAll('.lesson-stage-work button').forEach(b=>b.disabled=true);
  $('tryNote').textContent='أحسنت ✓';
  $('lessonForward').disabled=false;
}
function submitTry(){
  const q=lessonFlow.tryQ;
  if(q.locked||responseValue(q)==null)return;
  if(responseValue(q)===q.answer){
    q.locked=true;finishTryView();saveGuided();
    experienceAudio.feedback(q.errors?'retrySuccess':'correct');
  }else{
    q.errors=(q.errors||0)+1;
    q.helped=true;
    $('tryNote').textContent=q.hint;saveGuided();
    readFoundation(q.hint,experienceAudio.fromPool('retry'));
  }
}
