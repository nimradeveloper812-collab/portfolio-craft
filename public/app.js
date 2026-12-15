import {browserDraft} from '/draft.js'
import {professionalLayout,demoData} from '/layouts.js'
import {home,styles,fitMiniatures,visibleStyles} from '/home.js'
import {icon as I} from '/icons.js'
const $=s=>document.querySelector(s)
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const sample={title:"My Portfolio",name:'Maya Chen',role:'Frontend Developer',photo:'/maya.jpg',location:'San Francisco, CA',bio:'Computer science student building responsive websites and web apps with React and JavaScript.',available:true,email:'maya@example.com',github:'',linkedin:'',dribbble:'',theme:'Light',font:'Modern',layout:'Code',radius:14,degree:'BS Computer Science',school:'San Francisco State University',year:'2027',skills:['HTML','CSS','JavaScript','React','Tailwind CSS','Git'],projects:[{title:'StudyFlow',detail:'A study planner for tracking assignments and deadlines across courses.',tech:'React, Tailwind CSS',demo:'study'},{title:'Skycast',detail:'A weather dashboard with city search and five-day forecasts.',tech:'JavaScript, CSS',demo:'weather'}],experience:[]}
const api=async(path,data={})=>{
 const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 const result=await r.json().catch(()=>({error:r.status===413?'Draft too large for online storage. Download a copy.':'Online storage unavailable.'}))
 if(!r.ok)throw Error(result.error)
 return result
}
const live=location.pathname.startsWith('/p/')
let p,user,tab='Content',section='Profile',device='desktop',past=[],future=[],timer,notice,revision=0,pending=Promise.resolve(),dirty=false
const frame=$('#frame'),dialog=$('dialog')
const url=x=>/^https?:\/\//i.test(x)?esc(x):/^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(x)?'https://'+esc(x):''
const image=x=>/^\/(maya|wave|orb|villa|bloom|ali|horizon|flux)\.jpg$|^data:image\/jpeg;base64,/.test(x)?esc(x):''
const btn=(act,icon,text='',cls='',title=text||act)=>`<button type="button" class="${cls}" data-act="${act}" title="${esc(title)}">${I(icon)}${text}</button>`
function toast(msg){$('#toast').textContent=msg;clearTimeout(notice);notice=setTimeout(()=>$('#toast').textContent='',3400)}
const tracks={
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
const steps=['Profile','Skills','Projects','Career','Services','Highlights','Links']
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
 profiles:['Other links','link','Platform or label']
}
function listFields(key){
 const [heading,noun,label,description,date]=collections[key]
 const entries=(p[key]||[]).map((item,i)=>{
 const base=key+'.'+i+'.'
 return `<div class="entry">${field(base+'title',label)}${date?field(base+'date',date):''}${description?field(base+'detail',description,'',key!=='languages'):''}${!['languages','testimonials'].includes(key)?field(base+'url','Link','https://'):''}${btn('delete:'+key+':'+i,'trash','Remove')}</div>`
 }).join('')
 return `<div class="listFields"><h4>${heading}</h4>${entries}${btn('add:'+key,'plus','Add '+noun,'outline')}</div>`
}
function sections(p,key){
 const entries=(p[key]||[]).filter(x=>x.title?.trim())
 if(!entries.length)return ''
 return `<section class="extras" id="${key}"><h3>${collections[key][0]}</h3><div class="extraList">${entries.map(x=>{
 const title=url(x.url)?`<a target="_blank" rel="noopener" href="${url(x.url)}">${esc(x.title)}${I('arrow',15)}</a>`:esc(x.title)
 return `<div class="item">${x.date?`<small>${esc(x.date)}</small>`:''}<h4>${title}</h4>${x.detail?`<p>${key==='testimonials'?'“'+esc(x.detail)+'”':esc(x.detail)}</p>`:''}</div>`
 }).join('')}</div></section>`
}
const validPDF=x=>typeof x==='string'&&/^data:application\/pdf;base64,JVBERi0[A-Za-z0-9+/=]*$/.test(x)
function cvLink(p){
 if(validPDF(p.cv))return `<a href="${p.cv}" download="CV.pdf">${I('download',16)}Download CV</a>`
 return url(p.resume)?`<a target="_blank" rel="noopener" href="${url(p.resume)}">View CV ${I('arrow',15)}</a>`:''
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
 if(!validPDF(reader.result))return toast('Choose a valid PDF file.')
 record();p.cv=reader.result;update()
 }
 reader.readAsDataURL(pdf)
 }
 file.click()
}

