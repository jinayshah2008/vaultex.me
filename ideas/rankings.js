'use strict';
// A small, reviewed selection lives alongside the live directory ranking.
const rankingProfiles={
  'project-wear':{
    short:'Predictive vehicle maintenance',cost:'₹5,000–15,000',difficulty:'Medium',demand:'Very high',
    buyer:'Fleet managers, garages and factory maintenance teams',revenue:'Sensor kit sales plus a monitoring subscription',
    idea:'Start with one bearing type. Flag deviations from its normal vibration, temperature and sound, then let a technician confirm the fault.',
    why:'A garage can check a warning against a known diagnosis. Measure missed faults and false alarms before asking a fleet to pay for alerts.',
    comparison:'Compare the retrofit with scheduled servicing and handheld monitoring. Can a small garage get useful warnings at a lower cost?',
    competitor:['SKF QuickCollect','https://www.skf.com/in/products/condition-monitoring-systems/basic-condition-monitoring-products/vibration-measurement/quickcollect-sensor'],
    evidence:['Honda and T-Hub','https://www.t-hub.co/honda-innovation-challenge-2-0','Honda’s challenge concerns easier after-sales service and maintenance. The sensor design is a Vaultex proposal.']
  },
  'project-vision':{
    short:'Automated assembly inspection',cost:'₹8,000–25,000',difficulty:'Medium',demand:'Very high',
    buyer:'Small manufacturers and automotive parts suppliers',revenue:'Equipment sales, installation and maintenance',
    idea:'Mount a camera above one fixture. Compare each assembly with a correct example and mark missing or misaligned components for an operator to inspect.',
    why:'Run the camera alongside manual checks. Track defect escapes, unnecessary rechecks and added seconds per part.',
    comparison:'Compare with an existing machine vision tool. Test whether a small supplier can change part types without an integrator.',
    competitor:['Cognex presence checks','https://docs.cognex.com/is_613/web/en/ezb/content/EasyBuilder/Inspect_PA_Pattern.htm'],
    evidence:['TVS Group challenge','https://india.innovation-challenge.sg/en/page/tvs-group-challenge-statement-en','TVS described a need to check part selection and assembly sequences with computer vision.']
  },
  'project-heat':{
    short:'Passive cabin thermal management',cost:'₹4,000–15,000',difficulty:'Medium',demand:'High',
    buyer:'Vehicle manufacturers, EV teams and interior suppliers',revenue:'Component sales or material licensing',
    idea:'Build trim samples with reflective layers, insulation and phase-change material. Compare them with the same panel without a treatment.',
    why:'The bench test is inexpensive. A supplier will also want evidence on weight, lifetime and cost before considering a new material.',
    comparison:'Compare the material with a sunshade and solar-control film. Keep sunlight and exposure time constant across samples.',
    competitor:['3M automotive films','https://www.3m.com/3M/en_US/p/c/films-sheeting/window/light-control/i/automotive/oem-tier/'],
    evidence:['Hyundai Innovation Challenge','https://hyundaiinnovationchallenge.com/','Hyundai lists passive heat regulation among its goals for smart interior materials.']
  },
  'project-range':{short:'EV range optimisation'},
  'project-feed':{short:'Automated assembly parts feeding'},
  'project-trim':{short:'Sustainable automotive composites'},
  'project-uptime':{short:'EV charging asset monitoring'},
  'project-road':{short:'Autonomous navigation on Indian roads'}
};
const guide=[
  ['icat',96,'Mechanical engineering and manufacturing','https://aspire.icat.in/challenges'],
  ['hy',95,'Vehicle efficiency, materials and automation'],
  ['ms',94,'Commercial mobility pilots'],
  ['oin',92,'Industrial hardware and manufacturing'],
  ['si',90,'Student prototypes and hardware challenges','https://www.sih.gov.in/'],
  ['ho',89,'Vehicle service and rider experience'],
  ['sae',87,'Student vehicle design and testing']
];
let rankScope='engineering';
const rankScopes={engineering:'Automotive + mechanical',automotive:'Automotive',mechanical:'Mechanical',all:'All ideas'};
function compareIdeas(a,b){
  return points(b)-points(a)||Number(scores.get(b.id).reviewed)-Number(scores.get(a.id).reviewed)||a.title.localeCompare(b.title)
}
function rankList(){
  return rows.filter(r=>rankScope==='all'||(rankScope==='engineering'?topicsFor(r).length:topicsFor(r).includes(rankScope))).sort(compareIdeas)
}
function projectFacts(id){
  const p=rankingProfiles[id];
  if(!p?.buyer)return '';
  return '<section class="block case"><h3>Project plan</h3><p>'+esc(p.idea)+'</p><dl>'+
    [['Target customers',p.buyer],['Revenue model',p.revenue],['Demand estimate',p.demand],['Difficulty',p.difficulty],['Prototype budget',p.cost]].map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+esc(b)+'</dd></div>').join('')+
    '</dl><p class="dim">Indicative bench prototype budget in INR. Check local prices before buying parts.</p>'+
    '<h3>What to compare</h3><p>'+esc(p.comparison)+'</p>'+external(p.competitor[1],esc(p.competitor[0])+' ↗')+
    '<h3>Industry context</h3><p>'+esc(p.evidence[2])+'</p>'+external(p.evidence[1],esc(p.evidence[0])+' ↗')+'</section>'
}
function weightList(){
  return '<div class="weights">'+potential.weights.map(([name,n])=>'<span>'+esc(name)+' <b>'+n+'%</b></span>').join('')+'</div>'
}
function lineArt(id){
  let bearing='<g class="roller">'+[0,45,90,135,180,225,270,315].map(a=>'<circle transform="rotate('+a+' 78 48)" cx="78" cy="20" r="6"/>').join('')+'</g>';
  const shapes={
    'project-wear':'<circle cx="78" cy="48" r="40"/><circle cx="78" cy="48" r="35"/><circle cx="78" cy="48" r="20"/><circle cx="78" cy="48" r="14"/>'+bearing+'<path d="M3 50h8l5-9 5 18 6-23 5 14h5m82 0h9l5-10 6 15 4-5h12"/>',
    'project-vision':'<path d="M26 66h104a10 10 0 1 1 0 20H26a10 10 0 0 1 0-20M58 12h40v20H58zM66 32v6h24v-6m-12-20V4M35 66V51h19v15m14 0V51h20v15m14 0V51h19v15"/><path d="m69 39-9 21m27-21 9 21" stroke-dasharray="3 4"/><path class="scanbeam" d="M63 48h30" stroke-width="4"/>'+[27,48,69,90,111,130].map(x=>'<circle cx="'+x+'" cy="76" r="4"/>').join(''),
    'project-heat':'<path d="M25 72H10v-7l8-11 23-5 19-16h36l26 17 20 5 5 17h-15m-22 0H47M50 50h62L93 38H63zm29-12v12"/><circle cx="36" cy="72" r="11"/><circle cx="121" cy="72" r="11"/><g class="heatline"><circle cx="26" cy="22" r="10"/><path d="M26 4v4m0 28v4M8 22h4m28 0h4M13 9l3 3m20 20 3 3m0-26-3 3M16 32l-3 3M62 23q-6-5 0-10t0-10m14 20q-6-5 0-10t0-10m14 20q-6-5 0-10t0-10"/></g>'
  };
  return '<svg class="diagram" viewBox="0 0 156 96" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(shapes[id]||'<path d="M17 76h120M28 66V44h16v22zm40 0V27h16v39zm40 0V12h16v54z"/>')+'</svg>'
}
function drawRankings(){
  items=rankList();
  $('#export').disabled=!items.length;
  const top=items.slice(0,3),lead=top[0];
  const picks=Object.keys(rankingProfiles).map(id=>cache.get(id)).filter(Boolean).sort(compareIdeas);
  $('#rankings').innerHTML='<div class="scope" role="group" aria-label="Ranking scope">'+Object.entries(rankScopes).map(([k,v])=>'<button data-scope="'+k+'" aria-pressed="'+(k===rankScope)+'">'+v+'</button>').join('')+
  '<span role="status">'+items.length+' ideas ranked</span></div>'+
  '<div class="podium">'+top.map((r,i)=>{
    const p=rankingProfiles[r.id];
    return '<article class="finalist" data-open="'+r.id+'"><div class="sketch"><span class="place">0'+(i+1)+'</span>'+lineArt(r.id)+button(r)+'</div>'+
    '<div class="bio"><div class="top">'+who(r.src[0])+rating(r)+'</div><h2><button>'+esc(r.title)+'</button></h2><p>'+esc(summary(r))+'</p>'+
    (p?.buyer?'<dl><div><dt>Prototype</dt><dd>'+esc(p.cost)+'</dd></div><div><dt>Buyers</dt><dd>'+esc(p.buyer)+'</dd></div></dl>':'')+
    '<button class="readplan">View details <span aria-hidden="true">↗</span></button></div></article>'
  }).join('')+'</div>'+
  (lead?'<div class="picknote"><div><h2>Why start with #1?</h2><p>'+esc(rankingProfiles[lead.id]?.why||lead.trial||scores.get(lead.id).parts.filter(d=>d.value).slice(0,2).map(d=>d.reason).join('. '))+'</p></div><button class="btn main" data-open="'+lead.id+'">See the breakdown</button></div>':'')+
  '<div class="rankpanels"><section><h2>Eight engineering ideas</h2><p>Compare the editorial shortlist. Select a bar to see the project and its scores.</p><div class="bench">'+
  picks.map((r,i)=>'<button data-open="'+r.id+'" class="'+(i<3?'best':'')+'"><span>'+esc(rankingProfiles[r.id].short)+'</span><b>'+points(r)+'</b><i><u style="width:'+points(r)+'%"></u></i></button>').join('')+
  '</div></section><section><h2>Where to look</h2><p>Editorial relevance to automotive and mechanical projects, scored out of 100.</p><div class="guide">'+guide.map(([k,n,fit,target])=>'<div><button data-source="'+k+'">'+mark(k)+'<span>'+esc(sources[k][0])+'<small>'+esc(fit)+'</small></span></button><b>'+n+'</b><a href="'+esc(target||sources[k][1])+'" target="_blank" rel="noopener noreferrer" aria-label="Visit '+esc(sources[k][0])+'">↗</a></div>').join('')+
  '</div></section></div><section class="method"><h2>How the ranking works</h2>'+weightList()+
  '<p>All ideas use the same six weights. Eight engineering ideas have editorial assessments. Other entries score on details in their briefs, such as named buyers, repeat use or a measurable experiment. Short briefs can score lower. Ties favour reviewed ideas, then alphabetical order.</p><p>Scores and prototype budgets are planning estimates. They do not predict sales, funding or success. The 81+ filter includes scores above 80.</p></section>';
}
