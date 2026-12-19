export async function mobileAlerts(box,send){
 const supported='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window
 const label=document.createElement('strong'),status=document.createElement('p'),badge=document.createElement('span')
 status.setAttribute('role','status')
 label.textContent='Android · Background alerts'
 const enable=document.createElement('button'),off=document.createElement('button')
 enable.className='primary'
 off.className='outline'
 off.textContent='Disconnect phone'
 badge.className='deviceState'
 box.replaceChildren(label,badge,status,enable,off)
 let info,registration
 function controls(busy){
 enable.hidden=!supported||!info
 off.hidden=!info?.enabled
 enable.disabled=off.disabled=busy
 enable.textContent=info?.here?'Send test notification':info?.enabled?'Connect this phone':'Enable mobile alerts'
 const blocked=supported&&Notification.permission==='denied'
 const connected=info?.here&&!blocked
 box.dataset.connected=String(!!connected)
 badge.textContent=busy?'Checking…':!info?'Unavailable':blocked?'Permission blocked':connected?'Connected here':info.enabled?'Connected elsewhere':'Off'
 if(!busy&&blocked)status.textContent='In Chrome, open site settings and allow notifications. Also check Android Settings → Apps → Chrome → Notifications.'
 else if(!busy&&!supported)status.textContent='Open the dashboard in a regular Chrome tab on Android to enable mobile alerts.'
 }
 controls(true)
 status.textContent='Checking connection…'
 try{
 if(supported)registration=await navigator.serviceWorker.getRegistration('/')
 const sub=await registration?.pushManager.getSubscription()
 info=await send({action:'push-info',endpoint:sub?.endpoint})
 status.textContent=info.here?'Connected. Alerts stay on when you close the dashboard.':info.enabled?'Another browser receives alerts. Only one device can be connected.':'Open this page in Chrome on your Android phone. Enable alerts to get a test notification and new payment requests even when the dashboard is closed.'
 }catch{status.textContent='Could not check mobile alerts. Reopen the dashboard to retry.'}
 controls(false)
 enable.onclick=async()=>{
 const replace=info.enabled&&!info.here
 if(replace&&!confirm('Move payment alerts to this browser? The previous phone will stop receiving them.'))return
 controls(true)
 status.textContent='Connecting to Chrome…'
 try{
 if(await Notification.requestPermission()!=='granted'){
 status.textContent='Allow notifications for this site in Chrome and enable Chrome notifications in Android settings.'
 return
 }
 await navigator.serviceWorker.register('/payment-sw.js')
 registration=await navigator.serviceWorker.ready
 let sub=await registration.pushManager.getSubscription()
 if(sub&&sub.options.applicationServerKey){
 const encoded=btoa(String.fromCharCode(...new Uint8Array(sub.options.applicationServerKey))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
 if(encoded!==info.publicKey){await sub.unsubscribe();sub=null}
 }
 sub??=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:info.publicKey})
 const result=await send({action:'push-enable',subscription:sub.toJSON(),replace})
 if(result.error){
 if(result.error==='expired'){await sub.unsubscribe();if(info.here)info.enabled=info.here=false}
 status.textContent=result.error==='invalid'?'Use Google Chrome on Android to connect.':'Test failed. Reopen this page and try again.'
 return
 }
 Object.assign(info,result)
 status.textContent='Test accepted. Check your notification tray. If it is empty, check Chrome permissions and background activity on your phone.'
 }catch{status.textContent='Could not connect. Check your connection and Chrome notification permissions, then try again.'}
 finally{controls(false)}
 }
 off.onclick=async()=>{
 if(!confirm('Stop background payment alerts on the connected phone?'))return
 controls(true)
 try{
 await send({action:'push-off'})
 if(info.here)await registration?.pushManager.getSubscription().then(sub=>sub?.unsubscribe()).catch(()=>{})
 info.enabled=info.here=false
 status.textContent='Phone disconnected.'
 }catch{status.textContent='Could not disconnect. Please retry.'}
 finally{controls(false)}
 }
}
