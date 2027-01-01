import innovation from '../../ideas/innovation.js'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

export const base = JSON.parse(readFileSync('ideas/data.js','utf8').trim().slice(12,-1))
Object.assign(base.sources,innovation.sources)
base.rows.push(...innovation.rows)
export const keys = Object.keys(base.sources)
export const source = k => base.sources[k][1]
export const hash = s => createHash('sha256').update(s).digest('hex').slice(0,24)
export function norm(s) {
  return s.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'')
    .replace(/['’]/g,'').replace(/&/g,' and ').replace(/[^\p{L}\p{N}]+/gu,' ')
    .trim().replace(/^(?:smt|somebody make this|idea for an? app|app idea) /,'')
}
function words(s) {
  return [...new Set(norm(s).split(' ').filter(t=>t.length>1 &&
    !/^(why|how|can|cant|could|does|do|the|to|are|of|my|would|with|and|an|is|that|it|this|for|in|on|someone|please|make|app|need|should|be|have|there|like|your|from|has|you|me|or|we|when|but|want|what|by|which|our)$/.test(t))
    .map(t=>t.length>4?t.replace(/s$/,''):t))].sort()
}
export function fingerprints(title) {
  const terms=words(title)
  return [hash(norm(title)),...(terms.length>=4?[hash(terms.join(' '))]:[])]
}
export function linkKey(link) {
  if(!link)return ''
  const u=new URL(link)
  const post=u.pathname.match(/^\/r\/SomebodyMakeThis\/comments\/([a-z0-9]+)/i)
  if(post && u.hostname.endsWith('reddit.com'))return 'rd:'+post[1].toLowerCase()
  return u.hostname.replace(/^www\./,'')+u.pathname.replace(/\/+$/,'')+u.hash
}
export function validLink(k,link) {
  try {
    const u=new URL(link)
    return u.protocol==='https:' && !u.username && !u.password && !u.port &&
      (u.hostname===new URL(source(k)).hostname || (k==='oin'&&innovation.partner(link)) || (k==='si' && link==='https://github.com/AL-PARITOSH/sih2025PS'))
  } catch {return false}
}
// Count the entries shown in Explore, excluding legacy navigation labels.
export function published(rows){
  return [...base.rows,...rows.filter(r=>!innovation.skipTopic(r.src[0],r.title)).map(innovation.expand)]
}

const categories=[
  ['H',/caregiv|incontinen|therap|diagnos|pharm|patient|disease|clinic|medicin|medical|mental health|hospital|health|fitness|workout|doctor|disabil|\bag(e?ing)\b|diabetes/],
  ['F',/financ|loan|bill\b|taxes|invoice|credit|\bbank(?:ing|s)?\b|mortgage|paymen|money|invest|insur|debt|budget|payout/],
  ['S',/privacy|password|fraud|security|violence|cyber|scam|harass|safety|abuse/],
  ['A',/agricultur|farmer|food|crop|irrigat|livestock|dairy|fisher|harvest|whey|paneer|kitchen|cook/],
  ['E',/educat|school|teach|tutor|college|classroom|student|homework|university|curriculum/],
  ['M',/\b(?:transport\w*|traffic|vehicles?|parking|freight|logistics?|trains?|driving|drivers?|ambulances?|railways?|taxis?|buses|bus|transit|commut\w*|automotive|automobiles?|cars?|evs?|e bikes?|scooters?|rickshaws?|trucks?|fleets?|chargers?|cyclists?|bicycles?|mobility)\b/],
  ['V',/travel|flight|touris|hotel|vacation|tourist|airport/],
  ['N',/climate|energy|environment|pollut|emission|water|recycl|waste|solar|wildlife|biodivers|forest/],
  ['L',/housing|real estate|landlord|\brent(?:al|er|s)?\b|tenant|household|apartmen|home repair|construct/],
  ['J',/career|hiring|recruit|resume|job|employment|interview|workplace|freelanc/],
  ['G',/government|public service|citizen|municipal|voting|election|civic|public sector|governance/],
  ['R',/retail|\bshop|e commerce|grocer|marketplace|product review|merchan/],
  ['C',/music|cultur|movie|podcast|video|creator|comic|gaming|game\b|media|sport/],
  ['D',/hardware|sensor|robot|manufactur|device|machine\b|chip|semiconductor|factory|drone|satellite|mechanical|machinery|actuator|bearings?\b|gearbox|\bmotors?\b|\bpumps?\b|\bengines?\b|\btools? for assembly|\bappliances?\b/],
  ['T',/\b(ai|llm|api|data|code|cloud|saas|web|apps|url|file|pdf)\b|software|automat|digital|comput|open source|server|database|developer|debug|programming|browser/],
  ['B',/business|contract|client|startup|marketing|enterprise|customer|company|companies|supplier|commerce|seller|sales/]
]
const namedCategories=new Map(Object.entries(base.cats).map(([k,v])=>[norm(v),k]))
function infer(text){
  const topic=norm(text)
  return namedCategories.get(topic)||categories.find(([,re])=>re.test(topic))?.[0]
}
export function category(title,ref='',description=''){
  // Publisher and programme names such as "Idea Bank" are not subject labels.
  const subject=/^(?:idea bank|public |r\/|enterprise singapore|startup request|customer pain point|community post|aspire |vaultex )/i.test(ref)?'':ref
  return infer(title)||infer(subject)||infer(description)||'P'
}
export function catalog(previous=[],aliases=[]) {
  const ids=new Set(),links=new Set(),seen=new Set(aliases),index=new Map()
  const uniqueLink=r=>r.src.some(k=>['yc','rd','ps','pain','fx','icat','oin'].includes(k)) && r.link && !r.src.some(k=>source(k)===r.link)
  function remember(r) {
    ids.add(r.id)
    if(uniqueLink(r))links.add(linkKey(r.link))
    for(const ref of r.refs||[])ids.add('si:'+ref)
    const display=innovation.expand(r)
    if(display.title!==r.title)fingerprints(display.title).forEach(s=>seen.add(s))
    fingerprints(r.title).forEach(s=>seen.add(s))
    const w=words(r.title)
    if(w.length>=6)for(const t of w) {
      if(!index.has(t))index.set(t,[])
      index.get(t).push(w)
    }
  }
  for(const r of [...base.rows,...previous])remember(r)
  function similar(title) {
    const w=words(title)
    if(w.length<6)return false
    const hits=new Map()
    for(const t of w)for(const v of index.get(t)||[]) {
      const n=(hits.get(v)||0)+1
      hits.set(v,n)
      if(2*n/(v.length+w.length)>=.91)return true
    }
    return false
  }
  const known=(k,native,link)=>ids.has('d'+hash(k+':'+native)) ||
    (k==='pp'&&ids.has('pp'+native)) || (k==='in'&&ids.has('in'+native)) ||
    (k==='si'&&ids.has('si:'+native)) || (link&&links.has(linkKey(link)))
  function add(k,item,day) {
    if(!item||typeof item.title!=='string'||!item.title.trim())return
    const {title,link=source(k),ref='',native=norm(title),desc='',org='',c}=item
    if(![ref,desc,org].every(s=>typeof s==='string'&&!/[<>]/.test(s))||
       typeof link!=='string'||(c&&!Object.hasOwn(base.cats,c))||innovation.skipTopic(k,title))return
    if(!native || !title || !validLink(k,link) || title.length<6 || title.length>420 ||
      /(?:https?:\/\/|www\.|[<>]|\b(?:nsfw|porn|onlyfans|casino|escorts?|buy now|join my|sign up|affiliate|please upvote|telegram|free crypto)\b|\S+@\S+\.\S+|\b\d{10,}\b)/i.test(title))return
    const expanded=innovation.expand({src:[k],title,ref})
    const display=expanded.title
    if(known(k,native,link)||[...new Set([title,display])].some(t=>fingerprints(t).some(s=>seen.has(s))||similar(t)))return
    const cat=c||expanded.c||category(title,ref,desc)
    const row={id:'d'+hash(k+':'+native),title,c:cat,src:k==='fx'?['rz','fx']:[k],link,ref:ref.slice(0,110),
      desc:desc && norm(desc)!==norm(title)?desc.slice(0,260):[org,ref,base.sources[k][0]].filter(Boolean).join(' · ').slice(0,260),
      india:['rz','si','fx','in','hy','ms','ho','sae','icat'].includes(k)||/\bIndia\b/.test(title),added:day}
    if(org)row.org=org.slice(0,135)
    if(k==='si')row.refs=[native]
    remember(row)
    return row
  }
  return {add,known}
}
export function previousFeed() {
  return JSON.parse(readFileSync('ideas/updates.json','utf8'))
}
export function validate(feed,previous) {
  assert.equal(feed.version,1)
  assert.match(feed.checked,/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/)
  assert.ok(Date.parse(feed.checked)>=Date.parse(previous.checked) && Date.parse(feed.checked)<=Date.now()+300000)
  assert.deepEqual(Object.keys(feed.status).sort(),[...keys].sort())
  for(const v of Object.values(feed.status)) {
    assert.ok(['ok','partial','empty','failed','curated'].includes(v.state))
    assert.ok(Number.isSafeInteger(v.found)&&v.found>=0)
    assert.ok(Number.isSafeInteger(v.added)&&v.added>=0&&v.added<=v.found)
  }
  assert.ok(Array.isArray(feed.rows)&&feed.rows.length>=previous.rows.length)
  const diff=feed.rows.length-previous.rows.length
  assert.equal(diff,Object.values(feed.status).reduce((s,v)=>s+v.added,0))
  const prior=published(previous.rows),current=published(feed.rows)
  if(previous.total!==undefined)assert.equal(previous.total,prior.length,'Previously published total changed')
  assert.equal(current.length,prior.length+diff,'Each new row must appear in the directory')
  if(feed.total!==undefined)assert.equal(feed.total,current.length,'Incorrect public total')
  assert.equal(new Set(current.map(r=>norm(r.title))).size,current.length,'Repeated public title')
  const additions=feed.rows.slice(0,diff)
  for(const k of keys)assert.equal(feed.status[k].added,additions.filter(r=>r.src.at(-1)===k).length,'Incorrect source count for '+k)
  assert.deepEqual(feed.rows.slice(diff),previous.rows,'Existing items must stay intact')
  const ids=new Set(base.rows.map(x=>x.id)),titles=new Set(base.rows.map(x=>norm(x.title)))
  for(const row of feed.rows) {
    const k=row.src.at(-1)
    assert.ok(keys.includes(k)&&validLink(k,row.link))
    assert.ok(row.src.every(x=>keys.includes(x))&&Object.hasOwn(base.cats,row.c))
    assert.match(row.id,/^d[a-f0-9]{24}$/)
    assert.match(row.added,/^\d{4}-\d\d-\d\d$/)
    assert.ok(!ids.has(row.id)&&!titles.has(norm(row.title)))
    ids.add(row.id); titles.add(norm(row.title))
    assert.ok(Object.keys(row).every(x=>['id','title','desc','c','src','link','india','ref','refs','org','added'].includes(x)))
    for(const s of [row.title,row.desc,row.ref,row.org||'',...(row.refs||[])])assert.ok(typeof s==='string'&&s.length<=420&&!/[<>]/.test(s))
  }
}