const schema=`CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE,salt TEXT,password BLOB,draft TEXT,slug TEXT UNIQUE,live TEXT);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,uid INTEGER,expires INTEGER)`

export async function localDatabase(){
 const {DatabaseSync}=await import('node:sqlite')
 const db=new DatabaseSync(process.env.DB_PATH||'folio.db')
 db.exec(schema)
 return (sql,...args)=>db.prepare(sql)[sql.startsWith('SELECT')?'get':'run'](...args)
}

// The hosted adapter uses the same parameterized SQL and password hashes as local SQLite.
function parameter(value){
 if(typeof value==='number')return {type:'integer',value:String(value)}
 if(Buffer.isBuffer(value))return {type:'blob',base64:value.toString('base64')}
 return {type:'text',value}
}
function decode(cell){
 if(cell.type==='blob')return Buffer.from(cell.base64,'base64')
 if(cell.type==='integer')return Number(cell.value)
 return cell.value??null
}
export async function remoteDatabase(url,token){
 const endpoint=new URL('/v2/pipeline',url.replace(/^libsql:/,'https:'))
 if(endpoint.protocol!=='https:')throw Error('Expected HTTPS database URL')
 async function query(sql,...args){
  const response=await fetch(endpoint,{
   method:'POST',
   headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
   body:JSON.stringify({requests:[{type:'execute',stmt:{sql,args:args.map(parameter)}},{type:'close'}]}),
   signal:AbortSignal.timeout(10000)
  })
  if(!response.ok)throw Error('Database unavailable')
  const [message]=(await response.json()).results
  if(message.type==='error')throw Error(message.error.message)
  const result=message.response.result
  if(sql.startsWith('SELECT')){
   const [row]=result.rows
   return row&&Object.fromEntries(result.cols.map(({name},i)=>[name,decode(row[i])]))
  }
  return {lastInsertRowid:Number(result.last_insert_rowid),changes:result.affected_row_count}
 }
 for(const sql of schema.split(';'))await query(sql.trim())
 return query
}
