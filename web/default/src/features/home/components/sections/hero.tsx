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
import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  BookOpen,
  Braces,
  CheckCircle2,
  Code2,
  Gauge,
  Globe2,
  LockKeyhole,
  MoreHorizontal,
  Route,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import logoMark from '@/assets/kaigongpai/logo-mark.png'
import relayHero from '@/assets/kaigongpai/relay-hero.png'
import { useStatus } from '@/hooks/use-status'
import { Button } from '@/components/ui/button'
import {
  CODEX_HERO_SIGNALS,
  CODEX_HOME_POSITIONING,
  CODEX_SUPPORTED_TOOLS,
} from '../../codex-positioning'
import { useGsapLandingMotion } from '../../hooks'

interface HeroProps {
  className?: string
  isAuthenticated?: boolean
}

const TOOL_ICONS = {
  'Codex CLI': Terminal,
  'Claude Code / CC': Braces,
  Cursor: Code2,
  Trae: Sparkles,
  ZCode: Code2,
  'Cline / Roo': Terminal,
  Continue: Braces,
  Windsurf: Globe2,
  'More clients': MoreHorizontal,
} as const

export function Hero(props: HeroProps) {
  const { t } = useTranslation()
  const { status } = useStatus()
  useGsapLandingMotion()

  const docsUrl =
    (status?.docs_link as string | undefined) || CODEX_HOME_POSITIONING.docsUrl

  const renderDocsButton = () => {
    const isExternal = docsUrl.startsWith('http')
    if (isExternal) {
      return (
        <Button
          variant='outline'
          className='group border-border/50 hover:border-border hover:bg-muted/50 inline-flex h-11 items-center gap-1.5 rounded-lg px-5 text-sm font-medium'
          render={
            <a href={docsUrl} target='_blank' rel='noopener noreferrer' />
          }
        >
          <BookOpen className='text-muted-foreground/80 group-hover:text-foreground size-4 transition-colors duration-200' />
          <span>{t('Docs')}</span>
        </Button>
      )
    }
    return (
      <Button
        variant='outline'
        className='group border-border/50 hover:border-border hover:bg-muted/50 inline-flex h-11 items-center gap-1.5 rounded-lg px-5 text-sm font-medium'
        render={<Link to={docsUrl} />}
      >
        <BookOpen className='text-muted-foreground/80 group-hover:text-foreground size-4 transition-colors duration-200' />
        <span>{t('Docs')}</span>
      </Button>
    )
  }

  return (
    <section className='bg-background border-border/40 relative z-10 overflow-hidden border-b px-6 pt-20 pb-14 md:pt-28 md:pb-20 lg:pt-32'>
      <div
        aria-hidden
        className='pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(135deg,rgba(16,185,129,0.08),transparent_32%,rgba(14,165,233,0.08)_68%,rgba(245,158,11,0.1))]'
      />
      <div
        aria-hidden
        className='absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom,black,transparent_78%)] bg-[size:4rem_4rem] opacity-[0.07]'
      />
      <div
        aria-hidden
        className='absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/45 to-transparent'
      />

      <div className='mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,0.88fr)_minmax(520px,1.12fr)] lg:gap-12'>
        <div
          data-gsap='hero-copy'
          className='flex flex-col items-start text-left'
        >
          <div className='border-border/60 bg-background/80 mb-5 inline-flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-medium shadow-sm backdrop-blur'>
            <span className='relative flex size-8 overflow-hidden rounded-lg border border-emerald-400/25 bg-slate-950'>
              <img
                src={logoMark}
                alt='开工派 Codex logo'
                className='h-full w-full scale-[1.42] object-cover object-[center_34%]'
              />
            </span>
            <span className='text-foreground'>
              {t(CODEX_HOME_POSITIONING.pill)}
            </span>
            <span className='bg-border hidden h-4 w-px sm:block' />
            <span className='hidden items-center gap-1 text-emerald-600 sm:inline-flex dark:text-emerald-400'>
              <CheckCircle2 className='size-3.5' />
              200 OK
            </span>
          </div>

          <h1 className='max-w-3xl text-4xl leading-[1.08] font-bold tracking-normal md:text-5xl lg:text-6xl'>
            {t(CODEX_HOME_POSITIONING.heroTitle)}
            <br />
            <span className='bg-gradient-to-r from-emerald-500 via-sky-500 to-amber-500 bg-clip-text text-transparent'>
              {t(CODEX_HOME_POSITIONING.heroAccent)}
            </span>
          </h1>
          <p className='text-muted-foreground mt-5 max-w-2xl text-base leading-7 md:text-lg'>
            {t(CODEX_HOME_POSITIONING.heroSubtitle)}
          </p>

          <div className='mt-8 flex flex-wrap items-center gap-3'>
            {props.isAuthenticated ? (
              <>
                <Button
                  className='group h-11 rounded-lg px-5 text-sm font-medium'
                  render={<Link to='/dashboard' />}
                >
                  {t('Go to Dashboard')}
                  <ArrowRight className='ml-1.5 size-4 transition-transform duration-200 group-hover:translate-x-0.5' />
                </Button>
                {renderDocsButton()}
              </>
            ) : (
              <>
                <Button
                  className='group h-11 rounded-lg px-5 text-sm font-medium'
                  render={<Link to='/sign-up' />}
                >
                  {t('Start Codex access')}
                  <ArrowRight className='ml-1.5 size-4 transition-transform duration-200 group-hover:translate-x-0.5' />
                </Button>
                <Button
                  variant='outline'
                  className='border-border/50 hover:border-border hover:bg-muted/50 h-11 rounded-lg px-5 text-sm font-medium'
                  render={<Link to='/pricing' />}
                >
                  {t('View plans')}
                </Button>
                {renderDocsButton()}
              </>
            )}
          </div>

          <div className='mt-8 w-full lg:hidden'>
            <HeroVisual />
          </div>

          <div className='mt-8 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3'>
            {CODEX_HERO_SIGNALS.map((signal) => (
              <div
                key={signal.label}
                data-gsap-card
                className='border-border/55 bg-background/70 rounded-lg border p-3 shadow-sm backdrop-blur'
              >
                <div className='text-muted-foreground text-xs'>
                  {t(signal.label)}
                </div>
                <div className='mt-1 text-lg font-semibold tabular-nums'>
                  {signal.value}
                </div>
                <div className='text-muted-foreground mt-1 text-xs'>
                  {t(signal.detail)}
                </div>
              </div>
            ))}
          </div>

          <div className='mt-9 w-full max-w-2xl'>
            <div className='mb-4 flex flex-col gap-1'>
              <span className='text-muted-foreground text-[11px] font-semibold tracking-normal uppercase'>
                {t(CODEX_HOME_POSITIONING.supportedTitle)}
              </span>
              <p className='text-muted-foreground/60 text-xs leading-relaxed'>
                {t(CODEX_HOME_POSITIONING.supportedSubtitle)}
              </p>
            </div>
            <div className='flex flex-wrap items-center gap-3'>
              {CODEX_SUPPORTED_TOOLS.map((tool) => {
                const Icon = TOOL_ICONS[tool.name]
                const className =
                  'group border-border/50 bg-background/75 text-foreground/80 hover:border-emerald-500/35 hover:bg-emerald-500/5 hover:text-foreground flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-sm font-medium shadow-sm backdrop-blur transition-all duration-300 hover:-translate-y-0.5'
                const content = (
                  <>
                    <Icon className='text-muted-foreground/70 group-hover:text-foreground size-5 shrink-0 transition-colors' />
                    <span>{tool.name}</span>
                  </>
                )

                if (!tool.href) {
                  return (
                    <div key={tool.name} className={className}>
                      {content}
                    </div>
                  )
                }

                const isExternal = tool.href.startsWith('http')

                return (
                  <a
                    key={tool.name}
                    href={tool.href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className={className}
                  >
                    {content}
                  </a>
                )
              })}
            </div>
          </div>
        </div>

        <div
          data-gsap='hero-visual'
          className='relative hidden w-full lg:block'
        >
          <HeroVisual />
        </div>
      </div>
    </section>
  )
}

function HeroVisual() {
  return (
    <>
      <div className='relative overflow-hidden rounded-lg border border-white/10 bg-[#071018] shadow-[0_28px_80px_-36px_rgba(2,8,23,0.9)]'>
        <img
          src={relayHero}
          alt='开工派 Codex subscription relay dashboard visual'
          className='h-[390px] w-full object-cover sm:aspect-[1692/930] sm:h-full'
        />
        <div className='absolute inset-0 bg-[linear-gradient(90deg,rgba(2,6,23,0.18),transparent_42%,rgba(2,6,23,0.22))]' />
        <div className='absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#071018] to-transparent' />

        <div
          data-gsap-layer
          data-gsap-float
          className='absolute top-4 left-4 w-[180px] rounded-lg border border-emerald-400/25 bg-slate-950/82 p-3 text-white shadow-2xl backdrop-blur-md sm:top-6 sm:left-6'
        >
          <div className='mb-2 flex items-center justify-between'>
            <span className='text-xs text-white/60'>Route health</span>
            <Gauge className='size-4 text-emerald-300' />
          </div>
          <div className='text-2xl font-semibold text-emerald-300 tabular-nums'>
            99.9%
          </div>
          <div className='mt-2 grid grid-cols-8 gap-1'>
            {Array.from({ length: 16 }).map((_, index) => (
              <span
                key={index}
                data-gsap-flow
                className='h-1 rounded-full bg-emerald-300/80'
              />
            ))}
          </div>
        </div>

        <div
          data-gsap-layer
          className='absolute top-4 right-4 hidden w-[210px] rounded-lg border border-sky-300/20 bg-slate-950/82 p-3 text-white shadow-2xl backdrop-blur-md sm:block lg:top-8'
        >
          <div className='flex items-center gap-2 text-xs text-white/60'>
            <Route className='size-4 text-sky-300' />
            Smart routing
          </div>
          <div className='mt-3 space-y-2 text-xs'>
            <HeroRouteRow label='Claude Code' value='116ms' />
            <HeroRouteRow label='Codex CLI' value='98ms' />
            <HeroRouteRow label='Cursor / Trae' value='124ms' />
          </div>
        </div>

        <div
          data-gsap-layer
          className='absolute right-4 bottom-20 left-4 grid gap-3 sm:bottom-4 sm:grid-cols-[1fr_0.78fr]'
        >
          <div className='rounded-lg border border-white/10 bg-slate-950/86 p-4 text-white shadow-2xl backdrop-blur-md'>
            <div className='mb-3 flex items-center justify-between'>
              <span className='flex items-center gap-2 text-xs text-white/60'>
                <Terminal className='size-4 text-emerald-300' />
                Provider config
              </span>
              <span className='rounded-md border border-emerald-300/20 px-2 py-0.5 text-[11px] text-emerald-200'>
                stream false OK
              </span>
            </div>
            <div className='space-y-1.5 font-mono text-[11px] leading-5 text-white/75 sm:text-xs'>
              <p>
                <span className='text-sky-300'>base_url</span>:{' '}
                <span className='break-all'>https://ai.kaigongpai.com/v1</span>
              </p>
              <p>
                <span className='text-sky-300'>format</span>: Responses API
              </p>
              <p>
                <span className='text-sky-300'>model</span>: gpt-5.5
              </p>
            </div>
          </div>

          <div className='hidden rounded-lg border border-amber-300/20 bg-slate-950/86 p-4 text-white shadow-2xl backdrop-blur-md md:block'>
            <div className='flex items-center gap-2 text-xs text-white/60'>
              <Zap className='size-4 text-amber-300' />
              Cost control
            </div>
            <div className='mt-2 text-3xl font-semibold text-amber-200 tabular-nums'>
              $19+
            </div>
            <p className='mt-1 text-xs leading-5 text-white/60'>
              monthly starter for daily Codex workflows
            </p>
          </div>
        </div>
      </div>

      <div className='mt-4 grid grid-cols-3 gap-3 text-xs'>
        <HeroTrustChip
          icon={<Globe2 className='size-4' />}
          label='CLI / IDE / Agent'
        />
        <HeroTrustChip
          icon={<LockKeyhole className='size-4' />}
          label='API key gated'
        />
        <HeroTrustChip
          icon={<Sparkles className='size-4' />}
          label='Stable first'
        />
      </div>
    </>
  )
}

function HeroRouteRow(props: { label: string; value: string }) {
  return (
    <div className='flex items-center justify-between rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-2'>
      <span className='text-white/70'>{props.label}</span>
      <span className='font-mono text-emerald-200'>{props.value}</span>
    </div>
  )
}

function HeroTrustChip(props: { icon: ReactNode; label: string }) {
  return (
    <div className='border-border/50 bg-background/70 text-muted-foreground flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 shadow-sm backdrop-blur'>
      <span className='text-emerald-500'>{props.icon}</span>
      <span className='truncate'>{props.label}</span>
    </div>
  )
}
