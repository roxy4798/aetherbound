const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage({viewport:{width:800,height:500}});
const r=await p.goto('https://satyaxbt.github.io/play-windwing/',{timeout:65000}); console.log(r.status(),(await r.body()).length,(await p.locator('body').innerText()).slice(0,900));await p.waitForTimeout(1500);await p.mouse.click(156,255); await p.keyboard.down('w');await p.keyboard.down('Space');await p.mouse.down();await p.waitForTimeout(3600);console.log((await p.locator('body').innerText()).slice(0,500));await p.screenshot({path:'qa/reference.jpg'})
}finally{await b.close()}})()
