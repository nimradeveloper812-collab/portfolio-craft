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
 assert.equal(entries.length,6)
 assert.equal(new Set(entries.map(m=>m[1])).size,6)
 assert.ok((await (await fetch(root+'robots.txt')).text()).includes('Sitemap: '+domain+'sitemap.xml'))
 assert.equal((await (await fetch(root+'ads.txt')).text()).trim(),'google.com, pub-4933513982054789, DIRECT, f08c47fec0942fa0')
 const titles=new Set(),descriptions=new Set()
 for(const [,link] of entries){
 assert.ok(link.startsWith(domain))
 const response=await fetch(root+link.slice(domain.length))
 assert.equal(response.status,200)
 assert.doesNotMatch(response.headers.get('x-robots-tag')||'',/noindex/i)
 const html=await response.text()
 assert.ok(html.includes('rel="canonical" href="'+link+'"'))
 assert.match(html,/<h1>.+<\/h1>/)
 const title=html.match(/<title>(.+?)<\/title>/)[1],description=html.match(/name="description" content="(.+?)"/)[1]
 assert.ok(title&&description&&!titles.has(title)&&!descriptions.has(description))
 titles.add(title);descriptions.add(description)
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
 if(link===domain)assert.ok(schema['@graph'].some(item=>item['@type']==='WebSite'))
 else assert.equal(schema.itemListElement.at(-1).item,link)
 assert.ok(html.includes('property="og:url" content="'+link+'"'))
 }
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage({viewport:{width:360,height:800}})
 page.setDefaultTimeout(30000)
 await page.route('**/api/ad-region',route=>route.fulfill({json:{allowed:false}}))
 for(const [,url] of [...entries,[null,domain+'privacy.html']]){
 await page.goto(root+url.slice(domain.length),{waitUntil:'domcontentloaded'})
 const credit=page.locator('footer#developer')
 assert.ok(await credit.isVisible(),url+' needs a developer footer')
 const links=await credit.locator('a').evaluateAll(items=>items.map(a=>a.href))
 assert.deepEqual(links.slice(0,2),['https://nimradev.site/','https://nimradev.site/'])
 const mail=new URL(links[2])
 assert.equal(mail.origin,'https://mail.google.com')
 assert.equal(mail.searchParams.get('to'),'nimra.developer.8122005@gmail.com')
 assert.equal(links[3],'https://nimradev.site/contact.html')
 assert.ok(await credit.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 }
 await page.goto(root+'?edit')
 await page.waitForSelector('body:not(.loading)')
 assert.equal(await page.locator('#developer').isVisible(),false)
 console.log('Passed public developer credit, contact links and editor visibility checks')
 const errors=[]
 page.on('pageerror',e=>errors.push(e))
 for(const width of [360,1280]){
 await page.setViewportSize({width,height:800})
 for(const path of ['portfolio-about-me-examples','publish-html-portfolio']){
 await page.goto(root+path+'.html',{waitUntil:'domcontentloaded'})
 assert.equal(await page.locator('.crumbs').count(),1)
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 }
 await page.setViewportSize({width:360,height:800})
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
 assert.equal(await page.locator('.guideLibrary a').count(),4)
 assert.ok(await page.locator('.guideLibrary a').evaluateAll(nodes=>nodes.every(a=>a.scrollWidth<=a.clientWidth+1)))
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
