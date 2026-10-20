'use client'
import { useHeaderTheme } from '@/providers/HeaderTheme'
import React, { useEffect } from 'react'

import type { Page } from '@/payload-types'

import { cn } from '@/utilities/ui'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'

export const HighImpactHero: React.FC<Page['hero']> = ({ links, media, richText }) => {
  const { setHeaderTheme } = useHeaderTheme()

  useEffect(() => {
    setHeaderTheme('dark')
  })

  return (
    // `isolate` gives this wrapper its own stacking context. Without it the image's -z-10 paints
    // behind the wrapper's own beige background, so the hero image never shows.
    <div className="relative isolate -mt-[10.4rem] flex items-center justify-center bg-[#ecd2b6] text-[#4f3434]">
      <div className="container mb-8 z-10 relative flex items-center justify-center">
        <div
          className={cn(
            'max-w-[36.5rem] md:text-center',
            // Soft panel so the dark text stays readable over a busy photo.
            media && typeof media === 'object' && 'rounded-xl bg-[#ecd2b6]/75 p-6 backdrop-blur-[2px]',
          )}
        >
          {richText && <RichText className="mb-6" data={richText} enableGutter={false} />}
          {Array.isArray(links) && links.length > 0 && (
            <ul className="flex md:justify-center gap-4">
              {links.map(({ link }, i) => {
                return (
                  <li key={i}>
                    <CMSLink {...link} />
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
      <div className="min-h-[80vh] select-none">
        {media && typeof media === 'object' && (
          <Media fill imgClassName="-z-10 object-cover" priority resource={media} />
        )}
      </div>
    </div>
  )
}
