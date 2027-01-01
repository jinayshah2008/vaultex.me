import { readFileSync,writeFileSync,appendFileSync } from 'node:fs'
import { keys,base,previousFeed } from './catalog.mjs'
import { refresh } from './merge.mjs'
import { scrapers } from './collect.mjs'

const previous=previousFeed()
const aliases=JSON.parse(readFileSync('.github/ideas/aliases.json','utf8'))
const feed=await refresh(previous,scrapers,aliases,new Date(),console.log)
const {status}=feed
const added=feed.rows.length-previous.rows.length
const report=['## Directory refresh','', '| Source | Status | Seen | Added |','|---|---|---:|---:|',
  ...keys.map(k=>[base.sources[k][0],status[k].state,status[k].found,status[k].added].join(' | ')),
  '',added+' additions. '+feed.total+' published problems.',''].join('\n')
if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,report)
writeFileSync('ideas/updates.json',JSON.stringify(feed,null,2)+'\n')
