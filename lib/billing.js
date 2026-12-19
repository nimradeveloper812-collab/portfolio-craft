import postgres from 'postgres'
import {createHash,timingSafeEqual} from 'node:crypto'

const env=process.env
const sha=s=>createHash('sha256').update(s).digest('hex')
let db,ready
export function configured(){
 return Boolean(env.BILLING_DATABASE_URL && env.BILLING_ADMIN_PASSWORD?.length>=20)
}
export async function database(){
 if(!configured())throw Error('Unavailable')
 if(!db){
 const local=['localhost','127.0.0.1'].includes(new URL(env.BILLING_DATABASE_URL).hostname)
 db=postgres(env.BILLING_DATABASE_URL,{max:2,prepare:false,ssl:local?false:'verify-full',idle_timeout:10,connect_timeout:5,onnotice:()=>{}})
 }
 ready??=db.begin(async sql=>{
 await sql`select pg_advisory_xact_lock(346181901)`
 await sql`create schema if not exists devfolio_billing`
 await sql`revoke all on schema devfolio_billing from public`
 await sql`create table if not exists devfolio_billing.orders (
 id text primary key, customer text not null, sender text not null, method text not null, reference text not null,
 amount int not null, ip_hash text not null, submitted timestamptz default now(),
 status text default 'pending', credit text unique, issued timestamptz, expiry timestamptz,
 email boolean default false, whatsapp boolean default false)`
 await sql`create unique index if not exists df_pending on devfolio_billing.orders(customer) where status='pending'`
 await sql`create index if not exists df_customer on devfolio_billing.orders(customer,expiry)`
 await sql`create index if not exists df_limits on devfolio_billing.orders(ip_hash,submitted)`
 }).catch(e=>{ready=null;throw e})
 await ready
 return db
}
export const customerId=secret=>/^DF4\.[a-f0-9]{64}$/.test(secret)?sha(secret):null
export function owner(password){
 return configured()&&typeof password==='string'&&timingSafeEqual(Buffer.from(sha(password)),Buffer.from(sha(env.BILLING_ADMIN_PASSWORD)))
}
export async function membership(secret){
 const customer=customerId(secret)
 if(!customer)return
 const sql=await database()
 const [r]=await sql`select * from devfolio_billing.orders where customer=${customer} and status='approved' and expiry>now() order by expiry desc limit 1`
 if(r)return {order:r.id,amount:r.amount,ending:r.credit.slice(-4),issued:+r.issued,expiry:+r.expiry}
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
 await sql`update devfolio_billing.orders set email=email or ${email}, whatsapp=whatsapp or ${whatsapp} where id=${row.id}`
}
export async function submit(sql,data,customer,ip,amount){
 const {id,sender,method,reference}=data
 const hash=sha(ip)
 const row=await sql.begin(async tx=>{
 await tx`select pg_advisory_xact_lock(hashtext(${hash}))`
 const [prior]=await tx`select id from devfolio_billing.orders where id=${id} and customer=${customer}`
 if(prior)return null
 const [rate]=await tx`select count(*)::int as n from devfolio_billing.orders where ip_hash=${hash} and submitted>now()-interval '1 hour'`
 if(rate.n>=8)throw Error('Rate')
 const [r]=await tx`insert into devfolio_billing.orders(id,sender,method,reference,customer,ip_hash,amount) values(${id},${sender},${method},${reference},${customer},${hash},${amount}) returning *`
 return r
 })
 if(row)await notify(sql,row).catch(()=>{})
}
export async function decide(sql,id,credit,reject){
 return sql.begin(async tx=>{
 const [row]=await tx`select * from devfolio_billing.orders where id=${id} for update`
 if(!row||row.status!=='pending')return
 if(reject)return tx`update devfolio_billing.orders set status='rejected' where id=${id}`
 await tx`update devfolio_billing.orders set status='approved',credit=${credit},issued=now(),
 expiry=greatest(now(),(select max(expiry) from devfolio_billing.orders where customer=${row.customer}))+interval '1 month'
 where id=${id}`
 })
}
