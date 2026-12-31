import type { Metadata } from 'next';
import { getT } from '@/lib/i18n-server';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: 'Plumbing Pipe, Water Tank & Booster Pump Sizer',
  description: 'Calculate Sri Lankan overhead water tank capacity, booster pump horsepower (HP), Total Dynamic Head (TDH), and PPR/uPVC pipe diameters for homes and buildings.',
  alternates: { canonical: '/tools/plumbing' },
  openGraph: {
    title: 'Plumbing Pipe, Water Tank & Booster Pump Sizer | BLU',
    description: 'Size Sri Lankan PE water tanks, booster pumps (HP), Total Dynamic Head, and PPR/uPVC main & branch pipes for multi-storey buildings.',
    url: '/tools/plumbing',
  },
};

export default async function RouteMetadataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const tx = await getT();
  return (
    <>
      <ToolJsonLd
        name="Plumbing Pipe, Water Tank & Booster Pump Sizer"
        description={tx('Size Sri Lankan PE water tanks, booster pumps (HP), Total Dynamic Head, and PPR/uPVC main & branch pipes for multi-storey buildings.')}
        path="/tools/plumbing"
      />
      {children}
    </>
  );
}
