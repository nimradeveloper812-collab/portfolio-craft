import {setupIssue,database,checkStorage,storageIssue,owner,customerId,submit,decide,notify} from '../lib/billing.js'
import {amount} from '../public/price.js'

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
 if(!issue)return reply(200,{amount})
 return reply(503,{error:'setup_required',storage:'connected'})
 }
 if(issue)return reply(503,{error:'setup_required',setting:action==='list'?issue:undefined})
 const admin=['list','approve','reject','retry'].includes(action)
 if(admin&&!owner(secret))return reply(403,{})
 const sql=await database()
 if(admin){
 if(action!=='list'){
 if(!/^[0-9A-F]{12}$/.test(id))return reply(400,{})
 if(action==='retry'){
 const [row]=await sql`select * from billing_orders where id=${id} and status='pending'`
 if(row)await notify(sql,row)
 }else{
 if(action==='approve'&&(!data.confirmed||!/^[-A-Z0-9]{5,48}$/.test(credit)))return reply(400,{})
 await decide(id,credit,action==='reject')
 }
 }
 const orders=await sql`select id,submitted,sender,method,reference,amount,credit,status,email,whatsapp,expiry from billing_orders order by (id=${id||''}) desc,(status='pending') desc,submitted desc limit 200`
 const env=process.env
 return reply(200,{orders,alerts:{
 email:Boolean(env.RESEND_API_KEY&&env.BILLING_FROM),
 whatsapp:Boolean(env.WA_TOKEN&&env.WA_PHONE_ID&&env.WA_VERSION&&env.WA_TEMPLATE)
 }})
 }
 const customer=customerId(secret)
 if(!customer||!/^[0-9A-F]{12}$/.test(id))return reply(400,{})
 if(action==='submit'){
 if(data.amount!==amount||typeof sender!=='string'||!/^[-\p{L}\p{M} .’']{2,65}$/u.test(sender)||!['JazzCash','Easypaisa','SadaPay','NayaPay','Raast','Other bank'].includes(method)||typeof reference!=='string'||!/^[A-Z0-9][A-Z0-9-]{4,47}$/.test(reference))return reply(400,{})
 await submit(sql,data,customer,req.headers['x-real-ip']||req.socket.remoteAddress,amount)
 }else if(action!=='status')return reply(400,{})
 const [row]=await sql`select status,expiry from billing_orders where id=${id} and customer=${customer}`
 return reply(row?200:404,row||{})
 }catch(error){return reply(error.code?.startsWith('SQLITE_CONSTRAINT')||error.message.includes('UNIQUE constraint failed')?409:error.message==='Rate'?429:503,{})}
}
