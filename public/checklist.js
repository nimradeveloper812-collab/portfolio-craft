const checks=[...document.querySelectorAll('.checkPanel input[type="checkbox"]')]
const count=document.querySelector('#count')
const meter=document.querySelector('progress')
const reset=document.querySelector('#resetChecks')
const note=document.querySelector('#storageNote')
const advice=document.querySelector('#advice')
const key='devfolio.portfolio-checklist.v1'
const initial=advice.textContent
meter.max=checks.length
reset.hidden=false

function render(persist){
 const done=checks.filter(input=>input.checked).map(input=>input.value)
 meter.value=done.length
 count.textContent=done.length+' of '+checks.length+' checked'
 reset.disabled=!done.length
 advice.textContent=done.length===checks.length
  ?'All checks complete. Copy the public link you just tested into your application.'
  :done.length?'Next check · '+checks.find(input=>!input.checked).nextElementSibling.firstElementChild.textContent:initial
 if(!persist)return
 try{
  if(done.length)localStorage.setItem(key,JSON.stringify(done))
  else localStorage.removeItem(key)
 }catch{note.hidden=false}
}

try{
 const done=JSON.parse(localStorage.getItem(key)||'[]')
 if(Array.isArray(done))for(const input of checks)input.checked=done.includes(input.value)
}catch{note.hidden=false}
for(const input of checks)input.addEventListener('change',()=>render(true))
reset.onclick=()=>{
 if(!confirm('Clear your checklist progress on this device?'))return
 for(const input of checks)input.checked=false
 render(true)
 checks[0].focus()
}
render(false)
