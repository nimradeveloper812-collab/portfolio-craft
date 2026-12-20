import {createHash} from 'node:crypto'
import * as webpush from 'web-push'

async function signingKeys(sql){
 let [keys]=await sql`select * from billing_push_keys where id=1`
 if(!keys){
 const {publicKey,privateKey}=webpush.generateVAPIDKeys()
 await sql`insert or ignore into billing_push_keys(id,pub,priv) values(1,${publicKey},${privateKey})`
 ;[keys]=await sql`select * from billing_push_keys where id=1`
 }
 return {publicKey:keys.pub,privateKey:keys.priv,subject:'https://devfolio-craft.nimradev.site/'}
}

// Only browser push services can receive notifications. Never accept arbitrary URLs.
function valid(sub){
 if(typeof sub?.endpoint!=='string'||sub.endpoint.length>1600)return false
 const provider=/^https:\/\/fcm\.googleapis\.com\/(?:fcm\/send|wp)\/[A-Za-z0-9_:-]{10,}$/.test(sub.endpoint)
 ||/^https:\/\/[a-z0-9-]+\.notify\.windows\.com\/w\/\?token=[a-zA-Z0-9%_+./=-]{10,}$/.test(sub.endpoint)
 ||/^https:\/\/updates\.push\.services\.mozilla\.com\/wpush\/v[12]\/[a-zA-Z0-9_=-]{10,}$/.test(sub.endpoint)
 return provider&&typeof sub.keys?.p256dh==='string'&&/^[A-Za-z0-9_-]{87}$/.test(sub.keys.p256dh)
 &&typeof sub.keys?.auth==='string'&&/^[A-Za-z0-9_-]{22}$/.test(sub.keys.auth)
}

async function deliver(sub,keys,payload){
 if(!valid(sub))return 'invalid'
 try{
 const headers=sub.endpoint.includes('.notify.windows.com/')?{'X-WNS-Type':'wns/raw'}:{}
 await webpush.sendNotification(sub,JSON.stringify(payload),{vapidDetails:keys,headers,TTL:payload.test?120:3600,urgency:'high',timeout:4500})
 return 'sent'
 }catch(e){return [404,410].includes(e.statusCode)?'expired':'failed'}
}

// Subscription URLs and keys stay on the server. Rows saved by the old Android flow still work.
const deviceId=endpoint=>createHash('sha256').update(endpoint).digest('hex').slice(0,24)
async function devices(sql){
 const rows=await sql`select endpoint,subscription from billing_push order by id`
 return rows.map(({endpoint,subscription})=>{
 let sub
 try{sub=JSON.parse(subscription)}catch{}
 return {id:deviceId(endpoint),type:sub?.type||'browser',endpoint,sub}
 })
}
async function pushInfo(sql,endpoint){
 const {publicKey}=await signingKeys(sql)
 const list=(await devices(sql)).map(d=>({id:d.id,type:d.type,here:d.endpoint===endpoint}))
 return {publicKey,enabled:list.length>0,here:list.some(d=>d.here),devices:list}
}
async function sendDevice(sql,device,keys,payload){
 const state=await deliver(device.sub,keys,payload)
 if(state==='expired')await sql`delete from billing_push where endpoint=${device.endpoint}`
 return {id:device.id,type:device.type,state}
}
export async function managePush(sql,data){
 const {action,endpoint,subscription}=data
 if(action==='push-info')return pushInfo(sql,endpoint)
 if(action==='push-off'){
 const selected=(await devices(sql)).find(d=>d.id===data.deviceId)
 if(!selected)return {error:'device'}
 await sql`delete from billing_push where endpoint=${selected.endpoint}`
 return pushInfo(sql,endpoint)
 }
 if(action==='push-test'){
 const keys=await signingKeys(sql)
 const results=await Promise.all((await devices(sql)).map(d=>sendDevice(sql,d,keys,{test:true})))
 return {...await pushInfo(sql,endpoint),results}
 }
 if(action!=='push-enable'||!valid(subscription))return {error:'invalid'}
 const type=['mobile','desktop'].includes(data.type)?data.type:'browser'
 const clean={type,endpoint:subscription.endpoint,keys:{auth:subscription.keys.auth,p256dh:subscription.keys.p256dh}}
 const state=await deliver(clean,await signingKeys(sql),{test:true})
 if(state!=='sent'){
 if(state==='expired')await sql`delete from billing_push where endpoint=${clean.endpoint}`
 return {error:state}
 }
 await sql`insert into billing_push(endpoint,subscription) values(${clean.endpoint},${JSON.stringify(clean)})
 on conflict(endpoint) do update set subscription=excluded.subscription`
 return pushInfo(sql,clean.endpoint)
}
export async function paymentPush(sql,row,retry=false){
 const now=Date.now()
 // Claim once across server instances. A manual retry must not repeat successful sends.
 const [claim]=await sql`insert into billing_push_log(request_id,push_state,push_time)
 select id,'sending',${now} from billing_orders where id=${row.id} and status='pending'
 on conflict(request_id) do update set push_state='sending',push_time=excluded.push_time
 where ${retry?1:0}=1 and (push_state in ('failed','partial','expired','offline') or (push_state='sending' and push_time<${now-60000}))
 returning request_id`
 if(!claim)return
 let state='failed'
 try{
 const list=await devices(sql)
 if(!list.length){state='offline';return}
 const previous=retry?await sql`select results from billing_push_results where request_id=${row.id}`:[]
 const sent=JSON.parse(previous[0]?.results||'[]').filter(r=>r.state==='sent')
 const keys=await signingKeys(sql)
 const targets=list.filter(device=>!sent.some(r=>r.id===device.id))
 const results=await Promise.all(targets.map(d=>sendDevice(sql,d,keys,{id:row.id})
 .catch(()=>({id:d.id,type:d.type,state:'failed'}))))
 const records=[...sent,...results]
 await sql`insert into billing_push_results(request_id,results) values(${row.id},${JSON.stringify(records)})
 on conflict(request_id) do update set results=excluded.results`
 state=records.every(r=>r.state==='sent')?'sent':records.some(r=>r.state==='sent')?'partial':
 records.every(r=>r.state==='expired')?'expired':'failed'
 }finally{
 await sql`update billing_push_log set push_state=${state},push_time=${Date.now()} where request_id=${row.id} and push_time=${now}`
 }
}
