import innovation from '../../ideas/innovation.js'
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
async function collect(k,get){
  const url=source(k)
  // Skip the page if this host objects to crawling, or its policy cannot be read.
  let robots
  try{robots=await get(new URL('/robots.txt',url).href)}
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
      if(relevant&&field==='disallow'&&value&&new URL(url).pathname.startsWith(value.split(/[*$]/)[0]))
        throw Error('Robots policy')
    }
  }
  const html=await get(url)
  const items=topics(k,html)
  if(!items.length)throw Error('No new or recognizable topic headings')
  return {items,state:'partial'}
}
export const programs= get=>Object.fromEntries(Object.keys(innovation.sources).map(k=>[k,
  innovation.curated.includes(k)?async()=>({items:[],state:'curated'}):()=>collect(k,get)]))
