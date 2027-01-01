import innovation from '../../ideas/innovation.js'
import {readFileSync} from 'node:fs'
import {statementBatch,rendered,directory,hub,programmes} from './challenges.mjs'
import {clean,unique} from './parse.mjs'
import {source,norm} from './catalog.mjs'

// Only short public topic labels in the relevant section. Do not copy descriptions.
const sections={
  hy:[/these focus areas\?/i,/program key dates/i,'h4'],
  ms:[/focus areas/i,/meet our mentors/i,'h3'],
  ho:[/mobility solutions for women/i,/program journey/i,'li|p|div'],
  sae:[/upcoming competitions/i,/past competitions|faculty development|past events|contact us/i,'a']
}
export function topics(k,html) {
  const [start,end,tags]=sections[k]
  const stripped=html.replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,'')
  const from=stripped.search(start)
  if(from<0)return []
  const body=stripped.slice(from,from+180000).split(end)[0]
  const labels=[]
  const pattern=new RegExp('<('+tags+')\\b[^>]*>([\\s\\S]*?)</\\1>','gi')
  for(const [,tag,raw] of body.matchAll(pattern)){
    let topic=clean(raw)
    if(k==='ho'){
      if(!topic.includes(':'))continue
      topic=topic.split(':')[0].trim()
      if(/^(unmet needs|community|time on the move|two-wheelers and four-wheelers)$/i.test(topic))continue
    }
    if(k==='sae'){
      if(!/challenge|competition|baja|supra|efficycle|tifan|aerothon|aero design|reev/i.test(topic))continue
      topic=topic.replace(/\s*\(\s*\d+\w* editions?\s*\).*/i,'').replace(/^[A-Z]+ \((.+)\)\s*-.*/, '$1').replace(/\s*-\s*[A-Z]{2}$/,'')
    }
    if(topic.length<5||topic.length>85||!/^[\p{L}\d][\p{L}\d &+.,/'()–-]+$/u.test(topic)||
      /register|apply|learn more|contact|mentors|eligibility|^all |^about |^how |^upcoming|^our |^other |^program |privacy|cookies/i.test(topic))continue
    if(innovation.skipTopic(k,topic))continue
    const native=norm(topic)
    if(innovation.rows.some(r=>r.src.includes(k)&&norm(r.topic)===native))continue
    labels.push({native,title:topic,ref:'Public theme',link:source(k),
      desc:'Explore this theme with a potential user. Document a recurring task and compare the current approach with a small prototype.'})
  }
  return unique(labels).slice(0,30)
}
async function allowed(url,get){
  // Skip the page if this host objects to crawling, or its policy cannot be read.
  let robots
  try{robots=await get(new URL(url===hub?'/robots.txt?locale=en':'/robots.txt',url).href)}
  catch(e){if(e.message!=='HTTP 404')throw e}
  if(robots){
    let relevant=false,hasRule=false
    for(const line of robots.split(/\r?\n/)){
      const [field,value]=line.split('#')[0].trim().toLowerCase().split(/\s*:\s*/,2)
      if(field==='user-agent'){
        if(hasRule)relevant=false
        hasRule=false
        relevant ||= value==='*'||!!value&&'vaultexideas'.startsWith(value)
      }else if(field==='allow'||field==='disallow')hasRule=true
      if(relevant&&field==='disallow'&&value){
        const literal=value.replace(/\$$/,'').split('*').map(s=>s.replace(/[.+?^$(){}|[\]\\]/g,'\\$&'))
        const rule=new RegExp('^'+literal.join('.*')+(value.endsWith('$')?'$':''))
        if(rule.test(new URL(url).pathname))throw Error('Robots policy')
      }
    }
  }
}

async function collect(k,get,known){
  const url=source(k)
  if(k==='oin'){
    const results=await Promise.allSettled([
      allowed(directory,get).then(()=>rendered(k,directory)),
      allowed(hub,get).then(async()=>programmes(await get(hub)))
    ])
    for(const r of results)if(r.reason)console.warn('Enterprise Singapore',r.reason.message.slice(0,110))
    const items=unique(results.flatMap(r=>r.value||[]))
    if(!items.length)throw Error('No public challenge cards')
    const {challenges}=JSON.parse(readFileSync('.github/ideas/community.json','utf8'))
    const verified=JSON.parse(readFileSync('.github/ideas/statements.json','utf8'))
    const extra=[...statementBatch(verified),...statementBatch(challenges)].filter(r=>!known?.('oin',r.native,r.link))
    return {items:unique([...items,...extra]),state:'partial'}
  }
  await allowed(url,get)
  if(k==='icat'){
    const items=await rendered(k,url)
    if(!items.length)throw Error('No public ASPIRE cards')
    return {items,state:'partial'}
  }
  const html=await get(url)
  const items=topics(k,html)
  if(!items.length)throw Error('No new or recognizable topic headings')
  return {items,state:'partial'}
}
export const programs= get=>Object.fromEntries(Object.keys(innovation.sources).map(k=>[k,
  known=>collect(k,get,known)]))
