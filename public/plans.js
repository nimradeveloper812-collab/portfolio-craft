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
 if(!/^DF[12]\.[\w.-]{90,175}$/.test(key))throw Error('Paste the full key from your approval message.')
 const response=await fetch('/api/pro',{method:'POST',headers:{Authorization:'Bearer '+device()+':'+key},cache:'no-store',signal:AbortSignal.timeout(9000)})
 if(response.status===403)throw Error('This key is expired or belongs to another browser. Check your browser code.')
 if(!response.ok)throw Error('Could not verify your key. Please try again.')
 const {expiry,receipt}=await response.json()
 if(expiry<=Date.now())throw Error('Check your device clock or renew your plan.')
 const tools=await import('/api/pro?access='+expiry)
 localStorage.setItem(storageKey,key)
 account.receipt=receipt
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
 <p class="payHow">Pay once via Easypaisa. Send your receipt on WhatsApp for manual review within 24 hours.</p>
 <button class="keyLink" data-act="activate">Already approved? Enter activation key</button>
 </section>`
}
const datePK=ms=>new Date(ms).toLocaleString('en-GB',{timeZone:'Asia/Karachi',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})+' PKT'
const title='Nimra'
const supportPolicy='Refund requests are reviewed individually by Devfolio support.'
const currentOrder='devfolio.checkoutId'
function getOrder(){
 let order=localStorage.getItem(currentOrder)
 if(!/^[A-F0-9]{12}$/.test(order||'')){
 order=Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()
 localStorage.setItem(currentOrder,order)
 }
 return order
}
function saveDocument(order,paid){
 const heading=paid?'Payment receipt':'Order summary'
 const rows=paid?[
 ['Payment status','Approved by Devfolio'],
 ['Approved on',datePK(paid.issued)],['Pro access until',datePK(paid.expiry)],
 ['Easypaisa transaction','Ending in '+paid.ending],['Amount received','PKR '+paid.amount]
 ]:[['Payment status','Unconfirmed · Not proof of payment'],['Easypaisa recipient',title],['Account number',phone],['Amount due','PKR 499']]
 const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Devfolio · ${heading} · DF-${order}</title>
 <style>body{font:15px/1.6 system-ui,sans-serif;color:#201d35;max-width:650px;margin:5vh auto;padding:24px}strong{color:#5831c9;font-size:21px}h1{letter-spacing:-1px;margin-bottom:6px}p{color:#514c67}div{display:flex;justify-content:space-between;gap:16px;padding:14px 0;border-bottom:1px solid #e1deea}b{text-align:right}button{padding:12px 18px;background:#5831c9;color:white;border:none;border-radius:8px;cursor:pointer}@media print{button{display:none}}</style>
 <strong>Devfolio</strong><h1>${heading}</h1><p>Order DF-${order}</p>
 <div>Plan<b>Devfolio Pro · 1 month</b></div>
 ${rows.map(([k,v])=>`<div>${k}<b>${v}</b></div>`).join('')}
 <p>${paid?'This receipt records a manually approved Easypaisa transfer.':'Check the name and number in Easypaisa before sending. Send your receipt through the Devfolio checkout for review within 24 hours.'} Renewal is manual. ${supportPolicy}</p>
 <p>Support · ${email}<br>WhatsApp · ${phone}</p><button onclick="window.print()">Print / Save PDF</button></html>`
 const link=document.createElement('a')
 link.download='Devfolio-'+(paid?'receipt':'order')+'-DF-'+order+'.html'
 link.href=URL.createObjectURL(new Blob([html],{type:'text/html'}))
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
const orderKey='devfolio.receipt'
const validReference=x=>typeof x==='string'&&/^[A-Z0-9][A-Z0-9-]{4,47}$/.test(x)
const copyRow=(label,value)=>`<div class="codeLine"><div>${label}<b>${value}</b></div><button type="button" data-copy="${value}" aria-label="Copy ${label}">${I('copy',15)} Copy</button></div>`

