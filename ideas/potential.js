// These are prioritisation estimates, not measurements of market size or odds of success.
const weights = [
  ['Demand',25], ['Commercial potential',25], ['Innovation',20],
  ['Feasibility',15], ['Scalability',10], ['Prototype affordability',5]
]

// The reviewed comparison totals came from the project brief. The allocations below
// are editorial judgements. Each sum is computed, never used to filter the input.
const reviewed = {
  wear:[[24,24,18,14,10,4],[
    'A breakdown can take a vehicle out of service.',
    'Fleets and workshops can compare the price with lost operating time.',
    'A retrofit brings several signals together. Condition monitoring already exists.',
    'Recorded motor data makes a first trial practical. Road noise still needs testing.',
    'A workshop can repeat the same check across a fleet.',
    'A bench prototype can use a small set of sensors.'
  ]],
  vision:[[24,23,17,15,9,4],[
    'A missed fastener can force a batch of parts back through inspection.',
    'Suppliers can measure rework hours and price a station against the savings.',
    'The opportunity is low-cost setup for small batches in a mature vision market.',
    'A fixed camera and a known sample make errors easy to measure.',
    'Other stations can reuse the software but need lighting and fixture setup.',
    'A desktop test needs a camera, controlled light and a sample part.'
  ]],
  heat:[[23,22,19,13,9,4],[
    'Sun exposure heats vehicle trim even while the vehicle is parked.',
    'Manufacturers buy materials at volume but qualification takes time.',
    'A combined reflective and heat-storing layer offers an alternative to powered cooling.',
    'Sample tests are straightforward. Durability and weight need more work.',
    'The same material could work across multiple interior panels.',
    'Small samples keep the first comparison affordable.'
  ]],
  range:[[24,22,15,14,9,5],[
    'An inaccurate range reading disrupts trip planning.',
    'Fleets can measure missed trips. Existing dashboards are competing alternatives.',
    'The opportunity is local traffic and payload calibration.',
    'Recorded journeys support a test with unseen routes.',
    'Models can transfer across routes after vehicle calibration.',
    'Existing trip logs can support a software-only trial.'
  ]],
  feed:[[23,23,16,14,9,3],[
    'Feeding the wrong component creates rework.',
    'Factories can value fewer stoppages per shift.',
    'A keyed mechanism adds a physical check to work orders.',
    'A tabletop feeder can demonstrate both sorting and cycle time.',
    'The design can be reused with different chutes.',
    'A fixture and moving parts require fabrication.'
  ]],
  trim:[[22,21,18,13,9,3],[
    'Manufacturers are exploring alternatives to conventional cabin materials.',
    'There is a clear buyer but vehicle qualification is a long process.',
    'Plant fibre and removable construction can be tested together.',
    'A material sample is feasible. Production consistency remains uncertain.',
    'Trim designs can repeat across vehicles.',
    'Preparing comparable composites takes tooling.'
  ]],
  uptime:[[23,22,14,12,10,4],[
    'A charger can look available while it fails to deliver a session.',
    'Operators can compare recovered sessions with monitoring fees.',
    'The scope is detecting hidden failures in existing monitoring systems.',
    'Operators must supply reliable logs and fault labels.',
    'One service can cover many locations.',
    'A pilot can work with exported session records.'
  ]],
  road:[[23,20,18,10,9,3],[
    'Mixed traffic and unclear lane markings complicate navigation.',
    'Simulation tools have potential buyers in vehicle engineering teams.',
    'Locally representative scenes can expose gaps in conventional tests.',
    'Simulation is practical. Field performance needs separate validation.',
    'A scenario library can be reused across models.',
    'Data labelling and simulation add cost.'
  ]]
}
function potential(row) {
  const manual=reviewed[row.id?.replace(/^project-/,'')]
  if(row.id?.startsWith('project-')&&Array.isArray(manual)){
    const parts=weights.map(([name,max],i)=>({name,max,value:manual[0][i],reason:manual[1][i]}))
    return {parts,total:parts.reduce((n,p)=>n+p.value,0),reviewed:true}
  }
  const text=[row.title,row.desc,row.trial,row.concept,...row.tags||[]].join(' ').toLowerCase()
  const parts=[]
  const strong=k=>row.metrics?.some(([n,v,m])=>n.startsWith(k)&&v/m>=.7)
  const challenge=row.org&&!row.student||row.src.some(k=>['hy','ho','ms','oin','yc'].includes(k))
  const problem=/\b(costs?|faults?|lost|loss|errors?|fail\w*|wast\w*|overdue|miss\w*|worn|delays?|wrong|risk\w*|breakdown|defect\w*|expensive|struggle\w*|unreliable|damage|idle|wear)\b/.test(text)
  const audience=/\b(riders?|drivers?|operator\w*|workshops?|shops?|teams?|farmers?|workers?|schools?|patients?|students?|customers?|users?|technicians?|passengers?|hospitals?|businesses|manufacturers?|retailers?|suppliers?|staff|owners?|clinics?)\b/.test(text)
  const method=/\b(camera|sensor\w*|data|samples?|logs?|map|models?|tracking|scans?|app|records?|checklist|dashboard|qr|tools?|gauge|prototype|software|hardware|system|report\w*)\b/.test(text)
  const measure=/\b(measure\w*|compar\w*|costs?|hours?|minutes?|temperatures?|distance|efficiency|accuracy|rates?|time|throughput|delay\w*|errors?)\b/.test(text)
  const repeat=/\b(every|per|daily|repeat\w*|across|batch\w*|monitor\w*|recurr\w*|weekly|each|cycles?|sessions?|trips?|tracking)\b/.test(text)||strong('Frequency')
  const reusable=/\b(reus\w*|software|digital|automati\w*|data|maps?|models?|sensors?|low.cost|simulat\w*|platform|camera|app|logs?|records?|checklist|template)\b/.test(text)
  function dimension(checks) {
    const [name,max]=weights[parts.length]
    const hits=checks.filter(([,active])=>active)
    parts.push({name,max,value:hits.reduce((n,[v])=>n+v,0),reason:hits.map(x=>x[2]).join(' · ')||'Limited detail in this brief'})
  }
  dimension([
    [9,challenge||strong('Market'),'Published challenge or market signal'],
    [9,problem||strong('Pain')||strong('Severity'),'Problem or severity described'],
    [7,audience||row.org,'Audience or organisation identified']
  ])
  dimension([
    [8,row.org||/\b(companies|fleet\w*|suppliers?|business\w*|customers?|operators?|retailers?|manufacturers?|clinics?|hospitals?|factories|workshops?)\b/.test(text),'Possible customer'],
    [8,/\b(sales|price\w*|bill\w*|costs?|pay\w*|revenue|fees?|expensive|hours?|rework|downtime|wast\w*)\b/.test(text)||strong('Revenue'),'Economic signal'],
    [5,repeat,'Recurring need'],
    [4,/\b(subscription|licensing|paid|invoices?|payouts?|contracts?|rentals?|purchase\w*)\b/.test(text)||strong('Market'),'Payment or market signal']
  ])
  dimension([
    [8,/\b(predict\w*|remote|passive|digital twin|low.cost|reus\w*|real.time|simulat\w*|detect\w*|alternatives?|without|instead|non.contact)\b/.test(text)||strong('Whitespace')||strong('Moat'),'Different approach'],
    [6,/\b(limited|rural|offline|small|miniature|low\w*|intermittent|vary\w*|unseen|mixed|loose|different|missing|under|during)\b/.test(text),'Design constraint'],
    [6,row.trial||row.concept||row.brief,'Proposed concept or experiment']
  ])
  dimension([
    [5,row.trial||row.brief||strong('Feasibility'),'Test plan or feasibility estimate'],
    [5,method,'Implementation method'],[5,measure,'Measurable outcome']
  ])
  dimension([
    [4,strong('Market')||/\b(fleet\w*|network\w*|assembly|teams?|companies|production|workshops?|cities|schools?|hospitals?|stations?|districts?|villages|suppliers?|factories|shops?|retailers?|businesses|routes?)\b/.test(text),'Multiple sites or market signal'],
    [3,repeat,'Repeat use'],[3,reusable,'Reusable method']
  ])
  dimension([
    [3,/\b(mock\w*|samples?|tabletop|low.cost|replay|recorded|existing|simulat\w*|spreadsheets?)\b/.test(text),'Small trial possible'],
    [2,/\b(logs?|software|checklist|template|simulation|recorded|photos?|datasets?)\b/.test(text),'Can start with digital materials']
  ])
  return {parts,total:parts.reduce((n,d)=>n+d.value,0),reviewed:false}
}
potential.weights=weights
if(typeof module!=='undefined')module.exports=potential
