const words={
 'Result':['Ergebnis','النتيجة','نتیجہ'],
 'About':['Über mich','نبذة','تعارف'],
 'Skills':['Kenntnisse','المهارات','مہارتیں'],
 'Projects':['Projekte','المشاريع','پروجیکٹس'],
 'Education':['Ausbildung','التعليم','تعلیم'],
 'Contact':['Kontakt','تواصل','رابطہ'],
 'Hi, I’m':['Hallo, ich bin','مرحباً، أنا','سلام، میں ہوں'],
 'View projects':['Projekte ansehen','عرض المشاريع','پروجیکٹس دیکھیں'],
 'Get in touch':['Kontakt aufnehmen','تواصل معي','رابطہ کریں'],
 'Book a call':['Termin buchen','حجز موعد','ملاقات بک کریں'],
 'Available for work':['Verfügbar','متاح للعمل','کام کے لیے دستیاب'],
 'Download CV':['Lebenslauf laden','تحميل السيرة الذاتية','سی وی ڈاؤن لوڈ کریں'],
 'View CV':['Lebenslauf ansehen','عرض السيرة الذاتية','سی وی دیکھیں'],
 'Skills & expertise':['Fachkenntnisse','المهارات والخبرات','مہارت اور تجربہ'],
 'Featured projects':['Ausgewählte Projekte','مشاريع مختارة','منتخب پروجیکٹس'],
 'Experience':['Berufserfahrung','الخبرة','تجربہ'],
 'Additional education':['Weiterbildung','تعليم إضافي','مزید تعلیم'],
 'Services':['Leistungen','الخدمات','خدمات'],
 'Certifications':['Zertifikate','الشهادات','سرٹیفکیٹس'],
 'Achievements & awards':['Auszeichnungen','الإنجازات والجوائز','کامیابیاں اور اعزازات'],
 'Publications':['Publikationen','المنشورات','اشاعتیں'],
 'Testimonials':['Referenzen','التوصيات','تاثرات'],
 'Languages':['Sprachen','اللغات','زبانیں'],
 'Gallery':['Galerie','معرض الصور','گیلری'],
 'Blog':['Blog','المدونة','بلاگ'],
 'Roles':['Positionen','المناصب','عہدے'],
 'Selected work':['Auswahl','أعمال مختارة','منتخب کام'],
 'Portfolio':['Portfolio','معرض الأعمال','پورٹ فولیو']
}
export const language=p=>['de','ar','ur'].includes(p.language)?p.language:'en'
export const direction=p=>['ar','ur'].includes(language(p))?'rtl':'ltr'
export const translate=(p,label)=>words[label]?.[['de','ar','ur'].indexOf(language(p))]||label
export function publicUrl(value,allowParams=false){
 if(!value?.trim())return ''
 try{
 const u=new URL(value.includes('://')?value:'https://'+value)
 if(u.protocol==='https:'&&!u.username&&!u.password&&u.hostname.includes('.')&&(allowParams||(!u.search&&!u.hash)))return u.href
 }catch{}
 return ''
}
export const counter=value=>/^[a-z0-9][a-z0-9-]{0,61}$/i.test(value||'')?value:''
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
 const entries=key=>(p[key]||[]).filter(x=>x.title?.trim()).map(x=>`<div><h3>${text(x.title,x.date)}</h3>${line(x.detail)}${line(x.tech,x.outcome)}${line(x.url)}</div>`).join('')
 const cv=document.createElement('div')
 cv.id='printCV'
 cv.lang=language(p)
 cv.dir=direction(p)
 cv.innerHTML=`<h1>${esc(p.name)}</h1><strong>${esc(p.role)}</strong>${line(p.email,p.phone,p.location)}${line(p.linkedin,p.github,p.website)}${line(p.bio)}
 ${part('Skills',p.skills?.length?line(...p.skills):'')}
 ${part('Experience',entries('experience'))}
 ${part('Projects',entries('projects'))}
 ${part('Education',([p.degree,p.school,p.year].some(Boolean)?line(p.degree,p.school,p.year):'')+entries('studies'))}
 ${['certifications','awards','publications','languages'].map(k=>part(headings[k][0],entries(k))).join('')}`
 document.body.append(cv)
 try{window.print()}finally{cv.remove()}
}
