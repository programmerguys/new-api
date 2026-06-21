import { CODEX_RELAY_COPY } from '../../lib/codex-relay-copy'

export const QUOTA_UNITS_PER_USD = 500_000

export const CODEX_HOME_POSITIONING = {
  brandName: CODEX_RELAY_COPY.product.name,
  pill: 'Codex Subscription Relay',
  heroTitle: CODEX_RELAY_COPY.product.name,
  heroAccent: 'Low-cost stable Codex relay',
  heroSubtitle:
    'Codex subscription relay for ZCode, Codex CLI and compatible Responses API clients. Lower monthly cost, stable routing, stream and non-stream support.',
  supportedTitle: 'Built for Codex workflows',
  supportedSubtitle:
    'Use the same base URL and API key across ZCode, Codex CLI and Responses-compatible clients.',
  docsUrl: CODEX_RELAY_COPY.product.docsUrl,
} as const

export const CODEX_SUPPORTED_TOOLS = [
  {
    name: 'ZCode',
    href: 'https://hicode.pro',
  },
  {
    name: 'Codex CLI',
    href: 'https://developers.openai.com/codex',
  },
  {
    name: 'Responses API',
    href: 'https://platform.openai.com/docs/api-reference/responses',
  },
  {
    name: 'More clients',
    href: '',
  },
] as const

export const CODEX_STATS = [
  {
    end: 19,
    prefix: '$',
    suffix: '+',
    label: 'monthly starter price',
  },
  {
    end: 2,
    suffix: '',
    label: 'Codex accounts routed',
  },
  {
    end: 24,
    suffix: '/7',
    label: 'availability target',
  },
  {
    end: 2,
    suffix: '',
    label: 'stream modes supported',
  },
] as const

export const CODEX_FEATURES = {
  primary: [
    {
      id: 'low-cost',
      num: '01',
      title: 'Low-cost monthly access',
      desc: 'Launch tiers start at $19/month and are sized for Codex subscription routing.',
      span: 'md:col-span-2',
      iconName: 'DollarSign',
      visualItems: ['Starter $19', 'Standard $49', 'Pro $99', 'Team $199'],
    },
    {
      id: 'stable',
      num: '02',
      title: 'Stable routing',
      desc: 'Priority channels, account weights and health checks keep traffic away from exhausted accounts.',
      span: 'md:col-span-1',
      iconName: 'Shield',
      visualItems: ['Healthy', 'Fallback', 'Priority'],
    },
    {
      id: 'responses',
      num: '03',
      title: 'Responses compatible',
      desc: 'Works with /v1/responses, tool calls, stream mode and non-stream aggregation.',
      span: 'md:col-span-1',
      iconName: 'Workflow',
      visualItems: ['input list', 'tools', 'stream false'],
    },
    {
      id: 'developer',
      num: '04',
      title: 'ZCode and CLI ready',
      desc: 'Drop the base URL and API key into your client and keep using Codex-style workflows.',
      span: 'md:col-span-2',
      iconName: 'Code',
      visualItems: ['ZCode', 'Codex CLI', 'WebFetch', 'API Key'],
    },
  ],
  secondary: [
    {
      title: 'Usage visibility',
      desc: 'Track per-request cost, subscription usage and remaining quota.',
      iconName: 'Gauge',
    },
    {
      title: 'Fast relay path',
      desc: 'Keep streaming responses moving quickly through the relay.',
      iconName: 'Zap',
    },
    {
      title: 'Team-ready plans',
      desc: 'Higher tiers can be split across multiple active users.',
      iconName: 'Users',
    },
    {
      title: 'Focused support',
      desc: 'The platform stays narrow: Codex subscription relay first.',
      iconName: 'HeartHandshake',
    },
  ],
} as const

export const CODEX_HOW_IT_WORKS = [
  {
    num: '1',
    title: 'Choose a plan',
    desc: 'Start with a monthly Codex relay tier sized for your development workload.',
    iconName: 'CreditCard',
  },
  {
    num: '2',
    title: 'Paste provider config',
    desc: 'Set Base URL to https://ai.kaigongpai.com/v1 and use your API key.',
    iconName: 'Settings',
  },
  {
    num: '3',
    title: 'Route Codex work',
    desc: 'Use ZCode, Codex CLI or any compatible Responses API client.',
    iconName: 'Terminal',
  },
] as const

export const CODEX_LAUNCH_PLANS = [
  {
    title: 'Starter',
    subtitle: 'Low-cost monthly Codex relay for light personal use.',
    priceAmount: 19,
    durationUnit: 'month',
    durationValue: 1,
    quotaDollars: 25,
    quotaResetPeriod: 'monthly',
    maxPurchasePerUser: 0,
    sortOrder: 90,
  },
  {
    title: 'Standard',
    subtitle: 'Recommended tier for daily ZCode and Codex CLI work.',
    priceAmount: 49,
    durationUnit: 'month',
    durationValue: 1,
    quotaDollars: 80,
    quotaResetPeriod: 'monthly',
    maxPurchasePerUser: 0,
    sortOrder: 80,
  },
  {
    title: 'Pro',
    subtitle: 'Higher monthly allowance and priority routing.',
    priceAmount: 99,
    durationUnit: 'month',
    durationValue: 1,
    quotaDollars: 190,
    quotaResetPeriod: 'monthly',
    maxPurchasePerUser: 0,
    sortOrder: 70,
  },
  {
    title: 'Team',
    subtitle: 'Shared monthly relay access for a small team.',
    priceAmount: 199,
    durationUnit: 'month',
    durationValue: 1,
    quotaDollars: 420,
    quotaResetPeriod: 'monthly',
    maxPurchasePerUser: 0,
    sortOrder: 60,
  },
] as const

export function quotaDollarsToUnits(amount: number): number {
  return Math.round(amount * QUOTA_UNITS_PER_USD)
}
