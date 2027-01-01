import {readFileSync} from 'node:fs'
import {clean,unique} from './parse.mjs'
import {source} from './catalog.mjs'

// A separate cloud search can refresh this small batch even when Reddit
// rate-limits GitHub's shared IPs. A stale batch never counts as a new check.
export function indexed({checked,posts},now=Date.now()){
  const age=now-Date.parse(checked)
  if(!Number.isFinite(age)||age< -300000||age>36*3600000||!Array.isArray(posts)||!posts.length||posts.length>100)return
  const items=unique(posts.flatMap(({link,title,desc})=>{
    if(typeof title!=='string'||typeof desc!=='string'||typeof link!=='string')return []
    const id=link.match(/^https:\/\/www\.reddit\.com\/r\/SomebodyMakeThis\/comments\/([a-z0-9]+)\/(?:[\w-]+\/?)?$/)?.[1]
    if(!id||!clean(title)||!clean(desc)||/https?:|www\.|\S+@\S+|\d{10}|[<>]|\b(?:moderator|promotion|sponsored|showcase|nsfw|deleted|removed)\b/i.test(title+' '+desc))return []
    return [{native:id,title:clean(title),desc:clean(desc),ref:'r/SomebodyMakeThis',link:source('rd')+'comments/'+id+'/'}]
  }))
  if(items.length)return {items,state:'partial',via:'index',last:new Date(checked).toISOString()}
}
export function supplement(){
  return indexed(JSON.parse(readFileSync('.github/ideas/community.json','utf8')))
}
