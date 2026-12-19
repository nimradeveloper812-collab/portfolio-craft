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
 if(status!=='sent')return {error:status}
 await sql`insert or replace into billing_push(id,endpoint,subscription) values(1,${clean.endpoint},${JSON.stringify(clean)})`
 return {enabled:true,here:true}
}
export async function paymentPush(sql,row){
 const [device]=await sql`select endpoint,subscription from billing_push where id=1`
 if(!device)return
 const result=await deliver(JSON.parse(device.subscription),await signingKeys(sql),{id:row.id})
 if(result==='expired')await sql`delete from billing_push where endpoint=${device.endpoint}`
 if(result!=='sent')console.warn('Payment push:',result)
}
