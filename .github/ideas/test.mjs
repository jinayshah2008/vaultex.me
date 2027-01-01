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
  for(const k of Object.keys(base.sources))next.status[k]??={state:'failed',found:0,added:0}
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

import potential from '../../ideas/potential.js'
import innovation from '../../ideas/innovation.js'
import {programs,topics} from './programs.mjs'

test('every project has attribution, a trial and a unique, stable bookmark key',()=>{
  const rows=[...base.rows,...previousFeed().rows]
  assert.equal(new Set(rows.map(r=>r.id)).size,rows.length)
  for(const k of innovation.group)assert.ok(rows.some(r=>r.src.includes(k)))
  for(const r of innovation.rows){
    assert.equal(new URL(r.link).origin,new URL(source(r.src[0])).origin)
    assert.ok(r.trial && base.cats[r.c] && r.topic)
  }
  const scores=rows.map(potential)
  for(const {total,parts} of scores) {
    assert.ok(parts.length===6&&parts.every(p=>p.value>=0&&p.value<=p.max)&&parts.reduce((n,p)=>n+p.max,0)===100)
    assert.equal(total,parts.reduce((n,s)=>n+s.value,0))
  }
  assert.ok(scores.some(s=>s.total>80)&&scores.some(s=>s.total<=80))
})
test('focus headings stay scoped, unique and distinct from hand-written projects',()=>{
  const html='<h4>Hidden before</h4>these focus areas?<h4>Smart interior materials</h4><h4>Vertical storage</h4><h4>Vertical storage</h4>Program Key Dates<h4>Hidden after</h4>'
  assert.deepEqual(topics('hy',html).map(r=>r.title),['Vertical storage'])
  assert.equal(topics('ms','Focus Areas<h3>Sound Analysis</h3>Meet our mentors<h3>Person</h3>').length,1)
  assert.equal(topics('ho','Mobility Solutions for Women<p>Weather and road conditions: a description</p>Program Journey')[0].title,'Weather and road conditions')
  assert.deepEqual(topics('sae','Upcoming competitions<a>BAJA SAEINDIA ( 19th Editions)</a><a>Student Design Challenge</a>').map(r=>r.title),['Student Design Challenge'])
  assert.deepEqual(topics('hy','<h4>Unexpected template</h4>'),[])
})
test('robots restrictions prevent page reads on dynamic and static sources',async()=>{
  const calls=[]
  const set=programs(async url=>{calls.push(url);return 'User-agent: *\nDisallow: /'})
  await assert.rejects(set.icat(),/Robots policy/)
  await assert.rejects(set.oin(),/No public challenge cards/)
  await assert.rejects(set.ms(),/Robots policy/)
  assert.equal(calls.length,4)
})

test('mobile and desktop directory interactions', {skip:!process.env.GITHUB_ACTIONS,timeout:60000},async()=>{
  const {chromium}=await import('playwright-core')
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{
    const page=await browser.newPage()
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(5000)
    // Fulfil every request from this checkout. Do not read production data.
    await page.route('**/*',route=>{
      const url=new URL(route.request().url())
      if(url.hostname!=='atlas.test'||!/^\/ideas\/[\w.-]+$/.test(url.pathname))return route.abort()
      return route.fulfill({path:url.pathname.slice(1)})
    })
    await page.goto('https://atlas.test/ideas/index.html')
    await page.locator('.card').first().waitFor()
    for(const width of [390,1366]){
      await page.setViewportSize({width,height:860})
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      assert.ok(await page.locator('#bulb').evaluate(i=>i.width>250&&i.height>100&&i.getBoundingClientRect().width>90))
      console.log('Layout checked at',width,'px')
    }
    for(const palette of ['crimson','signal','jade','atlas','lunar','electric']){
      await page.locator('.palette summary').click()
      await page.locator('button[data-palette="'+palette+'"]').click()
      assert.equal(await page.locator('html').getAttribute('data-palette'),palette)
      assert.ok(await page.locator('#bulb').isVisible())
      await page.locator('#theme').click()
    }
    await page.locator('#motion').click()
    assert.equal(await page.locator('#motion').getAttribute('aria-label'),'Play animation')
    await page.locator('#motion').click()
    await page.locator('[data-tab="rankings"]').click()
    await page.locator('.finalist').first().waitFor()
    assert.equal(await page.locator('.finalist').count(),3)
    assert.equal(await page.locator('.bench button').count(),8)
    assert.equal(await page.locator('.guide button').count(),7)
    for(const width of [360,390,728,920,1366]){
      await page.setViewportSize({width,height:860})
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'rankings overflow at '+width)
    }
    await page.locator('.bench [data-open="project-vision"]').click()
    assert.equal(await page.locator('.estimate .meter').count(),6)
    assert.ok((await page.locator('.case').innerText()).includes('8,000'))
    await page.locator('.close').click()
    await page.locator('[data-scope="all"]').click()
    assert.equal(await page.locator('[data-scope="all"]').getAttribute('aria-pressed'),'true')
    await page.locator('[data-tab="explore"]').click()
    await page.locator('#high').click()
    assert.equal(await page.locator('.card .potential:not(.strong)').count(),0)
    await page.locator('[data-field="mechanical"]').click()
    await page.locator('#q').fill('bearing')
    await page.locator('[data-open="project-wear"] h3 button').click()
    assert.equal(await page.locator('.estimate .meter').count(),6)
    await page.locator('#notes').fill('Measure vibration')
    await page.locator('.dhead .book').click()
    await page.locator('.close').click()
    await page.locator('[data-tab="saved"]').click()
    await page.reload()
    await page.locator('[data-open="project-wear"] h3 button').click()
    assert.equal(await page.locator('#notes').inputValue(),'Measure vibration')
    await page.locator('.close').click()
    await page.locator('[data-tab="sources"]').click()
    await page.locator('[data-source="seven"]').click()
    await page.locator('#list').click()
    await page.locator('tbody tr').first().waitFor()
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
})

