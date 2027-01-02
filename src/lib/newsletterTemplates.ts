export type NewsletterHeaderTheme = 'navy' | 'royal' | 'clean';

export interface NewsletterHighlightBlock {
  id: string;
  tag: string;
  title: string;
  body: string;
  linkLabel: string;
  linkUrl: string;
}

export interface VisualNewsletterDesign {
  theme: NewsletterHeaderTheme;
  eyebrow: string;
  headline: string;
  heroImageUrl: string;
  heroImageAlt: string;
  intro: string;
  blocks: NewsletterHighlightBlock[];
  ctaLabel: string;
  ctaUrl: string;
  secondaryNote: string;
  footerNote: string;
}

export interface StarterNewsletterTemplate {
  id: string;
  name: string;
  category: 'dispatch' | 'jobs' | 'tool_launch' | 'announcement';
  description: string;
  subject: string;
  preheader: string;
  design: VisualNewsletterDesign;
}

export const STARTER_NEWSLETTER_TEMPLATES: StarterNewsletterTemplate[] = [
  {
    id: 'weekly-trade-dispatch',
    name: 'Weekly Trade Dispatch',
    category: 'dispatch',
    description: 'Branded Deep Navy newsletter with featured trade updates, new tools, and a primary CTA.',
    subject: 'BLU Trade Dispatch — New Tools, Jobs & Field Guides in Sri Lanka',
    preheader: 'Fresh open-source trade calculators, verified opportunities, and Sri Lankan field checklists.',
    design: {
      theme: 'navy',
      eyebrow: 'BLU TRADE DISPATCH · SRI LANKA',
      headline: 'Real skills. New tools and opportunities this week.',
      heroImageUrl: '',
      heroImageAlt: 'BLU Sri Lanka Skilled Workforce',
      intro:
        'Hi {{name}},\n\nHere is your weekly roundup from BLU Sri Lanka — built to help electricians, HVAC technicians, solar installers, plumbers, carpenters, and employers work faster with zero commissions.',
      blocks: [
        {
          id: 'blk-1',
          tag: 'FREE TRADE TOOL',
          title: 'Job Quote, Markup & True Margin Calculator',
          body: 'Stop under-quoting fixed jobs. Factor in 10% material waste, crew daily wages, transport overhead, and advance deposit splits in LKR — then share straight on WhatsApp.',
          linkLabel: 'Open Pricing Calculator →',
          linkUrl: 'https://blu.lk/tools/pricing',
        },
        {
          id: 'blk-2',
          tag: 'FIELD MATH',
          title: 'Feet/Inches, Perches, Drainage Slope & Conduit Bends',
          body: 'Convert tape measurements to mm, compute 1:40–1:100 drainage falls, conduit offset multipliers, and staircase stringer layouts directly from your phone on site.',
          linkLabel: 'Try Field Math Free →',
          linkUrl: 'https://blu.lk/tools/field-math',
        },
        {
          id: 'blk-3',
          tag: 'HARDWARE NETWORK',
          title: 'Find Approved Hardware Stores Across 25 Districts',
          body: 'Browse verified electrical switchgear, plumbing, HVAC, and solar hardware counters by district and town — or list your own hardware store on BLU free.',
          linkLabel: 'Browse Hardware Near You →',
          linkUrl: 'https://blu.lk/hardware',
        },
      ],
      ctaLabel: 'Explore All Free BLU Trade Tools',
      ctaUrl: 'https://blu.lk/tools',
      secondaryNote:
        'Need a calculator or tool built for your trade? Reply directly to this email or submit an idea inside our Open Source Community section.',
      footerNote: 'BLU Innovations (Private) Limited · Colombo, Sri Lanka',
    },
  },
  {
    id: 'careers-jobs-alert',
    name: 'Careers & Opportunities Alert',
    category: 'jobs',
    description: 'Royal Blue header built to share open domestic skilled roles and apprenticeships.',
    subject: 'New Skilled Trade Careers & Apprenticeships Open on BLU.lk',
    preheader: 'Apply directly to verified Sri Lankan companies with your free BLU Profile — zero agency fees.',
    design: {
      theme: 'royal',
      eyebrow: 'BLU CAREERS · DIRECT EMPLOYERS',
      headline: 'New skilled roles hiring directly across Sri Lanka.',
      heroImageUrl: '',
      heroImageAlt: 'Skilled Careers on BLU',
      intro:
        'Hi {{name}},\n\nVerified Sri Lankan companies and MEP contractors are actively looking for qualified technicians and NVQ apprentices. Keep your BLU profile updated to apply in one tap.',
      blocks: [
        {
          id: 'job-1',
          tag: 'ELECTRICAL · COLOMBO',
          title: 'Senior 3-Phase Electrical Technician (NVQ L4+)',
          body: 'Commercial DB panels, earthing, switchgear troubleshooting, and site commissioning. Direct company payroll with overtime allowance.',
          linkLabel: 'View Open Electrical Roles →',
          linkUrl: 'https://blu.lk/jobs',
        },
        {
          id: 'job-2',
          tag: 'HVAC & SOLAR · WESTERN & CENTRAL',
          title: 'Inverter AC & Rooftop Solar Technicians',
          body: 'Install and service split/VRF systems and grid-tied solar PV arrays. Verified BLU profiles and photo portfolios get priority callbacks.',
          linkLabel: 'Browse All Opportunities →',
          linkUrl: 'https://blu.lk/jobs',
        },
      ],
      ctaLabel: 'Update My Free BLU Profile',
      ctaUrl: 'https://blu.lk/dashboard',
      secondaryNote:
        'Are you an employer hiring skilled technicians? Register your company page on BLU free and publish roles directly.',
      footerNote: 'BLU Innovations (Private) Limited · Colombo, Sri Lanka',
    },
  },
  {
    id: 'open-source-tool-launch',
    name: 'Open-Source Tool Launch',
    category: 'tool_launch',
    description: 'High-impact announcement template for launching a new free community calculator or studio.',
    subject: 'Just Launched: Free Digital Business Card + Field Calculators on BLU',
    preheader: 'Upload your portrait, export crisp PNG/PDF business cards, and calculate jobs free on your phone.',
    design: {
      theme: 'navy',
      eyebrow: 'OPEN SOURCE FOR BLU WORKERS',
      headline: 'A brand-new free tool is live for the BLU community.',
      heroImageUrl: '',
      heroImageAlt: 'BLU Open Source Trade Toolkit',
      intro:
        'Hi {{name}},\n\nWe build free, open-source browser tools alongside your permanent BLU profile so Sri Lankan tradespeople never have to pay monthly subscriptions for essential job-site utilities.',
      blocks: [
        {
          id: 'tool-1',
          tag: 'ZERO PAYWALLS · INSTANT DOWNLOAD',
          title: 'Digital Business Card with Your Portrait Photo',
          body: 'Upload your photo, add your trade title and WhatsApp number, and export a high-resolution PNG, printable PDF, and scannable vCard QR code right from your phone browser.',
          linkLabel: 'Create My Card Now →',
          linkUrl: 'https://blu.lk/tools/card',
        },
        {
          id: 'tool-2',
          tag: 'BEFORE & AFTER STUDIO',
          title: 'Turn Job Photos into Clean Client Proof Cards',
          body: 'Combine before and after site photos with your name, trade, and phone number in seconds — ready to share on WhatsApp Status or Facebook.',
          linkLabel: 'Open Before & After Studio →',
          linkUrl: 'https://blu.lk/tools/studio',
        },
      ],
      ctaLabel: 'Open the Free BLU Toolkit',
      ctaUrl: 'https://blu.lk/tools',
      secondaryNote: '100% browser-based. Your photos and client quotes stay private on your device.',
      footerNote: 'BLU Innovations (Private) Limited · Colombo, Sri Lanka',
    },
  },
  {
    id: 'founder-letter',
    name: 'Founder / Community Letter',
    category: 'announcement',
    description: 'Clean editorial layout designed for maximum Gmail Primary inbox placement and replies.',
    subject: 'A quick update from the BLU team in Colombo',
    preheader: 'Why BLU profiles stay free forever and what we are building next for Sri Lankan workers.',
    design: {
      theme: 'clean',
      eyebrow: 'NOTE FROM THE BLU TEAM',
      headline: 'Why your BLU profile and trade tools will always stay free.',
      heroImageUrl: '',
      heroImageAlt: '',
      intro:
        'Hi {{name}},\n\nWhen we started BLU in Sri Lanka, our promise was simple: skilled technicians, craftsmen, and apprentices should never have to pay just to show their work or get discovered.\n\nThis month we upgraded our entire trade toolkit, added hundreds of local hardware stores across all 25 districts, and launched commission-free job matching via WhatsApp.',
      blocks: [
        {
          id: 'note-1',
          tag: 'WHAT YOU CAN DO TODAY',
          title: 'Claim your permanent blu.lk/in/ link',
          body: 'Add 2–3 real job photos and your NVQ or trade qualifications so homeowners and construction companies can trust your craftsmanship before they call.',
          linkLabel: 'Open Your BLU Dashboard →',
          linkUrl: 'https://blu.lk/dashboard',
        },
      ],
      ctaLabel: 'Visit BLU.lk',
      ctaUrl: 'https://blu.lk',
      secondaryNote:
        'Hit reply anytime and tell us what tool or feature would make your daily work easier — we read every single message.\n\n— Team BLU, Colombo',
      footerNote: 'BLU Innovations (Private) Limited · Colombo, Sri Lanka',
    },
  },
];

function escHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '#';
  if (/^https?:\/\//i.test(trimmed) || /^mailto:/i.test(trimmed) || trimmed.startsWith('{{')) {
    return escHtml(trimmed);
  }
  return '#';
}

function nl2brParagraphs(text: string, textColor: string): string {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (paragraphs.length === 0) return '';
  return paragraphs
    .map(
      (p) =>
        `<p style="margin:0 0 14px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;line-height:24px;color:${textColor};">${escHtml(p).replace(/\n/g, '<br />')}</p>`
    )
    .join('\n');
}

/**
 * Compiles VisualNewsletterDesign into clean, table-based, inline-CSS email HTML
 * compatible with Gmail, Apple Mail, Outlook, and mobile clients.
 */
export function renderVisualNewsletterHtml(
  design: VisualNewsletterDesign,
  preheader = ''
): string {
  const isClean = design.theme === 'clean';
  const headerBg =
    design.theme === 'royal' ? '#3268C6' : design.theme === 'clean' ? '#FFFFFF' : '#19345F';
  const headerBorder = isClean ? 'border-bottom:1px solid #D4E2F7;' : '';
  const eyebrowColor = isClean ? '#3268C6' : '#8CB7EE';
  const titleColor = isClean ? '#19345F' : '#FFFFFF';
  const brandWordColor = isClean ? '#19345F' : '#FFFFFF';
  const brandSubColor = isClean ? '#5A6D8A' : '#B7CFF0';

  const heroImageBlock = design.heroImageUrl.trim()
    ? `<tr>
        <td style="padding:0 28px 8px 28px;">
          <img src="${safeUrl(design.heroImageUrl)}" alt="${escHtml(design.heroImageAlt || design.headline)}" width="544" style="display:block;width:100%;max-width:544px;height:auto;border-radius:14px;border:1px solid #D4E2F7;" />
        </td>
      </tr>`
    : '';

  const cardsHtml = design.blocks
    .filter((b) => b.title.trim() || b.body.trim())
    .map((b) => {
      const linkHtml =
        b.linkLabel.trim() && b.linkUrl.trim()
          ? `<p style="margin:12px 0 0 0;"><a href="${safeUrl(b.linkUrl)}" style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:13px;font-weight:700;color:#3268C6;text-decoration:none;">${escHtml(b.linkLabel)}</a></p>`
          : '';
      const tagHtml = b.tag.trim()
        ? `<p style="margin:0 0 6px 0;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#3268C6;">${escHtml(b.tag)}</p>`
        : '';

      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px 0;background-color:#F5F8FF;border:1px solid #D4E2F7;border-radius:14px;">
        <tr>
          <td style="padding:18px 20px;">
            ${tagHtml}
            <h2 style="margin:0 0 6px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:17px;line-height:23px;font-weight:700;color:#1A335D;">${escHtml(b.title)}</h2>
            <p style="margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:14px;line-height:22px;color:#4A5D7A;">${escHtml(b.body).replace(/\n/g, '<br />')}</p>
            ${linkHtml}
          </td>
        </tr>
      </table>`;
    })
    .join('\n');

  const ctaHtml =
    design.ctaLabel.trim() && design.ctaUrl.trim()
      ? `<tr>
          <td align="center" style="padding:10px 28px 24px 28px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td align="center" style="border-radius:999px;background-color:#3268C6;">
                  <a href="${safeUrl(design.ctaUrl)}" style="display:inline-block;padding:14px 28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:14px;font-weight:700;color:#FFFFFF;text-decoration:none;border-radius:999px;">${escHtml(design.ctaLabel)}</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>`
      : '';

  const secondaryHtml = design.secondaryNote.trim()
    ? `<tr>
        <td style="padding:0 28px 24px 28px;border-top:1px solid #EDF3FF;">
          <div style="padding-top:18px;">
            ${nl2brParagraphs(design.secondaryNote, '#4A5D7A')}
          </div>
        </td>
      </tr>`
    : '';

  const preheaderDiv = preheader.trim()
    ? `<div data-blu-preheader="1" style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#EDF3FF;opacity:0;">${escHtml(preheader)}&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;</div>`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="x-apple-disable-message-reformatting" />
  <title>${escHtml(design.headline || 'BLU Sri Lanka Newsletter')}</title>
</head>
<body style="margin:0;padding:0;background-color:#EDF3FF;-webkit-font-smoothing:antialiased;">
  ${preheaderDiv}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#EDF3FF;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #D4E2F7;border-radius:20px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="background-color:${headerBg};${headerBorder}padding:26px 28px 28px 28px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:20px;font-weight:800;letter-spacing:-0.03em;color:${brandWordColor};">
                    BLU<span style="color:${eyebrowColor};">.lk</span>
                  </td>
                  <td align="right" style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;font-weight:600;color:${brandSubColor};">
                    Sri Lanka
                  </td>
                </tr>
              </table>
              ${
                design.eyebrow.trim()
                  ? `<p style="margin:20px 0 8px 0;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:${eyebrowColor};">${escHtml(design.eyebrow)}</p>`
                  : ''
              }
              <h1 style="margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:26px;line-height:33px;font-weight:800;letter-spacing:-0.025em;color:${titleColor};">${escHtml(design.headline)}</h1>
            </td>
          </tr>

          <!-- Intro -->
          <tr>
            <td style="padding:26px 28px 10px 28px;">
              ${nl2brParagraphs(design.intro, '#1A335D')}
            </td>
          </tr>

          ${heroImageBlock}

          <!-- Content Blocks -->
          ${
            cardsHtml
              ? `<tr><td style="padding:8px 28px 10px 28px;">${cardsHtml}</td></tr>`
              : ''
          }

          ${ctaHtml}
          ${secondaryHtml}

          <!-- Compliant Unsubscribe Footer -->
          <tr>
            <td align="center" style="background-color:#F5F8FF;border-top:1px solid #D4E2F7;padding:20px 24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:12px;line-height:19px;color:#5A6D8A;">
              <p style="margin:0 0 6px 0;font-weight:600;color:#1A335D;">${escHtml(design.footerNote || 'BLU Innovations (Private) Limited · Colombo, Sri Lanka')}</p>
              <p style="margin:0;">
                <a href="{{site_url}}" style="color:#3268C6;text-decoration:none;">Visit blu.lk</a>
                &nbsp;·&nbsp;
                <a href="{{site_url}}/tools" style="color:#3268C6;text-decoration:none;">Free Trade Tools</a>
                &nbsp;·&nbsp;
                <a href="{{unsubscribe_url}}" style="color:#5A6D8A;text-decoration:underline;">Unsubscribe in one click</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Replaces merge tags with sample values so the Admin iframe shows realistic preview output.
 */
export function buildNewsletterPreviewHtml(rawHtml: string, preheader = ''): string {
  const year = String(new Date().getFullYear());
  let out = rawHtml
    .replace(/\{\{name\}\}/g, 'Kasun Perera')
    .replace(/\{\{email\}\}/g, 'kasun@blu.lk')
    .replace(/\{\{site_url\}\}/g, 'https://blu.lk')
    .replace(/\{\{unsubscribe_url\}\}/g, '#unsubscribe-preview')
    .replace(/\{\{year\}\}/g, year);

  // Preview-only auto-footer note if custom HTML omitted an unsubscribe anchor
  if (!out.toLowerCase().includes('unsubscribe')) {
    const autoFooter = `<div style="margin:20px auto 0;max-width:600px;background:#EDF3FF;border-radius:12px;padding:14px 18px;text-align:center;font-family:system-ui,sans-serif;font-size:12px;color:#5A6D8A;">Auto-appended on send: <strong style="color:#1A335D;">BLU Sri Lanka</strong> · <a href="#unsubscribe-preview" style="color:#3268C6;text-decoration:underline;">Unsubscribe in one click</a></div>`;
    if (out.toLowerCase().includes('</body>')) {
      out = out.replace(/<\/body>/i, `${autoFooter}</body>`);
    } else {
      out += autoFooter;
    }
  }

  if (preheader && !out.includes('data-blu-preheader')) {
    return out;
  }
  return out;
}
