import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {spawn} from 'node:child_process'

const root=process.argv[2]||'http://127.0.0.1:3275/'
const server=process.argv[2]?null:spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'3275',HOST:'127.0.0.1'}})
try{
 if(server)await new Promise(resolve=>server.stdout.once('data',resolve))
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage()
 page.setDefaultTimeout(20000)
 await page.goto(root)
 assert.equal((await page.request.get(root+'api/pro')).status(),403)
 await page.waitForSelector('.card')
 await page.click('.top [data-act=begin]')
 const choices=page.locator('dialog.setup select[name=design]')
 assert.deepEqual(await choices.locator('option').evaluateAll(nodes=>nodes.map(o=>o.value)),['0','1','5','8','10'])
 await choices.selectOption('5')
 await page.waitForSelector('dialog.setup .bentoMode')
 await page.click('dialog [data-act=close]')
 assert.equal(await page.locator('.card .freeTier').count(),5)
 assert.equal(await page.locator('.card .tier:not(.freeTier)').count(),25)
 const draft={name:'Demo Student',role:'Analyst',title:'Student work',bio:'Example',theme:'Light',font:'Modern',skills:[],layout:'Vector',services:[{title:'Premium service'}],awards:[{title:'Premium award'}],testimonials:[{title:'Premium quote'}],posts:[{title:'Premium story'}],booking:'https://example.com/paid'}
 const picker=page.waitForEvent('filechooser')
 await page.click('#home [data-act=restore]')
 await (await picker).setFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({devfolio:1,portfolio:draft}))})
 await page.click('dialog .primary')
 await page.waitForSelector('.lockedDraft')
 assert.equal(await page.locator('#frame .vectorMode').count(),0)
 await page.click('#download')
 await page.waitForSelector('dialog [data-act=freeDesign]')
 await page.click('dialog [data-act=freeDesign]')
 await page.click('[data-tier=pro]')
 await page.click('[data-act="look:29"]')
 await page.waitForSelector('.sampleOnly')
 assert.doesNotMatch(await page.innerText('dialog'),/Demo Student/)
 await page.click('dialog [data-act="use:29"]')
 await page.waitForSelector('dialog.checkout')
 await page.click('dialog [data-act=close]')
 await page.click('[data-tier=free]')
 await page.click('[data-act="use:1"]')
 for(const name of ['Services','Highlights','Media']){
 await page.click('[data-act="open:'+name+'"]')
 await page.waitForSelector('.proNote')
 assert.equal(await page.locator('#fields [data-act^="add:"]').count(),0)
 }
 await page.click('[data-act="tab:Design"]')
 assert.equal(await page.locator('.templates [data-act^="style:"]').count(),5)
 const download=page.waitForEvent('download')
 await page.click('#download')
 const html=await readFile(await (await download).path(),'utf8')
 assert.match(html,/Built with Devfolio/)
 assert.match(html,/Demo Student/)
 assert.doesNotMatch(html,/Premium (award|service|quote|story)|example.com\/paid/)
 await page.click('[data-act="tab:Settings"]')
 const backup=page.waitForEvent('download')
 await page.click('[data-act=backup]')
 assert.match(await readFile(await (await backup).path(),'utf8'),/Premium award/)
 console.log('Passed Free restrictions, server denial, paid template restore, sample-only preview, checkout, export and draft retention')
 }finally{await browser.close()}
}finally{server?.kill()}
