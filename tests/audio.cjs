const fs=require('fs');
module.exports=async page=>{
 const {rows,files}=await page.evaluate(()=>{
   let seed=42;
   Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   const records={},cache=new Map();
   function add(trigger,...values){
     for(const raw of values.flat()){
       const text=normalizeDigits(String(raw)).replace(/\d+/g,'2');
       if(!cache.has(text))cache.set(text,foundationEntries(text));
       for(const e of cache.get(text)){
         if(e.parts||experienceAudio.asset(e.id))continue;
         if(!e.id?.startsWith('foundation_'))throw Error('missing '+JSON.stringify(e));
         const row=records[e.id]??={text:e.text,triggers:new Set()};
         if(row.text!==e.text)throw Error('voice hash collision');
         row.triggers.add(trigger);
       }
     }
   }
   function controls(trigger,selector){
     document.querySelectorAll(selector).forEach(el=>add(trigger,el.getAttribute('aria-label')||el.querySelector('img')?.alt||el.textContent));
   }
   for(const [id,spec] of Object.entries(foundations)){
     const title=skills.find(x=>x[0]===id)[1];
     const model=lessonModels[id];
     add(title+' · أكتشف',model.discover);
     add(title+' · أفهم',model.understand,...spec.examples);
     add(title+' · أجرّب',model.task,...spec.tips);
     for(let n=0;n<400;n++){
       const l=1+n%3;
       const q=spec.build(n%5,l);
       add(title+' · أتقن أو التدريب العلاجي',q.speech||q.prompt);
       add(title+' · تلميح علاجي',q.hint);
       add(title+' · لمس الخيار',q.options);
       if(n<96){
         const a=modernQ(id,l,n%4);
         add(title+' · أطبّق',applicationSpeech(a));
         if(!a.format.startsWith('visual'))add(title+' · لمس الخيار',a.options.map(o=>names[o]||o));
       }
     }
     startSkill(id,true);moveLessonStage(1);controls('زرّ الدرس','.guided-lesson button');
     moveLessonStage(1);controls('زرّ التدريب','.guided-lesson button');
     openLab(spec.lab);
     if(id!=='writing'){
       controls('عنصر تحكّم في المختبر','.labs button');
       const result=()=>add(title+' · نتيجة المختبر',$('labResult').textContent);
       result();
       document.querySelectorAll('.lab-range span').forEach(el=>add('متغيّر المختبر',el.firstChild.textContent));
       document.querySelectorAll('.lab-range option').forEach(el=>add('خيار المختبر',el.textContent));
       if(id==='shapes')for(const shape of ['triangle','square','rectangle']){presetLabShape(shape);result()}
       if(id==='solids')for(const kind of Object.keys(solidFacts)){changeLab('kind',kind);result()}
       if(id==='divide'){distributeLab();result()}
       if(id==='fractions'){
         changeLab('left',2);changeLab('right',4);labData.selected=[[],[]];
         for(const [b,i] of [[0,0],[1,0],[1,1],[1,2]]){toggleLabPart(b,i);result()}
       }
     }
   }
   for(let i=1;i<games.length;i++){
     startGame(i);
     for(let j=0;j<3;j++){
       if(j)switchMission(j);
       add(games[i].title+' · بداية المهمّة',document.querySelector('.story-task').textContent);
       const capture=()=>controls('زرّ في '+games[i].title,'.story-game button');
       capture();
       if(gameRun.skill==='add'){
         const d=gameRun.mission;
         d.cart=[...d.order];
         for(let step=0;step<4;step++){
           d.step=step;paintMission();capture();
           add('خطوة في السوق',document.querySelector('.story-task').textContent);
         }
       }
     }
   }
   add('أزرار وإرشادات','عُد إلى التدريب','راجع الفكرة','أبدأ التحدّي','راجع الشرح','تحقّق من إجابتي','عُد إلى الشرح','أكملت 1 من 5','أتقنت المهارة ✓','لنتدرّب على خطوة واحدة','حان وقت المراجعة','أتقنت الخطوة الأولى. عُد بعد يوم للمراجعة.','خمسة تحدّيات أحلّها بنفسي','أنجزت كلّ أسئلة هذا النشاط.','هل الإجابة','نعم','لا','مسح','حذف','راجع التجربة','استمع إلى السؤال');
   const rows=Object.keys(records).sort().map(id=>[id,records[id].text,[...records[id].triggers].join('، ')]);
   return {rows,files:JuthoorAudioManifest.files};
 });
 for(const path of Object.values(files))if(!fs.existsSync('audio/'+path))throw Error(path);
 console.log('existing files',Object.keys(files).length,'missing segments',rows.length);
 const csv=[['الملف','النص','موضع التشغيل'],...rows.map(([id,...rest])=>['audio/foundations/'+id+'.mp3',...rest])];
 fs.writeFileSync('recordings.csv','\ufeff'+csv.map(row=>row.map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\n')+'\n');
};
