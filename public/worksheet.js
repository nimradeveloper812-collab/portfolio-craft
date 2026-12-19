const inputs=[...document.querySelectorAll('#worksheet textarea')]
const preview=document.querySelector('#worksheet output')
const copy=document.querySelector('#worksheet button')
const feedback=document.querySelector('#worksheet [role=status]')
function compose(){
 const text=inputs.map(input=>input.value.trim()).filter(Boolean).join(' ')
 preview.textContent=text||'Your sentences will appear here.'
 copy.disabled=!text
 feedback.textContent=''
}
inputs.forEach(input=>input.addEventListener('input',compose))
window.addEventListener('pageshow',compose)
copy.addEventListener('click',async()=>{
 try{
 await navigator.clipboard.writeText(preview.textContent)
 feedback.textContent='Copied. Paste it into your project description.'
 }catch{
 const range=document.createRange()
 range.selectNodeContents(preview)
 const selection=window.getSelection()
 selection.removeAllRanges()
 selection.addRange(range)
 feedback.textContent='Text selected. Use your device’s Copy command.'
 }
})
