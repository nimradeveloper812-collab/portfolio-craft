import {randomBytes} from 'node:crypto'
import {readFileSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const password=randomBytes(24).toString('hex')
export function testEnv(PORT){
 return {...process.env,PORT,HOST:'127.0.0.1',VERCEL:'',TURSO_DATABASE_URL:'',TURSO_AUTH_TOKEN:'',
 BILLING_SQLITE_FILE:join(mkdtempSync(join(tmpdir(),'devfolio-plan-')),'orders.db'),
 BILLING_ADMIN_PASSWORD:password,RESEND_API_KEY:'',WA_TOKEN:''}
}
export async function checkPlan(page){
 const root=new URL(page.url()).origin
 if(!['http://127.0.0.1:3199','http://127.0.0.1:3200'].includes(root))throw Error('Use scripts/test-free-access.mjs for live sites')
 assert.equal((await page.request.get(root+'/api/pro')).status(),403)
 await page.click('[data-tier=free]')
 assert.equal(await page.locator('.card:visible').count(),5)
 await page.click('[data-tier=pro]')
 assert.equal(await page.locator('.card:visible').count(),25)
 await page.click('[data-act="use:20"]')
 await page.waitForSelector('dialog.checkout')
 await page.screenshot({path:'checkout.png'})
 await page.waitForFunction(()=>document.querySelector('.bankDetails:not([hidden])')||document.querySelector('.availability')?.textContent.includes('unavailable'))
 assert.ok(await page.locator('.checkout').evaluate(el=>el.scrollWidth<=el.clientWidth))
 assert.equal(await page.locator('input[name=license]').count(),0)
 await page.click('.checkout [data-act=close]')
 await page.click('[data-tier=free]')
 await page.click('[data-act="use:0"]')
 await page.fill('dialog [name=name]','Free Test')
 await page.fill('dialog [name=role]','Analyst')
 await page.click('dialog .primary')
 await page.click('[data-act="open:Career"]')
 assert.equal(await page.getAttribute('.foot .primary','data-act'),'open:Links')
 await page.click('.foot .primary')
 assert.equal(await page.getAttribute('.foot .outline','data-act'),'open:Career')
 assert.equal(await page.locator('.tabPro').count(),3)
 for(const tab of ['Services','Highlights']){
 await page.click('[data-act="open:'+tab+'"]')
 await page.waitForSelector('.proNote button')
 assert.equal(await page.locator('#fields [data-act^="add:"]').count(),0)
 }
 const download=page.waitForEvent('download')
 await page.click('#download')
 const html=readFileSync(await (await download).path(),'utf8')
 assert.ok(html.includes('Built with Devfolio'))
 await page.click('[data-act="open:Media"]')
 assert.match(await page.textContent('.proNote h4'),/Photo gallery/)
 await page.click('.proNote button')
 await page.waitForSelector('dialog.checkout')
 await page.waitForSelector('.bankDetails:not([hidden])')
 const id=(await page.textContent('.orderNumber b')).slice(3)
 await page.click('[data-step="1"]')
 await page.fill('[name=sender]','Local Tester')
 await page.selectOption('[name=method]','Raast')
 assert.equal(await page.locator('[name=reference]').count(),0)
 await page.click('#receiptForm .primary')
 await page.waitForSelector('#checkStatus')
 const approval=await page.request.post(root+'/api/orders',{headers:{Authorization:'Bearer '+password},data:{
 action:'approve',id,credit:'TEST12345',confirmed:true,paidOn:new Date().toISOString().slice(0,10)}})
 assert.equal(approval.status(),200)
 await page.click('#checkStatus')
 await page.waitForSelector('.checkout .activeMark')
 await page.click('.checkout [data-act=close]')
 await page.click('[data-act="open:Media"]')
 await page.waitForSelector('[data-act="add:posts"]')
 await page.click('[data-act="tab:Settings"]')
 await page.click('[data-act=clear]')
 await page.click('dialog .primary')
 await page.waitForSelector('#saved:text("Sample")')
 await page.click('header .brand')
 await page.click('[data-tier=""]')
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
}
