const words={
 'Looking for':['Gesucht','أبحث عن','مطلوبہ کام'],
 'Work preference':['Arbeitsmodell','نمط العمل','کام کی ترجیح'],
 'Available from':['Verfügbar ab','متاح من','دستیاب از'],
 'Challenge':['Aufgabe','التحدي','مسئلہ'],
 'My role':['Meine Rolle','دوري','میرا کردار'],
 'Live demo':['Live-Demo','عرض مباشر','لائیو ڈیمو'],
 'Source code':['Quellcode','الشيفرة المصدرية','سورس کوڈ'],
 'Website':['Webseite','الموقع','ویب سائٹ'],
 'Compose in Gmail':['In Gmail schreiben','كتابة رسالة في Gmail','Gmail میں ای میل لکھیں'],
 'Email app':['E-Mail-App','تطبيق البريد','ای میل ایپ'],
 'Result':['Ergebnis','النتيجة','نتیجہ'],
 'About':['Über mich','نبذة','تعارف'],
 'Skills':['Kenntnisse','المهارات','مہارتیں'],
 'Projects':['Projekte','المشاريع','پروجیکٹس'],
 'Education':['Ausbildung','التعليم','تعلیم'],
 'Contact':['Kontakt','تواصل','رابطہ'],
 'Hi, I’m':['Hallo, ich bin','مرحباً، أنا','سلام، میں ہوں'],
 'View projects':['Projekte ansehen','عرض المشاريع','پروجیکٹس دیکھیں'],
 'Get in touch':['Kontakt aufnehmen','تواصل معي','رابطہ کریں'],
 'Book a call':['Termin buchen','حجز موعد','ملاقات بک کریں'],
 'Available for work':['Verfügbar','متاح للعمل','کام کے لیے دستیاب'],
 'Download CV':['Lebenslauf laden','تحميل السيرة الذاتية','سی وی ڈاؤن لوڈ کریں'],
 'View CV':['Lebenslauf ansehen','عرض السيرة الذاتية','سی وی دیکھیں'],
 'Skills & expertise':['Fachkenntnisse','المهارات والخبرات','مہارت اور تجربہ'],
 'Featured projects':['Ausgewählte Projekte','مشاريع مختارة','منتخب پروجیکٹس'],
 'Experience':['Berufserfahrung','الخبرة','تجربہ'],
 'Additional education':['Weiterbildung','تعليم إضافي','مزید تعلیم'],
 'Services':['Leistungen','الخدمات','خدمات'],
 'Certifications':['Zertifikate','الشهادات','سرٹیفکیٹس'],
 'Achievements & awards':['Auszeichnungen','الإنجازات والجوائز','کامیابیاں اور اعزازات'],
 'Publications':['Publikationen','المنشورات','اشاعتیں'],
 'Testimonials':['Referenzen','التوصيات','تاثرات'],
 'Languages':['Sprachen','اللغات','زبانیں'],
 'Gallery':['Galerie','معرض الصور','گیلری'],
 'Blog':['Blog','المدونة','بلاگ'],
 'Roles':['Positionen','المناصب','عہدے'],
 'Selected work':['Auswahl','أعمال مختارة','منتخب کام'],
 'Portfolio':['Portfolio','معرض الأعمال','پورٹ فولیو']
}
export const language=p=>['de','ar','ur'].includes(p.language)?p.language:'en'
export const direction=p=>['ar','ur'].includes(language(p))?'rtl':'ltr'
export const translate=(p,label)=>words[label]?.[['de','ar','ur'].indexOf(language(p))]||label
export function publicUrl(value,allowParams=false){
 if(!value?.trim())return ''
 try{
 const u=new URL(value.includes('://')?value:'https://'+value)
 if(u.protocol==='https:'&&!u.username&&!u.password&&u.hostname.includes('.')&&(allowParams||(!u.search&&!u.hash)))return u.href
 }catch{}
 return ''
}
export const counter=value=>/^[a-z0-9][a-z0-9-]{0,61}$/i.test(value||'')?value:''
