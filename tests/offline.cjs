module.exports=async page=>{
 await page.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:15000});
 const stats=await page.evaluate(async()=>{
   const keys=await caches.keys();
   const cache=await caches.open(keys.find(k=>k.startsWith('juthoor-shell-v9')));
   return Promise.all((await cache.keys()).map(async req=>[req.url.split('/').pop(),(await (await cache.match(req)).blob()).size]));
 });
 console.log(stats);
 await page.context().setOffline(true);
 await page.reload({waitUntil:'domcontentloaded'});
 await page.evaluate(()=>{
   if(Object.keys(foundations).length!==8)throw Error('missing offline lessons');
   startSkill('multiply',true);
   moveLessonStage(1);
   if(!$('foundationExample'))throw Error('offline stage');
 });
 console.log('offline OK');
};
