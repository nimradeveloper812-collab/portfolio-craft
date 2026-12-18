import {generateKeyPairSync} from 'node:crypto'
import {existsSync,mkdirSync,writeFileSync} from 'node:fs'
if(existsSync('lib/public-key.js')||existsSync('.owner/signing.pem'))throw Error('Existing owner setup. Keep your original signing key.')
const {publicKey,privateKey}=generateKeyPairSync('ed25519')
mkdirSync('.owner',{recursive:true,mode:0o700})
mkdirSync('lib',{recursive:true})
writeFileSync('.owner/signing.pem',privateKey.export({type:'pkcs8',format:'pem'}),{flag:'wx',mode:0o600})
writeFileSync('lib/public-key.js','export default '+JSON.stringify(publicKey.export({type:'spki',format:'pem'}))+'\n',{flag:'wx'})
console.log('Created private owner key and public verification key.')
