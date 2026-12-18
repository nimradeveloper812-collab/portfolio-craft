import {mkdtempSync,copyFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawn,execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'df-check-'))
for(const name of ['lib','scripts','api'])mkdirSync(join(dir,name))
for(const f of ['scripts/init.mjs','scripts/issue.mjs','scripts/admin.mjs','scripts/admin.html','lib/premium.js','api/pro.js'])copyFileSync(f,join(dir,f))
writeFileSync(join(dir,'package.json'),'{"type":"module"}')
execFileSync(process.execPath,['scripts/init.mjs'],{cwd:dir})
const {issue}=await import(pathToFileURL(join(dir,'scripts/issue.mjs')))
const {authorize}=await import(pathToFileURL(join(dir,'api/pro.js')))
process.chdir(dir)
const order={device:'ABCDEF012345',method:'Easypaisa',reference:'DEMO123',confirmed:true}
const now=Date.UTC(2026,0,31)
assert.throws(()=>issue({...order,confirmed:false}))
const first=issue(order,now)
assert.equal(first.expiry,Date.UTC(2026,1,28))
assert.equal(authorize(first.token,order.device,now),first.expiry)
assert.equal(authorize(first.token,order.device,first.expiry),0)
assert.equal(authorize(first.token,'ABCDEF012346',now),0)
assert.throws(()=>issue(order))
assert.equal(issue({...order,reference:'DEMO124'},now).expiry,Date.UTC(2026,2,28))
const server=spawn(process.execPath,['scripts/admin.mjs'])
const browser=await chromium.launch({channel:'chrome'})
try{
 const link=await new Promise(resolve=>server.stdout.once('data',x=>resolve(String(x).trim().split('\n').pop())))
 const page=await browser.newPage()
 await page.goto(link)
 await page.waitForSelector('article')
 await page.fill('#paste','Devfolio Pro | PKR 499 | 1 month\nBrowser code: '+order.device+'\nEasypaisa transaction ID: TEST7654')
 assert.equal(await page.inputValue('[name=device]'),order.device)
 assert.equal(await page.inputValue('[name=reference]'),'TEST7654')
 await page.check('[name=confirmed]')
 await page.click('form button')
 await page.waitForSelector('output:text("Approved")')
 assert.equal(await page.locator('article').count(),3)
 await page.evaluate(()=>window.print=()=>window.printed=document.querySelector('#receipt').textContent)
 await page.locator('article').first().getByText('Print receipt').click()
 const receipt=await page.evaluate(()=>window.printed)
 assert.match(receipt,/TEST7654/)
 assert.ok(!receipt.includes('DF1.'))
 assert.equal(await page.textContent('#total'),'PKR 1,497')
 await page.reload()
 await page.waitForSelector('article')
 assert.equal(await page.locator('article').count(),3)
 console.log('Passed isolated approvals, duplicate rejection, browser binding, history, expiry and renewal.')
}finally{server.kill();await browser.close()}
