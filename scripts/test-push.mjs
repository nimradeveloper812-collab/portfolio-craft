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
for(const action of ['push-info','push-enable','push-off','push-test'])assert.equal((await call({action},'wrong'))[0],403)
const [code,info]=await call({action:'push-info'})
assert.equal(code,200)
assert.deepEqual(Object.keys(info).sort(),['devices','enabled','here','publicKey'])
let statusForPhone=201
const messages=[]
https.request=(options,respond)=>{
 const request=new EventEmitter()
 request.write=body=>messages.push({body,path:options.path})
 request.end=()=>{
 const response=new EventEmitter()
 response.statusCode=options.path.endsWith('test123456789')?statusForPhone:201
 respond(response)
 response.emit('end')
 }
 return request
}
const subscription={endpoint:'https://fcm.googleapis.com/fcm/send/test123456789',keys:{p256dh:webpush.generateVAPIDKeys().publicKey,auth:randomBytes(16).toString('base64url')}}
assert.equal((await call({action:'push-enable',subscription:{...subscription,endpoint:'https://example.com'}}))[1].error,'invalid')
const sql=await database()
const desktop={...subscription,endpoint:'https://fcm.googleapis.com/fcm/send/desktop123456789'}
// Simulate the existing one-phone database, without a device type.
await sql`insert into billing_push(id,endpoint,subscription) values(1,${subscription.endpoint},${JSON.stringify(subscription)})`
assert.equal((await call({action:'push-info',endpoint:subscription.endpoint}))[1].here,true)
const enable=async(subscription,type)=>(await call({action:'push-enable',subscription,type}))[1]
const both=await enable(desktop,'desktop')
assert.equal(both.here,true)
assert.deepEqual(both.devices.map(d=>d.type),['browser','desktop'])
assert.equal(JSON.stringify(both).includes(subscription.endpoint),false)
assert.equal(JSON.stringify(both).includes(subscription.keys.auth),false)
assert.equal((await enable(subscription,'mobile')).devices.length,2)
assert.equal((await enable(desktop,'desktop')).devices.length,2)
assert.equal((await call({action:'push-off'}))[1].error,'device')
const test=async()=>(await call({action:'push-test'}))[1]
assert.deepEqual((await test()).results.map(r=>r.state),['sent','sent'])
assert.equal(messages.length,5)
messages.length=0
const data={id:'ABCDEF123456',sender:'Test Name',method:'Raast'}
const lookup=async id=>(await call({action:'list',id}))[1].orders.find(r=>r.id===id)
statusForPhone=503
for(let n=0;n<2;n++)await submit(sql,data,'test','localhost',553,'browser')
assert.equal(messages.length,2)
assert.ok(messages.every(m=>m.body.length&&!m.body.includes(data.sender)))
const first=await lookup(data.id)
assert.equal(first.status,'pending')
assert.equal(first.push_state,'partial')
assert.deepEqual(JSON.parse(first.push_results).map(r=>r.state),['failed','sent'])
const retry={action:'push-retry',id:data.id}
assert.equal((await call(retry,'wrong'))[0],403)
statusForPhone=201
await Promise.all([call(retry),call(retry)])
assert.equal((await call(retry))[1].orders[0].push_state,'sent')
assert.equal(messages.length,3)
assert.ok(messages.at(-1).path.endsWith('test123456789'))
assert.equal((await lookup(data.id)).status,'pending')
console.log('Passed owner-only access, migration, two devices, duplicate submissions and retry of failed device only')
statusForPhone=410
const expired=await test()
assert.deepEqual(expired.results.map(r=>r.state),['expired','sent'])
assert.deepEqual(expired.devices.map(d=>d.type),['desktop'])
statusForPhone=201
const off=async deviceId=>(await call({action:'push-off',deviceId}))[1]
const mobile=await enable(subscription,'mobile')
assert.deepEqual((await off(mobile.devices.find(d=>d.here).id)).devices.map(d=>d.type),['desktop'])
assert.equal((await off(both.devices.find(d=>d.here).id)).enabled,false)
assert.equal((await call({action:'push-info'}))[1].enabled,false)
console.log('Passed automatic expired subscription cleanup and independent disconnect')
messages.length=0
const second={...data,id:'123456ABCDEF'}
await submit(sql,second,'second','localhost',553,'second')
assert.equal((await lookup(second.id)).push_state,'offline')
await enable(subscription,'mobile')
const again={action:'push-retry',id:second.id}
await Promise.all([call(again),call(again)])
assert.equal(messages.length,2)
assert.equal((await lookup(second.id)).push_state,'sent')
console.log('Passed offline alert tracking, recovery and concurrent retry checks')
