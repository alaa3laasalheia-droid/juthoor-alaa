module.exports=async page=>{
 const total=await page.evaluate(()=>{
   let checked=0;
    function respondTo(q,ok){
      if(q.mode==='digits'){
        editResponse('clear');
        for(const digit of String(+q.answer+(ok?0:1)))editResponse(digit);
      }else if(q.mode==='shade'){
        for(const i of [...q.marks])editResponse(i);
        for(let i=0;i<Number(q.answer)+(ok?0:1);i++)editResponse(i);
      }else selectCheck(q.options.findIndex(x=>(x===q.answer)===ok));
    }
   const assert=(v,m)=>{if(!v)throw Error(m)};
   for(let level=1;level<=3;level++){
     const seen=new Set();
     for(let i=0;i<2000;i++){
       const [a,b]=factPair(level);
       assert(a>=2&&b>=2&&Math.max(a,b)<=[0,4,6,9][level],'fact range');
       seen.add(a*10+b);
     }
     if(level===3)assert([27,72,78,87,89,98,99].every(x=>seen.has(x)),'upper tables');
   }
   for(const [id,spec] of Object.entries(foundations)){
     state=studentState({name:'فحص',sound:false});
     startSkill(id,true);
     const before=$('discoveryView').innerHTML;
     discoverMove(0);
     assert(before!==$('discoveryView').innerHTML,id+' discovery');
     paintDiscovery(true);
     assert(before===$('discoveryView').innerHTML,id+' reset');
     for(const route of ['foundation','application','challenge']){
       state=studentState({name:'فحص',sound:false,diagnostic:{routes:{[id]:route}}});
       startSkill(id);assert(lessonFlow.stage==={foundation:0,application:2,challenge:3}[route],id+' route');
     }
     for(let i=0;i<5;i++)for(let l=1;l<=3;l++)for(let k=0;k<50;k++){
       const q=spec.build(i,l),[a,b,c]=(q.prompt.match(/\d+/g)||[]).map(Number);
       assert(q.options.filter(x=>x===q.answer).length===1&&q.options.length>=3,id+' choices');
       let expected;
       switch(id){
         case 'writing':
           if(i===0)assert(q.prompt.includes(numberWord(+q.answer)),q.prompt);
           if(i===1)expected=10*a+b;
           if(i===2)expected=10*(Math.floor(a/10)%10);
           if(i===3)expected=a+b+(c||0);
           if(i===4){
             const sums=q.options.map(o=>o.split('+').reduce((s,v)=>s+Number(v),0));
             assert(sums.filter(n=>n===a).length===1&&sums[q.options.indexOf(q.answer)]===a,q.prompt);
           }
           break;
         case 'add':expected=i===4?b-a:a+b;break;
         case 'subtract':expected=i===3?b-a:a-b;break;
         case 'multiply':expected=i===3?Array(a).fill(b).join(' + '):a*b;break;
         case 'divide':expected=i>=3?b/a:a/b;break;
         case 'fractions':expected=[b+'/'+a,a,'1/'+Math.min(a,b),a/2,a][i];break;
         case 'shapes':
           if(i<2)expected=q.prompt.includes('دائرة')?0:q.prompt.includes('مثلث')?3:4;
           if(i===4)expected=angleName(q.angle);
           break;
         case 'solids':
           if(i===1)expected=12;
           if(i===2)expected=8;
           if(i===3)expected=q.prompt.includes('كرة')?0:q.prompt.includes('أسطوانة')?2:q.prompt.includes('مخروط')?1:6;
           break;
       }
       if(expected!=null)assert(String(expected)===q.answer,q.prompt+' '+expected+' '+q.answer);
       checked++;
     }
     state=studentState({name:'مراجعة',sound:false});
     startSkill(id,true);showCheck();startCheck();
     const key=foundationState(id).round.question.key;
     respondTo(foundationState(id).round.question,true);goMap();state=studentState(readLocal(profilePrefix+studentId,{}));startSkill(id);
     assert(foundationState(id).round.question.key===key&&responseValue(foundationState(id).round.question)===foundationState(id).round.question.answer,'resume assessment');
     const m=foundationState(id);
     m.initialAt=new Date(0).toISOString();delete m.round;startCheck();
     for(let i=0;i<2;i++){
       const q=m.round.question;
       respondTo(q,false);submitCheck();
     }
     assert(!state.skills[id].mastered&&m.drill&&!numberMasteryDue(m),id+' failed retention');
   }
   return checked;
 });
 console.log(total,'bank samples, routes, assessment resume and failed retention OK');
};
