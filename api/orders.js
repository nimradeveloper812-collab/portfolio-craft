import {managePush,paymentPush} from '../lib/push.js'
import {setupIssue,database,checkStorage,storageIssue,owner,customerId,submit,decide,notify,cancelMembership,matchesBrowser} from '../lib/billing.js'
import {amount} from '../public/price.js'
import {billingBrowser} from '../lib/browser.js'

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
 const {action,id,reference,method,sender,credit}=data
 const secret=req.headers.authorization?.replace(/^Bearer /,'')||''
 const issue=setupIssue()
 if(action==='ready'&&(!issue||issue==='owner_setup')){
 try{await checkStorage()}catch(e){return reply(503,{error:'storage_unavailable',storage:await storageIssue(e)})}
 if(!issue){billingBrowser(req,res,true);return reply(200,{amount})}
 return reply(503,{error:'setup_required',storage:'connected'})
 }
 if(issue)return reply(503,{error:'setup_required',setting:action==='list'?issue:undefined})
 const push=['push-info','push-enable','push-off'].includes(action)
 const admin=push||['list','approve','reject','retry','push-retry'].includes(action)
 if(admin&&!owner(secret))return reply(403,{})
 const sql=await database()
 if(push)return reply(200,await managePush(sql,data))
 if(admin){
 if(action!=='list'){
 if(!/^[0-9A-F]{12}$/.test(id))return reply(400,{})
 if(action==='push-retry'){
 await paymentPush(sql,{id},true)
 }else if(action==='retry'){
 const [row]=await sql`select * from billing_orders where id=${id} and status='pending'`
 if(row)await notify(sql,row)
 }else{
 if(action==='approve'&&(data.confirmed!==true||typeof credit!=='string'||!/^[-A-Z0-9]{5,48}$/.test(credit)))return reply(400,{})
 const paidOn=data.paidOn
 if(action==='approve'){
 if(typeof paidOn!=='string')return reply(400,{})
 const day=Date.parse(paidOn+'T00:00:00Z')
 if(!/^\d{4}-\d{2}-\d{2}$/.test(paidOn)||!Number.isFinite(day)||new Date(day).toISOString().slice(0,10)!==paidOn||day>Date.now()+18000000)return reply(400,{})
 }
 await decide(id,credit,action==='reject',paidOn)
 }
 }
 const now=Date.now()
 const orders=await sql`select id,submitted,sender,method,reference,amount,credit,status,email,whatsapp,issued,expiry,paid_on,cancelled,
 case when push_state='sending' and push_time<${now-60000} then 'unknown' else push_state end as push_state,push_time,
 case when status!='approved' then null
 when exists(select 1 from billing_orders newer where newer.customer=o.customer and newer.expiry>o.expiry and newer.status='approved') then 'renewed'
 when expiry<=${now} then 'expired'
 when expiry<=${now+3*86400000} then 'expiring'
 else 'active' end as plan
 from billing_orders o left join billing_terms t on t.order_id=o.id left join billing_push_log pl on pl.request_id=o.id
 order by (id=${id||''}) desc,(status='pending') desc, max(submitted,coalesce(cancelled,0)) desc limit 200`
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
 if(action==='check-browser')return reply(browser?200:403,{available:!!browser})
 if(typeof id!=='string'||!/^[0-9A-F]{12}$/.test(id))return reply(400,{})
 if(action==='cancel'){
 const term=await cancelMembership(id,customer)
 return term?reply(200,term):reply(404,{})
 }
 if(action==='submit'){
 if(data.amount!==amount||typeof sender!=='string'||!/^[-\p{L}\p{M} .’']{2,65}$/u.test(sender)||!['JazzCash','Easypaisa','SadaPay','NayaPay','Raast','Other bank'].includes(method)||typeof reference!=='string'||!/^[A-Z0-9][A-Z0-9-]{4,47}$/.test(reference))return reply(400,{})
 if(!browser)return reply(403,{error:'browser_required'})
 await submit(sql,data,customer,req.headers['x-real-ip']||req.socket.remoteAddress,amount,browser)
 }else if(action!=='status')return reply(400,{})
 const [row]=await sql`select status,expiry from billing_orders where id=${id} and customer=${customer}`
 return reply(row?200:404,row||{})
 }catch(error){return reply(error.code?.startsWith('SQLITE_CONSTRAINT')||error.message.includes('UNIQUE constraint failed')?409:error.message==='Rate'?429:503,{})}
}
