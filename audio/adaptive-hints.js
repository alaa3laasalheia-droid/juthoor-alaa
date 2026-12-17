'use strict';

// Rules are deliberately opt-in by task format. An unrecognized task uses the text ladder.
function chooseRecordedHint({skill,task,level,difficulty,attempts,error,used=[]}){
  const ceiling=level===1&&attempts>=2&&(error||difficulty>=3)?2:level;
  const candidates=Object.entries(JuthoorAudioManifest.adaptiveHints).filter(([id,clip])=>
    clip.skill===skill&&clip.tasks.includes(task)&&clip.level<=ceiling&&!used.includes(id));
  const rank=clip=>(clip.errors?.includes(error)?8:0)+clip.level*2+
    (clip.procedural&&(attempts>=2||difficulty>=3)?1:0);
  candidates.sort((a,b)=>rank(b[1])-rank(a[1]));
  const best=candidates[0];
  return best?{id:best[0],...best[1]}:null;
}

const adaptiveHintSessions=new WeakMap();
function hintSession(subject){
  if(!adaptiveHintSessions.has(subject))adaptiveHintSessions.set(subject,{
    id:makeRecordId(),used:[],attempts:0,error:null
  });
  return adaptiveHintSessions.get(subject);
}

function adaptiveHintTask(q){
  // Numeric computation of a repeated sum is different from choosing its symbolic form.
  if(q.id==='multiply'&&q.format!=='keypad')return 'excluded';
  if(q.id==='divide'&&(q.openShelves||q.eq))return 'excluded';
  if(q.id==='writing'&&!(q.answer>=10&&q.answer<=99))return 'excluded';
  if(q.id==='solids'&&q.v===3)return 'solid-face-count';
  return q.sceneType||'excluded';
}

function logAdaptiveEvent(context,kind,details={}){
  if(!context||formalAssessment())return;
  const session=hintSession(context.subject);
  state.adaptiveAudioLog??=[];
  state.adaptiveAudioLog.push({question:session.id,skill:context.skill,format:context.format,
    date:new Date().toISOString(),kind,attempts:session.attempts,error:session.error||'',
    ...details});
}

function trackAdaptiveResponse(context,correct,response,finding,helped,retried){
  if(!context||formalAssessment())return;
  const session=hintSession(context.subject);
  session.attempts++;
  if(!correct)session.error=finding?.code||null;
  const completion=!correct?'incorrect':session.disclosed?'disclosed':
    helped?'assisted':retried?'retried':'independent';
  logAdaptiveEvent(context,'response',{response,completion});
}

function revealAdaptiveHint(context,level,text,allowClip=true){
  if(!context||formalAssessment())return;
  const session=hintSession(context.subject);
  const clip=allowClip&&chooseRecordedHint({skill:context.skill,task:context.task,level,
    difficulty:state.skills[context.skill]?.level,attempts:session.attempts,error:session.error,used:session.used});
  if(clip)session.used.push(clip.id);
  logAdaptiveEvent(context,'hint',{hint:clip?.id||'text',level,instructionLevel:clip?.level||level});
  const detail=$('hintStep');
  const paragraph=document.createElement('p');
  paragraph.textContent=clip?.text||text;
  detail.append(paragraph);
  document.querySelector('.adaptive-hint-area')?.classList.remove('adaptive-hint-area');
  if(!clip){
    experienceAudio.stopVoice();
    return;
  }
  const replay=document.createElement('button');
  replay.className='outline';
  replay.type='button';
  replay.textContent='🔊 أعد التلميح';
  replay.onclick=()=>{
    if(hintContext()?.subject===context.subject&&!formalAssessment())experienceAudio.say([{id:clip.id}],{priority:5});
  };
  detail.append(replay);
  const area=document.querySelector(context.region==='practiceSupport'?'#scene':'#missionBoard');
  area?.classList.add('adaptive-hint-area');
  experienceAudio.say([{id:clip.id}],{priority:5});
}
