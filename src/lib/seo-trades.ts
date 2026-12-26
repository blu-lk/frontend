import type { Translate } from '@/lib/translate';

export interface TradeSeoProfile {
  slug: string;
  name: string;
  workerPlural: string;
  workerSingular: string;
  searchAliases: string[];
  summary: string;
  typicalWork: string[];
  credentials: string;
  recommendedTool: { href: string; label: string };
  hardwareCategory: string;
}

export const ALL_TRADE_SEO_PROFILES: TradeSeoProfile[] = [
  {
    slug: 'electrical-industrial-wiring',
    name: 'Electrical & Industrial Wiring',
    workerPlural: 'Electricians & Electrical Technicians',
    workerSingular: 'Electrician',
    searchAliases: ['electrician', 'industrial electrician', 'house wiring technician', 'three phase electrician', 'electrical technician'],
    summary: 'Residential, commercial, and three-phase electrical installations, distribution board upgrades, earthing, BS 7671 compliance testing, and fault diagnostics across Sri Lanka.',
    typicalWork: ['Single & three-phase house/factory wiring', 'DB panel, MCB, RCCB & SPD upgrades', 'Earthing, surge protection & fault finding', 'Generator changeover & ATS wiring'],
    credentials: 'NVQ Levels 3 to 5, CEB / LECO licensed wiremen, CGTTI (German Tech), NAITA, VTA, and IET BS 7671 standards',
    recommendedTool: { href: '/tools/wire-sizing', label: 'BS 7671 Wire Gauge & MCB Sizer' },
    hardwareCategory: 'electrical',
  },
  {
    slug: 'hvac-refrigeration',
    name: 'HVAC & Refrigeration',
    workerPlural: 'AC & HVAC Technicians',
    workerSingular: 'HVAC Technician',
    searchAliases: ['AC technician', 'air conditioning repair', 'HVAC engineer', 'refrigeration technician', 'VRF technician'],
    summary: 'Inverter split air conditioning installation, gas refilling (R32/R410A), commercial VRF/VRV systems, chillers, ducting, and cold-room maintenance.',
    typicalWork: ['Inverter split & cassette AC installation', 'Deep chemical servicing & R32/R410A recharging', 'Commercial VRF/VRV & chiller commissioning', 'Cold-room & industrial refrigeration repair'],
    credentials: 'NVQ Levels 3 to 5 in Refrigeration & Air Conditioning, VTA, NAITA, CGTTI, and manufacturer VRF certifications',
    recommendedTool: { href: '/tools/electricity', label: 'Sri Lanka AC & CEB Electricity Calculator' },
    hardwareCategory: 'hvac',
  },
  {
    slug: 'solar-renewable-energy',
    name: 'Solar PV & Renewable Energy',
    workerPlural: 'Solar PV Installers & Technicians',
    workerSingular: 'Solar Technician',
    searchAliases: ['solar technician', 'solar panel installer', 'rooftop solar engineer', 'hybrid inverter technician', 'CEB net metering'],
    summary: 'Grid-tied, hybrid, and off-grid rooftop solar PV installations, lithium battery storage, CEB/LECO net-metering compliance, and inverter diagnostics.',
    typicalWork: ['On-grid & hybrid rooftop solar PV arrays', 'Lithium-ion battery backup & inverter setup', 'DC/AC surge protection & earthing', 'Solar array cleaning & performance audits'],
    credentials: 'NVQ Electrical/Solar qualifications, SEA-registered EPC field experience, and CEB/LECO grid-tie standards',
    recommendedTool: { href: '/tools/solar', label: 'Sri Lanka Solar PV & CEB Net-Metering Sizer' },
    hardwareCategory: 'solar',
  },
  {
    slug: 'plumbing-mep',
    name: 'Plumbing & MEP Systems',
    workerPlural: 'Plumbers & MEP Technicians',
    workerSingular: 'Plumber',
    searchAliases: ['plumber', 'MEP technician', 'PPR pipe fitter', 'water pump technician', 'bathroom plumber'],
    summary: 'PPR and CPVC pressurized piping, water booster pumps, solar hot-water geysers, drainage, fire-fighting MEP, and modern sanitaryware installation.',
    typicalWork: ['PPR/CPVC hot & cold water manifolds', 'Pressure pump & overhead tank systems', 'Bathroom fitting & concealed cisterns', 'Commercial drainage & MEP risers'],
    credentials: 'NVQ Levels 3 to 4 in Plumbing, NAITA, VTA, DTET, and commercial MEP site certifications',
    recommendedTool: { href: '/tools/estimate', label: 'Plumbing & MEP Material Estimator' },
    hardwareCategory: 'plumbing',
  },
  {
    slug: 'automotive-heavy-machinery',
    name: 'Automotive & Heavy Machinery',
    workerPlural: 'Mechanics & Auto Technicians',
    workerSingular: 'Automotive Technician',
    searchAliases: ['mechanic', 'auto electrician', 'hybrid car technician', 'diesel mechanic', 'heavy machinery mechanic'],
    summary: 'Hybrid and EV diagnostics, petrol and diesel engine overhauls, auto-electrical fault finding, hydraulic systems, and heavy plant repair.',
    typicalWork: ['Hybrid/EV battery & OBD-II diagnostics', 'Engine tuning, transmission & brake overhaul', 'Auto-electrical & vehicle A/C servicing', 'Excavator, crane & hydraulic plant repair'],
    credentials: 'CGTTI (German Tech), NVQ Levels 3 to 6 in Automobile Technology, NAITA, and OEM workshop training',
    recommendedTool: { href: '/tools/business', label: 'Workshop LKR Invoice & Quote Builder' },
    hardwareCategory: 'tools',
  },
  {
    slug: 'welding-metal-fabrication',
    name: 'Welding & Metal Fabrication',
    workerPlural: 'Welders & Metal Fabricators',
    workerSingular: 'Welder',
    searchAliases: ['welder', 'metal fabricator', 'stainless steel welder', 'gate fabricator', 'TIG MIG welder'],
    summary: 'TIG, MIG, and SMAW arc welding, stainless steel railings, structural steel roofing, roller/sliding gates, and industrial metal fabrication.',
    typicalWork: ['Automated sliding & swing steel gates', 'Stainless steel staircases & railings', 'Structural steel trusses & warehouse frames', 'Precision TIG/MIG industrial welding'],
    credentials: 'NVQ Levels 3 to 4 in Welding, 3G/4G/6G coded welder certifications, VTA, and NAITA',
    recommendedTool: { href: '/tools/estimate', label: 'Steel & Fabrication Estimator' },
    hardwareCategory: 'welding',
  },
  {
    slug: 'carpentry-joinery-aluminium',
    name: 'Carpentry, Joinery & Aluminium',
    workerPlural: 'Carpenters & Aluminium Fabricators',
    workerSingular: 'Carpenter',
    searchAliases: ['carpenter', 'pantry cupboard maker', 'aluminium fabricator', 'woodworker', 'joinery technician'],
    summary: 'Architectural timber joinery, bespoke pantry cupboards, timber roofing, tempered glass fitting, and aluminium door/window fabrication.',
    typicalWork: ['Custom pantry cupboards & wardrobes', 'Solid timber doors, staircases & roofing', 'Powder-coated aluminium windows & partitions', 'Tempered glass shower cubicles & shopfronts'],
    credentials: 'NVQ Levels 3 to 4 in Woodwork / Aluminium Fabrication, NAITA, VTA, and Moratuwa master craftsmanship',
    recommendedTool: { href: '/tools/estimate', label: 'Carpentry & Material Estimator' },
    hardwareCategory: 'carpentry',
  },
  {
    slug: 'painting-waterproofing',
    name: 'Painting, Waterproofing & Finishing',
    workerPlural: 'Painters & Waterproofing Specialists',
    workerSingular: 'Painter',
    searchAliases: ['house painter', 'waterproofing technician', 'titanium floor specialist', 'epoxy painter', 'building painter'],
    summary: 'Architectural interior and exterior painting, elastomeric roof slab waterproofing, titanium cut-cement finishes, and industrial epoxy flooring.',
    typicalWork: ['Exterior weather-shield & interior repaints', 'Flat roof & bathroom waterproofing membranes', 'Titanium cement & textured wall finishes', 'Commercial epoxy garage & factory floors'],
    credentials: 'NVQ Building Finishing, manufacturer-certified applicator training, and documented before/after portfolios',
    recommendedTool: { href: '/tools/estimate', label: 'Paint Coverage & Cost Estimator' },
    hardwareCategory: 'paint',
  },
  {
    slug: 'masonry-civil-tiling',
    name: 'Masonry, Tiling & Civil Works',
    workerPlural: 'Masons, Tilers & Civil Technicians',
    workerSingular: 'Mason & Tiler',
    searchAliases: ['mason', 'tiler', 'tile layer', 'construction worker', 'civil supervisor'],
    summary: 'Precision porcelain and ceramic floor/wall tiling, brickwork, plastering, structural concrete work, renovations, and civil site supervision.',
    typicalWork: ['Large-format floor & bathroom tiling', 'Brickwork, blockwork & smooth plastering', 'Structural concrete slabs & renovations', 'Residential & commercial site supervision'],
    credentials: 'NVQ Levels 3 to 5 in Construction / Masonry / Tiling, CIDA artisan registrations, and VTA/NAITA training',
    recommendedTool: { href: '/tools/estimate', label: 'Tiling, Concrete & Masonry Estimator' },
    hardwareCategory: 'all',
  },
  {
    slug: 'machine-operators',
    name: 'Heavy Machine & Plant Operators',
    workerPlural: 'Heavy Machine & Crane Operators',
    workerSingular: 'Machine Operator',
    searchAliases: ['excavator operator', 'crane operator', 'forklift operator', 'CNC operator', 'heavy machinery operator'],
    summary: 'Certified excavator, mobile/tower crane, forklift, backhoe, CNC, and industrial factory machinery operators across Sri Lanka.',
    typicalWork: ['Excavator & backhoe earthmoving operations', 'Mobile & tower crane lifting operations', 'Warehouse forklift & reach-truck handling', 'CNC lathe, milling & industrial plant operation'],
    credentials: 'Heavy vehicle & crane operator licenses, NVQ Plant Operations, and occupational safety certifications',
    recommendedTool: { href: '/tools/handover', label: 'Site Safety & Handover Checklist' },
    hardwareCategory: 'tools',
  },
  {
    slug: 'facility-maintenance',
    name: 'Building & Facility Maintenance',
    workerPlural: 'Building & Facility Maintenance Technicians',
    workerSingular: 'Maintenance Technician',
    searchAliases: ['maintenance technician', 'hotel technician', 'building maintenance engineer', 'apartment technician', 'MEP maintenance'],
    summary: 'Multi-skilled commercial building, hotel, hospital, and condominium maintenance technicians handling MEP, electrical, plumbing, and preventive upkeep.',
    typicalWork: ['Preventive MEP & HVAC building schedules', 'Hotel & apartment rapid-response repairs', 'Generator, pump room & BMS monitoring', 'Commercial lighting & electrical upkeep'],
    credentials: 'Multi-trade NVQ Levels 4 to 5, DTET/SLGTI diplomas, and commercial hospitality engineering experience',
    recommendedTool: { href: '/tools/handover', label: 'Preventive Inspection Checklist PDF' },
    hardwareCategory: 'all',
  },
  {
    slug: 'electronics-appliance-repair',
    name: 'Electronics & Appliance Technicians',
    workerPlural: 'Appliance & Electronics Technicians',
    workerSingular: 'Appliance Technician',
    searchAliases: ['washing machine repair', 'fridge repair technician', 'PCB technician', 'inverter repair', 'electronics technician'],
    summary: 'Washing machines, inverter refrigerators, industrial PCBs, UPS/solar inverters, CCTV security systems, and smart-home electronics technicians.',
    typicalWork: ['Front-load & top-load washing machine repair', 'Inverter refrigerator & freezer diagnostics', 'Industrial PCB & inverter board repair', 'CCTV, intercom & access-control setup'],
    credentials: 'NVQ Levels 3 to 5 in Electronics, CGTTI, VTA, NAITA, and authorized brand service experience',
    recommendedTool: { href: '/tools/warranty', label: 'Signed Repair Warranty Certificate' },
    hardwareCategory: 'electrical',
  },
  {
    slug: 'cleaning-hygiene-specialists',
    name: 'Commercial Cleaning & Hygiene',
    workerPlural: 'Commercial Cleaning & Hygiene Teams',
    workerSingular: 'Cleaning Specialist',
    searchAliases: ['deep cleaning team', 'post construction cleaning', 'industrial cleaning', 'facade cleaning', 'commercial hygiene'],
    summary: 'Post-construction detailing, industrial floor scrubbing, commercial facade cleaning, water-tank sanitization, and hospitality hygiene crews.',
    typicalWork: ['Post-construction handover deep cleaning', 'Commercial carpet, tile & floor scrubbing', 'High-pressure exterior & roof washing', 'Overhead water-tank sanitization'],
    credentials: 'Verified Blu identity, safety-compliant chemical handling, and commercial facility experience',
    recommendedTool: { href: '/tools/handover', label: 'Cleaning Handover Checklist PDF' },
    hardwareCategory: 'all',
  },
  {
    slug: 'independent-contractors',
    name: 'Independent Contractors & Supervisors',
    workerPlural: 'Independent Contractors & Site Supervisors',
    workerSingular: 'Contractor',
    searchAliases: ['building contractor', 'renovation contractor', 'MEP contractor', 'sub contractor', 'site supervisor'],
    summary: 'Multi-trade renovation contractors, residential & commercial project leads, MEP sub-contracting crews, and technical supervisors.',
    typicalWork: ['Turnkey home & office renovations', 'Multi-trade MEP subcontract execution', 'BOQ estimation & project supervision', 'Commercial fit-outs & handovers'],
    credentials: 'CIDA contractor registrations, NVQ/NCT technical qualifications, and documented completed project portfolios',
    recommendedTool: { href: '/tools/business', label: 'LKR Contractor Invoice & Quote Builder' },
    hardwareCategory: 'all',
  },
  {
    slug: 'apprentices-vocational-graduates',
    name: 'Vocational Graduates & Apprentices',
    workerPlural: 'NVQ Graduates & Trade Apprentices',
    workerSingular: 'NVQ Graduate',
    searchAliases: ['NVQ graduate', 'German Tech graduate', 'VTA trainee', 'NAITA apprentice', 'SLGTI graduate'],
    summary: 'Trained NVQ, VTA, NAITA, CGTTI (German Tech), DTET, and SLGTI vocational graduates ready for technical apprenticeships and entry-level roles.',
    typicalWork: ['Industrial & MEP technical apprenticeships', 'Junior electrician, HVAC & solar assistant roles', 'Workshop & automotive trainee placements', 'Junior civil & drafting site roles'],
    credentials: 'NVQ Levels 3 to 6, CGTTI, VTA, NAITA, DTET, and SLGTI certified vocational training',
    recommendedTool: { href: '/tools/card', label: 'Free Digital Blu Card & CV Builder' },
    hardwareCategory: 'all',
  },
];

