import { readFileSync,writeFileSync,appendFileSync } from 'node:fs'
import { catalog,keys,base,validate,previousFeed } from './catalog.mjs'
import { scrapers } from './collect.mjs'

const previous=previousFeed()
const aliases=JSON.parse(readFileSync('.github/ideas/aliases.json','utf8'))
const {known,add}=catalog(previous.rows,aliases)
const checked=new Date().toISOString()
const status={},rows=[]
const sources=Object.entries(scrapers)
const results=await Promise.allSettled(sources.map(([,read])=>read(known)))
for(const [i,[k]] of sources.entries()) {
  const {value,reason}=results[i]
  const items=value?.items||[]
  const before=rows.length
  for(const item of items) {
    const row=add(k,item,checked.slice(0,10))
    if(row)rows.push(row)
  }
  const state=value?.state||'failed',last=state==='failed'?previous.status[k]?.last:value.last||checked
  status[k]={state,found:items.length,added:rows.length-before,...last&&{last},...value?.via==='index'&&{via:'index'}}
  const error=reason?.message?.replace(/[^\w .:-]/g,'').slice(0,100)||''
  console.log(k,state,items.length,'seen,',rows.length-before,'new',error)
}
const report=['## Directory refresh','', '| Source | Status | Seen | Added |','|---|---|---:|---:|',
  ...keys.map(k=>[base.sources[k][0],status[k].state,status[k].found,status[k].added].join(' | ')),
  '',rows.length+' additions. '+(previous.rows.length+rows.length+base.rows.length)+' total.',''].join('\n')
if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,report)
const feed={version:1,checked,status,rows:[...rows,...previous.rows]}
validate(feed,previous)
writeFileSync('ideas/updates.json',JSON.stringify(feed,null,2)+'\n')
