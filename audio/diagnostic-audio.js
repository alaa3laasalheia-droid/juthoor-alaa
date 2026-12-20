'use strict';
// Use the recorded clips for the diagnostic without granting practice or mastery evidence.
function diagPlay(items,options={}){
  const fallback={diag_question:'السؤال',diag_check:'تحقّق من إجابتك',diag_sphere:'كرة'};
  return experienceAudio.say(items.map(x=>typeof x==='string'?{id:x,text:fallback[x]}:x),{priority:5,assessmentSafe:true,unique:false,onMissing:diagnosticAudioMissing,onBlocked:diagnosticAudioMissing,...options});
}
const diagNum=n=>experienceAudio.numberEntry(n);
function diagBindLabels(){
  document.querySelectorAll('[data-diag-audio]').forEach(el=>{
    const play=()=>diagPlay(el.dataset.diagAudio.split(' '));
    if(el.matches('button')||screen==='diagnosticResults'){
      // Require real mouse movement: layout changes alone must not speak a button.
      let spoken=false;
      el.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!el.disabled&&!spoken){spoken=true;if(el.matches('button'))buttonHoverDelay(el,play);else play()}});
      el.addEventListener('pointerleave',()=>{spoken=false;});
    }else el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!el.disabled)play()});
    el.addEventListener('focus',()=>{if(el.matches(':focus-visible')&&!el.disabled)play()});
    if(!el.matches('button'))el.addEventListener('click',play);
  });
}
function diagProgress(){
  const index=state.diagnosticPending?.answers.length||0;
  return index>=skills.length?['diag_followup','diag_question',diagNum(index-skills.length+1),'diag_out_of',diagNum(state.diagnosticPending.questions.length-skills.length)]:['diag_question',diagNum(index+1),'diag_out_of',diagNum(skills.length)];
}
function diagPrompt(q){
  if(q.kind==='count')return ['diag_count_question'];
  if(q.kind==='write')return ['diag_write_question',diagNum(q.n)];
  if(q.kind==='assessText'){
    if(q.id==='numbers')return ['diag_next_number',diagNum(q.n),'diag_choose'];
    if(q.id==='writing')return ['diag_place_value',diagNum(q.answer%10),'diag_choose'];
  }
  if(q.eq){
    const entries=['diag_operation_question'];
    for(const t of normalizeDigits(q.eq).match(/\d+|[+−×÷=]/g)||[]){
      if(/^\d+$/.test(t))entries.push(diagNum(Number(t)));
      else if(JuthoorAudioManifest.symbols[t]){const [id,text]=JuthoorAudioManifest.symbols[t];entries.push({id,text});}
    }
    return [...entries,'diag_select_result'];
  }
  if(q.kind==='fraction')return ['diag_fraction_question','diag_select_fraction'];
  if(q.kind==='identify')return [q.id==='shapes'?'diag_shape_question':'diag_solid_question','diag_select_name'];
  return [{text:q.prompt},'diag_choose'];
}
readDiagnosticPrompt=function(withProgress=false){
  if(mode!=='diagnosis'||!current?.diagnosticId||screen!=='question'||finished)return;
  // Progress is only spoken on request, never on automatic question entry.
  diagPlay(diagPrompt(current));
};
function diagChoiceEntries(value){
  if(typeof value==='number')return [diagNum(value)];
  if(names[value])return ['diag_'+value];
  if(/^\d+\/\d+$/.test(value)){const [a,b]=value.split('/').map(Number);return [diagNum(a),'diag_fraction_over',diagNum(b)];}
  return [{text:String(value)}];
}
function diagPrepare(items){
  if(!experienceAudio.volume('voice')&&!experienceAudio.volume('pronunciation'))return;
  experienceAudio.prepareClips(items.map(x=>typeof x==='string'?x:x?.id).filter(Boolean));
}
function diagPrepareQuestion(q){
  const choices=q.options.flatMap(diagChoiceEntries);
  // Warm the exact choices and tap sounds before the child interacts.
  diagPrepare([...diagPrompt(q),...choices,...(q.kind==='count'?Array.from({length:q.n},(_,i)=>diagNum(i+1)):[]),'diag_check','diag_listen','diag_continue','diag_correct','diag_incorrect',...JuthoorAudioManifest.correct,...JuthoorAudioManifest.retry]);
}
function diagWarmUpcoming(){
  const run=state.diagnosticPending;
  if(run?.questions?.length){for(const q of run.questions.slice(run.answers.length,run.answers.length+2))diagPrepareQuestion(q);}
  else diagPrepare([...Array.from({length:21},(_,i)=>diagNum(i)),...JuthoorAudioManifest.correct,...JuthoorAudioManifest.retry,'diag_count_question','diag_check','diag_listen','diag_continue','diag_correct','diag_incorrect']);
}
readDiagnosticChoice=function(i){
  if(mode!=='diagnosis'||!current?.diagnosticId||screen!=='question'||finished)return;
  const value=current.options[i];
  if(value===undefined)return;
  const entries=diagChoiceEntries(value);
  diagPrepare(entries);
  diagPlay(entries,{channel:'pronunciation',unique:true});
};
const makeDiagnosticQuestionOriginal=makeDiagnosticQuestion;
makeDiagnosticQuestion=function(...args){
  const q=makeDiagnosticQuestionOriginal(...args);
  // Number 34 is only a distractor; use an available alternative for new runs until recorded.
  if(q&&q.answer!==34&&q.options.includes(34)){
    const substitute=[33,32,31,30,29,28].find(n=>!q.options.includes(n)&&n!==q.answer);
    if(substitute!==undefined)q.options=q.options.map(v=>v===34?substitute:v);
  }
  return q;
};
diagnosticIntro=function(){
  screen='diagnosticIntro';
  const done=state.diagnosticPending?.answers?.length||0;
  render('<section class="panel center"><h2 data-diag-audio="diag_welcome">🌱 اكتشف نقطة بدايتك</h2><p data-diag-audio="diag_welcome">هيّا نكتشف معًا ما تعرفه في الرياضيات، لنختار لك المغامرات المناسبة!</p>'+
    (done?'<p class="muted" data-diag-audio="diag_resume">حفظنا إجاباتك. يمكنك المتابعة من حيث توقفت.</p>':'')+
    '<div class="controls"><button class="primary" data-diag-audio="'+(done?'diag_continue':'diag_start')+'" onclick="launchDiagnostic()">'+(done?'تابع رحلتي':'هيّا نبدأ')+' ←</button><button class="outline" data-diag-audio="diag_pause" onclick="goMap()">أكمل لاحقًا</button></div></section>',false);
  diagBindLabels();
  diagPlay([done?'diag_resume':'diag_welcome']);
  diagWarmUpcoming();
};
const advanceDiagnosticOriginal=advanceDiagnostic;
advanceDiagnostic=function(){
  advanceDiagnosticOriginal();
  if(screen!=='question'||mode!=='diagnosis'||!current?.diagnosticId)return;
  $('audioToolbar')?.querySelector('[data-audio-replay]')?.remove();
  const tag=(el,id)=>{if(el)el.dataset.diagAudio=id;};
  tag(document.querySelector('.qtop button'),'diag_pause');
  tag(document.querySelector('.question button[data-audio-replay]'),'diag_listen');
  tag($('diag-submit'),'diag_check');tag($('diag-next'),'diag_continue');
  const progress=document.querySelector('.qtop .pill');
  progress?.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!finished)diagPlay(diagProgress());});
  progress?.addEventListener('click',()=>{if(!finished)diagPlay(diagProgress());});
  $('diag-prompt')?.addEventListener('click',()=>readDiagnosticPrompt());
  document.querySelector('.question .sub')?.addEventListener('click',()=>readDiagnosticPrompt());
  diagBindLabels();
  diagPrepareQuestion(current);
  readDiagnosticPrompt();
  // Prepare the next question after the current prompt has started.
  const activeId=current.diagnosticId;
  if(typeof requestIdleCallback==='function')requestIdleCallback(()=>{if(current?.diagnosticId===activeId&&!finished)diagWarmUpcoming();},{timeout:2000});
  else setTimeout(()=>{if(current?.diagnosticId===activeId&&!finished)diagWarmUpcoming();},300);
};
const submitDiagnosticOriginal=submitDiagnosticChoice;
submitDiagnosticChoice=function(){
  const before=state.diagnosticPending?.answers.length;
  submitDiagnosticOriginal();
  const run=state.diagnosticPending;
  if(run&&run.answers.length===before+1&&finished){
    const answer=run.answers.at(-1);
    experienceAudio.stopVoice();
    // Reuse the same varied feedback bank as practice; keep the diagnostic answer fixed.
    const feedback=experienceAudio.fromPool(answer.correct?'correct':'retry');
    const entries=answer.correct?[feedback||'diag_correct']:[feedback,'diag_incorrect'].filter(Boolean);
    diagPlay(entries,{priority:7});
  }
};
diagnosticResults=function(){
  if(!diagnosticReady()){startDiag();return;}
  screen='diagnosticResults';mode='practice';current=null;
  const groups=[['foundation','🌱 مهارات سنكتشفها معًا'],['application','🌿 مهارات سنتدرّب عليها'],['challenge','⭐ مهارات سننتقل فيها إلى تحدّيات الإتقان']];
  const overview=['diag_complete','diag_learning_plan','diag_tree_growth'];
  const sections=groups.map(([route,title])=>{
    const entries=skills.filter(([id])=>diagnosticRoute(id)===route);
    if(!entries.length)return '';
    overview.push('diag_'+route,...entries.map(([id])=>'diag_skill_'+id));
    return '<section class="panel report-section diag-plan-section"><h2 data-diag-audio="diag_'+route+'">'+title+'</h2><div class="report achievement-skill-grid">'+entries.map(([id,label,,art])=>{
      const mastered=state.skills[id].mastered;
      return '<article class="report-card"><div class="achievement-skill-title">'+(A[art]?img(art,'achievement-icon',''):'<span class="achievement-icon" aria-hidden="true">'+art+'</span>')+
        '<h3 data-diag-audio="diag_skill_'+id+'">'+label+'</h3></div><p data-diag-audio="'+(mastered?'diag_mastered':'diag_'+route)+'">'+(mastered?'أُتقنت ✓':route==='foundation'?'نكتشف المهارة معًا':route==='application'?'نتدرّب على المهارة':'ننتقل إلى تحديات الإتقان')+'</p>'+
        '<button class="soft" data-diag-audio="'+(mastered?'diag_review_skill':'diag_start_activity')+'" onclick="startSkill(\''+id+'\')">'+(mastered?'راجع المهارة':'ابدأ النشاط')+' ←</button>'+
        (route!=='foundation'&&!mastered?'<button class="outline" data-diag-audio="diag_review" onclick="startSkill(\''+id+'\',true)">راجع الشرح</button>':'')+'</article>';
    }).join('')+'</div></section>';
  }).join('');
  render('<section class="panel center"><h2>أحسنت! أصبحت رحلتك جاهزة 🌱</h2><p>اخترنا لك أنشطة تناسب مستواك، لتتعلّم خطوة بخطوة.</p><p>كلّما أتقنت مهارة، نمت شجرة معرفتك.</p>'+
    '<div class="controls"><button class="primary" data-diag-audio="diag_begin_journey" onclick="goMap()">ابدأ رحلتي ←</button><button class="outline" data-diag-audio="diag_first_activity" onclick="continueDiagnosticJourney()">ابدأ نشاطي الأول</button></div></section>'+sections);
  diagBindLabels();
  bindJuthoorRaisedCards('.diag-plan-section .report-card');
  // The learning-plan introduction owns the voice channel until the whole overview ends.
  // Lower-priority hover/touch labels cannot interrupt it, and are not queued.
  diagPlay(overview,{priority:8});
};

