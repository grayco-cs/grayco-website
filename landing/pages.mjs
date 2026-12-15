// GrayCo landing pages — one per service and one per town. They are for Google search AND as Google Ads / Local
// Services landing pages (one page per ad group: the ad's promise and the page's headline match).
// build-pages.mjs turns each entry into a complete, fast HTML page at https://grayco-cs.com/<slug>.
//
// Editing: change the words here and push — the next deploy rebuilds every page, the sitemap and the addresses.
// `projects` names projects by their title in the website's Projects (DEFAULT_CONTENT in index.html): the photo
// and the description come from there, so a project edited there is edited here too. Keep every claim true —
// water emergencies are answered 24/7 (owner, 10/27); no prices, no review counts unless they are real.
//
// type: what the form sends to the CRM (website-intake: estimate · storm · commercial · problem · maintenance)

// The 24/7 water emergency line: GrayCo's Twilio number. A call rings this week's on-call person, then the insurance
// manager, then the admins (the CRM: netlify/functions/_lib/callchain.js, docs/EMERGENCY-LINE.md). The office number
// (contact.phone in index.html) stays on everything else.
export const EMERGENCY_PHONE = '(901) 582-8255';

export const SERVICES = [
  {
    slug: 'water-damage-restoration',
    title: '24/7 Water Damage Restoration Memphis | GrayCo',
    desc: 'Water emergency? GrayCo answers 24/7. We stop the damage, dry it out, document it for your insurance and rebuild it — Memphis, Bartlett, Collierville, Cordova.',
    kicker: '24/7 emergency water response · Dry-out · Rebuild',
    emergency: true,
    h1: '24/7 water damage restoration in Memphis and the suburbs',
    intro: 'Water emergencies do not wait for business hours, and neither do we — call any time, day or night, weekends and holidays. A frozen pipe, a failed water heater, a refrigerator line that leaked for a week. We stop the damage, dry the structure with professional equipment, document everything for your adjuster, and then rebuild — floors, cabinets, drywall and paint — with one crew from the first call to the last coat.',
    type: 'storm', need: 'Water damage',
    serviceType: 'Water damage restoration',
    photos: [['/img/water-kitchen.jpg', 'Air movers drying a kitchen after a water leak, with the wet flooring pulled up — a GrayCo job', 'Kitchen leak: floor up, drying', 'Wet flooring comes out and air movers run until the moisture readings say it is dry.'], ['/img/water-floor.jpg', 'A living room taken down to the slab and drying after water damage — a GrayCo job', 'Living room down to the slab', 'Flooring removed to the slab and the room dried before new floors go in.']],
    bullets: [
      ['24/7 emergency response', 'Call (901) 582-8255 any hour, any day. We come out, stop the water damage and start drying.'],
      ['Mitigation and dry-out', 'Demolition of wet materials, air movers and dehumidifiers, moisture readings until the structure is dry.'],
      ['Burst and frozen pipes', 'We find every leak — on one Collierville home a winter freeze left 20 pinhole leaks upstairs.'],
      ['Water heater, fridge and dishwasher leaks', 'The slow leaks that ruin subfloors and cabinets before anyone sees them.'],
      ['Insurance paperwork', 'Photos, moisture logs and a line-item scope your adjuster can approve.'],
      ['The rebuild', 'Hardwood and LVP floors, cabinets, countertops, drywall, trim and paint — back to pre-loss condition.'],
      ['Commercial water losses', 'Day or night — we dried out a 15,000 SF Cordova hotel in four days.']
    ],
    projects: ['Winter Storm Restoration', 'Water Damage Restoration & Interior Rebuild', 'Hotel mitigation', 'Water heater damage home', 'Fridge leak', 'Kitchen water damage'],
    steps: [['Call us — 24/7', 'Day or night. Shut the water off at the main if you can, then call.'], ['We stop the damage', 'Wet materials out, drying equipment in, readings every visit.'], ['Insurance', 'We document the loss and work directly with your adjuster.'], ['We rebuild', 'One crew puts it back — and a one-year workmanship warranty in writing.']],
    faqs: [
      ['Do you answer water emergencies at night and on weekends?', 'Yes — 24/7, every day of the year. Call (901) 582-8255. The sooner the drying starts, the less has to be torn out.'],
      ['Do you work with my insurance company?', 'Yes. We work directly with adjusters and carriers every week: we document the loss with photos and moisture readings and write a line-item scope for the claim. You choose your contractor — your insurance company does not.'],
      ['How long does drying take?', 'Most homes are dry in three to five days, depending on how long the water sat and what it soaked into. We take moisture readings until the numbers say it is dry — not until a calendar says so. A 15,000 SF hotel in Cordova took four days.'],
      ['Who is doing the work?', 'GrayCo — a licensed Tennessee general contractor (#85034) with IICRC WRT-certified water restoration training on the ownership team. The same company does the mitigation and the rebuild, so nothing falls between two contractors.'],
      ['Should I file a claim?', 'Call us first if you are not sure. We will look at the damage and tell you straight whether it looks like a claim or a repair you would rather pay for yourself.']
    ],
    related: ['fire-damage-restoration', 'insurance-restoration', 'collierville', 'cordova']
  },
  {
    slug: 'fire-damage-restoration',
    title: 'Fire Damage Restoration Memphis | GrayCo Construction',
    desc: 'Kitchen fires, lightning and house fires: GrayCo secures the home, smoke-seals the framing, works with your adjuster and rebuilds it. Licensed TN GC #85034.',
    kicker: 'Fire & smoke · Structural rebuild · Insurance',
    h1: 'Fire damage restoration and rebuilds',
    intro: 'After a fire the hard part is not the cleanup — it is the rebuild. We demolish what cannot be saved, smoke-seal the framing so the odor does not come back, reframe, replace the mechanicals and finish the home to better than it was. We have brought back a home the City of Memphis had condemned.',
    type: 'storm', need: 'Fire damage',
    photos: [['/img/fire-exterior.jpg', 'A two-story home after a fire burned through the roof — a GrayCo job', 'Two-story fire, roof burned through', 'What we do first on a fire like this: secure it, board up and tarp, and document everything for the claim.'], ['/img/fire-room.jpg', 'A bedroom after a house fire, opened to the framing — a GrayCo job', 'Bedroom opened to the studs', 'Burned drywall and insulation come out so the framing can be checked, cleaned and sealed before the rebuild.'], ['/img/fire-garage.jpg', 'A garage after a fire burned the roof open — a GrayCo job', 'Garage fire, roof burned open', 'The fire took the roof off this garage. On a loss like this we make it safe, haul out the burned debris and rebuild from the frame up.'], ['/img/fire-framing.jpg', 'The second floor of a home after a fire, down to charred framing — a GrayCo job', 'Down to charred framing', 'Every charred member gets checked; what cannot be saved is replaced to code.'], ['/img/fire-garage-row.jpg', 'A garage caved in by a fire — a GrayCo job', 'Garage caved in by fire', 'What we do on a loss like this: make it safe, clear the burned debris, then rebuild.'], ['/img/fire-melted.jpg', 'Materials overhead melted by the heat of a fire — a GrayCo job', 'Heat damage overhead', 'Heat melts and warps materials well away from the flames — we check for it room by room.']],
    serviceType: 'Fire damage restoration',
    bullets: [
      ['Board-up and protection', 'Secure the property so weather and trespassers do no more damage.'],
      ['Demolition and smoke-sealing', 'Compromised framing out; the rest sealed against smoke odor and residue.'],
      ['Structural rebuild', 'Roof framing, walls, windows, siding — whatever the fire took.'],
      ['Mechanicals', 'HVAC, electrical and plumbing replaced where the heat reached them.'],
      ['Finishes', 'Drywall, hardwood floors, cabinets, paint and trim.'],
      ['The claim', 'A line-item scope your adjuster can approve, and straight answers on what is covered.']
    ],
    projects: ['Kitchen fire', 'Condemned Home Fire Rebuild', 'Lightning!', 'Jackson fire', 'Fire Damage Restoration', 'Fire-Damaged Property Restoration'],
    steps: [['Call us', 'We meet you at the property, often with your adjuster.'], ['Make it safe', 'Board-up, tarp, and protect what is left.'], ['Scope and claim', 'Line-item scope for the insurance company.'], ['Rebuild', 'Framing to finishes, one crew, one-year workmanship warranty in writing.']],
    faqs: [
      ['Can you get rid of the smoke smell?', 'Yes. Smoke odor lives in the framing, so we remove what is too far gone and seal the rest before any new drywall goes up. Painting over it does not work — sealing does.'],
      ['Do you handle the whole rebuild?', 'Yes — roof framing, windows, siding, HVAC, drywall, floors, cabinets and paint. On one Jackson home we demolished half of the roof, reframed the garage and replaced the windows and siding.'],
      ['Will you work with my insurance adjuster?', 'Yes. We meet adjusters on site and write the scope in the detail carriers need. You choose who rebuilds your home.'],
      ['Are you licensed?', 'GrayCo is a licensed general contractor in Tennessee (#85034), Arkansas and Mississippi, and rated A+ by the Better Business Bureau of the Mid-South.']
    ],
    related: ['water-damage-restoration', 'insurance-restoration', 'memphis', 'cordova']
  },
  {
    slug: 'insurance-restoration',
    title: 'Insurance Restoration Contractor Memphis | GrayCo',
    desc: 'Storm, tornado, fire, water or a car through the garage: GrayCo works with your adjuster from first inspection to final walk-through. TN GC #85034.',
    kicker: 'Storm · Tornado · Impact · Claims',
    h1: 'Insurance restoration — we handle the claim and the rebuild',
    intro: 'When a storm, a tornado or a car takes out part of your home, you need one contractor who can secure it tonight — we take emergency calls 24/7 — talk to your adjuster tomorrow, and rebuild it right. GrayCo works full-scope insurance restoration from the first assessment to the final walk-through.',
    type: 'storm', need: 'Insurance claim',
    serviceType: 'Insurance restoration',
    photos: [['/img/tree-house.jpg', 'A tree fallen across a home’s roof — a GrayCo job', 'Tree through the roof', 'Made safe and tarped first, then framing, roof and interior repaired with the insurance claim.']],
    bullets: [
      ['Storm and tornado damage', 'Emergency protection, then windows, siding, roof and exterior rebuilt — like our Brighton tornado home.'],
      ['Trees on the house', 'A tree through the roof: tarped and made safe first, then framing, roof and interior repaired with your insurance claim.'],
      ['Vehicle impact', 'Framing rebuilt and hard-to-find matching brick sourced so the repair disappears.'],
      ['Fire and water losses', 'Mitigation, demolition and the full rebuild.'],
      ['Working with your adjuster', 'Site meetings, photos, and a line-item scope written the way carriers review them.'],
      ['Supplements', 'When hidden damage turns up, we document it and get it in front of the adjuster.'],
      ['One crew start to finish', 'No hand-offs between a mitigation company and a builder.']
    ],
    projects: ['Tornado in Brighton', 'You can’t park there', 'Lightning!', 'Water Damage Restoration & Interior Rebuild'],
    steps: [['Call us', 'Before or after you call your insurance company.'], ['Protect the property', 'Tarp, board-up, water out.'], ['The scope', 'We meet the adjuster and write the line-item scope.'], ['Rebuild', 'Back to pre-loss — or better — with a one-year workmanship warranty in writing.']],
    faqs: [
      ['Do I have to use the contractor my insurance company recommends?', 'No. In Tennessee you choose who repairs your home. Many of our customers called their carrier first and us second.'],
      ['What does it cost me?', 'Usually your deductible. The insurance company pays for the covered repairs on the approved scope; we tell you up front if anything you want is outside it.'],
      ['What if the adjuster misses something?', 'We document hidden damage as we find it — photos and measurements — and submit it to the adjuster as a supplement.'],
      ['Which carriers do you work with?', 'All of them. We work with whichever company insures your home.']
    ],
    related: ['water-damage-restoration', 'fire-damage-restoration', 'bartlett', 'memphis']
  },
  {
    slug: 'commercial-construction',
    title: 'Commercial Contractor Memphis | Tenant Finish-Outs | GrayCo',
    desc: 'Tenant improvements, retail and restaurant build-outs, office renovations and commercial water losses. Licensed GC in TN (#85034), AR & MS. Invite us to bid.',
    kicker: 'Tenant improvements · Build-outs · Renovations',
    h1: 'Commercial construction and tenant finish-outs',
    intro: 'Warehouse to office in eight weeks. A car wash rebuilt inside and out. A 150-foot range baffle built in one week. GrayCo is a multi-trade general contractor that self-performs the trades that set the schedule — and pays its trade partners on time.',
    type: 'commercial', need: 'Commercial project',
    serviceType: 'Commercial construction',
    photos: [['/img/commercial-framing.jpg', 'Steel framing going up on a commercial building — a GrayCo job', 'Steel framing, commercial building', 'Light-gauge steel framing going up over a storefront.']],
    bullets: [
      ['Tenant improvements', 'Office build-outs, ADA restrooms, ceilings, flooring, mechanicals.'],
      ['Retail and restaurant build-outs', 'Framing to finishes on the opening date you were promised.'],
      ['Renovations', 'Interior and exterior: parapets, soffits, siding, paint.'],
      ['Commercial water losses', 'Mitigation and dry-out that keeps your doors open.'],
      ['Precise estimating', 'Material takeoffs and cost estimating backed by trade knowledge.'],
      ['Project management', 'Schedules, daily photo logs and billing in one platform you can see.']
    ],
    projects: ['Commercial Tenant Finish-Out', 'Car Wash Renovation', 'Hotel mitigation', 'Pistol Range Baffle'],
    steps: [['Send the drawings', 'Plans, specs and the bid due date — or a share link.'], ['Takeoff and bid', 'Precise material takeoffs and a straight number.'], ['Build', 'Self-performed trades, written change orders, daily photo logs.'], ['Close out', 'Punch list done, one-year workmanship warranty in writing.']],
    faqs: [
      ['Where do you work?', 'Across the Mid-South — Memphis and Shelby County, West Tennessee, North Mississippi and Arkansas. GrayCo is licensed in Tennessee (#85034), Arkansas and Mississippi.'],
      ['Can you bid our project?', 'Yes. Send the drawings, specs and bid date through the form or to office@grayco-cs.com. Drawings over 25 MB: send a share link.'],
      ['Do you do Division 9 / EIFS work as a subcontractor?', 'Yes — invite us to bid as a sub on drywall, ceilings, EIFS and finishes.'],
      ['How do you keep owners informed?', 'We built our own project platform — estimating, scheduling, daily photo logs and billing — so owners see what we see, every day.']
    ],
    related: ['home-remodeling', 'water-damage-restoration', 'memphis', 'bartlett']
  },
  {
    slug: 'home-remodeling',
    title: 'Home Remodeling Contractor Bartlett & Memphis | GrayCo',
    desc: 'Kitchen and bathroom remodels, whole-home renovations, attic conversions and outdoor kitchens. Site-built cabinetry, custom tile. Licensed TN GC #85034.',
    kicker: 'Kitchens · Bathrooms · Whole-home · Additions',
    h1: 'Home remodeling — kitchens, bathrooms and whole-home renovations',
    intro: 'Site-built cabinetry, custom tile showers, load-bearing walls moved, attics turned into bedrooms. GrayCo remodels homes across Bartlett, Memphis and the suburbs with the same project management we bring to commercial work — and a one-year workmanship warranty in writing.',
    type: 'estimate', need: 'Remodel',
    serviceType: 'Home remodeling',
    photos: [['/img/porch-ceiling.jpg', 'A covered back porch with a stained wood ceiling and beams — a GrayCo job', 'Covered back porch', 'Stained tongue-and-groove ceiling with wood beams.']],
    bullets: [
      ['Kitchen remodels', 'New layouts, beam installs, site-built cabinetry, quartz countertops.'],
      ['Bathroom remodels', 'Custom tile walk-in showers, vanities, plumbing.'],
      ['Whole-home renovations', 'Windows, roof, floors and finishes in one project.'],
      ['Attic and space conversions', 'Finished living space with plumbing, electrical, HVAC and egress to code.'],
      ['Outdoor living', 'Covered patios and outdoor kitchens built to last.'],
      ['Move-in refreshes', 'Kitchen, baths, floors and paint before you move in.']
    ],
    projects: ['Whole-Home Renovation & Kitchen Remodel', 'Custom remodel', 'Kitchen and Bathroom remodels', 'Attic-to-Living Space Conversion', 'Custom Covered Patio', 'Lake house remodel'],
    steps: [['Tell us the idea', 'A sketch, a photo, or just the room that bothers you.'], ['Walk-through and estimate', 'A detailed estimate, line by line.'], ['Build', 'A schedule you can see and a crew that cleans up.'], ['Walk-through', 'Punch list done and a one-year workmanship warranty in writing.']],
    faqs: [
      ['Do you build cabinets on site?', 'Yes — site-built cabinetry and vanities are one of the things our customers notice first.'],
      ['Can you remove a load-bearing wall?', 'Yes. On a Bartlett kitchen we removed a load-bearing wall and installed a beam to open the kitchen to the living room.'],
      ['Do you pull permits?', 'Yes. GrayCo is a licensed Tennessee general contractor (#85034) and handles permits and inspections.'],
      ['Is there a warranty?', 'A one-year workmanship warranty in writing on every job.']
    ],
    related: ['bartlett', 'germantown', 'collierville', 'commercial-construction']
  },
  {
    slug: 'mold-remediation',
    title: 'Mold Remediation Memphis | Find It, Remove It, Rebuild | GrayCo',
    desc: 'Mold after a leak or flood: GrayCo finds the moisture source, contains the area, removes the mold, dries the structure and rebuilds. Memphis, Bartlett, Collierville, Cordova.',
    kicker: 'GrayCo Environmental · Mold · Moisture · Rebuild',
    h1: 'Mold remediation in Memphis and the suburbs',
    intro: 'Mold is a water problem first. If the moisture is still there, the mold comes back — so we start by finding the leak, the humidity or the old water damage that fed it. Then we seal the area off, remove what cannot be cleaned, clean what can, dry the structure and put the rooms back together. One company, start to finish, and the paperwork your insurance company asks for.',
    type: 'storm', need: 'Mold',
    photos: [['/img/mold-kitchen.jpg', 'Mold across a kitchen ceiling — a GrayCo job', 'Mold across a kitchen ceiling', 'The moisture source gets fixed first, then the mold comes out inside containment.']],
    serviceType: 'Mold remediation',
    bullets: [
      ['Find the moisture source', 'Moisture meters and a look behind the walls — a slow plumbing leak, a roof leak, condensation or an old water loss that was never dried.'],
      ['Containment', 'Plastic barriers and negative air with HEPA air scrubbers, so spores stay in the work area and out of the rest of the house.'],
      ['Removal and cleaning', 'Moldy drywall, insulation and carpet pad out; framing and surfaces that can be saved are cleaned.'],
      ['Dry it and check it', 'Drying equipment and moisture readings until the structure is dry, and a clearance check before the walls are closed.'],
      ['The rebuild', 'Drywall, insulation, trim, floors and paint — back the way it was.'],
      ['Insurance paperwork', 'Photos, readings and a line-item scope when the mold came from a covered water loss.']
    ],
    projects: [],
    steps: [['Call or send the form', 'Tell us what you see or smell and where.'], ['We find the cause', 'No point removing mold if the water is still getting in.'], ['Contain, remove, dry', 'Sealed work area, HEPA air scrubbers, readings every visit.'], ['We rebuild', 'One company puts it back, with a one-year workmanship warranty in writing.']],
    faqs: [
      ['Do I need a licensed mold company in Tennessee?', 'Tennessee, Arkansas and Mississippi do not license mold remediation, so anyone can call themselves a mold company. Ask who is doing the work. GrayCo is a licensed general contractor (TN #85034, AR and MS) with IICRC water-restoration training on the ownership team, and we follow industry practice: find the moisture, contain the area, remove, dry and verify.'],
      ['Will my insurance pay for mold?', 'Often yes when the mold came from a sudden water loss your policy covers, like a burst pipe; usually not when it came from a long, slow leak or humidity. Many policies also cap mold coverage. We document it either way and work with your adjuster.'],
      ['Can I just spray it with bleach?', 'Not on drywall, insulation or wood — the mold is in the material, not only on the surface, and the moisture that fed it is still there. Small spots on hard surfaces like tile can be cleaned; anything larger, or anything that keeps coming back, should be opened up and dried.'],
      ['How long does mold remediation take?', 'Most residential jobs take a few days for containment, removal and drying, then the rebuild. We give you the schedule after we have found the source and seen how far it goes.']
    ],
    related: ['water-damage-restoration', 'insurance-restoration', 'asbestos-removal', 'lead-paint']
  },
  {
    slug: 'lead-paint',
    title: 'Lead-Safe Renovation & Lead Paint Memphis | EPA RRP | GrayCo',
    desc: 'Remodeling or repairing a home built before 1978? GrayCo does lead-safe renovation under the EPA RRP rule: containment, HEPA cleanup and cleaning verification. Memphis area.',
    kicker: 'GrayCo Environmental · Lead paint · EPA RRP',
    h1: 'Lead-safe renovation for homes built before 1978',
    intro: 'Most homes in Memphis built before 1978 have lead paint somewhere under the newer coats. Sanding, cutting or tearing it out makes lead dust — the kind that harms children and pregnant women. GrayCo does renovation, repair and painting in older homes the lead-safe way the EPA requires, with an EPA RRP-certified renovator on the ownership team, and keeps the records.',
    type: 'estimate', need: 'Lead paint',
    photos: [['/img/env-crew-1.jpg', 'GrayCo Environmental crew in protective suits doing exterior lead-safe paint work, plastic sheeting laid around the house — a GrayCo job', 'Exterior lead-safe paint work', 'Plastic sheeting down around the house and protective gear on, so paint chips and dust are contained.'], ['/img/env-crew-2.jpg', 'GrayCo Environmental crew in protective suits on ladders, working on exterior paint over plastic sheeting — a GrayCo job', 'Working the eaves, lead-safe', 'EPA RRP lead-safe practices: sheeting below, protective gear on, careful cleanup after.']],
    serviceType: 'Lead-safe renovation',
    bullets: [
      ['Before we start', 'You get the EPA Renovate Right pamphlet, and we talk through which work will disturb painted surfaces.'],
      ['Containment', 'Plastic sheeting, sealed doorways and covered floors so dust stays in the work area.'],
      ['Lead-safe work practices', 'No open-flame burning, no power sanding or blasting without HEPA dust collection, misting and hand tools where they make sense.'],
      ['HEPA cleanup', 'HEPA vacuums and wet cleaning every day, and cleaning verification before the area is opened back up.'],
      ['Windows, doors, trim and siding', 'The places where old paint rubs, chips and gets cut most.'],
      ['Records', 'Every lead-safe job is documented and kept in the job file.']
    ],
    projects: [],
    steps: [['Call or send the form', 'Tell us the year the house was built and what you want done.'], ['Test or assume', 'We test the painted surfaces or treat them as lead.'], ['Lead-safe work', 'Containment, lead-safe methods and HEPA cleanup every day.'], ['Verify and hand back', 'Cleaning verification before the room is yours again.']],
    faqs: [
      ['Does my house have lead paint?', 'If it was built before 1978 it might — lead paint was banned for homes in 1978, and the older the house, the more likely. The only way to know is to test the painted surfaces you plan to disturb.'],
      ['When does the EPA RRP rule apply?', 'When paid work disturbs painted surfaces in a home or child-occupied facility built before 1978 — more than 6 square feet of paint per room inside, or more than 20 square feet outside, or any window replacement. The work has to be done by an EPA-certified firm with a certified renovator.'],
      ['Is lead-safe renovation the same as lead abatement?', 'No. Lead-safe renovation (RRP) is how we do remodeling and repairs without spreading lead dust. Lead abatement is work meant to permanently remove the lead hazard — for example after a child has an elevated blood lead level — and it has its own state certifications. Ask us and we will tell you which one your job needs and how it would be handled.'],
      ['Does it cost more?', 'Some — the containment, cleanup and verification take time and materials. Your estimate shows the lead-safe work as its own lines so you can see it.']
    ],
    related: ['home-remodeling', 'asbestos-removal', 'mold-remediation', 'memphis']
  },
  {
    slug: 'asbestos-removal',
    title: 'Asbestos Removal & Testing Memphis | Renovation & Demolition | GrayCo',
    desc: 'Popcorn ceilings, old floor tile, pipe insulation: GrayCo gets it tested, has it removed by a state-licensed asbestos abatement contractor and handles the rebuild. Memphis, TN, MS, AR.',
    kicker: 'GrayCo Environmental · Asbestos · Renovation & demolition',
    h1: 'Asbestos testing, removal and the rebuild — handled for you',
    intro: 'Older homes and buildings can hide asbestos in popcorn ceilings, 9-inch floor tiles, pipe and duct insulation, siding and joint compound. Left alone and intact it is usually not a danger; cut, sanded or torn out, it is. GrayCo manages the whole job: testing by an accredited inspector, removal by a state-licensed asbestos abatement contractor, the required notices, and then our crew rebuilds what was removed.',
    type: 'estimate', need: 'Asbestos',
    serviceType: 'Asbestos removal',
    photos: [['/img/asb-crew.jpg', 'A GrayCo Environmental crew member in a protective suit, gloves and a respirator — a GrayCo job', 'Suited up for removal work', 'Disposable suit, gloves and a respirator before anyone goes into the work area.'], ['/img/asb-decon.jpg', 'A decontamination chamber at the entrance to a sealed work area, walls opened and lined with plastic — a GrayCo job', 'Decon chamber at the work area', 'The work area is sealed in plastic, and everyone goes through the chamber in and out.']],
    bullets: [
      ['Testing first', 'An accredited inspector samples the materials your project will disturb, before anything is torn out.'],
      ['Licensed abatement', 'Removal is done by a state-licensed asbestos abatement contractor — sealed work area, negative air and proper disposal.'],
      ['Notices and paperwork', 'State notifications where the job requires them, and every record kept in the job file.'],
      ['Renovation and demolition projects', 'Commercial buildings and apartment buildings need an asbestos inspection before renovation or demolition — we build it into the schedule.'],
      ['Water and fire losses', 'Damaged older materials get tested before demolition, so the insurance claim and the cleanup are done right.'],
      ['The rebuild', 'Ceilings, floors, drywall and finishes put back by GrayCo.']
    ],
    projects: [],
    steps: [['Call or send the form', 'Tell us the age of the building and what you plan to do.'], ['Test', 'Accredited sampling of the materials the work will disturb.'], ['Remove', 'A state-licensed abatement contractor removes it safely and legally.'], ['Rebuild', 'GrayCo puts it back, with a one-year workmanship warranty in writing.']],
    faqs: [
      ['Does my popcorn ceiling have asbestos?', 'It might, especially in homes built before the 1980s. You cannot tell by looking — a sample has to be tested by a lab. Do not scrape it until you know.'],
      ['Can I remove asbestos myself?', 'Do not. Disturbing it releases fibers that cause lung disease years later, and the material has to be removed and disposed of under federal and state rules. Get it tested first; if it is positive, it goes to a licensed abatement contractor.'],
      ['Who does the removal?', 'A state-licensed asbestos abatement contractor that GrayCo hires and manages. GrayCo handles the testing, scheduling, notices and the rebuild, so you deal with one company.'],
      ['Does a commercial renovation need an asbestos inspection?', 'Yes. Federal rules (asbestos NESHAP) require an inspection before renovating or demolishing commercial buildings and apartment buildings, and a state notice before removing regulated amounts or demolishing.']
    ],
    related: ['commercial-construction', 'lead-paint', 'mold-remediation', 'fire-damage-restoration']
  }
];

