import puppeteer from 'puppeteer-core';
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--hide-scrollbars']});
for (const [label,w,h] of [['desktop',1440,900],['mobile',390,844]]) {
  const p=await b.newPage();
  await p.setViewport({width:w,height:h,isMobile:w<600,hasTouch:w<600});
  await p.goto('http://localhost:4173',{waitUntil:'networkidle2'});
  await p.evaluate(()=>document.fonts.ready); await sleep(900);
  await p.screenshot({path:`screenshots/${label}-01-hero.jpg`,type:'jpeg',quality:82});
  const hero=await p.evaluate(()=>({h:document.querySelector('.hero').offsetHeight,vh:innerHeight}));
  await p.evaluate((y)=>scrollTo({top:y,behavior:'instant'}),Math.round((hero.h-hero.vh)*0.6));
  await sleep(600);
  await p.screenshot({path:`screenshots/${label}-02-hero-scrolled.jpg`,type:'jpeg',quality:82});
  console.log(label,'ok');
  await p.close();
}
await b.close();
