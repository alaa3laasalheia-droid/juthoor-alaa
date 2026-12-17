'use strict';

function formalAssessment(){
  return screen==='question'&&(mode==='diagnosis'||mode==='post');
}

const experienceAudio=new AudioManager(JuthoorAudioManifest,{
  assessing:formalAssessment,
  onSave(preferences){
    state.audioPreferences=preferences;
    save();
  }
});
const audioLabels={voice:'السرد والشخصيات',pronunciation:'نطق الأعداد والرموز',effects:'المؤثرات',music:'موسيقى الخلفية'};
let audioWorker=null;

function audioIntroduction(){
  if(screen==='lesson'&&lessonFlow?.stage===0){
    const name=JuthoorAudioManifest.lessons[lessonFlow.id];
    return name?'lesson_'+name:null;
  }
  if(screen==='lab')return JuthoorAudioManifest.labIntroductions[labId]||null;
  if(screen==='gameMission'){
    const game=games[gameRun.index];
    return JuthoorAudioManifest.gameIntroductions[game.mission||game.skill]||null;
  }
  if(screen==='assessmentIntro'&&assessmentIntroKind==='pre')return JuthoorAudioManifest.pages.diagnostic;
  return JuthoorAudioManifest.pages[screen]||null;
}

function safeAssessmentPrompt(){
  if(!formalAssessment()||!current||current.id==='writing')return '';
  const q=current;
  if(['count','identify','fraction','add','subtract','multiply','divide'].includes(q.kind)&&!/[0-9٠-٩۰-۹]/.test(q.prompt))return q.prompt;
  return '';
}

function audioToolbar(intro){
  const safeQuestion=safeAssessmentPrompt();
  const rows=AudioManager.channels.map(channel=>{
    const pref=experienceAudio.preferences[channel];
    return `<div class="audio-channel">
      <label for="audio-${channel}">${audioLabels[channel]}</label>
      <input type="range" id="audio-${channel}" data-audio-volume="${channel}" min="0" max="100" value="${Math.round(pref.volume*100)}">
      <label class="audio-mute"><input type="checkbox" data-audio-mute="${channel}" ${pref.muted?'checked':''}> كتم ${audioLabels[channel]}</label></div>`;
  }).join('');
  return `<aside class="audio-toolbar" id="audioToolbar" aria-label="الصوت">
    ${intro||safeQuestion?`<button type="button" class="outline audio-replay" data-audio-replay
      aria-label="${intro?'أعد تشغيل المقدّمة':'شغّل نص السؤال'}"><span aria-hidden="true">🔊</span> ${intro?'المقدّمة':'نص السؤال'}</button>`:''}
    <details class="audio-preferences"><summary>إعدادات الصوت</summary>
      <div class="audio-settings-panel">${rows}
        <button type="button" class="outline" data-audio-download ${audioWorker?'':'hidden'}>حفظ التسجيلات للاستخدام دون اتصال</button>
      </div>
    </details>
    <small role="status" data-audio-status></small>
  </aside>`;
}

function bindAudioToolbar(intro){
  const toolbar=$('audioToolbar');
  toolbar.querySelector('[data-audio-replay]')?.addEventListener('click',()=>{
    if(intro)experienceAudio.welcome(intro);
    else{
      const text=safeAssessmentPrompt();
      if(text)experienceAudio.narrate(text,{priority:5,assessmentSafe:true,onMissing:()=>experienceAudio.notice('القراءة الصوتية العربية غير متاحة هنا.')});
    }
  });
  toolbar.addEventListener('input',event=>{
    const control=event.target;
    if(control.dataset.audioVolume)experienceAudio.update(control.dataset.audioVolume,'volume',Number(control.value)/100);
    if(control.dataset.audioMute)experienceAudio.update(control.dataset.audioMute,'muted',control.checked);
  });
  toolbar.querySelector('[data-audio-download]').onclick=()=>downloadOfflineAudio(toolbar);
}

