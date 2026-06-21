import { describe, expect, test } from 'bun:test'
import { CODEX_RELAY_COPY } from '../../lib/codex-relay-copy'
import {
  CODEX_HOME_POSITIONING,
  CODEX_LAUNCH_PLANS,
  CODEX_SUPPORTED_TOOLS,
} from './codex-positioning'

describe('CyberPoet Codex positioning', () => {
  test('keeps the public brand focused on Codex subscription relay', () => {
    expect(CODEX_HOME_POSITIONING.brandName).toBe('CyberPoet Codex')
    expect(CODEX_HOME_POSITIONING.heroTitle).toContain('Codex')
    expect(CODEX_HOME_POSITIONING.heroSubtitle).toContain('ZCode')
    expect(CODEX_HOME_POSITIONING.heroSubtitle).toContain('Codex CLI')
  })

  test('keeps the launch pricing ladder low-cost and complete', () => {
    expect(CODEX_LAUNCH_PLANS.map((plan) => plan.priceAmount)).toEqual([
      19, 49, 99, 199,
    ])
    expect(CODEX_LAUNCH_PLANS.map((plan) => plan.title)).toEqual([
      'Starter',
      'Standard',
      'Pro',
      'Team',
    ])
  })

  test('names the client tools this site is built for', () => {
    expect(CODEX_SUPPORTED_TOOLS.map((tool) => tool.name)).toContain('ZCode')
    expect(CODEX_SUPPORTED_TOOLS.map((tool) => tool.name)).toContain(
      'Codex CLI'
    )
  })

  test('keeps shared navigation and billing copy scoped to Codex relay', () => {
    expect(CODEX_RELAY_COPY.navigation.publicPricing).toBe(
      'Codex Relay Catalog'
    )
    expect(CODEX_RELAY_COPY.navigation.wallet).toBe('Codex Wallet')
    expect(CODEX_RELAY_COPY.wallet.plansTitle).toBe('Codex Relay Plans')
    expect(CODEX_RELAY_COPY.admin.subscriptionTitle).toBe(
      'Codex Plan Management'
    )
  })

  test('preserves protected New API identity in browser metadata', () => {
    expect(CODEX_RELAY_COPY.metadata.htmlTitle).toContain('CyberPoet Codex')
    expect(CODEX_RELAY_COPY.metadata.htmlTitle).toContain('New API')
    expect(CODEX_RELAY_COPY.metadata.description).toContain('Responses API')
  })
})
