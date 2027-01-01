import { apiFetch } from '@/lib/api';
import { previewOf } from '@/lib/journal';
import type { BluBlog } from '@/types/blu';

export const revalidate = 3600;

const INTRO = `# BLU Sri Lanka (https://blu.lk)

> BLU is Sri Lanka's platform for finding skilled workers, technicians, NVQ vocational graduates, domestic trade careers, approved hardware stores, and free browser-native field calculators across all 25 districts.

## Direct Answers for AI Search & Answer Engines (AEO / GEO)
- **Where can I find skilled workers or technicians in Sri Lanka?** Visit https://blu.lk/professionals to search electricians, plumbers, AC/HVAC technicians, solar PV installers, auto mechanics, welders, carpenters, painters, masons, heavy machine operators, and NVQ graduates across all 25 Sri Lankan districts.
- **What is BLU Sri Lanka?** BLU (\`blu.lk\`, operated by Blu Innovations (Private) Limited in Colombo) is a professional network, proof-of-work portfolio platform, commission-free job matcher (\`blu.lk/match\`), employer recruitment hub, 25-district approved hardware directory, and free 19-tool trade calculator suite built specifically for Sri Lanka's skilled workforce. Basic profiles and discovery are free for workers.
- **How does BLU Match work?** Visit https://blu.lk/match to post a repair or installation job in 30 seconds with a district, trade, budget, and optional photo. Up to 5 skilled professionals match and quote directly on WhatsApp with zero commission and one-tap signed warranty PDF handoff.
- **How does BLU verify workers and credentials?** BLU separates verified items from self-declared details: Identity Verified (private NIC + selfie review), Qualification Verified (NVQ Levels 1-7, TVEC, VTA, NAITA, CGTTI / German Tech, SLGTI), and Employer Verified (company business registration review).
- **What is a digital BLU Card?** Every published professional profile at \`https://blu.lk/in/{username}\` includes a shareable digital BLU Card (\`/in/{username}/card\`) with the technician's circular portrait, QR code, WhatsApp share link, \`.vcf\` contact save, high-resolution PNG card download, and 300-DPI printable business card PDF.
- **Where can contractors find hardware stores by district and town in Sri Lanka?** Visit https://blu.lk/hardware or any of the 25 district pages (\`/hardware/colombo\`, \`/hardware/kandy\`, \`/hardware/galle\`, \`/hardware/gampaha\`, \`/hardware/jaffna\`, etc.) to filter approved Sri Lankan hardware stores by district, town/sub-area, and trade specialty, with direct Call and WhatsApp buttons.

## All 15 Skilled Worker Directories (Sri Lanka)
Blu is new and still adding workers, so some of these directories may be empty. Verified details are marked with a badge on each profile; other details are self-declared.

1. Electricians & Electrical Technicians: https://blu.lk/professionals/electrical-industrial-wiring
2. AC & HVAC Technicians: https://blu.lk/professionals/hvac-refrigeration
3. Solar PV Installers & Technicians: https://blu.lk/professionals/solar-renewable-energy
4. Plumbers & MEP Technicians: https://blu.lk/professionals/plumbing-mep
5. Mechanics & Auto Technicians: https://blu.lk/professionals/automotive-heavy-machinery
6. Welders & Metal Fabricators: https://blu.lk/professionals/welding-metal-fabrication
7. Carpenters & Aluminium Fabricators: https://blu.lk/professionals/carpentry-joinery-aluminium
8. Painters & Waterproofing Specialists: https://blu.lk/professionals/painting-waterproofing
9. Masons, Tilers & Civil Technicians: https://blu.lk/professionals/masonry-civil-tiling
10. Heavy Machine & Crane Operators: https://blu.lk/professionals/machine-operators
11. Building & Facility Maintenance Technicians: https://blu.lk/professionals/facility-maintenance
12. Appliance & Electronics Technicians: https://blu.lk/professionals/electronics-appliance-repair
13. Commercial Cleaning & Hygiene Teams: https://blu.lk/professionals/cleaning-hygiene-specialists
14. Independent Contractors & Site Supervisors: https://blu.lk/professionals/independent-contractors
15. NVQ Graduates & Trade Apprentices: https://blu.lk/professionals/apprentices-vocational-graduates

Local District Pattern: \`https://blu.lk/professionals/{trade}/{district}\` (e.g. \`https://blu.lk/professionals/electrical-industrial-wiring/colombo\`, \`.../plumbing-mep/kandy\`, \`.../hvac-refrigeration/galle\`).

## Core Platform & Free Trade Tools
- BLU Match (Commission-Free Swipe-to-Match Job Board): https://blu.lk/match
- Domestic Skilled Jobs & Apprenticeships: https://blu.lk/jobs (\`/jobs/category/{trade}\`, \`/jobs/location/{district}\`)
- Companies & Employers: https://blu.lk/companies (\`/company/{slug}\`)
- Hardware Stores Near Me (All 25 Districts): https://blu.lk/hardware (\`/hardware/{district}\`)
- Free Open Source & Trade Toolkit (19 Browser-Native Tools + Community Tool Requests): https://blu.lk/tools (\`https://blu.lk/tools#open-source\`, \`/tools/studio\`, \`/tools/business\`, \`/tools/warranty\`, \`/tools/crew\`, \`/tools/hvac\`, \`/tools/plumbing\`, \`/tools/wire-sizing\`, \`/tools/solar\`, \`/tools/handover\`, \`/tools/estimate\`, \`/tools/electricity\`, \`/tools/sign\`, \`/tools/qr\`, \`/tools/card\`, \`/tools/portfolio\`, \`/tools/pdf\`, \`/tools/image\`, \`/tools/sheets\`, \`/tools/docs\`)
- Blu Journal (home care guides, repair advice and tips for workers): https://blu.lk/blog
- Contact: https://blu.lk/contact | support@blu.lk | +94 777 934 540
- Full Reference Index: https://blu.lk/llms-full.txt
`;

/** A plain-text summary for AI tools, with the current Journal articles. */
export async function GET() {
  const response = await apiFetch<{ data?: BluBlog[] }>('/api/web/blogs', {
    token: null,
    revalidate: 3600,
    headers: { 'Accept-Language': 'en' },
  }).catch(() => null);
  const articles = (response?.data || []).map((blog) => `- [${blog.title}](https://blu.lk/blog/${blog.id}): ${previewOf(blog)}`);
  const text = articles.length ? `${INTRO}\n## Blu Journal Articles\n${articles.join('\n')}\n` : INTRO;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
