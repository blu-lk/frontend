import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    default: 'BLU Open Source & Trade Toolkit | 19 Free Sri Lankan Technician Calculators & Tool Requests',
    template: '%s | BLU Trade Toolkit',
  },
  description:
    '19 free, open-source browser-native utilities for Sri Lankan electricians, AC technicians, plumbers, masons, welders, and contractors plus community tool requests.',
};

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
