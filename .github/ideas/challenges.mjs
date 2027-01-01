// Public project and challenge cards. Preserve the original URL and identifier
// even when the publisher changes the label. Closed briefs are research leads.
import { clean,unique } from './parse.mjs'
import { source,validLink,category } from './catalog.mjs'

export const directory='https://sustainability.innovation-challenge.sg/en/custom/challenges/directory'
export const hub='https://open.innovation-challenge.sg/web/en/challenges'
const themes={
  '60125ee293c23922fc273c2e':['Roadside remote sensing equipment','Compare how accurately a roadside sensor can distinguish individual passing vehicles in different traffic conditions.'],
  '5ff1de2cd79bed432a03d192':['Efficient low-cost motors and controllers for electric buses','Model stops, hills and passenger loads on a bus route. Compare energy use and peak motor temperature for several controller settings.'],
  '5ff1db22d79bed432a03d18f':['Affordable electric rickshaw drivetrains','Compare motor and controller combinations for hill starts and stop-and-go traffic on a tight parts budget.'],
  '5ff1d6c7d79bed432a03d18d':['Pressure regulation and fittings for hydrogen vehicles','Compare certified valve and regulator options for cost, packaging space and maintenance needs in a vehicle design.'],
  '5ff1c623d79bed432a03d186':['Bringing down the cost of hydrogen production','Estimate cost per kilogram across plant sizes, energy tariffs and operating schedules.'],
  '5ff1c283d79bed432a03d183':['Onboard high-pressure hydrogen storage','Model the trade-off between tank weight, usable space and driving range across vehicle layouts.'],
  '5fe63a2b9f8e887988cda8fc':['Locally serviceable vehicle inspection equipment','Identify where a vehicle testing lane loses time to calibration and repairs. Compare service options and downtime.'],
  '5fdb402cb86ac63890703bc5':['Electrolytes for locally manufactured lithium-ion batteries','Compare published cell data for cycle life across temperatures and electrolyte types.'],
  '5fdb39b9b86ac63890703bc2':['Lithium-ion battery separator materials','Compare material cost and thermal stability requirements for cell separators.'],
  '5fd0c32fe57cda211663ead0':['Hydrogen fuel cells for local manufacturing','Identify the costliest imported components in a fuel-cell stack and compare local sourcing options.'],
  '5fd0a243e57cda211663ea88':['Membrane durability in PEM fuel cells','Model the effect of humidity cycles on membrane performance and replacement cost.'],
  '5fd07343e57cda211663ea03':['Artificial trees for urban air filtration','Compare particulate removal per unit of energy at representative roadside sites.'],
  '5fa3e6077f7777434027378e':['Raw material supply for lithium-ion battery salts','Identify supply bottlenecks and compare the cost of raw materials for battery-grade salts.']
}

