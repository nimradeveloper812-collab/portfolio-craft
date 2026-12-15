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
 ['Poster','Poster','Creative','Art direction']
].map(([layout,title,category,description,theme='Light',font='Modern'])=>({layout,title,category,description,theme,font}))
const order=[9,1,10,11,5,12,3,13,14,15,6,16,17,0,7,18,2,19,8,4]
let category='All templates', term=''
const categories=['All templates','Developer','Creative','Data & AI','Minimal','Business','Saved']
const saved=new Set()
try{for(const name of JSON.parse(localStorage.getItem('devfolio.favorites')||'[]'))saved.add(name)}catch{}
export function visibleStyles(){
 return order.filter(i=>{
 const s=styles[i]
 return (category===categories[0]||category===s.category||category==='Saved'&&saved.has(s.layout))&&[s.title,s.category,s.description].join(' ').toLowerCase().includes(term.trim().toLowerCase())
 })
}
function filter(){
 const active=visibleStyles()
 document.querySelectorAll('.card').forEach(el=>el.hidden=!active.includes(+el.dataset.index))
 document.querySelectorAll('.categories button').forEach((el,i)=>el.setAttribute('aria-pressed',categories[i]===category))
 $('.noResults').hidden=!!active.length
 $('.noResults p').textContent=category==='Saved'&&!saved.size?'Tap the heart on a template to save it here.':'No templates match this search.'
 $('.resultCount').textContent=active.length+(active.length===1?' template':' templates')
}
function heart(i){
 const selected=saved.has(styles[i].layout)
 return `<button class="heart" data-favorite="${i}" aria-label="Save ${styles[i].title}" aria-pressed="${selected}">${I('heart',18)}</button>`
}
const $=s=>document.querySelector(s)
const faq=[
 ['Do I need coding experience?', 'No. Enter your details, choose your skills and add your projects. Devfolio builds the page as you type.'],
 ['What if I don’t have work experience?', 'Use a semester project, a class assignment or a personal experiment. Describe the problem, your contribution and the tools you used. Empty sections stay hidden.'],
 ['Can I change my template later?', 'Yes. Open Design in the editor to switch layouts, colors and typography. Your projects, skills and links stay in place.'],
 ['How do I share my portfolio?', 'Download a single HTML file to send or upload to a web host. Publish creates a link on the server running Devfolio. A link on localhost only works on your own device.']
]
const cta=(text,action='begin')=>`<button class="primary" data-act="${action}">${text}${I('next',19)}</button>`
const previews=new ResizeObserver(entries=>entries.forEach(({target,contentRect})=>{
 target.firstElementChild.style.transform='scale('+contentRect.width/1000+')'
}))
export function home({brand,user,render}){
 const root=$('#home')
 const start=user.draft?'Continue editing':'Choose template'
 const create=user.draft?'Continue editing':'Choose a template'
 const cards=order.map(i=>{
 const style=styles[i]
 return `<div class="card" data-index="${i}">
 <button class="example" data-act="look:${i}" aria-label="Preview ${style.title}">
 <div class="mini" inert><div class="canvas">${render(style,i)}</div></div>
 <span class="overlay">${I('eye')} Preview</span></button>
 <div class="cardInfo"><div><h3>${style.title}</h3><p>${style.description}</p></div>${heart(i)}<button class="useCard" data-act="use:${i}" aria-label="Use ${style.title} template">Use template ${I('next',15)}</button></div></div>`
 }).join('')
 root.innerHTML=`<div class="top"><div class="wrap">
 <a class="brand" href="#top">${brand}</a>
 <nav><a href="#templates">Templates</a><a href="#how">How it works</a><a href="#faq">FAQ</a></nav>
 <div class="join">${user.browserOnly?'':`<button data-act="${user.email?'account':'login'}">${user.email?'Account':'Sign in'}</button>`}${cta(start)}<button class="hamb" aria-label="Navigation" data-act="nav">${I('menu')}</button></div>
 </div></div>
 <section class="collection" id="top"><div class="wrap" id="templates">
 <div class="pitch"><div><h1>Portfolio templates</h1>
 <p>Pick a design, add your skills and projects, and publish without writing code.</p></div>
 <label class="find">${I('search')}<input type="search" placeholder="Search templates" aria-label="Search templates"></label></div>
 <div class="filterRow"><div class="categories">${categories.map((x,i)=>`<button data-group="${i}">${i===0?I('grid',16):i===6?I('heart',16):''}${x}</button>`).join('')}</div><span class="resultCount" aria-live="polite"></span></div>
 <div class="catalog">${cards}</div>
 <div class="noResults" hidden><p></p><button data-group="0" class="outline">Show all templates</button></div>
 </div></section>
 <section id="how" class="wrap info">
 <h2>Build your portfolio in three steps</h2>
 <div class="guide">
 ${[['grid','Choose a template','Preview each design on a phone or desktop. Pick the layout that fits your work.'],['profile','Add your details','Describe your experience, services and achievements. Add work samples and a CV.'],['download','Share your website','Download your portfolio as a single file or publish it on your Devfolio server.']].map(([icon,title,desc],i)=>`<div>${I(icon,24)}<h3>${i+1}. ${title}</h3><p>${desc}</p></div>`).join('')}
 </div>${cta(create)}
 </section>
 <section id="faq" class="wrap info"><h2>Frequently asked questions</h2>${faq.map(([q,a])=>`<details><summary>${q}${I('plus')}</summary><p>${user.browserOnly&&q.includes('share')?'Choose Download to save a standalone HTML file. Send the file or upload it to a web host. Your draft stays in this browser.':a}</p></details>`).join('')}</section>
 <div class="wrap end"><a class="brand" href="#top">${brand}</a><a href="#templates">Templates</a><a href="#how">How it works</a><a href="#faq">FAQ</a></div>`
 root.querySelectorAll('.mini').forEach(node=>previews.observe(node))
 const search=$('.find input')
 search.value=term
 search.oninput=()=>{term=search.value;filter()}
 filter()
 root.onclick=e=>{
 if(e.target.closest('a,button:not(.hamb)'))$('.top').classList.remove('show')
 const group=e.target.closest('[data-group]'),fav=e.target.closest('[data-favorite]')
 if(group){
 category=categories[+group.dataset.group]
 if(group.closest('.noResults'))term=search.value=''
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