function bindJuthoorRaisedCards(selector){
  if(!document.getElementById('juthoor-raised-card-effect')){
    const style=document.createElement('style');
    style.id='juthoor-raised-card-effect';
    style.textContent=":is(.diag-plan-section .report-card,.games-list .game-card,.labs-list .lab-card){\n  position:relative;transition:transform .2s ease,box-shadow .2s ease,border-color .2s ease,background-color .2s ease;\n  box-shadow:0 3px 0 #d4dfcc,0 5px 11px #31503b14;\n}\n@media(hover:hover) and (pointer:fine){\n  :is(.diag-plan-section .report-card,.games-list .game-card,.labs-list .lab-card):hover{\n    transform:translateY(-5px) scale(1.025);z-index:2;background:#fffdf3;border-color:#b5bd78;\n    box-shadow:0 5px 0 #b4c5a0,0 12px 24px #31503b2c,0 0 0 3px #e9ce792d,0 0 22px #e7c85b35;\n  }\n}\n:is(.diag-plan-section .report-card,.games-list .game-card,.labs-list .lab-card):is(.is-touched,:active,:focus-within){\n  transform:translateY(-4px) scale(1.02);z-index:2;background:#fffdf3;border-color:#b5bd78;\n  box-shadow:0 5px 0 #b4c5a0,0 12px 24px #31503b2c,0 0 0 3px #e9ce792d,0 0 22px #e7c85b35;\n}\n@media(prefers-reduced-motion:reduce){:is(.diag-plan-section .report-card,.games-list .game-card,.labs-list .lab-card){transition:none}:is(.diag-plan-section .report-card,.games-list .game-card,.labs-list .lab-card):is(:hover,.is-touched,:active,:focus-within){transform:none}}\n";
    document.head.append(style);
  }
  document.querySelectorAll(selector).forEach(card=>{
    if(card.dataset.raisedCardBound)return;
    card.dataset.raisedCardBound='true';
    let clearTouch;
    card.addEventListener('pointerdown',event=>{
      if(event.pointerType!=='touch')return;
      document.querySelectorAll(selector+'.is-touched').forEach(other=>other.classList.remove('is-touched'));
      card.classList.add('is-touched');
      clearTimeout(clearTouch);
      clearTouch=setTimeout(()=>card.classList.remove('is-touched'),850);
    },{passive:true});
    card.addEventListener('pointercancel',()=>card.classList.remove('is-touched'),{passive:true});
  });
}
const gamesPageRaisedOriginal=gamesPage;
gamesPage=function(...args){
  gamesPageRaisedOriginal(...args);
  bindJuthoorRaisedCards('.games-list .game-card');
};
const labsPageRaisedOriginal=labsPage;
labsPage=function(...args){
  labsPageRaisedOriginal(...args);
  bindJuthoorRaisedCards('.labs-list .lab-card');
};