function markup(p){
 p={...p,projects:p.projects.filter(x=>x.title?.trim())}
 const skills=()=>Array.isArray(p.skills)?p.skills:[]
 const mail=p.email?'mailto:'+encodeURIComponent(p.email).replace('%40','@'):''
 const link=(href,label,body)=>href?`<a href="${href}" aria-label="${label}" target="_blank" rel="noopener">${body}</a>`:''
 const name=esc(p.name),edu=[p.degree,p.school,p.year].filter(Boolean).map(esc)
 const links=[['GitHub',p.github],['LinkedIn',p.linkedin],['Dribbble',p.dribbble],...(p.profiles||[]).map(x=>[esc(x.title),x.url])].map(([label,x])=>link(url(x),label,label+I('arrow',15))).join('')
 const contact=mail||links||p.phone||p.resume||p.cv
 const style=styles.find(s=>s.layout===p.layout)||styles[1]
 const open=`<article class="${p.theme==='Dark'?'dark':p.theme==='Sand'?'sand':''} ${p.font==='Classic'?'classic':''} ${style.layout.toLowerCase()}Mode" style="--radius:${Number(p.radius)}px">`
 const nav=`<div class="sitebar"><strong>${image(p.photo)?`<img alt="" src="${image(p.photo)}">`:I('skills',24)}${name||'My portfolio'}</strong><nav> <a href="#about">About</a>${skills().length?'<a href="#skills">Skills</a>':''}${p.projects.length?'<a href="#work">Projects</a>':''}${edu.length?'<a href="#education">Education</a>':''}${contact?`<a href="#contact">Contact ${I('arrow',14)}</a>`:''}</nav></div>`
 const intro=` <div>
 ${p.available?`<small><em></em>${esc(p.availability||'Available for work')}</small>`:''}
 <h1><span>Hi, I’m </span><b>${name||'Your name'}</b></h1><h2>${esc(p.role)}</h2>
 <p>${esc(p.bio)}</p>
 <div class="actions">${p.projects.length?`<a class="cta" href="#work">View projects ${I('south',16)}</a>`:''}
 ${mail?`<a href="${mail}">${I('mail',16)}Get in touch</a>`:''}${cvLink(p)}</div></div>`
 const tech=` ${skills().length?`<section id="skills"><h3>Skills & expertise</h3><div class="stack">${skills().map(x=>`<span>${mark(x)}${esc(x)}</span>`).join('')}</div></section>`:''}`
 const work=` ${p.projects.length?`<section id="work"><h3>Featured projects</h3><div class="grid">${p.projects.map(x=>`<div class="project">${image(x.image)?`<img alt="" src="${image(x.image)}">`:x.demo==='study'||x.demo==='weather'?`<div class="mock ${x.demo}">${esc(x.title)}</div>`:''}<h4>${link(url(x.url),'Open project',esc(x.title)+I('arrow'))||esc(x.title)}</h4><p>${esc(x.detail)}</p>${x.outcome?`<p class="outcome"><strong>Result</strong> ${esc(x.outcome)}</p>`:''}${x.tech?`<small>${esc(x.tech)}</small>`:''}</div>`).join('')}</div></section>`:''}`
 const education=` ${edu.length?`<section id="education"><h3>Education</h3><h4>${edu[0]}</h4><p>${edu.slice(1).join(' · ')}</p></section>`:''}`
 const experience=sections(p,'experience')
 const services=sections(p,'services')
 const highlights=['publications','certifications','awards','testimonials','languages'].map(key=>sections(p,key)).join('')
 const moreEducation=sections(p,'studies')
 const footer=`<footer id="contact">${p.location?`<span>${I("pin",16)} ${esc(p.location)}</span>`:""}${mail?`<a href="${mail}">${esc(p.email)}</a>`:name}${p.phone?`<a href="tel:${p.phone.replace(/[^+0-9]/g,'')}">${esc(p.phone)}</a>`:''}${links}</footer>`
 const avatar=image(p.photo)?`<img class="profilePic" alt="" src="${image(p.photo)}">`:`<span class="monogram">${esc(p.name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join(''))}</span>`
 const art=key=>`<img class="art" alt="" src="${image(p.cover)||image(p.projects.find(x=>image(x.image))?.image)||'/'+key+'.jpg'}">`
 const photos=[image(p.cover),...p.projects.map(x=>image(x.image))].filter(Boolean)
 const pictures=(photos.length?photos:['/bloom.jpg','/horizon.jpg','/villa.jpg']).slice(0,3).map(src=>`<img src="${src}" alt="">`).join('')
 const pro=professionalLayout(style.layout,{nav,intro,avatar,art,pictures,work,skills:tech,education:education+moreEducation,career:experience,highlights,services,contact:footer})
 if(pro)return open+pro+'</article>'
 const content=tech+work+education+experience
 const terminal=`<div class="termBox"><div><i></i><i></i><i></i>profile.json</div><pre><b>{</b>
   "role": <strong>"${esc(p.role)}"</strong>,
   "skills": [
      ${skills().slice(0,4).map(x=>`<strong>"${esc(x)}"</strong>`).join(',<br>      ')}
   ],
   "projects": <strong>${p.projects.length}</strong>
<b>}</b></pre></div>`
 const stats=`<div class="metrics">${[[p.projects.length,'Projects'],[skills().length,'Skills'],[p.experience.length,'Roles']].filter(([n])=>n).map(([n,l])=>`<div><b>${String(n).padStart(2,'0')}</b>${l}</div>`).join('')}</div>`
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
 const extras=services+moreEducation+highlights
 if(style.layout==='Resume')body=body.slice(0,-12)+extras+'</div></div>'
 else body=body.slice(0,-footer.length)+extras+footer
 return open+body+'</article>'
}
function site(){
 frame.innerHTML=markup(p)
 if(live)document.title=[p.title||p.name,p.role].filter(Boolean).join(' — ')
}
let hasDraft=false
function example(style,i){
 const model={...sample,...style}
 if(i>=9)return markup({...model,...demoData(i)})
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
 return markup(model)
}
const mini=(style,i)=>`<div class="mini" inert><div class="canvas">${example(style,i).replace(/ id="[^"]*"/g,'')}</div></div>`
function templateOptions(){
 return '<div class="templates">'+styles.map((style,i)=>`<button type="button" data-act="style:${i}" class="${style.layout===p.layout?'active':''}">${mini(style,i)}<span class="label">${style.title}${style.layout===p.layout?I('check'):''}</span></button>`).join('')+'</div>'
}
function look(i){
 const style=styles[i]
 dialog.className='look'
 const list=visibleStyles(),pos=list.indexOf(i)
 const arrows=list.length>1?btn('look:'+list[(pos+list.length-1)%list.length],'prev','','','Previous template')+btn('look:'+list[(pos+1)%list.length],'next','','','Next template'):''
 dialog.innerHTML=`<div class="lookbar"><div class="arrows">${arrows}<strong>${style.title}</strong></div><div class="devices">${btn('screen:desktop','desktop','','selected','Desktop preview')}${btn('screen:mobile','mobile','','','Phone preview')}</div><div>${btn('use:'+i,'','Use template','primary') }${btn('close','close','','','Close preview')}</div></div><div class="lookbody"><div class="lookpage">${hasDraft?markup({...p,...style}):example(style,i)}</div></div>`
 dialog.showModal()
 dialog.querySelector('.lookpage').onclick=e=>{
 const link=e.target.closest('a')
 if(!link)return
 e.preventDefault()
 const href=link.getAttribute('href')
 if(href.startsWith('#'))dialog.querySelector(href)?.scrollIntoView({block:'start'})
 else dialog.querySelector('footer')?.scrollIntoView()
 }
}
function editor(){
 document.body.className=''
 $('#home').replaceChildren()
 if(!location.search.includes('edit'))window.history.pushState({},'', '/?edit')
 window.scrollTo({top:0,behavior:'instant'})
}
function landing(){
 document.body.className='landing'
 home({brand:$('header .brand').innerHTML,user:{...user,draft:hasDraft},render:(style,i)=>example(style,i).replace(/ id="[^"]*"/g,'')})
}
function applyStyle(i){
 const {layout,font,theme}=styles[i]
 Object.assign(p,{layout,font,theme})
 frame.scrollTop=0
}
function begin(i){
 if(hasDraft){
 editor()
 if(i!=null){record();applyStyle(i);tab='Design';update()}
 return
 }
 if(i==null){$('#templates').scrollIntoView();$('.find input').focus({preventScroll:true});return}
 const chosen=styles[i]
 modal('Create your portfolio',`<div class="reviewStyle">${mini(chosen,i)}${chosen.title}<input type="hidden" name="design" value="${i}">${btn('close','','Change')}</div>`+input('name','Full name','text','','placeholder="Your name"')+input('role','Professional title','text','','list="careers" placeholder="Select or enter a role"')+roleList().replace('id="roles"','id="careers"')+'<label>Degree or course (optional)<input name="degree" placeholder="Your qualification"></label>'+'<label>College or university (optional)<input name="school"></label><label>Contact email (optional)<input type="email" name="email"></label>','Continue to skills',data=>{
 createProfile(data)
 applyStyle(+data.design)
 editor();update();dialog.close()
 })
 fitMiniatures(dialog)
}
function writeBio(){
 const list=skills().slice(0,4)
 const tools=new Intl.ListFormat('en').format(list)
 const degree=p.degree?.trim().replace(/^(BS|MS|BA|BSc|MSc|B\.Sc\.|M\.Sc\.)\s+(in\s+)?/i,'')
 const intro=p.role.trim()?('I’m '+(/^[aeiou]/i.test(p.role)?'an ':'a ')+p.role.trim().replace(/\b[A-Z][a-z]+/g,w=>w.toLowerCase())+(p.location?.trim()?' based in '+p.location.trim():'')+'. '):''
 const focus=degree?'My background is in '+degree+(p.school?.trim()?' at '+p.school.trim():'')+'. ':''
 const project=p.projects.find(x=>x.title?.trim())
 return (intro+focus+(list.length?'My skills include '+tools+'. ':'')+(project?'My work includes '+project.title.trim()+'.':'')).trim()
}
function createProfile({name,role,email,degree,school}){
 if(!name.trim()||!role.trim())throw Error('Add your name and professional title.')
 p={...sample,name:name.trim(),role:role.trim(),email,degree,school,year:'',title:name+' — '+role,photo:'',location:'',skills:[],projects:[],experience:[],autoBio:true}
 p.bio=writeBio()
 tab='Content';section='Skills';frame.scrollTop=0;$('#fields').scrollTop=0
}
function historyButtons(){
 if(!user.email)$('#account').textContent=p.name.trim().split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase()||'Me'
 $('#history').innerHTML=btn('undo','undo','','','Undo')+btn('redo','redo','','','Redo')
 $('#history').firstChild.disabled=!past.length
 $('#history').lastChild.disabled=!future.length
 $('#title').innerHTML=`<span>${esc(p.title||'My portfolio')}</span>`+I('down',15)
}
function save(){
 clearTimeout(timer)
 const n=revision,draft=JSON.parse(JSON.stringify(p))
 pending=pending.catch(()=>{}).then(()=>user.browserOnly?browserDraft(draft):api('save',draft))
 pending.then(()=>{if(n===revision){dirty=false;$('#saved').innerHTML=user.browserOnly?'On this device':I('cloud')+'Saved'}},e=>{$('#saved').textContent='Unsaved';toast(e.message)})
 return pending
}
function update(render=true){
 if(p.autoBio)p.bio=writeBio()
 hasDraft=true;dirty=true;revision++;clearTimeout(timer);timer=setTimeout(save,450)
 $('#saved').textContent='Saving…'
 historyButtons();site();if(render)panel()
}
function record(){past.push(structuredClone(p));if(past.length>35)past.shift();future=[]}
const get=(path)=>path.split('.').reduce((v,k)=>v[k],p)
function set(path,value){const parts=path.split('.'),k=parts.pop();(parts.length?get(parts.join('.')):p)[k]=value}
const field=(key,label,ph='',area=false)=>`<label>${label}${area?`<textarea rows="3" data-field="${key}">${esc(get(key))}</textarea>`:`<input data-field="${key}" value="${esc(get(key))}" placeholder="${ph}">`}</label>`
const photo=key=>`<div class="photo">${get(key)?`<img alt="" src="${image(get(key))}">`:''}${btn('upload:'+key,'upload',key==='photo'?'Upload photo':'Cover image','outline')}${get(key)?btn('remove:'+key,'trash','','','Remove image'):''}</div>`
const toggle=(key,label)=>`<label class="toggle">${label}<input type="checkbox" data-field="${key}" ${get(key)?'checked':''}></label>`
const roleList=()=>`<datalist id="roles">${Object.keys(tracks).map(x=>`<option value="${x}"></option>`).join('')}</datalist>`
const skillButton=(x,selected)=>btn('skill:'+encodeURIComponent(x).replaceAll("'","%27"),selected?'close':'plus',esc(x),selected?'picked':'',selected?'Remove '+x:'Add '+x)
function fields(s){
 if(s==='Profile')return photo('photo')+field('name','Full name','Your name')+field('role','Professional title','Choose or type a role').replace('<input','<input list="roles"')+roleList()+
 `<div class="bio">${field('bio','About me','Write a few lines or generate a bio.',true)}${btn('bio','spark','Generate bio')}</div>`+field('location','Location','City, country')+toggle('available','Show availability')+field('availability','Availability message','Available for work')+(['Form','Petal','Lens','Poster','Flux','Horizon'].includes(p.layout)?'<h4>Cover photo</h4>'+photo('cover'):'')
 if(s==='Skills'){
 const options=[...new Set([...(Object.hasOwn(tracks,p.role)?tracks[p.role]:[]),...Object.values(tracks).flat()])]
 return `<p>Select your areas of expertise or add a custom skill.</p><div class="chips">${skills().map(x=>skillButton(x,true)).join('')}</div><div class="custom"><input aria-label="Custom skill" placeholder="Add another skill" id="custom">${btn('custom','plus','','outline','Add skill')}</div>Suggested skills<div class="chips">${options.filter(x=>!skills().includes(x)).map(x=>skillButton(x,false)).join('')}</div>`
 }
 if(s==='Links')return '<p>Include only contact details and CV information you want to make public.</p>'+field('email','Email','you@example.com')+field('phone','Phone','Include country code')+field('linkedin','LinkedIn','https://')+field('github','GitHub','https://')+(p.dribbble?field('dribbble','Dribbble','https://'):'')+listFields('profiles')+'<h4>Résumé / CV</h4>'+(validPDF(p.cv)?btn('remove:cv','trash','Remove attached PDF','outline'):field('resume','CV link','https://')+btn('pdf','upload','Upload PDF (4 MB max)','outline'))
 if(s==='Career')return listFields('experience')+'<h4>Education</h4>'+field('degree','Degree or course','Your qualification')+field('school','School or institution','Your institution')+field('year','Year or dates','2024 – 2026')+listFields('studies')
 if(s==='Services')return '<p>Describe what you offer and link to a booking page or work sample.</p>'+listFields('services')+listFields('testimonials')
 if(s==='Highlights')return listFields('certifications')+listFields('awards')+listFields('publications')+listFields('languages')
 const k=s.toLowerCase(),project=k==='projects'
 return (project?'<p>Show your best work. Explain your contribution and the outcome.</p>':'')+p[k].map((x,i)=>{
 const base=k+'.'+i+'.'
 return `<div class="entry">${project?photo(base+'image'):''}${field(base+'title',project?'Project name':'Position & company') }${field(base+'detail','Description',project?'What was your role?':'',true)}${project?field(base+'outcome','Result or impact','What changed?')+field(base+'tech','Skills or tools used','')+field(base+'url','Project or case study link','https://'):''}${btn('delete:'+k+':'+i,'trash','Remove')}</div>`
 }).join('')+btn('add:'+k,'plus',project?'Add project':'Add experience','outline')
}
function panel(){
 const names=[...steps,'Design','Settings']
 const current=tab==='Content'?section:tab
 const pos=steps.indexOf(current)
 $('#tabs').innerHTML=names.map((t,i)=>btn((i<steps.length?'open:':'tab:')+t,t.toLowerCase(),t,t===current?'active':'')).join('')
 const choices=(k,items)=>`<div class="choices">${items.map(x=>btn('choose:'+k+':'+x,'',x,p[k]===x?'active outline':'outline')).join('')}</div>`
 const heading=`<div class="stepHeading"><h2>${current==='Profile'?'Your profile':current}</h2>${pos>=0?`<span>Step ${pos+1} of ${steps.length}</span>`:''}</div>${pos>=0?`<div class="progress">${steps.map((_,i)=>`<b class="${i<=pos?'done':''}"></b>`).join('')}</div>`:''}`
 $('#fields').innerHTML=`<div class="fields options">${heading}${pos>=0?fields(current):tab==='Design'?'Template'+templateOptions()+'Color theme'+choices('theme',['Light','Sand','Dark'])+'Typography'+choices('font',['Modern','Classic'])+`<label>Image corner radius<input type="range" min="0" max="48" data-field="radius" value="${Number(p.radius)}"></label>`:field('title','Website title')+btn('publish','globe',user.browserOnly?'Sharing options':user.slug?'Manage publication':'Publish website','outline')+btn('account','profile',user.browserOnly?'Browser storage':'Account settings','outline')+btn('generate','spark','Start a new portfolio','outline')}</div>`
 if(current==='Design')fitMiniatures($('#fields'))
 $('.foot').innerHTML=(pos===0&&!hasDraft?btn('generate','spark','Start with my details','start'):'')+(pos>=0&&pos<steps.length-1?btn('open:'+steps[pos+1],'next','Next: '+steps[pos+1],'primary forward'):btn('download','download','Download website','primary'))
}
async function download(){
 const clone=$('#frame article').cloneNode(true)
 const embed=async path=>{
 const blob=await (await fetch(path)).blob()
 return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob)})
 }
 const style=await (await fetch('/style.css')).text()
 const css=style.replaceAll('/dm.woff2',await embed('/dm.woff2')).replaceAll('/code.jpg',p.layout!=='Code'?'':await embed('/code.jpg'))
 for(const img of clone.querySelectorAll('img'))if(!img.src.startsWith('data:'))img.src=await embed(img.src)
 const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(p.title)}</title><style>${css}</style><body class="live"><main><section id="stage"><div id="frame">${clone.outerHTML}</div></section></main></body></html>`
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download='portfolio.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function toolbar(){
 $('#toolbar').innerHTML=`<span><em></em>Live preview</span><div>${['desktop','tablet','mobile'].map(d=>btn('device:'+d,d,'',d===device?'selected':'',d+' preview')).join('')}</div>${btn('preview','expand','','','Full screen preview')}`
 frame.className=device
}
function modal(title,body,submit,fn){
 dialog.className=""
 dialog.innerHTML=`<form><div class="heading">${title}${btn('close','close','','','Close')}</div>${body}${submit?`<button class="primary">${submit}</button>`:''}<small id="error"></small></form>`
 dialog.querySelector('form').onsubmit=async e=>{
 e.preventDefault()
 const form=e.target
 try{form.querySelector('.primary').disabled=true;await fn(Object.fromEntries(new FormData(form)))}
 catch(err){form.querySelector('.primary').disabled=false;$('#error').textContent=err.message}
 }
 dialog.showModal()
}
const input=(name,label,type='text',value='',extra='')=>`<label>${label}<input required name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`
function publication(){
 const slug=user.slug||p.name.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,48)
 const address=location.origin+'/p/'
 const suggestions=[
 [!p.name.trim(),'Profile','Add your name'],
 [!skills().length,'Skills','Select your skills'],
 [!p.projects.some(x=>x.title.trim()),'Projects','Show your work'],
 [p.email==='maya@example.com'||!(p.email||url(p.github)||url(p.linkedin)),'Links','Add your contact details']
 ].filter(([show])=>show)
 const review=suggestions.length?'<div class="checklist"><p>Before you share</p>'+suggestions.map(([,step,label])=>btn('review:'+step,step.toLowerCase(),label+I('next',15),'',label)).join('')+'</div>':''
 modal('Publish website',review+btn('download','download','Download website','outline')+(user.slug?`<a href="/p/${esc(user.slug)}" target="_blank">View published site ↗</a>`+btn('copy','links','Copy link','outline')+btn('unpublish','globe','Unpublish','outline'):'')+
 input('slug',address,'text',slug,'pattern="[a-z0-9][a-z0-9\\-]{1,47}"')+
 '<p>Use 2–48 lowercase letters, numbers or hyphens. Anyone who can reach this server can view the published page.'+(!user.email?' Create an account to keep access across devices.':'')+'</p>',user.slug?'Publish changes':'Publish website',async({slug})=>{
 await save();await api('publish',{slug,draft:p});user.slug=slug;panel()
 modal('Your site is published',`<a target="_blank" href="/p/${slug}">${address}${slug} ↗</a>`+btn('copy','links','Copy link','primary'))
 })
}
async function act(action){
 const [a,k,index]=action.split(':')
 switch(a){
 case 'review':dialog.close();if(document.body.classList.contains('preview'))await act('preview');await act('open:'+k);break
 case 'home':window.history.pushState({},'', '/');landing();break
 case 'nav':$('.top').classList.toggle('show');break
 case 'begin':if(!hasDraft){$('.noResults button').click();$('#templates').scrollIntoView();$('.find input').focus({preventScroll:true})}else begin();break
 case 'look':look(+k);break
 case 'screen':dialog.querySelector('.lookpage').classList.toggle('small',k==='mobile');dialog.querySelectorAll('[data-act^="screen:"]').forEach(el=>el.classList.toggle('selected',el.dataset.act===action));break
 case 'use':dialog.close();begin(+k);break
 case 'style':record();applyStyle(+k);update();break
 case 'tab':tab=k;panel();$('#fields').scrollTop=0;break
 case 'open':{
 tab='Content';section=k;panel();$('#fields').scrollTop=0
 const target=$('#'+({Profile:'about',Skills:'skills',Projects:'work',Career:p.experience.length?'experience':'education',Services:'services',Highlights:'certifications',Links:'contact'}[k]))
 if(target)target.scrollIntoView({block:'nearest'})
 break}
 case 'download':await download();break
 case 'bio':{
 record()
 p.autoBio=true
 update();break}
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
 case 'add':record();p[k]??=[];p[k].push({title:'',detail:''});update();[...document.querySelectorAll('.entry input')].findLast(x=>x.dataset.field?.startsWith(k+'.')&&x.dataset.field.endsWith('title')).focus();break
 case 'delete':record();p[k].splice(+index,1);update();break
 case 'remove':case 'choose':record();set(k,index||'');update();break
 case 'upload':{
 const file=document.createElement('input');file.type='file';file.accept='image/*'
 file.onchange=async()=>{
 try{
 const img=await createImageBitmap(file.files[0])
 const c=document.createElement('canvas'),ratio=Math.min(1,1300/Math.max(img.width,img.height))
 c.width=img.width*ratio;c.height=img.height*ratio
 c.getContext('2d').drawImage(img,0,0,c.width,c.height)
 img.close();record();set(k,c.toDataURL('image/jpeg',.84));update()
 }catch{toast('Choose a supported image file.')}
 };file.click();break}
 case 'menu':modal('Portfolio settings',input('title','Website title','text',p.title)+btn('generate','spark','Generate portfolio','outline'),'Rename',({title})=>{record();p.title=title;update();dialog.close()});break
 case 'generate':modal('Start your portfolio','<p>Replace the current draft with your own details. You can undo this step.</p>'+input('name','Full name')+input('role','Professional title','text','','list="roles" placeholder="Frontend Developer"')+roleList()+'<label>Degree or course (optional)<input name="degree" placeholder="Your qualification"></label>'+'<label>College or university (optional)<input name="school"></label><label>Contact email (optional)<input type="email" name="email"></label>','Create portfolio',({name,role,degree,school,email})=>{
 record();createProfile({name,role,degree,school,email});update();dialog.close();
 });break
 case 'publish':if(user.browserOnly)return act('account');publication();break
 case 'unpublish':await api('unpublish');user.slug=null;dialog.close();panel();toast('Website unpublished');break
 case 'copy':await navigator.clipboard.writeText(location.origin+'/p/'+user.slug);dialog.close();toast('Link copied');break
 case 'close':dialog.close();break
 case 'account':case 'login':{
 if(user.browserOnly){
  modal('Saved on this device','<p>Drafts stay in this browser. Clearing site data deletes your draft. Download your website to keep a copy or upload it to a web host.</p><p>Sign-in and hosted publishing require an online database.</p>'+btn('download','download','Download website','primary'))
  break
 }
 if(user.email){modal('Account',`<p>${esc(user.email)}</p>`+btn('logout','profile','Sign out','outline'));break}
 const login=a==='login'
 modal(login?'Sign in':'Create account',`<p>${login?'Signing in replaces this guest session with your saved portfolio.':'Keep this portfolio and access it from other devices. Guest access expires after 30 days.'}</p>`+input('email','Email','email')+input('password','Password (8+ characters)','password','','minlength="8"')+btn(login?'account':'login','',login?'Create account':'Already registered? Sign in'),login?'Sign in':'Create account',async data=>{if(dirty)await save();await api(login?'login':'register',data);location.assign('/?edit')});break}
 case 'logout':if(dirty)await save();await api('logout');location.assign('/')
 }
}
async function start(){
 if(live){document.body.className='live';p=await api('site/'+location.pathname.slice(3));site();return}
 user=await api('load').catch(()=>({browserOnly:true}))
 if(user.browserOnly){
  user.draft=await browserDraft().catch(e=>{toast(e.message);return null})

 }
 p=user.draft||structuredClone(sample);p.layout??='Code'
 $('#saved').innerHTML=user.browserOnly?'On this device':I('cloud')+'Saved'
 $('#preview').innerHTML=I('eye')+'Preview'
 $('#publish').innerHTML=user.browserOnly?'Download'+I('download',16):'Publish'+I('arrow',16)
 if(user.browserOnly)$('#publish').dataset.act='download'
 if(user.email)$('#account').textContent=user.email[0].toUpperCase()
 hasDraft=!!user.draft
 const brand=$('header .brand')
 brand.dataset.act='home';brand.tabIndex=0;brand.role='link'
 brand.onkeydown=e=>{if(e.key==='Enter')act('home')}
 historyButtons();panel();site();toolbar()
 if(location.search.includes('edit'))editor();else landing()
 window.addEventListener('popstate',()=>{if(location.search.includes('edit'))editor();else if(!document.body.classList.contains('landing'))landing()})
 document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(b)act(b.dataset.act).catch(err=>toast(err.message))
 })
 document.addEventListener('input',e=>{
 const el=e.target,key=el.dataset.field;if(!key)return
 if(!el.dataset.edited||el.type==='checkbox')record()
 if(key==='bio')p.autoBio=false
 el.dataset.edited='yes';set(key,el.type==='checkbox'?el.checked:el.value);update(false)
 if(p.autoBio&&key!=='bio'&&$('[data-field=bio]'))$('[data-field=bio]').value=p.bio
 })
 document.addEventListener('focusout',e=>{if(e.target.dataset)delete e.target.dataset.edited})
 window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}})
 document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='custom')act('custom');if(e.key==='Escape'&&!dialog.open&&document.body.classList.contains('preview'))act('preview')})
}
start().catch(e=>{
 document.body.className='live'
 frame.innerHTML='<div class="options"><h2>Unable to open this page</h2><p>'+esc(e.message)+'</p><a href="/">Open portfolio builder</a></div>'
})
