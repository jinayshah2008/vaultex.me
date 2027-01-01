'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const {rows,sources,cats,questions}=ATLAS;
Object.assign(sources,Innovation.sources);
rows.push(...Innovation.rows);
const scores=new Map(rows.map(r=>[r.id,potential(r)]));
const points=r=>scores.get(r.id).total;
const high=$('#high'),latest=$('#latest');
const originalCount=rows.length;
let lastAdded='',latestOnly=false;
let field='';
function topicsFor(r){
  const text=[r.title,...r.tags||[],r.topic,r.src.some(k=>['ms','hy','ho','icat'].includes(k))?'automotive':''].join(' ');
  return [
    /\b(auto(motive|mobile)?|vehicles?|cars?|evs?|scooters?|motors?|buses|rickshaws?|two.wheelers?|trucks?|trucking|chargers?|driv(ing|er|ers)|tyres?)\b/i.test(text)?'automotive':'',
    /\b(mechanical|machinery|motors?|bearings?|gearboxes|gearbox|actuators?|pumps?|pumping|manufactur\w*|tooling|railway (track|components?)|suspension|gears?|engines?|fixtures?|tractors?)\b/i.test(text)?'mechanical':''
  ].filter(Boolean)
}
const sixKeys=['pain','biz','pp','ps','seed','yc'];
let sixCount=rows.filter(r=>r.src.some(k=>sixKeys.includes(k))).length;
const paletteMenu=$('.palette');
const paletteButtons=$$('.swatches button');
function palette(name){
  if(!paletteButtons.some(b=>b.dataset.palette===name))name='electric';
  document.documentElement.dataset.palette=name;
  paletteButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.palette===name)));
  $('meta[name="theme-color"]').content=getComputedStyle(document.documentElement).getPropertyValue('--paper').trim()||'#efeae6';
}
paletteButtons.forEach(button=>button.onclick=()=>{
  palette(button.dataset.palette);
  try{localStorage.setItem('atlas-palette',button.dataset.palette)}catch{}
  paletteMenu.open=false;
  paletteMenu.querySelector('summary').focus();
});
document.addEventListener('click',e=>{if(!paletteMenu.contains(e.target))paletteMenu.open=false});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&paletteMenu.open){paletteMenu.open=false;paletteMenu.querySelector('summary').focus()}
});
const toggleTheme=$('#theme');
function setTheme(mode){const dark=mode==='dark';document.documentElement.dataset.theme=mode;toggleTheme.setAttribute('aria-pressed',String(dark));toggleTheme.title=dark?'Switch to light mode':'Switch to dark mode';palette(document.documentElement.dataset.palette)}
try{document.documentElement.dataset.palette=localStorage.getItem('atlas-palette')||'electric'}catch{}
setTheme(document.documentElement.dataset.theme);
toggleTheme.onclick=()=>{let mode=document.documentElement.dataset.theme==='dark'?'light':'dark';setTheme(mode);try{localStorage.setItem('atlas-1-theme',mode)}catch{}};

