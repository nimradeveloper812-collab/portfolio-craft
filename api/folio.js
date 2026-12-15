import {remoteDatabase} from '../database.mjs'
import {handleApi} from '../handler.mjs'

let connection
export default async function handler(req,res){
 const request=new URL(req.url,'https://localhost')
 const op=request.searchParams.get('op')||request.pathname.slice(5)
 const {TURSO_DATABASE_URL:url,TURSO_AUTH_TOKEN:token}=process.env
 res.setHeader('Cache-Control','private, no-store')
 if(!url||!token){
  if(op==='load')return res.json({browserOnly:true})
  return res.status(503).json({error:'Online storage is not configured.'})
 }
 try{
  connection??=remoteDatabase(url,token)
  const query=await connection
  return handleApi(req,res,'/api/'+op,query)
 }catch{
  connection=undefined
  return res.status(503).json({error:'Could not connect to online storage.'})
 }
}
