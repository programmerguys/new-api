/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
/**
 * Home page constants
 * All hardcoded data for home page sections
 */
import { type TFunction } from 'i18next'

// Layout - Main base classes
export const MAIN_BASE_CLASSES = 'bg-background text-foreground w-full'

// Hero section - AI Applications (Left side)
export const AI_APPLICATIONS = [
  'Codex CLI',
  'Claude Code',
  'Cursor',
  'Trae',
] as const

// Hero section - AI Models (Right side)
export const AI_MODELS = [
  'gpt-5.5',
  'Responses',
  'Stream',
  'Non-stream',
  'Tools',
  'Routing',
] as const

// Hero section - Gateway Features
export const GATEWAY_FEATURES = [
  'Codex Relay',
  'Low-cost Plans',
  'Stable Routing',
  'Usage Visibility',
  'Claude Code',
  'Cursor',
  'Trae',
  'Codex CLI',
  'Tool Calls',
  'Stream Mode',
  'Non-stream Mode',
  'Priority Accounts',
] as const

// Stats section - Default statistics
export const DEFAULT_STATS = [
  {
    value: '19',
    suffix: '+',
    description: 'monthly starter price',
  },
  {
    value: '2',
    suffix: '',
    description: 'Codex accounts routed',
  },
  {
    value: '24',
    suffix: '/7',
    description: 'availability target',
  },
  {
    value: '2',
    suffix: '',
    description: 'stream modes supported',
  },
] as const

// Features section - Default features
export const DEFAULT_FEATURES = [
  {
    title: 'Low-cost monthly access',
    description:
      'Launch tiers start at $19/month and are sized for Codex subscription routing.',
    iconName: 'DollarSign',
  },
  {
    title: 'Stable routing',
    description:
      'Priority channels, account weights and health checks keep traffic away from exhausted accounts.',
    iconName: 'Shield',
  },
  {
    title: 'Responses compatible',
    description:
      'Works with /v1/responses, tool calls, stream mode and non-stream aggregation.',
    iconName: 'Workflow',
  },
  {
    title: 'CLI, IDE and agent ready',
    description:
      'Drop the base URL and API key into clients that support custom OpenAI-compatible or Responses API providers.',
    iconName: 'Code',
  },
  {
    title: 'Usage visibility',
    description: 'Track per-request cost, subscription usage and remaining quota.',
    iconName: 'Gauge',
  },
  {
    title: 'Fast relay path',
    description: 'Keep streaming responses moving quickly through the relay.',
    iconName: 'Zap',
  },
  {
    title: 'Team-ready plans',
    description: 'Higher tiers can be split across multiple active users.',
    iconName: 'Users',
  },
  {
    title: 'Focused support',
    description: 'The platform stays narrow: Codex subscription relay first.',
    iconName: 'HeartHandshake',
  },
] as const

export function getGatewayFeatures(t: TFunction) {
  return GATEWAY_FEATURES.map((feature) => t(feature))
}

export function getDefaultStats(t: TFunction) {
  return DEFAULT_STATS.map((stat) => ({
    ...stat,
    description: stat.description ? t(stat.description) : undefined,
  }))
}

export function getDefaultFeatures(t: TFunction) {
  return DEFAULT_FEATURES.map((feature) => ({
    ...feature,
    title: t(feature.title),
    description: t(feature.description),
  }))
}
