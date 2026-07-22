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
import { HelpCircle, SearchCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { CODEX_FAQS, CODEX_SEO_KEYWORDS } from '../../codex-positioning'

export function FAQ() {
  const { t } = useTranslation()

  return (
    <section
      data-gsap-section
      className='border-border/40 relative z-10 border-t px-6 py-20 md:py-28'
      aria-labelledby='codex-faq-title'
    >
      <div className='mx-auto max-w-6xl'>
        <div data-gsap-card className='mb-12 max-w-2xl'>
          <div className='border-border/60 bg-muted/30 text-muted-foreground mb-4 inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium'>
            <SearchCheck className='size-4 text-emerald-500' />
            GEO / SEO ready
          </div>
          <h2
            id='codex-faq-title'
            className='text-2xl font-bold tracking-normal md:text-3xl'
          >
            {t('Codex 中转常见问题')}
          </h2>
          <p className='text-muted-foreground mt-3 text-sm leading-7 md:text-base'>
            {t(
              '用结构化问答解释服务边界、客户端配置和高性价比逻辑，便于搜索引擎与 AI answer engine 准确引用。'
            )}
          </p>
        </div>

        <div className='grid gap-4 md:grid-cols-2'>
          {CODEX_FAQS.map((item) => (
            <article
              key={item.question}
              data-gsap-card
              className='border-border/55 bg-background/80 rounded-lg border p-5 shadow-sm transition-colors duration-200 hover:border-emerald-500/35 hover:bg-emerald-500/[0.03]'
            >
              <div className='mb-3 flex items-start gap-3'>
                <span className='mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'>
                  <HelpCircle className='size-4' />
                </span>
                <h3 className='text-base font-semibold tracking-normal'>
                  {t(item.question)}
                </h3>
              </div>
              <p className='text-muted-foreground text-sm leading-7'>
                {t(item.answer)}
              </p>
            </article>
          ))}
        </div>

        <div
          data-gsap-card
          className='mt-8 flex flex-wrap gap-2'
          aria-label='Codex relay SEO keywords'
        >
          {CODEX_SEO_KEYWORDS.map((keyword) => (
            <span
              key={keyword}
              className='border-border/50 bg-muted/20 text-muted-foreground rounded-lg border px-3 py-2 text-xs'
            >
              {keyword}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
