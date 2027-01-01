import type { Metadata } from 'next';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: 'Developer & Utility Workbench',
  description:
    'Free browser-native JSON formatter, Base64 encoder/decoder, regex tester, and UUID utilities built into the BLU Trade Toolkit.',
  alternates: { canonical: '/tools/developer' },
};

export default function DeveloperToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolJsonLd
        name="Developer & Utility Workbench"
        description="Free browser-native JSON, Base64, regex, and encoding utilities."
        path="/tools/developer"
        category="DeveloperApplication"
      />
      {children}
    </>
  );
}
