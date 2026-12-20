import orders from './api/orders.js'
import pro from './api/pro.js'
import region from './api/ad-region.js'
import {readFileSync} from 'node:fs'
import http from 'node:http'
import {readFile} from 'node:fs/promises'

const types={txt:'text/plain',xml:'application/xml',html:'text/html; charset=utf-8',jpg:'image/jpeg',png:'image/png',ico:'image/x-icon',svg:'image/svg+xml',js:'text/javascript',css:'text/css',woff2:'font/woff2'}
const headers={
 'Cache-Control':'no-store',
 'X-Content-Type-Options':'nosniff',
 'Content-Security-Policy':"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"
}
const guidePolicy=JSON.parse(readFileSync('vercel.json','utf8')).headers.find(rule=>rule.source.includes(':guide')).headers[0].value

http.createServer(async(req,res)=>{
 const send=(body,status=200,type='text/plain; charset=utf-8')=>{
  const guide=['/student-portfolio-guide.html','/free-portfolio-templates.html','/portfolio-about-me-examples.html','/publish-html-portfolio.html'].includes(req.url.split('?')[0])
  res.writeHead(status,{...headers,...(guide?{'Content-Security-Policy':guidePolicy}:{}),'Content-Type':type})
  res.end(body)
 }
 try{
  const path=new URL(req.url,'http://localhost').pathname
  if(path==='/api/ad-region')return region(req,res)
  if(path==='/api/orders')return orders(req,res)
  if(path==='/api/pro')return pro(req,res)
  if(path==='/'||path==='/index.html'){
   return send(await readFile('public/index.html'),200,'text/html; charset=utf-8')
  }
  const ext=path.split('.').pop()
  const type=types[ext]
  if(!type||!/^\/[\w.-]+$/.test(path))return send('Not found',404)
  return send(await readFile('public'+path),200,type)
 }catch{
  return send('Not found',404)
 }
}).listen(process.env.PORT||3000,process.env.HOST||'127.0.0.1',()=>console.log('Folio is running'))
