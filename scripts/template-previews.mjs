// Capture only the built-in sample data in a fresh browser profile.
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,HOST:'127.0.0.1',PORT:'3294'}})
try{
 await new Promise(resolve=>server.stdout.once('data',resolve))
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage({viewport:{width:1200,height:860}})
 await page.goto('http://127.0.0.1:3294/')
 await page.click('[data-tier=free]')
 const cards=page.locator('.card:visible')
 assert.equal(await cards.count(),5)
 for(const card of await cards.all()){
 const name=(await card.locator('h3').last().innerText()).toLowerCase().replaceAll(' ','-')
 assert.match(name,/^(developer|studio|bento|folio-cv|executive)$/)
 if(process.argv[2]&&process.argv[2]!==name)continue
 await card.scrollIntoViewIfNeeded()
 await card.locator('.canvas article').waitFor({state:'attached'})
 await page.addStyleTag({content:'.card:has(.capture){position:fixed!important;top:0;left:0;width:1000px!important;z-index:9999;transform:none!important;transition:none!important}.capture{padding:0!important}.capture .mini{border-radius:0}.capture .tier,.capture .overlay{display:none!important}'})
 await card.locator('.example').evaluate(el=>el.classList.add('capture'))
 await page.evaluate(()=>document.fonts.ready)
 const preview=card.locator('.mini')
 await preview.evaluate(el=>Promise.all([...el.querySelectorAll('img')].map(img=>img.decode())))
 await page.waitForFunction(()=>document.querySelector('.capture .mini').clientWidth===1000)
 await preview.screenshot({path:'public/template-'+name+'.jpg',quality:87,animations:'disabled'})
 await card.locator('.example').evaluate(el=>el.classList.remove('capture'))
 console.log(name)
 }
 }finally{await browser.close()}
}finally{server.kill()}
