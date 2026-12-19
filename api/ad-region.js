// Keep ad requests off in markets awaiting regional consent setup.
const restricted=new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB UK CH US AX GF GP MQ RE YT MF GI JE GG IM PR VI GU AS MP ZZ XX'.split(' '))
export default function region(req,res){
 const country=req.headers['x-vercel-ip-country']
 const allowed=typeof country==='string'&&/^[A-Z]{2}$/.test(country)&&!restricted.has(country)
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('Content-Type','application/json')
 res.end(JSON.stringify({allowed}))
}
