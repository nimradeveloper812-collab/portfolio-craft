import {sign} from 'node:crypto'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {authorize} from '../api/pro.js'
const path='.owner/payments.jsonl'
export function receipts(){
 return existsSync(path)?readFileSync(path,'utf8').trim().split('\n').filter(Boolean).map(x=>JSON.parse(x)):[]
}
export function issue({device,method,reference,confirmed},now=Date.now(),save=true){
 device=device.trim().toUpperCase()
 reference=reference.trim().toUpperCase()
 if(!confirmed||method!=='Easypaisa'||!/^[A-F0-9]{12}$/.test(device)||!/^[-A-Z0-9]{5,48}$/.test(reference))throw Error('Check the browser code, payment reference and confirmation.')
 const rows=receipts()
 if(rows.some(r=>r.reference===reference&&r.method===method))throw Error('Reference already approved. Copy the existing key from history.')
 const date=new Date(rows.filter(r=>r.device===device).reduce((t,r)=>Math.max(t,r.expiry),now))
 const day=date.getUTCDate()
 date.setUTCMonth(date.getUTCMonth()+1,1)
 date.setUTCDate(Math.min(day,new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0)).getUTCDate()))
 const expiry=date.getTime()
 const sig=sign(null,Buffer.from('DF1.'+device+'.'+expiry),readFileSync('.owner/signing.pem')).toString('base64url')
 const token='DF1.'+expiry+'.'+sig
 if(!authorize(token,device,now))throw Error('Signing key does not match this deployment.')
 const row={device,method,reference,amount:499,issued:now,expiry,token}
 if(save)writeFileSync(path,JSON.stringify(row)+'\n',{flag:'a',mode:0o600})
 return row
}
