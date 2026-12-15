import {randomBytes,scrypt,timingSafeEqual,createHash} from 'node:crypto'
import {promisify} from 'node:util'
const random=()=>randomBytes(32).toString('hex')
const digest=t=>createHash('sha256').update(t).digest('hex')
const attempts=new Map()
export async function handleApi(req,res,path,query){
 const send=(value,status=200,type='application/json')=>{
 res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"})
 res.end(type==='application/json'?JSON.stringify(value):value)}
 const error=(msg,status=400)=>send({error:msg},status)
 try{
 if(path.startsWith('/api/site/')){
 const row=await query('SELECT live FROM users WHERE slug=?',path.slice(10))
 return row?send(JSON.parse(row.live)):error('Site not found',404)}
 if(req.method!=='POST'||req.headers['content-type']!=='application/json')return error('Invalid request')
 let data=req.body
 if(data===undefined){
 let chunks=[],size=0
 for await(const chunk of req){size+=chunk.length;if(size>12000000)return error('Site exceeds 12 MB. Remove some images.',413);chunks.push(chunk)}
 data=JSON.parse(Buffer.concat(chunks))
 }else if(typeof data==='string'||Buffer.isBuffer(data))data=JSON.parse(data)
 const key=digest(req.headers.cookie?.match(/(?:^|; )folio=([a-f0-9]+)/)?.[1]||'')
 const session=async id=>{
 const token=random()
 await query('DELETE FROM sessions WHERE token=? OR expires<?',key,Date.now())
 if(id)await query('INSERT INTO sessions VALUES(?,?,?)',digest(token),id,Date.now()+2592000000)
 res.setHeader('Set-Cookie','folio='+token+'; HttpOnly; SameSite=Lax; Path=/; Max-Age='+(id?2592000:0)+(process.env.SECURE_COOKIE||process.env.VERCEL?'; Secure':''))}
 let user=await query('SELECT id,email,slug FROM users JOIN sessions ON uid=id WHERE token=? AND expires>?',key,Date.now())
 if(path==='/api/load'){
 if(!user){await session((await query('INSERT INTO users DEFAULT VALUES')).lastInsertRowid);return send({})}
 return send({...user,draft:JSON.parse((await query('SELECT draft FROM users WHERE id=?',user.id)).draft)})}
 if(!user)return error('Session expired. Refresh to sign in.',401)
 const id=user.id
 switch(path){
 case '/api/save':
 await query('UPDATE users SET draft=? WHERE id=?',JSON.stringify(data),id);break
 case '/api/publish':
 if(!/^[a-z0-9][a-z0-9-]{1,47}$/.test(data.slug)||!data.draft?.name?.trim())return error('Add a name and a valid web address.')
 await query('UPDATE users SET slug=?,live=? WHERE id=?',data.slug,JSON.stringify(data.draft),id);break
 case '/api/unpublish':await query('UPDATE users SET slug=NULL,live=NULL WHERE id=?',id);break
 case '/api/logout':await session(null);break
 case '/api/login':
 case '/api/register':{
 const email=data.email.trim().toLowerCase()
 if(!/^\S+@\S+\.\S+$/.test(email)||data.password.length<8)return error('Enter an email and at least 8 password characters.')
 const ip=req.socket.remoteAddress
 const recent=(attempts.get(ip)||[]).filter(t=>Date.now()-t<60000)
 if(recent.length>=10)return error('Try again in one minute.',429)
 attempts.set(ip,[...recent,Date.now()])
 const account=await query('SELECT id,salt,password FROM users WHERE email=?',email)
 const salt=account?.salt||random()
 const hash=await promisify(scrypt)(data.password,salt,64)
 if(path==='/api/register'){
 if(account||user.email)return error('Account already exists.')
 await query('UPDATE users SET email=?,salt=?,password=? WHERE id=? AND email IS NULL',email,salt,hash,id);await session(id)
 }else{
 if(!account||!timingSafeEqual(account.password,hash))return error('Incorrect email or password.')
 await session(account.id)}
 break}
 default:return error('Not found',404)}
 send({ok:true})
 }catch(e){if(e.code==='ENOENT')return error('Not found',404)
 error(e.message.includes('UNIQUE')?'That address is taken. Choose another.':'Could not complete the request.')}
}
