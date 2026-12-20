import {paymentPush} from './push.js'
import {createClient} from '@libsql/client'
import {createHash,timingSafeEqual} from 'node:crypto'

const env=process.env
const sha=s=>createHash('sha256').update(s).digest('hex')
let db,ready
function config(){
 const url=env.TURSO_DATABASE_URL?.trim()
 const authToken=env.TURSO_AUTH_TOKEN?.trim().replace(/^Bearer\s+/i,'').replace(/^"([^"]+)"$/,'$1').replace(/\s/g,'')
 if(url&&/^libsql:\/\/[a-z0-9.-]+\.turso\.io\/?$/i.test(url)&&authToken)return {url,authToken}
 if(!env.VERCEL&&!url&&env.BILLING_SQLITE_FILE)return {url:'file:'+env.BILLING_SQLITE_FILE.replaceAll('\\','/')}
}
export function setupIssue(){
 if(!config())return env.TURSO_AUTH_TOKEN?.trim()?'database_url':'database_credentials'
 if(!(env.BILLING_ADMIN_PASSWORD?.trim().length>=20))return 'owner_setup'
 return null
}
export const configured=()=>!setupIssue()
function query(client){
 return async(parts,...args)=>(await client.execute({sql:parts.join('?'),args})).rows
}
async function write(callback){
 const tx=await db.transaction('write')
 try{
 const result=await callback(query(tx))
 await tx.commit()
 return result
 }finally{tx.close()}
}
async function connect(){
 if(!config())throw Error('Unavailable')
 db??=createClient(config())
 ready??=db.batch([
 "create table if not exists billing_sent (request_id text primary key references billing_orders(id), sent_on text not null)",
 "create table if not exists billing_push_log (request_id text primary key, push_state text not null, push_time integer not null)",
 "create table if not exists billing_push_keys (id integer primary key, pub text not null, priv text not null)",
 "create table if not exists billing_push (id integer primary key, endpoint text not null, subscription text not null)",
 `create table if not exists billing_orders (
 id text primary key not null, customer text not null, sender text not null, method text not null, reference text not null,
 amount integer not null, ip_hash text not null, submitted integer not null,
 status text not null default 'pending', credit text unique, issued integer, expiry integer,
 email integer default 0, whatsapp integer default 0)`,
 "create table if not exists billing_reapprovals (order_id text not null references billing_orders(id), revoked_at integer not null, restored_at integer not null, primary key(order_id,revoked_at))",
 "create table if not exists billing_revocations (order_id text primary key not null references billing_orders(id), revoked_at integer not null)",
 "create table if not exists billing_terms (order_id text primary key not null references billing_orders(id), paid_on text, cancelled integer)",
 "create table if not exists billing_browsers (customer text primary key not null, browser text not null)",
 "create unique index if not exists df_push_device on billing_push(endpoint)",
 "create table if not exists billing_push_results (request_id text primary key, results text not null)",
 "create unique index if not exists df_pending on billing_orders(customer) where status='pending'",
 "create index if not exists df_sender on billing_orders(lower(trim(sender)),amount)",
 "create index if not exists df_customer on billing_orders(customer,expiry)",
 "create index if not exists df_limits on billing_orders(ip_hash,submitted)"
 ],'write').catch(e=>{ready=null;throw e})
 await ready
 return query(db)
}
export async function database(){
 if(!configured())throw Error('Unavailable')
 return connect()
}
export async function checkStorage(){
 const sql=await connect()
 await sql`select 1 from billing_orders limit 1`
}
// Classify failures without returning SDK messages, URLs or credentials.
export async function storageIssue(error){
 for(let e=error,depth=0;e&&depth<5;e=e.cause,depth++){
 const status=Number(e.status||e.statusCode)
 if(status===401||/unauthorized|invalid token|invalid jwt|HTTP status 401/i.test(e.message))return 'credentials'
 if(status===403||/forbidden|readonly|HTTP status 403/i.test(e.message))return 'permissions'
 if(status===404||/ENOTFOUND|HTTP status 404/i.test(e.code+' '+e.message))return 'endpoint'
 }
 const cfg=config()
 if(!cfg?.authToken)return 'connection'
 if(!/^libsql:\/\/portfolio-craft-nimra\.aws-ap-south-1\.turso\.io\/?$/i.test(cfg.url))return 'endpoint'
 try{
 const r=await fetch(new URL('/v2/pipeline',cfg.url.replace(/^libsql:/i,'https:')),{
 method:'POST',redirect:'error',signal:AbortSignal.timeout(4500),
 headers:{'Content-Type':'application/json',Authorization:'Bearer '+cfg.authToken},
 body:JSON.stringify({requests:[{type:'execute',stmt:{sql:'SELECT 1'}},{type:'close'}]})
 })
 if([400,401].includes(r.status))return 'credentials'
 if(r.status===403)return 'permissions'
 if(r.status===404)return 'endpoint'
 if(r.ok&&(await r.json()).results?.[0]?.type==='ok'){
 const codes=['SQLITE_ERROR','SQLITE_BUSY','SERVER_ERROR','HRANA_PROTO_ERROR','HRANA_CLOSED_ERROR','URL_INVALID','SQLITE_AUTH','SQLITE_READONLY']
 return codes.includes(error.code)?error.code:'driver'
 }
 }catch{}
 return 'connection'
}
export function nextMonth(ms){
 const offset=5*3600000 // Calendar months in Pakistan Standard Time
 const d=new Date(ms+offset),day=d.getUTCDate()
 d.setUTCMonth(d.getUTCMonth()+1,1)
 d.setUTCDate(Math.min(day,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()))
 return d.getTime()-offset
}
export const customerId=secret=>/^DF4\.[a-f0-9]{64}$/.test(secret)?sha(secret):null
export function owner(password){
 return configured()&&typeof password==='string'&&timingSafeEqual(Buffer.from(sha(password)),Buffer.from(sha(env.BILLING_ADMIN_PASSWORD)))
}
export async function matchesBrowser(sql,customer,browser){
 const [binding]=await sql`select browser from billing_browsers where customer=${customer}`
 return !binding||binding.browser===browser
}
export async function membership(secret,browser,claim=false){
 const customer=customerId(secret)
 if(!customer||!browser)return
 const sql=await database()
 const now=Date.now()
 const [r]=await sql`select o.id,o.credit,o.amount,o.issued,o.expiry,t.paid_on,t.cancelled,s.sent_on,b.browser
 from billing_orders o left join billing_sent s on s.request_id=o.id left join billing_terms t on t.order_id=o.id left join billing_browsers b on b.customer=o.customer
 where o.customer=${customer} and o.status='approved' and o.issued<=${now} and (t.order_id is not null or o.credit is not null)
 and o.expiry>${now} order by o.expiry desc limit 1`
 if(!r)return
 // Existing approved orders predate browser binding. Only the first authenticated activation may bind them.
 if(!r.browser&&claim){
 await sql`insert or ignore into billing_browsers(customer,browser) values(${customer},${browser})`
 if(!await matchesBrowser(sql,customer,browser))return
 }else if(r.browser!==browser)return
 return {order:r.id,amount:r.amount,ending:r.credit?.slice(-4),sentOn:r.sent_on,issued:+r.issued,expiry:+r.expiry,paidOn:r.paid_on,cancelled:r.cancelled}
}
export async function cancelMembership(id,customer){
 return write(async tx=>{
 const [current]=await tx`select id from billing_orders where customer=${customer} and status='approved' and expiry>${Date.now()} order by expiry desc limit 1`
 if(current?.id!==id)return null
 const [term]=await tx`insert into billing_terms(order_id,cancelled) values(${id},${Date.now()})
 on conflict(order_id) do update set cancelled=coalesce(billing_terms.cancelled,excluded.cancelled) returning cancelled`
 return term
 })
}
const post=async(url,token,data)=>{
 const r=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(5500)})
 return r.ok
}
export async function notify(sql,row){
 const url='https://portfolio-craft-alpha.vercel.app/#review='+row.id
 const results=await Promise.allSettled([
 row.email||Boolean(env.RESEND_API_KEY&&env.BILLING_FROM)&&post('https://api.resend.com/emails',env.RESEND_API_KEY,{
 from:env.BILLING_FROM,to:['nimra.developer.8122005@gmail.com'],subject:'Review transfer · DF-'+row.id,
 text:'A customer reported a PKR '+row.amount+' transfer. Verify the credit in Meezan Bank before approving.\n'+url}),
 row.whatsapp||Boolean(env.WA_TOKEN&&env.WA_PHONE_ID&&env.WA_VERSION&&env.WA_TEMPLATE)&&post('https://graph.facebook.com/'+env.WA_VERSION+'/'+env.WA_PHONE_ID+'/messages',env.WA_TOKEN,{
 messaging_product:'whatsapp',to:'923255457982',type:'template',
 template:{name:env.WA_TEMPLATE,language:{code:env.WA_LANGUAGE||'en_US'},components:[{type:'body',parameters:[row.id,url].map(text=>({type:'text',text}))}]}})
 ])
 const [email,whatsapp]=results.map(x=>x.status==='fulfilled'&&x.value===true)
 await sql`update billing_orders set email=email or ${email}, whatsapp=whatsapp or ${whatsapp} where id=${row.id}`
}
export async function submit(sql,data,customer,ip,amount,browser){
 const {id,sender,method='Not specified',sentOn}=data
 // Legacy databases require a unique non-null reference for each order.
 const reference='order:'+id
 const hash=sha(ip)
 const row=await write(async tx=>{
 await tx`insert or ignore into billing_browsers(customer,browser) values(${customer},${browser})`
 if(!await matchesBrowser(tx,customer,browser))throw Error('Wrong browser')
 const [prior]=await tx`select id from billing_orders where id=${id} and customer=${customer}`
 if(prior)return null
 const [rate]=await tx`select count(*) as n from billing_orders where ip_hash=${hash} and submitted>${Date.now()-3600000}`
 if(rate.n>=8)throw Error('Rate')
 const [r]=await tx`insert into billing_orders(id,sender,method,reference,customer,ip_hash,amount,submitted) values(${id},${sender},${method},${reference},${customer},${hash},${amount},${Date.now()}) returning *`
 if(sentOn)await tx`insert into billing_sent(request_id,sent_on) values(${id},${sentOn})`
 return r
 })
 if(row)await Promise.allSettled([notify(sql,row),paymentPush(sql,row)])
}
// Revoke only the selected approval. Keep its original dates for the audit trail.
export async function revokeOrder(id,restoredAt){
 return write(async tx=>{
 const now=Date.now()
 const [row]=await tx`select o.customer,o.status,o.expiry,a.restored_at from billing_orders o
 left join billing_revocations r on r.order_id=o.id
 left join billing_reapprovals a on a.order_id=o.id and a.revoked_at=r.revoked_at
 where o.id=${id}`
 if(row?.status==='revoked')return true
 if(row?.status!=='approved'||!(row.expiry>now)||row.restored_at!==(restoredAt??null))return false
 const [newer]=await tx`select id from billing_orders where customer=${row.customer}
 and status='approved' and expiry>${row.expiry} limit 1`
 if(newer)return false
 await tx`update billing_orders set status='revoked' where id=${id}`
 await tx`insert into billing_revocations(order_id,revoked_at) values(${id},${now})
 on conflict(order_id) do update set revoked_at=max(excluded.revoked_at,billing_revocations.revoked_at+1)`
 return true
 })
}
// Undo one specific revocation, keeping the original receipt, cancellation and expiry.
export async function reapproveOrder(id,revokedAt){
 return write(async tx=>{
 const now=Date.now()
 const [row]=await tx`select o.status,o.issued,o.expiry,r.revoked_at,a.restored_at
 from billing_orders o join billing_revocations r on r.order_id=o.id
 left join billing_reapprovals a on a.order_id=o.id and a.revoked_at=r.revoked_at
 where o.id=${id}`
 if(!row||row.revoked_at!==revokedAt||!row.issued||!(row.expiry>now))return false
 if(row.status==='approved'&&row.restored_at)return true
 if(row.status!=='revoked')return false
 await tx`insert into billing_reapprovals(order_id,revoked_at,restored_at) values(${id},${revokedAt},${now})`
 await tx`update billing_orders set status='approved' where id=${id} and status='revoked'`
 return true
 })
}
export async function decide(id,reject){
 return write(async tx=>{
 const [row]=await tx`select * from billing_orders where id=${id}`
 if(!row||row.status!=='pending')return
 if(reject)return tx`update billing_orders set status='rejected' where id=${id}`
 const [last]=await tx`select max(expiry) as until_ms from billing_orders where customer=${row.customer} and status='approved'`
 const issued=Date.now(),expiry=nextMonth(Math.max(issued,last.until_ms||0))
 await tx`update billing_orders set status='approved',issued=${issued},expiry=${expiry} where id=${id}`
 await tx`insert into billing_terms(order_id) values(${id})`
 })
}
