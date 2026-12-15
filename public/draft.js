// Store full drafts, including photos and PDF attachments, without a server.
export function browserDraft(value,key='current'){
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('devfolio-drafts',1)
  open.onupgradeneeded=()=>open.result.createObjectStore('portfolio')
  open.onerror=()=>reject(Error('Browser storage unavailable. Download a copy before leaving.'))
  open.onblocked=()=>reject(Error('Browser storage is busy. Download a copy before leaving.'))
  open.onsuccess=()=>{
   const db=open.result
   const tx=db.transaction('portfolio',value===undefined?'readonly':'readwrite')
   const store=tx.objectStore('portfolio')
   const request=value===undefined?store.get(key):value===null?store.delete(key):store.put(value,key)
   tx.oncomplete=()=>{db.close();resolve(request.result)}
   tx.onabort=tx.onerror=()=>{db.close();reject(Error('Could not save locally. Download a copy before leaving.'))}
  }
 })
}
