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
import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { AnimateInView } from '@/components/animate-in-view'
import { CODEX_HOME_POSITIONING } from '../../codex-positioning'

interface CTAProps {
  className?: string
  isAuthenticated?: boolean
}

export function CTA(props: CTAProps) {
  const { t } = useTranslation()

  if (props.isAuthenticated) {
    return null
  }

  return (
    <section
      data-gsap-section
      className='relative z-10 overflow-hidden px-6 py-24 md:py-32'
    >
      <div
        aria-hidden
        className='absolute inset-0 -z-10 bg-[linear-gradient(135deg,rgba(16,185,129,0.08),transparent_44%,rgba(245,158,11,0.1))] opacity-80'
      />

      <AnimateInView
        data-gsap-card
        className='mx-auto max-w-2xl text-center'
        animation='scale-in'
      >
        <h2 className='text-2xl leading-tight font-bold tracking-normal md:text-4xl'>
          {t('Start routing Codex through')}
          <br />
          <span className='bg-gradient-to-r from-emerald-500 via-sky-500 to-amber-500 bg-clip-text text-transparent'>
            {CODEX_HOME_POSITIONING.brandName}
          </span>
        </h2>
        <p className='text-muted-foreground/80 mx-auto mt-5 max-w-md text-sm leading-relaxed md:text-base'>
          {t(
            'Use a low-cost monthly plan, paste one provider config, and keep Codex CLI, Claude Code, Cursor, Trae and other AI coding clients moving.'
          )}
        </p>
        <div className='mt-8 flex items-center justify-center gap-3'>
          <Button className='group rounded-lg' render={<Link to='/sign-up' />}>
            {t('Create account')}
            <ArrowRight className='ml-1 size-3.5 transition-transform duration-200 group-hover:translate-x-0.5' />
          </Button>
          <Button
            variant='outline'
            className='border-border/50 hover:border-border hover:bg-muted/50 rounded-lg'
            render={<Link to='/pricing' />}
          >
            {t('View plans')}
          </Button>
        </div>
      </AnimateInView>
    </section>
  )
}
