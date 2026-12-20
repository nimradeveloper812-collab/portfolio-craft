import {managePush,paymentPush} from '../lib/push.js'
import {setupIssue,database,checkStorage,storageIssue,owner,customerId,submit,decide,revokeOrder,reapproveOrder,notify,cancelMembership,matchesBrowser} from '../lib/billing.js'
import {amount} from '../public/price.js'
import {billingBrowser} from '../lib/browser.js'

function validDate(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false
 const ms=Date.parse(value+'T00:00:00Z')
 return Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===value&&ms<=Date.now()+18000000
}

export default async function orders(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('Content-Type','application/json')
 const reply=(status,data)=>{res.statusCode=status;res.end(JSON.stringify(data))}
 if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json'))return reply(405,{})
 try{
 let raw=req.body
 if(raw===undefined){raw='';for await(const chunk of req){raw+=chunk;if(raw.length>2000)return reply(413,{})}}
 const data=typeof raw==='string'?JSON.parse(raw):raw
 if(!data||JSON.stringify(data).length>2000)return reply(400,{})
 const {action,id,method='Not specified',sender,sentOn}=data
 const secret=req.headers.authorization?.replace(/^Bearer /,'')||''
 const issue=setupIssue()
 if(action==='ready'&&(!issue||issue==='owner_setup')){
 try{await checkStorage()}catch(e){return reply(503,{error:'storage_unavailable',storage:await storageIssue(e)})}
 if(!issue){billingBrowser(req,res,true);return reply(200,{amount})}
 return reply(503,{error:'setup_required',storage:'connected'})
 }
 if(issue)return reply(503,{error:'setup_required',setting:action==='list'?issue:undefined})
 const push=['push-info','push-enable','push-off','push-test'].includes(action)
 const admin=push||['list','approve','reject','revoke','reapprove','retry','push-retry'].includes(action)
 if(admin&&!owner(secret))return reply(403,{})
 const sql=await database()
 if(push)return reply(200,await managePush(sql,data))
 if(admin){
 if(action!=='list'){
 if(typeof id!=='string'||!/^[0-9A-F]{12}$/.test(id))return reply(400,{})
 if(action==='reapprove'){
 if(data.confirmed!==true||!Number.isSafeInteger(data.revokedAt))return reply(400,{})
 if(!await reapproveOrder(id,data.revokedAt))return reply(409,{error:'not_restorable'})
 }else if(action==='revoke'){
 if(data.confirmed!==true)return reply(400,{})
 if(!await revokeOrder(id,data.restoredAt))return reply(409,{error:'not_current'})
 }else if(action==='push-retry'){
 await paymentPush(sql,{id},true)
 }else if(action==='retry'){
 const [row]=await sql`select * from billing_orders where id=${id} and status='pending'`
 if(row)await notify(sql,row)
 }else{
 if(action==='approve'&&data.confirmed!==true)return reply(400,{})
 await decide(id,action==='reject')
 }
 }
 const now=Date.now()
 const limit=Number.isInteger(data.limit)?Math.min(5000,Math.max(200,data.limit)):200
 const orders=await sql`select id,submitted,sender,method,sent_on,case when reference like 'order:%' then null else reference end as reference,amount,credit,status,email,whatsapp,issued,expiry,paid_on,cancelled,rv.revoked_at,ra.restored_at,
 case when o.status='approved' then (
 select max(older.expiry) from billing_orders older where older.customer=o.customer
 and older.status='approved' and older.expiry<o.expiry and older.expiry>${now}
 ) end as previous_expiry,
 case when o.status='pending' then exists(
 select 1 from billing_orders other left join billing_sent dates on dates.request_id=other.id
 where other.id<>o.id and other.status<>'rejected' and lower(trim(other.sender))=lower(trim(o.sender))
 and other.amount=o.amount and dates.sent_on is bs.sent_on
 ) end as similar,
 case when push_state='sending' and push_time<${now-60000} then 'unknown' else push_state end as push_state,push_time,pr.results as push_results,
 case when status!='approved' then null
 when exists(select 1 from billing_orders newer where newer.customer=o.customer and newer.expiry>o.expiry and newer.status='approved') then 'renewed'
 when expiry<=${now} then 'expired'
 when expiry<=${now+3*86400000} then 'expiring'
 else 'active' end as plan
 from billing_orders o left join billing_sent bs on bs.request_id=o.id left join billing_terms t on t.order_id=o.id left join billing_revocations rv on rv.order_id=o.id
 left join billing_reapprovals ra on ra.order_id=o.id and ra.revoked_at=rv.revoked_at left join billing_push_log pl on pl.request_id=o.id
 left join billing_push_results pr on pr.request_id=o.id
 order by (id=${id||''}) desc,(status='pending') desc, max(submitted,coalesce(cancelled,0),coalesce(rv.revoked_at,0),coalesce(ra.restored_at,0)) desc, id desc limit ${limit}`
 const env=process.env
 return reply(200,{orders,alerts:{
 email:Boolean(env.RESEND_API_KEY&&env.BILLING_FROM),
 whatsapp:Boolean(env.WA_TOKEN&&env.WA_PHONE_ID&&env.WA_VERSION&&env.WA_TEMPLATE)
 }})
 }
 const customer=customerId(secret)
 if(!customer)return reply(400,{})
 const browser=billingBrowser(req,res)
 if(!await matchesBrowser(sql,customer,browser))return reply(403,{error:'browser_required'})
 if(action==='restoration'){
 if(!browser)return reply(403,{error:'browser_required'})
 const [row]=await sql`select o.status from billing_orders o join billing_revocations r on r.order_id=o.id
 where o.customer=${customer} and o.expiry>${Date.now()} and o.status in ('revoked','approved')
 order by (o.status='approved') desc, o.expiry desc limit 1`
 return reply(200,{status:row?.status||null})
 }
 if(action==='check-browser')return reply(browser?200:403,{available:!!browser})
 if(typeof id!=='string'||!/^[0-9A-F]{12}$/.test(id))return reply(400,{})
 if(action==='cancel'){
 const term=await cancelMembership(id,customer)
 return term?reply(200,term):reply(404,{})
 }
 if(action==='submit'){
 if(data.amount!==amount||typeof sender!=='string'||!/^[-\p{L}\p{M}\p{N} .’'&()]{2,100}$/u.test(sender.trim())||!/[\p{L}]/u.test(sender)||
 !['Not specified','JazzCash','Easypaisa','SadaPay','NayaPay','Raast','Other bank'].includes(method)||
 (sentOn!==undefined&&!validDate(sentOn)))return reply(400,{})
 data.sender=sender.trim()
 if(!browser)return reply(403,{error:'browser_required'})
 await submit(sql,data,customer,req.headers['x-real-ip']||req.socket.remoteAddress,amount,browser)
 }else if(action!=='status')return reply(400,{})
 const [row]=await sql`select status,expiry from billing_orders where id=${id} and customer=${customer}`
 return reply(row?200:404,row||{})
 }catch(error){return reply(error.code?.startsWith('SQLITE_CONSTRAINT')||error.message.includes('UNIQUE constraint failed')?409:error.message==='Rate'?429:503,{})}
}
