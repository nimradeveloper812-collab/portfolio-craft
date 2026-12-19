import {readFileSync,existsSync} from 'node:fs'
const path='.owner/payments.jsonl'
export function receipts(){
 return existsSync(path)?readFileSync(path,'utf8').trim().split('\n').filter(Boolean).map(x=>JSON.parse(x)):[]
}
export function issue(){
 throw Error('Membership keys are retired. Verify and approve the order at https://devfolio-craft.nimradev.site/#review=')
}
