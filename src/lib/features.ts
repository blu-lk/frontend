export const BLU_FEATURES = {
  // Legacy home-services marketplace remains strictly dormant by default.
  marketplace: process.env.NEXT_PUBLIC_FEATURE_MARKETPLACE === 'true',

  // Milestone 3 Professional Network & Careers enabled by default.
  careers: process.env.NEXT_PUBLIC_FEATURE_CAREERS !== 'false',
  network: process.env.NEXT_PUBLIC_FEATURE_NETWORK !== 'false',

  // Overseas employment remains strictly disabled until SLBFE compliance sign-off.
  overseasJobs: process.env.NEXT_PUBLIC_FEATURE_OVERSEAS_JOBS === 'true',
} as const;
