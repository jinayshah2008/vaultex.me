import {catalog,keys,published,validate} from './catalog.mjs'

// Run every source against the same starting archive. Only append confirmed
// additions. A missing, empty or smaller source never authorizes a deletion.
export async function refresh(previous,readers,aliases=[],now=new Date(),log=()=>{}){
  const {known,add}=catalog(previous.rows,aliases)
  const checked=now.toISOString()
  const day=now.toLocaleDateString('sv-SE',{timeZone:'Asia/Kolkata'})
  const status={},additions=[]
  const results=await Promise.allSettled(keys.map(async k=>readers[k](known)))
  for(const [i,k] of keys.entries()){
    const {value,reason}=results[i]
    const items=Array.isArray(value?.items)?value.items:[]
    const before=additions.length
    let state=Array.isArray(value?.items)?value.state:'failed'
    for(const item of items){
      const row=add(k,item,day)
      if(row)additions.push(row)
    }
    const last=state==='failed'?previous.status[k]?.last:value.last||checked
    const added=additions.length-before
    status[k]={state,found:items.length,added,...last&&{last},...value?.via==='index'&&{via:'index'}}
    const error=reason?.message?.replace(/[^\w .:-]/g,'').slice(0,100)||''
    log(k,state,items.length,'seen,',added,'new',error)
  }
  const rows=[...additions,...previous.rows]
  const feed={version:1,checked,status,total:published(rows).length,rows}
  validate(feed,previous)
  return feed
}
