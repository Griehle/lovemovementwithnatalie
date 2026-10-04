import type { Metadata } from 'next'

import { SetHomeChrome } from '@/components/HomePage/SetHomeChrome'
import { Lancelot } from 'next/font/google'
import Link from 'next/link'
import React from 'react'

const display = Lancelot({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Yoga, Movement & Astrology | Love Movement with Natalie',
  description:
    'Astrology and palmistry worldwide, and private and group yoga in Salt Lake City, Utah.',
}

const services = [
  {
    title: 'Astrology & Palmistry',
    detail: 'Worldwide',
    href: '/astrology-readings',
    image: '/home/astrology.png',
    imageAlt: 'Natalie astrology illustration',
    imageClassName: 'mt-6 h-44 w-auto',
  },
  {
    title: 'Private & Group Yoga',
    detail: 'in Salt Lake City, Utah',
    href: '/group-yoga',
    image: '/home/yoga.png',
    imageAlt: 'Group yoga illustration',
    imageClassName: 'mt-4 h-52 w-auto',
  },
]

export default function HomePage() {
  return (
    <main className={`${display.className} flex-1 text-[#4f3434]`}>
      <script
        dangerouslySetInnerHTML={{
          __html: `document.body.dataset.page="home"`,
        }}
      />
      <SetHomeChrome />

      <section className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-6 pb-24 pt-10 md:flex-row md:justify-center md:gap-8 md:pt-16">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/home/natalie.jpg"
          alt="Natalie Boone"
          width={546}
          height={555}
          className="h-[138px] w-[138px] shrink-0 rounded-full object-cover"
        />
        <div className="max-w-sm text-center md:text-left">
          <p className="text-[23px] leading-[1.5]">Welcome,</p>
          <p className="mt-2 text-[18px] leading-[1.5]">
            Please choose the support and services you desire below.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-3xl gap-16 px-6 pb-20 md:grid-cols-2 md:gap-10">
        {services.map((service) => (
          <Link
            key={service.href}
            href={service.href}
            className="flex flex-col items-center text-center text-[23px] leading-[1.5] text-[#4f3434]"
          >
            <span className="underline decoration-1 underline-offset-[6px]">{service.title}</span>
            <span className="mt-3 underline decoration-1 underline-offset-[6px]">{service.detail}</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={service.image}
              alt={service.imageAlt}
              className={service.imageClassName}
            />
          </Link>
        ))}
      </section>

      <section className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 pb-24 text-[#f8ede5] md:flex-row md:items-start md:justify-between md:px-16">
        <div className="space-y-4 text-[23px] leading-[1.5]">
          <a href="tel:+13102133381" className="block w-fit underline underline-offset-4">
            (310) 213-3381
          </a>
          <a
            href="mailto:yogawithnatalie7@gmail.com?subject=Interest%20in%20Working%20With%20You&body=Hi%20Natalie%2C%0A%0AI%20am%20interested%20in%20your.."
            className="block w-fit underline underline-offset-4"
          >
            yogawithnatalie7@gmail.com
          </a>
          <p>Park City and Greater Salt Lake Valley, Utah</p>
        </div>
        <div className="flex flex-col gap-3 font-sans text-base text-[#becdbc] md:items-end md:pt-1">
          <Link href="/about" className="underline underline-offset-4">
            About me.
          </Link>
          <a
            href="https://calendly.com/natalieboone/free-discovery-call"
            className="underline underline-offset-4"
            target="_blank"
            rel="noopener noreferrer"
          >
            Book a Session
          </a>
        </div>
      </section>
    </main>
  )
}
