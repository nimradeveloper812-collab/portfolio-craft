import {createHash,randomBytes} from 'node:crypto'

// The payment reference and the browser's local storage are not credentials on their own.
export function billingBrowser(req,res,create=false){
 const name=process.env.VERCEL?'__Host-dfbrowser':'dfbrowser'
 let value=req.headers.cookie?.split(/;\s*/).find(part=>part.startsWith(name+'='))?.slice(name.length+1)
 if(!/^[a-f0-9]{64}$/.test(value||'')){
 if(!create)return null
 value=randomBytes(32).toString('hex')
 }
 if(create)res.setHeader('Set-Cookie',name+'='+value+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=34560000'+(process.env.VERCEL?'; Secure':''))
 return createHash('sha256').update(value).digest('hex')
}
