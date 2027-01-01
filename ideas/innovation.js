// Shared by the browser and the daily catalogue validator.
const Innovation = (() => {
  const sources = {
    icat: ['ASPIRE – ICAT','https://aspire.icat.in/challenges','Public Grand Challenges, including closed briefs, alongside Vaultex project ideas inspired by ICAT.'],
    hy: ['Hyundai Innovation Challenge','https://hyundaiinnovationchallenge.com/','Project ideas based on 2026 themes and public focus headings. The 2026 application window has closed.'],
    ms: ['Maruti Suzuki Innovation','https://www.marutisuzukiinnovation.com/accelerator','Accelerator focus areas and past Mobility Challenge topics. These are starting points for prototypes.'],
    oin: ['Open Innovation Network','https://www.enterprisesg.gov.sg/oin/innovation-challenges','Enterprise Singapore’s public challenge hub and Sustainability Open Innovation Challenge directory, including past rounds. Coverage excludes private and unlisted programmes.'],
    ho: ['Honda Innovation Challenge','https://www.t-hub.co/honda-innovation-challenge-2-0','Ideas based on the Honda and T-Hub mobility themes for riders and drivers.'],
    sae: ['SAEINDIA','https://www.saeindia.org/mobility-faculty-students/','Design exercises inspired by student competitions. Check the organizer’s site for the rules of each edition.']
  }
  const group = ['si',...Object.keys(sources)]
  function partner(link){
    return /^https:\/\/(?:sustainability\.innovation-challenge\.sg\/en\/page\/[\w-]+|open\.innovation-challenge\.sg\/web\/(?:redirect_legacy\/)?en\/challenges(?:%2F|\/)[\w-]+)\/?$/i.test(link)
  }
  const rows = []
  // The topic is used to match a public heading to an existing project.
  function project(key,slug,c,topic,title,desc,trial,tags,link) {
    rows.push({id:'project-'+slug,c,title,desc,trial,topic,src:[key],link:link||sources[key][1],
      india:key!=='oin',ref:'Vaultex project idea',tags:tags.split(', ')})
  }
  project('icat','wear','D','Manufacturing equipment','Low-cost predictive vehicle maintenance',
    'A worn bearing may go unnoticed until a breakdown. A retrofit monitor could compare vibration, heat and sound from motors and gearboxes with a healthy baseline.',
    'Use recorded vibration samples from healthy and worn bearings. Count missed faults and false alarms across three motor speeds.',
    'Automotive, Mechanical, Predictive maintenance, Bearing wear, Sensors')
  project('icat','vision','D','Quality improvement','Affordable automated assembly inspection',
    'Manual checks miss clips and misaligned parts. A locally processed camera image could alert the operator before a part leaves its fixture.',
    'Photograph a sample assembly with and without clips. Measure the missed defect rate under three lighting conditions.',
    'Automotive, Mechanical, Quality inspection')
  project('icat','warranty','B','Warranty issues','Trace repeated warranty repairs back to a parts batch',
    'A service network needs to distinguish a faulty batch from installation errors. Link anonymised repair logs to part and supplier codes.',
    'Seed a mock repair ledger with one faulty batch and compare detection time with a manual review.',
    'Automotive, Service, Traceability')
  project('hy','feed','D','Automation of material/parts feeding in assembly line','Stop the wrong part reaching an assembly station',
    'Similar fasteners can get mixed up between bins. A keyed feeder with a sensor could check each part against the work order.',
    'Build a tabletop chute for two washer sizes. Compare sorting errors and cycle time over 100 mixed parts.',
    'Mechanical, Automotive, Factory automation')
  project('hy','heat','D','Smart interior materials','Passive cooling for parked vehicle cabins',
    'Parked cars absorb heat through the day. Compare reflective trim, insulation and a phase-change layer to reduce heat buildup without running the air conditioner.',
    'Expose equal-sized trim samples to the same sunlight. Log peak temperature, cooling time and material cost per square metre.',
    'Automotive, Mechanical, Passive thermal management')
  project('hy','range','M','Vehicle range optimisation','Estimate EV range in stop-and-go traffic',
    'Drivers need a range estimate that accounts for traffic, payload and air conditioning. Compare a route-aware model with a fixed consumption estimate.',
    'Replay recorded city trips and measure the error in predicted kilometres on routes held out of training.',
    'Automotive, EV, Electric vehicle')
  project('hy','uptime','M','Remote monitoring of EV charging assets','Flag idle EV chargers that have stopped working',
    'A station may appear online even when charging attempts fail. Operators could combine failed sessions and output readings to identify faults.',
    'Replay a week of synthetic charger logs. Compare detection delay and false alarms with a simple offline alert.',
    'Automotive, EV charging, Monitoring')
  project('hy','trim','N','Sustainable interior materials','Use plant fibre in removable cabin trim',
    'Explore lightweight alternatives to plastic inserts for non-structural car interiors. Moisture absorption can limit their useful life.',
    'Compare mass, thickness and water uptake of equal-sized sample panels after repeated wet and dry cycles.',
    'Automotive, Mechanical, Composites')
  project('ms','road','M','Mixed traffic navigation','Test autonomous navigation on Indian roads',
    'Lane markings and traffic patterns can change within a short trip. A simulator could help developers find where navigation software loses track of a safe path.',
    'Replay labelled, simulated junctions and count route failures with and without visible lane markings. Keep all tests in simulation.',
    'Automotive, Autonomous navigation, Simulation')
  project('ms','service','M','Vehicle Diagnostics','Guide mechanics through intermittent car faults',
    'A technician may see several fault codes for one underlying issue. A diagnostic checklist could rank the next useful measurement.',
    'Use anonymised repair cases with known outcomes. Compare the number of checks needed with a fixed checklist.',
    'Automotive, Mechanical, Diagnostics','https://www.marutisuzukiinnovation.com/mobility-challenge')
  project('ms','twin','D','Digital Twin','Find bottlenecks in a small assembly line',
    'A production supervisor needs to plan changes without pausing work. Simulate queues and downtime at each station before moving equipment.',
    'Time a tabletop assembly process and compare simulated throughput with an unseen production run.',
    'Mechanical, Digital twin, Manufacturing')
  project('ms','vans','M','Rural mobility','Coordinate shared trips from villages to service centres',
    'A shared van operator could combine low-volume requests into predictable pickup windows while keeping detours manageable.',
    'Compare a fixed route and pooled requests on a sample map. Track waiting time and empty kilometres.',
    'Automotive, Shared mobility')
  project('oin','carts','M','Singapore Airlines AppChallenge','Find catering carts stuck in the repair queue',
    'Airport teams need to know whether a cart is at a gate, a caterer or a workshop. Scan a reusable tag when custody changes.',
    'Simulate a shift with missing scans. Measure how quickly staff locate overdue carts compared with a paper log.',
    'Asset tracking, Maintenance, Aviation')
  project('oin','paint','D','Singapore Mobility Challenge 2022','Help trainees practise even spray coverage',
    'Bus workshops can waste paint when nozzle distance varies. A training rig could show the operator where a pass was too fast or too close.',
    'Use a dry mock nozzle and distance sensor. Compare variation across repeated passes with and without feedback.',
    'Automotive, Mechanical, Training')
  project('ho','estimates','M','After-sales and maintenance','Make vehicle service estimates easier to check',
    'A rider visiting a workshop alone may struggle to compare labour, parts and optional work. Separate the quote into clear approval steps.',
    'Test two quote layouts with riders. Measure how often each person can identify the total and optional charges.',
    'Automotive, Two-wheelers, Service')
  project('ho','fuel','M','Running costs','Detect a gradual rise in a scooter’s running cost',
    'A rider may miss falling fuel economy when prices also change. Separate fuel price from consumption using refill and odometer records.',
    'Replay a sample refill history with a known change in efficiency. Count false warnings during price fluctuations.',
    'Automotive, Mechanical, Two-wheelers')
  project('ho','parking','M','Parking','Show whether a parking space fits a two-wheeler',
    'A parking count alone cannot tell a rider if there is room to manoeuvre. A simple map could include clearance and exit space.',
    'Compare predicted fits with scale models in a mock parking layout. Record false positives.',
    'Automotive, Parking')
  project('sae','suspension','D','BAJA SAEINDIA','Compare suspension settings on a miniature off-road rig',
    'A student team needs to balance ride comfort and suspension travel. A scale rig can show how quickly different setups settle after a bump.',
    'Film a model wheel crossing a fixed bump. Measure peak displacement and settling time for three spring settings.',
    'Automotive, Mechanical, Suspension')
  project('sae','bicycle','D','Bicycle Design Challenge','Build a faster chain alignment gauge for bicycles',
    'A workshop needs to spot misaligned sprockets before a chain wears out. Test a clip-on gauge that indicates lateral offset.',
    'Compare gauge readings with known offsets on a stationary model. Measure repeatability across users.',
    'Mechanical, Bicycle, Tooling')
  project('sae','tractor','A','Tractor Design Competition','Estimate wheel slip on a model tractor',
    'A tractor can consume extra energy when wheels spin on loose soil. Compare wheel rotation with the actual distance travelled.',
    'Run a small model over sand and hard ground. Compare estimated slip with marked distances on each surface.',
    'Mechanical, Automotive, Agriculture')
  // Keep historical feed IDs stable. A label alone is not a project proposal.
  const suggestions = {
    hy:{
      'ADAS Systems':['M','Recognise faded lane markings in rain','Compare two detection methods on recorded road clips and count false lane boundaries by weather condition.'],
      'In-vehicle experience':['M','Make dashboard warnings easier to distinguish','Test a parked dashboard mock-up with drivers. Measure time to identify each symbol in bright and dim light.'],
      'New revenue streams':['B','Offer a maintenance history report for used cars','Show prospective buyers a mock report and find which service records would change their purchase decision.'],
      'Vertical Shop Floor Optimization':['D','Recover unused height above a parts bench','Build a scale vertical storage rack. Compare floor space and retrieval time with open shelves.'],
      'Cost-Effective industrial Edge Computing/AI':['D','Count parts locally on a low-cost controller','Compare a sensor counter with camera counts on a tabletop conveyor. Record errors at each speed.'],
      'Real-time asset tracking & management':['B','Find shared tools between production shifts','Try check-in tags for shared gauges and measure time spent searching between shifts.'],
      'Mobility-as-a-Service (MaaS) platform':['M','Plan a trip across bus and shared rides','Use sample schedules to rank routes by missed connections and total cost.'],
      'Integration of BESS & renewable energy in EV charging stations':['N','Size solar storage for an EV charging station','Compare simulated battery capacities against hourly charging demand and measure peak grid use.'],
      'Optimise Invoice to Delivery of cars':['M','Spot dispatch delays after vehicle invoicing','Map handoff times from invoice to loading and identify the biggest queue on a sample dispatch log.'],
      'Real Time Car Transit Tracking visibility':['M','Keep vehicle delivery estimates current across rail and road','Combine simulated handoff scans into one timeline and compare arrival estimates with fixed transit times.']
    },
    ms:{
      'Advertisement':['B','Find which service reminders lead to bookings','Compare two reminder designs in a mock booking flow and count completed bookings.'],
      'Artifical Intelligence':['T','Group workshop complaints by recurring fault','Use artificial intelligence to cluster anonymised service notes. Check groupings against a technician’s labels.'],
      'Autonomous Mobility':['M','Plan a low-speed route for a model parts cart','Simulate a workshop floor with blocked aisles and compare route length and stops.'],
      'Big Data Analytics':['B','Predict demand for slow-moving spares','Backtest a reorder rule on sample sales records and count stockouts and excess inventory.'],
      'Block Chain':['T','Trace a component through multiple suppliers','Compare a shared parts register with a blockchain prototype on cost and time to reconcile duplicate entries.'],
      'Connected Car':['M','Keep vehicle service logs usable without a signal','Simulate dropped connections and check whether every service entry appears exactly once after reconnection.'],
      'Data Security':['S','Remove personal details from repair invoices','Use synthetic invoices to compare automated redaction with a manual checklist. Count missed names and addresses.'],
      'Digital Solution':['T','Replace paper job cards in small garages','Prototype a mobile job card that works offline. Compare completion time with handwritten forms.'],
      'Electric Vehicle & Infrastructure':['M','Match EV drivers to compatible connectors','Compare charger records with a sample vehicle list and count incompatible stops avoided.'],
      'Finance':['F','Forecast cash tied up in replacement parts','Use sample stock records to compare supplier payment dates with expected sales.'],
      'Loyalty Program':['B','Help customers spot unused service credits','Test a plain-language balance summary against a points statement and measure comprehension.'],
      'Road Safety':['S','Map recurring visibility problems at junctions','Use archived street images to catalogue obscured signs and compare assessments from different reviewers.'],
      'Shared Mobility':['M','Balance shared scooters between pickup points','Simulate rush-hour trips and compare empty stations before and after scheduled redistribution.'],
      'Sound Analysis':['D','Identify loose trim from car cabin recordings','Compare recordings of a model panel with secure and loose clips. Measure false alarms with background noise.'],
      'Supply Chain':['B','Warn assembly teams of missing incoming parts','Compare expected deliveries with production schedules to flag shortages before a shift starts.'],
      'Vehicle Safety':['S','Check whether drivers understand tyre warnings','Use a dashboard simulator to compare warning symbols with plain-language explanations.'],
      'Warehousing':['B','Reduce walking distance for parts pickers','Use order history to rearrange a model warehouse and measure distance travelled per order.'],
      'Logistics':['M','Reduce empty return trips between dealerships','Match sample pickup and delivery windows and estimate the change in unloaded kilometres.']
    },
    ho:{
      'Safety while travelling alone':['S','Help riders find staffed stops after dark','Prototype a route map with verified opening hours and measure how often listings go stale.'],
      'Community and information':['M','Flag outdated rider reports about road conditions','Compare timestamped reports with follow-up confirmations and measure how quickly obsolete advice disappears.'],
      'Weather and road conditions':['M','Show waterlogging history along a scooter route','Map past reports to road segments and distinguish confirmed closures from historical observations.']
    },
    sae:{
      'AeroTHON':['D','Estimate battery endurance for a model drone','Compare simulated payload weights against flight time using a public test dataset.'],
      'SUPRA SAEINDIA':['D','Compare cooling duct shapes for a student race car','Use a small fan and scale ducts to measure airflow at the same input power.'],
      'BAJA SAEINDIA Chennai':['D','Keep dust out of an off-road vehicle enclosure','Compare seal designs on a stationary mock enclosure and measure dust ingress.'],
      'Electric Two-Wheeler Design Challenge':['M','Estimate scooter energy use on hills','Simulate an electric two-wheeler over routes with different slopes. Compare energy use per kilometre.'],
      'Electric Four-Wheeler Design Challenge':['M','Model the range penalty of extra passengers','Compare simulated electric vehicle energy use for several payloads on the same route.'],
      'Autonomous Drone Design Challenge':['D','Measure landing accuracy in a drone simulator','Compare marker sizes under varied lighting and measure simulated landing offset.'],
      'Drone Design Challenge':['D','Compare vibration damping for a camera mount','Use a tabletop vibration source and compare recorded image blur across mounts.'],
      'Efficycle':['M','Compare pedal gearing for a hybrid tricycle','Model gear ratios and estimate how cadence varies between level ground and a slope.'],
      'AERO Design':['D','Improve lift per gram in a model wing','Compare lightweight wing profiles on a small airflow rig and record deflection.'],
      'TIFAN2027':['A','Meter seeds evenly in a model planter','Compare interchangeable feed discs on a tabletop model. Count missed and doubled drops over 100 cycles.']
    }
  }
  function skipTopic(k,title){
    return (k==='ho'&&/^areas to explore$/i.test(title))||
      (k==='sae'&&/^(competition for students|chennai baja saeindia|aerothon\s*20\d\d)$/i.test(title))
  }
  function expand(row){
    const k=row.src[0]
    if(row.ref!=='Public theme'||!Object.hasOwn(sources,k))return row
    const suggestion=suggestions[k]?.[row.title]
    if(!Array.isArray(suggestion))return row
    const [c,title,desc]=suggestion
    const topic=row.title==='Artifical Intelligence'?'Artificial Intelligence':row.title
    return {...row,c,title,desc,topic,ref:'Vaultex idea · '+topic}
  }
  return {sources,group,partner,rows,skipTopic,expand}
})()
if (typeof module !== 'undefined') module.exports = Innovation
