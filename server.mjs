import http from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes,scrypt,timingSafeEqual,createHash} from 'node:crypto'
import {promisify} from 'node:util'
import {readFile} from 'node:fs/promises'
const db=new DatabaseSync(process.env.DB_PATH||'folio.db')
db.exec(`CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE,salt TEXT,password BLOB,draft TEXT,slug TEXT UNIQUE,live TEXT);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,uid INTEGER,expires INTEGER)`)
const query=(s)=>db.prepare(s)
const random=()=>randomBytes(32).toString('hex')
const digest=t=>createHash('sha256').update(t).digest('hex')
const attempts=new Map()
http.createServer(async(req,res)=>{
 const send=(value,status=200,type='application/json')=>{
 res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"})
 res.end(type==='application/json'?JSON.stringify(value):value)}
 const error=(msg,status=400)=>send({error:msg},status)
 try{
 const path=new URL(req.url,'http://localhost').pathname
 const site=/^\/p\/([a-z0-9-]+)$/.exec(path)
 if(site||path==='/'){
 if(site&&!query('SELECT id FROM users WHERE slug=?').get(site[1]))return error('Site not found',404)
 return send(await readFile('public/index.html'),200,'text/html; charset=utf-8')}
 if(!path.startsWith('/api/')){
 const type={jpg:'image/jpeg',js:'text/javascript',css:'text/css',woff2:'font/woff2'}[path.split('.').pop()]
 if(!type||!/^\/[\w.-]+$/.test(path))return error('Not found',404)
 return send(await readFile('public'+path),200,type)}
 if(path.startsWith('/api/site/')){
 const row=query('SELECT live FROM users WHERE slug=?').get(path.slice(10))
 return row?send(JSON.parse(row.live)):error('Site not found',404)}
 if(req.method!=='POST'||req.headers['content-type']!=='application/json')return error('Invalid request')
 let chunks=[],size=0
 for await(const chunk of req){size+=chunk.length;if(size>12000000)return error('Site exceeds 12 MB. Remove some images.',413);chunks.push(chunk)}
 const data=JSON.parse(Buffer.concat(chunks))
 const key=digest(req.headers.cookie?.match(/(?:^|; )folio=([a-f0-9]+)/)?.[1]||'')
 const session=id=>{
 const token=random()
 query('DELETE FROM sessions WHERE token=? OR expires<?').run(key,Date.now())
 if(id)query('INSERT INTO sessions VALUES(?,?,?)').run(digest(token),id,Date.now()+2592000000)
 res.setHeader('Set-Cookie','folio='+token+'; HttpOnly; SameSite=Lax; Path=/; Max-Age='+(id?2592000:0)+(process.env.SECURE_COOKIE?'; Secure':''))}
 let user=query('SELECT id,email,slug FROM users JOIN sessions ON uid=id WHERE token=? AND expires>?').get(key,Date.now())
 if(path==='/api/load'){
 if(!user){session(query('INSERT INTO users DEFAULT VALUES').run().lastInsertRowid);return send({})}
 return send({...user,draft:JSON.parse(query('SELECT draft FROM users WHERE id=?').get(user.id).draft)})}
 if(!user)return error('Session expired. Refresh to sign in.',401)
 const id=user.id
 switch(path){
 case '/api/save':
 query('UPDATE users SET draft=? WHERE id=?').run(JSON.stringify(data),id);break
 case '/api/publish':
 if(!/^[a-z0-9][a-z0-9-]{1,47}$/.test(data.slug)||!data.draft?.name?.trim())return error('Add a name and a valid web address.')
 query('UPDATE users SET slug=?,live=? WHERE id=?').run(data.slug,JSON.stringify(data.draft),id);break
 case '/api/unpublish':query('UPDATE users SET slug=NULL,live=NULL WHERE id=?').run(id);break
 case '/api/logout':session(null);break
 case '/api/login':
 case '/api/register':{
 const email=data.email.trim().toLowerCase()
 if(!/^\S+@\S+\.\S+$/.test(email)||data.password.length<8)return error('Enter an email and at least 8 password characters.')
 const ip=req.socket.remoteAddress
 const recent=(attempts.get(ip)||[]).filter(t=>Date.now()-t<60000)
 if(recent.length>=10)return error('Try again in one minute.',429)
 attempts.set(ip,[...recent,Date.now()])
 const account=query('SELECT id,salt,password FROM users WHERE email=?').get(email)
 const salt=account?.salt||random()
 const hash=await promisify(scrypt)(data.password,salt,64)
 if(path==='/api/register'){
 if(account||user.email)return error('Account already exists.')
 query('UPDATE users SET email=?,salt=?,password=? WHERE id=? AND email IS NULL').run(email,salt,hash,id);session(id)
 }else{
 if(!account||!timingSafeEqual(account.password,hash))return error('Incorrect email or password.')
 session(account.id)}
 break}
 default:return error('Not found',404)}
 send({ok:true})
 }catch(e){if(e.code==='ENOENT')return error('Not found',404)
 error(e.message.includes('UNIQUE')?'That address is taken. Choose another.':'Could not complete the request.')}
}).listen(process.env.PORT||3000,process.env.HOST||'127.0.0.1',()=>console.log('Folio is running'))