export function checkout(dialog,why,refresh){
 const code=device()
 let order=getOrder()
 let receipt
 try{receipt=JSON.parse(localStorage.getItem(orderKey))}catch{}
 const pending=receipt?.code===code&&validReference(receipt.reference)
 let reference=pending?receipt.reference:''
 let submitted=reference
 let sent=!!pending
 let step=why==='activate'||sent||localStorage.getItem('devfolio.awaiting')==='yes'?2:active()?3:0
 const jump=(n,label)=>`<button type="button" class="jump" data-step="${n}">${label}</button>`
 const warning='Never share your PIN or OTP.'
 const chat=text=>'https://wa.me/'+whatsapp+'?text='+encodeURIComponent(text)
 const proofMessage=()=>chat(`Devfolio Pro | PKR 499 | 1 month\nOrder: DF-${order}\nBrowser code: ${code}\nEasypaisa transaction ID: ${reference}\nPlease verify the attached receipt and send my activation key.`)
 const help=()=>chat('Devfolio Pro payment help | Order DF-'+(step===3&&account.receipt?account.receipt.order:order))
 let expires=active()?datePK(account.expiry):''
 let justApproved=false
 dialog.className='checkout'
 const find=selector=>dialog.querySelector(selector)
 function draw(){
 const managing=step===3
 const proof=account.receipt
 const orderNumber=managing?proof?.order:order
 dialog.innerHTML=`<div class="payTop"><div class="billBrand">${I('services',25)} Devfolio</div><span>${managing?'Subscription':'Checkout'}</span>
 <button class="billClose" aria-label="Close checkout" data-act="close">${I('close',18)}</button></div>
 <div class="bill">
 <div class="billSide">
 <div class="orderLabel">${managing?'YOUR PLAN':'ORDER SUMMARY'}</div>
 <div class="billProduct"><span>${I('spark',22)}</span><div><strong>Devfolio Pro</strong><p>1 month · Manual renewal</p></div></div>
 <div class="benefits">${items(['25 professional templates','Website export without branding','PDF résumé, gallery and blog','Booking links and analytics'])}</div>
 <div class="billTotal">${managing?'Monthly price':'Total due'}<strong>PKR 499</strong></div>
 ${orderNumber?`<div class="orderNumber">Order <b>DF-${orderNumber}</b></div>`:''}
 <div class="billTerms">${I('calendar',17)}<div><b>No automatic charges</b><p>${expires?'Current access ends '+expires+'. A renewal adds one month.':'Your month starts when we approve the transfer.'}</p></div></div>
 ${!managing||proof?`<button class="saveOrder">${I('download',16)} Download ${managing?'receipt':'order summary'}</button>`:''}
 </div>
 <div class="billMain">
 ${managing?'':`<div class="billProgress">${['Payment','Receipt','Activation'].map((name,n)=>`<span class="${n===step?'current':''}" ${n===step?'aria-current="step"':''}><b>${n+1}</b>${name}</span>`).join('')}</div>`}
 <div class="billBody">
 ${managing?`<div class="activeMark">${I('check',20)} Active</div>
 <h2 tabindex="-1">${justApproved?'Payment approved':'Your Pro membership'}</h2><p>Your subscription is active on this browser until ${expires}.</p>
 ${proof?`<div class="walletBox"><div class="walletName">${I('wallet',19)} Payment approved</div>
 <div class="totalLine">Easypaisa <b>•••• ${proof.ending}</b></div>
 <div class="totalLine">Approved <b>${datePK(proof.issued)}</b></div>
 <div class="totalLine">Amount paid <b>PKR ${proof.amount}</b></div></div>`:copyRow('Browser code',code)}
 ${justApproved?`<button type="button" class="primary" data-act="close">Continue to Devfolio ${I('next',17)}</button>`:`<button class="primary" data-step="0">Renew for PKR 499 ${I('next',17)}</button>${jump(2,'Enter a renewal key')}`}`:step===0?`<h2 tabindex="-1">Easypaisa transfer</h2>
 <p>Pay in your Easypaisa app. Match both details below before sending. If either differs, stop and contact support.</p>
 ${sent?'<p class="waiting">You marked your receipt as sent. Check WhatsApp before making another payment.</p>':''}
 <div class="walletBox">
 <div class="walletName">${I('wallet',20)} Easypaisa <span>Manual transfer</span></div>
 <div class="totalLine">Account title <b>${title}</b></div>
 ${copyRow('Account number',phone)}
 <div class="totalLine">Amount to send <strong>PKR 499</strong></div>
 </div>
 <div class="notice">${I('shield',17)}<div><b>Manual review within 24 hours</b><br>Send your receipt on WhatsApp after payment. We’ll reply with your key once approved. ${warning}</div></div>
 <button type="button" class="primary" data-step="1">Continue after transfer ${I('next',17)}</button>
 ${jump(2,'Already approved? Enter your key')}`:step===1?`
 <h2 tabindex="-1">Send your receipt</h2>
 <p>Enter the transaction ID from your Easypaisa receipt. We’ll include the order number and browser code in your WhatsApp message.</p>
 <form id="receiptForm">
 <label>Transaction ID<input required maxlength="48" name="reference" value="${reference}" placeholder="Enter the ID on your receipt" autocomplete="off" spellcheck="false"></label>
 <small role="alert"></small>
 <div class="notice">${I('eye',17)} Attach the screenshot in WhatsApp. Show the amount and transaction ID. Hide unrelated details.</div>
 <a class="proof" href="${proofMessage()}" target="_blank" rel="noopener noreferrer">Open WhatsApp ${I('arrow',16)}</a>
 <button class="primary">I’ve sent the receipt ${I('next',17)}</button>
 </form>
 <div class="jumpRow">${jump(0,'Back to transfer')}${jump(2,'I have a key')}</div>`:`
 <h2 tabindex="-1">${sent?'Awaiting approval':'Activate Pro'}</h2>
 <p>${sent?'You marked the receipt as sent. We’ll review the transfer within 24 hours of receiving proof and send your key on WhatsApp if approved. Please don’t pay again.':'Paste the key sent after manual payment approval. Use the same browser you used to request access.'}</p>
 ${sent?`<div class="waiting">Easypaisa reference <b>${submitted}</b></div>`:''}
 ${copyRow('Browser code',code)}
 <form id="activateForm"><label>Activation key<input name="license" autocomplete="off" placeholder="Paste your activation key" required maxlength="180" spellcheck="false"></label>
 <small role="alert"></small><button class="primary">Activate Pro ${I('next',16)}</button></form>
 <div class="jumpRow">${jump(0,'Transfer details')}${jump(1,sent?'Resend receipt':'Send receipt')}</div>`}
 </div>
 </div></div>
 <div class="billSupport"><span>${supportPolicy}</span><a href="${help()}" target="_blank" rel="noopener noreferrer">WhatsApp ${I('arrow',13)}</a><a href="mailto:${email}?subject=Devfolio%20Pro%20DF-${orderNumber||code}">Email support</a></div>`
 if(find('.saveOrder'))find('.saveOrder').onclick=()=>saveDocument(orderNumber,managing?proof:null)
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
 localStorage.removeItem(currentOrder)
 localStorage.removeItem('devfolio.awaiting')
 localStorage.removeItem(orderKey)
 if(account.receipt){
 justApproved=true
 expires=datePK(account.expiry)
 step=3
 refresh()
 draw()
 }else{
 dialog.close()
 refresh()
 }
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
