import {contactDetails,contactIssue,profileLink,webLink} from './contacts.js'
import {monitor,review} from './orders.js'
import {active,account,activate,watchMembership,checkout,paid,savedLicense,badge} from '/plans.js'
import {language,direction,translate,publicUrl,counter} from '/extras.js'
import {browserDraft} from '/draft.js'
import {professionalLayout,demoData} from '/layouts.js'
import {home,styles,fitMiniatures,visibleStyles} from '/home.js'
import {icon as I} from '/icons.js'
const $=s=>document.querySelector(s)
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const sample={title:"My Portfolio",name:'Maya Chen',role:'Frontend Developer',photo:'/maya.jpg',location:'San Francisco, CA',bio:'Computer science student building responsive websites and web apps with React and JavaScript.',available:true,email:'maya@example.com',github:'',linkedin:'',dribbble:'',theme:'Light',font:'Modern',layout:'Code',radius:14,degree:'BS Computer Science',school:'San Francisco State University',year:'2027',skills:['HTML','CSS','JavaScript','React','Tailwind CSS','Git'],projects:[{title:'StudyFlow',detail:'A study planner for tracking assignments and deadlines across courses.',tech:'React, Tailwind CSS',demo:'study'},{title:'Skycast',detail:'A weather dashboard with city search and five-day forecasts.',tech:'JavaScript, CSS',demo:'weather'}],experience:[]}
let p,tab='Content',section='Profile',device='desktop',past=[],future=[],timer,notice,revision=0,pending=Promise.resolve(),dirty=false
const frame=$('#frame'),dialog=$('dialog')
const url=x=>esc(webLink(x))
const image=x=>/^\/(maya|wave|orb|villa|bloom|ali|horizon|flux)\.jpg$|^data:image\/jpeg;base64,/.test(x)?esc(x):''
const btn=(act,icon,text='',cls='',title=text||act)=>`<button type="button" class="${cls}" data-act="${act}" title="${esc(title)}">${I(icon)}${text}</button>`
function toast(msg){$('#toast').textContent=msg;clearTimeout(notice);notice=setTimeout(()=>$('#toast').textContent='',3400)}
const tracks={
 'Software Engineer':['JavaScript','Python','Java','C++','SQL','Git','REST APIs','Testing'],
 'Computer Science Student':['Python','C++','Data structures','Algorithms','SQL','Git'],
 'Web Developer':['HTML','CSS','JavaScript','React','Node.js','Git'],
 'Architect':['Architecture','Interiors','AutoCAD','SketchUp'],
 'Consultant':['Strategy','Research','Project management','Communication'],
 'Photographer':['Photography','Lightroom','Photo editing'],
 'Graphic Designer':['Branding','Illustration','Typography','Photoshop'],
 'Writer':['Writing','Copywriting','Editing','SEO'],
 'Teacher':['Teaching','Lesson planning','Mentoring','Public speaking'],
 'Marketing Manager':['Marketing','Social media','Analytics','Content strategy'],
 'Accountant':['Accounting','Excel','Bookkeeping','Financial reporting'],
 'Frontend Developer':['HTML','CSS','JavaScript','React','Tailwind CSS','Git'],
 'Backend Developer':['Python','Node.js','Express','SQL','Git','Docker'],
 'Full Stack Developer':['React','JavaScript','Node.js','MongoDB','SQL','Git'],
 'Data Analyst':['Excel','SQL','Python','Pandas','Power BI','Tableau'],
 'AI & ML Student':['Python','NumPy','Pandas','PyTorch','TensorFlow','Git'],
 'Mobile App Developer':['Flutter','Dart','Firebase','Kotlin','Swift','Git'],
 'UI/UX Designer':['Figma','Prototyping','Wireframing','User research'],
 'Cybersecurity Student':['Networking','Linux','Python','Security analysis'],
 'IT Support Specialist':['Networking','Windows','Linux','Troubleshooting']
}
const steps=['Profile','Skills','Projects','Career','Services','Highlights','Media','Links']
const proSteps={Services:'Services and client testimonials',Highlights:'Certifications, awards, publications and more',Media:'Photo gallery and blog'}
const skills=()=>Array.isArray(p.skills)?p.skills:[]
function mark(x){
 const badge=(color,text,ink='white')=>`<b style="background:${color};color:${ink}">${text}</b>`
 const vector=body=>`<svg width="21" height="21" viewBox="0 0 24 24">${body}</svg>`
 switch(x){
 case 'HTML':case 'CSS':return vector(`<path d="M2 2h20l-2 18-8 2-8-2z" fill="${x==='HTML'?'#ef5127':'#2068e7'}"/><path stroke="white" stroke-width="2" fill="none" d="${x==='HTML'?'M17 7H7l.5 4H16l-.6 5-3.4 1-3.5-1-.2-2':'M7 7h10l-1.5 9-3.5 1-3.5-1-.3-2M9 11h7'}"/></svg>`)
 case 'JavaScript':return badge('#ffdc22','JS','#111')
 case 'React':return vector('<circle fill="#0ac1ec" cx="12" cy="12" r="2"/>'+[0,60,120].map(a=>`<ellipse cx="12" cy="12" rx="11" ry="4" transform="rotate(${a} 12 12)" fill="none" stroke="#0ac1ec" stroke-width="1.5"/>`).join(''))
 case 'Tailwind CSS':return vector('<path fill="#0db8d5" d="M0 16q3-8 11-3t8-1q-3 8-11 3t-8 1M5 10q3-8 11-3t8-1q-3 8-11 3t-8 1"/>')
 case 'Git':return vector('<rect width="16" height="16" x="4" y="4" rx="2" transform="rotate(45 12 12)" fill="#f45232"/><path stroke="white" stroke-width="2" fill="none" d="M8 4l9 9m-5-5v9"/><circle fill="white" cx="12" cy="9" r="2"/><circle fill="white" cx="12" cy="17" r="2"/>')
 default:return badge('#275fe9',esc(x.slice(0,2).toUpperCase()))
 }
}

const collections={
 experience:['Experience','position','Job title & organization','Responsibilities and impact','Dates'],
 studies:['Additional education','qualification','Qualification & institution','Details','Year or dates'],
 services:['Services','service','Service name','What you offer'],
 certifications:['Certifications','certification','Credential & issuer','Details','Year'],
 awards:['Achievements & awards','achievement','Achievement','Details','Year'],
 publications:['Publications','publication','Publication title','Publisher or summary','Date'],
 testimonials:['Testimonials','testimonial','Name & role','Quote'],
 languages:['Languages','language','Language','Proficiency'],
 leadership:['Leadership & volunteering','activity','Role & organization','Contribution and impact','Dates'],
 openSource:['Open source','contribution','Project or community','What you contributed','Date'],
 profiles:['Other links','link','Platform or label']
}
function listFields(key){
 const [heading,noun,label,description,date]=collections[key]
 const entries=(p[key]||[]).map((item,i)=>{
 const base=key+'.'+i+'.'
 return `<div class="entry">${field(base+'title',label)}${date?field(base+'date',date):''}${description?field(base+'detail',description,'',key!=='languages'):''}${!['languages','testimonials'].includes(key)?field(base+'url','Link','https://'):''}${entryActions(key,i)}</div>`
 }).join('')
 return `<div class="listFields"><h4>${heading}</h4>${entries}${btn('add:'+key,'plus','Add '+noun,'outline')}</div>`
}
function sections(p,key){
 const entries=(p[key]||[]).filter(x=>x.title?.trim())
 if(!entries.length)return ''
 return `<section class="extras" id="${key}"><h3>${translate(p,collections[key][0])}</h3><div class="extraList">${entries.map(x=>{
 const title=url(x.url)?`<a target="_blank" rel="noopener" href="${url(x.url)}">${esc(x.title)}${I('arrow',15)}</a>`:esc(x.title)
 return `<div class="item">${x.date?`<small>${esc(x.date)}</small>`:''}<h4>${title}</h4>${x.detail?`<p>${key==='testimonials'?'“'+esc(x.detail)+'”':esc(x.detail)}</p>`:''}</div>`
 }).join('')}</div></section>`
}
const validPDF=x=>typeof x==='string'&&/^data:application\/pdf;base64,JVBERi0[A-Za-z0-9+/=]*$/.test(x)
function cvLink(p){
 if(validPDF(p.cv))return `<a href="${p.cv}" download="CV.pdf">${I('download',16)}${translate(p,'Download CV')}</a>`
 return url(p.resume)?`<a target="_blank" rel="noopener" href="${url(p.resume)}">${translate(p,'View CV')} ${I('arrow',15)}</a>`:''
}
function chooseCV(){
 const file=document.createElement('input')
 file.type='file';file.accept='application/pdf'
 file.onchange=async()=>{
 const pdf=file.files[0]
 if(!pdf)return
 if(pdf.size>4000000)return toast('Choose a PDF under 4 MB.')
 const reader=new FileReader()
 reader.onload=()=>{
  const pdfData=String(reader.result||'').replace(/^data:[^;]*;base64,/,'data:application/pdf;base64,')
  if(!validPDF(pdfData))return toast('Choose a valid PDF file.')
  record();p.cv=pdfData;update(true,true)
 }
 reader.readAsDataURL(pdf)
 }
 file.click()
}