const paths={
compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16.5 7.5l-3 6-6 3 3-6z',
save:'M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z',
layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
download:'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
search:'M18.5 10.5a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM16.5 16.5 22 22',
close:'M6 6l12 12M18 6 6 18',down:'m6 9 6 6 6-6',
globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20',
shuffle:'M3 6h2c6 0 7 12 13 12h3M3 18h2q2 0 4-3m6-6q1.5-3 4-3h2m-3-3 3 3-3 3m0 6 3 3-3 3',
sort:'M3 5h13M3 11h9M3 17h5M18 10v10m-3-3 3 3 3-3',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
list:'M8 5h13M8 12h13M8 19h13M3 5h.6M3 12h.6M3 19h.6',
filter:'M3 6h5m4 0h9M3 18h10m4 0h4M8 3v6h4V3ZM13 15v6h4v-6Z',
H:'M20 13.5 12 21 3.7 13A6 6 0 0 1 12 4.5 6 6 0 0 1 21.5 11M2 12h5l2.3-4 3.3 8 2.5-5 1.3 2H22',
F:'M4 7h15a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6q0-2 2-2l12-2v5m4 5h-5a2 2 0 0 0 0 4h5',
T:'m7 7-5 5 5 5m10-10 5 5-5 5m-3-14-4 18',
E:'m1 9 11-5 11 5-11 5-11-5M5 11v6q7 5 14 0v-6M22 10v6',
B:'M3 7h18a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1ZM8 7V4q0-1 1-1h6q1 0 1 1v3M2 12q10 5 20 0M12 13v3',
R:'M3 7h18l-1 13q0 1-1 1H5q-1 0-1-1ZM8 10V6a4 4 0 1 1 8 0v4',
M:'M5 18H2V5h13v13H9m6-9h4l3 5v4h-2m-5 0h1M9 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0m11 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
J:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-1a6 5 0 0 1 6-5h4a6 5 0 0 1 6 5v1',
L:'M3 10l9-8 9 8v10q0 1-1 1h-5v-8H9v8H4q-1 0-1-1Z',
A:'M5 3v6a3 3 0 0 0 6 0V3M8 3v18M19 3Q14 5 15 14h4m0-11v18',
N:'M5 19q-6-13 7-13 5 0 9-4 2 19-11 18l-5-1ZM3 22l12-12',
G:'m2 8 10-5 10 5H2ZM5 11v7m5-7v7m4-7v7m5-7v7M2 21h20',
S:'m12 2 9 4v5q0 7-9 11-9-4-9-11V6ZM8 12l3 3 5-6',
D:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
C:'M3 4h18v16H3ZM10 8l6 4-6 4Z',
P:'M20 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0M8 19l-2 3m10-3 2 3M12 7v5l3 1',
V:'M2 13 10 9V4a2 2 0 0 1 4 0v5l8 4v2l-8-1v4l2 2v1l-4-1-4 1v-1l2-2v-4l-8 1Z'};
const colors={H:['#c64362','#ffe9f0'],F:['#047c63','#d9f8ed'],T:['#6540d9','#eee8ff'],E:['#295fc8','#e5efff'],B:['#805226','#ffefda'],R:['#bf6215','#fff0dd'],M:['#027c92','#dcf5fa'],J:['#5856bd','#eceafe'],L:['#b74937','#ffeee9'],A:['#8c6715','#fff3cf'],N:['#38804a','#e2f6df'],G:['#345cb3','#e3edff'],S:['#345572','#e2edf6'],D:['#5263b6','#e4ebff'],C:['#b03c90','#fae3f2'],P:['#ae503f','#ffebe0'],V:['#087999','#e1f4ff']};
const brands={icat:['I','#2D5652'],hy:['H','#0C2C47'],ms:['M','#30668b'],oin:['O','#397369'],ho:['H','#ad4235'],sae:['S','#86520a'],rz:['R','#2759e8'],fx:['F','#272e27'],pp:['P','#222535'],biz:['B','#237558'],yc:['Y','#fb6516'],ps:['P','#6f45e8'],seed:['S','#127f82'],rd:['r','#f34a0c'],si:['SI','#234c99'],in:['i','#ec771a'],pain:['P','#008c8d']};
const icon=(key,n=18)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>';
$$('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i,({down:16,search:20,close:18})[i.dataset.i]||18));
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const cache=new Map(rows.map(r=>[r.id,r]));
const read=(key,d)=>{try{return JSON.parse(localStorage.getItem('atlas-1-'+key))??d}catch{return d}};
const saved=new Set(read('saved',[]).filter(id=>cache.has(id)||/^d[a-f0-9]{24}$/.test(id))), notes=read('notes',{});
let view=read('view','grid'),tab='explore',cat='',page=1,items=[],currentId='',timer,rowsPer=18,search=$('#q'),src=$('#source'),region=$('#region'),sort=$('#sort'),modal=$('#detail');
const persist=(k,v)=>{try{localStorage.setItem('atlas-1-'+k,JSON.stringify(v));return true}catch{return false}};
function toast(t){clearTimeout(timer);$('#toast').textContent=t;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,2700)}
const countSource=k=>rows.reduce((n,r)=>n+r.src.includes(k),0);
const options=(o,defaultText)=>'<option value="">'+defaultText+'</option>'+Object.entries(o).map(([k,t])=>'<option value="'+k+'">'+esc(t)+'</option>').join('');
const filterLabels={seven:'7 innovation sites',six:'6 startup sites',...Object.fromEntries(Object.entries(sources).map(([k,v])=>[k,v[0]]))};src.innerHTML=options(filterLabels,'All sources');
$('#catSel').innerHTML=options(cats,'All categories');
const badge=c=>'<span class="badge" style="--accent:'+colors[c][0]+';--tint:'+colors[c][1]+'">'+icon(c,19)+'</span>';
const category=c=>'<span class="category" style="--accent:'+colors[c][0]+'">'+badge(c)+esc(cats[c])+'</span>';
const mark=k=>'<span aria-hidden="true" class="mark '+k+'" style="--brand:'+brands[k][1]+'">'+brands[k][0]+'</span>';
const who=k=>'<span class="who">'+mark(k)+'<span>'+esc(sources[k][0])+'</span></span>';
const india='<span class="country"><span class="flag"></span>India</span>';
const button=r=>'<button class="book" data-save="'+r.id+'" aria-label="'+(saved.has(r.id)?'Unsave':'Save')+' problem" title="'+(saved.has(r.id)?'Remove from saved':'Save problem')+'" aria-pressed="'+saved.has(r.id)+'">'+icon('save',20)+'</button>';
const norm=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const searchable=r=>norm([r.title,r.desc,rankingProfiles[r.id]?.short,rankingProfiles[r.id]?.buyer,rankingProfiles[r.id]?.idea,rankingProfiles[r.id]?.revenue,...topicsFor(r),r.trial,r.brief?.[0],cats[r.c],r.ref,r.org,r.topic,r.concept,...r.src.map(k=>sources[k][0]),...r.terms||[],...r.tags||[],...r.refs||[],r.india?'India':'',r.src.includes('yc')?'YC':'',r.src.includes('si')?'SIH':'',r.src.includes('rd')?'Reddit':'',r.src.includes('rz')?'Razorpay':''].join(' '));
const index=new Map(rows.map(r=>[r.id,searchable(r)]));
const rating=r=>'<span class="potential '+(points(r)>80?'strong':'')+'" title="Estimated potential" aria-label="Potential '+points(r)+' out of 100">'+(points(r)>80?'✦ ':'')+points(r)+'<small>/100</small></span>';
function breakdown(r){
  const {parts}=scores.get(r.id);
  return '<div class="block estimate"><div class="scoreline"><h3>Estimated potential</h3>'+rating(r)+'</div><div class="metrics">'+parts.map(d=>'<div><div class="scoreline"><b>'+d.name+'</b><span>'+d.value+'/'+d.max+'</span></div><div class="meter"><div style="width:'+100*d.value/d.max+'%"></div></div><small>'+esc(d.reason)+'</small></div>').join('')+'</div><p class="dim">'+(scores.get(r.id).reviewed?'Editorial assessment':'Automated assessment based on the available brief')+'. Points reflect the six weights in the ranking. A score is not a probability of success.</p></div>'
}
const summary=r=>r.desc||r.org+' · '+r.ref;
function render(){
$('#nSaved').hidden=!saved.size;$('#nSaved').textContent=saved.size;
$('#export').disabled=tab!=='sources'&&!items.length;
if(tab==='sources')return;
if(tab==='rankings')return drawRankings();
const words=norm(search.value).split(' ').filter(Boolean);
const highOnly=high.getAttribute('aria-pressed')==='true';
latest.hidden=tab!=='explore'||!lastAdded;
latest.setAttribute('aria-pressed',String(latestOnly));
$$('[data-field]').forEach(b=>b.setAttribute('aria-pressed',String(field===b.dataset.field)));
let base=rows.filter(r=>(!latestOnly||!lastAdded||r.added===lastAdded)&&(!highOnly||points(r)>80)&&(!field||topicsFor(r).includes(field))&&(tab!=='saved'||saved.has(r.id))&&(!src.value||(src.value==='seven'?r.src.some(k=>Innovation.group.includes(k)):src.value==='six'?r.src.some(k=>sixKeys.includes(k)):r.src.includes(src.value)))&&(!region.value||Boolean(r.india)===(region.value==='in'))&&words.every(w=>index.get(r.id).includes(w)||norm(notes[r.id]||'').includes(w)));
let counts={};for(const r of base)counts[r.c]=(counts[r.c]||0)+1;
items=base.filter(r=>!cat||cat===r.c);
if(!sort.value)items.sort(compareIdeas);
if(sort.value==='new')items.sort((a,b)=>(b.added||'').localeCompare(a.added||''));
if(sort.value==='az')items.sort((a,b)=>a.title.localeCompare(b.title));
if(sort.value==='cat')items.sort((a,b)=>cats[a.c].localeCompare(cats[b.c])||a.title.localeCompare(b.title));
if(sort.value==='source')items.sort((a,b)=>sources[a.src[0]][0].localeCompare(sources[b.src[0]][0])||a.title.localeCompare(b.title));
if(sort.value==='score')items.sort((a,b)=>Number(Boolean(b.rate))-Number(Boolean(a.rate))||(a.kind||'').localeCompare(b.kind||'')||(b.rate||0)-(a.rate||0));
$('#cats').innerHTML=['',...Object.keys(cats)].map(c=>'<button data-cat="'+c+'" class="'+(cat===c?'active':'')+'" aria-pressed="'+(cat===c)+'">'+icon(c||'grid')+esc(cats[c]||'All categories')+'<small>'+(c?counts[c]||0:base.length)+'</small></button>').join('');
$('#catSel').value=cat;
$('#sortname').textContent=sort.selectedOptions[0].text;
$('#current').textContent=cats[cat]||(tab==='saved'?'Saved problems':search.value?'Search results':'All problems');
$('#total').textContent=items.length;
$('#erase').hidden=!search.value;$('kbd').hidden=!!search.value;
$('#export').disabled=$('#lucky').disabled=!items.length;
$('#grid').setAttribute('aria-pressed',view==='grid');$('#list').setAttribute('aria-pressed',view==='list');
const chips=[['latest',latestOnly&&lastAdded&&'Added '+niceDate(lastAdded)],['high',highOnly&&'81+'],['field',field],['query',search.value],['source',src.value&&filterLabels[src.value]],['region',region.value&&region.selectedOptions[0].text],['cat',cats[cat]]].filter(x=>x[1]);
$('#filters').innerHTML=chips.length?chips.map(([k,l])=>'<button data-reset="'+k+'">'+esc(l.slice(0,50))+icon('close',14)+'</button>').join('')+'<button class="textlink" data-reset="all">Clear all</button>':'';
rowsPer=view==='grid'?18:30;
const n=Math.ceil(items.length/rowsPer);page=Math.min(page,n||1);
const part=items.slice((page-1)*rowsPer,page*rowsPer),box=$('#cards');
box.className=view;
let origin=r=>src.value==='fx'?'fx':r.src[0];
if(!items.length){
let blank=tab==='saved'&&!saved.size,zero=src.value==='pain'&&!countSource('pain');
box.innerHTML='<div class="empty">'+icon(blank?'save':'search',32)+'<h2>'+(blank?'Your saved list is empty':zero?'No public PainMap records':'No matching problems')+'</h2><p>'+(blank?'Use the bookmark on a problem to keep it here.':zero?coverage.pain:'Try another keyword or clear your filters.')+'</p>'+(blank?'<a href="#explore" class="textlink">Browse problems</a>':'<button class="btn" data-reset="all">Clear filters</button>')+'</div>';
}else if(view==='grid')box.innerHTML=part.map(r=>'<article class="card tone-'+(r.c==='M'?'aqua':r.c==='D'?'gold':r.c==='A'?'mint':'paper')+'" data-open="'+r.id+'"><div class="top">'+category(r.c)+button(r)+'</div><h3><button>'+esc(r.title)+'</button></h3><p>'+esc(summary(r))+'</p><div class="bottom">'+who(origin(r))+(sort.value==='score'&&r.rate?'<span class="country">Source '+r.rate+'/100</span>':rating(r))+'</div></article>').join('');
else box.innerHTML='<div class="twrap"><table><thead><tr><th>Problem</th><th>Category</th><th>Source</th><th>Save</th></tr></thead><tbody>'+part.map(r=>'<tr data-open="'+r.id+'"><td><button class="problem">'+esc(r.title)+'</button> '+rating(r)+(sort.value==='score'&&r.rate?' · '+r.rate+'/100':'')+'</td><td>'+category(r.c)+'</td><td>'+who(origin(r))+'</td><td>'+button(r)+'</td></tr>').join('')+'</tbody></table></div>';
let pages='';for(let i=1;i<=n;i++){if(i===1||i===n||Math.abs(i-page)<=1)pages+='<button data-page="'+i+'" '+(page===i?'aria-current="page"':'')+'>'+i+'</button>';else if(i===page-2||i===page+2)pages+='<span>…</span>'}
$('#pagination').innerHTML=n<2?'':'<button data-page="'+(page-1)+'" '+(page===1?'disabled':'')+'>Prev</button>'+pages+'<button data-page="'+(page+1)+'" '+(page===n?'disabled':'')+'>Next</button>';
}
function external(url,t){return '<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+t+'</a>'}
function route(){
tab=['#sources','#saved','#rankings'].includes(location.hash)?location.hash.slice(1):'explore';
$$('nav a').forEach(a=>{a.classList.toggle('active',a.dataset.tab===tab);if(a.dataset.tab===tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
showHeading();clear('all',location.hash==='#latest');window.scrollTo(0,0)
}
function showHeading(){
let sourcepage=tab==='sources';
$('#rankings').hidden=tab!=='rankings';$('#library').hidden=sourcepage||tab==='rankings';$('#sources').hidden=!sourcepage;
$('#headline').innerHTML=({explore:'Problems worth <br><em>solving</em>',rankings:'Top three <em>ideas</em>',saved:'Saved problems',sources:'Source coverage'})[tab]+'<span>.</span>';
$('#sub').innerHTML=({explore:'<strong>'+rows.length+' ideas</strong> <b>·</b> '+Object.keys(cats).length+' categories <b>·</b> <a href="#sources">'+Object.keys(sources).length+' sources</a>',saved:'Your bookmarks and notes stay in this browser. Export a copy to keep them.',rankings:'Compare automotive and mechanical ideas together, or rank the whole directory. Scores are estimates out of 100.',sources:esc(checkSummary())})[tab];
if(sourcepage)$('#sources').innerHTML='<div class="info"><div><h2>Seven innovation sites</h2><p>Browse industry challenges, design competitions and project ideas. Check the original page for current dates.</p></div><button data-source="seven" class="btn main">Browse innovation</button></div><div class="info"><div><h2>Six startup sites</h2><p>Browse '+sixCount+' entries from PainMap, Biz Ideas, The Pain Points Project, Problem Sight, SeedAngels and Y Combinator.</p></div><button data-source="six" class="btn main">View all '+sixCount+'</button><small>Only public listings are included. If a site is unavailable, its previous entries stay here. Counts can overlap across sources.</small></div>'+Object.entries(sources).map(([k,[name,url,desc]])=>'<article class="sourcebox"><div class="srctop"><h2>'+mark(k)+esc(name)+'</h2><span class="count">'+countSource(k)+'</span></div>'+sourceStatus(k)+'<p>'+esc(coverage[k]||desc)+'</p><div class="bottom">'+(countSource(k)?'<button class="textlink" data-source="'+k+'">View problems</button>':'')+external(url,'Original site')+'</div></article>').join('');
}
function clear(k='all',keepLatest=false){
if(k==='latest'||k==='all'){
  latestOnly=keepLatest;
  if(!keepLatest&&location.hash==='#latest')history.replaceState(null,'','#explore');
}
if(k==='all'||k==='high')high.setAttribute('aria-pressed','false');if(k==='all'||k==='field')field='';if(k==='all'||k==='cat')cat='';if(k==='all'||k==='query')search.value='';if(k==='all'||k==='source')src.value='';if(k==='all'||k==='region')region.value='';if(k==='all')sort.value='';page=1;render()}
function related(r){
let tokens=t=>norm(t).split(' ').filter(v=>v.length>3&&!/^(about|from|with|this|their|what|have|need|when|using|that|into|across|more|online|other|people|find|where|through|making|they|before|between|after|time|could|without|over|still|each)$/.test(v));
let kws=new Set(tokens(r.title+' '+r.desc));let score=x=>Number(r.c===x.c)*5+Number(r.topic&&x.topic===r.topic||false)*10+tokens(x.title).filter(s=>kws.has(s)).length*3+tokens(x.desc).filter(s=>kws.has(s)).length;
return rows.filter(x=>x.id!==r.id).map(x=>[x,score(x)]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(a=>a[0])
}
function openProblem(id){
const r=cache.get(id);currentId=id;
const chips=[r.added?'Added '+niceDate(r.added):'',r.india?'India':'',r.student?'Open theme':'',r.ref,...r.tags||[],...r.refs||[]].filter(Boolean);
let links=r.src.map(k=>external(k==='rz'?sources.rz[1]:r.link||sources[k][1],who(k))).join('');
if(r.git)links+=external(r.git,'GitHub listing');
const extra=r.brief?'<div class="block"><h3>Concept · '+esc(r.brief[0])+'</h3><p>'+esc(r.brief[1])+' &nbsp;·&nbsp; '+esc(r.brief[2])+'</p><p class="dim">Time and capital estimates from Fixed Your Itch. These projections are unverified.</p></div>':r.archive?'<div class="block"><h3>Hackathon archive</h3>'+r.archive.map(([id,type,n,date])=>'<p><b>'+esc(id)+'</b> · '+esc(type)+' · '+esc(n)+' submissions'+(date?'<br>Closed '+esc(date):'')+'</p>').join('')+'</div>':'';
const score=r.rate?'<div class="block"><div class="scoreline"><h3>'+esc(r.kind)+' · '+(r.topic?'Biz Ideas':'Fixed Your Itch')+'</h3><span class="scorenum">'+r.rate+'<small>/100</small></span></div>'+(r.metrics?'<div class="metrics">'+r.metrics.map(([a,v,m])=>'<div><div class="scoreline"><span>'+esc(a)+'</span><span>'+v+'/'+m+'</span></div><div class="meter"><div style="width:'+v/m*100+'%"></div></div></div>').join('')+'</div>':'<p><b>'+esc(r.topic)+'</b></p><p>'+esc(r.concept)+'</p>')+'</div>':'';
$('#inner').innerHTML='<div class="dhead">'+category(r.c)+button(r)+'<button class="close" aria-label="Close details" data-close>'+icon('close',22)+'</button></div><h2>'+esc(r.title)+'</h2>'+(r.desc?'<p>'+esc(r.desc)+'</p>':'')+(r.org&&!r.desc.includes(r.org)?'<p class="metadata"><b>Challenge from</b> '+esc(r.org)+'</p>':'')+'<div class="tagrow">'+chips.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div><div class="dfoot">' +links+'</div>'+projectFacts(id)+(r.trial?'<div class="block"><h3>First experiment</h3><p>'+esc(r.trial)+'</p><p class="dim">A Vaultex idea inspired by '+esc(r.topic)+'. Check the source for current calls.</p></div>':'')+breakdown(r)+score+extra+'<div class="block"><h3>Question to explore</h3><p>'+esc(questions[r.c])+'</p></div><label class="ntitle" for="notes">My notes <small id="noteStatus">Stored in this browser</small></label><textarea id="notes" maxlength="8000" placeholder="Write your idea, a question, or a first step…">'+esc(notes[id]||'')+'</textarea><div class="related"><h3>Related problems</h3>'+related(r).map(x=>'<button data-open="'+x.id+'">'+badge(x.c)+esc(x.title)+'</button>').join('')+'</div>';
if(!modal.open)modal.showModal();modal.scrollTop=0;$('.close').focus({preventScroll:true});
$('#notes').oninput=e=>{notes[id]=e.target.value;if(!notes[id])delete notes[id];$('#noteStatus').textContent=persist('notes',notes)?'Saved in this browser':'Storage unavailable'};
}
function toggle(id,btn){
let remove=saved.has(id);if(remove)saved.delete(id);else saved.add(id);
let ok=persist('saved',[...saved]);render();
if(modal.open){btn.outerHTML=button(cache.get(id));$('.dhead .book').focus({preventScroll:true});if(!ok)$('#noteStatus').textContent='Storage unavailable'}
else{toast(!ok?'Storage unavailable. Export to keep changes.':remove?'Removed from saved':'Saved to this browser');$('[data-save="'+id+'"]')?.focus({preventScroll:true})}
}
function csvCell(v){let t=String(v??'');return '"'+(/^[\s]*[=+@-]/.test(t)?"'":'')+t.replaceAll('"','""')+'"'}
function exportCSV(dataset){
const data=[['Category','Problem','Summary','Source','Region','Reference','Organization','Challenge IDs','Tags','Rating type','Rating /100','Source measures','Opportunity','Proposed direction','Original links','Saved','My notes','Question to explore','Concept name','Time estimate (Fixed Your Itch)','Capital estimate (Fixed Your Itch)','Archive submissions and deadlines','Date added','Vaultex potential /100',...potential.weights.map(([n,w])=>n+' /'+w),'First experiment','Assessment','Prototype estimate','Target customers','Revenue model','Industry reference','Comparison'],...dataset.map(r=>[cats[r.c],r.title,r.desc,r.src.map(k=>sources[k][0]).join(' / '),r.india?'India':'Other / global',r.ref,r.org,r.refs?.join(', '),r.tags?.join(', '),r.kind,r.rate,r.metrics?.map(([k,v,m])=>k+' '+v+'/'+m).join(' | '),r.topic,r.concept,[...r.src.map(k=>k==='rz'?sources.rz[1]:r.link||sources[k][1]),r.git].filter(Boolean).join(' '),saved.has(r.id)?'Yes':'No',notes[r.id],questions[r.c],r.brief?.[0],r.brief?.[1],r.brief?.[2],r.archive?.map(x=>x.filter(Boolean).join(' / ')).join(' | '),r.added,points(r),...scores.get(r.id).parts.map(d=>d.value),r.trial,scores.get(r.id).reviewed?'Editorial':'Automated',rankingProfiles[r.id]?.cost,rankingProfiles[r.id]?.buyer,rankingProfiles[r.id]?.revenue,rankingProfiles[r.id]?.evidence?.[1],rankingProfiles[r.id]?.competitor?.[1]])];
return '\uFEFF'+data.map(r=>r.map(csvCell).join(',')).join('\r\n')
}
function download(){
let dataset=tab==='sources'?rows:items;let file=new Blob([exportCSV(dataset)],{type:'text/csv;charset=utf-8;'});let a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='problem-atlas-'+dataset.length+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('Exported '+dataset.length+' entries')
}
document.addEventListener('click',e=>{
const el=e.target.closest('button,[data-open]');if(!el)return;
const d=el.dataset;
if(d.scope&&Object.hasOwn(rankScopes,d.scope)){
  rankScope=d.scope;drawRankings();$('[data-scope="'+rankScope+'"]').focus({preventScroll:true});return
}
if(d.save)return toggle(d.save,el);
if('close' in d)return modal.close();
if('reset' in d)return clear(d.reset);
if('cat' in d){cat=d.cat;page=1;render();if($('.rhead').getBoundingClientRect().top<0)$('.rhead').scrollIntoView();return}
if(d.source){history.pushState(null,'','#explore');route();src.value=d.source;render();return}
if(d.page){page=+d.page;render();$('.rhead').scrollIntoView();return}
if(el.closest('[data-open]'))openProblem(el.closest('[data-open]').dataset.open)
});
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
modal.onclose=()=>{if(search.value)render();currentId=''};
latest.onclick=()=>{
  latestOnly=!latestOnly;
  history.replaceState(null,'',latestOnly?'#latest':'#explore');
  page=1;render()
};
high.onclick=()=>{high.setAttribute('aria-pressed',String(high.getAttribute('aria-pressed')!=='true'));page=1;render()};
$$('[data-field]').forEach(b=>b.onclick=()=>{field=field===b.dataset.field?'':b.dataset.field;page=1;render()});
$('#lucky').onclick=()=>{if(items.length)openProblem(items[Math.floor(Math.random()*items.length)].id)};
$('#lucky').title='Open a random matching problem';
$('#export').onclick=download;
$('#erase').onclick=()=>{clear('query');search.focus()};
$('#catSel').onchange=e=>{cat=e.target.value;page=1;render()};
[sort,region,src].forEach(el=>el.onchange=()=>{page=1;render()});
search.oninput=()=>{page=1;render()};
['grid','list'].forEach(v=>$('#'+v).onclick=()=>{view=v;persist('view',v);page=1;render()});
document.addEventListener('keydown',e=>{if(modal.open||tab==='sources'||tab==='rankings'||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='/'&&document.activeElement!==search){e.preventDefault();search.focus()}if(e.key==='Escape'&&document.activeElement===search){clear('query');search.blur()}});


let feed=null,lastRead=0;
const niceDate=(t,time=false)=>new Date(t).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',...(time?{hour:'2-digit',minute:'2-digit'}:{timeZone:'UTC'})});
const coverage={
rz:'Featured questions on Razorpay and the shared Fixed Your Itch collection. Some submissions are private.',
fx:'Public briefs from the Fixed Your Itch archive. Each overlapping Razorpay problem counts once.',
pp:'Public cards and the visible text of locked previews. Match the entry number on the original page.',
biz:'Published customer complaints. Several can point to one opportunity, so each distinct problem is kept.',
ps:'Community requests and product ideas from the public post sitemap.',
seed:'Only public examples are visible here. The rest of the problem library requires sign-in.',
yc:'Requests for Startups from public YC batches. These describe investor interests.',
rd:'Public requests from r/SomebodyMakeThis. If Reddit limits the direct feed, search results supplement it and can lag behind new posts.',
in:'Topics from the Startup India Idea Bank and its published booklet.',
si:'Public hackathon challenges from two community archives. Repeated challenges and open themes share one entry.',
pain:'Individual problems listed in the public sitemap. Category headings are excluded.'
};
function sourceStatus(k){
  const s=feed?.status?.[k];
  if(!s)return '<small class="check">Showing the original collection</small>';
  const label=s.via==='index'?'Public index · '+niceDate(s.last):{curated:'Awaiting first daily check',failed:'Unavailable',ok:'Checked',partial:'Limited coverage',empty:'No public listings'}[s.state];
  const suffix=s.state==='failed'?(s.last?'Last read '+niceDate(s.last):'Retry on next check'):
    (s.added?s.added+' added':s.state==='empty'?'':'No new entries');
  return '<small class="check '+s.state+'">'+esc(label)+(s.found?' · '+esc(s.found)+' checked':'')+(suffix?' · '+esc(suffix):'')+'</small>'
}
function checkSummary(){
  if(!feed)return 'Daily checks run in the cloud. Showing the original collection while the latest data is unavailable.';
  const states=Object.values(feed.status),unavailable=states.filter(s=>s.state==='failed').length;
  return 'Last check '+niceDate(feed.checked,true)+' · '+states.length+' sources · '+states.reduce((n,s)=>n+s.added,0)+' added'+(unavailable?' · '+unavailable+' unavailable':'')+'. Daily checks run in the cloud.'
}
function validRow(r){
  if(!r||!/^d[a-f0-9]{24}$/.test(r.id)||!Array.isArray(r.src)||!r.src.length||
      !r.src.every(k=>Object.hasOwn(sources,k))||!Object.hasOwn(cats,r.c)||!/^\d{4}-\d\d-\d\d$/.test(r.added))return false;
  if(typeof r.title!=='string'||typeof r.desc!=='string'||(r.refs&&!Array.isArray(r.refs)))return false;
  if(!Object.keys(r).every(x=>['id','title','desc','c','src','link','india','ref','refs','org','added'].includes(x)))return false;
  const u=new URL(r.link);
  return !u.username&&!u.password&&(r.src.some(k=>new URL(sources[k][1]).origin===u.origin)||
    (r.src.includes('oin')&&Innovation.partner(r.link))||
    (r.src.includes('si')&&r.link==='https://github.com/AL-PARITOSH/sih2025PS'))
}
function useFeed(data){
  if(data?.version!==1||!Number.isFinite(Date.parse(data.checked))||feed&&feed.checked>=data.checked||
    !Array.isArray(data.rows)||!data.rows.every(validRow)||!Object.keys(sources).every(k=>{
      const s=data.status?.[k];if(!s&&Object.hasOwn(Innovation.sources,k))return true;return s&&['ok','partial','failed','empty','curated'].includes(s.state)&&Number.isSafeInteger(s.added)
    }))return;
  // Never replace an intact browser archive with a newer but truncated feed.
  const ids=new Set(data.rows.map(r=>r.id));
  if(ids.size!==data.rows.length||feed?.rows.some(r=>!ids.has(r.id)))return;
  const publicRows=data.rows.filter(r=>!Innovation.skipTopic(r.src[0],r.title));
  if(data.total!==undefined&&data.total!==originalCount+publicRows.length)return;
  const seen=new Set(cache.keys()),newRows=[];
  for(const r of data.rows)if(!seen.has(r.id)&&(!Innovation.skipTopic(r.src[0],r.title)||saved.has(r.id)||notes[r.id])){seen.add(r.id);newRows.push(Innovation.expand(r))}
  feed=data;
  lastAdded=publicRows.reduce((day,r)=>r.added>day?r.added:day,'');
  const count=publicRows.filter(r=>r.added===lastAdded).length;
  latest.textContent='Latest additions · '+count;
  latest.title=lastAdded?'Problems added on '+niceDate(lastAdded):'';
  for(const r of newRows){scores.set(r.id,potential(r));cache.set(r.id,r);index.set(r.id,searchable(r))}
  rows.unshift(...newRows);
  sixCount=rows.filter(r=>r.src.some(k=>sixKeys.includes(k))).length;
  $('#lastCheck').textContent='Last check '+niceDate(data.checked,true);
  showHeading();
  render();
}
async function fetchFeed(){
  if(document.hidden||Date.now()-lastRead<45*60*1000)return;
  lastRead=Date.now();
  const readFeed=async url=>{
    try{
      const response=await fetch(url,{cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(9000)});
      if(!response.ok)return;
      const value=await response.json();
      useFeed(value);
      if(feed===value)persist('daily',value);
    }catch{}
  };
  await Promise.all([readFeed('updates.json'),readFeed('https://raw.githubusercontent.com/jinayshah2008/vaultex.me/main/ideas/updates.json')]);
  if(!feed)$('#lastCheck').textContent='Showing original collection'
}
try{useFeed(read('daily',null))}catch{}
fetchFeed();
document.addEventListener('visibilitychange',fetchFeed);
setInterval(fetchFeed,60*60*1000);

window.addEventListener('hashchange',()=>{if(modal.open)modal.close();route()});route();


