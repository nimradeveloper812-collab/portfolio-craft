import {createClient} from '@libsql/client'
import {nextMonth} from '../lib/billing.js'
assert.equal(nextMonth(Date.UTC(2028,0,30,21)),Date.UTC(2028,1,28,21))
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawn} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'dfsqlite-'))
const admin=randomBytes(24).toString('hex')
const start=()=>new Promise((resolve,reject)=>{
 const child=spawn(process.execPath,['server.mjs'],{env:{...process.env,HOST:'127.0.0.1',PORT:'3267',VERCEL:'',TURSO_DATABASE_URL:'',BILLING_SQLITE_FILE:join(dir,'orders.db'),BILLING_ADMIN_PASSWORD:admin,RESEND_API_KEY:'',WA_TOKEN:''},stdio:['ignore','pipe','inherit']})
 child.once('error',reject)
 child.once('exit',code=>reject(Error('Test server stopped: '+code)))
 child.stdout.once('data',()=>resolve(child))
})
let store=await start()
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
 const stopped=new Promise(resolve=>store.once('exit',resolve))
 store.kill();await stopped
 store=await start()
 await buyer.reload()
 await buyer.click('.top .upgrade')
 await buyer.waitForSelector('#checkStatus')
 await owner.addInitScript(()=>{
 class DemoNotification{
 static permission='default'
 static async requestPermission(){this.permission='granted';return this.permission}
 constructor(title){window.testNotification=title}
 }
 window.Notification=DemoNotification
 })
 await owner.goto(root+'#review='+id)
 await owner.fill('input[type=password]',admin)
 await owner.click('dialog form button')
 await owner.waitForSelector('.reviewList section')
 await owner.getByText('Enable desktop alerts',{exact:true}).click()
 await owner.getByText('Test alert',{exact:true}).click()
 assert.match(await owner.evaluate(()=>window.testNotification),/Test alert/)
 await owner.getByText('Approved 0',{exact:true}).click()
 await owner.waitForSelector('.emptyTransfers')
 await owner.setViewportSize({width:375,height:740})
 assert.ok(await owner.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth))
 await owner.setViewportSize({width:1200,height:850})
 await owner.locator('.alertSettings summary').click()
 await owner.waitForSelector('.alertSettings code:text("RESEND_API_KEY")')
 await owner.locator('.alertSettings summary').click()
 await owner.getByText('All 1',{exact:true}).click()
 owner.on('dialog',d=>d.accept())
 async function approve(credit){
 const card=owner.locator('.reviewList section').filter({hasText:'PENDING'}).first()
 await card.locator('input').first().fill(credit)
 await card.locator('input[type=date]').fill(new Date(Date.now()-86400000).toISOString().slice(0,10))
 await owner.fill('.transferSearch','NoSuchBuyer')
 assert.equal(await owner.locator('.reviewList section').count(),0)
 await owner.fill('.transferSearch','test buyer')
 assert.equal(await card.locator('input').first().inputValue(),credit)
 await owner.fill('.transferSearch','')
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
 assert.equal((await owner.request.post(root+'api/orders',{headers:{Authorization:'Bearer DF4.'+'b'.repeat(64)},data:{action:'cancel',id}})).status(),404)
 buyer.on('dialog',d=>d.accept())
 await buyer.click('.cancelPlan')
 await buyer.waitForSelector('.activeMark:text("Cancelled")')
 await buyer.reload()
 await buyer.click('.top .upgrade')
 await buyer.waitForSelector('.activeMark:text("Cancelled")')
 await owner.getByText('Refresh',{exact:true}).click()
 await owner.waitForSelector('.termDates dt:text("Cancelled by customer")')
 await owner.getByText('Cancelled 1',{exact:true}).click()
 await owner.waitForSelector('.termDates dd:text("Test Buyer")')
 await owner.getByText('All 1',{exact:true}).click()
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
 await buyer.waitForSelector('.cancelPlan')
 const db=createClient({url:'file:'+join(dir,'orders.db').replaceAll('\\','/')})
 const terms=(await db.execute('select id,expiry from billing_orders order by expiry')).rows
 assert.equal(terms[1].expiry,nextMonth(terms[0].expiry))
 await db.execute({sql:'update billing_orders set expiry=? where id=?',args:[Date.now()-10000,id]})
 await db.execute({sql:'update billing_orders set expiry=? where id=?',args:[Date.now()+86400000,terms[1].id]})
 await owner.getByText('Refresh',{exact:true}).click()
 await owner.waitForSelector('.termBadge.expiring')
 await db.execute({sql:'update billing_orders set expiry=? where id=?',args:[Date.now()-1000,terms[1].id]})
 db.close()
 await owner.getByText('Refresh',{exact:true}).click()
 await owner.waitForSelector('.termBadge.expired')
 assert.equal(await buyer.evaluate(async()=>await fetch('/api/pro').then(r=>r.status)),403)
 console.log('Passed cancellation, history, expiry warning and automatic cutoff')
 console.log('Passed SQLite persistence across restart, mobile transfer, pending, authorization, receipt, duplicate and renewal checks')
}finally{
 store.kill()
 await browser?.close()
}