function markup(p){
 p={...p,projects:p.projects.filter(x=>x.title?.trim())}
 const skills=()=>Array.isArray(p.skills)?p.skills:[]
 const {actions,footer,hasContact}=contactDetails(p,esc)
 const link=(href,label,body)=>href?`<a href="${href}" aria-label="${label}" target="_blank" rel="noopener">${body}</a>`:''
 const name=esc(p.name),edu=[p.degree,p.school,p.year].filter(Boolean).map(esc)
 const booking=active()&&publicUrl(p.booking,true)
 const contact=hasContact||p.location?.trim()
 const style=styles.find(s=>s.layout===p.layout)||styles[1]
 const open=`<article lang="${language(p)}" dir="${direction(p)}" class="${p.theme==='Dark'?'dark':p.theme==='Sand'?'sand':''} ${p.font==='Classic'?'classic':''} ${style.layout.toLowerCase()}Mode" style="--radius:${Number(p.radius)}px">`
 const nav=`<div class="sitebar"><strong>${image(p.photo)?`<img alt="" src="${image(p.photo)}">`:I('skills',24)}${name||'My portfolio'}</strong><nav> <a href="#about">${translate(p,'About')}</a>${skills().length?`<a href="#skills">${translate(p,'Skills')}</a>`:''}${p.projects.length?`<a href="#work">${translate(p,'Projects')}</a>`:''}${edu.length?`<a href="#education">${translate(p,'Education')}</a>`:''}${contact?`<a href="#contact">${translate(p,'Contact')} ${I('arrow',14)}</a>`:''}</nav></div>`
 const preferences=[['Looking for',p.focus],['Work preference',p.workMode],['Available from',p.startDate]]
 .filter(([,value])=>value?.trim()).map(([label,value])=>'<div><dt>'+translate(p,label)+'</dt><dd>'+esc(value.trim())+'</dd></div>').join('')
 const intro=` <div>
 ${p.available?`<small><em></em>${esc(!p.availability||p.availability==='Available for work'?translate(p,'Available for work'):p.availability)}</small>`:''}
 <h1><span>${translate(p,'Hi, I’m')} </span><b>${name||'Your name'}</b></h1><h2>${esc(p.role)}</h2>
 <p>${esc(p.bio)}</p>
 <div class="actions">${p.projects.length?`<a class="cta" href="#work">${translate(p,'View projects')} ${I('south',16)}</a>`:''}
 ${actions}${booking?link(esc(booking),translate(p,'Book a call'),I('calendar',16)+translate(p,'Book a call')):''}${cvLink(p)}</div>${preferences?`<dl class="careerPreferences">${preferences}</dl>`: ''}</div>`
 const tech=` ${skills().length?`<section id="skills"><h3>${translate(p,'Skills & expertise')}</h3><div class="stack">${skills().map(x=>`<span>${mark(x)}${esc(x)}</span>`).join('')}</div></section>`:''}`
 const projectCard=x=>{
 const picture=image(x.image)?'<img alt="" src="'+image(x.image)+'">':['study','weather'].includes(x.demo)?'<div class="mock '+x.demo+'">'+esc(x.title)+'</div>':''
 const title=link(url(x.url),'Open project',esc(x.title)+I('arrow'))||esc(x.title)
 const detail=(label,value)=>value?.trim()?'<p class="caseDetail"><strong>'+translate(p,label)+'</strong> '+esc(value.trim())+'</p>':''
 const tools=x.tech?.split(',').map(item=>item.trim()).filter(Boolean).map(tool=>'<span>'+esc(tool)+'</span>').join('')
 const button=(label,href)=>link(url(href),translate(p,label),translate(p,label)+I('arrow',14))
 const buttons=button('Live demo',x.demoUrl)+button('Source code',x.repository)
 return '<div class="project">'+picture+(x.date?.trim()?'<small>'+esc(x.date)+'</small>':'')+'<h4>'+title+'</h4>'+
 (x.detail?.trim()?'<p>'+esc(x.detail)+'</p>':'')+detail('Challenge',x.challenge)+detail('My role',x.contribution)+detail('Result',x.outcome)+
 (tools?'<div class="projectTools">'+tools+'</div>':'')+(buttons?'<div class="projectActions">'+buttons+'</div>':'')+'</div>'
 }
 const work=p.projects.length?'<section id="work"><h3>'+translate(p,'Featured projects')+'</h3><div class="grid">'+p.projects.map(projectCard).join('')+'</div></section>':''
 const education=` ${edu.length?`<section id="education"><h3>${translate(p,'Education')}</h3><h4>${edu[0]}</h4><p>${edu.slice(1).join(' · ')}</p></section>`:''}`
 const experience=sections(p,'experience')
 const {services='',highlights=''}=active()?account.tools.proSections(key=>sections(p,key)):{}
 const moreEducation=sections(p,'studies')
 const media=active()?account.tools.portfolioMedia(p,esc,image):''
 const avatar=image(p.photo)?`<img class="profilePic" alt="" src="${image(p.photo)}">`:`<span class="monogram">${esc(p.name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join(''))}</span>`
 const art=key=>`<img class="art" alt="" src="${image(p.cover)||image(p.projects.find(x=>image(x.image))?.image)||'/'+key+'.jpg'}">`
 const photos=[image(p.cover),...p.projects.map(x=>image(x.image))].filter(Boolean)
 const pictures=(photos.length?photos:['/bloom.jpg','/horizon.jpg','/villa.jpg']).slice(0,3).map(src=>`<img src="${src}" alt="">`).join('')
 const pro=professionalLayout(style.layout,{label:key=>translate(p,key),nav,intro,avatar,art,pictures,work,skills:tech,education:education+moreEducation,career:experience,highlights,services,contact:media+footer})
 if(pro)return open+pro+'</article>'
 const content=tech+work+education+experience
 const terminal=`<div class="termBox"><div><i></i><i></i><i></i>profile.json</div><pre><b>{</b>
   "role": <strong>"${esc(p.role)}"</strong>,
   "skills": [
      ${skills().slice(0,4).map(x=>`<strong>"${esc(x)}"</strong>`).join(',<br>      ')}
   ],
   "projects": <strong>${p.projects.length}</strong>
<b>}</b></pre></div>`
 const stats=`<div class="metrics">${[[p.projects.length,'Projects'],[skills().length,'Skills'],[p.experience.length,'Roles']].filter(([n])=>n).map(([n,l])=>`<div><b>${String(n).padStart(2,'0')}</b>${translate(p,l)}</div>`).join('')}</div>`
 let body
 switch(style.layout){
 case 'Horizon':body=`<div class="banner" id="about"><img class="scenery" src="${image(p.cover)||'/horizon.jpg'}" alt="">${nav}<div class="hero">${intro}</div></div>`+content+footer;break
 case 'Terminal':body=`<div class="banner" id="about">${nav}<div class="hero">${intro}${terminal}</div></div>`+work+tech+education+experience+footer;break
 case 'Bento':body=`<div id="about">${nav}<div class="tiles"><div class="hero">${intro}</div><div class="identity">${avatar}${stats}</div>${tech}${education}</div></div>`+work+experience+footer;break
 case 'Flux':body=`<div class="banner" id="about">${nav}<div class="hero">${intro}<img class="wire" alt="" src="${image(p.cover)||'/flux.jpg'}"></div></div>`+work+tech+experience+education+footer;break
 case 'Atlas':{
 const waves=Array.from({length:31},(_,i)=>`<path d="M-10 ${240+i*4} Q 75 ${70+i*7}, 156 ${160+i*4} T 310 ${130+i*4} T 500 ${70+i*8}" opacity="${1-i*.018}"/>`).join('')
 body=`<div class="banner" id="about">${nav}<div class="hero">${intro}<div class="atlasChart"><svg viewBox="0 0 490 360" fill="none" stroke="#53e9fc" stroke-width="2" aria-hidden="true">${waves}</svg>${stats}</div></div></div>`+content+footer;break}
 case 'Resume':body=`<div class="cv"><div class="cvRail">${avatar}${tech}${education}${footer}</div><div class="cvRight"><div class="hero" id="about">${intro}</div>${experience}${work}</div></div>`;break
 default:body=`<div class="banner" id="about">${nav}<div class="hero">${intro} ${p.layout==='Prism'?'<img class="sculpture" alt="" src="/orb.jpg">':p.layout==='Portrait'&&image(p.photo)?`<img class="portrait" alt="${name}" src="${image(p.photo)}">`:''}</div></div>`+content+footer
 }
 const extras=services+moreEducation+highlights+media
 if(style.layout==='Resume')body=body.slice(0,-12)+extras+'</div></div>'
 else body=body.slice(0,-footer.length)+extras+footer
 return open+body+'</article>'
}
function site(){
 const locked=!active()&&paid(p.layout)
 frame.innerHTML=markup(locked?{...p,layout:'Code',font:'Modern',theme:'Light'}:p)
 if(locked)frame.insertAdjacentHTML('afterbegin','<div class="lockedDraft">Your Pro design is saved. Showing Developer on Free. '+btn('freeDesign','','Choose a free design','outline')+'</div>')
 updateCheck()
}
function checklist(){
 const email=p.email?.trim()
 const issue=contactIssue(p)
 const contacts=['github','linkedin','dribbble','personalSite','whatsapp'].some(key=>p[key]?.trim())||p.profiles?.some(item=>item.url?.trim())
 const incomplete=p.projects.findIndex(x=>!x.title?.trim()||!x.detail?.trim())
 const broken=p.projects.findIndex(x=>['url','repository','demoUrl'].some(k=>x[k]?.trim()&&!url(x[k])))
 return [
 ['Profile','Name and title',p.name.trim()&&p.role.trim()],
 ['Profile','About me',p.bio?.trim()],
 ['Skills','Key skills',skills().length],
 ['Projects',broken>=0?'Check project '+(broken+1)+' links':incomplete>=0?'Complete project '+(incomplete+1):'Project with a description',p.projects.length&&incomplete<0&&broken<0],
 ['Career','Education or experience',p.school?.trim()||p.degree?.trim()||p.experience.some(item=>item.title?.trim())],
 ['Links',issue?.[1]||(email?'Valid email address':'Contact information'),!issue&&(email||contacts||p.phone?.trim())]
 ]
}
function showContactIssue(){
 const problem=contactIssue(p)
 const old=$('#contactWarning')
 if(old&&old.dataset.key===problem?.[0]&&old.textContent===problem[1])return
 old?.remove()
 $('#fields [aria-describedby="contactWarning"]')?.removeAttribute('aria-describedby')
 $('#fields [aria-invalid="true"]')?.removeAttribute('aria-invalid')
 if(!problem)return
 const input=$('#fields [data-field="'+problem[0]+'"]')
 if(!input)return
 const message=document.createElement('small')
 message.id='contactWarning'
 message.dataset.key=problem[0]
 message.textContent=problem[1]
 input.setAttribute('aria-invalid','true')
 input.setAttribute('aria-describedby',message.id)
 input.after(message)
}
function updateCheck(){
 if(tab==='Content'&&section==='Links')showContactIssue()
 const control=$('.portfolioCheck')
 if(!control)return
 const items=checklist(),done=items.filter(item=>item[2]).length
 control.innerHTML=I('check',16)+'Portfolio checklist <b>'+done+' / '+items.length+'</b>'+I('next',15)
 control.style.setProperty('--progress',100*done/items.length+'%')
 control.classList.toggle('complete',done===items.length)
}
let hasDraft=false
function example(style,i,name,role){
 const show=data=>markup({...data,...(name?{name}:{}),...(role?{role}:{})})
 const model={...sample,...style}
 if(i>=9)return show({...model,...demoData(i)})
 if(i===0)Object.assign(model,{role:'Product Designer',bio:'I design interfaces for students and campus communities.',skills:['Figma','Prototyping','CSS']})
 if(i===1)Object.assign(model,{name:'Alex Morgan',photo:'',email:'alex@example.com'})
 if(i===2)Object.assign(model,{name:'Sara Ali',photo:'',role:'Creative Developer',bio:'I build interactive websites and experiment with 3D graphics.',skills:['JavaScript','React','Figma','CSS']})
 const people=[
 ['Eli Brooks','Web Developer','I build accessible sites and open-source tools for the web.','HTML CSS JavaScript Git'],
 ['Noah Kim','Backend Developer','I write APIs and automate cloud deployments.','Python Docker PostgreSQL Linux'],
 ['Ayla Noor','Data Analyst','I turn messy datasets into dashboards people can use.','Python SQL Tableau Excel'],
 ['Leo Park','Visual Designer','I create brand identities and motion experiments.','Figma Blender Illustrator'],
 ['Zara Malik','ML Engineer','I use machine learning to explore language and search.','Python PyTorch NumPy SQL'],
 ['Maya Chen','Software Engineer','Computer science student focused on mobile applications.','Flutter Firebase Kotlin Git']
 ]
 if(i>=3){
 const [name,role,bio,tools]=people[i-3]
 Object.assign(model,{name,role,bio,skills:tools.split(' '),photo:i===8?sample.photo:'',email:name.split(' ')[0].toLowerCase()+'@example.com'})
 }
 if(i===6)model.projects=[{title:'Frequency',image:'/wave.jpg'},{title:'Refraction',image:'/orb.jpg'}]
 if(i===8)model.experience=[{title:'Mobile development intern',detail:'Built a timetable app for the university’s student services team.'}]
 return show(model)
}
const mini=(style,i,name,role)=>`<div class="mini" inert><div class="canvas">${example(style,i,name,role).replace(/ id="[^"]*"/g,'')}</div></div>`
function availableTemplates(){
 const pro=active()
 return Array.from(styles.entries()).filter(([,style])=>pro||!paid(style.layout))
}
function setupOptions(selected){
 return availableTemplates().map(([index,style])=>`<option value="${index}" ${index===selected?'selected':''}>${style.title} · ${style.category}</option>`).join('')
}
function templateOptions(){
 return '<div class="templates">'+availableTemplates().map(([i,style])=>`<button type="button" data-act="style:${i}" class="${style.layout===p.layout?'active':''}">${mini(style,i)}<span class="label">${style.title}${style.layout===p.layout?I('check'):''}</span></button>`).join('')+'</div>'
}
function look(i,demo=false){
 const style=styles[i]
 dialog.setAttribute('aria-label',style.title+' preview')
 dialog.className='look'
 const list=demo?[]:visibleStyles(),pos=list.indexOf(i)
 const arrows=list.length>1?btn('look:'+list[(pos+list.length-1)%list.length],'prev','','','Previous template')+btn('look:'+list[(pos+1)%list.length],'next','','','Next template'):''
 const locked=paid(style.layout)&&!active()
 dialog.innerHTML=`<div class="lookbar"><div class="arrows">${arrows}<strong>${style.title}</strong></div><div class="devices">${btn('screen:desktop','desktop','','selected','Desktop preview')}${btn('screen:mobile','mobile','','','Phone preview')}</div><div>${btn('use:'+i,'',locked?'Get Pro':'Use template','primary') }${btn('close','close','','','Close preview')}</div></div><div class="lookbody">${locked?'<div class="sampleOnly">Pro preview · Upgrade to personalize and download</div>':''}<div class="lookpage">${locked?example(style,i):hasDraft&&!demo?markup({...p,...style}):example(style,i,trialName())}</div></div>`
 if(!dialog.open)dialog.showModal()
 dialog.querySelector('.lookpage').onclick=e=>{
 const link=e.target.closest('a')
 if(!link)return
 if(hasDraft&&!demo&&!locked&&!link.getAttribute('href').startsWith('#'))return
 e.preventDefault()
 const href=link.getAttribute('href')
 if(href.startsWith('#'))dialog.querySelector(href)?.scrollIntoView({block:'start'})
 else dialog.querySelector('footer')?.scrollIntoView()
 }
}
function upgrade(reason){checkout(dialog,reason,refreshPlan)}
function refreshPlan(reason){
 if(reason==='restored'&&dialog.open&&dialog.className==='checkout')dialog.close()
 if(dialog.open&&dialog.className==='checkout'&&dialog.querySelector('.activeMark')&&(reason==='updated'||!active()))dialog.close()
 if(!active()&&dialog.open&&dialog.classList.contains('look'))dialog.close()
 if(dialog.open&&dialog.classList.contains('setup')){
 const selector=dialog.querySelector('select[name=design]')
 selector.innerHTML=setupOptions(+selector.value)
 selector.onchange()
 }
 $('#plan').innerHTML=I('spark',15)+(active()?'Pro':'Get Pro')
 if(document.body.classList.contains('landing'))landing()
 else {panel();site()}
 toast(reason==='restored'?'Pro restored. No new payment needed.':reason==='updated'?'Your Pro membership has changed. Check your end date under Pro.':active()?'Pro activated. All 30 designs are available.':'Pro access ended. Your draft is still here.')
}
function proOnly(label){
 return '<div class="proNote">'+badge+'<h4>'+label+'</h4><p>Unlock this feature, all 30 templates and downloads without Devfolio branding for $2 · PKR 553 per month.</p><p>Access starts after payment approval. Your draft stays on this device.</p>'+btn('upgrade','spark','Unlock Pro','primary')+'</div>'
}
function editor(){
 document.body.className=''
 historyButtons();panel();site();toolbar()
 $('#preview').innerHTML=I('eye')+'Preview'
 $('#home').replaceChildren()
 if(!location.search.includes('edit'))window.history.pushState({},'', '/?edit')
 window.scrollTo({top:0,behavior:'instant'})
}
function finder(){
 const paths=[
 ['Internships & first jobs','Resume','Lab','Lead with education and experience.','Highlight research and publications.'],
 ['Software development','Code','Orbit','Show projects and source links.','Feature cloud and infrastructure work.'],
 ['Data & AI','Bento','Signal','Group skills and projects into cards.','Present data science case studies.'],
 ['Design & creative work','Portrait','Facet','Open with a personal introduction.','Put product visuals first.'],
 ['Freelance & consulting','Executive','Brief','Lead with professional experience.','Present advisory work in a formal layout.']
 ]
 modal('Find your template','<label>What are you building a portfolio for?<select id="goal">'+paths.map(([label],i)=>'<option value="'+i+'">'+label+'</option>').join('')+'</select></label><div class="matches" aria-live="polite"></div><p>Preview either design. Pro designs require an approved subscription to edit or download.</p>')
 const select=$('#goal')
 select.onchange=()=>{
 const [,free,pro,...reasons]=paths[select.value]
 $('.matches').innerHTML=[free,pro].map((layout,j)=>{
 const i=styles.findIndex(style=>style.layout===layout)
 return btn('demo:'+i,j?'spark':'grid','<span><strong>'+styles[i].title+' · '+(j?'Pro':'Free')+'</strong><small>'+reasons[j]+'</small></span>'+I('next',16),'outline','Preview '+styles[i].title)
 }).join('')
 }
 select.onchange()
 select.focus()
}
function landing(){
 document.body.className='landing'
 frame.replaceChildren()
 home({brand:$('header .brand').innerHTML,hasDraft,begin,render:(style,i,name)=>example(style,i,name).replace(/ id="[^"]*"/g,'')})
}
function applyStyle(i){
 const {layout,font,theme}=styles[i]
 Object.assign(p,{layout,font,theme})
 frame.scrollTop=0
}
const trialName=()=>$('.quickStart input')?.value.trim()||''
function begin(i){
 if(i!=null&&paid(styles[i].layout)&&!active()){upgrade();return}
 if(hasDraft){
 editor()
 if(i!=null){record();applyStyle(i);tab='Design';update()}
 return
 }
 i ??= visibleStyles().find(j=>active()||!paid(styles[j].layout)) ?? 0
 const chosen=styles[i]
 modal('Create your portfolio',`<div class="reviewStyle"><div class="sampleFrame">${mini(chosen,i,trialName())}</div><label>Template<select name="design">${setupOptions(i)}</select></label><p>You can change the design at any time.</p></div>`+input('name','Full name','text',trialName(),'placeholder="Your name"')+input('role','Professional title','text','','list="careers" placeholder="Select or enter a role"')+roleList().replace('id="roles"','id="careers"')+'<label>Degree or course (optional)<input name="degree" placeholder="Your qualification"></label>'+'<label>College or university (optional)<input name="school"></label><label>Contact email (optional)<input type="email" name="email" autocomplete="email"></label><label>LinkedIn (optional)<input name="linkedin" placeholder="Profile URL or username" autocapitalize="none" spellcheck="false"></label>','Continue to skills',data=>{
 if(!availableTemplates().some(([index])=>String(index)===data.design))throw Error('Choose a free template to continue or upgrade from Pricing.')
 if(data.linkedin?.trim()&&!profileLink('linkedin',data.linkedin))throw Error('Enter a LinkedIn profile link or username.')
 createProfile(data)
 applyStyle(+data.design)
 editor();update(true,true);dialog.close()
 })
 dialog.setAttribute('aria-label','Create your portfolio')
 dialog.className='setup'
 const selector=dialog.querySelector('select')
 const personalize=()=>{
 const index=+selector.value
 const form=dialog.querySelector('form')
 if(!styles[index]||(!active()&&paid(styles[index].layout)))return
 dialog.querySelector('.sampleFrame').innerHTML=mini(styles[index],index,form.elements.name.value.trim(),form.elements.role.value.trim())
 fitMiniatures(dialog)
 }
 for(const key of ['name','role'])dialog.querySelector('[name='+key+']').oninput=personalize
 selector.onchange=personalize
 fitMiniatures(dialog)
}
const bioLimit=150
const bioWords=value=>value.match(/\S+/gu)||[]
function limitedBio(value){
 const overflow=Array.from(value.matchAll(/\S+/gu))[bioLimit]
 return overflow?value.slice(0,overflow.index).trimEnd():value
}
function bioCount(value){
 return bioWords(value).length+' / '+bioLimit+' words'
}
function editBio(el){
 const value=el.value,previous=p.bio||''
 const count=bioWords(value).length
 if(count>bioLimit&&count>bioWords(previous).length){
 // Never drop existing text after the cursor to fit a new word.
 const atEnd=el.selectionStart===value.length&&bioWords(previous).length<bioLimit
 const cursor=el.selectionStart-Math.max(0,value.length-previous.length)
 el.value=atEnd?limitedBio(value):previous
 if(!atEnd)el.setSelectionRange(Math.max(0,cursor),Math.max(0,cursor))
 toast('About me is limited to '+bioLimit+' words.')
 }
 $('#bioCount').textContent=bioCount(el.value)
}
function writeBio(){
 const list=skills().slice(0,4)
 const tools=new Intl.ListFormat('en').format(list)
 const degree=p.degree?.trim().replace(/^(BS|MS|BA|BSc|MSc|B\.Sc\.|M\.Sc\.)\s+(in\s+)?/i,'')
 const intro=p.role.trim()?('I’m '+(/^[aeiou]/i.test(p.role)?'an ':'a ')+p.role.trim().replace(/\b[A-Z][a-z]+/g,w=>w.toLowerCase())+(p.location?.trim()?' based in '+p.location.trim():'')+'. '):''
 const focus=degree?'My background is in '+degree+(p.school?.trim()?' at '+p.school.trim():'')+'. ':''
 const project=p.projects.find(x=>x.title?.trim())
 return limitedBio((intro+focus+(list.length?'My skills include '+tools+'. ':'')+(project?'My work includes '+project.title.trim()+'.':'')).trim())
}
function createProfile({name,role,email,degree,school,linkedin}){
 if(!name.trim()||!role.trim())throw Error('Add your name and professional title.')
 p={...sample,layout:p?.layout||sample.layout,font:p?.font||sample.font,theme:p?.theme||sample.theme,radius:p?.radius??sample.radius,name:name.trim(),role:role.trim(),email:(email||'').trim(),linkedin:(linkedin||'').trim(),degree:(degree||'').trim(),school:(school||'').trim(),year:'',title:name.trim()+' — '+role.trim(),photo:'',location:'',skills:[],projects:[],experience:[],autoBio:true}
 p.bio=writeBio()
 tab='Content';section='Skills';frame.scrollTop=0;$('#fields').scrollTop=0
}
function syncHistory(){
 const copy=$('.mobileHistory')
 if(copy)copy.innerHTML=$('#history').innerHTML
}
function historyButtons(){
 $('#history').innerHTML=btn('undo','undo','','','Undo')+btn('redo','redo','','','Redo')
 $('#history').firstChild.disabled=!past.length
 $('#history').lastChild.disabled=!future.length
 syncHistory()
 $('#title').innerHTML=`<span>${esc(p.title||'My portfolio')}</span>`+I('down',15)
}
function save(){
 clearTimeout(timer)
 const n=revision,draft=JSON.parse(JSON.stringify(p))
 pending=pending.catch(()=>{}).then(()=>browserDraft(draft))
 pending.then(()=>{if(n===revision){dirty=false;$('#saved').innerHTML='On this device'}},e=>{$('#saved').textContent='Unsaved';toast(e.message)})
 return pending
}
function update(render=true,immediate=false){
 if(p.autoBio&&bioWords(p.bio||'').length<=bioLimit)p.bio=writeBio()
 hasDraft=true;dirty=true;revision++;clearTimeout(timer)
 if(immediate)save()
 else timer=setTimeout(save,450)
 $('#saved').textContent='Saving…'
 historyButtons();site();if(render)panel()
}
function record(){past.push(structuredClone(p));if(past.length>35)past.shift();future=[]}
const get=(path)=>path.split('.').reduce((v,k)=>v[k],p)
function set(path,value){const parts=path.split('.'),k=parts.pop();(parts.length?get(parts.join('.')):p)[k]=value}
const field=(key,label,ph='',area=false)=>`<label>${label}${area?`<textarea rows="3" data-field="${key}">${esc(get(key))}</textarea>`:`<input data-field="${key}" value="${esc(get(key))}" placeholder="${ph}">`}</label>`
const photo=key=>`<div class="photo">${get(key)?`<img alt="" src="${image(get(key))}">`:''}${btn('upload:'+key,'upload',key==='photo'||key.startsWith('gallery.')?'Upload photo':'Cover image','outline')}${get(key)?btn('remove:'+key,'trash','','','Remove image'):''}</div>`
const toggle=(key,label)=>`<label class="toggle">${label}<input type="checkbox" data-field="${key}" ${get(key)?'checked':''}></label>`
const roleList=()=>`<datalist id="roles">${Object.keys(tracks).map(x=>`<option value="${x}"></option>`).join('')}</datalist>`
const skillButton=(x,selected)=>btn('skill:'+encodeURIComponent(x).replaceAll("'","%27"),selected?'close':'plus',esc(x),selected?'picked':'',selected?'Remove '+x:'Add '+x)
function mediaFields(){
 const entries=(key,blog)=>(p[key]||[]).map((x,i)=>{
 const base=key+'.'+i+'.'
 return `<div class="entry">${field(base+'title',blog?'Article title':'Image description',blog?'What I learned':'Describe this photo for screen readers') }
 ${photo(base+'image')}
 ${blog?field(base+'date','Date','e.g. 18 December 2026'):''}
 ${field(base+'detail',blog?'Article':'Caption',blog?'Write your post here':'Optional',blog)}
 ${blog?toggle(base+'draft','Keep as draft'):''}
 ${entryActions(key,i)}</div>`
 }).join('')
 return '<h4>Photo gallery</h4><p>Add images independently of your projects. They stay on this device until you share your export.</p>'+entries('gallery',false)+btn('add:gallery','plus','Add photo','outline')+
 '<h4>Blog</h4><p>Posts with a title and article appear on your site. Keep unfinished posts as drafts to exclude them from downloads.</p>'+entries('posts',true)+btn('add:posts','plus','Add post','outline')
}
function backup(){
 const link=document.createElement('a')
 const data=new Blob([JSON.stringify({devfolio:1,portfolio:p})],{type:'application/json'})
 link.href=URL.createObjectURL(data)
 link.download='devfolio-'+new Date().toISOString().slice(0,10)+'.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
function readBackup(text){
 const data=JSON.parse(text)
 const q=data.portfolio
 function check(valid){if(!valid)throw Error('Invalid backup')}
 const isText=value=>typeof value==='string'&&!/[\uD800-\uDFFF]/u.test(value)
 check(data.devfolio===1&&q&&styles.some(s=>s.layout===q.layout))
 check(['Light','Dark','Sand'].includes(q.theme)&&['Modern','Classic'].includes(q.font))
 check(['name','role','title','bio'].every(key=>isText(q[key])))
 const result={layout:q.layout,theme:q.theme,font:q.font,radius:Math.max(0,Math.min(48,Number(q.radius)||0)),autoBio:q.autoBio===true,available:q.available===true}
 const copy=(src,dest,keys)=>{
 for(const key of keys.split(' '))if(Object.hasOwn(src,key)){
 check(isText(src[key]))
 dest[key]=src[key]
 }
 }
 copy(q,result,'title name role bio availability focus workMode startDate personalSite whatsapp contactNote email github linkedin dribbble degree school year location phone resume booking language counter website')
 check(Array.isArray(q.skills)&&q.skills.every(isText))
 result.skills=q.skills
 if(q.cv){check(validPDF(q.cv));result.cv=q.cv}
 function copyImage(src,dest,key){
 if(!src[key])return
 check(isText(src[key])&&image(src[key])===src[key]&&(!src[key].startsWith('data:')||/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(src[key])))
 dest[key]=src[key]
 }
 for(const key of ['photo','cover'])copyImage(q,result,key)
 for(const key of ['projects','gallery','posts',...Object.keys(collections)]){
 const entries=q[key]??[]
 check(Array.isArray(entries))
 result[key]=entries.map(row=>{
 check(row&&typeof row==='object'&&!Array.isArray(row))
 const item={}
 copy(row,item,'title date detail tech outcome url repository contribution challenge demoUrl')
 copyImage(row,item,'image')
 if(row.draft===true)item.draft=true
 if(['study','weather'].includes(row.demo))item.demo=row.demo
 return item
 })
 }
 return result
}
function restore(){
 const file=document.createElement('input')
 file.type='file';file.accept='.json,application/json'
 file.onchange=async()=>{
 const source=file.files[0]
 if(!source)return
 let draft
 try{draft=readBackup(await source.text())}
 catch{toast('Choose a valid Devfolio JSON backup. Your draft is unchanged.');return}
 const design=styles.find(x=>x.layout===draft.layout)
 modal('Restore editable draft',`<p><b>${esc(draft.name||draft.title)}</b> · ${design.title} · ${draft.projects.length} projects</p>
 <p>${hasDraft?'This replaces your current draft. You can undo it in the editor.':'Open this backup in the editor on this browser.'} Your plan and saved templates stay the same.</p>
 ${!active()&&paid(draft.layout)?'<p>This backup uses a Pro design. Choose a free design to download without upgrading.</p>':''}`,'Restore draft',()=>{
 record();p=draft;section='Profile';tab='Content'
 if(document.body.classList.contains('landing'))editor()
 update(true,true);dialog.close();$('#fields').scrollTop=frame.scrollTop=0
 toast('Draft restored')
 })
 }
 file.click()
}
function entryActions(key,i){
 const count=p[key].length
 return `<div class="entryActions">${count>1?`<span>${i+1} of ${count}</span>${i?btn('earlier:'+key+':'+i,'up','','outline','Move up'):''}${i<count-1?btn('later:'+key+':'+i,'down','','outline','Move down'):''}`:''}${btn('duplicate:'+key+':'+i,'copy','','outline','Duplicate entry')}${btn('delete:'+key+':'+i,'trash','Remove')}</div>`
}
function publishing(){
 return field('title','Website title')+
 '<div class="backupBox"><h4>Editable draft</h4><p>A private JSON backup includes your images, CV and unpublished posts. Keep it separate from your public website.</p>'+
 btn('backup','download','Save backup','outline')+btn('restore','upload','Restore backup','outline')+'</div>'+
 `<label>Portfolio headings<select data-field="language">${[['en','English'],['ur','اردو'],['ar','العربية'],['de','Deutsch']].map(([key,name])=>`<option value="${key}" ${language(p)===key?'selected':''}>${name}</option>`).join('')}</select></label>`+
 '<p>Headings and navigation change language. Write your own content and bio in the language you prefer.</p>'+
 (active()?field('website','Public website URL','https://yourname.com/')+
 '<p>Used for the canonical URL and link previews. Rename your download to index.html, upload it to a static host, then connect your domain with that host.</p>'+
 field('counter','GoatCounter site code (optional)','yourname')+
 '<p>Use the code from yourname.goatcounter.com. On your HTTPS site, visitors can allow page counts for this session. View totals in your own GoatCounter dashboard.</p>':proOnly('Public URL and analytics'))+
 btn('print','content',active()?'Print / Save PDF':'Print / Save PDF · Pro','outline')
}
function fields(s){
 if(!active()&&proSteps[s])return proOnly(proSteps[s])
 if(s==='Media')return mediaFields()
 if(s==='Profile')return photo('photo')+field('name','Full name','Your name')+field('role','Professional title','Choose or type a role').replace('<input','<input list="roles"')+roleList()+
 `<div class="bio"><label for="bioText">About me</label><span id="bioCount">${bioCount(p.bio||'')}</span><textarea id="bioText" data-field="bio" rows="6" aria-describedby="bioCount" placeholder="Introduce yourself, your skills and the work you enjoy.">${esc(p.bio)}</textarea></div>`+field('location','Location','City, country')+toggle('available','Show availability')+field('availability','Availability message','Available for work')+
 '<h4>Career preferences</h4><p>Optional details for recruiters. Leave blank to hide.</p>'+
 field('focus','Looking for','Frontend internship')+field('workMode','Work preference','Remote or hybrid')+field('startDate','Available from','Immediately or a date')+(['Form','Petal','Lens','Poster','Flux','Horizon','Pocket','Vista'].includes(p.layout)?'<h4>Cover photo</h4>'+photo('cover'):'')
 if(s==='Skills'){
 const role=p.role.toLowerCase().replace(/front[- ]end/g,'frontend').replace(/back[- ]end/g,'backend')
 const match=Object.keys(tracks).find(key=>role.includes(key.toLowerCase()))
 const options=[...new Set([...(tracks[match]||[]),...Object.values(tracks).flat()])]
 return `<p>Choose a skill or type your own and press Enter.</p><div class="chips">${skills().map(x=>skillButton(x,true)).join('')}</div><div class="custom"><input aria-label="Custom skill" placeholder="Find or add a skill" id="custom" maxlength="80">${btn('custom','plus','','outline','Add skill')}</div><span id="suggestions">Suggested skills</span><div class="chips skillChoices">${options.filter(x=>!skills().some(y=>y.toLowerCase()===x.toLowerCase())).map(x=>skillButton(x,false)).join('')}</div>`
 }
 if(s==='Links')return '<p>All fields are optional. Add only details you want visitors to see.</p>'+
 field('email','Email','you@example.com').replace('<input','<input type="email"')+
 '<p>Your address opens Gmail. Visitors can also use their email app.</p>'+
 field('linkedin','LinkedIn','Profile URL or username')+field('github','GitHub','Profile URL or username')+
 field('personalSite','Personal website','https://yourname.com')+field('phone','Phone','Include country code')+
 field('whatsapp','WhatsApp','+92 300 1234567')+field('contactNote','Contact message','Tell me about your project or internship opportunity.',true)+
 field('dribbble','Dribbble','https://dribbble.com/yourname')+listFields('profiles')+
 '<h4>Résumé / CV</h4>'+(validPDF(p.cv)?'<p>PDF CV attached and saved in this browser.</p>'+btn('remove:cv','trash','Remove attached PDF','outline'):field('resume','CV link','https://')+btn('pdf','upload','Upload PDF (4 MB max)','outline'))+
 (active()?btn('print','content','Print / Save PDF','outline')+field('booking','Booking page URL','https://calendly.com/yourname')+'<p>Connect your scheduling service to show a Book a call button.</p>':proOnly('Calendar booking and PDF résumé'))
 if(s==='Career')return listFields('experience')+'<h4>Education</h4>'+field('degree','Degree or course','Your qualification')+field('school','School or institution','Your institution')+field('year','Year or dates','2024 – 2026')+listFields('studies')
 if(s==='Services'||s==='Highlights')return account.tools.sectionFields(s,listFields)
 const k=s.toLowerCase(),project=k==='projects'
 return (project?'<p>Show your best work. Explain your contribution and the outcome.</p>':'')+p[k].map((x,i)=>{
 const base=k+'.'+i+'.'
 return `<div class="entry">${project?photo(base+'image'):''}${field(base+'title',project?'Project name':'Position & company') }${field(base+'detail','Description',project?'What was your role?':'',true)}${project?field(base+'date','Timeline','Jan – Mar 2026')+field(base+'challenge','Problem solved','What did people need?',true)+field(base+'contribution','Your role','What did you personally deliver?')+field(base+'repository','Source code URL','https://github.com/')+field(base+'demoUrl','Live demo URL','https://')+field(base+'outcome','Result or impact','What changed?')+field(base+'tech','Skills or tools used','')+field(base+'url','Project or case study link','https://'):''}${entryActions(k,i)}</div>`
 }).join('')+btn('add:'+k,'plus',project?'Add project':'Add experience','outline')
}
function panel(){
 const names=[...steps,'Design','Settings']
 const current=tab==='Content'?section:tab
 const route=active()?steps:steps.filter(x=>!proSteps[x])
 const pos=route.indexOf(current)
 $('#tabs').innerHTML=names.map((t,i)=>btn((i<steps.length?'open:':'tab:')+t,t.toLowerCase(),t,t===current?'active':'')).join('')
 const choices=(k,items)=>`<div class="choices">${items.map(x=>btn('choose:'+k+':'+x,'',x,p[k]===x?'active outline':'outline')).join('')}</div>`
 const heading=`<div class="mobileBar"><span class="mobileState"></span><div class="mobileHistory"></div></div><div class="stepHeading"><h2>${current==='Profile'?'Your profile':current}</h2>${pos>=0?`<span>Step ${pos+1} of ${route.length}</span>`:''}</div>${pos>=0?`<div class="progress">${route.map((_,i)=>`<b class="${i<=pos?'done':''}"></b>`).join('')}</div>`:''}`
 $('#tabs .active')?.setAttribute('aria-current','step')
 if(!active())for(const name of Object.keys(proSteps)){
 const button=$('#tabs [data-act="open:'+name+'"]')
 button.insertAdjacentHTML('beforeend','<span class="tabPro">Pro</span>')
 button.title=proSteps[name]+' · Pro'
 }
 $('#fields').innerHTML=`<div class="fields options">${heading}${tab==='Content'?fields(current):tab==='Design'?'Color theme'+choices('theme',['Light','Sand','Dark'])+'Typography'+choices('font',['Modern','Classic'])+`<label>Image corner radius<input type="range" min="0" max="48" data-field="radius" value="${Number(p.radius)}"></label>`+'Templates'+templateOptions():publishing()+'<p>Drafts, photos and PDFs are saved in this browser. Clearing site data removes your draft. Download a copy before you leave a shared device.</p>'+btn('download','download','Download website','outline')+btn('generate','spark','Start a new portfolio','outline')+(hasDraft?btn('clear','trash','Clear saved draft','outline'):'')}</div>`
 syncHistory()
 $('.mobileState').textContent=$('#saved').textContent
 $('.stepHeading').insertAdjacentHTML('afterend','<button type="button" data-act="checklist" class="portfolioCheck"></button>')
 if(!active()&&(current==='Design'||current==='Settings'||current==='Profile')){
 $('.portfolioCheck').insertAdjacentHTML('afterend','<button class="planSummary" data-act="upgrade" type="button"><strong>Free plan · 5 templates</strong><span>Downloads include Devfolio branding. Upgrade for all 30 designs and unbranded exports →</span></button>')
 }
 updateCheck()
 if(current==='Design')fitMiniatures($('#fields'))
 if(current==='Settings'&&active())$('.portfolioCheck').insertAdjacentHTML('afterend','<button class="planSummary" type="button" data-act="upgrade"><strong>Pro active · 30 templates</strong><span>Unbranded downloads enabled. Manage membership →</span></button>')
 $('.foot').innerHTML=(pos===0&&!hasDraft?btn('generate','spark','Start with my details','start'):'')+(pos>0?btn('open:'+route[pos-1],'prev','','outline','Back to '+route[pos-1]):'')+(proSteps[current]&&!active()?btn('open:Links','next','Continue to Links','primary'):pos>=0&&pos<route.length-1?btn('open:'+route[pos+1],'next','Next: '+route[pos+1],'primary forward'):btn('download','download','Download website','primary'))
}
let exporting=false
async function download(){
 if(exporting)return
 exporting=true
 const button=$('#download')
 button.disabled=true
 button.setAttribute('aria-busy','true')
 try{await exportSite()}finally{
 exporting=false
 button.disabled=false
 button.removeAttribute('aria-busy')
 }
}
async function exportSite(){
 if(paid(p.layout)&&!active()){
 modal('Choose your export','<p>This design is included in Pro. You can switch to a free design and keep your details.</p>'+btn('freeDesign','grid','Browse free designs','outline')+btn('upgrade','spark','Get Pro · $2 · PKR 553 / month','primary'))
 return
 }
 if(active())await activate(savedLicense(),refreshPlan)
 const tools=active()?account.tools:null
 if(!tools&&paid(p.layout))return upgrade()
 const issue=contactIssue(p)
 if(issue){
 if(document.body.classList.contains('preview'))await act('preview')
 await act('open:Links')
 $('#fields [data-field="'+issue[0]+'"]')?.focus()
 toast(issue[1])
 return
 }
 if(tools){
 if(p.website?.trim()&&!publicUrl(p.website))throw Error('Check the public HTTPS URL in Settings.')
 if(p.counter&&!counter(p.counter))throw Error('Enter only your GoatCounter site code in Settings.')
 if(p.booking?.trim()&&!publicUrl(p.booking,true))throw Error('Enter an HTTPS booking page in Links.')
 }
 if(dirty)save().catch(()=>{})
 const snapshot=structuredClone(p)
 const container=document.createElement('div')
 container.innerHTML=markup(snapshot)
 const clone=container.firstElementChild
 if(!tools){
 const credit=document.createElement('a')
 credit.href='https://devfolio-craft.nimradev.site/'
 credit.textContent='Built with Devfolio'
 credit.style.cssText='display:block;padding:16px;text-align:center;font:600 14px DM,Arial;background:#f2efff;color:#5733cd'
 clone.append(credit)
 }
 const asset=async path=>{
 const response=await fetch(path)
 if(!response.ok)throw Error('Download interrupted. Check your connection and try again.')
 return response
 }
 const embed=async path=>{
  const blob=await (await asset(path)).blob()
  return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob)})
 }
 const style=await (await asset('/style.css')).text()
 const css=style.replaceAll('/dm.woff2',await embed('/dm.woff2')).replaceAll('url(/code.jpg)',snapshot.layout!=='Code'?'none':'url('+await embed('/code.jpg')+')')
 for(const img of clone.querySelectorAll('img'))if(!img.src.startsWith('data:'))img.src=await embed(img.src)
 const html=`<!doctype html><html lang="${language(snapshot)}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${tools?tools.sharing(snapshot,esc):`<title>${esc(snapshot.title||snapshot.name)}</title>`}<style>${css}</style><body class="live"><main><section id="stage"><div id="frame">${clone.outerHTML}</div></section></main>${tools?tools.analytics(snapshot):''}</body></html>`
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download='portfolio.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 toast('Download started. Open portfolio.html to review your website.')
}
function toolbar(){
 $('#toolbar').innerHTML=`<span><em></em>Live preview</span><div>${['desktop','tablet','mobile'].map(d=>btn('device:'+d,d,'',d===device?'selected':'',d+' preview')).join('')}</div>${btn('preview','expand','','','Full screen preview')}`
 frame.className=device
}
function modal(title,body,submit,fn){
 dialog.setAttribute("aria-label",title)
 dialog.className=""
 dialog.innerHTML=`<form><div class="heading">${title}${btn('close','close','','','Close')}</div>${body}${submit?`<button class="primary">${submit}</button>`:''}<small id="error" role="alert"></small></form>`
 dialog.querySelector('form').onsubmit=async e=>{
 e.preventDefault()
 const form=e.target
 try{form.querySelector('.primary').disabled=true;await fn(Object.fromEntries(new FormData(form)))}
 catch(err){form.querySelector('.primary').disabled=false;$('#error').textContent=err.message}
 }
 if(!dialog.open)dialog.showModal()
}
const input=(name,label,type='text',value='',extra='')=>`<label>${label}<input required name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`
async function act(action){
 const [a,k,index]=action.split(':')
 switch(a){
 case 'home':window.history.pushState({},'', '/');landing();break
 case 'nav':$('.hamb').setAttribute('aria-expanded',String($('.top').classList.toggle('show')));break
 case 'begin':begin(trialName()?+$('.demoNav [aria-pressed=true]').dataset.demo:undefined);break
 case 'finder':finder();break
 case 'demo':look(+k,true);break
 case 'look':look(+k);break
 case 'screen':dialog.querySelector('.lookpage').classList.toggle('small',k==='mobile');dialog.querySelectorAll('[data-act^="screen:"]').forEach(el=>el.classList.toggle('selected',el.dataset.act===action));break
 case 'use':dialog.close();begin(+k);break
 case 'style':if(!active()&&paid(styles[+k].layout))return upgrade();record();applyStyle(+k);update();break
 case 'tab':tab=k;panel();$('#tabs .active')?.scrollIntoView({block:'nearest'});$('#fields').scrollTop=0;break
 case 'open':{
 tab='Content';section=k;panel();$('#tabs .active')?.scrollIntoView({block:'nearest'});$('#fields').scrollTop=0
 const target=$('#frame #'+({Profile:'about',Skills:'skills',Projects:'work',Career:p.experience.length?'experience':'education',Services:'services',Highlights:'certifications',Media:p.gallery?.length?'gallery':'blog',Links:'contact'}[k]))
 if(target)target.scrollIntoView({block:'nearest'})
 break}
 case 'freeDesign':dialog.close();window.history.pushState({},'', '/#templates');landing();$('a[href="#templates"]').click();$('[data-tier=free]').click();$('#templates').scrollIntoView();break
 case 'activate':case 'upgrade':upgrade(a);break
 case 'print':if(!active())return upgrade();await activate(savedLicense(),refreshPlan);account.tools.printCV({...p,linkedin:profileLink('linkedin',p.linkedin),github:profileLink('github',p.github)},esc,collections);break
 case 'checklist':
 modal('Portfolio checklist','<p>Review your details before sharing. Choose any item to edit it. All suggestions are optional.</p><div class="checkRows">'+checklist().map(([part,label,done])=>btn('jump:'+part,done?'check':'plus',label+I('next',15),done?'complete':'',label)).join('')+'</div>'+btn('download','download','Download website','primary'))
 break
 case 'jump':dialog.close();await act('open:'+k);break
 case 'download':if(dialog.open&&dialog.querySelector('.checkRows'))dialog.close();await download();break
 case 'skill':case 'custom':{
 const value=a==='custom'?$('#custom').value.trim():decodeURIComponent(k)
 if(!value)break
 const existing=skills().find(x=>x.toLowerCase()===value.toLowerCase())
 if(existing&&a==='custom'){toast('Skill already added');break}
 record();p.skills=existing?skills().filter(x=>x!==existing):[...skills(),value];update();break}
 case 'device':device=k;toolbar();break
 case 'preview':document.body.classList.toggle('preview');frame.scrollTop=0;$('#preview').innerHTML=document.body.classList.contains('preview')?I('close')+'Edit':I('eye')+'Preview';break
 case 'undo':case 'redo':{
 const [from,to]=a==='undo'?[past,future]:[future,past]
 if(from.length){to.push(p);p=from.pop();update()}break}
 case 'pdf':chooseCV();break
 case 'duplicate':{
 const copy=structuredClone(p[k][index])
 record()
 p[k].splice(+index+1,0,copy)
 update()
 const title=document.querySelector('[data-field="'+k+'.'+(+index+1)+'.title"]')
 title?.focus();title?.select()
 toast('Entry duplicated. Edit the copy or undo.')
 break}
 case 'add':record();p[k]??=[];p[k].push({title:'',detail:''});update();[...document.querySelectorAll('.entry input')].findLast(x=>x.dataset.field?.startsWith(k+'.')&&x.dataset.field.endsWith('title')).focus();break
 case 'backup':backup();break
 case 'restore':restore();break
 case 'earlier':case 'later':{
 const from=+index,to=from+(a==='earlier'?-1:1)
 if(to<0||to>=p[k].length)break
 record()
 const entry=p[k].splice(from,1)[0]
 p[k].splice(to,0,entry)
 update()
 const input=$('[data-field="'+k+'.'+to+'.title"]')
 input?.focus({preventScroll:true})
 input?.closest('.entry').scrollIntoView({block:'nearest'})
 break}
 case 'delete':record();p[k].splice(+index,1);update();break
 case 'remove':record();set(k,'');update(true,true);break
 case 'choose':record();set(k,index||'');update();break
 case 'upload':{
  const file=document.createElement('input');file.type='file';file.accept='image/*'
  file.onchange=async()=>{
   try{
    const img=await createImageBitmap(file.files[0])
    const c=document.createElement('canvas'),ratio=Math.min(1,1300/Math.max(img.width,img.height))
    c.width=Math.max(1,Math.round(img.width*ratio));c.height=Math.max(1,Math.round(img.height*ratio))
    const ctx=c.getContext('2d')
    ctx.fillStyle='#ffffff';ctx.fillRect(0,0,c.width,c.height)
    ctx.drawImage(img,0,0,c.width,c.height)
    img.close();record();set(k,c.toDataURL('image/jpeg',.84));update(true,true)
   }catch{toast('Choose a supported image file.')}
  };file.click();break}
 case 'menu':modal('Portfolio settings',input('title','Website title','text',p.title)+btn('generate','spark','Start a new portfolio','outline'),'Rename',({title})=>{record();p.title=title;update(true,true);dialog.close()});break
 case 'generate':modal('Start your portfolio','<p>Replace the current draft with your own details. You can undo this step.</p>'+input('name','Full name')+input('role','Professional title','text','','list="roles" placeholder="Frontend Developer"')+roleList()+'<label>Degree or course (optional)<input name="degree" placeholder="Your qualification"></label>'+'<label>College or university (optional)<input name="school"></label><label>Contact email (optional)<input type="email" name="email"></label>','Create portfolio',({name,role,degree,school,email})=>{
  record();createProfile({name,role,degree,school,email});update(true,true);dialog.close();
 });break
 case 'clear':modal('Clear saved draft','<p>Remove your saved draft, photos and CV from this browser? Download a copy first if you want to keep it.</p>','Clear draft',async()=>{
  clearTimeout(timer);revision++;pending=pending.catch(()=>{}).then(()=>browserDraft(null));await pending;past=[];future=[];p=structuredClone(sample);hasDraft=false;dirty=false;$('#saved').textContent='Sample';tab='Content';section='Profile';historyButtons();panel();site();dialog.close();toast('Saved draft cleared')
 });break
 case 'close':dialog.close();break
 }
}
async function start(){
 const license=savedLicense()
 if(license){
 try{await activate(license,refreshPlan);$('#plan').innerHTML=I('spark',15)+'Pro'}
 catch{toast('Unable to verify Pro. Check your connection or renew your plan.')}
 }
 new MutationObserver(()=>{
 const label=$('.mobileState')
 if(label)label.textContent=$('#saved').textContent
 }).observe($('#saved'),{childList:true})
 const draft=await browserDraft().catch(e=>{toast(e.message);return null})
 p=draft||structuredClone(sample);p.layout??='Code'
 $('#saved').textContent=draft?'On this device':'Sample'
 $('#preview').innerHTML=I('eye')+'Preview'
 $('#download').innerHTML='Download'+I('download',16)
 hasDraft=!!draft
 const brand=$('header .brand')
 brand.dataset.act='home';brand.tabIndex=0;brand.role='link'
 brand.onkeydown=e=>{if(e.key==='Enter')act('home')}
 if(location.search.includes('edit'))editor()
 else{
 landing()
 const preview=styles.findIndex(s=>!paid(s.layout)&&location.hash==='#preview-'+s.layout.toLowerCase())
 if(preview>=0){
 look(preview,true)
 history.replaceState({},'',location.pathname+location.search+'#templates')
 }
 if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'})
 }
 function receiveMembership(){
 if(!location.hash.startsWith('#membership='))return
 window.history.replaceState({},'',location.pathname+location.search)
 toast('Membership links are retired. Check Pro in your original checkout browser or contact support with your order number.')
 }
 window.addEventListener('storage',async event=>{
 if(event.key!=='devfolio.license'||!event.newValue||event.newValue!==savedLicense())return
 try{
 await activate(event.newValue,refreshPlan)
 refreshPlan()
 if(dialog.open&&dialog.className==='checkout')upgrade('approved')
 }catch{toast('Check your payment status in the original checkout browser.')}
 })
 window.addEventListener('hashchange',receiveMembership)
 await receiveMembership()
 if(location.hash.startsWith('#review='))review(dialog)
 window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#review='))review(dialog)})
 watchMembership(refreshPlan)
 monitor(refreshPlan,result=>{if(!dialog.open||dialog.className==='checkout')upgrade(result);else toast(result==='approved'?'Pro is active.':'Contact support to review your transfer.')})
 window.addEventListener('popstate',()=>{if(location.search.includes('edit'))editor();else if(!document.body.classList.contains('landing'))landing()})
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(b)act(b.dataset.act).catch(err=>toast(err.message))
 })
 document.addEventListener('input',e=>{
 if(e.target.id==='custom'){
 const query=e.target.value.trim().toLowerCase()
 let count=0
 for(const chip of document.querySelectorAll('.skillChoices button')){
 chip.hidden=!chip.textContent.toLowerCase().includes(query)
 if(!chip.hidden)count++
 }
 $('#suggestions').textContent=!query?'Suggested skills':count?'Matching skills':'Press Enter to add your own skill'
 return
 }
  const el=e.target,key=el.dataset.field;if(!key)return
  if(key==='bio'){
   if(e.isComposing)return
   editBio(el)
   if(el.value===p.bio)return
  }
  if(!el.dataset.edited||el.type==='checkbox')record()
  if(key==='bio')p.autoBio=false
  el.dataset.edited='yes';set(key,el.type==='checkbox'?el.checked:el.value);update(false)
  if(p.autoBio&&$('#bioText')){$('#bioText').value=p.bio;$('#bioCount').textContent=bioCount(p.bio)}
 })
 document.addEventListener('focusout',e=>{if(e.target.dataset)delete e.target.dataset.edited})
 window.addEventListener('pagehide',()=>{if(dirty)save().catch(()=>{})})
 window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}})
 document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&p&&!dialog.open&&!document.body.classList.contains('landing')){
 e.preventDefault();save().then(()=>toast('Draft saved on this device.'),()=>{});return
 }
 if((e.ctrlKey||e.metaKey)&&!e.altKey&&!dialog.open&&!document.body.classList.contains('landing')&&!e.target.matches('input,textarea,select,[contenteditable]')&&['z','y'].includes(e.key.toLowerCase())){
 e.preventDefault();act(e.shiftKey||e.key.toLowerCase()==='y'?'redo':'undo');return
 }
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!dialog.open&&document.body.classList.contains('landing')&&!e.target.matches('input,textarea')){
 e.preventDefault()
 $('.find input').focus()
 return
 }
 if(e.key==='Enter'&&e.target.id==='custom')act('custom');if(e.key==='Escape'&&!dialog.open&&document.body.classList.contains('preview'))act('preview')})
}
start().catch(e=>{
 document.body.className='live'
 frame.innerHTML='<div class="options"><h2>Unable to open this page</h2><p>'+esc(e.message)+'</p><a href="/">Open portfolio builder</a></div>'
})
