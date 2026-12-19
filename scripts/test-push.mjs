import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {mkdtempSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import * as webpush from 'web-push'
import https from 'node:https'
import {EventEmitter} from 'node:events'
const admin=randomBytes(24).toString('hex')
Object.assign(process.env,{BILLING_ADMIN_PASSWORD:admin,TURSO_DATABASE_URL:'',VERCEL:'',RESEND_API_KEY:'',WA_TOKEN:'',BILLING_SQLITE_FILE:join(mkdtempSync(join(tmpdir(),'push-test-')),'test.db')})
const {default:orders}=await import('../api/orders.js')
const {database,submit}=await import('../lib/billing.js')
const call=async(body,secret=admin)=>{
 const res={setHeader(){},end(data){this.data=JSON.parse(data)}}
 await orders({method:'POST',headers:{authorization:'Bearer '+secret,'content-type':'application/json'},body},res)
 return [res.statusCode,res.data]
}
for(const action of ['push-info','push-enable','push-off'])assert.equal((await call({action},'wrong'))[0],403)
const [code,info]=await call({action:'push-info'})
assert.equal(code,200)
assert.deepEqual(Object.keys(info).sort(),['enabled','here','publicKey'])
const messages=[]
https.request=(options,respond)=>{
 const request=new EventEmitter()
 request.write=body=>messages.push(body)
 request.end=()=>{
 const response=new EventEmitter()
 response.statusCode=201
 respond(response)
 response.emit('end')
 }
 return request
}
const subscription={endpoint:'https://fcm.googleapis.com/fcm/send/test123456789',keys:{p256dh:webpush.generateVAPIDKeys().publicKey,auth:randomBytes(16).toString('base64url')}}
assert.equal((await call({action:'push-enable',subscription:{...subscription,endpoint:'https://example.com'}}))[1].error,'invalid')
assert.equal((await call({action:'push-enable',subscription}))[1].here,true)
assert.equal((await call({action:'push-info',endpoint:subscription.endpoint}))[1].here,true)
const sql=await database()
const data={id:'ABCDEF123456',reference:'DEMO1234',sender:'Test Name',method:'Raast'}
for(let n=0;n<2;n++)await submit(sql,data,'test','localhost',553,'browser')
assert.equal(messages.length,2)
assert.ok(messages.every(body=>body.length&&!body.includes(data.sender)))
assert.equal((await sql`select status from billing_orders`)[0].status,'pending')
const retry={action:'push-retry',id:data.id}
assert.equal((await call(retry,'wrong'))[0],403)
assert.equal((await call(retry))[1].orders[0].push_state,'sent')
assert.equal(messages.length,2)
assert.equal((await call({action:'push-off'}))[1].enabled,false)
assert.equal((await call({action:'push-info'}))[1].enabled,false)
console.log('Passed admin-only registration, encrypted request generation, one alert per pending payment and disconnect')

const second={...data,id:'123456ABCDEF',reference:'DEMO9999'}
await submit(sql,second,'second','localhost',553,'second')
assert.equal((await call({action:'list',id:second.id}))[1].orders[0].push_state,'offline')
await call({action:'push-enable',subscription})
const again={action:'push-retry',id:second.id}
await Promise.all([call(again),call(again)])
assert.equal(messages.length,4)
assert.equal((await call(again))[1].orders[0].push_state,'sent')
console.log('Passed offline alert tracking, recovery and concurrent retry checks')
