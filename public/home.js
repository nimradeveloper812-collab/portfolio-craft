import {pricing,active,paid,badge} from '/plans.js'
import {icon as I} from '/icons.js'
export const styles=[
 ['Portrait','Studio','Minimal','Editorial portrait','Sand','Classic'],
 ['Code','Developer','Developer','Software engineering'],
 ['Prism','Prism','Creative','Creative development'],
 ['Horizon','Horizon','Minimal','Full-width photography','Light','Classic'],
 ['Terminal','Terminal','Developer','Command line','Dark'],
 ['Bento','Bento','Data & AI','Modular cards'],
 ['Flux','Flux','Creative','Project showcase'],
 ['Atlas','Atlas','Data & AI','Data dashboard','Dark'],
 ['Resume','Folio CV','Minimal','Two-column résumé'],
 ['Form','Forma','Creative','Architecture & interiors','Light','Classic'],
 ['Executive','Executive','Business','Consulting & strategy'],
 ['Petal','Petal','Creative','Floral & event design','Sand','Classic'],
 ['Press','Byline','Minimal','Writers & editors','Light','Classic'],
 ['Lens','Contact Sheet','Creative','Photo collection','Dark'],
 ['Mentor','Mentor','Business','Coaching & education'],
 ['Vault','Index','Minimal','Project directory'],
 ['Pulse','Pulse','Business','Fitness & wellness','Dark'],
 ['Brief','Chambers','Business','Legal & advisory','Light','Classic'],
 ['Lab','Research','Data & AI','Academic publications'],
 ['Poster','Poster','Creative','Art direction'],
 ['Orbit','Orbit','Developer','Cloud engineering','Dark'],
 ['Pocket','Pocket','Creative','Mobile app design'],
 ['Signal','Signal','Data & AI','Data science'],
 ['Column','Column','Business','Product management'],
 ['Vista','Vista','Minimal','UX research','Light','Classic'],
 ['Blueprint','Blueprint','Developer','Systems engineering','Dark'],
 ['Folio','Monograph','Minimal','Editorial case studies','Sand','Classic'],
 ['Facet','Facet','Creative','Visual product design'],
 ['Ledger','Ledger','Business','Financial analysis'],
 ['Vector','Vector','Data & AI','Machine learning','Dark']
].map(([layout,title,category,description,theme='Light',font='Modern'])=>({layout,title,category,description,theme,font}))
const order=[0,1,5,8,10,25,9,26,27,28,29,20,21,22,23,24,11,3,12,13,14,15,6,16,17,7,18,2,19,4]
let category='All templates', term='',tier='',expanded=false
const featuredCount=6
const thumbnails={Portrait:'studio',Code:'developer',Bento:'bento',Resume:'folio-cv',Executive:'executive'}
const interests={
 Portrait:'designer ux ui design creative photography',
 Code:'frontend backend web development software programming coding github',
 Bento:'data analyst analytics machine learning ai dashboard',
 Resume:'student internship graduate fresher first job resume cv education',
 Executive:'business consultant freelancer professional'
}
const simplify=value=>value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase()

