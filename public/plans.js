import {icon as I} from '/icons.js'
const free=new Set(['Portrait','Code','Bento','Resume','Form','Executive','Horizon','Terminal'])
export const paid=layout=>!free.has(layout)
export const badge='<span class="tier">'+I('spark',13)+' Pro</span>'
export const account={expiry:0,tools:null}
const phone='03255457982',whatsapp='923255457982',email='nimra.developer.8122005@gmail.com'
const storageKey='devfolio.license',deviceKey='devfolio.device'
let timeout
function device(){
 let value=localStorage.getItem(deviceKey)
 if(!/^[A-F0-9]{12}$/.test(value||'')){
 value=Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()
 localStorage.setItem(deviceKey,value)
 }
 return value
}
export function active(){return !!account.tools&&account.expiry>Date.now()}
export function savedLicense(){try{return localStorage.getItem(storageKey)}catch{return null}}
export async function activate(key,onExpire){
 if(!/^DF1\.\d{13}\.[\w-]{86}$/.test(key))throw Error('Paste the full activation key starting with DF1.')
 const response=await fetch('/api/pro',{method:'POST',headers:{Authorization:'Bearer '+device()+':'+key},cache:'no-store',signal:AbortSignal.timeout(9000)})
 if(response.status===403)throw Error('This key is expired or belongs to another browser. Check your browser code.')
 if(!response.ok)throw Error('Could not verify your key. Please try again.')
 const {expiry}=await response.json()
 if(expiry<=Date.now())throw Error('Check your device clock or renew your plan.')
 const tools=await import('/api/pro?access='+expiry)
 localStorage.setItem(storageKey,key)
 account.tools=tools
 account.expiry=expiry
 clearTimeout(timeout)
 function check(){
 if(active())timeout=setTimeout(check,Math.min(86400000,account.expiry-Date.now()+50))
 else{account.tools=null;onExpire()}
 }
 check()
}
const items=values=>'<ul>'+values.map(x=>`<li>${I('check',16)}${x}</li>`).join('')+'</ul>'
export function pricing(){
 return `<section class="wrap plans" id="pricing">
 <div class="planTitle"><span>PRICING</span><h2>Start free. Upgrade when you’re ready.</h2><p>No sign-up or automatic charges. Your work stays in your browser.</p></div>
 <div class="planGrid"><div class="priceCard"><h3>Free</h3><p>For your first portfolio</p>
 <strong>Rs 0</strong> <small>forever</small>
 ${items(['8 portfolio templates','Projects, skills and experience','CV upload and contact links','HTML download with Devfolio credit'])}
 <button class="outline" data-act="begin">Open builder ${I('next')}</button></div>
 <div class="priceCard featured"><h3>${I('spark',22)} Pro</h3><p>For job seekers and freelancers</p>
 <strong>Rs 499</strong> <small>per month</small>
 ${items(['All 25 templates and no Devfolio credit','Photo gallery, blog and booking links','Printable PDF résumé','Custom URL metadata and optional analytics'])}
 <button class="primary" data-act="upgrade">${active()?'Manage Pro':'Get Pro'} ${I('next')}</button></div></div>
 <button class="keyLink" data-act="activate">Already approved? Enter activation key</button>
 </section>`
}
const orderKey='devfolio.receipt'
const validReference=x=>typeof x==='string'&&/^[A-Z0-9][A-Z0-9-]{4,47}$/.test(x)
const copyRow=(label,value)=>`<div class="codeLine"><div>${label}<b>${value}</b></div><button type="button" data-copy="${value}" aria-label="Copy ${label}">${I('copy',15)} Copy</button></div>`

