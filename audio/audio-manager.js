'use strict';

class AudioManager {
  static channels = ['voice','pronunciation','effects','music'];
  static defaults = {voice:.9, pronunciation:.9, effects:.52, music:.35};

  constructor(manifest,{assessing,onSave}){
    this.manifest=manifest;
    this.assessing=assessing;
    this.onSave=onSave;
    this.seen=new Set();
    this.automatic=new Set();
    this.pools={};
    this.lastPool={};
    this.lastSound={};
    this.playback=null;
    this.music=null;
    this.sceneKey=null;
    this.pageKey=null;
    this.pending=null;
    this.unlocked=false;
    this.effects=new Set();
    this.preparedMedia=new Map();
    this.activityMedia=new Audio();
    document.addEventListener('pointerdown',event=>{
      if(!event.isTrusted)return;
      if(event.pointerType!=='touch')this.unlock(false);
      else if(event.target.closest('button:not(:disabled),summary'))this.effect('click',true);
    },true);
    document.addEventListener('pointerup',event=>{
      if(event.isTrusted&&event.pointerType==='touch')this.unlock(false);
    },true);
    this.setProfile(null,{sound:true});
    document.addEventListener('click',event=>{
      if(!event.isTrusted)return;
      this.unlock(!event.target.closest('[data-audio-replay],[data-audio-dictate]'));
      if(event.pointerType!=='touch'&&event.target.closest('button:not(:disabled),summary'))this.effect('click',true);
    },true);
    window.addEventListener('pagehide',()=>this.stopAll());
  }

  setProfile(id,state){
    if(id===this.profileId&&this.preferences)return;
    this.stopAll();
    this.profileId=id;
    const stored=state.audioPreferences||{};
    this.preferences=Object.fromEntries(AudioManager.channels.map(channel=>{
      const value=stored[channel]||{};
      return [channel,{volume:Number.isFinite(value.volume)?Math.max(0,Math.min(1,value.volume)):AudioManager.defaults[channel],
        muted:value.muted??(state.sound===false)}];
    }));
    this.seen.clear();
    this.sessionKey='juthoor-audio-seen:'+(id||'registration');
    try{for(const item of JSON.parse(sessionStorage.getItem(this.sessionKey)||'[]'))this.seen.add(item)}catch{}
    this.automatic.clear();
    this.sceneKey=null;
    this.pageKey=null;
    this.pending=null;
  }

  update(channel,property,value){
    if(!AudioManager.channels.includes(channel)||!['muted','volume'].includes(property))return;
    this.preferences[channel][property]=property==='muted'?Boolean(value):Math.min(1,Math.max(0,Number(value)||0));
    if(this.playback?.channel===channel){
      if(!this.volume(channel))this.stopVoice();
      else if(this.playback.media)this.playback.media.volume=this.volume(channel);
    }
    if(channel==='effects')this.duck(Boolean(this.playback));
    if(channel==='music')this.updateMusic();
    this.onSave(this.preferences);
  }

  volume(channel){
    const settings=this.preferences[channel];
    return settings&&!settings.muted?settings.volume:0;
  }

  asset(id){
    if(!Object.hasOwn(this.manifest.files,id))return null;
    return new URL(this.manifest.files[id],this.manifest.base).href;
  }

  prepareClips(ids){
    for(const id of new Set(ids)){
      if(!id||this.preparedMedia.has(id))continue;
      const url=this.asset(id);
      if(!url)continue;
      const media=new Audio();
      media.preload='auto';
      this.preparedMedia.set(id,media);
      media.src=url;
      media.load();
    }
  }

  prepareActivity(scene){
    if(this.assessing()||!['lesson','question','lab','gameMission'].includes(scene))return;
    const prepare=id=>this.prepareClips([id]);
    if(this.volume('pronunciation')){
      for(let n=0;n<=20;n++)prepare('number_'+String(n).padStart(2,'0'));
    }
    if(this.volume('voice'))for(const id of ['correct_01','retry_01','hint_01'])prepare(id);
  }

