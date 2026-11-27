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
import { Settings, Zap, BarChart3 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { AnimateInView } from '@/components/animate-in-view'

export function HowItWorks() {
  const { t } = useTranslation()

  const steps = [
    {
      num: '1',
      title: t('Configure'),
      desc: t(
        'Add your API keys, set up channels and configure access permissions'
      ),
      icon: <Settings className='size-6' strokeWidth={1.5} />,
    },
    {
      num: '2',
      title: t('Connect'),
      desc: t(
        'Connect through OpenAI, Claude, Gemini, and other compatible API routes'
      ),
      icon: <Zap className='size-6' strokeWidth={1.5} />,
    },
    {
      num: '3',
      title: t('Monitor'),
      desc: t('Track usage, costs and performance with real-time analytics'),
      icon: <BarChart3 className='size-6' strokeWidth={1.5} />,
    },
  ]

  return (
    <section className='border-border relative z-10 border-t px-6 py-16 md:py-24'>
      <div className='mx-auto max-w-6xl'>
        <AnimateInView className='mb-12'>
          <div className='poster-grid'>
            <p className='t-overline text-muted-foreground col-span-4 md:col-span-8 lg:col-span-3'>
              {t('How It Works')}
            </p>
            <h2 className='t-h2 col-span-4 mt-3 md:col-span-8 lg:col-span-8 lg:col-start-5 lg:mt-0'>
              {t('Three steps to get started')}
            </h2>
          </div>
        </AnimateInView>

        <div className='border-border grid gap-px border-t border-l md:grid-cols-3'>
          {steps.map((step, i) => (
            <AnimateInView
              key={step.num}
              delay={i * 150}
              animation='fade-up'
              className='border-border bg-card relative flex flex-col items-start border-r border-b p-7'
            >
              <div className='mb-6 flex w-full items-start justify-between'>
                <div className='text-muted-foreground border-border flex size-12 items-center justify-center border'>
                  {step.icon}
                </div>
                <span className='poster-figure text-muted-foreground text-[1.75rem]! leading-none'>
                  {step.num}
                </span>
              </div>
              <h3 className='mb-2 text-[1rem] font-semibold tracking-[-0.01em]'>
                {step.title}
              </h3>
              <p className='text-muted-foreground text-[0.8125rem] leading-relaxed'>
                {step.desc}
              </p>
            </AnimateInView>
          ))}
        </div>
      </div>
    </section>
  )
}
