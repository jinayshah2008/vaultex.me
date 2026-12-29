import { norm, source } from './catalog.mjs'

const entities={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',rsquo:'’',lsquo:'‘',mdash:'—',ndash:'–',hellip:'…'}
export function clean(s='') {
  return s.replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,' ')
    .replace(/<[^>]+>/g,' ').replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi,(m,v)=>{
      if(v.startsWith('#'))return String.fromCodePoint(Math.min(0x10ffff,parseInt(v.slice(v[1]==='x'?2:1),v[1]==='x'?16:10))||32)
      return entities[v]||' '
    }).replace(/[<>\p{Cc}\p{Cf}]/gu,' ').replace(/\s+/g,' ').trim()
}
export const matched=(s,re)=>[...s.matchAll(re)]
export const unique=items=>[...new Map(items.map(i=>[i.native||norm(i.title),i])).values()]
export function biz(s) {
  return unique(matched(s,/<p class="mt-2\.5 font-medium leading-relaxed[^"]*">([\s\S]*?)<\/p>/g)
    .map(m=>({title:clean(m[1]),ref:'Customer pain point'})))
}
export function seed(s) {
  return unique(matched(s,/<p class="[^"]*leading-snug text-ink[^"]*">([\s\S]*?)<\/p>\s*<p[^>]*>([\s\S]*?)<\/p>/g)
    .filter(m=>m[2].includes('Reddit thread')).map(m=>({title:clean(m[1]),ref:'Public preview · '+(clean(m[2]).match(/r\/[\w]+/)?.[0]||'Reddit')})))
}
export function razor(s) {
  return unique((clean(s).match(/\b(?:Why|How|What|Can|Is there|When|Where|Could|Does) [^?]{8,180}\?/g)||[])
    .filter(t=>!/(?:Fix My Itch|Razorpay|submit (?:an?|my)|your itch|have an idea)/i.test(t))
    .map(title=>({title,ref:'Public question'})))
}
export function fixed(s) {
  const data=JSON.parse(s.split(/ITCH_ATLAS\s*=\s*/)[1].replace(/;\s*$/,''))
  return data.problems.filter(p=>/^[a-z0-9-]+$/.test(p.id)).map(p=>({
    native:p.id,title:clean(p.title),ref:clean(p.category),link:source('fx')+'brief/'+p.id
  }))
}
export function yc(s) {
  let ref='Startup request'
  const out=[]
  for(const m of matched(s,/id:\x60([\w-]+)\x60,title:\x60([^\x60]+)\x60,description:\x60/g)) {
    if(/^(winter|fall|autumn|spring|summer)-\d+$/i.test(m[1]))ref=m[2]
    else out.push({title:clean(m[2]),native:m[1],link:source('yc')+'#'+m[1],ref})
  }
  return unique(out)
}
export function sitemap(k,xml) {
  if(!/<urlset\b/.test(xml))throw Error('Missing sitemap')
  return [...new Set(matched(xml,/<loc>([^<]+)<\/loc>/g).map(m=>clean(m[1])).filter(url=>{
    try {
      const u=new URL(url)
      return u.origin===new URL(source(k)).origin && (k==='pain'? u.pathname.length>2 : /^\/post\/[^/]+\/?$/.test(u.pathname))
    }catch{return false}
  }))]
}
export function post(k,link,s) {
  const title=clean(s.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]).replace(/\s+[-|–—]\s+(?:Problem Sight|PainMap|World Pain Map).*$/i,'')
  if(!title||/^(?:just a moment|loading|access denied|404|attention required|forbidden|error|sign in|log in)/i.test(title))throw Error('No readable post')
  return {title,link,native:link,ref:k==='ps'?'Community post':'Public problem'}
}
export function archive(s) {
  return JSON.parse(s.replace(/^[^[]+/,'').replace(/;\s*$/,'')).flatMap(p=>{
    const t=p.description.match(/Problem Statement Title[\s\S]+?<div[^>]+>([\s\S]*?)<\/div>/i)?.[1]
    return t&&/^SIH\d+$/.test(p.id)?[{native:p.id,title:clean(t),ref:clean(p.theme||p.category),org:clean(p.organization)}]:[]
  })
}
export function github(s) {
  return s.split(/\r?\n/).filter(x=>/^\|\s*\d+\s*\|/.test(x)).map(x=>x.split('|').map(t=>clean(t)))
    .filter(m=>/^SIH\d+$/.test(m[5])).map(m=>({native:m[5],title:m[3],org:m[2],ref:m[6],link:'https://github.com/AL-PARITOSH/sih2025PS'}))
}
export function project(s) {
  const parts=s.replace(/\r/g,'').split(/Most Wanted\s*\n/).at(-1).split('← Prev')[0].split(/\n\s*\d{1,2}\/\d{1,2}\/20\d\d\s*\n/)
  return unique(parts.flatMap(part=>{
    const n=part.match(/(?:^|\n)#(\d+)\s*(?:\n|·|$)/)?.[1]
    const top=part.split(/PROPOSED SOLUTION CONCEPT|Intent:|Locked|Unlock /i)[0]
    const text=top.trim().split(/\n\s*\n/).slice(1).map(x=>clean(x)).find(t=>t.length>12)
    return n&&text?[{native:n,ref:'Entry #'+n,title:text.slice(0,230)}]:[]
  }))
}
export function reddit(s) {
  const rows=matched(s,/<entry\b[^>]*>([\s\S]*?)<\/entry>/g).map(m=>[
    m[1].match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1],m[1].match(/<link[^>]*href="([^"]+)"/)?.[1]])
  for(const m of matched(s,/<shreddit-post\b([^>]+)>/gi))rows.push([
    m[1].match(/post-title="([^"]+)"/)?.[1],m[1].match(/permalink="([^"]+)"/)?.[1]])
  return unique(rows.flatMap(([raw,url])=>{
    const id=url?.match(/\/r\/SomebodyMakeThis\/comments\/([a-z0-9]+)\//i)?.[1],title=clean(raw)
    if(!id||!title||/^\[?(mod\b|meta\b|weekly|monthly|moderator|i built|i made|i launched|showcase|ama\b|sponsored|looking for beta|check out my)/i.test(title))return []
    return [{title,native:id,ref:'r/SomebodyMakeThis',link:source('rd')+'comments/'+id+'/'}]
  }))
}

export function booklet(text,link) {
  return unique(matched(text,/^\s*(\d{1,3})\.\s+([^\n:]{4,140})\s*[:：]?\s*$/gm)
    .filter(m=>!/(https?:|www\.|\.pdf)/i.test(m[2]))
    .map(m=>({native:m[1],title:clean(m[2]),ref:'Idea Bank · '+m[1],link})))
}
export function redditIndex(s) {
  const list=JSON.parse(s)?.data?.children
  if(!Array.isArray(list))return []
  return unique(list.flatMap(({data:v})=>{
    if(!v||v.over_18||v.stickied||v.removed_by_category||v.author==='[deleted]'||v.promoted||
      v.crosspost_parent||v.subreddit?.toLowerCase()!=='somebodymakethis'||!/^[a-z0-9]+$/.test(v.id))return []
    const title=clean(v.title)
    if(!title||/^\[?(mod\b|meta\b|weekly|monthly|moderator|i built|i made|i launched|showcase|ama\b|sponsored|looking for beta|check out my)/i.test(title))return []
    return [{native:v.id,title,ref:'r/SomebodyMakeThis',link:source('rd')+'comments/'+v.id+'/'}]
  }))
}
