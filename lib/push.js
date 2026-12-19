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

// Only Chrome's Google push service is supported by the Android enrollment flow.
function valid(sub){
 return typeof sub?.endpoint==='string'&&/^https:\/\/fcm\.googleapis\.com\/(?:fcm\/send|wp)\/[A-Za-z0-9_:-]{10,1024}$/.test(sub.endpoint)
 &&/^[A-Za-z0-9_-]{87}$/.test(sub.keys?.p256dh)
 &&/^[A-Za-z0-9_-]{22}$/.test(sub.keys?.auth)
}
async function deliver(sub,keys,payload){
 if(!valid(sub))return 'invalid'
 try{
 await webpush.sendNotification(sub,JSON.stringify(payload),{vapidDetails:keys,TTL:3600,urgency:'high',timeout:4500})
 return 'sent'
 }catch(e){return [404,410].includes(e.statusCode)?'expired':'failed'}
}
export async function managePush(sql,data){
 const {action,endpoint,subscription}=data
 if(action==='push-off'){
 await sql`delete from billing_push where id=1`
 return {enabled:false}
 }
 const [device]=await sql`select endpoint from billing_push where id=1`
 if(action==='push-info'){
 const {publicKey}=await signingKeys(sql)
 return {publicKey,enabled:!!device,here:!!device&&device.endpoint===endpoint}
 }
 if(action!=='push-enable'||!valid(subscription))return {error:'invalid'}
 if(device&&device.endpoint!==subscription.endpoint&&!data.replace)return {error:'replace'}
 const clean={endpoint:subscription.endpoint,keys:{auth:subscription.keys.auth,p256dh:subscription.keys.p256dh}}
 const status=await deliver(clean,await signingKeys(sql),{test:true})
 if(status!=='sent'){
 if(status==='expired')await sql`delete from billing_push where endpoint=${clean.endpoint}`
 return {error:status}
 }
 await sql`insert or replace into billing_push(id,endpoint,subscription) values(1,${clean.endpoint},${JSON.stringify(clean)})`
 return {enabled:true,here:true}
}
export async function paymentPush(sql,row,retry=false){
 const now=Date.now()
 // Only one in-flight notification per pending order, including across server instances.
 const [claim]=await sql`insert into billing_push_log(request_id,push_state,push_time)
 select id,'sending',${now} from billing_orders where id=${row.id} and status='pending'
 on conflict(request_id) do update set push_state='sending',push_time=excluded.push_time
 where ${retry?1:0}=1 and (push_state in ('failed','expired','offline') or (push_state='sending' and push_time<${now-60000}))
 returning request_id`
 if(!claim)return
 let result='failed'
 try{
 const [device]=await sql`select endpoint,subscription from billing_push where id=1`
 result=device?await deliver(JSON.parse(device.subscription),await signingKeys(sql),{id:row.id}):'offline'
 if(result==='expired')await sql`delete from billing_push where endpoint=${device.endpoint}`
 }finally{
 await sql`update billing_push_log set push_state=${result},push_time=${Date.now()} where request_id=${row.id} and push_time=${now}`
 }
}
