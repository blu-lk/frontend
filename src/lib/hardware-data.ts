export interface SriLankaDistrictMeta {
  slug: string;
  name: string;
  province: string;
  lat: number;
  lng: number;
  hubHint: string;
}

export const SRI_LANKA_DISTRICTS_GEO: SriLankaDistrictMeta[] = [
  { slug: 'colombo', name: 'Colombo', province: 'Western', lat: 6.9271, lng: 79.8612, hubHint: 'Pettah 1st Cross St, Armour St, Panchikawatta, Nugegoda, Maharagama & Moratuwa' },
  { slug: 'gampaha', name: 'Gampaha', province: 'Western', lat: 7.0873, lng: 80.0144, hubHint: 'Kadawatha, Kiribathgoda, Negombo, Ja-Ela & Gampaha Town' },
  { slug: 'kalutara', name: 'Kalutara', province: 'Western', lat: 6.5854, lng: 79.9607, hubHint: 'Panadura, Horana, Kalutara Town & Aluthgama' },
  { slug: 'kandy', name: 'Kandy', province: 'Central', lat: 7.2906, lng: 80.6337, hubHint: 'Peradeniya Road, Katugastota, Kandy City & Gampola' },
  { slug: 'galle', name: 'Galle', province: 'Southern', lat: 6.0535, lng: 80.221, hubHint: 'Galle Town, Karapitiya, Hikkaduwa & Ambalangoda' },
  { slug: 'matara', name: 'Matara', province: 'Southern', lat: 5.9549, lng: 80.555, hubHint: 'Matara Town, Weligama, Akuressa & Dikwella' },
  { slug: 'kurunegala', name: 'Kurunegala', province: 'North Western', lat: 7.4863, lng: 80.3623, hubHint: 'Kurunegala Town, Kuliyapitiya, Narammala & Mawathagama' },
  { slug: 'jaffna', name: 'Jaffna', province: 'Northern', lat: 9.6615, lng: 80.0255, hubHint: 'Jaffna Town, Chunnakam, Chavakachcheri & Nallur' },
  { slug: 'anuradhapura', name: 'Anuradhapura', province: 'North Central', lat: 8.3114, lng: 80.4037, hubHint: 'Anuradhapura New Town, Kekirawa & Nochchiyagama' },
  { slug: 'ratnapura', name: 'Ratnapura', province: 'Sabaragamuwa', lat: 6.6828, lng: 80.3992, hubHint: 'Ratnapura Town, Balangoda, Embilipitiya & Pelmadulla' },
  { slug: 'badulla', name: 'Badulla', province: 'Uva', lat: 6.9934, lng: 81.055, hubHint: 'Badulla Town, Bandarawela, Welimada & Mahiyanganaya' },
  { slug: 'batticaloa', name: 'Batticaloa', province: 'Eastern', lat: 7.731, lng: 81.6747, hubHint: 'Batticaloa Town, Kattankudy, Eravur & Kalmunai Road' },
  { slug: 'trincomalee', name: 'Trincomalee', province: 'Eastern', lat: 8.5874, lng: 81.2152, hubHint: 'Trincomalee Town, Kinniya & Kantale' },
  { slug: 'hambantota', name: 'Hambantota', province: 'Southern', lat: 6.1429, lng: 81.1212, hubHint: 'Tangalle, Tissamaharama, Ambalantota & Hambantota' },
  { slug: 'puttalam', name: 'Puttalam', province: 'North Western', lat: 8.0408, lng: 79.8394, hubHint: 'Chilaw, Wennappuwa, Puttalam Town & Marawila' },
  { slug: 'matale', name: 'Matale', province: 'Central', lat: 7.4675, lng: 80.6234, hubHint: 'Matale Town, Dambulla & Ukuwela' },
  { slug: 'kegalle', name: 'Kegalle', province: 'Sabaragamuwa', lat: 7.2513, lng: 80.3464, hubHint: 'Kegalle Town, Mawanella, Warakapola & Ruwanwella' },
  { slug: 'nuwara-eliya', name: 'Nuwara Eliya', province: 'Central', lat: 6.9497, lng: 80.7891, hubHint: 'Nuwara Eliya Town, Hatton & Talawakelle' },
  { slug: 'polonnaruwa', name: 'Polonnaruwa', province: 'North Central', lat: 7.9403, lng: 81.0188, hubHint: 'Kaduruwela, Hingurakgoda & Medirigiriya' },
  { slug: 'ampara', name: 'Ampara', province: 'Eastern', lat: 7.2975, lng: 81.682, hubHint: 'Ampara Town, Kalmunai, Akkaraipattu & Sainthamaruthu' },
  { slug: 'monaragala', name: 'Monaragala', province: 'Uva', lat: 6.8728, lng: 81.3507, hubHint: 'Monaragala Town, Wellawaya, Bibile & Buttala' },
  { slug: 'vavuniya', name: 'Vavuniya', province: 'Northern', lat: 8.7542, lng: 80.4982, hubHint: 'Vavuniya Town & Kandy Road Corridor' },
  { slug: 'mannar', name: 'Mannar', province: 'Northern', lat: 8.981, lng: 79.9044, hubHint: 'Mannar Town & Murunkan' },
  { slug: 'kilinochchi', name: 'Kilinochchi', province: 'Northern', lat: 9.3803, lng: 80.377, hubHint: 'Kilinochchi A9 Town Center' },
  { slug: 'mullaitivu', name: 'Mullaitivu', province: 'Northern', lat: 9.2671, lng: 80.8142, hubHint: 'Mullaitivu Town & Puthukkudiyiruppu' },
];

