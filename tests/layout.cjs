module.exports=async page=>{
 await page.setViewportSize({width:375,height:800});
 for(const id of await page.evaluate(()=>Object.keys(foundations))){
   await page.evaluate(id=>{startSkill(id,true);moveLessonStage(1);exploreFoundation()},id);
   if(id==="subtract")await page.evaluate(()=>{const t=document.querySelector("#foundationExample strong").firstChild;const x=i=>{const r=new Range();r.setStart(t,i);r.setEnd(t,i+1);return r.getBoundingClientRect().x};if(x(0)>=x(t.length-1))throw Error("RTL reversed subtraction")});
   await page.locator('.guided-lesson').screenshot({path:'/tmp/'+id+'.png'});
   await page.evaluate(()=>{foundationLab();document.querySelector('.lab-top + button').click()});
 }
};
