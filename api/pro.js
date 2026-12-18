import {verify} from 'node:crypto'
import key from '../lib/public-key.js'
import {readFileSync} from 'node:fs'

export function authorize(token,device,now=Date.now()){
 if(!/^[A-F0-9]{12}$/.test(device)||!/^DF1\.\d{13}\.[\w-]{86}$/.test(token))return 0
 const [,end,sig]=token.split('.')
 if(+end<=now)return 0
 return verify(null,Buffer.from('DF1.'+device+'.'+end),key,Buffer.from(sig,'base64url'))?+end:0
}
const bundle=readFileSync(new URL('../lib/premium.js',import.meta.url),'utf8').replace('../public/extras.js','/extras.js')
export default function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 const post=req.method==='POST'
 const raw=post?req.headers.authorization?.replace(/^Bearer /,''):req.headers.cookie?.match(/(?:^|; *)dfpro=([^;]+)/)?.[1]
 const [device,token]=(raw||'').split(':')
 const expiry=authorize(token,device)
 res.setHeader('Content-Type','application/json')
 if(!expiry){res.statusCode=403;return res.end('{"error":"Invalid or expired key for this browser."}')}
 if(post){
 res.setHeader('Set-Cookie',`dfpro=${device}:${token}; Path=/api/pro; HttpOnly; SameSite=Strict; Max-Age=120${process.env.VERCEL?'; Secure':''}`)
 return res.end(JSON.stringify({expiry}))
 }
 if(req.method!=='GET'){res.statusCode=405;return res.end()}
 res.setHeader('Content-Type','text/javascript; charset=utf-8')
 res.end(bundle)
}
