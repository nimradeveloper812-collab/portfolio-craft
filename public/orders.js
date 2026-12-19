import {amount} from './price.js'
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
 let password='',timer,seen=new Set(),busy=false
 const original=document.title
 dialog.className='checkout adminReview'
 dialog.innerHTML='<div class="billMain"><button class="billClose" data-act="close" aria-label="Close">×</button><h2>Devfolio · Payment review</h2><p>Match every request to a settled Meezan Bank credit. This page checks for new requests every 30 seconds.</p><form><label>Owner password<input type="password" autocomplete="current-password" required></label><button class="primary">View transfers</button></form><p role="alert"></p><div class="reviewList"></div></div>'
 const form=dialog.querySelector('form'),list=dialog.querySelector('.reviewList'),error=dialog.querySelector('[role=alert]')
 async function run(data,quiet=false){
 if(busy)return
 busy=true
 error.textContent='Checking…'
 try{
 const result=await request({id,...data},password)
 if(!dialog.open||!list.isConnected){clearInterval(timer);return}
 form.hidden=true
 if(!timer)timer=setInterval(()=>run({action:'list'},true),30000)
 const waiting=result.orders.filter(x=>x.status==='pending')
 document.title=waiting.length+' pending · Devfolio billing'
 const fresh=waiting.filter(x=>!seen.has(x.id))
 seen=new Set(waiting.map(x=>x.id))
 try{if(quiet&&fresh.length&&window.Notification?.permission==='granted')new Notification('Devfolio · Payment review',{body:fresh.length+' new transfer request(s). Verify in Meezan Bank.'})}catch{}
 if(quiet&&list.querySelector('input')&&[...list.querySelectorAll('input')].some(x=>x.value||x===document.activeElement)){error.textContent=waiting.length+' pending · Refresh after review';return}
 list.replaceChildren()
 error.textContent=''
 const button=(label,fn)=>{const b=document.createElement('button');b.className='outline';b.textContent=label;b.onclick=fn;return b}
 if(window.Notification?.permission==='default')list.append(button('Enable desktop alerts',async()=>{await Notification.requestPermission();run({action:'list'})}))
 list.append(button('Refresh',()=>run({action:'list'})))
 const channels=document.createElement('p')
 const state=enabled=>enabled?'configured':'not set up'
 channels.textContent='Desktop alerts · '+(window.Notification?.permission||'unsupported')+'  /  Email · '+state(result.alerts?.email)+'  /  WhatsApp · '+state(result.alerts?.whatsapp)
 list.append(channels)
 if(!result.orders.length)list.append(' No transfers yet.')
 for(const row of result.orders){
 const card=document.createElement('section')
 const header=document.createElement('h3')
 header.textContent='DF-'+row.id+' · '+row.status.toUpperCase()+' · PKR '+row.amount
 card.append(header)
 for(const value of [row.sender+' · '+row.method+' · '+row.reference,new Date(row.submitted).toLocaleString(), 'Alert accepted by provider · Email '+(row.email?'yes':'no')+' · WhatsApp '+(row.whatsapp?'yes':'no')]){
 const line=document.createElement('p');line.textContent=value;card.append(line)
 }
 if(row.status==='pending'){
 const input=document.createElement('input')
 input.placeholder='Unique Meezan credit reference'
 const approve=button('Approve transfer',()=>{
 const credit=input.value.trim().toUpperCase()
 if(!/^[-A-Z0-9]{5,48}$/.test(credit))return alert('Enter the Meezan statement reference (5–48 characters).')
 if(confirm('Verified PKR '+row.amount+' received from '+row.sender+' in Meezan Bank for DF-'+row.id+'?'))run({action:'approve',id:row.id,credit,confirmed:true})
 })
 approve.className='primary'
 card.append(input,approve,button('Reject',()=>{if(confirm('Reject DF-'+row.id+'?'))run({action:'reject',id:row.id})}))
 if(!row.email||!row.whatsapp)card.append(button('Retry missing alerts',()=>run({action:'retry',id:row.id})))
 }
 list.append(card)
 }
 }catch(e){error.textContent=e.message}finally{busy=false}
 }
 form.onsubmit=e=>{e.preventDefault();password=form.querySelector('input').value;form.reset();run({action:'list'})}
 dialog.addEventListener('close',()=>{password='';clearInterval(timer);document.title=original;list.replaceChildren()},{once:true})
 if(!dialog.open)dialog.showModal()
}
