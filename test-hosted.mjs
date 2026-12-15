import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import handler from './api/folio.js'
const target=process.argv[2]
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage()
 page.setDefaultTimeout(12000)
 if(!target){
  delete process.env.TURSO_DATABASE_URL
  delete process.env.TURSO_AUTH_TOKEN
  await page.route('https://example.test/**',async route=>{
   const path=new URL(route.request().url()).pathname
   if(path==='/api/load')return handler({url:'/api/folio?op=load'},{
    setHeader(){},json:json=>route.fulfill({json})
   })
   const file=path==='/'?'/index.html':path
   if(!/^\/[\w.-]+$/.test(file))return route.abort()
   return route.fulfill({path:'public'+file})
  })
 }
 const response=await page.goto(target||'https://example.test/')
 assert.equal(response.status(),200)
 await page.waitForSelector('.card')
 assert.equal(await page.locator('.card').count(),20)
 await page.click('.card [data-act="use:9"]')
 await page.fill('dialog [name=name]','Preview Test')
 await page.fill('dialog [name=role]','Architect')
 await page.click('dialog .primary')
 await page.waitForSelector('#saved:text("On this device")')
 await page.reload()
 await page.waitForSelector('#frame h1 b:text("Preview Test")')
 const result=page.waitForEvent('download')
 await page.click('#publish')
 const html=await readFile(await (await result).path(),'utf8')
 assert.ok(html.includes('Preview Test')&&html.includes('data:image/jpeg;base64'))
 console.log('Passed gallery, browser draft, reload and HTML download')
}finally{await browser.close()}