  go(scene,id,controls){
    const changed=this.pageKey!==scene||this.sceneKey!==(id||null);
    if(!changed&&id&&(scene==='lab'||scene==='gameMission')){
      this.controls=controls;
      if(this.pending===id)this.notice('اضغط على زر السماعة لتشغيل الصوت.');
      return;
    }
    this.stopVoice();
    this.pending=null;
    this.pageKey=scene;
    this.sceneKey=id||null;
    this.controls=controls;
    if(changed)this.effect('nav',true);
    this.updateMusic();
    if(id&&!this.assessing()&&!this.seen.has(id)&&(!this.automatic.has(id)||(changed&&this.unlocked))&&this.volume('voice')){
      this.automatic.add(id);
      this.welcome(id,true);
    }
    this.prepareActivity(scene);
  }

  welcome(id=this.sceneKey,automatic=false){
    if(!id||!this.asset(id)||this.assessing())return;
    if(!this.volume('voice')){this.notice('فعّل قناة السرد في إعدادات الصوت لتشغيل المقدّمة.');return}
    this.say([{id}],{priority:automatic?1:5,unique:automatic,onStart:()=>{
      this.seen.add(id);
      try{sessionStorage.setItem(this.sessionKey,JSON.stringify([...this.seen]))}catch{}
      this.pending=null;
      this.notice('');
    },onBlocked:()=>{
      if(this.sceneKey!==id)return;
      this.pending=id;
      this.notice('اضغط على زر السماعة لتشغيل الصوت.');
    },onMissing:()=>this.notice('يتعذّر تشغيل هذا التسجيل الآن.')});
  }

  notice(message){
    const output=this.controls?.querySelector('[data-audio-status]');
    if(output)output.textContent=message;
  }

  unlock(allowPending=true){
    if(!this.unlocked){
      this.unlocked=true;
      if(this.volume('effects'))this.context();
      this.updateMusic();
    }
    if(allowPending&&this.pending===this.sceneKey&&this.pending&&this.volume('voice')&&!this.playback){
      this.welcome(this.pending);
    }
  }

  say(entries,options={}){
    const {channel='voice',priority=2,unique=true,assessmentSafe=false}=options;
    if(this.assessing()&&!assessmentSafe)return false;
    if(!this.volume(channel)||!entries.length)return false;
    const key=entries.map(entry=>entry.id||entry.text).join('|');
    if(!key)return false;
    if(this.playback&&(priority<this.playback.priority||(unique&&key===this.playback.key)))return false;
    this.stopVoice();
    const control={channel,priority,key,media:null,utterance:null,finish:null,timer:null};
    this.playback=control;
    this.duck(true);
    this.voiceTask=this.process(control,entries,options);
    return true;
  }

  async process(control,entries,options){
    try{
      for(const entry of entries){
        if(this.playback!==control)break;
        if(entry.parts){
          // Prepare both files before starting the compound number; do not play an incomplete suffix.
          this.prepareClips(entry.parts.map(part=>part.id));
          let complete=true;
          for(const part of entry.parts){
            if(this.playback!==control){complete=false;break}
            const url=this.asset(part.id);
            const result=url?await this.playRecording(control,url,options.onStart,part.id):'missing';
            if(this.playback!==control||result==='cancelled'){complete=false;break}
            if(result==='blocked'){options.onBlocked?.();complete=false;break}
            if(result==='missing'){options.onMissing?.();complete=false;break}
          }
          if(!complete)break;
          continue;
        }
        const url=entry.id&&this.asset(entry.id);
        let result=url?await this.playRecording(control,url,options.onStart,entry.id):'missing';
        if(this.playback!==control)break;
        if(result==='blocked'){options.onBlocked?.();break}
        if(result==='cancelled')break;
        // Recorded audio only: unrecorded phrases must never use the device's synthesized voice.
        if(result==='missing')options.onMissing?.();
      }
    }finally{
      if(this.playback===control){
        this.playback=null;
        this.duck(false);
      }
    }
  }

