self.addEventListener('push',event=>{
 const data=event.data?.json()
 const id=/^[0-9A-F]{12}$/.test(data?.id)?data.id:''
 event.waitUntil(self.registration.showNotification(data?.test?'Devfolio · Test alert':'Devfolio · New payment request',{
 body:data?.test?'Mobile alerts are connected. No payment was made.':'Open payment review to verify the bank transfer.',
 icon:'/favicon.svg',tag:'review-'+(id||'test'),data:{id}
 }))
})
self.addEventListener('notificationclick',event=>{
 event.notification.close()
 const id=event.notification.data?.id
 const url=new URL('/#review='+(/^[0-9A-F]{12}$/.test(id)?id:''),self.location.origin)
 event.waitUntil(self.clients.openWindow(url.href))
})
