// Store full drafts, including photos and PDF attachments, without a server.
export function browserDraft(value){
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('devfolio-drafts',1)
  open.onupgradeneeded=()=>open.result.createObjectStore('portfolio')
  open.onerror=()=>reject(Error('Browser storage unavailable. Download a copy before leaving.'))
  open.onsuccess=()=>{
   const db=open.result
   const tx=db.transaction('portfolio',value===undefined?'readonly':'readwrite')
   const store=tx.objectStore('portfolio')
   const request=value===undefined?store.get('current'):store.put(value,'current')
   tx.oncomplete=()=>{db.close();resolve(request.result)}
   tx.onabort=()=>{db.close();reject(Error('Could not save locally. Download a copy before leaving.'))}
  }
 })
}