export interface HardwareCategoryMeta {
  id: string;
  label: string;
  shortLabel: string;
  googleQuery: string;
  osmShopRegex: string;
  osmNameRegex: string;
  items: string;
  presets: string[];
}

export const HARDWARE_CATEGORIES: HardwareCategoryMeta[] = [
  {
    id: 'all',
    label: 'All Hardware Stores',
    shortLabel: 'All Hardware',
    googleQuery: 'hardware store',
    osmShopRegex: 'hardware|doityourself|trade|building_materials|tools|electrical|paint|plumbing',
    osmNameRegex: 'hardware|trade|building|material|depot|tools|steel|cement',
    items: 'Fasteners, hand tools, cement, electrical & general building supplies',
    presets: [
      '2.5mm Copper Wire (Roll)',
      '32A 2-Pole 30mA RCCB',
      '20mm Heavy PVC Conduit',
      'PPR 25mm Pipe & Elbows',
      'Masonry Anchor Bolts (Box)',
    ],
  },
  {
    id: 'electrical',
    label: 'Electrical & Switchgear',
    shortLabel: 'Electrical',
    googleQuery: 'electrical hardware switchgear cable store',
    osmShopRegex: 'electrical|lighting|electronics|hardware',
    osmNameRegex: 'electric|cable|wire|switch|light|power|led|breaker|panel|kelani|acl|orange',
    items: 'Copper cables, MCB/RCCB breakers, DB boxes, PVC conduits, earthing rods',
    presets: [
      '2.5mm Kelani/ACL Copper Wire',
      '32A 2-Pole 30mA RCCB',
      '16A Type-C MCB Breaker',
      '12-Way Metal DB Enclosure',
      'Type 2 Surge Protector (SPD)',
      '20mm Heavy Gauge PVC Conduit',
    ],
  },
  {
    id: 'plumbing',
    label: 'Plumbing & MEP',
    shortLabel: 'Plumbing',
    googleQuery: 'plumbing hardware PVC PPR pipes sanitary store',
    osmShopRegex: 'plumbing|bathroom_furnishing|hardware|building_materials',
    osmNameRegex: 'plumb|pipe|pvc|ppr|bath|sanitary|pump|water|s-lon|anton|rocell|lanka tiles',
    items: 'PPR/CPVC pipes, pressure pumps, ball valves, solvent cement, fittings',
    presets: [
      'PPR 25mm PN20 Pipe (4m)',
      'PVC 110mm Drainage Pipe',
      '1" Brass Non-Return Valve',
      'Pressure Booster Pump 0.5HP',
      'PVC Solvent Cement (500ml)',
    ],
  },
  {
    id: 'hvac',
    label: 'HVAC & Refrigeration',
    shortLabel: 'HVAC & AC',
    googleQuery: 'air conditioning spare parts refrigeration HVAC store',
    osmShopRegex: 'hvac|air_conditioning|appliances|electrical|hardware',
    osmNameRegex: 'cool|ac |a/c|air con|hvac|refrig|chill|frost|climate|abans|singer|damro',
    items: 'Insulated copper tubing, R32/R410A gas, capacitors, brackets, flare nuts',
    presets: [
      '1/4" & 3/8" Insulated Copper Pipe',
      'R32 Refrigerant Cylinder',
      'Heavy-Duty Galvanized AC Bracket',
      '35uF Dual Run Capacitor',
      'Flexible Drain Hose (10m)',
    ],
  },
  {
    id: 'solar',
    label: 'Solar PV & Inverters',
    shortLabel: 'Solar PV',
    googleQuery: 'solar panel inverter PV supplier',
    osmShopRegex: 'energy|solar|electrical|electronics|hardware',
    osmNameRegex: 'solar|energy|pv|inverter|battery|renewable|sun|power',
    items: 'Solar panels, string/hybrid inverters, DC/AC SPDs, MC4 connectors, rails',
    presets: [
      '4mm UV-Rated DC Solar Cable',
      'MC4 Solar Connectors (5 Pairs)',
      '1000V DC Surge Protector (SPD)',
      'DC Isolator Switch 32A',
      'Anodized Aluminium Roof Rail',
    ],
  },
  {
    id: 'tools',
    label: 'Power Tools & PPE',
    shortLabel: 'Power Tools',
    googleQuery: 'power tools machinery safety equipment hardware',
    osmShopRegex: 'tools|hardware|doityourself|trade|machinery',
    osmNameRegex: 'tool|machinery|bosch|makita|dewalt|stanley|safety|equipment|hardware|hunter',
    items: 'Hammer drills, angle grinders, multimeters, clamp meters, insulated gloves',
    presets: [
      'True-RMS Digital Clamp Meter',
      'SDS-Plus Masonry Drill Bit Set',
      '4" Diamond Cutting Discs (5x)',
      'Insulated Electrical Safety Gloves',
      'Safety Harness & Helmet Set',
    ],
  },
  {
    id: 'paint',
    label: 'Paint & Waterproofing',
    shortLabel: 'Paint',
    googleQuery: 'paint hardware waterproofing building materials store',
    osmShopRegex: 'paint|interior_decoration|hardware|doityourself|building_materials',
    osmNameRegex: 'paint|color|colour|coating|waterproof|nippon|dulux|multilac|jat|causeway|putty',
    items: 'Exterior weather shield, waterproof membranes, putty, brushes & rollers',
    presets: [
      'Exterior Weather Shield (10L)',
      'Elastomeric Roof Waterproofing',
      'Acrylic Wall Filler / Putty (20kg)',
      'Alkali-Resisting Primer (4L)',
      '9" Microfiber Roller & Tray',
    ],
  },
  {
    id: 'carpentry',
    label: 'Timber & Carpentry',
    shortLabel: 'Carpentry',
    googleQuery: 'timber plywood carpentry hardware store',
    osmShopRegex: 'timber|wood|carpentry|glaziery|hardware|furniture',
    osmNameRegex: 'timber|wood|plywood|sawmill|carpent|glass|alumin|pantry|board|melamine',
    items: 'Marine plywood, melamine boards, soft-close hinges, drawer slides, varnish',
    presets: [
      '18mm Marine Plywood Sheet',
      'Soft-Close Concealed Hinges (10x)',
      '18" Full-Extension Drawer Slides',
      'Water-Based Wood Sealer & Finish',
      'Wood Screw Assortment Box',
    ],
  },
  {
    id: 'welding',
    label: 'Welding & Steel',
    shortLabel: 'Welding & Steel',
    googleQuery: 'steel box bar welding hardware store',
    osmShopRegex: 'metal|steel|welding|trade|hardware|building_materials',
    osmNameRegex: 'steel|metal|weld|iron|fabricat|gi |box bar|lanwa|melwa|gtb|sheet',
    items: 'MS/GI box bars, welding electrodes, cutting discs, industrial fasteners',
    presets: [
      '2x2 GI Box Bar 1.6mm (20ft)',
      'E6013 2.5mm Welding Electrodes',
      '14" Abrasive Cut-Off Wheels',
      'Zinc Chromate Metal Primer (4L)',
      'Auto-Darkening Welding Shield',
    ],
  },
];

export function findDistrictBySlugOrName(value?: string | null): SriLankaDistrictMeta | null {
  if (!value) return null;
  const norm = value.trim().toLowerCase().replace(/\s+/g, '-');
  return (
    SRI_LANKA_DISTRICTS_GEO.find(
      (d) => d.slug === norm || d.name.toLowerCase() === value.trim().toLowerCase()
    ) || null
  );
}

export function findHardwareCategory(id?: string | null): HardwareCategoryMeta {
  return HARDWARE_CATEGORIES.find((c) => c.id === id) || HARDWARE_CATEGORIES[0];
}
