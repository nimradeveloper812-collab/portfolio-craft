import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {localDatabase} from './database.mjs'
import {handleApi} from './handler.mjs'
const query=await localDatabase()
http.createServer(async(req,res)=>{
 const send=(value,status=200,type='application/json')=>{
 res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"})
 res.end(type==='application/json'?JSON.stringify(value):value)}
 const error=(msg,status=400)=>send({error:msg},status)
 try{
 const path=new URL(req.url,'http://localhost').pathname
 const site=/^\/p\/([a-z0-9-]+)$/.exec(path)
 if(site||path==='/'){
 if(site&&!query('SELECT id FROM users WHERE slug=?',site[1]))return error('Site not found',404)
 return send(await readFile('public/index.html'),200,'text/html; charset=utf-8')}
 if(!path.startsWith('/api/')){
 const type={jpg:'image/jpeg',js:'text/javascript',css:'text/css',woff2:'font/woff2'}[path.split('.').pop()]
 if(!type||!/^\/[\w.-]+$/.test(path))return error('Not found',404)
 return send(await readFile('public'+path),200,type)}
 return handleApi(req,res,path,query)
 }catch{error('Not found',404)}
}).listen(process.env.PORT||3000,process.env.HOST||'127.0.0.1',()=>console.log('Folio is running'))
