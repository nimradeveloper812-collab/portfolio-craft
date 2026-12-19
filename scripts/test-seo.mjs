import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
const domain='https://devfolio-craft.nimradev.site/'
const root=process.argv[2]||'http://127.0.0.1:3296/'
const server=process.argv[2]?null:spawn(process.execPath,['server.mjs'],{env:{...process.env,HOST:'127.0.0.1',PORT:'3296'}})
try{
 if(server)await new Promise(resolve=>server.stdout.once('data',resolve))
 const map=await(await fetch(root+'sitemap.xml')).text()
 const entries=[...map.matchAll(/<loc>(.*?)<\/loc>/g)]
 assert.equal(entries.length,4)
 for(const [,link] of entries){
 assert.ok(link.startsWith(domain))
 const response=await fetch(root+link.slice(domain.length))
 assert.equal(response.status,200)
 assert.doesNotMatch(response.headers.get('x-robots-tag')||'',/noindex/i)
 const html=await response.text()
 assert.ok(html.includes('rel="canonical" href="'+link+'"'))
 assert.match(html,/<h1>.+<\/h1>/)
 }
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage({viewport:{width:360,height:800}})
 page.setDefaultTimeout(12000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e))
 await page.goto(root+'portfolio-project-examples.html')
 assert.equal(await page.locator('article').count(),4)
 assert.ok(await page.locator('#worksheet button').isDisabled())
 const sentences=['A sample <input> failed.','I fixed the form.','I checked both cases.']
 for(const [i,value] of sentences.entries())await page.locator('textarea').nth(i).fill(value)
 assert.equal(await page.textContent('output'),sentences.join(' '))
 assert.ok(await page.locator('#worksheet button').isEnabled())
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 console.log('Passed project worksheet, plain text and mobile layout checks')
 await page.goto(root)
 await page.waitForSelector('.quickStart')
 assert.match(await page.innerText('.pitchCopy h1'),/Free portfolio\s+website builder/i)
 assert.equal(await page.locator('.card:nth-child(-n+5) .freeTier').count(),5)
 await page.click('.perks a')
 await page.waitForSelector('section .cta')
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 const choices=await page.locator('section .cta').evaluateAll(links=>links.map(a=>[a.href,a.closest('section').querySelector('h2').textContent]))
 assert.equal(choices.length,5)
 for(const [href,name] of choices){
 await page.goto(href)
 await page.waitForSelector('dialog.look[open]')
 assert.equal(await page.textContent('.lookbar strong'),name)
 await page.click('dialog [data-act^="use:"]')
 assert.match(await page.innerText('dialog select option:checked'),new RegExp(name))
 await page.goto(root+'free-portfolio-templates.html')
 }
 assert.deepEqual(errors,[])
 console.log('Passed sitemap, canonical URLs, mobile layout and all five free preview-to-builder links')
 }finally{await browser.close()}
}finally{server?.kill()}