  playRecording(control,url,onStart,id){
    return new Promise(resolve=>{
      const prepared=this.preparedMedia.get(id);
      const media=prepared||this.activityMedia;
      control.media=media;
      let done=false;
      const finish=result=>{
        if(done)return;
        done=true;
        clearTimeout(control.timer);
        media.onended=media.onerror=null;
        media.pause();
        if(!prepared)media.removeAttribute('src');
        control.media=null;
        control.finish=null;
        resolve(result);
      };
      control.finish=finish;
      control.timer=setTimeout(()=>finish(control.channel==='pronunciation'?'cancelled':'missing'),control.channel==='pronunciation'?1600:12000);
      media.volume=this.volume(control.channel);
      media.onended=()=>finish('ended');
      media.onerror=()=>finish('missing');
      try{
        if(!prepared)media.src=url;
        else if(media.readyState)media.currentTime=0;
        Promise.resolve(media.play()).then(()=>{
          if(this.playback===control&&!done){
            clearTimeout(control.timer);
            control.timer=setTimeout(()=>finish('missing'),Math.min(120000,((media.duration||75)+3)*1000));
            onStart?.();
          }
        },error=>finish(error?.name==='NotAllowedError'?'blocked':'missing'));
      }catch{finish('missing')}
    });
  }

  playSpeech(control,text,onStart){
    return new Promise(resolve=>{
      const synth=window.speechSynthesis;
      if(!synth||typeof SpeechSynthesisUtterance!=='function'||this.playback!==control){resolve('missing');return}
      const arabic=synth.getVoices().filter(v=>v.lang.toLowerCase().startsWith('ar'));
      const voice=arabic.find(v=>v.localService)||arabic[0];
      // Without an Arabic voice, the visible text remains the accessible fallback.
      if(!voice){resolve('missing');return}
      const utterance=new SpeechSynthesisUtterance(text);
      control.utterance=utterance;
      utterance.lang=voice.lang;
      utterance.voice=voice;
      utterance.volume=this.volume(control.channel);
      utterance.rate=.95;
      let done=false;
      const finish=result=>{
        if(done)return;
        done=true;
        clearTimeout(control.timer);
        utterance.onstart=utterance.onend=utterance.onerror=null;
        control.utterance=null;
        control.finish=null;
        resolve(result);
      };
      control.finish=finish;
      control.timer=setTimeout(()=>{finish('missing');synth.cancel()},Math.min(60000,Math.max(5000,text.length*120)));
      utterance.onstart=()=>{if(this.playback===control)onStart?.()};
      utterance.onend=()=>finish('ended');
      utterance.onerror=()=>finish('missing');
      try{synth.speak(utterance)}catch{finish('missing')}
    });
  }

  stopVoice(){
    const previous=this.playback;
    if(!previous)return;
    this.playback=null;
    const synthesized=Boolean(previous.utterance);
    previous.finish?.('cancelled');
    if(synthesized)window.speechSynthesis?.cancel();
    this.duck(false);
  }

  stopAll(){
    this.stopVoice();
    for(const node of this.effects){try{node.stop()}catch{}}
    this.effects.clear();
    if(this.music){this.music.pause();this.music=null}
    this.pending=null;
  }

  narrate(text,options={}){
    if(text)return this.say([{text}],options);
    return false;
  }

  numberEntry(n){
    const text=String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
    const direct='number_'+String(n).padStart(2,'0');
    if(this.asset(direct))return {id:direct,text};
    // Assemble 101–999 only from complete prerecorded hundreds and remainder clips.
    if(Number.isSafeInteger(n)&&n>100&&n<1000&&n%100){
      const hundred=Math.floor(n/100)*100,rest=n%100;
      const prefix='number_'+hundred+'_prefix',suffix='number_'+String(rest).padStart(2,'0');
      if(this.asset(prefix)&&this.asset(suffix))return {text,parts:[{id:prefix},{id:suffix}]};
    }
    return {text};
  }

