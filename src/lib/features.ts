export const BLU_FEATURES = {
  // Legacy home-services marketplace remains dormant by default.
  marketplace: process.env.NEXT_PUBLIC_FEATURE_MARKETPLACE === 'true',

  // Milestone 3 feature flags: stay false during Milestone 2 to avoid broken links.
  careers: process.env.NEXT_PUBLIC_FEATURE_CAREERS === 'true',
  network: process.env.NEXT_PUBLIC_FEATURE_NETWORK === 'true',

  // Overseas employment remains strictly disabled until SLBFE compliance sign-off.
  overseasJobs: process.env.NEXT_PUBLIC_FEATURE_OVERSEAS_JOBS === 'true',
} as const;
