import {language,direction,translate,counter,publicUrl} from '../public/extras.js'
export function proSections(render){
 return {
 services:render('services'),
 highlights:['openSource','leadership','publications','certifications','awards','testimonials','languages'].map(render).join('')
 }
}
export function sectionFields(name,fields){
 if(name==='Services')return '<p>Describe what you offer and link to a booking page or work sample.</p>'+fields('services')+fields('testimonials')
 return ['certifications','awards','publications','languages','openSource','leadership'].map(key=>fields(key)).join('')
}
export function sharing(p,esc){
 const canonical=publicUrl(p.website)
 const title=esc(p.title||p.name||'Portfolio')
 return `<title>${title}</title><meta property="og:title" content="${title}">${p.bio?`<meta name="description" content="${esc(p.bio.slice(0,220))}">`:''}${canonical?`<link rel="canonical" href="${esc(canonical)}"><meta property="og:url" content="${esc(canonical)}">`:''}`
}
// Only exported HTTPS pages can send a page view. Never load third-party JavaScript.
export function analytics(p){
 const id=counter(p.counter)
 if(!id)return ''
 return `<aside id="visitPrompt" hidden>Allow page counts via GoatCounter? Your IP is sent to the service.<button>Allow</button><button>Decline</button></aside>
 <script>
 if(location.protocol==='https:' && navigator.doNotTrack!=='1' && !navigator.globalPrivacyControl){
 const promptBox=document.getElementById('visitPrompt')
 const key='devfolio.stats.${id}'
 function decide(choice){
 promptBox.hidden=true
 if(choice==='yes'){
 const pixel=new Image()
 pixel.referrerPolicy='no-referrer'
 pixel.src='https://${id}.goatcounter.com/count?p='+encodeURIComponent(location.pathname)
 }
 }
 let choice
 try{choice=sessionStorage.getItem(key)}catch{}
 if(choice)decide(choice)
 else{
 promptBox.hidden=false
 promptBox.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
 const value=i?'no':'yes'
 try{sessionStorage.setItem(key,value)}catch{}
 decide(value)
 })
 }
 }
 </script>`
}
export function portfolioMedia(p,esc,image){
 const photos=(p.gallery||[]).filter(x=>image(x.image))
 const posts=(p.posts||[]).filter(x=>x.title?.trim()&&x.detail?.trim()&&!x.draft)
 const gallery=photos.length?`<section id="gallery"><h3>${translate(p,'Gallery')}</h3><div class="photoGrid">${photos.map(x=>`<figure><img loading="lazy" src="${image(x.image)}" alt="${esc(x.title)}">${x.detail?`<figcaption>${esc(x.detail)}</figcaption>`:''}</figure>`).join('')}</div></section>`:''
 const blog=posts.length?`<section id="blog"><h3>${translate(p,'Blog')}</h3>${posts.map(x=>`<details class="post"><summary>${esc(x.title)}<small>${esc(x.date)}</small></summary>${image(x.image)?`<img src="${image(x.image)}" alt="" loading="lazy">`:''}<p>${esc(x.detail)}</p></details>`).join('')}</section>`:''
 return gallery+blog
}
export function printCV(p,esc,headings){
 const text=(...items)=>items.filter(Boolean).map(esc).join(' · ')
 const line=(...items)=>`<p>${text(...items)}</p>`
 const part=(name,body)=>body?`<section><h2>${translate(p,name)}</h2>${body}</section>`:''
 const entries=key=>(p[key]||[]).filter(x=>x.title?.trim()).map(x=>`<div><h3>${text(x.title,x.date)}</h3>${line(x.challenge)}${line(x.detail)}${line(x.contribution,x.tech,x.outcome)}${line(x.url,x.demoUrl,x.repository)}</div>`).join('')
 const cv=document.createElement('div')
 cv.id='printCV'
 cv.lang=language(p)
 cv.dir=direction(p)
 cv.innerHTML=`<h1>${esc(p.name)}</h1><strong>${esc(p.role)}</strong>${line(p.email,p.phone,p.location)}${line(p.linkedin,p.github,p.personalSite||p.website)}${line(p.focus,p.workMode,p.startDate)}${line(p.bio)}
 ${part('Skills',p.skills?.length?line(...p.skills):'')}
 ${part('Experience',entries('experience'))}
 ${part('Projects',entries('projects'))}
 ${part('Education',([p.degree,p.school,p.year].some(Boolean)?line(p.degree,p.school,p.year):'')+entries('studies'))}
 ${['certifications','awards','leadership','openSource','publications','languages'].map(k=>part(headings[k][0],entries(k))).join('')}`
 document.body.append(cv)
 try{window.print()}finally{cv.remove()}
}
