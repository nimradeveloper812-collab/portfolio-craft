import {mobileAlerts} from './mobile-alerts.js'
import {icon as I} from './icons.js'
import {amount} from './price.js'
export const pkTime=ms=>new Date(ms).toLocaleString('en-GB',{timeZone:'Asia/Karachi',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})+' PKT'
export const bankDate=day=>new Date(day+'T00:00:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'})
const today=()=>new Date(Date.now()+18000000).toISOString().slice(0,10)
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
 if(!response.ok)throw Error(({400:'Check your name, reference and price. Reload if the price changed.',403:'Check your admin password.',409:'Duplicate order or credit. Review existing requests before continuing.',429:'Too many requests. Try later.'})[response.status]||'Payment service unavailable. Please try later or contact support. Do not transfer again.')
 return response.json()
}
export async function submit(data){
 await request({...data,amount,action:'submit'})
 localStorage.setItem(pendingKey,data.id)
}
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
 }else if(data.status==='rejected'){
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
 if(result==='approved'||result==='rejected')open(result)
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
 dialog.innerHTML=`<div class="payTop"><div class="billBrand">${I('services',24)} Devfolio</div><span>Admin</span><button class="billClose" data-act="close" aria-label="Close and sign out">${I('close',18)}</button></div>
 <div class="incoming" hidden><strong role="status" aria-live="polite"></strong><button type="button" class="viewPending">View pending</button><button type="button" aria-label="Dismiss notification" class="dismissNotice">×</button></div>
 <div class="reviewBody">
 <div class="reviewHead"><h2>Payment review</h2><button class="outline refresh" hidden>Refresh</button></div>
 <form><p>Sign in to review transfers and manage payment alerts.</p><label>Owner password<input type="password" autocomplete="current-password" required></label><button class="primary">View transfers</button></form>
 <p role="alert"></p>
 <div class="reviewPanel" hidden>
 <div class="syncStatus"></div>
 <div class="summaryGrid" aria-label="Payment overview"></div>
 <div class="mobileAlerts"></div>
 <div class="alertSettings"><strong>Payment alerts</strong><div class="channels"></div><p class="alertNote" role="status"></p>
 <details><summary>Email &amp; WhatsApp setup</summary>
 <p>For alerts when this page is closed, add the following secrets in <a href="https://vercel.com/nimradeveloper812-collabs-projects/portfolio-craft/settings/environment-variables" target="_blank" rel="noopener">Vercel Production</a> and redeploy.</p>
 <p><b>Email</b> · Create a sending key and verify a sender in <a href="https://resend.com/" target="_blank" rel="noopener">Resend</a>. Set <code>RESEND_API_KEY</code> and <code>BILLING_FROM</code>.</p>
 <p><b>WhatsApp</b> · Set up a separate sender in <a href="https://developers.facebook.com/apps/" target="_blank" rel="noopener">Meta for Developers</a>. Set <code>WA_TOKEN</code>, <code>WA_PHONE_ID</code>, <code>WA_VERSION</code>, <code>WA_TEMPLATE</code> and <code>WA_LANGUAGE</code>. Use an approved template with two body fields for the order ID and review link.</p>
 </details></div>
 <div class="reviewFilters" role="group" aria-label="Filter transfers"></div>
 <input class="transferSearch" type="search" aria-label="Search transfers" placeholder="Find sender, order ID or transaction reference">
 <div class="actionResult" role="status"></div><div class="reviewList"></div>
 <div class="bankReminder">${I('shield',18)} Verify the credit in Meezan Bank before approving a request.</div>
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
 box.innerHTML=channel('desktop','Desktop',status,desktop)+channel('mail','Email',alerts.email?'Configured':'Setup needed',alerts.email)+channel('links','WhatsApp',alerts.whatsapp?'Configured':'Setup needed',alerts.whatsapp)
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
 const edits=new Map()
 search.oninput=()=>draw()
 function overview(){
 previousOverdue=orders.filter(overdue).length
 const metrics=[['pending','To review'],['overdue','Waiting 24h+'],['expiring','Ending in 3 days'],['cancelled','Cancelled']]
 find('.summaryGrid').replaceChildren(...metrics.map(([key,label])=>{
 const count=orders.filter(o=>matches(o,key)).length
 const item=button(label,()=>{search.value='';filter=key;draw();find('.reviewFilters').scrollIntoView({block:'nearest'})})
 const number=document.createElement('strong')
 number.textContent=count
 item.prepend(number)
 item.classList.toggle('late',key==='overdue'&&count>0)
 item.setAttribute('aria-pressed',String(filter===key&&!search.value))
 return item
 }))
 }
 function draw(){
 overview()
 for(const section of list.querySelectorAll('section[data-order]')){
 const fields=section.querySelectorAll('input')
 if(fields.length)edits.set(section.dataset.order,[fields[0].value,fields[1].value])
 }
 const query=search.value.trim().toLowerCase()
 const results=orders.filter(o=>[o.sender,'DF-'+o.id,o.reference,o.method,o.paid_on].join(' ').toLowerCase().includes(query))
 const tabs=find('.reviewFilters')
 tabs.replaceChildren()
 for(const key of ['all','pending','overdue','approved','active','expiring','expired','cancelled','renewed','rejected']){
 const count=results.filter(o=>matches(o,key)).length
 const tab=button((key==='all'?'All':key==='expiring'?'Ends in 3 days or less':key[0].toUpperCase()+key.slice(1))+' '+count,()=>{filter=key;draw()})
 tab.setAttribute('aria-pressed',String(filter===key))
 tabs.append(tab)
 }
 list.replaceChildren()
 const visible=results.filter(o=>matches(o,filter))
 if(query&&!visible.length){
 list.innerHTML='<div class="emptyTransfers"><strong>No matching transfers</strong><p>Try another name, reference or status.</p></div>'
 return
 }
 if(!visible.length)list.innerHTML=`<div class="emptyTransfers"><span>${I('wallet',26)}</span><strong>${orders.length?'No '+filter+' transfers':'No transfers yet'}</strong><p>${orders.length?'Select All to view other requests.':'New payment requests will appear here automatically.'}</p></div>`
 for(const row of visible){
 const card=document.createElement('section')
 card.dataset.order=row.id
 if(row.id===id)card.classList.add('linkedOrder')
 const header=document.createElement('h3')
 header.textContent='DF-'+row.id+' · '+row.status.toUpperCase()+' · PKR '+row.amount
 card.append(header)
 if(overdue(row)){header.append(' · Waiting 24h+');header.classList.add('late')}
 const lines=[row.sender+' · '+row.method+' · '+row.reference,'Submitted · '+pkTime(row.submitted)]
 if(alerts.email||alerts.whatsapp)lines.push([alerts.email?'Email '+(row.email?'accepted':'unconfirmed'):'',alerts.whatsapp?'WhatsApp '+(row.whatsapp?'accepted':'unconfirmed'):''].filter(Boolean).join(' · '))
 for(const value of lines){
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
 if(row.status==='approved'){
 const badge=document.createElement('strong')
 badge.className='termBadge '+row.plan
 badge.textContent=({renewed:'Renewed',expired:'Expired · Free',expiring:'Expires within 3 days',active:'Pro active'})[row.plan]
 card.append(badge)
 const dates=document.createElement('dl')
 dates.className='termDates'
 const entry=(label,value)=>{
 const dt=document.createElement('dt'),dd=document.createElement('dd')
 dt.textContent=label;dd.textContent=value;dates.append(dt,dd)
 }
 entry('Payment date',row.paid_on?bankDate(row.paid_on):'Not recorded')
 entry('Approved',pkTime(row.issued))
 entry('Paid through',pkTime(row.expiry))
 if(row.cancelled)entry('Cancelled by customer',row.sender+' · '+pkTime(row.cancelled))
 card.append(dates)
 }
 if(row.status==='pending'){
 const input=document.createElement('input')
 input.placeholder='Unique Meezan credit reference'
 input.setAttribute('aria-label',input.placeholder)
 const label=document.createElement('label')
 label.textContent='Payment date on Meezan statement (PKT)'
 const date=document.createElement('input')
 date.type='date';date.max=today();date.required=true
 if(edits.has(row.id))[input.value,date.value]=edits.get(row.id)
 label.append(date)
 const approve=button('Approve transfer',()=>{
 const credit=input.value.trim().toUpperCase()
 if(!/^[-A-Z0-9]{5,48}$/.test(credit))return alert('Enter the Meezan statement reference (5–48 characters).')
 if(!date.reportValidity())return
 if(confirm('Verified PKR '+row.amount+' received from '+row.sender+' on '+bankDate(date.value)+' in Meezan Bank for DF-'+row.id+'?'))run({action:'approve',id:row.id,credit,paidOn:date.value,confirmed:true})
 })
 approve.className='primary'
 card.append(input,label,approve,button('Reject',()=>{if(confirm('Reject DF-'+row.id+'?'))run({action:'reject',id:row.id})}))
 if((alerts.email&&!row.email)||(alerts.whatsapp&&!row.whatsapp))card.append(button('Retry missing alerts',()=>run({action:'retry',id:row.id})))
 }
 list.append(card)
 }
 }
 const incoming=find('.incoming'),unread=new Set()
 function dismiss(){
 unread.clear()
 incoming.hidden=true
 }
 find('.dismissNotice').onclick=dismiss
 find('.viewPending').onclick=()=>{
 const target=[...unread].at(-1)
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
 if(!quiet)error.textContent=changing?'Processing request…':'Checking…'
 try{
 const result=await request({id,...data},password)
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
 sync.textContent='Checked '+new Date().toLocaleTimeString()+' · Checks every 5 seconds while visible'
 if(!timer){
 timer=setInterval(poll,5000)
 document.addEventListener('visibilitychange',poll)
 window.addEventListener('focus',poll)
 }
 if(quiet&&[...list.querySelectorAll('input')].some(x=>x.value||x===document.activeElement)){list.dataset.deferred="true";orders=result.orders;overview();sync.textContent=waiting.length+' pending · Refresh after review';return}
 error.textContent=''
 if(!quiet||JSON.stringify(alerts)!==JSON.stringify(result.alerts)){alerts=result.alerts||{};channels()}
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
 notice.textContent='DF-'+data.id+' · '+(data.action==='push-retry'?(changed?.push_state==='sent'?'Alert accepted by push service':'Check the mobile alert status below'):changed?.status||'Review refreshed')
 }
 }catch(e){if(!list.isConnected||!dialog.open)return;error.textContent=e.message;find('.syncStatus').classList.add('failed');find('.syncStatus').textContent='Update failed · Retry with Refresh'}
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
