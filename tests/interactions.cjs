module.exports=async page=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.evaluate(async()=>{
   state=studentState({name:'اختبار',sound:false});
   const assert=(v,m)=>{if(!v)throw Error(m)};
   for(let index=1;index<games.length;index++){
     const {skill}=games[index];
     startGame(index);
     for(const round of [2,0,1]){
       switchMission(round);
       const d=gameRun.mission;
       const move=(action,i=0)=>missionHandlers[d.type](d,action,i);
       const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
       submitMission();assert(!d.done,'empty '+skill);
       switch(d.type){
         case 'writing':d.codes.forEach((code,i)=>{d.drafts[i]=String(code);move('stamp',i);move('sort',code<10?0:code<20?1:2)});break;
         case 'add':
           d.order.forEach((n,i)=>repeat(n,()=>move('add',i)));submitMission();
           d.order.forEach((n,i)=>repeat(n,()=>move('scan',i)));d.totalEntry=String(shopTotal(d));submitMission();
           repeat(d.bill,()=>move('coin',1));submitMission();repeat(d.bill-shopTotal(d),()=>move('coin',1));break;
         case 'subtract':d.order.forEach((n,i)=>{repeat(n,()=>move('sell',i));d.remaining[i]=String(d.stock[i]-n)});break;
         case 'multiply':repeat(d.rows-1,()=>move('row'));repeat(d.rows,i=>repeat(d.cols,()=>move('seat',i)));break;
         case 'table':repeat(d.groups,i=>repeat(Math.floor(d.stock/d.groups),()=>move('serve',i)));break;
         case 'library':repeat(d.stock/d.capacity-1,()=>move('shelf'));repeat(d.shelves.length,i=>repeat(d.capacity,()=>move('book',i)));break;
         case 'fractions':move('cut',d.parts);repeat(d.share,i=>move('slice',i));break;
         case 'shapes':d.design.forEach(shape=>move('fit',buildingShapes.indexOf(shape)));break;
         case 'solids':d.model.needed.forEach((n,i)=>repeat(n,()=>move('part',i)));move('fold');await new Promise(r=>setTimeout(r,50));break;
       }
       const snapshot=JSON.stringify(d);
       switchMission((round+1)%3);switchMission(round);
       assert(JSON.stringify(gameRun.mission)===snapshot,'resume '+skill);
       submitMission();assert(d.done,'incomplete '+skill+' '+d.note);
       const points=state.points;submitMission();assert(state.points===points,'duplicate');
       assert(!masterySatisfied(skill)&&!state.skills[skill].masteryEvidence?.length,'game credit');
     }
     advanceGame();assert(screen==='gameResult','finish '+skill);
   }
   const points=state.points;
   openLab('numbers');numberLabSelect(4);
   Object.assign(labData,{ones:12,tens:9,hundreds:0});
   numberLabTrade(labData,true);numberLabTradeHundreds(labData,true);
   assert(numberLabTotal(labData)===102&&labData.hundreds===1,'exchange');
   openLab('operations');changeLab('count',8);changeLab('change',5);labAdjust(1);
   assert(labData.count===13,'add');labAdjust(-1);assert(labData.count===8,'subtract');
   openLab('multiply');changeLab('rows',4);changeLab('columns',3);assert($('labResult').textContent.includes('١٢'),'array');
   openLab('divide');changeLab('total',12);changeLab('baskets',3);distributeLab();assert(labData.shares.every(x=>x===4),'shares');
   openLab('fractions');changeLab('left',2);changeLab('right',4);labData.selected=[[],[]];toggleLabPart(0,0);toggleLabPart(1,0);toggleLabPart(1,1);
   assert($('labResult').textContent.includes('متكافئان'),'fractions');
   openLab('geometry');presetLabShape('square');assert($('labScene').textContent.includes('قائمة'),'right angles');
   openLab('solids');for(const kind of Object.keys(solidFacts)){
     changeLab('kind',kind);changeLab('x',45);assert($('labScene').innerHTML.includes('45deg'),'rotation '+kind);
     toggleLabNet();toggleLabNet();
   }
   assert(state.points===points,'lab points');
 });
 console.log('27 missions, labs OK');
};
