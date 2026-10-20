import { SetHomeChrome } from '@/components/HomePage/SetHomeChrome'
import type { HomePageBlock, Media } from '@/payload-types'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

const imageClassNames = ['mt-6 h-44 w-auto', 'mt-4 h-52 w-auto']

const mediaSrc = (media: number | Media | null | undefined) => {
  if (!media || typeof media !== 'object') return null

  if (!media.url) return null

  return {
    alt: media.alt || '',
    src: getMediaUrl(media.url, media.updatedAt),
    width: media.width || 600,
    height: media.height || 600,
  }
}

const phoneHref = (phone: string) => {
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 10) return `tel:+1${digits}`
  if (digits.length > 10) return `tel:+${digits}`
  return `tel:${digits}`
}

export const HomePageBlockComponent: React.FC<HomePageBlock> = ({
  portrait,
  welcomeHeading,
  welcomeText,
  services,
  phone,
  email,
  location,
  aboutLabel,
  aboutUrl,
  bookingLabel,
  bookingUrl,
}) => {
  const portraitMedia = mediaSrc(portrait)

  // The first service that actually renders an image is the page's Largest Contentful Paint
  // element. A service without a link, or without an image, renders nothing there, so index 0 is
  // not always the right one.
  const firstServiceImageIndex = Array.isArray(services)
    ? services.findIndex((service) => service.url && mediaSrc(service.image))
    : -1

  return (
    <main data-page="home" className="flex-1 text-[#4f3434]">
      <SetHomeChrome />

      <section className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-6 pb-24 pt-10 md:flex-row md:justify-center md:gap-8 md:pt-16">
        {portraitMedia && (
          <Image
            src={portraitMedia.src}
            alt={portraitMedia.alt}
            width={portraitMedia.width}
            height={portraitMedia.height}
            sizes="138px"
            quality={80}
            priority
            className="h-[138px] w-[138px] shrink-0 rounded-full object-cover"
          />
        )}
        <div className="max-w-sm text-center md:text-left">
          {welcomeHeading && (
            <p className="text-[23px] font-bold leading-[1.5]">{welcomeHeading}</p>
          )}
          {welcomeText && <p className="mt-2 text-[18px] font-normal leading-[1.5]">{welcomeText}</p>}
        </div>
      </section>

      {Array.isArray(services) && services.length > 0 && (
        <section className="mx-auto grid max-w-3xl gap-16 px-6 pb-20 md:grid-cols-2 md:gap-10">
          {services.map((service, index) => {
            const image = mediaSrc(service.image)
            if (!service.url) return null

            return (
              <Link
                key={service.id || index}
                href={service.url}
                className="flex flex-col items-center text-center text-[23px] leading-[1.5] text-[#4f3434]"
              >
                {service.title && (
                  <span className="font-bold underline decoration-1 underline-offset-[6px]">
                    {service.title}
                  </span>
                )}
                {service.detail && (
                  <span className="mt-3 underline decoration-1 underline-offset-[6px]">
                    {service.detail}
                  </span>
                )}
                {image && (
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    // Displayed at h-44/h-52 (about 176-190px wide), so ask for no more than that.
                    sizes="190px"
                    quality={70}
                    // The first rendered service image is the LCP element, so load it eagerly with
                    // high priority (and a preload) instead of lazily.
                    priority={index === firstServiceImageIndex}
                    fetchPriority={index === firstServiceImageIndex ? 'high' : undefined}
                    className={imageClassNames[index] || 'mt-6 h-48 w-auto'}
                  />
                )}
              </Link>
            )
          })}
        </section>
      )}

      <section className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 pb-24 text-[#4f3434] md:flex-row md:items-start md:justify-between md:px-16">
        <div className="space-y-4 text-[23px] leading-[1.5]">
          {phone && (
            <a href={phoneHref(phone)} className="block w-fit underline underline-offset-4">
              {phone}
            </a>
          )}
          {email && (
            <a
              href={`mailto:${email}?subject=Interest%20in%20Working%20With%20You&body=Hi%20Natalie%2C%0A%0AI%20am%20interested%20in%20your..`}
              className="block w-fit underline underline-offset-4"
            >
              {email}
            </a>
          )}
          {location && <p>{location}</p>}
        </div>
        <div className="flex flex-col gap-3 text-base font-medium text-[#4f3434] md:items-end md:pt-1">
          {aboutLabel && aboutUrl && (
            <Link href={aboutUrl} className="underline underline-offset-4">
              {aboutLabel}
            </Link>
          )}
          {bookingLabel && bookingUrl && (
            <a
              href={bookingUrl}
              className="underline underline-offset-4"
              target={bookingUrl.startsWith('http') ? '_blank' : undefined}
              rel={bookingUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
            >
              {bookingLabel}
            </a>
          )}
        </div>
      </section>
    </main>
  )
}
