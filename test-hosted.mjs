import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'

const target=process.argv[2]
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage()
 page.setDefaultTimeout(12000)
 if(!target){
  await page.route('https://example.test/**',async route=>{
   const path=new URL(route.request().url()).pathname
   assert.ok(!path.startsWith('/api/'),'Unexpected API request: '+path)
   const file=path==='/'?'/index.html':path
   if(!/^\/[\w.-]+$/.test(file))return route.fulfill({status:404,body:'Not found'})
   return route.fulfill({path:'public'+file})
  })
 }
 const response=await page.goto(target||'https://example.test/')
 assert.equal(response.status(),200)
 await page.waitForSelector('.card')
 assert.equal(await page.locator('.card').count(),20)
 assert.equal(await page.locator('[data-act="login"],[data-act="account"],#account').count(),0)
 await page.click('.card [data-act="use:9"]')
 await page.waitForSelector('dialog.setup select[name=design]')
 assert.equal(await page.inputValue('dialog.setup select'),'9')
 await page.fill('dialog [name=name]','Preview Test')
 await page.fill('dialog [name=role]','Architect')
 await page.click('dialog .primary')
 await page.waitForSelector('#saved:text("On this device")')
 await page.click('[data-act="open:Links"]')
 const picker=page.waitForEvent('filechooser')
 await page.click('[data-act=pdf]')
 await (await picker).setFiles({name:'cv.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4\n%Hosted Test CV\n%%EOF')})
 await page.waitForSelector('#frame a[download="CV.pdf"]')
 await page.reload()
 await page.waitForSelector('#frame h1 b:text("Preview Test")')
 assert.ok((await page.getAttribute('#frame a[download="CV.pdf"]','href'))?.startsWith('data:application/pdf;base64,'))
 const result=page.waitForEvent('download')
 await page.click('#download')
 const html=await readFile(await (await result).path(),'utf8')
 assert.ok(html.includes('Preview Test')&&html.includes('data:image/jpeg;base64')&&html.includes('data:application/pdf;base64'))
 console.log('Passed gallery, browser draft, CV persistence, reload and HTML download')
}finally{await browser.close()}
