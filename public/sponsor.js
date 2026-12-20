const key='devfolio.ads.v1'
const slot=document.querySelector('.sponsor')
const options=document.querySelector('.adChoice')
const space=document.querySelector('.adSpace')
const settings=document.querySelector('.privacyLinks button')
function preference(){
 try{
 const record=JSON.parse(localStorage.getItem(key))
 if(record?.until>Date.now()&&['yes','no'].includes(record.value))return record.value
 }catch{}
}
function loadUnit(){
 if(space.querySelector('ins'))return
 const client='ca-pub-4933513982054789'
 const unit=document.createElement('ins')
 unit.className='adsbygoogle'
 unit.style.display='block'
 Object.assign(unit.dataset,{adClient:client,adSlot:'5334274922',adFormat:'auto',fullWidthResponsive:'true'})
 const observer=new MutationObserver(()=>{
 if(unit.dataset.adStatus==='unfilled')slot.hidden=true
 if(unit.dataset.adStatus)observer.disconnect()
 })
 observer.observe(unit,{attributes:true,attributeFilter:['data-ad-status']})
 space.append(unit)
 const google=document.createElement('script')
 google.async=true
 google.crossOrigin='anonymous'
 google.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+client
 google.onerror=()=>{slot.hidden=true;observer.disconnect()}
 google.onload=()=>{
 try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}
 catch{slot.hidden=true;observer.disconnect()}
 }
 document.head.append(google)
}
function display(value){
 slot.hidden=value==='no'
 options.hidden=Boolean(value)
 space.hidden=value!=='yes'
 if(value==='yes')loadUnit()
}
async function setup(){
 if(window.self!==window.top||location.hostname!=='devfolio-craft.nimradev.site'||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return
 const response=await fetch('/api/ad-region',{cache:'no-store'})
 if(!response.ok||(await response.json()).allowed!==true)return
 settings.hidden=false
 settings.onclick=()=>{
 try{localStorage.removeItem(key)}catch{}
 if(space.querySelector('ins')){location.reload();return}
 display()
 options.querySelector('button').focus()
 }
 for(const button of options.querySelectorAll('button')){
 button.onclick=()=>{
 try{localStorage.setItem(key,JSON.stringify({value:button.value,until:Date.now()+180*86400000}))}catch{}
 display(button.value)
 }
 }
 window.addEventListener('storage',event=>{
 if((event.key===key||event.key===null)&&space.querySelector('ins')&&preference()!=='yes')location.reload()
 })
 window.addEventListener('pageshow',event=>{if(event.persisted&&space.querySelector('ins')&&preference()!=='yes')location.reload()})
 display(preference())
}
setup().catch(()=>{slot.hidden=true})