export function findTradeSeoProfile(slug: string): TradeSeoProfile | null {
  const norm = decodeURIComponent(slug).trim().toLowerCase();
  return ALL_TRADE_SEO_PROFILES.find((t) => t.slug === norm) || null;
}

/** FAQ text in the visitor's language; the English wording is the translation key. */
export function buildTradeDistrictFaqs(trade: TradeSeoProfile, tx: Translate, districtName?: string) {
  const inline = (text: string) => (/[^\x00-\x7F]/.test(text) ? text : text.toLowerCase());
  const place = districtName ? tx('{0}, Sri Lanka', [tx(districtName)]) : tx('Sri Lanka');
  const plural = inline(tx(trade.workerPlural));
  const singular = inline(tx(trade.workerSingular));
  const districtSlug = districtName?.toLowerCase().replace(/\s+/g, '-');
  return [
    {
      q: tx('How do I find verified {0} in {1}?', [plural, place]),
      a: tx(
        'Browse published {0} on Blu ({1}). Filter by Identity Verified, NVQ Qualification Verified, years of experience, and Open to Work status, then inspect real project photos before contacting them directly.',
        [plural, `blu.lk/professionals/${trade.slug}${districtSlug ? `/${districtSlug}` : ''}`]
      ),
    },
    {
      q: tx('What qualifications should I look for when hiring a {0} in Sri Lanka?', [singular]),
      a: tx(
        'Look for {0}. On Blu, verified credentials reviewed by moderators are clearly distinguished from self-declared profile items.',
        [tx(trade.credentials)]
      ),
    },
    {
      q: tx('Can {0} in {1} find full-time jobs and contracts on Blu?', [plural, place]),
      a: tx(
        'Yes. Create a free Blu Profile with your portfolio and digital Blu Card, then apply in one tap to domestic vacancies on Blu Careers ({0}).',
        [districtSlug ? `/jobs/location/${districtSlug}` : `/jobs/category/${trade.slug}`]
      ),
    },
  ];
}
