// Merge a reviewed public subreddit listing only if the unattended check missed it.
// From the repository root: node .github/ideas/supplement.mjs /path/to/review.json
// Input: {"found": 12, "posts": [{"title":"...", "link":"...", "desc":"...", "c":"T"}]}
import { readFileSync,writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { catalog,validate,previousFeed,base,validLink } from './catalog.mjs'
import { clean } from './parse.mjs'

const before=previousFeed()
if(before.status.rd?.state!=='failed'){
  console.log('The current Reddit listing was already processed.')
  process.exit(0)
}
const {found,posts}=JSON.parse(readFileSync(process.argv[2],'utf8'))
assert.ok(Number.isSafeInteger(found)&&found>0&&Array.isArray(posts)&&posts.length<=found)
const aliases=JSON.parse(readFileSync('.github/ideas/aliases.json','utf8'))
const {add}=catalog(before.rows,aliases)
const next=structuredClone(before)
const checked=new Date().toISOString()
const rows=[]
for(const {link,title,desc,c} of posts) {
  assert.ok(validLink('rd',link)&&Object.hasOwn(base.cats,c))
  const url=new URL(link)
  const id=url.pathname.match(/^\/r\/SomebodyMakeThis\/comments\/([a-z0-9]+)\/(?:[\w-]+\/?)?$/i)?.[1]
  assert.ok(id&&title&&desc)
  const row=add('rd',{native:id,title:clean(title),desc:clean(desc),c,link:url.origin+url.pathname,ref:'r/SomebodyMakeThis'},checked.slice(0,10))
  if(row)rows.push(row)
}
for(const s of Object.values(next.status))s.added=0
next.checked=checked
next.status.rd={state:'partial',found,added:rows.length,last:checked}
next.rows.unshift(...rows)
validate(next,before)
writeFileSync('ideas/updates.json',JSON.stringify(next,null,2)+'\n')
console.log(rows.length+' added from the public Reddit listing. '+(base.rows.length+next.rows.length)+' total.')