test('program labels expand without losing bookmarks, and navigation is excluded',()=>{
  assert.equal(topics('ho','Mobility Solutions for Women<div>Areas to explore: </div>Program Journey').length,0)
  assert.equal(topics('sae','Upcoming competitions<a>Competition for Students</a><a>Chennai BAJA SAEINDIA</a>').length,0)
  const raw={id:'sample',src:['ms'],ref:'Public theme',title:'Sound Analysis',link:source('ms')}
  const project=innovation.expand(raw)
  assert.equal(project.id,raw.id)
  assert.equal(project.link,raw.link)
  assert.equal(project.topic,raw.title)
  assert.ok(project.desc.includes('clips'))
  assert.equal(innovation.expand({ ...raw,title:'New theme' }).title,'New theme')
})


test('reviewed scores and engineering comparison are transparent',()=>{
  const projects=innovation.rows.filter(r=>potential(r).reviewed).map(r=>potential(r).total)
  assert.deepEqual(projects.sort((a,b)=>b-a),[94,92,90,89,88,86,85,83])
  assert.deepEqual(potential.weights.map(p=>p[1]),[25,25,20,15,10,5])
  assert.equal(new Set(base.rows.map(r=>r.id)).size,base.rows.length)
})

import {challengeCards,programmes} from './challenges.mjs'
import {indexed} from './community.mjs'
test('new project URLs, rewritten titles, partner links and repeat scans',()=>{
  const id='123456789012345678901234'
  const icat=challengeCards('icat',[['/project/pack/'+id,'Motor cooling for loaded vehicles\nVIEW MORE'],['https://invalid.example/project/foo/'+id,'Irrelevant']])
  const sg=challengeCards('oin',[['/en/page/solar-heat-en','Developing Solar Heat Storage'],['/en/login','Login']])
  const programmesList=programmes('<a href="/web/redirect_legacy/en/challenges%2Fsoic-6th-edition"><span>Industry Challenge</span></a>')
  assert.equal(icat.length,1)
  assert.equal(sg.length,1)
  assert.equal(programmesList.length,1)
  const first=catalog()
  const rows=[first.add('icat',icat[0]),first.add('oin',sg[0]),first.add('oin',programmesList[0])]
  assert.ok(rows.every(Boolean))
  const second=catalog(rows)
  assert.ok(!second.add('icat',{...icat[0],title:'Updated motor brief',link:source('icat')+'/new'}))
  assert.ok(!second.add('oin',{...sg[0],native:'other',title:'A different title'}))
  assert.ok(!second.add('oin',{...sg[0],link:'https://sustainability.innovation-challenge.sg/en/login',native:'bad',title:'A different title'}))
})
test('community batches reject stale data, duplicates and external links',()=>{
  const checked=new Date().toISOString()
  const post={link:source('rd')+'comments/test99/any_slug/',title:'Dining room table adapted to many heights',desc:'Multiple heights at a single table'}
  const batch={checked,posts:[post,post,{...post,link:'https://example.com/'}]}
  const {items}=indexed(batch)
  assert.equal(items.length,1)
  assert.equal(indexed(batch,Date.now()+37*3600000),undefined)
  const row=catalog().add('rd',items[0])
  assert.ok(row)
  assert.ok(!catalog([row]).add('rd',{...post,title:'Different title for the very same post'}))
})

test('the Singapore hub accepts public challenges and excludes private routes',async()=>{
  const set=programs(async url=>{
    if(url.includes('robots.txt'))return url.includes('sustainability.')?'User-agent: *\nDisallow: /':'User-agent: *\nDisallow: /*sign_up?\nDisallow: */platform_page_preview/*'
    return '<a href="/web/redirect_legacy/en/challenges%2Fsoic-6th-edition">Sustainability Open Innovation Challenge</a>'
  })
  assert.equal((await set.oin(()=>true)).items.length,1)
})

import {statementBatch} from './challenges.mjs'
test('public Singapore supplement has scoped links and stable identifiers',()=>{
  const link='https://sustainability.innovation-challenge.sg/en/page/battery-testing-en'
  const example={slug:'battery-testing-en',title:'Faster battery inspections',desc:'Compare equipment options.'}
  const rows=statementBatch([example,example,{...example,slug:'../login'}])
  assert.equal(rows.length,1)
  assert.equal(rows[0].link,link)
  const c=catalog()
  assert.ok(c.add('oin',rows[0]))
  assert.ok(!c.add('oin',challengeCards('oin',[[link,'Other public label for testing batteries']])[0]))
})
