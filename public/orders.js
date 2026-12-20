import {mobileAlerts} from './mobile-alerts.js'
import {icon as I} from './icons.js'
import {amount} from './price.js'
export const pkTime=ms=>new Date(ms).toLocaleString('en-GB',{timeZone:'Asia/Karachi',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})+' PKT'
export const bankDate=day=>new Date(day+'T00:00:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'})
export const today=()=>new Date(Date.now()+18000000).toISOString().slice(0,10)
const pendingKey='devfolio.pending'
export function browserSecret(){
 let value=localStorage.getItem('devfolio.buyer')
 if(!/^DF4\.[a-f0-9]{64}$/.test(value)){
 value='DF4.'+Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('')
 localStorage.setItem('devfolio.buyer',value)
 }
 return value
}
export const pending=()=>localStorage.getItem(pendingKey)
export async function request(data,secret=browserSecret()){
 const response=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+secret},body:JSON.stringify(data),signal:AbortSignal.timeout(16000)})
 if(response.status===403&&['cancel','status','submit'].includes(data.action))throw Error('Use the original checkout browser with cookies enabled. Contact support with your order number before paying again.')
 if(data.action==='list'&&response.status===503){
 const {setting}=await response.json()
 const hint={database_url:'Check TURSO_DATABASE_URL.',database_credentials:'Check the Turso database credentials.',owner_setup:'Set BILLING_ADMIN_PASSWORD to at least 20 characters.'}[setting]
 throw Error(hint?hint+' Save in Vercel Production and redeploy.':'Unable to connect to the billing database. Check the Turso connection.')
 }
 if(data.action==='reapprove'&&response.status===409)throw Error('This payment has changed or expired. Refresh before trying again.')
 if(data.action==='revoke'&&response.status===409)throw Error('This approval is no longer current. Refresh to see the latest payment.')
 if(data.action==='submit'&&response.status===409)throw Error('There is already a payment request. Check your status or contact support. Do not pay again.')
 if(!response.ok)throw Object.assign(Error(({400:'Check the account name and transfer date.',403:'Check your admin password.',409:'Duplicate order. Review existing requests before continuing.',429:'Too many requests. Try later.'})[response.status]||'Payment service unavailable. Please try later or contact support. Do not transfer again.'),{status:response.status})
 return response.json()
}
const attempted='devfolio.submitting'
export async function recoverSubmission(id){
 if(localStorage.getItem(attempted)!==id)return false
 try{
 await request({action:'status',id})
 localStorage.setItem(pendingKey,id)
 localStorage.removeItem(attempted)
 return true
 }catch(err){
 if(err.status===404)return false
 throw err
 }
}
export async function submit(data){
 localStorage.setItem(attempted,data.id)
 const payload={...data,amount,action:'submit'}
 try{await request(payload)}
 catch(err){
 if(!(err instanceof TypeError||err.name==='TimeoutError'||err.status>=500))throw err
 // A connection can drop after the transfer was recorded. Recover that same order.
 try{await request({action:'status',id:data.id})}
 catch(check){
 if(check.status===404){
 try{await request(payload)}catch{throw Error('Could not confirm submission. Retry this order when connected. Do not pay again.')}
 }else throw Error('Connection interrupted. Check your internet and retry this order. Do not pay again.')
 }
 }
 localStorage.setItem(pendingKey,data.id)
 localStorage.removeItem(attempted)
}
export let reviewedOrder
let checking=false
export async function status(refresh){
 const id=pending()
 if(!id||checking)return
 checking=true
 try{
 const data=await request({action:'status',id})
 if(data.status==='approved'){
 const {activate}=await import('./plans.js')
 await activate(browserSecret(),refresh)
 localStorage.removeItem('devfolio.checkoutId')
 localStorage.removeItem(pendingKey)
 refresh()
 }else if(data.status==='rejected'||data.status==='revoked'){
 reviewedOrder=id
 localStorage.removeItem(pendingKey)
 localStorage.removeItem('devfolio.checkoutId')
 }
 return data.status
 }finally{checking=false}
}
export function monitor(refresh,open){
 const check=async()=>{
 if(!pending()||document.hidden)return
 const result=await status(refresh).catch(()=>null)
 if(['approved','rejected','revoked'].includes(result))open(result)
 }
 check()
 setInterval(check,30000)
 window.addEventListener('focus',check)
}
export function review(dialog){
 const id=location.hash.slice(8).toUpperCase()
 let firstLoad=true,queued=null,polling=false
 let password='',timer,seen=new Set(),busy=false,filter='all',orders=[],alerts={}
 const original=document.title
 dialog.setAttribute('aria-label','Payment review')
 dialog.className='checkout adminReview'
 dialog.innerHTML=`<div class="payTop"><div class="billBrand">${I('services',24)} Devfolio</div><span>Admin</span><button class="billClose" data-act="close" aria-label="Close and sign out">Sign out</button></div>
 <div class="incoming" hidden><strong role="status" aria-live="polite"></strong><button type="button" class="viewPending">View pending</button><button type="button" aria-label="Dismiss notification" class="dismissNotice">×</button></div>
 <div class="reviewBody">
 <form class="ownerLogin"><h2>Payment review</h2><p>Sign in to review transfers and manage Pro access.</p><label>Owner password<input type="password" autocomplete="current-password" required></label><button class="primary">View payments</button></form>
 <p role="alert" class="reviewError"></p>
 <div class="reviewPanel" hidden>
 <div class="reviewHead">
 <div><h2>Payments</h2><div class="syncStatus"></div></div>
 <div class="ownerTools"><button class="outline refresh" hidden>Refresh</button><button class="outline alertToggle" aria-controls="alertOptions" aria-expanded="false">Notifications</button></div>
 </div>
 <div id="alertOptions" hidden>
 <div class="mobileAlerts"></div>
 <div class="alertSettings"><div class="channels"></div><p class="alertNote" role="status"></p>
 </div></div>
 <div class="ledger">
 <div class="ledgerTools">
 <div class="reviewFilters" role="group" aria-label="Filter payments"></div>
 <input class="transferSearch" type="search" aria-label="Search payments" placeholder="Search name or order number">
 </div>
 <div class="actionResult" role="status"></div>
 <div class="tableScroll">
 <table class="paymentsTable" aria-label="Payments and Pro subscriptions">
 <thead><tr><th scope="col">Account name</th><th scope="col">Amount</th><th scope="col">Date sent</th><th scope="col">Submitted</th><th scope="col">Approved</th><th scope="col">Pro ends</th><th scope="col">Status</th><th scope="col">Action</th></tr></thead>
 <tbody class="reviewList"></tbody>
 </table>
 </div>
 <div class="ledgerFoot"><span class="recordCount"></span><button class="outline loadOlder" hidden>Load older payments</button></div>
 </div>
 <p class="bankReminder">${I('shield',18)} Check the name and amount in Meezan Bank. Approve each received payment only once. All times are in Pakistan time.</p>
 </div></div>`
 const find=s=>dialog.querySelector(s)
 const form=find('form'),list=find('.reviewList'),error=find('[role=alert]'),refresh=find('.refresh'),note=find('.alertNote')
 const button=(label,fn)=>{const b=document.createElement('button');b.className='outline';b.textContent=label;b.onclick=fn;return b}
 function channels(){
 const permission=window.Notification?.permission
 const desktop=permission==='granted'
 const status=desktop?'Enabled':permission==='denied'?'Blocked':permission?'Off':'Unavailable'
 const channel=(icon,name,state,on)=>`<div class="channel">${I(icon,18)}<div>${name}<small class="${on?'enabled':''}">${state}</small></div></div>`
 const box=find('.channels')
 box.innerHTML=channel('desktop','Desktop',status,desktop)
 note.textContent=desktop?'Keep this panel open for desktop alerts.':permission==='denied'?'Allow notifications in your browser’s site settings, then refresh.':permission?'Enable notifications to get alerts while this panel is open.':'Open this page in Chrome for desktop alerts.'
 if(/Android/i.test(navigator.userAgent)){box.firstElementChild.remove();note.textContent='Use Android background alerts above.';return}
 if(desktop||permission==='default'){
 const action=button(desktop?'Test alert':'Enable desktop alerts',async()=>{
 try{
 if(!desktop){
 const p=await Notification.requestPermission()
 channels()
 if(p!=='granted'){note.textContent=p==='denied'?'Notifications blocked. Allow notifications in site settings.':'Permission was not granted. Choose Allow in the browser prompt.';return}
 }
 new Notification('Devfolio · Test alert',{body:'Desktop alerts are enabled for payment review.'})
 note.textContent='Test alert requested. If it does not appear, check system notification settings.'
 }catch{note.textContent='This browser could not show an alert. Try desktop Chrome and check site permissions.'}
 })
 action.className=desktop?'outline':'primary'
 box.append(action)
 }
 }
 let previousOverdue=0
 const overdue=row=>row.status==='pending'&&Date.now()-row.submitted>=86400000
 const matches=(row,key)=>(key==='overdue'&&overdue(row))||key==='all'||row.status===key||row.plan===key||(key==='cancelled'&&!!row.cancelled)
 const search=find('.transferSearch')
 let opened='',limit=200
 const more=find('.loadOlder')
 more.onclick=()=>{limit+=200;run({action:'list'})}
 const toggle=find('.alertToggle')
 toggle.onclick=()=>{
 const options=find('#alertOptions')
 options.hidden=!options.hidden
 toggle.setAttribute('aria-expanded',String(!options.hidden))
 }
 search.oninput=()=>draw()
 const fieldLabels=[...find('.paymentsTable thead').querySelectorAll('th')].map(th=>th.textContent)
 function cell(tr,text,secondary){
 const td=tr.insertCell()
 td.dataset.label=fieldLabels[td.cellIndex]
 const value=document.createElement('span')
 value.textContent=text||'—'
 td.append(value)
 if(secondary){
 const small=document.createElement('small')
 small.textContent=secondary
 td.append(small)
 }
 return td
 }
 function timestamp(tr,time){
 if(!time)return cell(tr)
 const [day,clock]=pkTime(time).replace(' PKT','').split(', ')
 return cell(tr,day,clock)
 }
 function draw(){
 previousOverdue=orders.filter(overdue).length
 const query=search.value.trim().toLowerCase()
 const results=orders.filter(o=>[o.sender,'DF-'+o.id,o.method,o.reference,o.credit,o.paid_on,o.sent_on].join(' ').toLowerCase().includes(query))
 const tabs=find('.reviewFilters')
 tabs.replaceChildren()
 const count=key=>results.filter(o=>matches(o,key)).length
 const choose=key=>{filter=key;draw()}
 const main=['all','pending','active','expiring']
 for(const key of main){
 const tab=button(({all:'All',pending:'Pending',active:'Active',expiring:'Ending soon'})[key]+' '+count(key),()=>choose(key))
 tab.setAttribute('aria-pressed',String(filter===key))
 if(key==='expiring')tab.title='Pro ends within 3 days'
 tabs.append(tab)
 }
 const extra=document.createElement('select')
 extra.setAttribute('aria-label','More payment statuses')
 extra.add(new Option('More','all'))
 for(const key of ['overdue','approved','expired','cancelled','renewed','rejected','revoked']){
 const caption=key==='overdue'?'Over 24h':key[0].toUpperCase()+key.slice(1)
 extra.add(new Option(caption+' '+count(key),key,false,filter===key))
 }
 extra.onchange=()=>choose(extra.value)
 tabs.append(extra)
 const visible=results.filter(o=>matches(o,filter))
 find('.recordCount').textContent=visible.length===orders.length?orders.length+(orders.length===1?' payment':' payments'):visible.length+' of '+orders.length+' payments'
 more.hidden=orders.length<limit||limit>=5000
 list.replaceChildren()
 if(!visible.length){
 const empty=list.insertRow().insertCell()
 empty.colSpan=fieldLabels.length
 empty.className='emptyTransfers'
 empty.textContent=orders.length?'No matches. Try another name or status.':'No payments yet. New requests will appear here.'
 }
 for(const row of visible){
 const tr=list.insertRow()
 tr.dataset.order=row.id
 if(row.id===id)tr.classList.add('linkedOrder')
 const sender=cell(tr,row.sender,'DF-'+row.id)
 sender.className='payer'
 sender.firstChild.dir='auto'
 cell(tr,'PKR '+row.amount,row.method==='Not specified'?'':row.method)
 cell(tr,row.sent_on?bankDate(row.sent_on):'',row.paid_on?'Credited '+bankDate(row.paid_on):'')
 timestamp(tr,row.submitted)
 timestamp(tr,row.issued)
 timestamp(tr,row.status==='revoked'?row.revoked_at:row.expiry)
 const state=row.status==='approved'?row.plan:row.status
 const caption=({pending:'Pending',active:'Active',expiring:'Ending soon',expired:'Expired',renewed:'Renewed',rejected:'Rejected',revoked:'Revoked'})[state]||row.status
 const stateCell=cell(tr,caption,row.cancelled?'Cancelled '+pkTime(row.cancelled).split(',')[0]:overdue(row)?'Waiting 24h+':row.restored_at?'Re-approved':row.status==='revoked'&&row.expiry<=Date.now()?'Term ended':'')
 stateCell.firstChild.className='payState '+state
 const action=tr.insertCell()
 action.dataset.label='Action'
 const open=opened===row.id
 const similar=row.similar?'Another payment has the same name, amount and date. Check that you received a separate transfer.':''
 if(row.status==='pending'){
 if(similar){
 const warning=document.createElement('small')
 warning.className='possibleDuplicate'
 warning.textContent='Possible duplicate'
 stateCell.append(warning)
 }
 const approve=button('Approve',()=>{
 const prompt='Approve PKR '+row.amount+' from '+row.sender+' for DF-'+row.id+'?'
 if(confirm(prompt+'\n\n'+(similar||'Confirm you received this payment in Meezan Bank.')))run({action:'approve',id:row.id,confirmed:true})
 })
 approve.className='primary approvePayment'
 action.append(approve)
 }
 if(state==='revoked'&&row.revoked_at&&row.expiry>Date.now()){
 const restore=button('Re-approve',()=>{
 if(confirm('Re-approve Pro for '+row.sender+' (DF-'+row.id+')?\n\nRestore this payment until '+pkTime(row.expiry)+'. No new payment is needed.'))run({action:'reapprove',id:row.id,revokedAt:row.revoked_at,confirmed:true})
 })
 restore.className='primary approvePayment restorePayment'
 action.append(restore)
 }
 if(state==='active'||state==='expiring'){
 const revoke=button('Revoke',()=>{
 const impact=row.previous_expiry
 ?'The earlier payment keeps Pro active until '+pkTime(row.previous_expiry)+'.'
 :'Pro access will end immediately. The portfolio draft will stay on the device.'
 if(confirm('Revoke the Pro approval for '+row.sender+' (DF-'+row.id+')?\n\n'+impact+' No refund will be issued.'))run({action:'revoke',id:row.id,restoredAt:row.restored_at,confirmed:true})
 })
 revoke.classList.add('revokePayment')
 action.append(revoke)
 }
 const show=button(open?'Close':'Details',()=>{
 opened=open?'':row.id
 draw()
 const current=list.querySelector('tr[data-order="'+row.id+'"]')
 current?.querySelector('button[aria-expanded]').focus({preventScroll:true})
 if(!open)current?.nextElementSibling?.scrollIntoView({block:'nearest'})
 })
 show.setAttribute('aria-expanded',String(open))
 action.append(show)
 if(!open)continue
 const details=list.insertRow()
 details.className='detailRow'
 const detail=details.insertCell()
 detail.colSpan=fieldLabels.length
 const card=document.createElement('section')
 card.dataset.order=row.id
 detail.append(card)
 const title=document.createElement('strong')
 title.textContent=row.sender+' · PKR '+row.amount+' · DF-'+row.id
 card.append(title)
 const notes=[]
 if(row.revoked_at)notes.push('Revoked by admin on '+pkTime(row.revoked_at)+' · Original end date '+pkTime(row.expiry))
 if(row.restored_at)notes.push('Re-approved by admin on '+pkTime(row.restored_at))
 if(row.status==='revoked'&&row.expiry<=Date.now())notes.push('The original paid period has ended.')
 if(row.reference)notes.push('Previous transfer ID · '+row.reference)
 if(row.credit)notes.push('Meezan reference · '+row.credit)
 if(row.cancelled)notes.push('Cancelled by customer · '+pkTime(row.cancelled))
 if(row.status==='pending'){
 notes.push(similar||'Verify this account name and amount in your Meezan statement. Leave it pending if unsure.')
 }
 for(const value of notes){
 const line=document.createElement('p');line.textContent=value;card.append(line)
 }
 if(row.push_state){
 const state=row.push_state
 const labels={sent:'Accepted by push service',sending:'Sending…',offline:'No phone connected',expired:'Reconnect your phone',failed:'Could not send',unknown:'Delivery unconfirmed'}
 const badge=document.createElement('div')
 badge.className='pushResult '+state
 const detail=document.createElement('span')
 detail.textContent='Mobile alert · '+(labels[state]||labels.failed)+' · '+pkTime(row.push_time)
 badge.append(detail)
 if(row.status==='pending'&&!['sent','sending'].includes(state)){
 const retry=button('Retry alert',()=>run({action:'push-retry',id:row.id}))
 badge.append(retry)
 }
 card.append(badge)
 }
 if(row.status==='pending'){
 const reject=button('Reject payment',()=>{
 if(confirm('Reject the request from '+row.sender+' for DF-'+row.id+'?'))run({action:'reject',id:row.id})
 })
 reject.className='outline rejectPayment'
 card.append(reject)
 if((alerts.email&&!row.email)||(alerts.whatsapp&&!row.whatsapp))card.append(button('Retry missing alerts',()=>run({action:'retry',id:row.id})))
 }

 }
 }
 const incoming=find('.incoming'),unread=new Set()
 function dismiss(){
 unread.clear()
 incoming.hidden=true
 }
 find('.dismissNotice').onclick=dismiss
 find('.viewPending').onclick=()=>{
 const target=orders.find(o=>unread.has(o.id))?.id
 dismiss()
 filter='pending'
 search.value=''
 draw()
 const card=[...list.children].find(el=>el.dataset.order===target)||list.firstElementChild
 if(card){card.tabIndex=-1;card.focus({preventScroll:true});card.scrollIntoView({block:'center'})}
 }
 function poll(){
 if(!dialog.open||!list.isConnected){stopPolling();return}
 if(!document.hidden)run({action:'list'},true)
 }
 function stopPolling(){
 clearInterval(timer)
 document.removeEventListener('visibilitychange',poll)
 window.removeEventListener('focus',poll)
 }
 async function run(data,quiet=false){
 if(busy){
 if(!quiet&&!queued&&polling&&data.action!=='list'){queued=data;error.textContent='Finishing refresh…'}
 return
 }
 busy=true
 polling=quiet
 const changing=data.action!=='list'
 const lock=locked=>list.querySelectorAll('button').forEach(b=>b.disabled=locked)
 if(changing)lock(true)
 refresh.disabled=true
 if(!quiet){error.textContent=changing?'Processing request…':'Checking…';find('.actionResult').textContent=''}
 try{
 const result=await request({id,limit,...data},password)
 if(!dialog.open||!list.isConnected){stopPolling();return}
 if(form.hidden===false)mobileAlerts(find('.mobileAlerts'),data=>request(data,password))
 form.hidden=true
 find('.reviewPanel').hidden=refresh.hidden=false
 const waiting=result.orders.filter(x=>x.status==='pending')
 document.title=waiting.length+' pending · Devfolio billing'
 const fresh=waiting.filter(x=>!seen.has(x.id))
 const pendingIds=new Set(waiting.map(row=>row.id))
 for(const key of unread)if(!pendingIds.has(key))unread.delete(key)
 for(const row of fresh)unread.add(row.id)
 incoming.hidden=!unread.size
 if(unread.size){
 const message=timer&&fresh.length?waiting.length+' payment request'+(waiting.length===1?'':'s')+' awaiting review · '+fresh.length+' new':waiting.length+' payment request'+(waiting.length===1?'':'s')+' pending review'
 if(!timer||fresh.length||waiting.length!==seen.size)incoming.querySelector('strong').textContent=message
 }
 if(timer&&fresh.length){
 if(window.Notification?.permission==='granted'&&find('.mobileAlerts').dataset.connected!=='true'&&!/Android/i.test(navigator.userAgent)){
 try{new Notification('Devfolio · Payment review',{body:fresh.length+' new transfer request(s). Verify in Meezan Bank.'})}catch{note.textContent='Desktop alert failed. Check browser permissions.'}
 }
 }
 seen=new Set(waiting.map(x=>x.id))
 const sync=find('.syncStatus')
 sync.classList.remove('failed')
 sync.textContent='Updated '+new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Karachi'})+' PKT · Auto-refresh on'
 if(!timer){
 timer=setInterval(poll,5000)
 document.addEventListener('visibilitychange',poll)
 window.addEventListener('focus',poll)
 }
 if(quiet&&opened&&list.contains(document.activeElement)&&result.orders.some(o=>o.id===opened&&o.status==='pending')){
 list.dataset.deferred='true';orders=result.orders;return
 }
 if(!quiet||sync.dataset.failed)error.textContent=''
 delete sync.dataset.failed
 if(!quiet||JSON.stringify(alerts)!==JSON.stringify(result.alerts)){alerts=result.alerts||{};channels()}
 if(changing&&['approve','reject','revoke','reapprove'].includes(data.action))opened=''
 if(!quiet||list.dataset.deferred||JSON.stringify(orders)!==JSON.stringify(result.orders)||previousOverdue!==orders.filter(overdue).length){delete list.dataset.deferred;orders=result.orders;draw()}
 if(firstLoad&&id){
 const linked=list.querySelector('.linkedOrder')
 if(linked){
 linked.tabIndex=-1
 linked.focus({preventScroll:true})
 linked.scrollIntoView({block:'center'})
 }else error.textContent='This request was not found. Check the order number.'
 }
 firstLoad=false
 if(changing){
 const changed=result.orders.find(row=>row.id===data.id)
 const notice=find('.actionResult')
 notice.textContent='DF-'+data.id+' · '+(data.action==='reapprove'&&changed?.restored_at?'Re-approved until '+pkTime(changed.expiry):data.action==='push-retry'?(changed?.push_state==='sent'?'Alert accepted by push service':'Check the mobile alert status below'):changed?.status||'Review refreshed')
 }
 }catch(e){if(!list.isConnected||!dialog.open)return;error.textContent=e.message;find('.syncStatus').dataset.failed='yes';find('.syncStatus').classList.add('failed');find('.syncStatus').textContent='Update failed · Retry with Refresh'}
 finally{
 busy=false
 refresh.disabled=false
 if(changing)lock(false)
 if(queued&&list.isConnected&&dialog.open){
 const next=queued;queued=null
 run(next)
 }
 }
 }
 refresh.onclick=()=>run({action:'list'})
 form.onsubmit=e=>{e.preventDefault();password=form.querySelector('input').value;form.reset();run({action:'list'})}
 dialog.addEventListener('close',()=>{password='';stopPolling();document.title=original;list.replaceChildren();if(location.hash.startsWith('#review='))history.replaceState({},'',location.pathname+location.search)},{once:true})
 if(!dialog.open)dialog.showModal()
}
