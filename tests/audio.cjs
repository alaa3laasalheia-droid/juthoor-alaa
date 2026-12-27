const fs=require('fs');
module.exports=async page=>{
 const {rows,files}=await page.evaluate(()=>{
   let seed=42;
   Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   const records={},cache=new Map();
   const groups=['مشترك',...skills.slice(1).map(s=>s[0]==='writing'?'كتابة الأعداد والقيمة المنزلية':s[1])];
   let group=0;
   for(const [phrase,expected] of [
     ['اطرح ٥ من ١٣. كم يتبقّى؟',['diag_operation_question','number_13','minus','number_05','diag_select_result']],
     ['ما مجموع 12 و4؟',['diag_operation_question','number_12','plus','number_04','diag_select_result']],
     ['ما ناتج قسمة 18 على 3؟',['diag_operation_question','number_18','divide','number_03','diag_select_result']],
     ['ما حاصل ضرب 6 في 4؟',['diag_operation_question','number_06','multiply','number_04','diag_select_result']],
     ['1/4',['number_01','diag_fraction_over','number_04']],
     ['تراجع عن آخر قطعة',['ui_undo']]
   ]){
     const actual=foundationEntries(phrase).map(e=>e.id);
     if(String(actual)!==String(expected)||!actual.every(id=>experienceAudio.asset(id)))throw Error(phrase+' '+actual);
   }
   for(let n=0;n<1000;n++){
     const e=experienceAudio.numberEntry(n);
     if(!(e.parts||[e]).every(part=>experienceAudio.asset(part.id)))throw Error('missing numeral '+n);
   }
   function add(trigger,...values){
     for(const raw of values.flat()){
       const text=normalizeDigits(String(raw));
       if(!cache.has(text))cache.set(text,foundationEntries(text));
       for(const e of cache.get(text)){
         if(e.parts||experienceAudio.asset(e.id))continue;
         if(!e.id?.startsWith('foundation_'))throw Error('missing '+JSON.stringify(e));
         const row=records[e.id]??={text:e.text,triggers:new Set(),groups:new Set()};
         if(row.text!==e.text)throw Error('voice hash collision');
         row.triggers.add(trigger);row.groups.add(group);
       }
     }
   }
   function controls(trigger,selector){
     document.querySelectorAll(selector).forEach(el=>add(trigger,el.getAttribute('aria-label')||el.querySelector('img')?.alt||el.textContent));
   }
   for(const [id,spec] of Object.entries(foundations)){
     group=skills.findIndex(x=>x[0]===id);
     const title=skills.find(x=>x[0]===id)[1];
     const model=lessonModels[id];
     add(title+' · أكتشف',model.discover,discoveryTools[id],'إعادة التجربة');
     add(title+' · أفهم',model.understand,...spec.examples);
     add(title+' · أجرّب',model.task,...spec.tips,responseLabels[2],'أحتاج تلميحًا','جرّب في المختبر');
     for(let n=0;n<400;n++){
       const l=1+n%3;
       const q=spec.build(n%5,l);
       q.domain=n%5;
       q.mode=responseMode(id,q.domain,q);
       if(responseInstruction(q))add(title+' · طريقة الإجابة',responseInstruction(q));
       add(title+' · أجرّب أو أتقن أو التدريب العلاجي',q.speech||q.prompt);
       add(title+' · تلميح علاجي',q.hint);
       add(title+' · خيار أو عبارة تحقّق بديلة',q.options);
       if(n<96){
         const a=modernQ(id,l,n%4);
         add(title+' · أطبّق',applicationSpeech(a));
         add(title+' · لمس الخيار',a.options.map(o=>choiceVoice(a,o)));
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
     group=skills.findIndex(x=>x[0]===games[i].skill);
     startGame(i);
     for(let j=0;j<3;j++){
       if(j)switchMission(j);
       add(games[i].title+' · بداية المهمّة',document.querySelector('.story-task').textContent);
       const capture=()=>controls('زرّ في '+games[i].title,'.story-game button');
       capture();
       const d=gameRun.mission;
       // Capture controls shown only after a child has moved a piece.
       if(d.type==='writing')d.sorted[0]=0;
       if(d.type==='subtract')d.sold=[1,1];
       if(d.type==='multiply')d.seats=[1];
       if(d.type==='table')d.served[0]=1;
       if(d.type==='library')d.shelves=[1,0];
       if(d.type==='fractions'){d.cut=d.parts;d.selected=[0]}
       if(d.type==='shapes')d.placed=[...d.design];
       if(d.type==='solids'){
         d.parts=[...d.model.needed];paintMission();capture();
         d.parts=[1,1,1,1];
       }
       paintMission();capture();
       if(gameRun.skill==='add'){
         const d=gameRun.mission;
         d.cart=[...d.order];
         for(let step=0;step<4;step++){
           d.step=step;paintMission();capture();
           if(step===1){d.scanned=[...d.cart];paintMission();capture()}
           add('خطوة في السوق',document.querySelector('.story-task').textContent);
         }
       }
     }
   }
   group=0;
   add('أزرار وإرشادات','عُد إلى التدريب','راجع الفكرة','أبدأ التحدّي','راجع الشرح','تحقّق من إجابتي','عُد إلى الشرح','أكملت 1 من 5','أتقنت المهارة ✓','لنتدرّب على خطوة واحدة','حان وقت المراجعة','أتقنت الخطوة الأولى. عُد بعد يوم للمراجعة.','خمسة تحدّيات أحلّها بنفسي','أنجزت كلّ أسئلة هذا النشاط.','هل الإجابة','نعم','لا','مسح','حذف','راجع التجربة','استمع إلى السؤال');
   const rows=Object.entries(records).map(([id,r])=>{
     const group=r.groups.size===1?[...r.groups][0]:0;
     return [id,r.text,groups[group],[...r.triggers].sort().join('، ')];
   }).sort((a,b)=>groups.indexOf(a[2])-groups.indexOf(b[2])||a[1].localeCompare(b[1],'ar'));
   if(new Set(rows.map(r=>canonicalUiLabel(r[1]))).size!==rows.length)throw Error('duplicate Arabic script '+rows.filter((r,i)=>rows.findIndex(a=>canonicalUiLabel(a[1])===canonicalUiLabel(r[1]))!==i).map(r=>r[1]));
   return {rows,files:JuthoorAudioManifest.files};
 });
 for(const path of Object.values(files))if(!fs.existsSync('audio/'+path))throw Error(path);
 console.log('existing files',Object.keys(files).length,'missing segments',rows.length);
 const csv=[['الملف','النص','المهارة','موضع التشغيل'],...rows.map(([id,...rest])=>['audio/foundations/'+id+'.mp3',...rest])];
 fs.writeFileSync('recordings.csv','\ufeff'+csv.map(row=>row.map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\n')+'\n');
};
