import {translate} from './extras.js'
import {icon} from './icons.js'

// Resolve bare domains as web addresses, never as paths relative to portfolio.html.
export function webLink(value){
 const text=value?.trim()
 if(!text||/[\s\\]/.test(text))return ''
 try{
 const u=new URL(/^https?:\/\//i.test(text)?text:'https://'+text)
 if(!['http:','https:'].includes(u.protocol)||u.username||u.password||!u.hostname.includes('.'))return ''
 return u.href
 }catch{return ''}
}
export function profileLink(key,value){
 const text=value?.trim()
 if(!text)return ''
 const handle=text.replace(/^@/,'')
 if(key==='linkedin'){
 if(/^(in\/)?[\w-]+\/?$/i.test(handle))return 'https://www.linkedin.com/in/'+handle.replace(/^in\//i,'')
 const raw=webLink(text)
 if(!raw)return ''
 const u=new URL(raw)
 if(!/(^|\.)linkedin\.com$/i.test(u.hostname)||u.pathname==='/')return ''
 u.protocol='https:'
 return u.href
 }
 if(key==='github'&&/^[\w-]+$/.test(handle))return 'https://github.com/'+handle
 return webLink(text)
}
function whatsapp(value){
 const digits=value?.trim().replace(/[ ()-]/g,'').replace(/^\+|^00/,'')
 return /^[1-9]\d{6,14}$/.test(digits)?'https://wa.me/'+digits:''
}
function emailAddress(value){
 const address=value?.trim()
 return /^[^\s@,;<>?&#]+@[^\s@,;<>?&#]+\.[^\s@,;<>?&#]+$/.test(address)?address:''
}
export function contactIssue(p){
 if(p.email?.trim()&&!emailAddress(p.email))return ['email','Check your email address']
 if(p.linkedin?.trim()&&!profileLink('linkedin',p.linkedin))return ['linkedin','Enter a LinkedIn profile link or username']
 if(p.whatsapp?.trim()&&!whatsapp(p.whatsapp))return ['whatsapp','Include your WhatsApp country code, for example +92']
 for(const key of ['github','dribbble','personalSite','resume']){
 if(p[key]?.trim()&&!profileLink(key,p[key]))return [key,'Check your '+({github:'GitHub',dribbble:'Dribbble',personalSite:'website',resume:'CV'})[key]+' link']
 }
 for(const [i,item] of (p.profiles||[]).entries()){
 if(!item.title?.trim()&&!item.url?.trim())continue
 if(!item.title?.trim())return ['profiles.'+i+'.title','Add a label for link '+(i+1)]
 if(!webLink(item.url))return ['profiles.'+i+'.url','Check the address for link '+(i+1)]
 }
}
export function contactDetails(p,esc){
 const t=label=>translate(p,label)
 const link=(href,body,label='')=>href?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer"${label?` aria-label="${esc(label)}"`:''}>${body}</a>`:''
 const address=emailAddress(p.email)
 const gmail=address?'https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(address):''
 const linked=profileLink('linkedin',p.linkedin)
 const actions=link(gmail,icon('mail',16)+t('Get in touch'),t('Compose in Gmail'))+
 link(linked,icon('linkedin',15)+'LinkedIn')
 const socials=[
 ['LinkedIn',linked],['GitHub',profileLink('github',p.github)],
 [t('Website'),webLink(p.personalSite)],['Dribbble',webLink(p.dribbble)],
 ...(p.profiles||[]).map(x=>[x.title?.trim(),webLink(x.url)])
 ].map(([name,href])=>name?link(href,esc(name)+icon('arrow',15)):'').join('')
 const phone=p.phone?.trim().replace(/[^+0-9]/g,'')
 const methods=link(gmail,icon('mail',17)+'<bdi>'+esc(address)+'</bdi>'+icon('arrow',14))+
 (address?'<a href="mailto:'+encodeURIComponent(address).replace('%40','@')+'">'+t('Email app')+'</a>':'')+
 (phone?'<a href="tel:'+phone+'"><bdi>'+esc(p.phone)+'</bdi></a>':'')+
 link(whatsapp(p.whatsapp),'WhatsApp'+icon('arrow',15))
 const location=p.location?.trim()?'<span>'+icon('pin',16)+esc(p.location.trim())+'</span>':''
 const note=p.contactNote?.trim()
 const footer='<footer id="contact" class="contactPanel">'+
 (methods||socials?'<div class="contactIntro"><h3>'+t('Get in touch')+'</h3>'+location+'</div>'+
 (note?'<p>'+esc(note)+'</p>':'')+
 (methods?'<div class="contactMethods">'+methods+'</div>':'')+
 (socials?'<div class="contactProfiles">'+socials+'</div>':''):location+esc(p.name))+'</footer>'
 return {actions,footer,hasContact:Boolean(methods||socials)}
}