export function checkout(dialog,why,refresh){
 const code=device()
 let receipt
 try{receipt=JSON.parse(localStorage.getItem(orderKey))}catch{}
 const pending=receipt?.code===code&&validReference(receipt.reference)
 let reference=pending?receipt.reference:''
 let submitted=reference
 let sent=!!pending
 let step=why==='activate'||sent||localStorage.getItem('devfolio.awaiting')==='yes'?2:0
 const jump=(n,label)=>`<button type="button" class="jump" data-step="${n}">${label}</button>`
 const warning='Never share your PIN or OTP.'
 const chat=text=>'https://wa.me/'+whatsapp+'?text='+encodeURIComponent(text)
 const proofMessage=()=>chat(`Devfolio Pro | PKR 499 | 1 month\nBrowser code: ${code}\nEasypaisa transaction ID: ${reference}\nPlease verify the attached receipt and send my activation key.`)
 const help=chat('Devfolio Pro payment help | Browser code: '+code)
 const expires=active()?new Date(account.expiry).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):''
 dialog.className='checkout'
 const find=selector=>dialog.querySelector(selector)
 function draw(){
 dialog.innerHTML=`<div class="bill">
 <div class="billSide">
 <div class="billBrand">${I('services',25)} Devfolio <span>PRO</span></div>
 <div class="billPrice"><div>${expires?'Renewal':'One month of Pro'}</div><strong>Rs 499</strong><span>PKR</span></div>
 <div class="benefits">${items(['All 25 portfolio designs','Unbranded HTML export','PDF résumé and booking links','Photo gallery and blog'])}</div>
 <div class="billTerms">${I('calendar',17)}<div><b>Manual renewal</b><p>${expires?'Active until '+expires+'. Renewing adds a month to your current term.':'One month starts on approval. No automatic charges.'}</p></div></div>
 </div>
 <div class="billMain">
 <button class="billClose" aria-label="Close checkout" data-act="close">${I('close',18)}</button>
 <div class="billProgress">${['Transfer','Receipt','Activate'].map((name,n)=>`<span class="${n===step?'current':''}" ${n===step?'aria-current="step"':''}><b>${n+1}</b>${name}</span>`).join('')}</div>
 <div class="billBody">
 ${step===0?`<h2 tabindex="-1">Pay with Easypaisa</h2>
 <p>Open your Easypaisa app and send the amount below. Check the recipient in your wallet before confirming.</p>
 ${sent?'<p class="waiting">You marked your receipt as sent. Check WhatsApp before making another payment.</p>':''}
 <div class="walletBox">
 <div class="walletName">${I('wallet',20)} Easypaisa <span>Wallet transfer</span></div>
 ${copyRow('Recipient number',phone)}
 <div class="totalLine">Amount to send <strong>PKR 499</strong></div>
 </div>
 <div class="notice">${I('shield',16)} ${warning}</div>
 <button type="button" class="primary" data-step="1">I’ve made the transfer ${I('next',17)}</button>
 ${jump(2,'Already approved? Enter your key')}`:step===1?`
 <h2 tabindex="-1">Send your receipt</h2>
 <p>Enter the transaction ID from your Easypaisa receipt. Your browser code will be included in the WhatsApp message.</p>
 <form id="receiptForm">
 <label>Transaction ID<input required maxlength="48" name="reference" value="${reference}" placeholder="Enter the ID on your receipt" autocomplete="off" spellcheck="false"></label>
 <small role="alert"></small>
 <div class="notice">${I('eye',17)} Attach the screenshot in WhatsApp. Show the amount and transaction ID. Hide unrelated details.</div>
 <a class="proof" href="${proofMessage()}" target="_blank" rel="noopener noreferrer">Open WhatsApp ${I('arrow',16)}</a>
 <button class="primary">I’ve sent the receipt ${I('next',17)}</button>
 </form>
 <div class="jumpRow">${jump(0,'Back to transfer')}${jump(2,'I have a key')}</div>`:`
 <h2 tabindex="-1">${sent?'Awaiting approval':'Activate Pro'}</h2>
 <p>${sent?'You marked the receipt as sent. We’ll check the transfer and reply on WhatsApp with your key. Please don’t pay again.':'Paste the key sent after manual payment approval. Use the same browser you used to request access.'}</p>
 ${sent?`<div class="waiting">Easypaisa reference <b>${submitted}</b></div>`:''}
 ${copyRow('Browser code',code)}
 <form id="activateForm"><label>Activation key<input name="license" autocomplete="off" placeholder="DF1.…" required maxlength="180" spellcheck="false"></label>
 <small role="alert"></small><button class="primary">Activate Pro ${I('next',16)}</button></form>
 <div class="jumpRow">${jump(0,'Transfer details')}${jump(1,sent?'Resend receipt':'Send receipt')}</div>`}
 </div>
 <div class="billSupport">Need help? <a href="${help}" target="_blank" rel="noopener noreferrer">WhatsApp</a><a href="mailto:${email}?subject=Devfolio%20Pro%20${code}">Email support</a></div>
 </div></div>`
 dialog.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{step=+b.dataset.step;draw()})
 dialog.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{
 try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Copied'}catch{
 const range=document.createRange()
 range.selectNodeContents(b.parentElement.querySelector('b'))
 const selection=getSelection()
 selection.removeAllRanges();selection.addRange(range);b.textContent='Selected'
 }
 })
 if(step===1){
 const form=find('#receiptForm'),input=form.elements.reference
 function validate(){
 const value=input.value.trim().toUpperCase()
 const ok=validReference(value)
 if(ok){reference=value;find('.proof').href=proofMessage()}
 form.querySelector('small').textContent=ok?'':'Use 5–48 letters, numbers or hyphens from the receipt.'
 if(!ok)input.focus()
 return ok
 }
 input.oninput=()=>{
 const value=input.value.trim().toUpperCase()
 reference=validReference(value)?value:''
 find('.proof').href=proofMessage()
 form.querySelector('small').textContent=''
 }
 find('.proof').onclick=e=>{if(!validate())e.preventDefault()}
 form.onsubmit=e=>{
 e.preventDefault()
 if(!validate())return
 localStorage.setItem(orderKey,JSON.stringify({code,reference}))
 localStorage.removeItem('devfolio.awaiting')
 submitted=reference;sent=true;step=2;draw()
 }
 }
 if(step===2){
 const form=find('#activateForm')
 form.onsubmit=async e=>{
 e.preventDefault()
 const submit=form.querySelector('button')
 submit.disabled=true;submit.textContent='Verifying…'
 try{
 const key=form.elements.license.value.trim()
 if(active()&&Number(key.split('.')[1])<=account.expiry)throw Error('This key does not extend your current access.')
 await activate(key,refresh)
 localStorage.removeItem('devfolio.awaiting')
 localStorage.removeItem(orderKey)
 dialog.close()
 refresh()
 }catch(err){form.querySelector('small').textContent=err.message}
 finally{submit.disabled=false;submit.textContent='Activate Pro'}
 }
 }
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 find('h2').focus({preventScroll:true})
 }
 draw()
}
