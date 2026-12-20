# Devfolio payments · Owner guide

**US$2 per month** website ka display price hai. Meezan mein **PKR 553** receive karne hain. Rate fixed hai. Bank automatic debit nahi karta. Har renewal alag transfer hai.

## 1. Sirf pehli dafa setup

1. [Turso dashboard](https://app.turso.tech/) par Free plan mein **portfolio-craft** naam ka alag SQLite database select karein. Customer orders ke liye isi database ko rakhein.
2. Database ka URL copy karein. Yeh libsql:// se shuru hota hai. Is database ke liye read/write token banayein aur password manager mein save karein. [Turso client guide](https://docs.turso.tech/sdk/ts/reference)
3. [Vercel dashboard](https://vercel.com/nimradeveloper812-collabs-projects/portfolio-craft/settings/environment-variables) mein **Settings → Environment Variables** kholein.
4. **Production** ke liye neeche teen variables save karein. Secrets ke liye Sensitive option enable karein. Token aur password chat ya GitHub mein kabhi paste na karein.

| Name | Value |
| --- | --- |
| TURSO_DATABASE_URL | Database ka libsql:// URL |
| TURSO_AUTH_TOKEN | Isi database ka read/write token |
| BILLING_ADMIN_PASSWORD | Password manager se alag random password banayein, kam az kam 20 characters. 32 letters aur digits recommended. |

5. **Deployments → latest production deployment → Redeploy** karein. Variables badalne ke baad bhi redeploy karein. [Vercel guide](https://vercel.com/docs/environment-variables/managing-environment-variables)
6. [Payment review](https://devfolio-craft.nimradev.site/#review=) kholein. Owner password enter karke **View payments** dabayein. Pehli connection par website billing_orders table banati hai. “No transfers yet” ya orders ki list aani chahiye.
7. [Pricing](https://portfolio-craft-alpha.vercel.app/#pricing) par **Get Pro** kholein. Recipient name, number, IBAN aur price apni Meezan app se match karein. Agar unavailable aaye to payment accept na karein. Production variables, Turso database URL aur token aur redeployment check karein.

## 2. Customer ka experience

1. **Get Pro** par order number aur unpaid summary milti hai. Customer apni bank app, JazzCash, Easypaisa, SadaPay ya NayaPay mein Meezan Bank ko PKR 553 transfer karta hai. Raast supported ho to IBAN use kar sakta hai. Name NIMRA match na ho to transfer rok de.
2. **I’ve made the transfer** ke baad jis account se paisay bheje hain us ka naam likh kar aur **Date sent** check karke **Submit for review** dabata hai. Bank ya wallet select karna optional hai. Customer ko transaction ID, screenshot ya key ki zaroorat nahi hai. Customer ko kabhi PIN ya OTP share nahi karna.
3. **Awaiting approval** ka matlab request save hui hai. Review 24 hours ke andar karna hai. Customer tab band kar sakta hai. Wapas isi device aur browser profile mein aaye aur **Get Pro → Check status** use kare. Incognito avoid kare aur site data clear na kare.
4. Approval ke baad visible page 30 seconds mein status dobara check karta hai. Receipt **Manage Pro → Download receipt** se milti hai. File khol kar Print → Save as PDF karein. Current membership ke dauran renewal karne se existing expiry ke baad ek month add hoga.

## 3. Aap roz kya karein

Pro access sirf admin dashboard mein approved, active payment record se milta hai. Purane membership links se activation band hai. Browser cookies ya site data clear karne se access ruk sakta hai. Customer ko dobara payment karne se pehle original browser aur order number check karne ko kahein. Nayi renewal ki approval tak pehle se paid period chalta rahega.

1. [Admin page](https://devfolio-craft.nimradev.site/#review=) bookmark karein ya **Open Devfolio Admin.cmd** kholein. Sirf aapka owner password accept hoga. Admin panel mein **Notifications** kholein. Android Chrome se **Enable mobile alerts** se background alerts on kar sakti hain. Desktop ke liye admin panel open rakhein aur **Enable desktop alerts** par browser permission dein. Tab title mein pending count aayega. Browser sleep, notifications block ya tab band ho to desktop alert miss ho sakta hai. Din mein regularly pending list khud check karein.
2. Har pending request ke liye Meezan app mein **received / credited** transaction check karein. Table mein **Account name**, PKR 553 aur **Date sent** ko bank se match karein. **Submitted** request ka waqt hai. Same naam ke do log ho sakte hain. Har request ke liye alag settled credit verify karein. Agar clear match na ho to pending rakhein. Sirf submitted ID ya notification se approve na karein.
3. **Review** kholein, Meezan statement se credit ki date check ya correct karein aur **Meezan credit reference** mein transaction number daalein. **Approve transfer** dabayein aur confirmation check karein. Database ek hi credit reference ko dobara accept nahi karta. Customer ko koi reply bhejne ki zaroorat nahi hai.
4. Agar request ghalat hai to **Reject** use karein. Customer ko support se rabta karne ka message milega. Refund requests order number ke saath individually review karein. Reject se paisay reverse nahi hote. Admin close kar dein jab computer kisi aur ko dena ho.
5. Order number se specific request dekhne ke liye admin URL mein equals ke baad 12 characters likhein, DF- ke baghair. Pehle 200 records dikhte hain. Purani payments ke liye **Load older payments** dabayein. Customer data aur backups ko private rakhein.

### Cancellation aur expiry

Customer payment wale browser mein **Manage Pro → Cancel subscription** select karke confirm kar sakta hai. **More → Cancelled** filter mein sender ka diya hua naam, order ID aur cancellation ka waqt dekhein. Paid period ke end tak Pro chalta rahega. Automatic debit ya refund nahi hota.

**Ending soon** mein aglay 3 din mein khatam hone wale plans check karein. Payment date bank statement ki hai. Purane records mein date missing ho to **Not recorded** dikhega. Pehla mahina approval se shuru hota hai. Early renewal approve karne par naya mahina current expiry se shuru hota hai. Agar renewal approve na ho to expiry par access Free ho jata hai. **More → Expired** mein khatam hue plans dekhein.

## 4. Email aur WhatsApp alerts optional hain

Admin page pehle setup karein. Alerts customer ki submitted request par trigger hote hain. Bank ka incoming credit khud detect karne ke liye separate merchant integration chahiye.

- **Email** ke liye [Resend](https://resend.com/docs/api-reference/emails/send-email) mein sender domain verify karein. Vercel mein RESEND_API_KEY aur BILLING_FROM (verified sender email) save karein. Alert configured Gmail inbox mein jayega.
- **WhatsApp** ke liye [Meta WhatsApp Business Platform](https://developers.facebook.com/docs/whatsapp/cloud-api/guides/send-message-templates/) se business sender configure karein. Owner ke receiving WhatsApp number se alag sender use karein. Approved template ki body mein do text parameters rakhein. Example — “Devfolio received transfer request DF-{{1}}. Open {{2}} to check the bank credit before approval.” Vercel variables WA_TOKEN, WA_PHONE_ID, WA_VERSION (supported version including v), WA_TEMPLATE aur WA_LANGUAGE (default en_US) set karein. Provider approvals aur fees apply ho sakti hain.
- Redeploy karein. Dono notifications ek hi private review page kholti hain. Login karke review karein. Link kholne se payment approve nahi hoti. Provider acceptance ka matlab delivery confirm hona nahi hai. Agar koi provider fail ho to setup theek karke pending order par **Retry missing alerts** use karein.
- Alerts ke baghair bhi admin list kaam karti hai. Browser notifications ke liye admin page khula hona chahiye. Real transfer, bank API aur external provider delivery ko local tests verify nahi karte.