  number(n,onStart){
    if(!Number.isSafeInteger(n)||n<0||n>9999)return false;
    return this.say([this.numberEntry(n)],{channel:'pronunciation',priority:4,unique:false,onStart});
  }

  expression(tokens){
    const entries=tokens.map(token=>typeof token==='number'?this.numberEntry(token):
      this.manifest.symbols[token]?{id:this.manifest.symbols[token][0],text:this.manifest.symbols[token][1]}:null);
    if(entries.some(entry=>!entry))return false;
    return this.say(entries,{channel:'pronunciation',priority:4,unique:false});
  }

  fromPool(name){
    const available=this.manifest[name];
    if(!this.pools[name]?.length){
      const bag=[...available];
      for(let i=bag.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [bag[i],bag[j]]=[bag[j],bag[i]];
      }
      if(bag.length>1&&bag.at(-1)===this.lastPool[name])[bag[0],bag[bag.length-1]]=[bag.at(-1),bag[0]];
      this.pools[name]=bag;
    }
    const next=this.pools[name].pop();
    this.lastPool[name]=next;
    return next;
  }

  feedback(kind){
    if(this.assessing())return;
    const celebration=this.manifest.celebrations;
    const id=kind==='correct'||kind==='retry'?this.fromPool(kind):celebration[kind];
    if(!id)return;
    if(kind==='mastery')this.effect('mastery');
    else if(kind==='fruit')this.effect('grow');
    else if(kind==='correct'||kind==='retrySuccess')this.effect('reward');
    this.say([{id}],{priority:5,unique:false});
  }

  updateMusic(){
    const url=this.manifest.music&&this.asset(this.manifest.music);
    if(!url||!this.unlocked||!this.volume('music')||this.assessing()){
      this.music?.pause();
      return;
    }
    if(!this.music){
      this.music=new Audio();
      this.music.preload='none';
      this.music.loop=true;
      this.music.src=url;
      this.music.onerror=()=>{this.music?.pause();this.music=null};
    }
    this.duck(Boolean(this.playback));
    void this.music.play().catch(()=>{});
  }

  duck(active){
    if(this.fxGain){
      const now=this.fxContext.currentTime;
      this.fxGain.gain.cancelScheduledValues(now);
      if(this.volume('effects')===0)this.fxGain.gain.setValueAtTime(0,now);
      else this.fxGain.gain.setTargetAtTime(this.volume('effects')*(active ? .66 : 1),now,.035);
    }
    if(this.music)this.music.volume=this.volume('music')*(active ? .22 : 1);
  }

