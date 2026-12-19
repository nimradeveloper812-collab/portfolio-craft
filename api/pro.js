import {membership} from '../lib/billing.js'
import {billingBrowser} from '../lib/browser.js'
import {readFileSync} from 'node:fs'

const bundle=readFileSync(new URL('../lib/premium.js',import.meta.url),'utf8').replace('../public/extras.js','/extras.js')
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Type','application/json')
 const post=req.method==='POST'
 if(!post&&req.method!=='GET'){res.statusCode=405;return res.end()}
 const raw=post?req.headers.authorization?.replace(/^Bearer /,''):req.headers.cookie?.match(/(?:^|; *)dfpro=([^;]+)/)?.[1]
 const match=/^([A-F0-9]{12}):(DF4\.[a-f0-9]{64})$/.exec(raw||'')
 const denied=()=>{res.statusCode=403;res.end('{"error":"Active approval required for this browser."}')}
 if(!match)return denied()
 const browser=billingBrowser(req,res,post)
 let receipt
 try{receipt=await membership(match[2],browser,post)}
 catch{res.statusCode=503;return res.end('{"error":"Unable to verify approval."}')}
 if(!receipt||receipt.expiry<=Date.now())return denied()
 if(post){
 const session='dfpro='+raw+'; Path=/api/pro; HttpOnly; SameSite=Strict; Max-Age=120'+(process.env.VERCEL?'; Secure':'')
 res.setHeader('Set-Cookie',[res.getHeader('Set-Cookie'),session])
 return res.end(JSON.stringify({expiry:receipt.expiry,receipt}))
 }
 res.setHeader('Content-Type','text/javascript; charset=utf-8')
 res.end(bundle)
}
