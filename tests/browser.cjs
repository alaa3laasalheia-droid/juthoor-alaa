// Run with node tests/browser.cjs [skill]
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const page=await browser.newPage({serviceWorkers:process.argv[2]==='offline'?'allow':'block'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const server=require('http').createServer((req,res)=>{const path=require('path').resolve('.'+req.url.split('?')[0]);if(!path.startsWith(process.cwd()+'/'))return res.end();if(path.endsWith('.js'))res.setHeader('Content-Type','text/javascript');require('fs').createReadStream(path).on('error',()=>res.writeHead(404).end()).pipe(res)});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));server.unref();
 await page.goto('http://127.0.0.1:'+server.address().port+'/Juthoor.html');
 await page.evaluate(()=>{
   state=studentState({name:'اختبار',sound:false});studentId='test';
   const assert=(v,m)=>{if(!v)throw Error(m)};
   assert(games.length===10,'games');
   startSkill('numbers',true);
   assert(document.querySelector('.number-workshop'),'workshop');
   startGame(games.findIndex(g=>g.skill==='numbers'));
   chooseNumberMission(2);
   const mission=gameRun.mission;
   chooseNumberMission(0);chooseNumberMission(2);
   assert(gameRun.mission===mission,'mission lost');
   const answers=[0,1,2,3,4].map(domain=>({domain,correct:true,independent:true}));
   assert(numberMasteryOutcome({answers})==='initial','initial');
   answers[0].correct=false;
   assert(numberMasteryOutcome({answers})==='verify','coverage');
   const m={initialAt:new Date(0).toISOString()};
   assert(!numberMasteryDue(m,86399999)&&numberMasteryDue(m,86400000),'delay');
   openLab('numbers');
   assert(numberLabTotal({hundreds:1,tens:2,ones:3})===123,'places');
 });
 console.log('numbers OK');
 if(process.argv[2]==='suite'){for(const suite of ['interactions','content','layout','audio']){await require('./'+suite+'.cjs')(page); console.log(suite,'OK')}}
 else if(['offline','audio','interactions','layout','content'].includes(process.argv[2]))await require('./'+process.argv[2]+'.cjs')(page);
 else if(process.argv[2]) await require('./skills.cjs')(page,process.argv[2]);
 if(errors.length)throw Error(errors.join('\n'));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