  context(){
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)return null;
    try{
      if(!this.fxContext){
        this.fxContext=new Context();
        this.fxGain=this.fxContext.createGain();
        this.fxGain.gain.value=this.volume('effects')*(this.playback ? .66 : 1);
        this.fxGain.connect(this.fxContext.destination);
        const length=Math.round(this.fxContext.sampleRate*.25);
        this.noise=this.fxContext.createBuffer(1,length,this.fxContext.sampleRate);
        const data=this.noise.getChannelData(0);
        for(let i=0;i<length;i++)data[i]=Math.random()*2-1;
        this.shortEffects=new Map([['click',.034],['move',.070]].map(([name,duration])=>{
          const buffer=this.fxContext.createBuffer(1,Math.round(duration*this.fxContext.sampleRate),this.fxContext.sampleRate);
          const samples=buffer.getChannelData(0);
          let smoothed=0;
          for(let i=0;i<samples.length;i++){
            smoothed+=(data[i]-smoothed)*.16;
            const position=i/samples.length;
            samples[i]=smoothed*.12*Math.min(1,position*25)*Math.pow(1-position,3);
          }
          return [name,buffer];
        }));
      }
      if(this.fxContext.state==='suspended')void this.fxContext.resume().catch(()=>{});
      return this.fxContext;
    }catch{return null}
  }

  effect(name,neutral=false){
    if(!this.unlocked||!this.volume('effects')||(!neutral&&this.assessing()))return;
    const now=performance.now();
    if(now-(this.lastSound[name]??-Infinity)<85||this.effects.size>=8)return;
    const ctx=this.context();
    if(ctx?.state!=='running')return;
    this.lastSound[name]=now;
    const prepared=this.shortEffects.get(name);
    if(prepared){
      const source=ctx.createBufferSource();
      source.buffer=prepared;
      source.connect(this.fxGain);
      this.effects.add(source);
      source.onended=()=>{this.effects.delete(source);source.disconnect();};
      source.start();
      return;
    }
    const pitch=(f,d,g,delay=0,end=f,type='sine')=>{
      const oscillator=ctx.createOscillator();
      const start=ctx.currentTime+delay;
      oscillator.type=type;
      oscillator.frequency.setValueAtTime(f,start);
      oscillator.frequency.exponentialRampToValueAtTime(end,start+d);
      this.playFx(ctx,oscillator,start,d,g);
    };
    const texture=(f,d,g,type='bandpass',delay=0)=>{
      const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
      source.buffer=this.noise;
      filter.type=type;
      filter.frequency.value=f;
      filter.Q.value=.7;
      this.playFx(ctx,source,ctx.currentTime+delay,d,g,filter);
    };
    switch(name){
      case'nav':texture(870,.14,.065,'lowpass');pitch(240,.12,.018,0,180);break;
      case'pick':texture(1200,.059,.085);pitch(440,.06,.036,0,265);break;
      case'fruitDrop':texture(520,.12,.12,'lowpass');pitch(177,.075,.034);break;
      case'connect':texture(650,.08,.10,'lowpass');pitch(215,.09,.028);break;
      case'train':texture(390,.1,.095,'lowpass');texture(520,.09,.09,'lowpass',.09);pitch(490,.19,.035,.13,640);pitch(980,.14,.015,.15,1220);break;
      case'coin':pitch(1460,.19,.04);pitch(2210,.12,.021,.025);break;
      case'pay':texture(700,.1,.09);pitch(780,.19,.038,.05);pitch(1150,.14,.024,.08);break;
      case'scan':pitch(880,.08,.035,0,1180);texture(1550,.06,.04);break;
      case'book':texture(700,.13,.085,'lowpass');pitch(160,.09,.038);break;
      case'share':texture(630,.09,.085,'lowpass');pitch(330,.06,.027);break;
      case'cut':texture(2200,.11,.11);texture(700,.06,.048,'lowpass',.04);break;
      case'balance':texture(280,.15,.075,'lowpass');pitch(185,.13,.033,0,165);break;
      case'build':texture(760,.085,.09);pitch(335,.10,.038,0,260);break;
      case'fold':texture(960,.17,.085);texture(620,.10,.063,'lowpass',.10);break;
      case'grow':pitch(460,.22,.044,0,610);pitch(870,.24,.027,.055);break;
      case'reward':pitch(520,.14,.055);pitch(695,.20,.045,.085);break;
      case'badge':pitch(590,.16,.039);pitch(890,.23,.031,.06);break;
      case'mastery':pitch(392,.20,.065);pitch(523,.22,.06,.08);pitch(659,.3,.05,.16);break;
      default:texture(910,.072,.067);break;
    }
  }

  playFx(ctx,node,start,duration,volume,filter){
    const envelope=ctx.createGain();
    envelope.gain.setValueAtTime(.0001,start);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.001,volume),start+.013);
    envelope.gain.exponentialRampToValueAtTime(.0001,start+duration);
    if(filter){node.connect(filter);filter.connect(envelope)}
    else node.connect(envelope);
    envelope.connect(this.fxGain);
    this.effects.add(node);
    node.onended=()=>{
      this.effects.delete(node);
      node.disconnect();
      filter?.disconnect();
      envelope.disconnect();
    };
    node.start(start);
    node.stop(start+duration);
  }
}
