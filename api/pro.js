import {membership} from '../lib/billing.js'
import {verify} from 'node:crypto'
import key from '../lib/public-key.js'
import {readFileSync} from 'node:fs'

export function authorize(token,device,now=Date.now()){
 if(!/^[A-F0-9]{12}$/.test(device)||typeof token!=='string')return 0
 const old=/^DF1\.\d{13}\.[\w-]{86}$/.test(token)
 if(!old&&!/^DF[23]\.\d{13}\.\d{13}\.[A-F0-9]{12}\.[A-Z0-9-]{4}\.[\w-]{86}$/.test(token))return 0
 const [version,end,...fields]=token.split('.')
 const signature=fields.pop()
 if(+end<=now||(!old&&+fields[0]>now))return 0
 const body=[version,device,end,...fields].join('.')
 return verify(null,Buffer.from(body),key,Buffer.from(signature,'base64url'))?+end:0
}
const bundle=readFileSync(new URL('../lib/premium.js',import.meta.url),'utf8').replace('../public/extras.js','/extras.js')
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 const post=req.method==='POST'
 const raw=post?req.headers.authorization?.replace(/^Bearer /,''):req.headers.cookie?.match(/(?:^|; *)dfpro=([^;]+)/)?.[1]
 const [device,token]=(raw||'').split(':')
 const paid=await membership(token).catch(()=>null)
 const expiry=paid?.expiry||authorize(token,device)
 res.setHeader('Content-Type','application/json')
 if(!expiry){res.statusCode=403;return res.end('{"error":"Invalid or expired key for this browser."}')}
 if(post){
 res.setHeader('Set-Cookie',`dfpro=${device}:${token}; Path=/api/pro; HttpOnly; SameSite=Strict; Max-Age=120${process.env.VERCEL?'; Secure':''}`)
 const [version,,issued,order,ending]=token.split('.')
 const receipt=paid||(version!=='DF1'?{order,issued:Number(issued),ending,amount:version==='DF3'?500:499,expiry}:null)
 return res.end(JSON.stringify({expiry,receipt}))
 }
 if(req.method!=='GET'){res.statusCode=405;return res.end()}
 res.setHeader('Content-Type','text/javascript; charset=utf-8')
 res.end(bundle)
}
