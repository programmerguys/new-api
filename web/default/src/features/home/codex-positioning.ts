import { CODEX_RELAY_COPY } from '../../lib/codex-relay-copy'

export const QUOTA_UNITS_PER_USD = 500_000

export const CODEX_HOME_POSITIONING = {
  brandName: CODEX_RELAY_COPY.product.name,
  pill: '主流 AI 编程客户端可用',
  heroTitle: CODEX_RELAY_COPY.product.name,
  heroAccent: '低价、稳定、响应快的 Codex 中转',
  heroSubtitle:
    '专注 Codex 订阅中转，面向 Codex CLI、Claude Code/CC、Cursor、Trae、ZCode、Cline/Roo、Continue、Windsurf 等主流 AI 编程客户端。一个 Base URL，一把 API Key，低月费、稳定路由，同时支持 stream true 和 stream false。',
  supportedTitle: 'Built for AI coding clients',
  supportedSubtitle:
    'Use the same base URL and API key across Codex CLI, Claude Code, Cursor, Trae and other OpenAI/Responses-compatible clients.',
  docsUrl: CODEX_RELAY_COPY.product.docsUrl,
} as const

export const CODEX_HERO_SIGNALS = [
  {
    label: 'Starter price',
    value: '$19/mo',
    detail: '低门槛月付',
  },
  {
    label: 'Stream modes',
    value: 'true + false',
    detail: '兼容更多客户端',
  },
  {
    label: 'Base URL',
    value: '/v1',
    detail: 'OpenAI-style 接入',
  },
] as const

export const CODEX_SUPPORTED_TOOLS = [
  {
    name: 'Codex CLI',
    href: '/integrations/codex-cli/',
  },
  {
    name: 'Claude Code / CC',
    href: '/integrations/claude-code/',
  },
  {
    name: 'Cursor',
    href: '/integrations/cursor/',
  },
  {
    name: 'Trae',
    href: '/integrations/trae/',
  },
  {
    name: 'ZCode',
    href: '/integrations/zcode/',
  },
  {
    name: 'Cline / Roo',
    href: '/integrations/cline/',
  },
  {
    name: 'Continue',
    href: '/integrations/continue/',
  },
  {
    name: 'Windsurf',
    href: '/integrations/windsurf/',
  },
  {
    name: 'More clients',
    href: '/docs/base-url/',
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
      title: 'Mainstream client compatible',
      desc: 'Works with Codex CLI, Claude Code/CC, Cursor, Trae, ZCode, Cline/Roo, Continue, Windsurf and other OpenAI/Responses-compatible clients.',
      span: 'md:col-span-1',
      iconName: 'Workflow',
      visualItems: ['input list', 'tools', 'stream false'],
    },
    {
      id: 'developer',
      num: '04',
      title: 'CLI, IDE and agent ready',
      desc: 'Drop the base URL and API key into any client that supports custom OpenAI-compatible or Responses API providers.',
      span: 'md:col-span-2',
      iconName: 'Code',
      visualItems: ['Codex CLI', 'Claude Code', 'Cursor', 'Trae', 'API Key'],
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

export const CODEX_SEO_KEYWORDS = [
  'Codex 中转',
  'Codex 订阅中转',
  'Codex API relay',
  'Codex CLI API key',
  'Claude Code API',
  'Cursor custom provider',
  'Trae AI API',
  'ZCode Codex provider',
  'Cline Roo Code',
  'Continue OpenAI provider',
  'Windsurf custom endpoint',
  'Responses API compatible',
  'stream false',
  '低价 Codex',
  '稳定 Codex',
] as const

export const CODEX_FAQS = [
  {
    question: '开工派 Codex 是什么？',
    answer:
      '开工派 Codex 是专注 Codex 订阅中转的服务，把订阅能力封装成兼容 OpenAI/Responses API 的 Base URL 和 API Key，方便接入 Codex CLI、Claude Code/CC、Cursor、Trae、ZCode、Cline/Roo、Continue、Windsurf 等主流 AI 编程客户端。',
  },
  {
    question: '为什么说它高性价比？',
    answer:
      '平台按月度套餐提供中转额度，Starter 低至 $19/月，比单独配置多个订阅账号更适合轻量和日常开发工作流。',
  },
  {
    question: '它是否支持 stream false？',
    answer:
      '支持。开工派 Codex 同时面向 stream true 实时输出和 stream false 聚合输出，减少 Codex CLI、Claude Code、Cursor、Trae、ZCode、Cline/Roo 等客户端的兼容性问题。',
  },
  {
    question: '哪些客户端可以用？',
    answer:
      '只要客户端支持自定义 OpenAI-compatible Base URL、API Key 或 Responses API 格式，就可以接入；常见包括 Codex CLI、Claude Code/CC、Cursor、Trae、ZCode、Cline、Roo Code、Continue、Windsurf 等。',
  },
  {
    question: '应该如何配置客户端？',
    answer:
      '在客户端自定义 provider 中填写 Base URL：https://ai.kaigongpai.com/v1，API format 选择 Responses API，再填入平台生成的 API Key。',
  },
  {
    question: '这个服务适合谁？',
    answer:
      '适合需要稳定使用 Codex 风格开发工作流的人，包括 Codex CLI、Claude Code、Cursor、Trae、ZCode、Cline/Roo、Continue、Windsurf 用户，以及希望控制月度成本的小团队。',
  },
] as const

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
    desc: 'Use Codex CLI, Claude Code, Cursor, Trae or any compatible OpenAI/Responses API client.',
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
    subtitle: 'Recommended tier for daily AI coding client work.',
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