const categories=['All templates','Developer','Creative','Data & AI','Minimal','Business','Saved']
const saved=new Set()
try{for(const name of JSON.parse(localStorage.getItem('devfolio.favorites')||'[]'))saved.add(name)}catch{}
export function visibleStyles(){
 const words=simplify(term).split(/\s+/).filter(word=>!['portfolio','template','templates'].includes(word))
 return order.filter(i=>{
 const s=styles[i]
 return (!tier||(tier==='pro')===paid(s.layout))&&(category===categories[0]||category===s.category||category==='Saved'&&saved.has(s.layout))&&words.every(word=>simplify([s.title,s.category,s.description,interests[s.layout],paid(s.layout)?'pro':'free'].join(' ')).includes(word))
 })
}
function filter(){
 const active=visibleStyles()
 const showPager=!term.trim()&&!tier&&category===categories[0]&&active.length>featuredCount
 const shown=showPager&&!expanded?active.slice(0,featuredCount):active
 document.querySelectorAll('.card').forEach(el=>el.hidden=!shown.includes(+el.dataset.index))
 const toggle=$('.moreDesigns')
 toggle.hidden=!showPager
 toggle.setAttribute('aria-expanded',String(expanded))
 toggle.innerHTML=(expanded?'Show fewer templates':'Show all '+active.length+' templates')+I(expanded?'up':'south',17)
 $('.designSummary').textContent=showPager&&!expanded?'5 free templates and 25 Pro designs':''
 document.querySelectorAll('.categories button,.savedList').forEach(el=>el.setAttribute('aria-pressed',categories[+el.dataset.group]===category))
 $('.savedList b').textContent=saved.size||''
 $('.noResults').hidden=!!active.length
 $('.noResults p').textContent=category==='Saved'&&!saved.size?'Tap the heart on a template to save it here.':'No templates match this search.'
 $('.catalogHead span').textContent=active.length+(active.length===1?' design':' designs')
 $('.resultCount').textContent=active.length+(active.length===1?' template':' templates')
}
function heart(i){
 const selected=saved.has(styles[i].layout)
 return `<button class="heart" data-favorite="${i}" aria-label="Save ${styles[i].title}" aria-pressed="${selected}">${I('heart',18)}</button>`
}
const $=s=>document.querySelector(s)
const faq=[
 ['Can I download my portfolio website for free?', 'Yes. Choose Studio, Developer, Bento, Folio CV or Executive and select Download. You get a single HTML file with Devfolio branding. Open it in a browser to review it offline.'],
 ['How do I get a public portfolio link?', 'Download your site, rename the file index.html and upload it to a static website host. Your host provides the public link. The address of the Devfolio editor opens a local draft and cannot be shared as your portfolio.'],
 ['Can I edit my portfolio on another device?', 'In Settings, choose Save backup. On your other device, use Restore backup at the bottom of this page and select the JSON file. Keep backups private. They include drafts and attachments, and do not transfer a Pro license.'],
 ['What can I build for free?', 'Personalize 5 designs with your projects, skills, education, experience, contact details and CV. Free downloads include a Devfolio credit. The other 25 designs are sample previews until Pro is approved.'],
 ['What happens to my Pro sections when my plan ends?', 'Your draft keeps your services, testimonials, highlights, gallery and blog. These sections stay hidden on Free. Renew Pro to edit or export them again. Save a private backup before switching devices.'],
 ['How does Pro work?', 'Transfer PKR 553 to Meezan Bank and enter the name on the sending account and confirm the date here. We review your payment within 24 hours. Once approved, Pro unlocks in this browser for one month. Renewal is manual.'],
 ['Can I get a receipt or request a refund?', 'For new payments, open Manage Pro after activation to download your receipt. Contact support with your order number for a refund request. We review each request individually.'],
 ['How do I cancel Pro?', 'Open Manage Pro in the browser you used for payment, select Cancel subscription and confirm. You keep Pro until the date shown. Renewals are manual and there are no automatic charges.'],
 ['What happens when Pro expires?', 'Existing downloads still work. Your draft stays in the same browser. Switch to a free template for a basic export or renew for all Pro features. Contact support if you change devices.'],
 ['Can I use a custom domain?', 'Yes. Download your website, rename it index.html and upload it to a static host. Connect your domain there. With Pro you can also set a canonical URL in Settings before export. Hosting and domain registration are separate.'],
 ['How do I create a PDF résumé?', 'With Pro, open Links or Settings, choose Print / Save PDF and select Save as PDF in your print dialog.'],
 ['Do I need coding experience?', 'No. Enter your details, choose your skills and add your projects. Devfolio builds the page as you type.'],
 ['What if I don’t have work experience?', 'Use a semester project, a class assignment or a personal experiment. Describe the problem, your contribution and the tools you used. Empty sections stay hidden.'],
 ['Can I change my template later?', 'Yes. Open Design in the editor to switch layouts, colors and typography. Your projects, skills and links stay in place.'],
 ['Where is my work saved?', 'Your draft, photos and CV stay in this browser. Anyone using the same browser profile can view the draft. Clearing site data removes it.'],
 ['How do I share my portfolio?', 'Choose Download to save your website as a single HTML file. Send it directly or upload it to a web host for a public link.']
]
const cta=(text,action='begin')=>`<button class="primary" data-act="${action}">${text}${I('next',19)}</button>`
const previews=new ResizeObserver(entries=>entries.forEach(({target,contentRect})=>{
 target.firstElementChild.style.transform='scale('+contentRect.width/1000+')'
}))
let catalogObserver
export function home({brand,hasDraft,render,begin}){
 catalogObserver?.disconnect()
 const root=$('#home')
 const miniature=(...args)=>render(...args).replaceAll('<h1>','<df-title>').replaceAll('</h1>','</df-title>')
 const start=hasDraft?'Continue editing':'Start building'
 const cards=order.map(i=>{
 const style=styles[i]
 return `<div class="card" data-index="${i}">
 <button class="example" data-act="look:${i}" aria-label="Preview ${style.title}">
 <div class="mini" inert data-nosnippet><div class="canvas"></div></div>
 ${paid(style.layout)?badge:'<span class="tier freeTier">Free</span>'}<span class="overlay">${I('eye')} Preview</span></button>
 <div class="cardInfo"><div><h3>${style.title}</h3><p>${style.description}</p></div>${heart(i)}<button class="useCard" data-act="use:${i}" aria-label="Use ${style.title} template">${paid(style.layout)&&!active()?'Get Pro':'Use template'} ${I('next',15)}</button></div></div>`
 }).join('')
 root.innerHTML=`<div class="top"><div class="wrap">
 <a class="brand" href="#top">${brand}</a>
 <nav><a href="#templates">Templates</a><a href="#features">Features</a><a href="#pricing">Pricing</a><a href="#guides">Guides</a><a href="#faq">FAQ</a></nav>
 <div class="join"><button class="savedList" data-group="6" aria-label="Saved templates">${I("heart",18)}<span>Saved</span><b></b></button><button data-act="upgrade" class="upgrade">${I('spark',16)} ${active()?'Pro':'Get Pro'}</button>${cta(start)}<button class="hamb" aria-label="Navigation" data-act="nav">${I('menu')}</button></div>
 </div></div>
 <section class="welcome" id="top"><div class="wrap introGrid">
 <div class="pitchCopy">
 <div class="kicker"><span>${I('spark',15)}</span> For students and developers</div>
 <h1>Free portfolio <br><em>website builder</em></h1>
 <p>Choose a template, add your projects and download a complete HTML website. Preview it on your phone or desktop as you build.</p>
 ${hasDraft?`<div class="resumeDraft">${cta('Continue editing')}<a href="#templates">Explore designs ${I('south',16)}</a></div>`:`<form class="quickStart">${I('profile',20)}<input type="text" maxlength="80" autocomplete="name" placeholder="Try your name in the preview" aria-label="Preview your name"><button type="submit" class="primary">Start free ${I('next',17)}</button></form>`}
 <div class="perks"><span>${I('check',15)} <a href="/free-portfolio-templates.html">5 free templates</a></span><span>${I('check',15)} No sign-up</span><span>${I('check',15)} No coding</span></div>
 </div>
 <div class="showcase" data-nosnippet>
 <div class="window">
 <div class="windowBar"><i></i><i></i><i></i><span>${I('globe',12)} <b>Alex Morgan</b></span>${I('expand',15)}</div>
 <button class="showDemo" data-act="demo:1" aria-label="Preview Developer example"><div class="mini" inert><div class="canvas">${miniature(styles[1],1)}</div></div></button>
 </div>
 <div class="demoNav" aria-label="Example templates">${[1,0,5,22].map((i,j)=>`<button aria-pressed="${!j}" data-demo="${i}"><i></i>${styles[i].title}${paid(styles[i].layout)?I('spark',12):''}</button>`).join('')}</div></div>
 </div></section>
 <section class="collection"><div class="wrap" id="templates">
 <div class="catalogHead"><h2>Portfolio templates</h2><span>30 designs</span><button class="finder" data-act="finder">${I("spark",16)} Help me choose</button><div class="tierFilter">${[['','All'],['free','Free'],['pro','Pro']].map(([v,x])=>`<button data-tier="${v}" aria-pressed="${tier===v}">${x}</button>`).join('')}</div></div>
  <div class="filterRow"><div class="categories">${categories.slice(0,6).map((x,i)=>`<button data-group="${i}">${i===0?I('grid',16):''}${x}</button>`).join('')}</div><span class="resultCount" aria-live="polite"></span>
 <label class="find">${I('search',18)}<input type="search" placeholder="Search templates" aria-label="Search templates" aria-keyshortcuts="/"><kbd>/</kbd></label></div>
 <div class="catalog" id="designs">${cards}</div>
 <div class="designFooter"><span class="designSummary"></span><button class="moreDesigns outline" aria-controls="designs" type="button"></button></div>
 <div class="noResults" hidden><p></p><button data-group="0" class="outline">Show all templates</button></div>
 </div></section>
 ${pricing()}
 <section class="wrap info" id="features"><h2>What you can add to your portfolio</h2><p class="featureSummary">All five free templates include project case studies, a CV attachment and contact links. Pro adds the gallery, blog, booking, PDF creation, public URL settings and analytics.</p>
 <div class="guide">${[['media','Photo gallery','Show your process with sketches, photos and screenshots.'],['content','Personal blog','Write articles and share how you solved a problem.'],['calendar','Book a call','Invite visitors to schedule time through your calendar link.'],['download','PDF résumé','Create a clean CV from the same details as your website.'],['globe','Portfolio languages','Choose English, Urdu, Arabic or German section headings on both plans.'],['chart','Optional analytics','Connect your own GoatCounter account for visitor-approved page counts.']].map(([icon,title,copy])=>`<div>${I(icon,24)}<h3>${title}</h3><p>${copy}</p></div>`).join('')}</div></section>
 <section id="how" class="wrap info">
 <h2>Build your portfolio in three steps</h2>
 <div class="guide">
 ${[['grid','Choose a template','Preview each design on a phone or desktop. Pick the layout that fits your work.'],['profile','Add your details','Describe your experience, services and achievements. Add work samples and a CV.'],['download','Share your website','Download one HTML file with your photos and CV included. Share it directly or upload it to a web host.']].map(([icon,title,desc],i)=>`<div>${I(icon,24)}<h3>${i+1}. ${title}</h3><p>${desc}</p></div>`).join('')}
 </div>${cta(start)}
 </section>
 <section class="wrap info" id="guides"><h2>Portfolio guides for students</h2>
 <div class="guideLibrary">
 ${[
 ['student-portfolio-guide','First portfolio','Build a portfolio without work experience','See how to turn a class assignment into evidence of your skills.'],
 ['computer-science-portfolio-examples','Student examples','See three computer science portfolios','Compare a frontend project, a data analysis and a QA test with matching free templates.'],
 ['portfolio-about-me-examples','About me','Write a short portfolio bio','Compare four examples for developers, analysts, designers and testers.'],
 ['portfolio-project-examples','Project worksheet','Describe a project in three sentences','Write about the problem, your contribution and how you checked the result.'],
 ['publish-html-portfolio','Publishing','Turn your HTML file into a public link','Prepare your upload folder, test the live site and update it later.'],
 ['portfolio-checklist','Before you apply','Check your portfolio for an internship','Test your links, CV and project evidence with an interactive ten-point checklist.']
 ].map(([path,label,title,description])=>`<a href="/${path}.html"><span>${label}${I('arrow',17)}</span><h3>${title}</h3><p>${description}</p></a>`).join('')}
 </div></section>
 <section id="faq" class="wrap info"><h2>Frequently asked questions</h2>${faq.map(([q,a])=>`<details><summary>${q}${I('plus')}</summary><p>${a}</p></details>`).join('')}</section>
 <div class="wrap end"><a class="brand" href="#top">${brand}</a><a href="#templates">Templates</a><a href="#pricing">Pricing</a><a href="#guides">Guides</a><a href="/privacy.html">Privacy</a><button data-act="restore">${I('upload',15)} Restore backup</button><a href="mailto:nimra.developer.8122005@gmail.com">Support ${I('arrow',14)}</a><a href="#top" aria-label="Back to top">${I('up',17)}</a></div>`
 catalogObserver=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
 if(!isIntersecting||!target.isConnected)continue
 catalogObserver.unobserve(target)
 const i=Number(target.dataset.index)
 const thumbnail=thumbnails[styles[i].layout]
 if(thumbnail){
 const image=new Image()
 image.alt=''
 image.decoding='async'
 image.fetchPriority='low'
 image.src='/template-'+thumbnail+'.jpg'
 image.className='designShot'
 image.onerror=()=>{
 if(!target.isConnected)return
 image.remove()
 target.querySelector('.canvas').innerHTML=miniature(styles[i],i)
 fitMiniatures(target)
 }
 target.querySelector('.mini').append(image)
 continue
 }
 target.querySelector('.canvas').innerHTML=miniature(styles[i],i)
 fitMiniatures(target)
 }
 },{rootMargin:'180px 0px'})
 root.querySelectorAll('.card').forEach(card=>catalogObserver.observe(card))
 fitMiniatures(root.querySelector('.showcase'))
 const menu=$('.hamb')
 const links=[...root.querySelectorAll('.top nav a')]
 const sections=links.map(link=>[link,document.getElementById(link.hash.slice(1))]).filter(([,section])=>section)
 let selected
 window.onscroll=()=>{
 if(!document.body.classList.contains('landing'))return
 let current,nearest=-Infinity
 for(const [link,section] of sections){
 const top=section.getBoundingClientRect().top
 if(top<=115&&section.getBoundingClientRect().bottom>115&&top>nearest){current=link;nearest=top}
 }
 if(current===selected)return
 selected?.removeAttribute('aria-current')
 current?.setAttribute('aria-current','location')
 selected=current
 }
 window.onscroll()
 const closeMenu=()=>{
 $('.top').classList.remove('show')
 menu.setAttribute('aria-expanded','false')
 }
 root.onkeydown=e=>{
 if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}
 }
 const trial=$('.quickStart'),preview=$('.showDemo')
 let chosen=1
 function demoPreview(){
 const name=trial?.querySelector('input').value.trim()||''
 const canvas=preview.querySelector('.canvas')
 canvas.innerHTML=miniature(styles[chosen],chosen,paid(styles[chosen].layout)&&!active()?'':name)
 $('.windowBar b').textContent=canvas.querySelector('df-title b')?.textContent||styles[chosen].title
 preview.dataset.act='demo:'+chosen
 preview.setAttribute('aria-label','Preview '+styles[chosen].title+' example')
 }
 if(trial){
 trial.oninput=demoPreview
 trial.onsubmit=e=>{e.preventDefault();begin(chosen)}
 }
 const search=$('.find input')
 search.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();term=search.value='';filter();search.blur()}}
 search.value=term
 search.oninput=()=>{term=search.value;filter()}
 filter()
 $('.moreDesigns').onclick=()=>{
 expanded=!expanded
 filter()
 const card=expanded?$('.catalog .card:nth-child('+(featuredCount+1)+') .example'):$('.catalogHead .finder')
 card.focus({preventScroll:true})
 card.scrollIntoView({block:'center'})
 }
 root.onclick=e=>{
 if(e.target.closest('a[href="#templates"]')){
 category=categories[0];term=search.value='';tier=''
 root.querySelectorAll('[data-tier]').forEach(b=>b.setAttribute('aria-pressed',!b.dataset.tier))
 filter()
 }
 if(!e.target.closest('.hamb'))closeMenu()
 const pick=e.target.closest('[data-tier]')
 if(pick||e.target.closest('.noResults button,.savedList')){
 tier=pick?.dataset.tier||''
 root.querySelectorAll('[data-tier]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tier===tier))
 filter()
 }
 const demo=e.target.closest('[data-demo]')
 if(demo){
 chosen=+demo.dataset.demo
 demoPreview()
 if(trial)trial.querySelector('button').innerHTML=(paid(styles[chosen].layout)&&!active()?'Get Pro':'Start free')+I('next',17)
  root.querySelectorAll('[data-demo]').forEach(b=>b.setAttribute('aria-pressed',b===demo))
 }
 const group=e.target.closest('[data-group]'),fav=e.target.closest('[data-favorite]')
 if(group){
 category=categories[+group.dataset.group]
 if(group.matches('.savedList')){
 if(group.getAttribute('aria-pressed')==='true')category=categories[0]
 $('.filterRow').scrollIntoView({block:'start'})
 }
 if(group.closest('.noResults')||group.matches('.savedList'))term=search.value=''
 filter()
 }
 if(fav){
 const key=styles[+fav.dataset.favorite].layout
 if(saved.has(key))saved.delete(key);else saved.add(key)
 try{localStorage.setItem('devfolio.favorites',JSON.stringify([...saved]))}catch{}
 fav.setAttribute('aria-pressed',saved.has(key))
 filter()
 }
 }
}
export function fitMiniatures(root){
 root.querySelectorAll('.mini').forEach(node=>previews.observe(node))
}
