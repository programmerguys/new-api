import { describe, expect, test } from 'bun:test'
import { CODEX_RELAY_COPY } from '../../lib/codex-relay-copy'
import {
  CODEX_FAQS,
  CODEX_HOME_POSITIONING,
  CODEX_LAUNCH_PLANS,
  CODEX_SEO_KEYWORDS,
  CODEX_SUPPORTED_TOOLS,
} from './codex-positioning'

describe('开工派 Codex positioning', () => {
  test('keeps the public brand focused on Codex subscription relay', () => {
    expect(CODEX_HOME_POSITIONING.brandName).toBe('开工派 Codex')
    expect(CODEX_HOME_POSITIONING.heroTitle).toContain('Codex')
    expect(CODEX_HOME_POSITIONING.heroSubtitle).toContain('Codex CLI')
    expect(CODEX_HOME_POSITIONING.heroSubtitle).toContain('Claude Code')
    expect(CODEX_HOME_POSITIONING.heroSubtitle).toContain('Cursor')
    expect(CODEX_HOME_POSITIONING.heroSubtitle).toContain('Trae')
    expect(CODEX_HOME_POSITIONING.heroSubtitle).toContain('stream false')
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
    const toolNames = CODEX_SUPPORTED_TOOLS.map((tool) => tool.name)
    expect(toolNames).toContain('Codex CLI')
    expect(toolNames).toContain('Claude Code / CC')
    expect(toolNames).toContain('Cursor')
    expect(toolNames).toContain('Trae')
    expect(toolNames).toContain('ZCode')
    expect(toolNames).toContain('Cline / Roo')
    expect(toolNames).toContain('Continue')
    expect(toolNames).toContain('Windsurf')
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
    expect(CODEX_RELAY_COPY.metadata.htmlTitle).toContain('开工派 Codex')
    expect(CODEX_RELAY_COPY.metadata.htmlTitle).toContain('New API')
    expect(CODEX_RELAY_COPY.metadata.description).toContain('Responses API')
  })

  test('keeps GEO and SEO copy aligned with the Codex relay use case', () => {
    expect(CODEX_SEO_KEYWORDS).toContain('Codex 中转')
    expect(CODEX_SEO_KEYWORDS).toContain('stream false')
    expect(CODEX_FAQS.map((item) => item.question)).toContain(
      '它是否支持 stream false？'
    )
    expect(CODEX_FAQS.map((item) => item.answer).join('\n')).toContain(
      'https://ai.kaigongpai.com/v1'
    )
  })
})
