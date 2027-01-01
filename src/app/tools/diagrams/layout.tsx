import type { Metadata } from 'next';
import { ToolJsonLd } from '@/components/seo/ToolJsonLd';

export const metadata: Metadata = {
  title: 'Site Diagrams & Wiring Sketch Studio',
  description:
    'Draw electrical single-line diagrams, plumbing schematics, and site layouts free in your browser and export crisp PNG/SVG plans.',
  alternates: { canonical: '/tools/diagrams' },
};

export default function DiagramsToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolJsonLd
        name="Site Diagrams & Wiring Sketch Studio"
        description="Free browser-native technical diagram and schematic drawing tool for Sri Lankan technicians."
        path="/tools/diagrams"
      />
      {children}
    </>
  );
}
