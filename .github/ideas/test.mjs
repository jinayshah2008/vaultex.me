import {test} from 'node:test'
import assert from 'node:assert/strict'
import {catalog,base,validate,previousFeed,source,fingerprints} from './catalog.mjs'
import * as p from './parse.mjs'
import {scrapers} from './collect.mjs'

test('every registered source has a collector',()=>{
  assert.deepEqual(Object.keys(scrapers).sort(),Object.keys(base.sources).sort())
})
test('historical aliases and linked public entries do not repeat',()=>{
  const old=base.rows.find(r=>r.src.includes('rd'))
  const c=catalog([],fingerprints('Can laundry clips flag items that need mending?'))
  assert.ok(c.known('rd','alt',old.link+'?utm_campaign=repost'))
  assert.ok(c.known('pp','89'))
  assert.ok(c.known('si','SIH25001'))
  assert.ok(c.known('yc','alt',source('yc')+'#self-maintaining-apis'))
  assert.ok(!c.add('seed',{title:'Can laundry clips flag items that need mending'}))
  assert.ok(!c.add('biz',{title:old.title.toUpperCase()+'!'}))
})
test('duplicates across sources, in a batch and after restarting',()=>{
  const feed=previousFeed()
  const c=catalog(feed.rows)
  const input={native:'x9',title:'An app to map noisy street crossings near primary schools',link:source('rd')+'comments/x9/test/'}
  const row=c.add('rd',input,'2026-12-29')
  assert.ok(row)
  assert.ok(!c.add('pp',{title:'Map noisy street crossings near primary schools!',native:'98765'}))
  assert.ok(!c.add('seed',{title:'Map noisy street crossings near local primary schools'}))
  assert.ok(!c.add('rd',{...input,title:'Changed headline that points to the same post'}))
  assert.ok(!catalog([row]).add('rd',input))
  assert.ok(c.add('pp',{native:'98766',title:'Map inaccessible bus shelters near public libraries'}))
  assert.ok(!c.add('rd',{...input,native:'y9',link:'https://example.com/'}))
})
test('old rows stay intact on partial and failed checks',()=>{
  const old=previousFeed()
  const next=structuredClone(old)
  for(const s of Object.values(next.status)){s.state='failed';s.added=0;s.found=0}
  validate(next,old)
  next.rows.pop()
  assert.throws(()=>validate(next,old))
})
test('read public snippets, numbered cards, sitemaps, booklet and feeds',()=>{
  assert.equal(p.project('Most Wanted\nOther\nGeneral\n\nFinding affordable transport after dark\n\nPROPOSED SOLUTION CONCEPT\n\nLocked\nIntent: Other\n#91\n·\nby Anonymous\n·\n12/17/2026\nNext')[0].native,'91')
  assert.equal(p.booklet('23. Animal welfare:\n24. Finding lost shipments:\n','https://www.startupindia.gov.in/')[1].native,'24')
  assert.equal(p.reddit('<entry><title>Can we measure rainfall?</title><link href="https://www.reddit.com/r/SomebodyMakeThis/comments/xyz/post/"/></entry>')[0].native,'xyz')
  assert.equal(p.yc('id:\x60spring-2027\x60,title:\x60Spring 2027\x60,description:\x60text\x60,id:\x60new-item\x60,title:\x60A request\x60,description:\x60')[0].native,'new-item')
  assert.deepEqual(p.sitemap('pain','<urlset></urlset>'),[])
  assert.throws(()=>p.sitemap('ps','<html>Challenge</html>'))
  assert.equal(p.biz('<p class="font-medium leading-relaxed">Advertising</p>').length,0)
  assert.equal(p.clean('<script>alert(1)</script> Timing &amp; costs'), 'Timing & costs')
})

test('public feed excludes removed, paid and unrelated entries',()=>{
  const original={id:'abc123',subreddit:'SomebodyMakeThis',title:'A calendar for shared school trips'}
  const input=[original,{...original,id:'def123',removed_by_category:'moderator'},{...original,id:'xyz',promoted:true},{...original,id:'abc321',subreddit:'Other'}]
  assert.equal(p.redditIndex(JSON.stringify({data:{children:input.map(data=>({data}))}})).length,1)
})