export const TOWNS = [
  {
    slug: 'memphis', town: 'Memphis', state: 'TN',
    title: 'General Contractor Memphis TN | Restoration & Remodeling | GrayCo',
    desc: 'Memphis general contractor for water and fire damage restoration, insurance claims, remodels and commercial finish-outs. Licensed TN GC #85034.',
    h1: 'General contractor in Memphis, TN',
    intro: 'Memphis is where most of our drawings come from. From a home the City of Memphis had condemned — brought back to a finished house we are proud of — to commercial finish-outs and water losses, GrayCo builds and restores across the city with crews who live here — and for a water emergency we answer 24/7.',
    projects: ['Condemned Home Fire Rebuild', 'Commercial Tenant Finish-Out', 'Kitchen fire', 'Water heater damage home'],
    services: ['water-damage-restoration', 'fire-damage-restoration', 'insurance-restoration', 'commercial-construction', 'home-remodeling'],
    near: ['bartlett', 'cordova', 'germantown', 'collierville']
  },
  {
    slug: 'bartlett', town: 'Bartlett', state: 'TN',
    title: 'Bartlett TN Contractor | Remodeling & Restoration | GrayCo',
    desc: 'GrayCo is headquartered on Broadway Road in Bartlett: home remodeling, water and fire damage restoration, insurance claims and commercial work. TN GC #85034.',
    h1: 'Your Bartlett contractor — headquartered on Broadway Road',
    intro: 'GrayCo is based at 4007 Broadway Road in Bartlett, and one of our owners grew up here, and we answer water emergencies 24/7. When a Bartlett family wanted their kitchen opened up, we removed a load-bearing wall, installed a beam, remodeled both bathrooms and put on a new roof — 1,900 square feet, top to bottom.',
    projects: ['Whole-Home Renovation & Kitchen Remodel', 'Custom remodel', 'Kitchen and Bathroom remodels', 'Attic-to-Living Space Conversion'],
    services: ['home-remodeling', 'water-damage-restoration', 'fire-damage-restoration', 'insurance-restoration', 'commercial-construction'],
    near: ['memphis', 'cordova', 'germantown', 'collierville']
  },
  {
    slug: 'collierville', town: 'Collierville', state: 'TN',
    title: 'Water Damage & Remodeling Collierville TN | GrayCo',
    desc: '24/7 Collierville water damage restoration, frozen-pipe repairs, insurance claims and remodels. One crew from dry-out to the last coat of paint. TN GC #85034.',
    h1: 'Restoration and remodeling in Collierville',
    intro: 'When a winter freeze left 20 pinhole leaks in the upstairs plumbing of a Collierville home, we found every one, dried the structure and rebuilt the interior. Another Collierville water loss got new hardwood floors, cabinets, drywall and paint — back to pre-loss condition. Water emergency? We answer 24/7.',
    projects: ['Winter Storm Restoration', 'Water Damage Restoration & Interior Rebuild', 'Kitchen water damage', 'Fridge leak'],
    services: ['water-damage-restoration', 'insurance-restoration', 'home-remodeling', 'fire-damage-restoration'],
    near: ['germantown', 'cordova', 'memphis', 'bartlett']
  },
  {
    slug: 'cordova', town: 'Cordova', state: 'TN',
    title: 'Cordova TN Fire & Water Damage Restoration | GrayCo',
    desc: '24/7 Cordova water damage, fire damage restoration, commercial mitigation and rebuilds. We dried out a 15,000 SF Cordova hotel in four days. Licensed TN GC #85034.',
    h1: 'Fire and water damage restoration in Cordova',
    intro: 'After a kitchen fire in a Cordova home we restored it from the framing out — smoke-sealed, new drywall and new hardwood floors. When water hit a 15,000 square foot Cordova hotel, our crew had it dried out in four days so the restoration could start. Water emergencies: we answer 24/7.',
    projects: ['Kitchen fire', 'Hotel mitigation', 'Water heater damage home', 'Fridge leak'],
    services: ['water-damage-restoration', 'fire-damage-restoration', 'insurance-restoration', 'commercial-construction', 'home-remodeling'],
    near: ['bartlett', 'memphis', 'germantown', 'collierville']
  },
  {
    slug: 'germantown', town: 'Germantown', state: 'TN',
    title: 'Germantown TN Remodeling & Restoration Contractor | GrayCo',
    desc: 'Kitchen and bath remodels, water and fire damage restoration and insurance claims in Germantown, from our Bartlett office. Licensed TN GC #85034.',
    h1: 'Remodeling and restoration in Germantown',
    intro: 'Germantown is a short drive from our Bartlett office, between the Collierville and Cordova neighborhoods where much of our restoration work happens. Kitchens and baths, a water heater that let go, an insurance claim after a storm — one licensed contractor handles it from the first visit to the final walk-through. Water emergencies get an answer 24/7.',
    projects: ['Kitchen and Bathroom remodels', 'Custom remodel', 'Winter Storm Restoration', 'Kitchen fire'],
    services: ['home-remodeling', 'water-damage-restoration', 'insurance-restoration', 'fire-damage-restoration'],
    near: ['collierville', 'cordova', 'memphis', 'bartlett']
  },
  {
    slug: 'fayette-county', town: 'Fayette County', state: 'TN',
    title: 'Fayette County TN Contractor | Restoration & Remodeling | GrayCo',
    desc: 'Water and fire damage restoration, insurance claims, remodeling and commercial work in Fayette County — Oakland, Somerville, Rossville and Piperton. Licensed TN GC #85034.',
    h1: 'Restoration and remodeling in Fayette County',
    intro: 'Fayette County is next door to our Bartlett office. We work in Oakland, Somerville, Rossville, Piperton and the rest of the county: 24/7 water emergencies, fire and storm damage handled with your insurance company, remodels, and commercial projects for businesses, schools and public owners.',
    projects: [],
    services: ['water-damage-restoration', 'fire-damage-restoration', 'insurance-restoration', 'home-remodeling', 'commercial-construction'],
    near: ['bartlett', 'collierville', 'tipton-county', 'memphis']
  },
  {
    slug: 'tipton-county', town: 'Tipton County', state: 'TN',
    title: 'Tipton County TN Contractor | Restoration & Remodeling | GrayCo',
    desc: 'Covington, Munford, Atoka, Brighton and Drummonds: water and fire damage restoration, insurance claims, remodels and commercial work. Licensed TN GC #85034.',
    h1: 'Restoration and remodeling in Tipton County',
    intro: 'From our Bartlett office, Tipton County is a short drive up the road. We serve Covington, Munford, Atoka, Brighton and Drummonds: 24/7 water emergencies, storm and fire damage handled with your insurance company, home remodels and commercial work.',
    projects: [],
    services: ['water-damage-restoration', 'fire-damage-restoration', 'insurance-restoration', 'home-remodeling', 'commercial-construction'],
    near: ['bartlett', 'fayette-county', 'memphis', 'cordova']
  },
  {
    slug: 'desoto-county', town: 'DeSoto County', state: 'MS',
    title: 'DeSoto County MS Contractor | Restoration & Remodeling | GrayCo',
    desc: 'Southaven, Olive Branch, Horn Lake, Hernando and Walls: water and fire damage restoration, insurance claims, remodels and commercial work. Licensed MS contractor #27769.',
    h1: 'Restoration and remodeling in DeSoto County, Mississippi',
    intro: 'GrayCo is licensed in Mississippi and works across DeSoto County — Southaven, Olive Branch, Horn Lake, Hernando and Walls: 24/7 water emergencies, fire and storm damage handled with your insurance company, remodels and commercial finish-outs.',
    projects: [],
    services: ['water-damage-restoration', 'fire-damage-restoration', 'insurance-restoration', 'home-remodeling', 'commercial-construction'],
    near: ['memphis', 'germantown', 'collierville', 'marshall-county']
  },
  {
    slug: 'marshall-county', town: 'Marshall County', state: 'MS',
    title: 'Marshall County MS Contractor | Restoration & Remodeling | GrayCo',
    desc: 'Holly Springs, Byhalia and Potts Camp: water and fire damage restoration, insurance claims, remodels and commercial work. Licensed MS contractor #27769.',
    h1: 'Restoration and remodeling in Marshall County, Mississippi',
    intro: 'Next to DeSoto County, we serve Holly Springs, Byhalia, Potts Camp and the rest of Marshall County: water and fire damage restoration with your insurance company, remodels and commercial work, by a Mississippi-licensed contractor.',
    projects: [],
    services: ['water-damage-restoration', 'fire-damage-restoration', 'insurance-restoration', 'home-remodeling', 'commercial-construction'],
    near: ['desoto-county', 'fayette-county', 'collierville', 'memphis']
  },
  {
    slug: 'crittenden-county', town: 'Crittenden County', state: 'AR',
    title: 'West Memphis AR Contractor | Crittenden County | GrayCo',
    desc: 'West Memphis, Marion and Earle: water and fire damage restoration, insurance claims, remodels and commercial work. Licensed Arkansas contractor #0486990627.',
    h1: 'Restoration and remodeling in Crittenden County, Arkansas',
    intro: 'Just across the river, GrayCo is licensed in Arkansas and works in West Memphis, Marion, Earle and the rest of Crittenden County: water and fire damage restoration with your insurance company, remodels and commercial projects.',
    projects: [],
    services: ['water-damage-restoration', 'fire-damage-restoration', 'insurance-restoration', 'home-remodeling', 'commercial-construction'],
    near: ['memphis', 'desoto-county', 'bartlett', 'cordova']
  },
  {
    slug: 'arlington', town: 'Arlington', state: 'TN',
    title: 'Arlington TN Contractor | Restoration & Remodeling | GrayCo',
    desc: 'Arlington, TN: 24/7 water damage, fire and mold restoration, insurance claims, remodels and commercial work — from our Bartlett office just down the road. TN GC #85034.',
    h1: 'Restoration and remodeling in Arlington, TN',
    intro: 'Arlington is a short drive east of our Bartlett office. Water heater failures, frozen pipes, storm damage with an insurance claim, a kitchen or bath that needs redoing — one licensed contractor handles it from the first visit to the final walk-through. Water emergencies get an answer 24/7.',
    projects: [],
    services: ['water-damage-restoration', 'fire-damage-restoration', 'insurance-restoration', 'home-remodeling', 'mold-remediation', 'commercial-construction'],
    near: ['lakeland', 'bartlett', 'fayette-county', 'cordova']
  },
  {
    slug: 'lakeland', town: 'Lakeland', state: 'TN',
    title: 'Lakeland TN Contractor | Water Damage & Remodeling | GrayCo',
    desc: 'Lakeland, TN: 24/7 water damage restoration, fire and mold, insurance claims and home remodeling, right next door to our Bartlett office. Licensed TN GC #85034.',
    h1: 'Restoration and remodeling in Lakeland, TN',
    intro: 'Lakeland sits right between our Bartlett office and Arlington. A leak that ruined a floor, a remodel, a storm claim — one licensed contractor handles it from start to finish. We dry it, document it for your adjuster and rebuild it — and answer water emergencies 24/7.',
    projects: [],
    services: ['water-damage-restoration', 'fire-damage-restoration', 'insurance-restoration', 'home-remodeling', 'mold-remediation', 'commercial-construction'],
    near: ['arlington', 'bartlett', 'cordova', 'memphis']
  },
  {
    slug: 'millington', town: 'Millington', state: 'TN',
    title: 'Millington TN Contractor | Restoration & Remodeling | GrayCo',
    desc: 'Millington, TN: 24/7 water damage, fire and mold restoration, insurance claims, remodels and commercial work from our Bartlett office. Licensed TN GC #85034.',
    h1: 'Restoration and remodeling in Millington, TN',
    intro: 'Millington is up the road from our Bartlett office, at the north end of Shelby County next to Tipton County. Homes, rentals and businesses here get the same crew and the same paperwork as everywhere else we work: water and fire damage with your insurance company, mold, remodels and commercial work — and water emergencies answered 24/7.',
    projects: [],
    services: ['water-damage-restoration', 'fire-damage-restoration', 'insurance-restoration', 'home-remodeling', 'mold-remediation', 'commercial-construction'],
    near: ['bartlett', 'tipton-county', 'memphis', 'arlington']
  },
  {
    slug: 'southaven', town: 'Southaven', state: 'MS',
    title: 'Southaven MS Contractor | Water Damage & Remodeling | GrayCo',
    desc: 'Southaven, MS: 24/7 water damage restoration, fire and mold, insurance claims, remodels and commercial work by a Mississippi-licensed contractor (#27769).',
    h1: 'Restoration and remodeling in Southaven, Mississippi',
    intro: 'Southaven is just across the state line from Memphis, and GrayCo is licensed in Mississippi (#27769). Water damage with your insurance company, fire and mold, remodels and commercial finish-outs — one company from the first visit to the final walk-through, and water emergencies answered 24/7.',
    projects: [],
    services: ['water-damage-restoration', 'fire-damage-restoration', 'insurance-restoration', 'home-remodeling', 'mold-remediation', 'commercial-construction'],
    near: ['olive-branch', 'desoto-county', 'memphis', 'germantown']
  },
  {
    slug: 'olive-branch', town: 'Olive Branch', state: 'MS',
    title: 'Olive Branch MS Contractor | Restoration & Remodeling | GrayCo',
    desc: 'Olive Branch, MS: 24/7 water damage, fire and mold restoration, insurance claims, remodels and commercial work by a Mississippi-licensed contractor (#27769).',
    h1: 'Restoration and remodeling in Olive Branch, Mississippi',
    intro: 'Olive Branch sits south of Collierville and Germantown, and GrayCo is licensed in Mississippi (#27769). Homeowners and businesses here get water and fire damage restoration with their insurance company, mold remediation, remodels and commercial work — and water emergencies answered 24/7.',
    projects: [],
    services: ['water-damage-restoration', 'fire-damage-restoration', 'insurance-restoration', 'home-remodeling', 'mold-remediation', 'commercial-construction'],
    near: ['southaven', 'desoto-county', 'collierville', 'marshall-county']
  }
];
