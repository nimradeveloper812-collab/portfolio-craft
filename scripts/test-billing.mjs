import {mkdtempSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawn,execFileSync} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'dfpg-'))
const path=process.env.PG_BIN||'C:/Program Files/PostgreSQL/16/bin'
const run=(exe,...args)=>execFileSync(join(path,exe),args,{windowsHide:true,stdio:'ignore',timeout:35000})
const pw=randomBytes(30).toString('hex')
const admin=randomBytes(24).toString('hex')
const data=join(dir,'db')
writeFileSync(join(dir,'pw'),pw)
run('initdb','-D',data,'--encoding=UTF8','--locale=C','-U','devfolio','--auth=scram-sha-256','--pwfile='+join(dir,'pw'))
run('pg_ctl','start','-D',data,'-t','12','-l',join(dir,'log'),'-o','-h 127.0.0.1 -p 55478','-W')
await new Promise(resolve=>setTimeout(resolve,1800))
const store=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'3267',BILLING_DATABASE_URL:'postgres://devfolio:'+pw+'@127.0.0.1:55478/postgres',BILLING_ADMIN_PASSWORD:admin,RESEND_API_KEY:'',WA_TOKEN:''},stdio:'inherit'})
let browser
try{
 browser=await chromium.launch({channel:'chrome'})
 const root='http://127.0.0.1:3267/'
 const buyer=await browser.newPage({viewport:{width:375,height:780}})
 const owner=await browser.newPage()
 for(const page of [owner,buyer]){page.setDefaultTimeout(7000);page.on('pageerror',e=>console.error(e.message))}
 await buyer.goto(root)
 await buyer.click('.top .upgrade')
 await buyer.waitForSelector('.bankDetails:not([hidden])')
 assert.ok(await buyer.locator('.checkout').evaluate(el=>el.scrollWidth<=el.clientWidth))
 await buyer.screenshot({path:'checkout.png'})
 const id=(await buyer.textContent('.orderNumber b')).slice(3)
 async function submit(reference){
 await buyer.click('[data-step="1"]')
 await buyer.fill('[name=sender]','Test Buyer')
 await buyer.selectOption('[name=method]','Raast')
 await buyer.fill('[name=reference]',reference)
 await buyer.click('#receiptForm .primary')
 await buyer.waitForSelector('#checkStatus')
 }
 await submit('TEST12345')
 assert.equal((await buyer.request.post(root+'api/orders',{data:{action:'approve',id,credit:'TX12345',confirmed:true}})).status(),403)
 await buyer.reload()
 await buyer.click('.top .upgrade')
 await buyer.waitForSelector('#checkStatus')
 await owner.goto(root+'#review='+id)
 await owner.fill('input[type=password]',admin)
 await owner.click('dialog form button')
 await owner.waitForSelector('.reviewList section')
 owner.on('dialog',d=>d.accept())
 async function approve(credit){
 const card=owner.locator('.reviewList section').filter({hasText:'PENDING'}).first()
 await card.locator('input').fill(credit)
 await card.locator('.primary').click()
 }
 await approve('BANK1234')
 await owner.waitForSelector('.reviewList h3:text("APPROVED")')
 await buyer.click('#checkStatus')
 await buyer.waitForSelector('.activeMark')
 const first=await buyer.evaluate(async()=>await fetch('/api/pro').then(r=>r.status))
 assert.equal(first,200)
 const file=buyer.waitForEvent('download')
 await buyer.click('.saveOrder')
 const stream=await (await file).createReadStream()
 let html=''
 for await(const chunk of stream)html+=chunk.toString()
 assert.ok(html.includes('553')&&html.includes('1234')&&html.includes(id)&&!html.includes('BANK1234'))
 await buyer.click('.checkout .billClose')
 await buyer.click('.top .upgrade')
 await buyer.click('[data-step="0"]')
 await submit('TEST45678')
 await owner.getByText('Refresh',{exact:true}).click()
 await approve('BANK1234')
 await owner.waitForSelector('[role=alert]:text("Duplicate")')
 await approve('BANK5678')
 await owner.waitForFunction(()=>document.querySelectorAll('.reviewList section').length===2&&!document.querySelector('.reviewList section input'))
 await buyer.click('#checkStatus')
 await buyer.waitForSelector('.activeMark')
 await buyer.reload()
 await buyer.click('.top .upgrade')
 await buyer.waitForSelector('.activeMark')
 console.log('Passed real local PostgreSQL, mobile transfer, pending, authorization, receipt, duplicate and renewal checks')
}finally{
 store.kill()
 await browser?.close()
 run('pg_ctl','stop','-D',data,'-m','fast','-W')
}
