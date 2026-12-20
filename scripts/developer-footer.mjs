import {readFileSync, writeFileSync, readdirSync} from 'node:fs'
import {icon} from '../public/icons.js'

// Run node scripts/developer-footer.mjs after changing the contact details.
// Static links work on all public pages, including guides with script restrictions.
const developer = 'https://nimradev.site/'
const email = 'nimra.developer.8122005@gmail.com'
const compose = 'https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=' + encodeURIComponent(email)
const link = 'target="_blank" rel="noopener noreferrer"'
const footer = `<footer id="developer" class="developerCredit" aria-label="Website developer" data-nosnippet>
 <div class="developerRow">
  <div class="developerInfo">
   <div class="developerMark">${icon('skills', 24)}</div>
   <div>
    <strong>Developed by <a href="${developer}" ${link}>nimradev.site</a></strong>
    <p>Need a custom website for your business?</p>
   </div>
  </div>
  <div class="developerLinks">
   <a href="${developer}" ${link}>${icon('globe', 17)}nimradev.site</a>
   <a href="${compose}" aria-label="Write to ${email} in Gmail" title="Compose in Gmail" ${link}>${icon('mail', 17)}<bdi>${email}</bdi></a>
  </div>
  <a class="developerContact" href="${developer}contact.html" ${link}>Contact Us ${icon('arrow', 16)}</a>
 </div>
</footer>`

const dir = new URL('../public/', import.meta.url)
for (const name of readdirSync(dir).filter(name => name.endsWith('.html'))) {
  const file = new URL(name, dir)
  const page = readFileSync(file, 'utf8')
  if (!page.includes('/developer-footer.css')) continue
  const current = /<footer id="developer"[\s\S]*?<\/footer>/
  if (!current.test(page)) throw new Error('Missing developer footer in ' + name)
  const updated = page.replace(current, () => footer)
  if (page !== updated) writeFileSync(file, updated)
}
