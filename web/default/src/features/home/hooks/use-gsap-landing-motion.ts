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
import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function useGsapLandingMotion() {
  useEffect(() => {
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    gsap.registerPlugin(ScrollTrigger)

    if (reduceMotion) {
      gsap.set('[data-gsap], [data-gsap-section], [data-gsap-card]', {
        clearProps: 'all',
        opacity: 1,
      })
      return
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-gsap="hero-copy"] > *',
        { opacity: 0, y: 26, filter: 'blur(12px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.82,
          ease: 'power3.out',
          stagger: 0.07,
        }
      )

      gsap.fromTo(
        '[data-gsap="hero-visual"]',
        { opacity: 0, x: 32, scale: 0.97, filter: 'blur(10px)' },
        {
          opacity: 1,
          x: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: 1,
          ease: 'power3.out',
          delay: 0.16,
        }
      )

      gsap.fromTo(
        '[data-gsap-layer]',
        { opacity: 0, y: 18, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.72,
          ease: 'back.out(1.4)',
          stagger: 0.08,
          delay: 0.34,
        }
      )

      gsap.to('[data-gsap-float]', {
        y: -10,
        duration: 2.6,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        stagger: 0.18,
      })

      gsap.to('[data-gsap-flow]', {
        xPercent: 8,
        opacity: 0.92,
        duration: 1.8,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        stagger: 0.18,
      })

      gsap.utils.toArray<HTMLElement>('[data-gsap-section]').forEach((node) => {
        const cards = node.querySelectorAll('[data-gsap-card]')
        const targets = cards.length > 0 ? cards : node.children

        gsap.fromTo(
          targets,
          { opacity: 0, y: 28, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.72,
            ease: 'power3.out',
            immediateRender: false,
            stagger: 0.07,
            scrollTrigger: {
              trigger: node,
              start: 'top 78%',
              once: true,
            },
          }
        )
      })
    })

    return () => ctx.revert()
  }, [])
}
