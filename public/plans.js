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
export function checkout(dialog,why,refresh){
 const code=device()
 const pending=localStorage.getItem('devfolio.awaiting')==='yes'
 const message=`Devfolio Pro | PKR 499 | 1 month\nBrowser code: ${code}\nPayment via Easypaisa. Please verify my receipt and send my activation key.`
 const chat='https://wa.me/'+whatsapp+'?text='+encodeURIComponent(message)
 dialog.className='checkout'
 dialog.innerHTML=`<div class="payHead"><strong>${I('spark',20)} Devfolio Pro</strong><button data-act="close" aria-label="Close">${I('close')}</button></div>
 ${active()?`<p class="valid">Active until ${new Date(account.expiry).toLocaleString()}. Renewals extend your current plan.</p>`:''}
 <h2>${why==='activate'?'Activate Pro':active()?'Renew Pro':'Unlock all 25 templates'}</h2>
 <p>Export without Devfolio branding, create a PDF résumé and add your gallery, blog and booking link.</p>
 <div class="payAmount"><div><b>Rs 499</b> / month</div><span>Manual renewal</span></div>
 <p class="awaiting" ${pending?'':'hidden'}>Waiting for your key? Confirm you sent the receipt in WhatsApp. Please don’t pay twice.</p>
 <div class="paySteps" ${why==='activate'?'hidden':''}>
 <h4>1. Transfer with Easypaisa</h4>
 <div class="codeLine"><strong>${phone}</strong><button type="button" data-copy="${phone}">Copy number</button></div>
 <p>Use your wallet app to send exactly PKR 499. Confirm the recipient before sending. Never share a PIN or OTP.</p>
 <h4>2. Send proof on WhatsApp</h4>
 <p>Attach the screenshot yourself. Keep the amount and transaction ID visible and hide unrelated details.</p>
 <a class="proof" target="_blank" rel="noopener noreferrer" href="${chat}">Open WhatsApp ${I('arrow',16)}</a>
 <h4>3. Wait for manual approval</h4>
 <p>After verification, the owner will send a key for this browser. Your month starts on approval. Keep your browser data.</p>
 </div>
 <div class="codeLine"><span>Browser code <b>${code}</b></span><button data-copy="${code}">Copy code</button></div>
 <form><label>Activation key<input name="license" autocomplete="off" placeholder="DF1.…" required maxlength="180"></label>
 <button class="primary">Activate Pro ${I('next',16)}</button><small role="status"></small></form>
 <div class="payLinks"><button data-act="${why==='activate'?'upgrade':'activate'}">${why==='activate'?'Payment details':'I have a key'}</button>
 <a href="mailto:${email}?subject=Devfolio%20Pro%20${code}">Email support</a></div>`
 dialog.querySelector('.proof').onclick=()=>{
 localStorage.setItem('devfolio.awaiting','yes')
 dialog.querySelector('.awaiting').hidden=false
 }
 dialog.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{
 try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Copied'}catch{b.textContent='Select to copy'}
 })
 const form=dialog.querySelector('form')
 form.onsubmit=async e=>{
 e.preventDefault()
 const submit=form.querySelector('button')
 submit.disabled=true
 try{
 await activate(form.elements.license.value.trim(),refresh)
 localStorage.removeItem('devfolio.awaiting')
 dialog.close()
 refresh()
 }catch(err){form.querySelector('small').textContent=err.message}
 finally{submit.disabled=false}
 }
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