export function challengeCards(k,links){
  return unique(links.flatMap(([href,label])=>{
    let u
    try{u=new URL(href,k==='icat'?source(k):directory)}catch{return []}
    u.search='';u.hash=''
    if(!validLink(k,u.href))return []
    const text=clean(label.split('\n')[0])
    if(!text||text.length>220)return []
    const path=decodeURI(u.pathname)
    if(k==='icat'){
      const native=path.match(/^\/project\/[^/]+\/([a-f0-9]{24})\/?$/i)?.[1]
      if(!native)return []
      const [title,desc]=themes[native]||[text,'Which constraint matters most to the vehicle design team? Compare a small prototype with the existing component.']
      return [{native,title,desc,c:/pollution|production|filtration/.test(title)?'N':'D',link:u.href,ref:'ASPIRE · Grand Challenge'}]
    }
    const slug=path.match(/^\/en\/page\/([\w-]+)\/?$/)?.[1]
    const program=path.match(/^\/web\/(?:redirect_legacy\/)?en\/challenges(?:%2F|\/)([\w-]+)\/?$/i)?.[1]
    if(!(slug||program)||/^(view|learn more|read more|challenge statements|open category)$/i.test(text))return []
    const title=text.replace(/^(Developing|Improving|Enhancing|Enabling|Integrating|Producing|Extending) (.+)$/,'$2')
    const c=/farm|food|citrus|cocoa|coffee|agri/i.test(text)?'A':/vessel/i.test(text)?'M':/battery|heat|renewable|solar|sustainable|wind|carbon|energy/i.test(text)?'N':category(text)
    return [{native:slug||program,title,link:u.href,ref:program?'Enterprise Singapore · Programme':'Enterprise Singapore · Challenge',c,
      desc:program?'Explore the programme’s industry briefs and check the original deadlines.':
      'What would a pilot need to demonstrate? Compare costs, resource use and performance with the current process in the linked brief.'}]
  }))
}
export function programmes(html){
  const links=[...html.matchAll(/<a\b[^>]*href="(\/web\/(?:redirect_legacy\/)?en\/challenges(?:%2F|\/)[\w-]+)"[^>]*>([\s\S]*?)<\/a>/gi)]
    .map(m=>[new URL(m[1],hub).href,clean(m[2])])
  return challengeCards('oin',links)
}
export async function rendered(k,url) {
  const {chromium}=await import('playwright-core')
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try {
    const page=await browser.newPage({serviceWorkers:'block',viewport:{width:1320,height:1200}})
    page.on('response',response=>{
      if(response.status()>=400&&new URL(response.url()).origin===new URL(url).origin)
        console.warn(k,'public response',response.status(),response.request().resourceType())
    })
    await page.route('**/*',route=>{
      const req=route.request(), u=new URL(req.url())
      if(u.protocol!=='https:'||['media','websocket','eventsource'].includes(req.resourceType())||
         (req.isNavigationRequest()&&u.origin!==new URL(url).origin))return route.abort()
      return route.continue()
    })
    const selector=k==='icat'?'a[href*="/project/"]':'a[href*="/en/page/"] h4'
    const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:40000})
    if(!response?.ok())throw Error('Public directory HTTP '+response?.status())
    try{
      await page.locator(selector).first().waitFor({state:'attached',timeout:40000})
    }catch{
      console.warn(k,'directory',await page.title(),(await page.locator('body').innerText()).slice(0,190))
      throw Error('Directory did not render')
    }
    const links=[]
    for(let i=0;i<12;i++){
      const batch=await page.locator(selector).evaluateAll(els=>els.map(e=>[e.closest('a').href,e.innerText.trim()]))
      links.push(...batch)
      const more=page.getByRole('button',{name:/^(load more|show more|next)$/i}).first()
      if(await more.isVisible())await more.click({timeout:2500}).catch(()=>{})
      else await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight))
      const changed=await page.waitForFunction(([sel,n,first])=>{
        const all=document.querySelectorAll(sel)
        return all.length>n||all.length>0&&all[0].closest('a').href!==first
      },[selector,batch.length,batch[0]?.[0]],{timeout:4000}).then(()=>true,()=>false)
      if(!changed)break
    }
    return challengeCards(k,links)
  }finally{await browser.close()}
}
// Verified public SOIC statements supplement the two daily programme readers.
// The hosted directory may decline requests from shared runner addresses.
export function statementBatch(briefs){
  if(!Array.isArray(briefs)||briefs.length>100)return []
  return unique(briefs.flatMap(({slug,title,desc,c})=>{
    if(!/^[a-z0-9-]+-en$/.test(slug)||typeof title!=='string'||typeof desc!=='string'||
      /https?:|www\.|\S+@\S+|\d{10}|[<>]/i.test(title+' '+desc)||title.length>160||desc.length>260)return []
    const link=new URL('/en/page/'+slug,directory).href
    if(!validLink('oin',link))return []
    return [{native:slug,title:clean(title),desc:clean(desc),link,
      ref:'Enterprise Singapore · Sustainability challenge',c:['N','A','M','D','T','B'].includes(c)?c:category(title)}]
  }))
}
