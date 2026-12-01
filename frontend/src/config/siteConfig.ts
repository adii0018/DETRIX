export interface NavItem {
  label: string;
  href: string;
  isExternal?: boolean;
}

export interface BentoFeature {
  id: string;
  title: string;
  description: string;
  badge: string;
  span: 'wide' | 'tall' | 'standard';
  metric?: string;
  metricLabel?: string;
}

export interface WorkflowStep {
  step: string;
  title: string;
  subtitle: string;
  description: string;
}

export interface TechGroup {
  category: string;
  items: { name: string; role: string }[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const siteConfig = {
  brand: {
    name: 'DETRIX',
    tagline: 'Investigate. Connect. Prevent.',
    description:
      'A financial crime investigation workspace that connects related activity, explains risk signals, and keeps people in control of decisions.',
  },
  theme: {
    mode: 'light' as const,
    accent: '#D9563B',
    accentForeground: '#FFFCF6',
    background: '#F7F3EA',
    surface: '#FFFCF6',
    primaryText: '#26362E',
    secondaryText: '#6F7368',
    border: '#DDD6C8',
    mutedSurface: '#EEE8DC',
  },
  announcement: {
    badge: 'Product preview',
    message: 'Explore a clearer way to review connected financial activity.',
    ctaLabel: 'See how it works',
    ctaHref: '/#how-it-works',
  },
  navigation: [
    { label: 'What it solves', href: '/#intelligence' },
    { label: 'How it works', href: '/#how-it-works' },
    { label: 'Product tour', href: '/#technology' },
    { label: 'FAQ', href: '/#faq' },
  ] as NavItem[],
  sections: {
    announcement: true,
    trust: true,
    problemSolution: true,
    features: true,
    showcase: true,
    storytelling: true,
    howItWorks: true,
    technology: false,
    impact: true,
    faq: true,
    finalCTA: true,
  },
  hero: {
    eyebrow: 'Financial crime investigation workspace',
    titlePrefix: 'Bring connected activity into',
    titleEmphasis: 'clear view',
    description:
      'Spot relationships between accounts, devices, and transfers. Review the evidence, see relevant guidance, and keep important decisions in human hands.',
    primaryCTA: { label: 'Request access', href: '/register' },
    secondaryCTA: { label: 'Sign in', href: '/login' },
    metrics: [
      { value: 'Accounts + devices', label: 'Connected in one view' },
      { value: 'Evidence + guidance', label: 'Clear reasons to review' },
      { value: 'Analyst approval', label: 'For sensitive actions' },
    ],
  },
  trustSignals: [
    { label: 'Investigations', value: 'Connected account activity' },
    { label: 'Risk', value: 'Evidence you can review' },
    { label: 'Policies', value: 'Linked source citations' },
    { label: 'Decisions', value: 'Reviewed by your team' },
  ],
  bentoFeatures: [
    {
      id: 'gsql-traversal',
      title: 'See connected activity',
      description:
        'Follow the links between accounts, devices, and transfers to see patterns that are easy to miss one transaction at a time.',
      badge: 'Connected view',
      span: 'wide',
      metric: '4 hops',
      metricLabel: 'Follow activity across accounts',
    },
    {
      id: 'noisy-or',
      title: 'Understand why an alert matters',
      description:
        'Each risk score comes with the activity that influenced it, so analysts can review the reasons behind a recommendation.',
      badge: 'Evidence included',
      span: 'standard',
      metric: 'Clear reasons',
      metricLabel: 'Behind every risk score',
    },
    {
      id: 'policy-rag',
      title: 'Find relevant policy guidance',
      description:
        'Review matching financial crime guidance with citations that lead back to the source text.',
      badge: 'Source citations',
      span: 'standard',
      metric: 'Source linked',
      metricLabel: 'For policy guidance',
    },
    {
      id: 'human-governance',
      title: 'Keep people in control',
      description:
        'Sensitive recommendations wait for the right reviewer. DETRIX does not make account restrictions on its own.',
      badge: 'Analyst reviewed',
      span: 'tall',
      metric: 'Human review',
      metricLabel: 'Before sensitive actions',
    },
    {
      id: 'sha256-ledger',
      title: 'Keep a clear decision history',
      description:
        'See who reviewed a case, what decision they recorded, and how the investigation progressed.',
      badge: 'Review history',
      span: 'wide',
      metric: 'Every decision',
      metricLabel: 'Recorded for later review',
    },
  ] as BentoFeature[],
  workflow: [
    {
      step: '01',
      title: 'Open an alert',
      subtitle: 'Start with the case',
      description: 'See the account, the activity that raised concern, and its current review status.',
    },
    {
      step: '02',
      title: 'Explore connections',
      subtitle: 'Follow related activity',
      description: 'Move between linked accounts, devices, and transfers to understand the wider picture.',
    },
    {
      step: '03',
      title: 'Review evidence',
      subtitle: 'Check the reasons',
      description: 'Compare the activity with relevant policy guidance and source citations.',
    },
    {
      step: '04',
      title: 'Record a decision',
      subtitle: 'Keep an analyst in control',
      description: 'Approve, dismiss, or escalate the recommendation and keep a record of what happened.',
    },
  ] as WorkflowStep[],
  technologies: [] as TechGroup[],
  faq: [
    {
      question: 'Does DETRIX make decisions automatically?',
      answer:
        'No. DETRIX highlights activity and suggests next steps. An authorized team member reviews the evidence and records the decision.',
    },
    {
      question: 'What can I review in a case?',
      answer:
        'You can explore related accounts, devices, and transfers; see why an alert was raised; and review relevant policy citations.',
    },
    {
      question: 'How do I see where a recommendation came from?',
      answer:
        'Open the case to review its supporting activity and linked policy sources. The activity log shows who recorded each decision.',
    },
    {
      question: 'Is the information on this site real customer data?',
      answer:
        'No. The product preview uses sample data to demonstrate the review experience.',
    },
  ] as FaqItem[],
  footer: {
    copyright: '© 2026 DETRIX Intelligence Systems. Built for clearer financial crime investigations.',
  },
};
