import http from 'node:http'
import {randomBytes} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {issue,receipts} from './issue.mjs'
const secret='/'+randomBytes(24).toString('hex')
const server=http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('Content-Security-Policy',"default-src 'none'; connect-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
 if(req.headers.host!==host||req.url!==secret){res.writeHead(404);return res.end()}
 if(req.method==='GET'){
 res.setHeader('Content-Type','text/html; charset=utf-8')
 return res.end(readFileSync('scripts/admin.html'))
 }
 if(req.method!=='POST'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json'){res.writeHead(403);return res.end()}
 try{
 let body=''
 for await(const chunk of req){body+=chunk;if(body.length>1500)throw Error('Invalid request')}
 const data=JSON.parse(body)
 if(data.action==='issue')issue(data)
 res.end(JSON.stringify(receipts().reverse()))
 }catch(e){res.writeHead(400);res.end(JSON.stringify({error:e.message}))}
})
let host
server.listen(0,'127.0.0.1',()=>{
 host='127.0.0.1:'+server.address().port
 const link='http://'+host+secret
 console.log('Private approval panel. Keep this window open. Press Ctrl+C to stop.\n'+link)
 if(process.argv.includes('--open')&&process.platform==='win32')import('node:child_process').then(({spawn})=>spawn('explorer.exe',[link],{windowsHide:true}))
})
