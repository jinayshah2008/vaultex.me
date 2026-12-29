// Evidence in the public brief, never a prediction of commercial success.
function potential(row) {
  const text=[row.title,row.desc,row.trial,row.concept,...row.tags||[]].join(' ').toLowerCase()
  const parts=[]
  function dimension(name,checks) {
    const hits=checks.filter(([,active])=>active)
    parts.push({name,value:hits.reduce((sum,[v])=>sum+v,0),reason:hits.map(x=>x[2]).join(' · ')||'Limited detail'})
  }
  const metric=key=>row.metrics?.find(([name])=>name.startsWith(key))
  const strong=key=>{const m=metric(key);return m && m[1]/m[2]>=.7}
  const challenge=row.org&&!row.student || row.src.some(k=>['hy','ho','ms','oin','yc'].includes(k))
  const pain=/\b(costs?|faults?|lost|loss|errors?|fail\w*|wast\w*|overdue|miss\w*|worn|delays?|wrong|risk\w*|breakdown|defect\w*|expensive|struggle\w*|unreliable|damage|idle|wear)\b/
  dimension('Demand',[
    [10,challenge,'Published challenge or request'],
    [8,pain.test(text)||strong('Severity')||strong('Pain'),'Pain point or high severity'],
    [7,/\b(riders?|drivers?|operator\w*|workshops?|shops?|teams?|farmers?|workers?|schools?|patients?|students?|customers?|users?|technicians?|passengers?|hospitals?|businesses|manufacturers?|retailers?|suppliers?|staff|owners?|clinics?)\b/.test(text)||row.org,'Audience or organisation identified']
  ])
  dimension('Feasibility',[
    [4,strong('Feasibility'),'High external feasibility rating'],
    [6,row.trial||row.brief,'Test plan or development estimate'],
    [8,/\b(camera|sensor\w*|data|samples?|logs?|map|models?|tracking|scans?|app|records?|checklist|dashboard|qr|tools?|gauge|prototype|software|hardware|system|report\w*)\b/.test(text),'Implementation method'],
    [7,/\b(measure\w*|compar\w*|costs?|hours?|minutes?|temperatures?|distance|efficiency|accuracy|rates?|time|throughput|delay\w*|errors?)\b/.test(text),'Measurable outcome']
  ])
  dimension('Innovation',[
    [9,/\b(predict\w*|remote|passive|digital twin|low.cost|reus\w*|automat\w*|real.time|simulat\w*|detect\w*|alternatives?|without|instead|non.contact)\b/.test(text)||strong('Whitespace')||strong('Moat'),'Alternative approach or differentiation'],
    [8,/\b(limited|rural|offline|small|miniature|low\w*|across|intermittent|vary\w*|varying|unseen|mixed|loose|different|missing|under|without|during)\b/.test(text),'Specific design constraint'],
    [8,row.trial||row.concept||row.brief,'Proposed concept or experiment']
  ])
  dimension('Scalability',[
    [5,strong('Market'),'High external market rating'],
    [5,/\b(fleet\w*|network\w*|assembly|teams?|companies|production|workshops?|cities|schools?|hospitals?|stations?|districts?|villages|suppliers?|factories|shops?|retailers?|businesses|routes?)\b/.test(text),'Multiple sites or market signal'],
    [8,/\b(every|per|daily|repeat\w*|across|batch\w*|monitor\w*|recurr\w*|weekly|each|cycles?|sessions?|trips?|tracking)\b/.test(text)||strong('Frequency'),'Repeat use'],
    [7,/\b(reus\w*|software|digital|automati\w*|data|maps?|models?|sensors?|low.cost|simulat\w*|platform|camera|app|logs?|records?|checklist|template)\b/.test(text),'Reusable method']
  ])
  return {parts,total:parts.reduce((sum,d)=>sum+d.value,0)}
}
if(typeof module!=='undefined') module.exports=potential
