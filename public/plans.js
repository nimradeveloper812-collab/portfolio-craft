import {reviewedOrder,recoverSubmission,today,bankDate,pkTime,pending as pendingOrder,request,submit,status} from './orders.js'
import {amount} from './price.js'
import {icon as I} from '/icons.js'
const senderHint='The name on which your bank account is registered'
const free=new Set(['Portrait','Code','Bento','Resume','Executive'])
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
 if(!/^DF4\.[a-f0-9]{64}$/.test(key))throw Error('An approved payment is required. Contact support with your order number.')
 const response=await fetch('/api/pro',{method:'POST',headers:{Authorization:'Bearer '+device()+':'+key},cache:'no-store',signal:AbortSignal.timeout(9000)})
 if(response.status===403){
 if(savedLicense()===key)localStorage.removeItem(storageKey)
 if(account.tools&&account.key===key){
 clearTimeout(timeout)
 Object.assign(account,{tools:null,expiry:0,receipt:null,key:null})
 onExpire('ended')
 }
 throw Error('No active approval found for this browser. Check your payment status in the original checkout browser.')
 }
 if(!response.ok)throw Error('Could not verify your membership. Please try again.')
 const {expiry,receipt}=await response.json()
 if(expiry<=Date.now())throw Error('Check your device clock or renew your plan.')
 const tools=active()&&account.expiry===expiry&&account.key===key?account.tools:await import('/api/pro?access='+expiry)
 localStorage.setItem(storageKey,key)
 account.key=key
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
// Open tabs can outlive an approval. Recheck when returning and while editing.
export function watchMembership(refresh){
 let checking=false,watchRevoked=true
 async function check(){
 if(checking||document.hidden)return
 checking=true
 try{
 if(active()&&account.key){
 watchRevoked=true
 const order=account.receipt?.order
 await activate(account.key,refresh)
 if(order!==account.receipt?.order)refresh('updated')
 return
 }
 // A revoked browser no longer has an active license. Reuse the original buyer
 // identity and cookie, then let the normal server check grant access.
 const key=localStorage.getItem('devfolio.buyer')
 if(!key||(!watchRevoked&&!reviewedOrder))return
 const {status}=await request({action:'restoration'},key)
 if(status!=='approved'){watchRevoked=status==='revoked';return}
 await activate(key,refresh)
 refresh('restored')
 }catch{
 // A denied membership is cleared by activate. Retry connection errors at the next check.
 }finally{checking=false}
 }
 if(!active())check()
 window.addEventListener('focus',check)
 document.addEventListener('visibilitychange',check)
 setInterval(check,30000)
}
const items=values=>'<ul>'+values.map(x=>`<li>${I('check',16)}${x}</li>`).join('')+'</ul>'
export function pricing(){
 return `<section class="wrap plans" id="pricing">
 <div class="planTitle"><span>PRICING</span><h2>Start free. Upgrade when you’re ready.</h2><p>No sign-up or automatic charges. Your work stays in your browser.</p></div>
 <div class="planGrid"><div class="priceCard"><h3>Free</h3><p>For your first portfolio</p>
 <strong>$0</strong> <small>forever</small>
 ${items(['5 editable templates · 25 sample previews','Projects, skills, education and experience','CV upload and contact links','HTML download with Devfolio credit'])}
 <button class="outline" data-act="begin">Open builder ${I('next')}</button></div>
 <div class="priceCard featured"><h3>${I('spark',22)} Pro</h3><p>For job seekers and freelancers</p>
 <strong>$2</strong> <small>USD / month · PKR 553</small>
 ${items(['All 30 editable templates · no Devfolio credit','Services, testimonials and career highlights','Photo gallery, blog and booking links','Printable PDF résumé','Custom URL metadata and optional analytics'])}
 <button class="primary" data-act="upgrade">${active()?'Manage Pro':'Get Pro'} ${I('next')}</button></div></div>
 <p class="payHow">Pay PKR 553 by bank transfer. Manual review within 24 hours.</p>
 </section>`
}
const datePK=pkTime
const bankNumber='00300112133997'
const title='NIMRA',iban='PK46MEZN0000300112133997'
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
 ...(paid.paidOn?[['Payment date',bankDate(paid.paidOn)]]:paid.sentOn?[['Date sent',bankDate(paid.sentOn)]]:[]),['Approved on',datePK(paid.issued)],['Pro access until',datePK(paid.expiry)],
 ...(paid.ending?[['Transfer reference','Ending in '+paid.ending]]:[]),['Amount received','PKR '+paid.amount]
 ]:[['Payment status','Unconfirmed · Not proof of payment'],['Bank','Meezan Bank'],...(title?[['Account title',title]]:[]),['Account number',bankNumber],['IBAN',iban],['Amount due','PKR '+amount]]
 const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Devfolio · ${heading} · DF-${order}</title>
 <style>body{font:15px/1.6 system-ui,sans-serif;color:#201d35;max-width:650px;margin:5vh auto;padding:24px}strong{color:#5831c9;font-size:21px}h1{letter-spacing:-1px;margin-bottom:6px}p{color:#514c67}div{display:flex;justify-content:space-between;gap:16px;padding:14px 0;border-bottom:1px solid #e1deea}b{text-align:right}button{padding:12px 18px;background:#5831c9;color:white;border:none;border-radius:8px;cursor:pointer}@media print{button{display:none}}</style>
 <strong>Devfolio</strong><h1>${heading}</h1><p>Order DF-${order}</p>
 <div>Plan<b>Devfolio Pro · 1 month</b></div>
 ${rows.map(([k,v])=>`<div>${k}<b>${v}</b></div>`).join('')}
 <p>${paid?'This receipt records a manually approved transfer.':'Confirm the recipient before sending. Submit the name on the account you paid from. Review takes up to 24 hours.'} Renewal is manual. ${supportPolicy}</p>
 <p>Support · ${email}<br>WhatsApp · ${phone}</p><button onclick="window.print()">Print / Save PDF</button></html>`
 const link=document.createElement('a')
 link.download='Devfolio-'+(paid?'receipt':'order')+'-DF-'+order+'.html'
 link.href=URL.createObjectURL(new Blob([html],{type:'text/html'}))
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}

const copyRow=(label,value)=>`<div class="codeLine"><div>${label}<b>${value}</b></div><button type="button" data-copy="${value}" aria-label="Copy ${label}">${I('copy',15)} Copy</button></div>`

export function checkout(dialog,why,refresh){
 const code=device()
 const attention=why==='rejected'||why==='revoked'
 const order=attention&&reviewedOrder?reviewedOrder:getOrder()
 let draft=null
 let sent=!!pendingOrder()
 let step=attention?4:sent?2:active()?3:0
 const jump=(n,label)=>`<button type="button" class="jump" data-step="${n}">${label}</button>`
 const warning='Never share your PIN or OTP.'
 const chat=text=>'https://wa.me/'+whatsapp+'?text='+encodeURIComponent(text)
 const help=()=>chat('Devfolio Pro payment help | Order DF-'+(step===3&&account.receipt?account.receipt.order:order))
 let expires=active()?datePK(account.expiry):''
 const justApproved=why==='approved'
 dialog.setAttribute('aria-label','Devfolio Pro billing')
 dialog.className='checkout'
 const find=selector=>dialog.querySelector(selector)
 function draw(){
 const managing=step===3
 const proof=account.receipt
 const canCancel=managing&&proof&&savedLicense()?.startsWith('DF4.')
 const ending=managing&&account.expiry-Date.now()<=3*86400000
 const orderNumber=managing?proof?.order:order
 dialog.innerHTML=`<div class="payTop"><div class="billBrand">${I('services',25)} Devfolio</div><span>${managing?'Subscription':'Checkout'}</span>
 <button class="billClose" aria-label="Close checkout" data-act="close">${I('close',18)}</button></div>
 <div class="bill">
 <div class="billSide">
 <div class="orderLabel">${managing?'YOUR PLAN':'ORDER SUMMARY'}</div>
 <div class="billProduct"><span>${I('spark',22)}</span><div><strong>Devfolio Pro</strong><p>1 month · Manual renewal</p></div></div>
 ${managing?'':'<p class="checkoutBenefits">All 30 designs, unbranded websites, services, testimonials, highlights, media, PDF résumé and analytics.</p>'}
 <div class="benefits">${items(['30 designs, services and testimonials','Website export without branding','Highlights, PDF résumé, gallery and blog','Booking links and analytics'])}</div>
 <div class="billTotal">${managing?'Monthly price':'Total due'}<strong>PKR 553</strong></div>
 ${orderNumber?`<div class="orderNumber">Order <b>DF-${orderNumber}</b></div>`:''}
 <div class="billTerms">${I('calendar',17)}<div><b>No automatic charges</b><p>${expires?'Current access ends '+expires+'. A renewal adds one month.':'Your month starts when we approve the transfer.'}</p></div></div>
 ${!managing||proof?`<button class="saveOrder">${I('download',16)} Download ${managing?'receipt':'order summary'}</button>`:''}
 </div>
 <div class="billMain">
 ${managing?'':`<div class="billProgress">${['Transfer','Details','Review'].map((name,n)=>`<span class="${n===step?'current':''}" ${n===step?'aria-current="step"':''}><b>${n+1}</b>${name}</span>`).join('')}</div>`}
 <div class="billBody">
 ${managing?`<div class="activeMark">${I('check',20)} ${proof?.cancelled?'Cancelled · Pro until expiry':ending?'Expiring soon':'Active'}</div>
 <h2 tabindex="-1">${justApproved?'Payment approved':'Your Pro membership'}</h2><p>Pro ends on ${expires}. ${proof?.cancelled?'You cancelled on '+datePK(proof.cancelled)+'. Your plan will return to Free.':'Without an approved renewal, your plan returns to Free automatically.'}</p>
 ${proof?`<div class="walletBox"><div class="walletName">${I('wallet',19)} Payment approved</div>
 ${proof.ending?`<div class="totalLine">Reference <b>•••• ${proof.ending}</b></div>`:''}
 ${proof.paidOn?`<div class="totalLine">Payment date <b>${bankDate(proof.paidOn)}</b></div>`:proof.sentOn?`<div class="totalLine">Date sent <b>${bankDate(proof.sentOn)}</b></div>`:''}
 <div class="totalLine">Approved <b>${datePK(proof.issued)}</b></div>
 <div class="totalLine">Amount paid <b>PKR ${proof.amount}</b></div></div>`:''}
 ${justApproved?`<button type="button" class="primary" data-act="close">Continue to Devfolio ${I('next',17)}</button>`:`<button class="primary" data-step="${sent?2:0}">${sent?'View renewal request':'Renew for PKR 553'} ${I('next',17)}</button>`}
 ${canCancel&&!proof.cancelled&&!justApproved?'<button type="button" class="jump cancelPlan">Cancel subscription</button><small role="alert"></small>':''}`:step===4?why==='revoked'?`<h2 tabindex="-1">Approval revoked</h2><p>The approval for this payment was withdrawn. Your draft is still here. Contact support with your order number before paying again.</p>`:`<h2 tabindex="-1">Transfer needs attention</h2><p>We could not match your transfer. Contact support with the original order number before paying again.</p>`:step===0?`<h2 tabindex="-1">Bank transfer</h2>
 <div class="availability" role="status">Checking checkout availability…</div><div class="bankDetails" hidden><p>Choose Bank transfer in JazzCash, Easypaisa, SadaPay, NayaPay or your banking app. Select Meezan Bank.</p>
 <div class="walletBox">
 <div class="walletName">${I('wallet',20)} Meezan Bank <span>PKR transfer</span></div>
 ${title?'<div class="totalLine">Account title <b>'+title+'</b></div>':''}
 ${copyRow('Account number',bankNumber)}
 ${copyRow('IBAN',iban)}
 <div class="totalLine">Amount to send <strong>PKR 553</strong></div></div>
 <div class="notice">${I('eye',17)} <div>${title?'Match the name and number before paying. Stop if either differs.':'Confirm the account title with support before sending.'} For Raast, use the IBAN where supported. Branch · Meezan Digital Centre.</div></div>
 <button type="button" class="primary" data-step="1">I’ve made the transfer ${I('next',17)}</button>
 <p class="reviewHint">Manual review within 24 hours. Pro unlocks only after approval. Keep cookies enabled and save your order number.</p></div>`:step===1?`
 <h2 tabindex="-1">Confirm your transfer</h2>
 <p>Enter the name on the bank account or wallet that sent PKR 553. If someone paid for you, use their account name.</p>
 <form id="receiptForm">
 <label class="senderName">Sender's registered account name
 <span class="senderField">
 <input required minlength="2" maxlength="100" name="sender" placeholder="${senderHint}" autocomplete="name" dir="auto">
 <span aria-hidden="true">${senderHint}</span>
 </span></label>
 <label>Date sent (Pakistan time)<input required type="date" name="sentOn" max="${today()}" value="${today()}"></label>
 <label>Sent from (optional)<select name="method"><option value="Not specified">Select a bank or wallet</option>${['JazzCash','Easypaisa','Raast','SadaPay','NayaPay','Other bank'].map(m=>'<option>'+m+'</option>').join('')}</select></label>
 <small role="alert"></small>
 <div class="notice">${I('eye',17)} ${warning} No screenshot or transaction ID needed. Review within 24 hours.</div>
 <button class="primary">Submit for review ${I('next',17)}</button>
 </form>
 ${jump(0,'Back to transfer')}`:`
 <h2 tabindex="-1">Awaiting approval</h2>
 <p>We’ve received your request. We’ll check the transfer within 24 hours. Pro will unlock automatically in this browser once approved.</p>
 <div class="waiting">Review pending · Please don’t pay again.</div>
 <h3>What happens next?</h3><p>You can close this window. Return in this browser to check your status. Keep your site data and order number.</p>
 <button class="primary" id="checkStatus">Check status</button><small role="status"></small>`}
 </div>
 </div></div>
 <div class="billSupport"><span>${supportPolicy}</span><a href="${help()}" target="_blank" rel="noopener noreferrer">WhatsApp ${I('arrow',13)}</a><a href="mailto:${email}?subject=Devfolio%20Pro%20DF-${orderNumber||code}">Email support</a></div>`
 const cancel=find('.cancelPlan')
 if(cancel)cancel.onclick=async()=>{
 if(!confirm('Cancel your subscription? Pro stays available until '+expires+'. You will then switch to Free. Your portfolio stays in this browser.'))return
 cancel.disabled=true
 try{
 const result=await request({action:'cancel',id:proof.order},savedLicense())
 proof.cancelled=result.cancelled
 if(cancel.isConnected)draw()
 }catch{cancel.disabled=false;cancel.nextElementSibling.textContent='Could not cancel. Refresh to check your membership and try again.'}
 }
 if(find('.saveOrder')&&step===4)find('.saveOrder').remove()
 if(find('.saveOrder'))find('.saveOrder').onclick=()=>saveDocument(orderNumber,managing?proof:null)
 dialog.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
 const form=find('#receiptForm')
 if(form){if(form.querySelector('button').disabled)return;draft=new FormData(form)}
 step=+b.dataset.step;draw()
 })
 dialog.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{
 try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Copied'}catch{
 const range=document.createRange()
 range.selectNodeContents(b.parentElement.querySelector('b'))
 const selection=getSelection()
 selection.removeAllRanges();selection.addRange(range);b.textContent='Selected'
 }
 })
 if(step===0){
 const box=find('.bankDetails'),note=find('.availability'),save=find('.saveOrder')
 save.hidden=true
 request({action:'ready'}).then(async data=>{
 if(data.amount!==amount)throw Error()
 const verified=await request({action:'check-browser'}).catch(()=>null)
 if(!verified?.available){
 note.textContent='Checkout unavailable in this browser. Enable cookies and use your original browser, then reopen checkout. Do not transfer funds yet.'
 return
 }
 if(await recoverSubmission(order)){
 if(note.isConnected&&dialog.open){sent=true;step=2;draw()}
 return
 }
 note.remove();box.hidden=false;save.hidden=false
 }).catch(()=>{note.textContent='Connection unavailable. Reopen checkout when connected. If you have already paid, do not pay again.'})
 }
 if(step===1){
 const form=find('#receiptForm')
 if(draft)for(const [key,value] of draft)form.elements.namedItem(key).value=value
 form.onsubmit=async e=>{
 e.preventDefault()
 const button=form.querySelector('button')
 form.querySelector('small').textContent=''
 button.disabled=true
 try{
 const sender=form.elements.sender.value.trim(),method=form.elements.method.value
 const sentOn=form.elements.sentOn.value
 if(!/^[-\p{L}\p{M}\p{N} .’'&()]{2,100}$/u.test(sender)||!/[\p{L}]/u.test(sender))throw Error('Enter the full name on the account that sent the payment.')
 button.textContent='Submitting…'
 await submit({id:order,sender,method,sentOn})
 draft=null;sent=true;step=2
 if(form.isConnected&&dialog.open)draw()
 }catch(err){form.querySelector('small').textContent=err.message}
 finally{button.disabled=false;button.textContent='Submit for review'}
 }
 }
 if(step===2){
 const check=find('#checkStatus')
 check.onclick=async()=>{
 const note=check.nextElementSibling
 try{
 const result=await status(refresh)
 if(['approved','rejected','revoked'].includes(result)){checkout(dialog,result,refresh);return}
 note.textContent='Still pending. Last checked '+new Date().toLocaleTimeString()
 }catch(err){note.textContent=err.message}
 }
 }
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 find('h2').focus({preventScroll:true})
 }
 draw()
}
