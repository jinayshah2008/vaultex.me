import { supplement } from './community.mjs'
import { programs } from './programs.mjs'
import * as p from './parse.mjs'
import { source,base,validLink } from './catalog.mjs'
import { execFileSync } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'

const roots=new Set([...Object.keys(base.sources).map(k=>new URL(source(k)).hostname),
  'sustainability.innovation-challenge.sg','open.innovation-challenge.sg','bookface-static.ycombinator.com','raw.githubusercontent.com'])
async function get(url,binary=false) {
  const parsed=new URL(url)
  if(!roots.has(parsed.hostname)||parsed.protocol!=='https:'||parsed.username||parsed.password||parsed.port)
    throw Error('Unrecognized source')
  for(let attempt=0;attempt<2;attempt++){
    try {
      const r=await fetch(url,{signal:AbortSignal.timeout(20000),redirect:'error',
        headers:{'user-agent':'VaultexIdeas/1.0 (+https://vaultex.me/ideas/)' }})
      if(!r.ok)throw Error('HTTP '+r.status)
      const chunks=[]
      let bytes=0
      for await (const part of r.body) {
        bytes+=part.length
        if(bytes>16000000)throw Error('Oversize response')
        chunks.push(part)
      }
      return binary?Buffer.concat(chunks):Buffer.concat(chunks).toString('utf8')
    } catch(e) {
      if(attempt || /^HTTP 4/.test(e.message))throw e
      await delay(900)
    }
  }
}
function result(items,partial=false) {
  if(!items.length)throw Error('No recognizable listings')
  return {items,state:partial?'partial':'ok'}
}
async function posts(k,known) {
  const map=k==='ps'?'https://problemsight.com/sitemap.xml':'https://worldpainmap.com/sitemap-pains.xml'
  const links=p.sitemap(k,await get(map))
  if(!links.length&&k==='pain')return {items:[],state:'empty'}
  const items=[]
  let attempts=0,partial=false
  for(const link of links){
    if(known(k,link,link)){
      items.push({native:link,link,title:''})
      continue
    }
    if(attempts++>=80){partial=true;break}
    try {items.push(p.post(k,link,await get(link)))}catch{partial=true}
    await delay(180)
  }
  return result(items,partial)
}
async function yc() {
  const html=await get(source('yc'))
  try{
    const registry=html.match(/https:\/\/bookface-static\.ycombinator\.com\/vite\/assets\/component_registry_ycdc-[\w-]+\.js/)?.[0]
    if(!registry)throw Error()
    const page=(await get(registry)).match(/RequestsForStartupsPage-[\w-]+\.js/)?.[0]
    if(!page)throw Error()
    const rows=p.yc(await get(new URL(page,registry)))
    return result(rows,rows.length<107)
  }catch{
    return result(p.matched(html,/<h3\b[^>]*\bid="([\w-]+)"[^>]*>([\s\S]*?)<\/h3>/g)
      .filter(m=>!/-20\d\d$/.test(m[1])).map(m=>({native:m[1],title:p.clean(m[2]),link:source('yc')+'#'+m[1],ref:'Startup request'})),true)
  }
}
async function project() {
  const {chromium}=await import('playwright-core')
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{
    const page=await browser.newPage()
    await page.route('**/*',route=>{
      const req=route.request(), u=new URL(req.url())
      if(u.protocol!=='https:'||!['document','script','stylesheet','xhr','fetch'].includes(req.resourceType())||
        (req.isNavigationRequest()&&!/^(www\.)?thepainpointsproject\.com$/.test(u.hostname)))return route.abort()
      return route.continue()
    })
    await page.goto(source('pp'),{waitUntil:'domcontentloaded',timeout:35000})
    await page.waitForFunction(()=>/^#\d+/m.test(document.body.innerText),null,{timeout:30000})
    const size=page.getByRole('combobox').first()
    if(await size.count())await size.selectOption({label:'20'},{timeout:3000}).catch(()=>{})
    await page.waitForTimeout(900)
    const items=[]
    let partial=false
    for(let n=1;n<=30;n++) {
      const body=await page.locator('body').innerText()
      const entries=p.project(body)
      if(!entries.length){partial=true;break}
      items.push(...entries)
      const next=page.getByRole('button',{name:'Page '+(n+1),exact:true})
      if(!await next.count())break
      try {
        await next.press('Enter',{timeout:4000})
        await page.waitForFunction(first=>!document.body.innerText.includes('#'+first+'\n'),entries[0].native,{timeout:10000})
        await page.waitForTimeout(300)
      }catch{partial=true;break}
    }
    const all=p.unique(items)
    return result(all,partial||all.length<81)
  }finally{await browser.close()}
}
async function india() {
  let pdf=base.rows.find(r=>r.src.includes('in')).link
  let extra=[],partial=false
  try{
    const page=await get(source('in'))
    const link=page.match(/href="([^"]*idea[^"]*\.pdf)"/i)?.[1]
    if(link){
      const u=new URL(link,source('in'))
      if(validLink('in',u.href))pdf=u.href
    }
    extra=p.matched(page,/<a\b[^>]*href="([^"]+)"[^>]*>([^<]{12,160})<\/a>/gi)
      .filter(m=>/\/idea_bank\/[^/]+\.html/.test(m[1])).map(m=>({title:p.clean(m[2]),link:new URL(m[1],source('in')).href,ref:'Idea Bank'}))
  }catch{partial=true}
  const items=[...extra]
  try{
    const data=await get(pdf,true)
    if(!data.subarray(0,5).equals(Buffer.from('%PDF-')))throw Error()
    const text=execFileSync('pdftotext',['-layout','-','-'],{input:data,timeout:20000,encoding:'utf8'})
    const list=p.booklet(text,pdf)
    if(list.length<23)partial=true
    items.push(...list)
  }catch{partial=true}
  return result(items,partial)
}
async function reddit() {
  const fallback=supplement()
  for(const suffix of ['new/.rss?limit=100','.rss','new.json?limit=100','new/']) {
    try {
      const text=await get(source('rd')+suffix)
      const direct=suffix.includes('.json')?p.redditIndex(text):p.reddit(text)
      if(direct.length)return result(p.unique([...direct,...fallback?.items||[]]),true)
    }catch(e) {
      console.log('Public community listing',suffix,e.message.slice(0,70))
      if(e.message.includes('429'))break
      await delay(1250)
    }
  }
  if(fallback)return fallback
  throw Error('No fresh public Reddit results')
}
async function si() {
  const feeds=await Promise.allSettled([
    get(source('si')+'data.js').then(p.archive),
    get('https://raw.githubusercontent.com/AL-PARITOSH/sih2025PS/main/README.md').then(p.github)
  ])
  return result(feeds.flatMap(x=>x.value||[]),feeds.some(x=>!x.value?.length))
}
export const scrapers={
  ...programs(get),
  fx:async()=>result(p.fixed(await get(source('fx')+'data/problems.js'))),
  rz:async()=>result(p.razor(await get(source('rz'))),true),
  pp:project,
  biz:async()=>result(p.biz(await get(source('biz')))),
  ps:known=>posts('ps',known),
  seed:async()=>result(p.seed(await get(source('seed'))),true),
  yc,rd:reddit,in:india,si,pain:known=>posts('pain',known)
}
