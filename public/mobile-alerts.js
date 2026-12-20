import {icon} from './icons.js'

const deviceName=type=>type==='mobile'?'Mobile':type==='desktop'?'Desktop':'Saved browser'
const deviceType=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)?'mobile':'desktop'
const device=deviceName(deviceType)
const permissionHelp=deviceType==='mobile'
 ?'Allow notifications for this site in Chrome. Also check Android Settings → Apps → Chrome → Notifications and allow background activity.'
 :'Allow notifications for this site in your browser and in your computer’s notification settings.'

export function mobileAlerts(box,send){
 const supported='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window
 box.innerHTML=`<div class="alertIntro"><strong>Payment notifications</strong>
 <p>Get an alert for every new payment request, even with this page closed. Enable once on each device.</p></div>
 <div class="pushDevices"></div>
 <div class="pushActions"><button type="button" class="primary connectPush"></button>
 <button type="button" class="outline testPush">Test all devices</button></div>
 <p class="pushMessage" role="status"></p>`
 const find=q=>box.querySelector(q)
 const enable=find('.connectPush'),test=find('.testPush'),status=find('.pushMessage'),list=find('.pushDevices')
 let info,registration,sub,busy=false,tests=[]
 function draw(){
 const permission=window.Notification?.permission
 const blocked=permission==='denied'
 const connected=info?.here&&permission==='granted'
 const devices=info?.devices||[]
 box.dataset.connected=String(!!connected)
 list.replaceChildren()
 const current=devices.find(d=>d.here)
 const rows=[{...current,type:deviceType,here:true},...devices.filter(d=>!d.here)]
 for(const item of rows){
 const row=document.createElement('div')
 row.className='pushDevice'
 const name=document.createElement('strong')
 name.innerHTML=icon(item.type==='mobile'?'mobile':'desktop',18)
 name.append(deviceName(item.type)+(item.here?' · This browser':''))
 const state=document.createElement('span')
 state.className='deviceState'
 const result=tests.find(r=>r.id===item.id)
 const ready=item.here?connected:!!item.id
 state.classList.toggle('ready',!!ready&&(!result||result.state==='sent'))
 state.textContent=item.here&&!supported?'Unsupported':item.here&&blocked?'Blocked':!info?(busy?'Checking…':'Unavailable'):
 result?.state==='sent'?'Test sent':result?'Test failed':ready?'Connected':'Off'
 row.append(name,state)
 if(item.id){
 const off=document.createElement('button')
 off.className='outline disconnectPush'
 off.textContent='Disconnect'
 off.onclick=()=>disconnect(item)
 row.append(off)
 }
 list.append(row)
 }
 enable.hidden=!!connected||!supported||blocked
 enable.textContent=!info?'Check connection':'Enable '+device.toLowerCase()+' alerts'
 test.hidden=!devices.length
 for(const button of box.querySelectorAll('button'))button.disabled=busy
 if(blocked)status.textContent=permissionHelp
 else if(!supported)status.textContent='Open Admin in a regular Chrome window on your computer or Android phone.'
 }
 async function run(job){
 if(busy)return
 busy=true
 tests=[]
 draw()
 try{await job()}
 catch{status.textContent='Unable to connect. Check your internet connection and notification permissions, then try again.'}
 finally{busy=false;draw()}
 }
 function refresh(){
 return run(async()=>{
 if(supported){
 registration=await navigator.serviceWorker.getRegistration('/')
 sub=await registration?.pushManager.getSubscription()
 }
 info=await send({action:'push-info',endpoint:sub?.endpoint})
 if(info.here)localStorage.setItem('devfolio.pushManaged','1')
 status.textContent=info.here?'Use Test all devices to check your notification trays.':'Open the admin dashboard in Chrome on each device and choose Enable, then Allow.'
 })
 }
 enable.onclick=()=>run(async()=>{
 if(!info){ // Run the initial connection check again on a network failure.
 info=await send({action:'push-info',endpoint:sub?.endpoint})
 status.textContent='Ready. Choose Enable to connect this browser.'
 return
 }
 const permission=Notification.permission==='granted'?'granted':await Notification.requestPermission()
 if(permission!=='granted'){status.textContent=permissionHelp;return}
 status.textContent='Connecting this browser…'
 await navigator.serviceWorker.register('/payment-sw.js',{updateViaCache:'none'})
 registration=await navigator.serviceWorker.ready
 sub=await registration.pushManager.getSubscription()
 if(sub?.options?.applicationServerKey){
 const encoded=btoa(String.fromCharCode(...new Uint8Array(sub.options.applicationServerKey))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
 if(encoded!==info.publicKey){await sub.unsubscribe();sub=null}
 }
 sub??=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:info.publicKey})
 const result=await send({action:'push-enable',subscription:sub.toJSON(),type:deviceType})
 if(result.error){
 if(result.error==='expired'){await sub.unsubscribe();sub=null}
 status.textContent=result.error==='invalid'?'Use Google Chrome on Android or desktop to connect.':'Test failed. Check your connection and try again.'
 return
 }
 info=result
 localStorage.setItem('devfolio.pushManaged','1')
 status.textContent='Test sent. Check your notifications on this device.'
 })
 test.onclick=()=>run(async()=>{
 status.textContent='Testing all connected devices…'
 info=await send({action:'push-test',endpoint:sub?.endpoint})
 tests=info.results
 const accepted=tests.filter(r=>r.state==='sent').length
 status.textContent=tests.length?'Test accepted for '+accepted+' of '+tests.length+' devices. '+
 (accepted<tests.length?'Reconnect any missing device in its browser.':'Check the notifications on each device.'):'No connected devices. Enable alerts on this device first.'
 })
 function disconnect(item){
 if(!confirm('Stop payment alerts on '+(item.here?'this browser':deviceName(item.type))+'? Other devices stay connected.'))return
 run(async()=>{
 const result=await send({action:'push-off',deviceId:item.id,endpoint:sub?.endpoint})
 if(result.error){status.textContent='The device list changed. Reopen Notifications.';return}
 info=result
 if(item.here){
 localStorage.setItem('devfolio.pushManaged','1')
 await sub?.unsubscribe().catch(()=>{})
 sub=null
 }
 status.textContent='Device disconnected.'
 })
 }
 refresh()
 return refresh
}
