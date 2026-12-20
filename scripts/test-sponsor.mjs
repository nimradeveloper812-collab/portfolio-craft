import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import region from '../api/ad-region.js'

for(const country of ['PK','US','DE','GB','CH','NO','IN',undefined,'XX']){
 region({headers:{'x-vercel-ip-country':country}},{setHeader(){},end(body){
 assert.equal(JSON.parse(body).allowed,['PK','IN'].includes(country))
 }})
}
const origin='https://devfolio-craft.nimradev.site'
const server=process.argv.includes('--live')?null:spawn(process.execPath,['server.mjs'],{env:{...process.env,HOST:'127.0.0.1',PORT:'3295'}})
try{
 if(server)await new Promise(resolve=>server.stdout.once('data',resolve))
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage({viewport:{width:360,height:800}})
 page.setDefaultTimeout(30000)
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 page.on('console',msg=>{if(msg.text().includes('Content Security Policy'))errors.push(msg.text())})
 let allowed=true,requests=0,fill=true
 await page.route('**/*',async route=>{
 const url=new URL(route.request().url())
 if(url.hostname==='pagead2.googlesyndication.com'){
 requests++
 assert.equal(url.searchParams.get('client'),'ca-pub-4933513982054789')
 return route.fulfill({contentType:'application/javascript',headers:{'access-control-allow-origin':'*'},body:`window.adsbygoogle={push(){document.querySelector('ins').dataset.adStatus='${fill?'filled':'unfilled'}'}}`})
 }
 if(url.origin!==origin)return route.abort()
 if(url.pathname==='/api/ad-region')return route.fulfill({json:{allowed}})
 if(server)return route.fulfill({response:await route.fetch({url:'http://127.0.0.1:3295'+url.pathname})})
 return route.continue()
 })
 const guide=origin+'/student-portfolio-guide.html'
 const templates=origin+'/free-portfolio-templates.html'
 await page.goto(guide)
 await page.waitForSelector('.adChoice').catch(err=>{console.error(errors);throw err})
 assert.equal(requests,0)
 await page.click('[value=no]')
 await page.goto(templates)
 await page.waitForSelector('.privacyLinks button')
 assert.equal(await page.locator('.sponsor').isVisible(),false)
 assert.equal(requests,0)
 await page.click('.privacyLinks button')
 await page.click('[value=yes]')
 await page.waitForSelector('ins[data-ad-slot="5334274922"][data-ad-status=filled]',{state:'attached'})
 assert.equal(requests,1)
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 fill=false
 await page.goto(guide)
 await page.waitForSelector('ins[data-ad-status=unfilled]',{state:'attached'})
 assert.equal(await page.locator('.sponsor').isVisible(),false)
 allowed=false
 await page.goto(templates)
 await page.waitForLoadState('networkidle')
 assert.equal(await page.locator('.sponsor').isVisible(),false)
 assert.equal(requests,2)
 allowed=true
 await page.goto(templates)
 await page.waitForSelector('ins',{state:'attached'})
 await page.click('.privacyLinks button')
 await page.waitForSelector('.adChoice')
 assert.equal(requests,3)
 for(const path of ['/','/?edit','/#review=','/portfolio-project-examples.html','/privacy.html']){
 const r=await page.goto(origin+path)
 assert.match(r.headers()['content-security-policy'],/default-src 'self'/)
 assert.equal(await page.locator('.sponsor,script[src*="sponsor.js"],ins.adsbygoogle').count(),0)
 }
 assert.equal(requests,3)
 for(const path of ['/portfolio-about-me-examples.html','/publish-html-portfolio.html']){
 await page.goto(origin+path)
 await page.waitForSelector('.adChoice')
 const before=requests
 assert.equal(await page.locator('.sponsor').count(),1)
 fill=true
 await page.click('[value=yes]')
 await page.waitForSelector('ins[data-ad-status=filled]',{state:'attached'})
 assert.equal(requests,before+1)
 assert.equal(await page.textContent('.adLabel'),'Advertisements')
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.click('.privacyLinks button')
 await page.waitForSelector('.adChoice')
 }
 assert.deepEqual(errors,[])
 console.log('Passed simulated ad requests, decline, consent reset, regional exclusion, mobile, unfilled ads and ad-free routes')
 }finally{await browser.close()}
}finally{server?.kill()}
