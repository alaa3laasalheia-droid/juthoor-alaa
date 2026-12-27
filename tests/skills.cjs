module.exports=async(page,which)=>{
 for(const width of [375,1280]){
  await page.setViewportSize({width,height:840});
  const ids=await page.evaluate(()=>Object.keys(foundations));
  for(const id of which==='all'?ids:[which]){
   await page.evaluate(id=>{
    function respondTo(q,ok){
      if(q.mode==='digits'){
        editResponse('clear');
        for(const digit of String(+q.answer+(ok?0:1)))editResponse(digit);
      }else if(q.mode==='shade'){
        for(const i of [...q.marks])editResponse(i);
        for(let i=0;i<Number(q.answer)+(ok?0:1);i++)editResponse(i);
       }else{
        const index=q.options.findIndex(x=>(x===q.answer)===ok);
        const button=document.querySelectorAll('[data-check]')[index];
        if(q.mode==='picture')assert(button.getAttribute('aria-label')===foundationText(q.options[index]),'picture label');
        button.click();
      }
    }
    const assert=(v,m)=>{if(!v)throw Error(id+' '+m)};
    const fit=()=>assert(document.documentElement.scrollWidth<=innerWidth+2,'overflow '+screen+' '+lessonFlow?.stage+' '+document.documentElement.scrollWidth);
    state=studentState({name:'طالب',sound:false});
    const k=state.skills[id],spec=foundations[id];
    startSkill(id,true);fit();
    const initial=$('discoveryView').innerHTML;
    document.querySelector('[data-discover],#discoveryView button').click();
    assert(initial!==$('discoveryView').innerHTML&&!state.points&&!k.attempts,'discover');
    paintDiscovery(true);fit();
    moveLessonStage(1);exploreFoundation();fit();
    moveLessonStage(1);foundationHint();fit();
    const step=()=>{
      const d=lessonFlow;
      const b=Array.from(document.querySelectorAll('#lessonActivity [data-action]')).find(el=>{
        const i=+el.dataset.index;
        return el.dataset.action==='share'?d.counts[i]===Math.min(...d.counts):el.dataset.action==='move'||!d.placed.includes(i);
      });
      assert(b,'missing action');b.click();
    };
    step();goMap();startSkill(id);assert(lessonFlow.placed.length===1,'guided resume');undoFoundation();assert(!lessonFlow.placed.length,'undo');
    for(let j=0;j<20&&!lessonComplete();j++)step();
    assert(lessonComplete(),'guided');
    moveLessonStage(1);fit();
    const task=lessonFlow.tryQ;
    respondTo(task,false);submitTry();
    assert(task.errors===1&&$('tryNote').textContent&&!task.locked,'targeted support');
    goMap();startSkill(id);assert(lessonFlow.tryQ.errors===1,'try resume');
    respondTo(lessonFlow.tryQ,true);submitTry();moveLessonStage(1);
    assert(lessonFlow.tryQ.domain===task.domain&&lessonFlow.tryQ.prompt!==task.prompt,'remediate');
    respondTo(lessonFlow.tryQ,true);submitTry();moveLessonStage(1);fit();assert(current.id===id,'application');
    hint();assert(assisted,'hint');
    function answer(ok){
      const q=current;
      if(q.format==='build')built=new Set(Array.from({length:q.answer},(_,i)=>i));
      else if(q.format==='keypad')inputValue=String(q.answer+(ok?0:1));
      else selected=q.options.findIndex(x=>(x===q.answer)===ok);
      if(q.sceneType==='remove')tapped=new Set(Array.from({length:q.b},(_,i)=>i));
      if(q.sceneType==='share')distribution=q.openShelves?Array(q.a/q.b).fill(q.b):Array(q.b).fill(q.a/q.b);
      if(q.pay)payment=[q.answer];
      check();
    }
    answer(false);assert(wrong,'retry');answer(true);assert(finished,'application '+current.format);
    nextQ();fit();assert(lessonFlow.stage===3,'second application');answer(true);assert(finished,'second answer');nextQ();fit();startCheck();
    const m=foundationState(id);
    const respond=ok=>{
      const q=m.drill||m.round.question;
      assert(q.options.length>=3&&q.options.includes(q.answer),'choices '+q.prompt);
      fit();respondTo(q,ok);submitCheck();
    };
    for(let j=0;j<5;j++)respond(j>1);
    assert(m.drill&&!m.initialAt,'support');respond(false);respond(false);foundationLab();document.querySelector('.lab-top + button').click();assert(m.drill.errors===2,'drill return');respond(true);respond(true);
    startCheck();for(let j=0;j<5;j++)respond(j>0);
    assert(!m.initialAt&&m.round.domains.length===6,'verify');respond(true);
    assert(m.initialAt&&!k.mastered,'initial');startCheck();assert(!m.round,'too early');
    m.initialAt=new Date(Date.now()-86400001).toISOString();startCheck();respond(true);respond(true);
    assert(k.mastered&&branchGrowth(id)===3&&readLocal(profilePrefix+studentId,{}).skills[id].mastered,'retention');
    const keys=m.history.flatMap(h=>h.answers.map(a=>a.key));
    assert(new Set(keys).size===keys.length,'repetition');
    const points=state.points;
    games.forEach((g,i)=>{
      if(g.skill!==id)return;
      startGame(i);const a=gameRun.mission;switchMission(2);switchMission(1);switchMission(0);
      assert(gameRun.mission===a,'mission');fit();
    });
    openLab(spec.lab);if(id==='writing')numberLabSelect(4);
    assert(state.points===points,'lab');fit();
    goMap();report();
   },id);
   console.log(id,width,'OK');
  }
 }
};