function readVisibleExpressions(root){
  if(formalAssessment())return;
  const regions=root.querySelectorAll('.math,.equation-display,.lesson-notation,.audio-expression');
  for(const region of regions){
    if(region.dataset.audioAnnotated)continue;
    region.dataset.audioAnnotated='true';
    const visible=normalizeDigits(region.textContent).trim().replace(/-/g,'−');
    const tokens=visible.match(/\d+|[+−×÷=<>]/g)||[];
    const sequence=tokens.length>=3&&/^[\d\s+−×÷=<>؟?□]+$/.test(visible);
    const walker=document.createTreeWalker(region,NodeFilter.SHOW_TEXT);
    const nodes=[];
    while(walker.nextNode()){
      const node=walker.currentNode;
      if(!node.parentElement.closest('button')&&/[٠-٩۰-۹0-9+−×÷=<>]/u.test(node.data))nodes.push(node);
    }
    for(const node of nodes){
      const parts=node.data.split(/([٠-٩۰-۹0-9]+|[+−×÷=<>])/u);
      const fragment=document.createDocumentFragment();
      for(const [i,part] of parts.entries()){
        if(i%2===0){fragment.append(part);continue}
        const number=normalizeDigits(part);
        const symbol=JuthoorAudioManifest.symbols[part];
        const button=document.createElement('button');
        button.type='button';
        button.className='audio-token';
        button.textContent=part;
        button.setAttribute('aria-label','انطق '+(symbol?.[1]||part));
        button.onclick=()=>symbol?experienceAudio.expression([part]):experienceAudio.number(Number(number));
        fragment.append(button);
      }
      node.replaceWith(fragment);
    }
    if(sequence){
      const replay=document.createElement('button');
      replay.type='button';
      replay.className='audio-equation-play';
      replay.textContent='🔊 اقرأ العملية';
      replay.onclick=()=>experienceAudio.expression(tokens.map(token=>/^\d+$/.test(token)?Number(token):token));
      region.append(replay);
    }
  }
}

function playTreeGrowth(){
  const tree=document.querySelector('.tree-box');
  if(!tree)return;
  const fruits=tree.querySelectorAll('[data-audio-growth="fruit"]');
  const leaves=tree.querySelectorAll('[data-audio-growth="leaf"]');
  if(!fruits.length&&!leaves.length)return;
  const start=()=>{
    if(screen!=='map'||!tree.isConnected)return;
    [...leaves,...fruits].forEach(item=>item.classList.add('tree-audio-arrived'));
    if(fruits.length)experienceAudio.feedback('fruit');
    else experienceAudio.effect('grow');
    state.pendingAudioGrowth={};
    save();
  };
  Promise.resolve(experienceAudio.voiceTask).then(start);
}

function missionAudio(d,move,before){
  switch(move){
    case'pick':
      if(d.count[before.index]!==before.value){
        experienceAudio.effect('pick');
        experienceAudio.effect('fruitDrop');
        if(d.count[before.index]===d.target[before.index]){
          if(experienceAudio.playback?.channel==='pronunciation')experienceAudio.stopVoice();
          break;
        }
        experienceAudio.number(d.count[before.index],()=>{
          if(gameRun?.mission===d&&!d.done)d.usedSupport=true;
        });
      }
      break;
    case'book':experienceAudio.effect('book');break;
    case'serve':experienceAudio.effect('share');break;
    case'cut':case'slice':experienceAudio.effect('cut');break;
    case'fit':case'part':case'seat':experienceAudio.effect('build');break;
    case'fold':experienceAudio.effect('fold');break;
    case'coin':experienceAudio.effect('coin');experienceAudio.number(before.index);break;
    case'scan':
      if(d.scanned[before.index]!==before.value){
        experienceAudio.effect('scan');
        experienceAudio.number(d.prices[before.index]);
      }
      break;
    default:experienceAudio.effect('move');
  }
}

function installAudioWorker(){
  if(!('serviceWorker'in navigator)||!/^https?:$/.test(location.protocol))return;
  navigator.serviceWorker.register('./audio-worker.js').then(()=>navigator.serviceWorker.ready).then(registration=>{
    audioWorker=registration.active;
    const button=document.querySelector('[data-audio-download]');
    if(button)button.hidden=!audioWorker;
  }).catch(()=>{});
}

function downloadOfflineAudio(toolbar){
  if(!audioWorker||typeof MessageChannel!=='function')return;
  const button=toolbar.querySelector('[data-audio-download]');
  button.disabled=true;
  const port=new MessageChannel();
  const timer=setTimeout(()=>finish('لم يكتمل تنزيل التسجيلات. يمكنك إعادة المحاولة.'),180000);
  function finish(message){
    clearTimeout(timer);
    port.port1.close();
    button.disabled=false;
    experienceAudio.notice(message);
  }
  port.port1.onmessage=({data})=>{
    if(data.done)finish(data.saved===data.total?'أصبحت التسجيلات متاحة دون اتصال.':
      `حُفظ ${ar(data.saved)} من ${ar(data.total)} تسجيلًا. أعد المحاولة لتنزيل البقيّة.`);
    else experienceAudio.notice(`حفظ التسجيلات · ${ar(data.saved)} من ${ar(data.total)}`);
  };
  experienceAudio.notice('جارٍ حفظ التسجيلات…');
  audioWorker.postMessage({type:'cache-juthoor-audio',files:Object.keys(JuthoorAudioManifest.files).map(id=>experienceAudio.asset(id))},[port.port2]);
}
